import { chromium } from "playwright"
import fs from "node:fs"
import sharp from "sharp"
const browser = await chromium.launch()
const prefix = ".artifacts/" + (process.argv[2] || "studies") + "/"
fs.mkdirSync(prefix, { recursive: true })
const origin = process.env.TEST_URL || "http://127.0.0.1:5173"
const studies = process.argv[2] === "studies" ? ["double", "dots", "dusk"] : ["double"]
for (const [width, height] of [
  [1440, 900],
  [390, 844],
  [320, 690],
]) {
  const page = await browser.newPage({ viewport: { width, height }, hasTouch: width < 500 })
  page.on("pageerror", (e) => console.log(e.message))
  for (const s of studies) {
    await page.goto(origin + "/?study=" + s)
    await page.waitForSelector(".moving", { timeout: 8000 })
    await page.evaluate(() => document.fonts.ready)
    for (const part of s === "dots" || width === 320 ? [0] : [0, 0.3, 0.58, 0.73, 0.94]) {
      await page.evaluate((n) => scrollTo(0, n * innerHeight * 1.1), part)
      await page.waitForTimeout(150)
      await page.screenshot({ path: prefix + s + width + "-" + part + ".jpg", quality: 92 })
    }
  }
  await page.close()
}
const cells = []
for (const [i, s] of studies.entries())
  for (const w of [1440, 390]) {
    const image = await sharp(prefix + s + w + "-0.jpg")
      .resize(w === 1440 ? 768 : 222, 480)
      .toBuffer()
    cells.push({ input: image, left: w === 1440 ? 0 : 771, top: i * 483 })
  }
await sharp({ create: { width: 996, height: 483 * studies.length, channels: 3, background: "#fff" } })
  .composite(cells)
  .jpeg({ quality: 94 })
  .toFile(prefix + "overview.jpg")
await browser.close()
