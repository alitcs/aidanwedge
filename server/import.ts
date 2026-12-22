import fs from "node:fs"
import { createHash } from "node:crypto"
import { load, update, close, root, type Change } from "./storage"
import { entry, problem, path, type Asset, type State } from "../web/model"
import { log, checkFiles } from "./catalogue"
export const digest = (value: unknown) => createHash("sha256").update(JSON.stringify(value)).digest("hex")
const read = (file: string) => JSON.parse(fs.readFileSync(file, "utf8"))
const manifest: { path: string; dest: string; fingerprint: string }[] = read("seed/manifest.json")
const transfer = root + "/media/transfer.json"
const assets: (Asset & { url: string })[] = fs.existsSync(transfer) ? read(transfer) : []
const entries = entry.array().parse(read("seed/entries.json"))
const mode = process.argv[2] || "dry"
if (mode === "apply" && process.env.NODE_ENV === "production" && assets.length !== 15)
  throw Error("Mount the verified media transfer manifest before importing")
const summary = {
  added: 0,
  updated: 0,
  unchanged: 0,
  conflict: [] as string[],
  media: assets.length,
  paths: manifest.length,
}
const apply: Change = (s, append) => {
  const fresh = !Object.keys(s.records).length
  for (const asset of assets) s.assets[asset.id] = asset
  for (const e of entries) {
    for (const b of e.blocks) {
      const a = assets.find((x) => x.url === b.src)
      if (a) {
        b.src = a.src
        b.poster = a.poster || b.poster
        b.aspect = (a.width || 16) / (a.height || 9)
      }
    }
    if (problem(e)) throw Error(e.slug + " " + problem(e))
    checkFiles(s, e)
    const r = s.records[e.id]
    const hash = digest([e, manifest.filter((m) => m.dest === e.id).map((m) => m.fingerprint)])
    if (r?.importHash?.startsWith(hash + ":")) {
      summary.unchanged++
      continue
    }
    if (
      r &&
      (r.edited ||
        r.rev !== r.published ||
        !r.importHash ||
        !r.live ||
        digest(r.draft) !== digest(r.live) ||
        (r.importHash.split(":")[1] && r.importHash.split(":")[1] !== digest(r.live)))
    ) {
      summary.conflict.push(e.id)
      continue
    }
    if (
      r &&
      r.live?.blocks.some((b) => b.src.startsWith("/files/")) &&
      !e.blocks.some((b) => b.src.startsWith("/files/"))
    ) {
      summary.conflict.push(e.id)
      continue
    }
    if (r && !r.importHash?.endsWith(":" + digest(r.live))) {
      summary.conflict.push(e.id)
      continue
    }
    const rec = {
      rev: r?.rev || 0,
      draft: e,
      live: e,
      when: "",
      published: (r?.rev || 0) + 1,
      importHash: hash + ":" + digest(e),
    }
    s.records[e.id] = rec
    if (r && path(r.live!) !== path(e)) s.aliases[path(r.live!)] = e.id
    log(append, rec, "import", "cargo")
    if (r) summary.updated++
    else summary.added++
  }
  for (const m of manifest) if (path(s.records[m.dest].draft) !== m.path) s.aliases[m.path] = m.dest
  if (fresh) s.feature = "death-of-the-western-icon"
}
if (mode === "apply") {
  const before = await load()
  const after = await update(apply)
  if (summary.added + summary.updated)
    fs.writeFileSync(root + "/import-backup.json", JSON.stringify({ before, after: digest(after) }))
} else if (mode === "rollback") {
  const { before, after }: { before: State; after: string } = read(root + "/import-backup.json")
  await update((s, append) => {
    if (digest(s) !== after) throw Error("Newer edits exist. Restore to an isolated database first.")
    for (const [id, r] of Object.entries(s.records)) {
      const prev = before.records[id]
      if (prev?.rev === r.rev) continue
      const target = prev || { draft: r.draft, archived: true, when: "", rev: 0 }
      target.rev = r.rev
      log(append, target, "rollback", "cargo")
      if (prev) s.records[id] = target
      else delete s.records[id]
    }
    s.aliases = before.aliases
    s.feature = before.feature
  })
  console.log("Restored previous publication")
} else apply(await load(), () => {})
if (mode !== "rollback") console.log(summary)
await close()
