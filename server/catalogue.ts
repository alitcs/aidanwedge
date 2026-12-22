import {
  entry,
  problem,
  refs,
  path,
  sequence,
  type Entry,
  type State,
  type History,
  type RecordData,
  type Page,
} from "../web/model"
import { existsSync } from "node:fs"
import { z } from "zod"
export class Failure extends Error {
  constructor(
    message: string,
    public status = 422,
  ) {
    super(message)
  }
}
export const input = z.object({
  action: z.enum(["save", "publish", "archive", "unpublish", "restore", "recover"]),
  rev: z.number().int().nonnegative(),
  data: entry,
  feature: z.boolean().optional(),
  baseFeature: z.string().optional(),
  restoreRev: z.number().optional(),
})
type Input = z.infer<typeof input>
type Append = (h: History) => void
export function log(append: Append, r: RecordData, action: string, actor: string) {
  r.rev++
  r.when = new Date().toISOString()
  append({ rev: r.rev, when: r.when, action, actor, data: r })
}
export function checkFiles(s: State, e: Entry) {
  for (const url of refs(e)) {
    if (url.startsWith("/media/") && !existsSync("public" + url))
      throw new Failure("This cover is missing. Replace it before publishing.")
    if (url.startsWith("/files/") && !Object.values(s.assets).some((a) => a.src === url || a.poster === url))
      throw new Failure("Upload incomplete. Choose the file again.")
  }
}
function relocate(s: State, old: Entry | undefined, e: Entry, append: Append, actor: string) {
  if (old?.group === e.group && old?.position === e.position) return
  if (
    e.group &&
    (!s.records[e.group]?.live || s.records[e.group].live?.kind !== "Collection" || e.id === e.group)
  )
    throw new Failure("Choose a published collection")
  for (const key of new Set([old?.group, e.group])) {
    if (!key) continue
    const c = s.records[key]
    if (!c?.live) continue
    const move = (doc: Entry) => {
      const members = doc.members.filter((id) => id !== e.id)
      if (e.group === key) members.splice(e.position - 1, 0, e.id)
      return { ...doc, members }
    }
    c.edited = true
    c.live = move(c.live)
    c.draft = move(c.draft)
    if (c.published === c.rev) c.published++
    log(append, c, "Chapter order", actor)
  }
}
export function change(s: State, append: Append, i: Input, actor: string, restored?: Entry) {
  const e = restored || i.data
  const { id } = e
  const old = Object.hasOwn(s.records, id) ? s.records[id] : undefined
  if (!old && !/^[a-f0-9-]{36}$/.test(id)) throw new Failure("Invalid project ID")
  if (old?.rev !== i.rev && (old || i.rev !== 0))
    throw new Failure("A newer revision exists. Copy your edits, then reload the latest revision.", 409)
  if (
    (e.kind === "Settings") !== (id === "settings") ||
    (e.kind === "Bio") !== (id === "bio") ||
    (old && old.draft.kind !== e.kind)
  )
    throw new Failure("Project format cannot change")
  if (
    Object.values(s.records).some(
      (r) => r.draft.id !== id && (r.live?.slug === e.slug || r.draft.slug === e.slug),
    ) ||
    (s.aliases[path(e)] && s.aliases[path(e)] !== id)
  )
    throw new Failure("That address is taken. Change the slug in Settings.", 409)
  const r: RecordData = { ...old, rev: i.rev, draft: e, when: "" }
  s.records[id] = r
  r.edited = true
  r.pendingFeature = i.action === "save" ? i.feature : undefined
  if (i.action === "publish") {
    if (r.archived) throw new Failure("Restore this project first")
    const error = problem(e)
    if (error) throw new Failure(error)
    checkFiles(s, e)
    if (e.members.some((m) => m === id || !Object.hasOwn(s.records, m)))
      throw new Failure("Check the chapter list")
    if (i.feature !== undefined && i.baseFeature !== s.feature)
      throw new Failure("The home feature changed. Reload before publishing.", 409)
    if (i.feature && (!e.listed || ["Bio", "Settings"].includes(e.kind)))
      throw new Failure("Only listed work can be featured")
    if (r.live && path(r.live) !== path(e)) s.aliases[path(r.live)] = id
    relocate(s, r.live, e, append, actor)
    r.live = e
    r.published = r.rev + 1
    if (i.feature) s.feature = id
    else if (s.feature === id && (i.feature === false || !e.listed)) s.feature = ""
  } else if (i.action === "archive" || i.action === "unpublish") {
    if (["settings", "bio"].includes(id)) throw new Failure("Keep identity and contact available")
    if (r.live) s.aliases[path(r.live)] = id
    delete r.live
    delete r.published
    if (s.feature === id) s.feature = ""
    r.archived = i.action === "archive"
  } else if (i.action === "recover") r.archived = false
  log(append, r, i.action, actor)
}
export function published(s: State) {
  return Object.values(s.records)
    .flatMap((r) => (r.live ? [r.live] : []))
    .sort((a, b) => a.order - b.order)
}
export function page(s: State, route: string, query = "", preview = false): Page {
  const all = published(s)
  const settings =
    s.records.settings?.live ??
    entry.parse({ id: "settings", kind: "Settings", title: "Aidan Wedge", slug: "home" })
  const current = all.find((e) => path(e) === route && e.id !== "settings")
  const selected = new Set([current?.id, ...(current?.members || [])])
  const items = all
    .filter(
      (e) =>
        e.kind !== "Settings" && (e.listed || selected.has(e.id) || e.members.includes(current?.id || "")),
    )
    .map(({ blocks, ...rest }) => {
      const available = (id: string) => !!s.records[id]?.live
      return {
        ...rest,
        members: rest.members.filter(available),
        group: available(rest.group) ? rest.group : "",
      }
    })
  const feature = sequence(items, s.feature)[0]?.id || ""
  const clean = (e: Entry) => ({
    ...e,
    members: e.members.filter((id) => items.some((x) => x.id === id)),
    blocks: e.blocks.filter((b) => b.type !== "Related" || items.some((x) => x.id === b.related)),
  })
  return {
    settings: clean(settings),
    items,
    feature,
    current: current && clean(current),
    route,
    query,
    preview,
  }
}
