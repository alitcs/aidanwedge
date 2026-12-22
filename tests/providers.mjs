import { chromium } from "playwright"
import fs from "node:fs"
const b = await chromium.launch()
const p = await b.newPage()
const report = []
for (const e of JSON.parse(fs.readFileSync("seed/entries.json")).filter((e) =>
  e.blocks.some((b) => b.type === "Video" && b.url.includes("youtu")),
)) {
  await p.goto("http://127.0.0.1:5173/work/" + e.slug)
  await p.locator(".screen button").first().click()
  await p.waitForTimeout(1000)
  const frame = p.frames()[1]
  let status = "could not verify"
  try {
    await frame.waitForFunction(
      () =>
        document.querySelector("video")?.currentTime > 0.3 ||
        document.body.innerText.match(/unavailable|age.restricted|Error [0-9]+/i),
      null,
      { timeout: 12000 },
    )
    status = await frame.evaluate(() =>
      document.querySelector("video")?.currentTime > 0.3 ? "playing" : document.body.innerText.split("\n")[0],
    )
  } catch {}
  console.log(e.slug, status)
  report.push({ slug: e.slug, status })
  fs.writeFileSync(".artifacts/providers.json", JSON.stringify(report, null, 2))
}
await b.close()
