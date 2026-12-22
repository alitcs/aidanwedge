import express, { type ErrorRequestHandler, type Response } from "express"
import { renderToString } from "react-dom/server"
import { z } from "zod"
import { path, sequence, type Page } from "../web/model"
import Public from "../web/Public"
import { auth, local, origin, port, protect } from "./auth"
import { media, verifyAvailable } from "./media"
import { load, history, update } from "./storage"
import { change, input, page, published, Failure } from "./catalogue"
const app = express()
app.disable("x-powered-by")
app.get("/health", (_, res) => res.send("ok"))
auth(app)
app.use("/static", express.static("dist", { index: false }))
app.use(
  "/media",
  (req, res, next) => (/^\/(?:sky-|og-moon|moon-future)/.test(req.path) ? res.sendStatus(404) : next()),
  express.static("public/media", { index: false }),
)
app.use("/fonts", express.static("public/fonts", { index: false }))
app.use(express.json({ limit: "3mb" }))
media(app)
app.get("/api/catalogue", protect, async (_req, res) => {
  const { records, feature } = await load()
  res.json({ records, feature })
})
app.get("/api/history/:id", protect, async (req, res) => {
  res.json(await history(String(req.params.id)))
})
app.post("/api/edit", protect, async (req, res) => {
  const i = input.parse(req.body)
  if (i.action === "publish") await verifyAvailable(i.data)
  const restored =
    i.action === "restore"
      ? (await history(i.data.id)).find((h) => h.rev === i.restoreRev)?.data.draft
      : undefined
  if (i.action === "restore" && !restored) throw new Failure("Revision unavailable")
  const { records, feature } = await update((s, append) => change(s, append, i, res.locals.actor, restored))
  res.json({ records, feature })
})
const esc = (s: string) =>
  s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;")
function html(res: Response, data?: Page) {
  const { current, route, settings } = data || {}
  const first = data && sequence(data.items, data.feature)[0]
  const title = !data
    ? "Studio"
    : current?.title || (route === "/" ? "" : route === "/work" ? settings?.allLabel : "Page unavailable")
  const artist = settings?.title || "Aidan Wedge"
  const documentTitle = current?.seo || [title, artist].filter(Boolean).join(" — ")
  const image = current?.poster || (route === "/" ? first?.poster : "") || "/media/original-home-3.jpg"
  const desc =
    current?.summary ||
    current?.blocks.find((b) => b.type === "Paragraph" || b.type === "Credit")?.text.slice(0, 180) ||
    settings?.tagline ||
    artist
  const url = origin + (route || "/admin")
  const social =
    data && !data.preview && res.statusCode === 200
      ? '<link rel="canonical" href="' +
        esc(url) +
        '"><meta property="og:url" content="' +
        esc(url) +
        '"><meta property="og:title" content="' +
        esc(title || artist) +
        '"><meta property="og:image" content="' +
        esc(new URL(image, origin).href) +
        '"><meta property="og:description" content="' +
        esc(desc) +
        '"><meta name="twitter:card" content="summary_large_image">'
      : '<meta name="robots" content="noindex">'
  res.set("Cache-Control", data && !data.preview ? "no-cache" : "private, no-store")
  res
    .type("html")
    .send(
      '<!doctype html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' +
        esc(documentTitle) +
        '</title><meta name="description" content="' +
        esc(desc) +
        '">' +
        social +
        (route === "/"
          ? '<link rel="preload" as="image" media="(max-width:800px)" href="/media/phone.webp" fetchpriority="high"><link rel="preload" as="image" media="(min-width:801px)" href="/media/desktop.webp" fetchpriority="high">'
          : "") +
        '<link rel="stylesheet" href="/static/style.css"><link rel="preload" href="/fonts/serif.woff2" as="font" type="font/woff2" crossorigin></head><body><div id="root">' +
        (data ? renderToString(<Public {...data} />) : "") +
        '</div><script id="page" type="application/json">' +
        JSON.stringify(data || null).replaceAll("<", "\\u003c") +
        '</script><script type="module" src="/static/' +
        (data ? "visitor" : "studio") +
        '.js"></script></body></html>',
    )
}
app.get("/admin", (_, res) => html(res))
app.get("/preview/:id", protect, async (req, res) => {
  const s = await load(),
    r = s.records[String(req.params.id)]
  if (!r?.draft) return res.sendStatus(404)
  r.live = r.draft
  if (req.query.feature === "1") s.feature = r.draft.id
  else if (s.feature === r.draft.id) s.feature = ""
  html(res, page(s, req.query.home === "1" ? "/" : path(r.draft), "", true))
})
app.get("/sitemap.xml", async (_, res) => {
  const urls = [
    "/",
    "/work",
    ...published(await load())
      .filter((e) => e.listed && e.id !== "settings")
      .map(path),
  ]
  res
    .type("xml")
    .send(
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
        urls.map((url) => "<url><loc>" + esc(origin + url) + "</loc></url>").join("") +
        "</urlset>",
    )
})
app.get(/.*/, async (req, res) => {
  let route: string
  try {
    route = decodeURIComponent(req.path).replace(/\/+$/, "") || "/"
  } catch {
    return res.sendStatus(404)
  }
  const s = await load()
  const alias = s.records[s.aliases[route]]?.live
  const data = page(s, route, new URL(req.originalUrl, origin).search)
  if (alias && route !== path(alias)) return res.redirect(301, path(alias))
  if (!data.current && !["/", "/work"].includes(route)) res.status(404)
  else if (route !== req.path) return res.redirect(301, route + data.query)
  html(res, data)
})
const errors: ErrorRequestHandler = (error, _req, res, _next) => {
  if (res.headersSent) return res.end()
  if (error?.status === 404 || error?.name === "NoSuchKey") return res.sendStatus(404)
  if (error?.status === 416) return res.sendStatus(416)
  if (error instanceof z.ZodError) {
    const issue = error.issues[0]
    return res.status(422).json({ error: issue.path.join(" · ") + " — " + issue.message })
  }
  if (error instanceof Failure) return res.status(error.status).json({ error: error.message })
  console.error("Request failed", error instanceof Error ? error.name : "Unknown")
  res.status(500).json({ error: "Could not complete the request. Your edits are still here. Please retry." })
}
app.use(errors)
app.listen(port, local ? "127.0.0.1" : "0.0.0.0", () =>
  console.log(origin, local ? "· Development identity" : "· Cognito"),
)
