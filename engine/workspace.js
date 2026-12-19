import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const WORKSPACE = join(ROOT, "workspace");

async function readJson(path) {
  return JSON.parse(await readFile(path, "utf8"));
}

async function readJsonDir(dir) {
  const files = (await readdir(dir)).filter((name) => name.endsWith(".json")).sort();
  const items = [];
  for (const file of files) {
    items.push(await readJson(join(dir, file)));
  }
  return items;
}

export async function loadWorkspace() {
  const [modules, testCases, reusable, testData, executionLists, config] = await Promise.all([
    readJsonDir(join(WORKSPACE, "modules")),
    readJsonDir(join(WORKSPACE, "testcases")),
    readJsonDir(join(WORKSPACE, "reusable")),
    readJsonDir(join(WORKSPACE, "testdata")),
    readJsonDir(join(WORKSPACE, "executionlists")),
    readJson(join(WORKSPACE, "config.json")),
  ]);

  return {
    config,
    modules,
    testCases,
    reusable,
    testData,
    executionList: executionLists[0],
    executionLists,
  };
}

export function indexByName(items) {
  return new Map(items.map((item) => [item.name, item]));
}
