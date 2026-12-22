import { launch, url } from "./browser.mjs"
import fs from "node:fs"
import assert from "node:assert/strict"
const rows = JSON.parse(fs.readFileSync("www/list.json"))
const { browser, close } = await launch()
try {
  const p = await browser.newPage({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    deviceScaleFactor: 3,
  })
  const cdp = await p.context().newCDPSession(p)
  const errors = [],
    stats = []
  p.on("pageerror", (e) => errors.push(e.message))
  p.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text())
  })
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 })
  for (let [i, v] of [
    [2, "b"],
    [12, "b"],
    [14, "a"],
    [19, "b"],
  ]) {
    const id = rows[i - 1].id + "/" + v
    await p.goto(url + "#" + id)
    await p.waitForFunction((key) => document.querySelector("canvas")?.dataset.ready === key, id)
    await p.touchscreen.tap(174, 320)
    const stat = await p.evaluate(async () => {
      const c = document.querySelector("canvas")
      const samples = []
      const start = performance.now()
      let last = start
      for (let j = 0; j < 16; j++) {
        const t = await new Promise((resolve) => requestAnimationFrame(resolve))
        samples.push(t - last)
        last = t
      }
      return {
        width: c.width,
        height: c.height,
        elapsed: Math.round(last - start),
        nominalFrameMs: Math.round(samples.sort((a, b) => a - b)[8]),
      }
    })
    assert(stat.width * stat.height < 2405000)
    stats.push({ id, ...stat })
  }
  await p.evaluate(() => {
    for (let i = 0; i < 12; i++) document.querySelector("#replay").click()
  })
  await p.keyboard.press("a")
  await p.waitForFunction(
    (key) => document.querySelector("canvas").dataset.ready === key,
    rows[18].id + "/a",
  )
  await p.setViewportSize({ width: 844, height: 390 })
  await p.waitForFunction(
    () => document.querySelector("canvas").width > document.querySelector("canvas").height,
  )
  await p.keyboard.press("Space")
  assert.deepEqual(errors, [])
  console.log(stats)
  fs.writeFileSync(
    "review/throttled.json",
    JSON.stringify({ throttling: 4, deviceScaleFactor: 3, stats, errors }, null, 2),
  )
} finally {
  await close()
}
