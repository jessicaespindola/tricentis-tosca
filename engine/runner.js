import { chromium } from "playwright";
import { startServer } from "./server.js";
import { writeReport } from "./report.js";
import { indexByName, loadWorkspace } from "./workspace.js";
import { runStandardModule, steerStepValue } from "./steering.js";

function parseArgs(argv) {
  return {
    headless: argv.includes("--headless"),
    slowMo: argv.includes("--headless") ? 0 : 350,
  };
}

async function ensureServer() {
  try {
    return { server: await startServer(), owned: true };
  } catch (error) {
    if (error.code === "EADDRINUSE") {
      return { server: null, owned: false };
    }
    throw error;
  }
}

function expandEntries(executionList, testCases, testData) {
  const byName = indexByName(testCases);
  const dataByName = indexByName(testData);
  const expanded = [];

  for (const entry of executionList.entries) {
    const testCase = byName.get(entry.testCase);
    if (!testCase) {
      throw new Error(`TestCase não encontrado: ${entry.testCase}`);
    }
    if (entry.expandInstances) {
      const sheet = dataByName.get(testCase.testData);
      if (!sheet) {
        throw new Error(`TestData não encontrada: ${testCase.testData}`);
      }
      for (const instance of sheet.instances) {
        expanded.push({
          testCase,
          instance,
          name: `${testCase.name} [${instance.Name}]`,
        });
      }
    } else {
      expanded.push({
          testCase,
          instance: { ...(testCase.defaultInstance || {}), ...(entry.instance || {}) },
          name: testCase.name,
        });
    }
  }

  return expanded;
}

function matchesCondition(step, instance) {
  if (!step.when) return true;
  return String(instance[step.when.field] ?? "") === String(step.when.equals);
}

function flattenFolders(testCase, reusableByName, instance) {
  const folders = ["Precondition", "Process", "Postcondition"];
  const steps = [];
  for (const folder of folders) {
    for (const step of testCase.folders[folder] || []) {
      if (!matchesCondition(step, instance)) continue;
      if (step.reuse) {
        const block = reusableByName.get(step.reuse);
        if (!block) throw new Error(`Reusable TestStepBlock não encontrado: ${step.reuse}`);
        for (const reused of block.steps) {
          steps.push({ ...reused, folder, reusedFrom: block.name });
        }
      } else {
        steps.push({ ...step, folder });
      }
    }
  }
  return steps;
}

async function resetAut(page, baseUrl) {
  await page.goto(baseUrl, { waitUntil: "domcontentloaded" });
  await page.evaluate(() => localStorage.clear());
  await page.goto(baseUrl, { waitUntil: "domcontentloaded" });
}

async function runTestCase(page, item, workspace, modules, reusable) {
  const context = {
    buffers: {},
    instance: item.instance,
    config: workspace.config,
  };
  const steps = flattenFolders(item.testCase, reusable, item.instance);
  const log = [];

  await resetAut(page, workspace.config.BaseUrl);

  for (const step of steps) {
    const module = modules.get(step.module);
    if (!module) {
      throw new Error(`Module não encontrado: ${step.module}`);
    }

    try {
      if (module.special) {
        const result = await runStandardModule(page, module, step, context);
        log.push({
          folder: step.folder,
          name: step.name,
          status: "passed",
          detail: `${module.name} → ${result.value}`,
        });
        continue;
      }

      const details = [];
      for (const stepValue of step.values || []) {
        const result = await steerStepValue(page, module, stepValue, context);
        details.push(`${stepValue.attribute} [${result.actionMode}] = ${result.actual}`);
      }
      log.push({
        folder: step.folder,
        name: step.reusedFrom ? `${step.name} · ${step.reusedFrom}` : step.name,
        status: "passed",
        detail: details.join(" · "),
      });
    } catch (error) {
      log.push({
        folder: step.folder,
        name: step.name,
        status: "failed",
        detail: error.message,
      });
      return {
        name: item.name,
        description: item.testCase.description,
        status: "failed",
        steps: log,
      };
    }
  }

  return {
    name: item.name,
    description: item.testCase.description,
    status: "passed",
    steps: log,
  };
}

export async function runExecutionList(options = {}) {
  const args = { ...parseArgs(process.argv), ...options };
  const workspace = await loadWorkspace();
  const modules = indexByName(workspace.modules);
  const reusable = indexByName(workspace.reusable);
  const entries = expandEntries(workspace.executionList, workspace.testCases, workspace.testData);
  const { server, owned } = await ensureServer();

  const browser = await chromium.launch({
    headless: args.headless,
    slowMo: args.slowMo,
  });
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  const started = Date.now();
  const results = [];

  try {
    for (const entry of entries) {
      console.log(`\n▶ ${entry.name}`);
      const result = await runTestCase(page, entry, workspace, modules, reusable);
      results.push(result);
      for (const step of result.steps) {
        const mark = step.status === "passed" ? "  ✓" : "  ✗";
        console.log(`${mark} [${step.folder}] ${step.name} — ${step.detail}`);
      }
    }
  } finally {
    await browser.close();
    if (owned) server.close();
  }

  const failed = results.filter((item) => item.status === "failed").length;
  const summary = {
    executionList: workspace.executionList.name,
    status: failed ? "failed" : "passed",
    passed: results.length - failed,
    failed,
    durationMs: Date.now() - started,
    entries: results,
  };
  const report = await writeReport(summary);
  console.log(`\nRelatório: ${report.htmlPath}`);
  return summary;
}

const isDirectRun = process.argv[1]?.endsWith("runner.js");
if (isDirectRun) {
  const summary = await runExecutionList();
  process.exit(summary.failed ? 1 : 0);
}
