import fs from "node:fs"
import { createHash } from "node:crypto"
import { load as parse } from "cheerio"
import { load, close } from "../server/storage"
import { path, refs, youtube, problem } from "../web/model"
type Row = {
  path: string
  dest: string
  canonical: string
  textHash: string
  targets: string[]
  children: string[]
  links: string[]
  media: { src: string }[]
}
const rows: Row[] = JSON.parse(fs.readFileSync("seed/manifest.json", "utf8"))
const state = await load()
const origin = process.env.TEST_URL || "http://127.0.0.1:5173"
const clean = (s: string) => s.replace(/\s+/g, " ").trim()
const digest = (s: string) => createHash("sha256").update(clean(s)).digest("hex")
const results = []
for (const row of rows) {
  const e = state.records[row.dest]?.live
  const issues: string[] = []
  if (!e) {
    results.push({ source: row.path, issues: ["Missing"] })
    continue
  }
  const dest = path(e)
  const expected = row.path === dest ? 200 : 301
  const alias = await fetch(origin + row.path, { redirect: "manual" })
  if (alias.status !== expected || (expected === 301 && alias.headers.get("location") !== dest))
    issues.push("Alias")
  const slash = await fetch(origin + row.path + (row.path === "/" ? "" : "/"), { redirect: "manual" })
  if (
    slash.status !== (row.path === "/" ? 200 : 301) ||
    (row.path !== "/" && slash.headers.get("location") !== dest)
  )
    issues.push("Trailing slash")
  const page = await fetch(origin + dest)
  const $ = parse(await page.text())
  if (page.status !== 200 || $("link[rel=canonical]").attr("href") !== origin + dest) issues.push("Canonical")
  const records = row.targets.flatMap((id) => state.records[id]?.live || [])
  const media = records.flatMap((e) => e.blocks.filter((b) => b.type === "Video"))
  if (row.media.some((m, i) => media[i]?.source !== m.src) || row.media.length !== media.length)
    issues.push("Player sequence")
  const text = e.blocks
    .filter((b) => ["Quote", "Paragraph", "Event", "Heading", "Credit"].includes(b.type))
    .map((b) => b.text.replaceAll("*", "").replace(/\[Substack\]\([^)]+\)/g, ""))
    .join(" ")
  const copy = [
    e.id === "death-of-the-western-icon" ? e.title : "",
    text,
    e.id === "lior-iliaev" || e.id === "first-class-fest" ? e.date : "",
  ].join(" ")
  if (!["settings", "Collection"].includes(e.id) && e.kind !== "Collection" && digest(copy) !== row.textHash)
    issues.push("Text")
  if (problem(e)) issues.push("Validation")
  if (
    row.children.length &&
    row.children.map((c) => rows.find((x) => x.path === "/" + c)?.dest).join() !== e.members.join()
  )
    issues.push("Set order")
  if (
    e.kind === "Collection" &&
    row.links.length &&
    row.links.map((c) => rows.find((x) => x.path === "/" + c)?.dest).join() !== e.members.join()
  )
    issues.push("Index order")
  for (const b of e.blocks) {
    if (b.text.includes("*") && $("em").length === 0) issues.push("Emphasis")
    if (b.type === "Credit" && !clean($("main").text()).includes(clean(b.text))) issues.push("Credit")
  }
  for (const url of row.links) {
    const linked = rows.find((x) => x.path === "/" + url)
    const href = linked?.canonical || url
    if (
      !$("a")
        .toArray()
        .some((el) => $(el).attr("href") === href) &&
      !(row.dest === "settings" && linked && state.records[linked.dest]?.live?.listed)
    )
      issues.push("Link " + url)
  }
  for (const u of new Set(refs(e))) {
    if (u.startsWith("/") && !(await fetch(origin + u, { method: "HEAD" })).ok) issues.push("Missing " + u)
  }
  results.push({
    source: row.path,
    dest,
    status: alias.status,
    media: media.length,
    youtube: media.map((b) => youtube(b.url)).filter(Boolean),
    issues,
  })
}
fs.mkdirSync(".artifacts", { recursive: true })
fs.writeFileSync(".artifacts/reconciliation.json", JSON.stringify(results, null, 2))
const failed = results.filter((x) => x.issues.length)
console.log({
  addresses: results.length,
  verified: results.length - failed.length,
  players: results.reduce((n, r) => n + (r.media || 0), 0),
  failed: failed.map((x) => [x.source, x.issues]),
})
await close()
if (failed.length) process.exitCode = 1
