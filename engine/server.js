import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { loadWorkspace } from "./workspace.js";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const APP_DIR = join(ROOT, "app");
const REPORTS_DIR = join(ROOT, "reports");
const PORT = Number(process.env.PORT || 4173);

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
};

function send(res, status, body, headers = {}) {
  res.writeHead(status, headers);
  res.end(body);
}

async function serveStatic(req, res) {
  const url = new URL(req.url, `http://127.0.0.1:${PORT}`);
  if (url.pathname === "/api/workspace") {
    const workspace = await loadWorkspace();
    send(res, 200, JSON.stringify(workspace, null, 2), {
      "content-type": "application/json; charset=utf-8",
    });
    return;
  }

  const fromReports = url.pathname.startsWith("/reports/");
  const baseDir = fromReports ? REPORTS_DIR : APP_DIR;
  const relative = fromReports
    ? url.pathname.replace(/^\/reports/, "") || "/execution-report.html"
    : url.pathname === "/"
      ? "/index.html"
      : url.pathname;
  const safePath = normalize(relative).replace(/^(\.\.[/\\])+/, "");
  const filePath = join(baseDir, safePath);

  if (!filePath.startsWith(baseDir)) {
    send(res, 403, "Forbidden");
    return;
  }

  try {
    const data = await readFile(filePath);
    send(res, 200, data, { "content-type": MIME[extname(filePath)] || "application/octet-stream" });
  } catch {
    const fallback = await readFile(join(APP_DIR, "index.html"));
    send(res, 200, fallback, { "content-type": MIME[".html"] });
  }
}

export function startServer(port = PORT) {
  const server = createServer((req, res) => {
    serveStatic(req, res).catch((error) => {
      send(res, 500, error.message);
    });
  });

  return new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(port, "127.0.0.1", () => resolve(server));
  });
}

const isDirectRun = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];
if (isDirectRun) {
  const server = await startServer();
  const address = server.address();
  console.log(`Loja Aurora em http://127.0.0.1:${address.port}`);
  console.log(`Laboratório em http://127.0.0.1:${address.port}/#/lab`);
}
