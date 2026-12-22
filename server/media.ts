import fs from "node:fs"
import { resolve } from "node:path"
import { randomUUID } from "node:crypto"
import { pipeline } from "node:stream/promises"
import { promisify } from "node:util"
import { execFile } from "node:child_process"
import type { Express } from "express"
import sharp from "sharp"
import ffmpeg from "@ffmpeg-installer/ffmpeg"
import ffprobe from "@ffprobe-installer/ffprobe"
import { GetObjectCommand, HeadObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3"
import { root, load, update } from "./storage"
import { refs, type Entry, type Asset } from "../web/model"
import { published, Failure } from "./catalogue"
import { identity, protect } from "./auth"
const run = promisify(execFile)
const Bucket = process.env.MEDIA_BUCKET
const s3 = Bucket ? new S3Client({}) : null
const folder = resolve(root, "media") + "/"
fs.mkdirSync(folder, { recursive: true })
const mime: Record<string, string> = { webp: "image/webp", mp4: "video/mp4", vtt: "text/vtt" }
const allowed = ["image/jpeg", "image/png", "image/webp", "video/mp4", "video/quicktime", "text/vtt"]
export async function store(key: string) {
  if (s3)
    await s3.send(
      new PutObjectCommand({
        Bucket,
        Key: "media/" + key,
        Body: fs.createReadStream(folder + key),
        ContentType: mime[key.split(".")[1]] || "application/octet-stream",
      }),
    )
}
async function processFile(a: Asset) {
  const base = folder + a.id
  const src = base + ".original"
  const data = Buffer.alloc(32)
  const f = await fs.promises.open(src, "r")
  try {
    await f.read(data)
  } finally {
    await f.close()
  }
  if (a.mime.startsWith("image")) {
    const image = sharp(src, { limitInputPixels: 50000000 })
    const m = await image.metadata()
    if ("image/" + m.format !== a.mime) throw Error()
    const out = await image
      .rotate()
      .resize({ width: 2600, height: 2600, fit: "inside", withoutEnlargement: true })
      .webp({ quality: 88 })
      .toFile(base + ".webp")
    a.width = out.width
    a.height = out.height
    a.src = "/files/" + a.id + ".webp"
  } else if (a.mime === "text/vtt") {
    if (!/^WEBVTT(?:\r?\n)/.test(data.toString()) || a.bytes > 1000000) throw Error()
    await fs.promises.copyFile(src, base + ".vtt")
    a.src = "/files/" + a.id + ".vtt"
  } else {
    if (data.toString("ascii", 4, 8) !== "ftyp") throw Error()
    const { stdout } = await run(
      ffprobe.path,
      ["-v", "error", "-protocol_whitelist", "file", "-show_streams", "-of", "json", src],
      { timeout: 15000 },
    )
    const v = JSON.parse(stdout).streams.find((x: { codec_type: string }) => x.codec_type === "video")
    if (!v || v.width * v.height > 33600000 || !Number(v.duration) || Number(v.duration) > 14400)
      throw Error()
    a.width = v.width
    a.height = v.height
    a.duration = Number(v.duration)
    const convert = (args: string[]) =>
      run(
        ffmpeg.path,
        ["-nostdin", "-loglevel", "error", "-protocol_whitelist", "file", "-i", src, ...args],
        { timeout: 900000 },
      )
    await convert([
      "-map",
      "0:v:0",
      "-map",
      "0:a:0?",
      "-vf",
      "scale=trunc(iw/2)*2:trunc(ih/2)*2",
      "-vcodec",
      "libx264",
      "-threads",
      "3",
      "-preset",
      "veryfast",
      "-pix_fmt",
      "yuv420p",
      "-crf",
      "21",
      "-acodec",
      "aac",
      "-movflags",
      "+faststart",
      base + ".mp4",
    ])
    await convert(["-frames:v", "1", "-vf", "scale=640:-2", base + ".webp"])
    if (!fs.statSync(base + ".webp").size || !fs.statSync(base + ".mp4").size) throw Error()
    a.src = "/files/" + a.id + ".mp4"
    a.poster = "/files/" + a.id + ".webp"
  }
  await store(a.id + ".original")
  for (const item of [a.src, a.poster]) if (item) await store(item.slice(7))
}
export async function verifyAvailable(e: Entry) {
  for (const url of new Set(refs(e).filter((x) => x.startsWith("/files/")))) {
    const name = url.slice(7)
    try {
      if (s3) await s3.send(new HeadObjectCommand({ Bucket, Key: "media/" + name }))
      else if (!(await fs.promises.stat(folder + name)).size) throw Error()
    } catch {
      throw new Failure("An attached file is missing or unavailable. Retry or replace it before publishing.")
    }
  }
}
export function media(app: Express) {
  app.post("/api/upload", protect, async (req, res) => {
    const bytes = Number(req.headers["content-length"])
    const content = req.get("content-type") || ""
    if (
      !allowed.includes(content) ||
      !Number.isSafeInteger(bytes) ||
      bytes < 1 ||
      bytes > (content.startsWith("video") ? 1024 : 30) * 1048576
    )
      throw new Failure("Use JPG, PNG, WebP or VTT up to 30 MB, or MP4 or MOV up to 1 GB.", 413)
    const id = randomUUID()
    const a: Asset = {
      id,
      mime: content,
      bytes,
      original: String(req.query.name || "upload").slice(0, 200),
      src: "",
    }
    let ok = false
    try {
      await pipeline(req, fs.createWriteStream(folder + id + ".original", { flags: "wx" }))
      if (fs.statSync(folder + id + ".original").size !== bytes) throw Error()
      await processFile(a)
      if (!(await identity(req))?.editor) throw new Failure("Session expired. Sign in and retry.", 401)
      await update((s) => {
        s.assets[id] = a
      })
      ok = true
      res.json(a)
    } catch (e) {
      if (e instanceof Failure) throw e
      throw new Failure("Could not process this file. Check the format and retry.")
    } finally {
      if (!ok || s3)
        for (const ext of ["original", "webp", "mp4", "vtt"])
          fs.rmSync(folder + id + "." + ext, { force: true })
    }
  })
  app.get("/files/:file", async (req, res) => {
    const { file } = req.params
    if (!/^[a-f0-9-]{36}\.(mp4|webp|vtt)$/.test(file)) return res.sendStatus(404)
    const state = await load()
    const a = state.assets[file.split(".")[0]]
    if (!a || ![a.src, a.poster].includes(req.path)) return res.sendStatus(404)
    const exposed = published(state).some((e) => refs(e).includes(req.path))
    if (!exposed && !(await identity(req))?.editor) return res.sendStatus(404)
    res.set({ "Cache-Control": exposed ? "no-cache" : "private, no-store", "X-Robots-Tag": "noindex" })
    if (!s3) return res.sendFile(file, { root: folder })
    const Range = req.headers.range
    if (Range && !/^bytes=\d*-\d*$/.test(Range)) return res.sendStatus(416)
    const r = await s3.send(new GetObjectCommand({ Bucket, Key: "media/" + file, Range }))
    res.type(mime[file.split(".")[1]]).set("Accept-Ranges", "bytes")
    if (r.ContentRange) res.status(206).set("Content-Range", r.ContentRange)
    if (r.ContentLength) res.set("Content-Length", String(r.ContentLength))
    await pipeline(r.Body as NodeJS.ReadableStream, res)
  })
}
