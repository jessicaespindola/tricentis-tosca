import { spawn } from "node:child_process";
import { startServer } from "./server.js";
import { runExecutionList } from "./runner.js";

const server = await startServer();
const url = "http://127.0.0.1:4173/#/login";
console.log(`Aplicação de teste: ${url}`);
console.log("A automação vai abrir o navegador e executar a ExecutionList no estilo Tosca.\n");

if (process.platform === "win32") {
  spawn("cmd", ["/c", "start", "", url], { detached: true, stdio: "ignore" }).unref();
}

const summary = await runExecutionList({ headless: false, slowMo: 400 });
server.close();
process.exit(summary.failed ? 1 : 0);
