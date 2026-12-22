import fs from "node:fs"
import { spawn } from "node:child_process"
import path from "node:path"
import { setTimeout as delay } from "node:timers/promises"
process.env.PLAYWRIGHT_BROWSERS_PATH = "0"
const { chromium } = await import("playwright")
export const url = "http://localhost:" + (process.env.LAB_PORT || 5188) + "/"
export async function launch() {
  const dir = path.resolve("review")
  fs.mkdirSync(dir, { recursive: true })
  const profile = fs.mkdtempSync(path.join(dir, "profile-"))
  const bins = "node_modules/playwright-core/.local-browsers"
  const exe =
    process.env.LAB_BROWSER ||
    path.resolve(
      bins,
      fs.readdirSync(bins).find((n) => n.startsWith("chromium_headless_shell-")),
      process.platform === "win32"
        ? "chrome-headless-shell-win64/chrome-headless-shell.exe"
        : process.platform === "linux"
          ? "chrome-headless-shell-linux64/chrome-headless-shell"
          : "chrome-headless-shell-mac-" +
            (process.arch === "arm64" ? "arm64" : "x64") +
            "/chrome-headless-shell",
    )
  const cp = spawn(
    exe,
    [
      "--headless",
      "--remote-debugging-port=0",
      "--user-data-dir=" + profile,
      "--disable-background-timer-throttling",
      "--disable-backgrounding-occluded-windows",
      "--disable-renderer-backgrounding",
      "--no-first-run",
      "--disable-extensions",
      "--no-default-browser-check",
      "about:blank",
    ],
    { windowsHide: true, stdio: "ignore" },
  )
  cp.on("exit", () => {
    try {
      fs.rmSync(profile, { recursive: true, force: true, maxRetries: 5 })
    } catch {}
  })
  process.on("exit", () => cp.kill())
  try {
    const file = profile + "/DevToolsActivePort"
    for (let i = 0; i < 160 && !fs.existsSync(file); i++) await delay(100)
    const [port, suffix] = fs.readFileSync(file, "utf8").trim().split(/\r?\n/)
    const browser = await chromium.connectOverCDP("ws://127.0.0.1:" + port + suffix, { timeout: 10000 })
    return {
      browser,
      close: async () => {
        await browser.close()
        cp.kill()
      },
    }
  } catch (e) {
    cp.kill()
    throw e
  }
}
