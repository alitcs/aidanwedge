import { spawnSync } from "node:child_process"
const result = spawnSync(
  process.execPath,
  ["node_modules/playwright/cli.js", "install", "chromium", "--only-shell"],
  { env: { ...process.env, PLAYWRIGHT_BROWSERS_PATH: "0" }, stdio: "inherit" },
)
process.exitCode = result.status ?? 1
