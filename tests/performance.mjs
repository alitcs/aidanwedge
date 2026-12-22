import { chromium } from "playwright"
import fs from "node:fs"
const browser = await chromium.launch()
const p = await browser.newPage({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 2,
  hasTouch: true,
})
const client = await p.context().newCDPSession(p)
await client.send("Emulation.setCPUThrottlingRate", { rate: 4 })
await client.send("Network.enable")
await client.send("Network.emulateNetworkConditions", {
  offline: false,
  latency: 100,
  downloadThroughput: 200000,
  uploadThroughput: 100000,
})
await p.addInitScript(() => {
  window.stats = { LCP: 0, CLS: 0, longestInteraction: 0 }
  for (const type of ["largest-contentful-paint", "layout-shift", "event"])
    new PerformanceObserver((list) => {
      for (const e of list.getEntries()) {
        if (type === "largest-contentful-paint")
          Object.assign(window.stats, { LCP: e.startTime, element: e.element?.className })
        if (type === "layout-shift" && !e.hadRecentInput) window.stats.CLS += e.value
        if (type === "event" && e.interactionId)
          window.stats.longestInteraction = Math.max(e.duration, window.stats.longestInteraction)
      }
    }).observe({ type, buffered: true, durationThreshold: 16 })
})
await p.goto("http://127.0.0.1:5173")
await p.waitForSelector(".moving")
await p.waitForTimeout(800)
await p.locator(".toggle").tap()
await p.waitForTimeout(500)
const data = await p.evaluate(() => ({
  ...window.stats,
  resources: performance
    .getEntriesByType("resource")
    .map((r) => [r.name.split("/").at(-1), r.transferSize, Math.floor(r.responseEnd)]),
  bytes: performance.getEntriesByType("resource").reduce((n, r) => n + r.transferSize, 0),
}))
console.log(data)
fs.writeFileSync(".artifacts/performance.json", JSON.stringify(data, null, 2))
await browser.close()
