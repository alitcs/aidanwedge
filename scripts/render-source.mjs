import { chromium } from "playwright"
import fs from "node:fs"
const browser = await chromium.launch()
const dir = ".artifacts/cargo/"
const rows = JSON.parse(fs.readFileSync(dir + "inventory.json")).rows
const result = []
const cache = new Map()
for (const width of [1440, 390]) {
  const page = await browser.newPage({ viewport: { width, height: width === 390 ? 844 : 900 } })
  await page.route("**/*", async (route) => {
    const req = route.request()
    if (
      req.resourceType() === "media" ||
      (req.resourceType() === "document" && req.frame() !== page.mainFrame())
    )
      return route.abort()
    const url = new URL(req.url())
    if (
      ["build.cargo.site", "freight.cargo.site", "static.cargo.site"].includes(url.hostname) &&
      ["script", "stylesheet", "font", "image"].includes(req.resourceType())
    ) {
      try {
        if (!cache.has(req.url()))
          cache.set(
            req.url(),
            fetch(req.url(), { signal: AbortSignal.timeout(10000) }).then(async (r) => ({
              body: Buffer.from(await r.arrayBuffer()),
              contentType: r.headers.get("content-type"),
              status: r.status,
              headers: { "access-control-allow-origin": "*" },
            })),
          )
        return await route.fulfill(await cache.get(req.url()))
      } catch {
        return route.abort()
      }
    }
    return route.continue()
  })
  for (const { path } of rows) {
    if (
      width === 390 &&
      !["/", "/scripture", "/rollout", "/bio", "/micros", "/render", "/death-of-the-western-icon"].includes(
        path,
      )
    )
      continue
    try {
      const r = await page.goto("https://aidanwedge.com" + path, {
        waitUntil: "domcontentloaded",
        timeout: 22000,
      })
      await page.waitForTimeout(1200)
      const transparent = await page.evaluate(() => getComputedStyle(document.body).opacity === "0")
      if (transparent)
        await page.addStyleTag({
          content: "body{opacity:1!important} bodycopy,bodycopy a{color:white!important}",
        })
      const report = await page.evaluate(() => ({
        text: document.body.innerText,
        links: [...document.links].map((a) => a.href),
        media: [...document.querySelectorAll("media-item")].map((el) => [
          el.getAttribute("hash"),
          el.getAttribute("src"),
        ]),
      }))
      result.push({ path, width, transparent, status: r.status(), ...report })
      console.log(path, width, r.status(), report.text.length, report.media.length)
      if (r.status() === 429) break
      await page.screenshot({
        path: dir + width + (path.slice(1) || "root") + ".jpg",
        quality: 72,
        timeout: 6000,
      })
    } catch (e) {
      console.log(path, e.message.slice(0, 60))
    }
    fs.writeFileSync(dir + "rendered.json", JSON.stringify(result, null, 2))
  }
  await page.close()
}
await browser.close()
