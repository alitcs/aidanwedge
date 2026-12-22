import { mkdirSync, writeFileSync, readFileSync, existsSync } from "node:fs"
import { setTimeout as sleep } from "node:timers/promises"
import { createHash } from "node:crypto"
const origin = "https://aidanwedge.com"
const dir = ".artifacts/cargo"
mkdirSync(dir, { recursive: true })
const normalize = (u) => decodeURIComponent(new URL(u, origin).pathname).replace(/\/$/, "")
const inventory = readFileSync("PROGRESS.md", "utf8")
  .split("## Old site inventory")[1]
  .split("### Media checks")[0]
const paths = new Set([...inventory.matchAll(/\x60(\/[^\x60 ]*)\x60/g)].map((m) => normalize(m[1])))
paths.add("/bio")
const map = await (await fetch(origin + "/sitemap.xml")).text()
writeFileSync(dir + "/sitemap.xml", map)
for (const [, p] of map.matchAll(/<loc>(.*?)<\/loc>/g)) paths.add(normalize(p))
console.log(paths.size, "baseline + sitemap")
let gaps = 0
const rows = []
for (const path of paths) {
  const file = dir + "/" + (path.slice(1) || "root") + ".html"
  try {
    let html
    if (process.argv.includes("--resume") && existsSync(file)) html = readFileSync(file, "utf8")
    else {
      await sleep(850)
      const response = await fetch(origin + path, { signal: AbortSignal.timeout(25000) })
      if (response.status === 429) {
        console.error("Rate limited, resume later")
        break
      }
      if (!response.ok) throw Error(String(response.status))
      html = await response.text()
    }
    const state = JSON.parse(html.match(/window\.__PRELOADED_STATE__=(.*?)<\/script>/s)?.[1] || "")
    writeFileSync(file, html)
    const pages = [...Object.values(state.pages.byId), ...Object.values(state.sets?.byId || {})]
    const page = pages.find((p) => p.purl === (path.slice(1) || "home-page"))
    if (!page) throw Error("no record")
    for (const p of pages) {
      if (p.purl) paths.add("/" + p.purl)
      for (const [, href] of (p.content || "").matchAll(/href="([^"]+)"/g)) {
        const u = new URL(href, origin)
        if (u.origin === origin && !u.hash && !u.pathname.startsWith("/rss") && !u.pathname.includes(".", 1))
          paths.add(normalize(u))
      }
    }
    rows.push({
      path: path || "/",
      id: page.id,
      hash: createHash("sha256")
        .update(page.content || "")
        .digest("hex"),
    })
    console.log(path || "/", page.title)
  } catch (e) {
    console.log("gap", path, e.message.slice(0, 60))
    gaps++
  }
}
const rss = await fetch(origin + "/rss")
writeFileSync(dir + "/inventory.json", JSON.stringify({ rows, gaps, rss: rss.status }, null, 2))
console.log(rows.length, "of", paths.size, "rss", rss.status)
if (rows.length !== paths.size) process.exitCode = 1
