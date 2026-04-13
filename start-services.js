import { spawn } from "child_process";
import { fileURLToPath } from "url";
import { dirname, join } from "path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// 颜色输出
const colors = {
  reset: "\x1b[0m",
  python: "\x1b[36m", // 青色
  vite: "\x1b[35m", // 紫色
  error: "\x1b[31m", // 红色
  success: "\x1b[32m", // 绿色
};

function log(service, message, color = colors.reset) {
  console.log(`${color}[${service}]${colors.reset} ${message}`);
}

// 启动 Python 服务
function startPython() {
  log("Python", "正在启动 Flask 服务...", colors.python);

  const python = spawn("python", ["app.py"], {
    cwd: __dirname,
    shell: true,
    stdio: "pipe",
  });

  python.stdout.on("data", (data) => {
    log("Python", data.toString().trim(), colors.python);
  });

  python.stderr.on("data", (data) => {
    log("Python", data.toString().trim(), colors.python);
  });

  python.on("error", (error) => {
    log("Python", `启动失败: ${error.message}`, colors.error);
  });

  python.on("close", (code) => {
    log("Python", `进程退出，代码: ${code}`, colors.error);
    process.exit(code);
  });

  return python;
}

// 启动 Vite 开发服务器
function startVite() {
  log("Vite", "正在启动前端开发服务器...", colors.vite);

  const vite = spawn("pnpm", ["dev"], {
    cwd: __dirname,
    shell: true,
    stdio: "pipe",
  });

  vite.stdout.on("data", (data) => {
    log("Vite", data.toString().trim(), colors.vite);
  });

  vite.stderr.on("data", (data) => {
    log("Vite", data.toString().trim(), colors.vite);
  });

  vite.on("error", (error) => {
    log("Vite", `启动失败: ${error.message}`, colors.error);
  });

  vite.on("close", (code) => {
    log("Vite", `进程退出，代码: ${code}`, colors.error);
    process.exit(code);
  });

  return vite;
}

// 启动 Vite 开发服务器
function startServer() {
  log("Vite", "正在启动前端开发服务器...", colors.vite);

  const vite = spawn("pnpm", ["dev"], {
    cwd: join(__dirname, "server"),
    shell: true,
    stdio: "pipe",
  });

  vite.stdout.on("data", (data) => {
    log("Vite", data.toString().trim(), colors.vite);
  });

  vite.stderr.on("data", (data) => {
    log("Vite", data.toString().trim(), colors.vite);
  });

  vite.on("error", (error) => {
    log("Vite", `启动失败: ${error.message}`, colors.error);
  });

  vite.on("close", (code) => {
    log("Vite", `进程退出，代码: ${code}`, colors.error);
    process.exit(code);
  });

  return vite;
}

// 主函数
function main() {
  console.log(`${colors.success}========================================${colors.reset}`);
  console.log(`${colors.success}  Novel to Video Studio - 服务启动器${colors.reset}`);
  console.log(`${colors.success}========================================${colors.reset}\n`);

  const serverProcess = startServer();
  const viteProcess = startVite();

  // 处理退出信号
  process.on("SIGINT", () => {
    console.log("\n\n正在关闭所有服务...");
    serverProcess.kill();
    viteProcess.kill();
    process.exit(0);
  });

  process.on("SIGTERM", () => {
    serverProcess.kill();
    viteProcess.kill();
    process.exit(0);
  });
}

main();
