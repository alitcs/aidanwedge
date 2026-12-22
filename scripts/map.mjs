import { projects, site, homePhotos, legacyAliases } from "../src/data/content.ts"
import { entry, problem, path, youtube } from "../web/model.ts"
import fs from "node:fs"
import { load } from "cheerio"
import { createHash } from "node:crypto"
const folder = ".artifacts/cargo/"
const inventory = JSON.parse(fs.readFileSync(folder + "inventory.json"))
if (inventory.gaps || inventory.rows.length < 39) throw Error("Incomplete capture")
const pages = {},
  rows = [],
  entries = []
const names = ["Retrospective", "Fire", "Zeus", "Pandora", "Evil", "The Cave", "Baphomet", "Rockstar"]
const norm = (s) => s.replace(/\s+/g, " ").trim()
for (const item of inventory.rows) {
  const slug = item.path.slice(1)
  const html = fs.readFileSync(folder + (slug || "root") + ".html", "utf8")
  const s = JSON.parse(html.match(/window\.__PRELOADED_STATE__=(.*?)<\/script>/s)[1])
  const p = { ...(s.pages.byId[item.id] || s.sets.byId[item.id]) }
  pages[slug] = p
  const $ = load(p.content || "")
  const head = load(html.split("</head>")[0])
  const media = $("media-item")
    .toArray()
    .map((el) => {
      const node = $(el),
        m = p.media?.find((m) => m.hash === node.attr("hash"))
      return {
        src: node.attr("src") || m?.url || "https://freight.cargo.site/original/i/" + m.hash + "/" + m.name,
        width: Number(node.attr("width") || m?.width),
        height: Number(node.attr("height") || m?.height),
      }
    })
  const images = (p.media || []).map((m) => ({
    name: m.name,
    hash: m.hash,
    width: m.width,
    height: m.height,
    mime: m.mime_type,
    src: m.url || "https://freight.cargo.site/t/original/i/" + m.hash + "/" + m.name,
    thumb: m.url_thumb || m.poster?.hash,
  }))
  const links = $("a[href]")
    .toArray()
    .map((el) => $(el).attr("href"))
    .filter((h) => h !== "#")
  const children = (s.structure.byParent[p.id] || [])
    .sort((a, b) => s.structure.bySort[a] - s.structure.bySort[b])
    .map((id) => s.pages.byId[id].purl)
  const copy = load((p.content || "").replace(/<br\s*\/?>/gi, "\n"))
  const text = norm(copy.root().text())
  const fingerprint = createHash("sha256")
    .update(JSON.stringify([item.hash, images, children, p.title, p.backdrops]))
    .digest("hex")
  const dest =
    { "": "settings", "home-page": "settings", "left-nav-(desktop)": "settings", trailers: "earlier-cuts" }[
      slug
    ] ||
    legacyAliases[slug] ||
    slug
  const row = {
    ...item,
    fingerprint,
    title: p.title,
    seo: head("title").text(),
    description: head("meta[name=description]").attr("content"),
    media,
    images,
    links,
    children,
    dest,
    textHash: createHash("sha256").update(text).digest("hex"),
  }
  p.row = row
  rows.push(row)
}
function prose(p) {
  const $ = load(p.content.replace(/\s+/g, " "))
  $("a.icon-link").remove()
  $("br").replaceWith("\n")
  $("div").each((_, el) => {
    $(el).after("\n\n")
  })
  $("i").each((_, el) => {
    $(el).replaceWith(
      $(el)
        .text()
        .split(/(\n\s*\n)/)
        .map((t) => (t.trim() ? "*" + t.trim() + "*" : t))
        .join(""),
    )
  })
  $('a[href^="https"]').each((_, el) => {
    $(el).replaceWith("[" + ($(el).text() || "Substack") + "](" + $(el).attr("href") + ")")
  })
  const raw = $.root()
    .text()
    .replace(/\xa0/g, " ")
    .replace(/ *\n */g, "\n")
    .trim()
  return raw
    .split(/\n{2,}/)
    .filter(Boolean)
    .flatMap((text) => {
      const [label, ...rest] = text.split("\n")
      if (/^(\d{4}|Present Day|\d\.\d)$/.test(label))
        return [
          { type: /\./.test(label) ? "Heading" : "Event", text: label },
          ...(rest.length ? [{ type: "Paragraph", text: rest.join("\n") }] : []),
        ]
      return [{ type: "Paragraph", text }]
    })
}
function add(data) {
  const e = entry.parse(data)
  if (problem(e)) throw Error(e.slug + " " + problem(e))
  entries.push(e)
}
add({
  id: "settings",
  slug: "home",
  title: site.name,
  email: site.email,
  kind: "Settings",
  tagline: "Writer, Director, Filmmaker",
  blocks: [
    ...["instagram", "substack", "youtube"].map((k, i) => ({
      type: "Link",
      text: ["Instagram", "Substack", "YouTube"][i],
      url: site[k],
    })),
    {
      type: "Gallery",
      pictures: homePhotos.map((h) => ({ ...h, source: h.sourceUrl, alt: "Sky study · " + h.alt })),
    },
  ],
  source: site.originalUrl,
})
add({
  id: "bio",
  slug: "bio",
  kind: "Bio",
  title: "Bio",
  trail: false,
  poster: site.portrait,
  blocks: prose(pages.bio),
  source: "https://aidanwedge.com/bio",
})
const alternate = []
for (const [index, project] of projects.entries()) {
  const { slug, title, cover, displayDate, sourceUrl, parent, children } = project
  const original = decodeURIComponent(new URL(sourceUrl).pathname.slice(1))
  const p = pages[original]
  const kind = children
    ? "Collection"
    : slug === "lore"
      ? "Timeline"
      : project.type === "essay"
        ? "Writing"
        : slug === "render"
          ? "Mixed"
          : "Film"
  const current = p.row.media.filter(
    (m) => slug !== "micros" && (original !== "micros" || youtube(m.src) === project.id),
  )
  const blocks = current.map((m) => {
    const yt = youtube(m.src)
    return {
      type: "Video",
      source: m.src,
      ...(yt
        ? {
            url: m.src,
            poster: cover,
            providerTitle:
              parent === "rollout"
                ? names[index - 2]
                : slug === "lior-iliaev"
                  ? "All For RPK | A Collection by Lior Iliaev"
                  : slug === "first-class-fest"
                    ? "Che Headline"
                    : title,
          }
        : {
            src: m.src.replace("/original/", "/t/original/"),
            aspect: m.width / m.height,
            poster: project.media.find((x) => x.src === m.src)?.poster,
            label: m.src.split("/").pop(),
          }),
    }
  })
  const body = children || original === "micros" ? [] : prose(p)
  if (slug === "death-of-the-western-icon") {
    body.shift()
    body.forEach((b) => {
      b.type = "Credit"
    })
  }
  if (parent === "clients") {
    body.pop()
    body.forEach((b) => {
      b.type = "Credit"
    })
  }
  const group = projects.find((x) => x.children?.includes(slug))
  const data = {
    id: slug,
    slug,
    title,
    short: ["the-over-optimization-of-everything", "the-future-of-art-metaphysics"].includes(slug)
      ? title.slice(4)
      : "",
    kind,
    poster: slug === "death-of-the-western-icon" ? "/media/film-title.jpg" : cover,
    blocks: [...blocks, ...body, ...(project.related || []).map((related) => ({ type: "Related", related }))],
    members: children,
    group: group?.slug,
    position: (group?.children.indexOf(slug) ?? 0) + 1,
    trail: !group,
    listed: !["render", "clients"].includes(slug) && parent !== "clients",
    order: index + 1,
    date: displayDate,
    precision: displayDate ? (parent === "clients" ? "month" : "day") : "",
    source: sourceUrl,
    seo: p.row.seo === title + " — Aidan Wedge" || original === "micros" ? "" : p.row.seo,
  }
  add(data)
  const alt = Object.keys(legacyAliases).find(
    (a) => a !== original && legacyAliases[a] === slug && pages[a]?.row.media.length,
  )
  if (alt) {
    const prev = pages[alt].row
    const m = prev.media[0]
    const id = slug + "-cargo"
    prev.dest = id
    alternate.push(id)
    add({
      ...data,
      id,
      slug: id,
      group: "earlier-cuts",
      listed: false,
      trail: false,
      position: 8 - alternate.length,
      source: "https://aidanwedge.com/" + encodeURI(alt),
      seo: prev.seo,
      blocks: [
        {
          type: "Video",
          src: m.src.replace("/original/", "/t/original/"),
          source: m.src,
          aspect: m.width / m.height,
          poster: cover,
        },
        ...prose(pages[alt]),
        { type: "Related", related: slug },
      ],
    })
  }
}
add({
  id: "earlier-cuts",
  slug: "earlier-cuts",
  title: "Trailers",
  kind: "Collection",
  listed: false,
  trail: false,
  members: pages.trailers.row.children.map((c) => pages[c].row.dest),
})
for (const r of rows) {
  const e = entries.find((e) => e.id === r.dest)
  if (!e) throw Error(r.path)
  r.canonical = path(e)
  r.targets = r.dest === "micros" ? [r.dest, ...e.members] : [r.dest]
  r.review = "Mapped · owner review pending"
  for (const img of r.images) {
    const target = entries.find((a) =>
      a.blocks.some(
        (b) =>
          (b.source && b.source.includes(img.hash)) ||
          (youtube(b.url) && youtube(b.url) === youtube(img.src)),
      ),
    )
    const photo = homePhotos.find((h) => h.sourceUrl.includes(img.hash))
    img.destination =
      photo?.src ||
      (e.id === "bio"
        ? site.portrait
        : img.name === "thumb-Large.jpg"
          ? "/media/film-title.jpg"
          : target?.id || "Metadata only · unused upload retained for review")
  }
  for (const m of r.media) {
    const dest = entries.find((e) => e.blocks.some((b) => b.source === m.src))
    if (!dest) throw Error("Missing media " + r.path)
    m.destination = dest.id
    m.resolved = m.src.replace("/original/", "/t/original/")
    m.poster = dest.poster || dest.blocks.find((b) => b.source === m.src)?.poster || "Derived on transfer"
  }
}
fs.writeFileSync("seed/entries.json", JSON.stringify(entries, null, 2) + "\n")
fs.writeFileSync("seed/manifest.json", JSON.stringify(rows, null, 2) + "\n")
console.log(rows.length, "paths", entries.length, "records", rows.flatMap((r) => r.media).length, "players")
