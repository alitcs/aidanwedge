import { launch, url } from "./browser.mjs"
import { sync } from "./sync.mjs"
import sharp from "sharp"
import fs from "node:fs"
const rows = (await sync()).filter((e) => !e.error)
const indices = process.argv.slice(2).map(Number)
const batch = rows.filter(
  (r, i) => r.a.version && r.b.version && (!indices.length || indices.includes(i + 1)),
)
const { browser, close } = await launch()
const errors = []
const folder = (r) => "review/" + r.id
const stamp = new Date().toISOString()
const dimensions = [
  [1280, 800],
  [390, 844],
]
try {
  await Promise.all(
    dimensions.map(async ([width, height], m) => {
      const p = await browser.newPage({
        viewport: { width, height },
        hasTouch: !!m,
        isMobile: !!m,
        deviceScaleFactor: 1,
      })
      p.on("console", (msg) => {
        if (msg.type() === "error") errors.push(msg.text())
      })
      p.on("pageerror", (e) => errors.push(e.message))
      p.on("response", (r) => {
        if (!r.ok() && r.status() !== 304) errors.push(r.url())
      })
      const touch = await p.context().newCDPSession(p)
      const send = (type, x, y) =>
        touch.send("Input.dispatchTouchEvent", {
          type,
          touchPoints: type === "touchEnd" ? [] : [{ x: x * width, y: y * height, id: 1 }],
        })
      const ready = (key) =>
        p.waitForFunction((k) => document.querySelector("canvas").dataset.ready === k, key, {
          timeout: 5500,
        })
      for (const row of batch) {
        console.log(m ? "Phone" : "Desktop", row.filename)
        fs.mkdirSync(folder(row), { recursive: true })
        for (const v of ["a", "b"]) {
          const key = row.id + "/" + v,
            stem = folder(row) + "/" + v + m
          await p.goto(url + "#" + key)
          await ready(key)
          await p.waitForTimeout(210)
          await p.screenshot({ path: stem + "-rest.jpg", quality: 90 })
          if (m) await send("touchStart", 0.24, 0.38)
          else {
            await p.mouse.move(width * 0.24, height * 0.38)
            await p.mouse.down()
          }
          for (const [x, y] of [
            [0.85, 0.69],
            [0.08, 0.13],
            [0.7, 0.36],
            [0.66, 0.57],
            [0.74, 0.4],
          ]) {
            if (m) await send("touchMove", x, y)
            else await p.mouse.move(x * width, y * height, { steps: 2 })
            await p.waitForTimeout(85)
          }
          await p.waitForTimeout(490)
          await p.screenshot({ path: stem + "-play.jpg", quality: 90 })
          if (m) await send("touchEnd")
          else await p.mouse.up()
          await p.waitForTimeout(300)
          await p.screenshot({ path: stem + "-echo.jpg", quality: 82 })
          const other = v === "a" ? "b" : "a"
          await p.keyboard.press(other)
          await ready(row.id + "/" + other)
          await p.keyboard.press(v)
          await ready(key)
        }
      }
      await p.close()
    }),
  )
  if (errors.length) throw Error(errors.join("\n"))
  for (const row of batch) {
    for (const v of ["a", "b"]) {
      const evidence = [0, 1].flatMap((m) =>
        ["rest", "play", "echo"].map((t) => folder(row) + "/" + v + m + "-" + t + ".jpg"),
      )
      fs.writeFileSync(
        folder(row) + "/" + v + ".json",
        JSON.stringify(
          {
            version: row[v].version,
            stamp,
            dimensions,
            gesture: "Press, reverse across both axes, hold, release, switch and return",
            evidence,
          },
          null,
          2,
        ),
      )
    }
  }
  await sync()
} finally {
  console.log(errors)
  await close()
}
