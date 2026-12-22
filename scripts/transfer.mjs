import { projects } from "../src/data/content.ts"
import fs from "node:fs"
import { pipeline } from "node:stream/promises"
import { execFileSync } from "node:child_process"
import ffprobe from "@ffprobe-installer/ffprobe"
import ffmpeg from "@ffmpeg-installer/ffmpeg"
import { createHash } from "node:crypto"
const folder = (process.env.DATA_DIR || ".local-data") + "/media/"
fs.mkdirSync(folder, { recursive: true })
const list = []
const probe = (file) =>
  JSON.parse(
    execFileSync(ffprobe.path, ["-v", "error", "-show_streams", "-show_format", "-of", "json", file]),
  ).streams.find((s) => s.codec_type === "video")
for (const m of projects.flatMap((p) => p.media)) {
  if (m.provider !== "file") continue
  const url = m.src.replace("/original/", "/t/original/")
  const id = createHash("sha256")
    .update(url)
    .digest("hex")
    .slice(0, 32)
    .replace(/^(.{8})(.{4})(.{4})(.{4})/, "$1-$2-$3-$4-")
  const base = folder + id
  const original = base + ".original"
  try {
    const head = await fetch(url, { method: "HEAD" })
    const bytes = Number(head.headers.get("content-length"))
    if (!head.ok || !bytes) throw Error("head " + head.status)
    if (!fs.existsSync(original) || fs.statSync(original).size !== bytes) {
      const r = await fetch(url, { signal: AbortSignal.timeout(240000) })
      if (!r.ok) throw Error("get " + r.status)
      await pipeline(r.body, fs.createWriteStream(original))
    }
    if (fs.statSync(original).size !== bytes) throw Error("size")
    const v = probe(original)
    const encode = (args) =>
      execFileSync(ffmpeg.path, ["-nostdin", "-loglevel", "error", "-y", "-i", original, ...args], {
        timeout: 600000,
      })
    if (!fs.existsSync(base + ".mp4"))
      encode([
        "-map",
        "0:v:0",
        "-map",
        "0:a?",
        "-vf",
        "scale=1280:1280:force_original_aspect_ratio=decrease,scale=trunc(iw/2)*2:trunc(ih/2)*2",
        "-vcodec",
        "libx264",
        "-threads",
        "3",
        "-pix_fmt",
        "yuv420p",
        "-preset",
        "veryfast",
        "-crf",
        "21",
        "-acodec",
        "aac",
        "-movflags",
        "+faststart",
        base + ".mp4",
      ])
    if (!fs.existsSync(base + ".webp"))
      encode(["-ss", "0.5", "-frames:v", "1", "-vf", "scale=720:-2", base + ".webp"])
    const out = probe(base + ".mp4")
    if (out.codec_name !== "h264" || Math.abs(Number(out.duration) - Number(v.duration)) > 0.5)
      throw Error("verify")
    list.push({
      id,
      url,
      bytes,
      width: v.width,
      height: v.height,
      duration: Number(out.duration),
      original: url.split("/").pop(),
      mime: head.headers.get("content-type"),
      src: "/files/" + id + ".mp4",
      poster: "/files/" + id + ".webp",
    })
    fs.writeFileSync(folder + "transfer.json", JSON.stringify(list, null, 2))
    console.log(id, "verified", out.duration)
  } catch (e) {
    console.error(id, e.message.slice(0, 150))
  }
}
if (list.length !== 15) process.exitCode = 1
