import { launch, url } from "./browser.mjs"
import fs from "node:fs"
import sharp from "sharp"
import assert from "node:assert/strict"

const rows = JSON.parse(fs.readFileSync("www/list.json"))
const start = Number(process.argv[2] || 1),
  end = Number(process.argv[3] || rows.length)
const { browser, close } = await launch()
const errors = [],
  results = []
const folder = "review/motion"
fs.mkdirSync(folder, { recursive: true })
try {
  const p = await browser.newPage({
    viewport: { width: 640, height: 400 },
    reducedMotion: "no-preference",
  })
  p.on("pageerror", (e) => errors.push(e.message))
  p.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text())
  })
  // Step the application's own callback with a deterministic display clock.
  await p.addInitScript(() => {
    const q = new Map()
    let id = 0
    window.requestAnimationFrame = (f) => {
      q.set(++id, f)
      return id
    }
    window.cancelAnimationFrame = (i) => q.delete(i)
    window.stepClock = (now) => {
      let actions = Array.from(q.values())
      q.clear()
      for (let f of actions) f(now)
      return actions.length
    }
  })
  await p.goto(url + "#" + rows[start - 1].id + "/a")
  for (let i = start - 1; i < end; i++) {
    for (let v of ["a", "b"]) {
      const key = rows[i].id + "/" + v
      await p.evaluate((key) => (location.hash = key), key)
      await p.waitForFunction((k) => document.querySelector("canvas")?.dataset.ready === k, key, {
        polling: 30,
        timeout: 12000,
      })
      const frames = await p.evaluate(() => {
        const canvas = document.querySelector("canvas")
        const small = document.createElement("canvas")
        small.width = 240
        small.height = 150
        const c = small.getContext("2d")
        const shots = []
        const fire = (name, x, y) =>
          canvas.dispatchEvent(
            new PointerEvent(name, {
              isPrimary: true,
              clientX: x * 640,
              clientY: y * 400,
              pointerId: 1,
            }),
          )
        const base = performance.now() + 100
        for (let j = 0; j <= 120; j++) {
          if (j === 24) fire("pointerdown", 0.4, 0.51)
          if (j >= 25 && j < 72)
            fire("pointermove", 0.5 + 0.28 * Math.sin(j * 0.19), 0.45 + 0.26 * Math.cos(j * 0.26))
          if (j === 77) fire("pointerup", 0.74, 0.39)
          if (j === 88) fire("pointerdown", 0.21, 0.61)
          if (j === 90) fire("pointerup", 0.21, 0.61)
          if (window.stepClock(base + (j * 1000) / 12) !== 1)
            throw Error("Unexpected number of animation loops")
          if (j % 4 === 0) {
            c.drawImage(canvas, 0, 0, 240, 150)
            shots.push(small.toDataURL("image/jpeg", 0.87).split(",")[1])
          }
        }
        return shots
      })
      assert(new Set(frames).size > 5, key + " has insufficient change")
      let tiles = []
      for (const [j, k] of [0, 5, 9, 12, 16, 19, 22, 26, 30].entries())
        tiles.push({ input: Buffer.from(frames[k], "base64"), left: j * 240, top: 0 })
      const file = folder + "/" + rows[i].id + "-" + v
      await sharp({ create: { width: 2160, height: 150, channels: 3, background: "#000" } })
        .composite(tiles)
        .jpeg({ quality: 90 })
        .toFile(file + ".jpg")
      const raw = await Promise.all(frames.map((f) => sharp(Buffer.from(f, "base64")).raw().toBuffer()))
      await sharp(Buffer.concat(raw), {
        raw: { width: 240, height: 150 * frames.length, channels: 3, pageHeight: 150 },
      })
        .webp({ loop: 0, delay: 333, quality: 80 })
        .toFile(file + ".webp")
      results.push({ key, frames: frames.length, distinct: new Set(frames).size })
    }
    console.log(i + 1, rows[i].filename)
  }
  assert.deepEqual(errors, [])
  fs.writeFileSync(
    folder + "/steps-" + start + "-" + end + ".json",
    JSON.stringify(
      { clock: "120 steps at 12 Hz over 10 seconds, samples every fourth step", results },
      null,
      2,
    ),
  )
} finally {
  console.log(errors)
  await close()
}
