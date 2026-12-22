import type { Entry, Summary } from "./model"
export function youtube(src: string) {
  try {
    const u = new URL(src)
    if (
      u.protocol !== "https:" ||
      !["youtube.com", "www.youtube.com", "m.youtube.com", "www.youtube-nocookie.com", "youtu.be"].includes(
        u.hostname,
      )
    )
      return
    const id =
      u.hostname === "youtu.be"
        ? u.pathname.slice(1)
        : u.pathname === "/watch"
          ? u.searchParams.get("v")
          : u.pathname.match(/^\/(?:embed|shorts)\/([\w-]+)$/)?.[1]
    if (id && /^[\w-]{11}$/.test(id)) return id
  } catch {
    return
  }
}
export function path(e: Pick<Entry, "kind" | "slug" | "id">) {
  if (e.id === "settings") return "/"
  if (e.id === "bio" || e.id === "lore") return "/" + e.id
  return (e.kind === "Collection" ? "/collections/" : "/work/") + e.slug
}
export function sequence(items: Summary[], feature: string) {
  const eligible = items.filter((i) => i.listed && !["Bio", "Settings"].includes(i.kind))
  const first = eligible.find((e) => e.id === feature) || eligible.find((e) => e.trail) || eligible[0]
  return first ? [first, ...eligible.filter((i) => i.trail && i !== first)] : []
}
