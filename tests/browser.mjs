import { chromium, expect } from "@playwright/test"
import { spawn, execFileSync } from "node:child_process"
import { setTimeout as wait } from "node:timers/promises"
import fs from "node:fs"
import ffmpeg from "@ffmpeg-installer/ffmpeg"
const dir = ".artifacts/tests/"
fs.mkdirSync(dir, { recursive: true })
const env = { ...process.env, PORT: "5198", DATA_DIR: fs.mkdtempSync(dir + "db-") }
const origin = "http://127.0.0.1:5198"
const cli = (...args) =>
  execFileSync(process.execPath, ["--import", "tsx", "server/import.ts", ...args], { env, encoding: "utf8" })
cli("apply")
cli("rollback")
cli("apply")
expect(cli("apply")).toContain("unchanged: 41")
execFileSync(ffmpeg.path, [
  "-y",
  "-loglevel",
  "error",
  "-f",
  "lavfi",
  "-i",
  "testsrc=size=320x180:rate=24",
  "-t",
  "2",
  "-pix_fmt",
  "yuv420p",
  dir + "fixture.mp4",
])
let server
async function start() {
  server = spawn(process.execPath, ["--import", "tsx", "server/main.tsx", "--local"], {
    env,
    stdio: "inherit",
  })
  for (let i = 0; i < 100; i++) {
    try {
      if ((await fetch(origin + "/health")).ok) return
    } catch {}
    await wait(200)
  }
  throw Error("server startup")
}
async function stop() {
  if (server.exitCode === null) {
    server.kill()
    await new Promise((r) => server.once("exit", r))
  }
}
const b = await chromium.launch()
const errors = []
const create = async (width = 1440) => {
  const p = await b.newPage({
    viewport: { width, height: width === 1440 ? 900 : 844 },
    hasTouch: width < 500,
  })
  p.on("pageerror", (e) => errors.push(e.message))
  p.setDefaultTimeout(6500)
  return p
}
const click = async (p, name) => p.getByRole("button", { name, exact: true }).first().click()
const shot = async (p, name) => p.screenshot({ path: dir + name + ".jpg", quality: 89 })
const sign = async (p) => {
  await p.goto(origin + "/admin")
  await click(p, "Sign in")
  await expect(p.getByText("+ Add project")).toBeVisible()
}
try {
  await start()
  const p = await create()
  const anon = await create(390)
  const req = anon.request
  for (const route of ["/api/catalogue", "/preview/lore", "/api/history/lore"])
    expect((await req.get(origin + route)).status()).toBe(401)
  expect((await req.get(origin + "/auth/callback?state=invalid")).status()).toBe(400)
  expect(
    (await req.post(origin + "/api/edit", { headers: { Origin: "https://invalid.example" } })).status(),
  ).toBe(403)
  await anon.goto(origin + "/admin")
  await click(anon, "Test non-editor access")
  await expect(anon.getByText("Editor access required")).toBeVisible()
  expect((await req.get(origin + "/api/catalogue")).status()).toBe(403)
  await click(anon, "Sign out")
  await sign(p)
  await shot(p, "dashboard")
  await click(p, "+ Add project")
  await p.getByLabel("Project title").fill("TEST FIXTURE · Night flight")
  await p.getByLabel("Format", { exact: true }).selectOption("Mixed")
  await click(p, "Create draft")
  await expect(p.getByText("Save draft")).toBeVisible()
  await p.getByLabel("Upload image").setInputFiles("public/media/coyote.jpg")
  await expect(p.getByText("Ready · coyote.jpg")).toBeVisible()
  const poster = await p.locator("img.crop").getAttribute("src")
  expect((await req.get(origin + poster)).status()).toBe(404)
  await p.getByLabel("Feature on home").check()
  await p.getByLabel("Collection", { exact: true }).selectOption("rollout")
  await click(p, "+ Add block")
  await p.getByLabel("Paragraph", { exact: true }).fill("TEST FIXTURE · mixed paragraph")
  await p.getByLabel("Block type").selectOption("Video")
  await click(p, "+ Add block")
  await p.getByLabel("YouTube URL").fill("https://youtu.be/lIWeb_kX9N0")
  await click(p, "+ Add block")
  const file = p.getByLabel("Upload video").last()
  await p.route(
    "**/api/upload?*",
    async (r) => {
      await wait(1300)
      await r.abort().catch(() => {})
    },
    { times: 1 },
  )
  await file.setInputFiles(dir + "fixture.mp4")
  await click(p, "Cancel upload")
  await expect(p.getByText(/cancelled/)).toBeVisible()
  await file.setInputFiles({ name: "invalid.mp4", mimeType: "video/mp4", buffer: Buffer.from("broken file") })
  await expect(p.getByText(/Could not process/)).toBeVisible()
  await shot(p, "upload-error")
  await file.setInputFiles(dir + "fixture.mp4")
  await expect(p.getByText("Ready · fixture.mp4")).toBeVisible({ timeout: 25000 })
  await p.route("**/api/edit", (route) => route.abort(), { times: 1 })
  await click(p, "Save draft")
  await expect(p.getByRole("alert")).toBeVisible()
  await shot(p, "failed-save")
  await expect(p.getByRole("textbox", { name: "Paragraph", exact: true })).toHaveValue(/mixed/)
  await click(p, "Save draft")
  await expect(p.getByRole("alert")).toHaveCount(0)
  await click(p, "Preview")
  await expect(p.frameLocator("iframe").getByRole("heading", { level: 1 })).toHaveText(/Night flight/)
  await click(p, "Phone")
  await shot(p, "preview")
  await click(p, "← Edit")
  const slug = "/work/test-fixture-night-flight"
  expect((await req.get(origin + slug)).status()).toBe(404)
  await click(p, "Publish")
  await expect(p.getByText("View live ↗")).toBeVisible()
  await stop()
  await start()
  const fresh = await create()
  await fresh.goto(origin)
  await expect(fresh.locator(".now")).toContainText("Night flight")
  await fresh.goto(origin + slug)
  await expect(fresh.getByText(/mixed paragraph/)).toBeVisible()
  await fresh.locator(".screen button").last().click()
  await fresh.waitForFunction(() => document.querySelector("video")?.currentTime > 0)
  expect((await fresh.request.get(origin + poster)).status()).toBe(200)
  await fresh.goto(origin + "/collections/rollout")
  await expect(fresh.locator("li").first()).toContainText("Night flight")
  await p.getByLabel("Title", { exact: true }).fill("TEST FIXTURE · Private revision")
  await click(p, "Save draft")
  await expect(p.getByText(/^Saved /)).toBeVisible()
  expect(await (await req.get(origin + slug)).text()).not.toContain("Private revision")
  await click(p, "Revision history")
  await p.getByText("Restore as draft").nth(1).click()
  await expect(p.getByLabel("Title", { exact: true })).toHaveValue(/Night flight/)
  await p.getByLabel("Feature on home").uncheck()
  await p.getByLabel("Portfolio position").selectOption("2")
  await click(p, "Publish")
  await expect(p.getByText("Published", { exact: true })).toBeVisible()
  const other = await create(390)
  await sign(other)
  await shot(other, "phone-dashboard")
  await other.locator(".project").filter({ hasText: "Night flight" }).click()
  await p.getByLabel("Summary").fill("TEST FIXTURE summary")
  await click(p, "Save draft")
  await expect(p.getByText(/^Saved /)).toBeVisible()
  await other.getByLabel("Summary").fill("TEST FIXTURE concurrent")
  await click(other, "Save draft")
  await expect(other.getByRole("alert")).toContainText("newer revision")
  await shot(other, "conflict")
  p.on("dialog", (d) => d.accept())
  await click(p, "Unpublish")
  await expect(p.getByText("View live ↗")).toHaveCount(0)
  expect((await req.get(origin + slug)).status()).toBe(404)
  expect((await req.get(origin + poster)).status()).toBe(404)
  await click(p, "Archive")
  await p.getByLabel("Filter status").selectOption("Archived")
  await p.locator(".project").first().click()
  await click(p, "Restore")
  await sign(anon)
  await click(anon, "+ Add project")
  await anon.getByLabel("Project title").fill("TEST FIXTURE · Phone essay")
  await anon.getByLabel("Format", { exact: true }).selectOption("Writing")
  await click(anon, "Create draft")
  await click(anon, "+ Add block")
  await anon.getByLabel("Paragraph", { exact: true }).fill("TEST FIXTURE mobile text")
  await shot(anon, "phone-editor")
  await click(anon, "Publish")
  await expect(anon.getByText("View live ↗")).toBeVisible()
  expect(await (await req.get(origin + "/work/test-fixture-phone-essay")).text()).toContain("mobile text")
  await anon.locator("#settings summary").click()
  await anon.getByLabel("Slug").fill("rollout")
  await click(anon, "Save draft")
  await expect(anon.getByRole("alert")).toContainText("taken")
  await p.context().clearCookies()
  await p.locator(".project").first().click()
  await p.getByLabel("Title", { exact: true }).fill("TEST FIXTURE expired")
  await click(p, "Save draft")
  await expect(p.getByRole("alert")).toContainText("expired")
  await expect(p.getByLabel("Title", { exact: true })).toHaveValue("TEST FIXTURE expired")
  await p.goto(origin + "/admin")
  await expect(p.getByText("Sign in", { exact: true })).toBeVisible()
  expect(errors).toEqual([])
  console.log("Browser publishing and recovery passed, including restart")
} finally {
  await b.close()
  await stop()
}
