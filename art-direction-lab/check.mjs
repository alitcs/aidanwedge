import { launch, url } from "./browser.mjs"
import { sync } from "./sync.mjs"
import fs from "node:fs"
import assert from "node:assert/strict"
import { createHash } from "node:crypto"
const inventory = await sync(),
  rows = inventory.filter((r) => !r.error)
const served = await (await fetch(url + "list.json")).json()
assert.deepEqual(
  rows.map((r) => r.filename),
  served.map((r) => r.filename),
)
assert.equal(new Set(rows.map((r) => r.id)).size, rows.length)
const digests = new Set()
for (const r of rows) {
  assert.deepEqual(fs.readdirSync("www/scenes/" + r.id).sort(), ["a.js", "b.js"])
  for (const v of ["a", "b"]) {
    const src = fs.readFileSync("www/scenes/" + r.id + "/" + v + ".js", "utf8")
    assert(r[v].concept && r.observation)
    if (v === "b") assert(!/\bimg\b|assets\/|new Image|fetch\(|drawImage\(img/.test(src))
    assert(!/requestAnimationFrame|addEventListener|setInterval|setTimeout/.test(src))
    digests.add(createHash("sha256").update(src).digest("hex"))
  }
}
assert.equal(digests.size, rows.length * 2)
for (const path of ["manifest.json", "../package.json", "review/collection.jpg", "server.mjs"])
  assert.equal((await fetch(url + path)).status, 404)
const { browser, close } = await launch()
const errors = [],
  records = []
const stamp = new Date().toISOString()
try {
  const p = await browser.newPage({ viewport: { width: 1016, height: 690 }, hasTouch: true })
  p.on("pageerror", (e) => errors.push(e.message))
  p.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text())
  })
  p.on("response", (r) => {
    if (r.status() >= 400) errors.push(r.url())
  })
  const requests = []
  p.on("request", (r) => requests.push(r.url()))
  await p.addInitScript(() => {
    const request = window.requestAnimationFrame.bind(window),
      cancel = window.cancelAnimationFrame.bind(window)
    const pending = new Set()
    window.probe = { pending, frames: 0 }
    window.requestAnimationFrame = (fn) => {
      const id = request((now) => {
        pending.delete(id)
        window.probe.frames++
        fn(now)
      })
      pending.add(id)
      return id
    }
    window.cancelAnimationFrame = (id) => {
      pending.delete(id)
      cancel(id)
    }
  })
  const ready = async (key) => {
    await p.waitForFunction((k) => document.querySelector("canvas")?.dataset.ready === k, key, {
      timeout: 12000,
    })
    assert.equal(p.url(), url + "#" + key)
  }
  const key = (i, v) => rows[i].id + "/" + v
  const probe = () => p.evaluate(() => [window.probe.pending.size, window.probe.frames])
  await p.goto(url + "#" + key(0, "b"))
  for (let v of ["b", "a"]) {
    if (v === "a") await p.keyboard.press("a")
    for (let i = 0; i < rows.length; i++) {
      await ready(key(i, v))
      const [pending, start] = await probe()
      assert.equal(pending, 1)
      await p.waitForFunction((n) => window.probe.frames >= n + 3, start)
      records.push({ work: key(i, v), pending, advanced: (await probe())[1] - start })
      await p.keyboard.press("ArrowRight")
    }
    await ready(key(0, v))
    if (v === "b") assert(!requests.some((x) => /\.(jpeg|jpg|png|webp|gif|avif)$/.test(x)))
    console.log(v, rows.length, "works, single animation frame queue")
  }
  assert.equal(requests.filter((x) => x.includes("/scenes/")).length, rows.length * 2)
  await p.keyboard.press("ArrowLeft")
  await ready(key(rows.length - 1, "a"))
  await p.keyboard.press("h")
  assert(await p.locator("nav").isHidden())
  await p.touchscreen.tap(430, 260)
  await p.touchscreen.tap(430, 260)
  assert(await p.locator("nav").isVisible())
  await p.selectOption("select", "1")
  await ready(key(1, "a"))
  await p.click("#b")
  await ready(key(1, "b"))
  await p.reload()
  await ready(key(1, "b"))
  await p.click("#play")
  const stopped = await probe()
  assert.equal(stopped[0], 0)
  await p.waitForTimeout(250)
  assert.deepEqual(await probe(), stopped)
  let prior = await p.getAttribute("canvas", "data-gen")
  await p.click("#replay")
  await p.waitForFunction((g) => document.querySelector("canvas").dataset.gen !== g, prior)
  assert.equal((await probe())[0], 0)
  await p.click("#play")
  await p.click("#next")
  await ready(key(2, "b"))
  await p.goBack()
  await ready(key(1, "b"))
  await p.emulateMedia({ reducedMotion: "reduce" })
  await p.reload()
  await ready(key(1, "b"))
  assert.equal((await probe())[0], 0)
  await p.click("#prev")
  await ready(key(0, "b"))
  assert.equal((await probe())[0], 0)
  await p.setViewportSize({ width: 320, height: 640 })
  await p.waitForTimeout(550)
  assert(await p.evaluate(() => document.querySelector("nav").scrollWidth <= innerWidth))
  await p.keyboard.press("r")
  await ready(key(0, "b"))
  assert.deepEqual(errors, [])
  await p.close()
  const fail = await browser.newPage()
  await fail.route("**/scenes/" + rows[0].id + "/a.js", (r) => r.abort())
  await fail.goto(url)
  await fail.waitForSelector("canvas[data-ready=error]")
  await fail.click("#next")
  await fail.waitForSelector('canvas[data-ready="' + key(1, "a") + '"]')
  await fail.close()
  const result = {
    stamp,
    engine: browser.version(),
    errors,
    readable: rows.length,
    unreadable: inventory.filter((r) => r.error),
    distinctModules: digests.size,
    records,
    checks: [
      "direct B without source downloads",
      "cycle and wrap",
      "keyboard",
      "single loop",
      "touch recovery",
      "picker",
      "toggle",
      "reload",
      "pause and replay",
      "history",
      "reduced motion",
      "narrow controls",
      "injected scene failure and recovery",
    ],
  }
  fs.writeFileSync("review/checks.json", JSON.stringify(result, null, 2))
  console.log(result.checks.join(", "), "OK")
} finally {
  console.log("Unexpected errors", errors)
  await close()
}
