import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("..", import.meta.url));

export async function writeReport(result) {
  const dir = join(ROOT, "reports");
  await mkdir(dir, { recursive: true });

  const jsonPath = join(dir, "execution-log.json");
  const htmlPath = join(dir, "execution-report.html");
  await writeFile(jsonPath, JSON.stringify(result, null, 2), "utf8");
  await writeFile(htmlPath, renderHtml(result), "utf8");
  return { jsonPath, htmlPath };
}

function renderHtml(result) {
  const rows = result.entries
    .map((entry) => {
      const steps = entry.steps
        .map(
          (step) => `
            <tr class="${step.status}">
              <td>${escapeHtml(step.folder)}</td>
              <td>${escapeHtml(step.name)}</td>
              <td>${escapeHtml(step.detail)}</td>
              <td>${step.status}</td>
            </tr>
          `,
        )
        .join("");
      return `
        <section class="card">
          <h2>${escapeHtml(entry.name)} <span class="${entry.status}">${entry.status}</span></h2>
          <p>${escapeHtml(entry.description || "")}</p>
          <table>
            <thead><tr><th>Pasta</th><th>TestStep</th><th>Detalhe</th><th>Status</th></tr></thead>
            <tbody>${steps}</tbody>
          </table>
        </section>
      `;
    })
    .join("");

  return `<!DOCTYPE html>
<html lang="pt-BR">
  <head>
    <meta charset="UTF-8" />
    <title>Relatório · ${escapeHtml(result.executionList)}</title>
    <style>
      body { font-family: Segoe UI, sans-serif; background: #f6f1e8; color: #1c1915; margin: 0; padding: 2rem; }
      .card { background: white; border-radius: 1rem; padding: 1.2rem; margin-bottom: 1rem; }
      table { width: 100%; border-collapse: collapse; }
      th, td { text-align: left; padding: 0.45rem; border-bottom: 1px solid #e4d9c8; font-size: 0.92rem; }
      .passed { color: #2f6b4f; }
      .failed { color: #9b2c2c; }
    </style>
  </head>
  <body>
    <h1>${escapeHtml(result.executionList)}</h1>
    <p>Resultado: <strong class="${result.status}">${result.status}</strong> · ${result.passed} passou · ${result.failed} falhou · ${result.durationMs} ms</p>
    ${rows}
  </body>
</html>`;
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}
