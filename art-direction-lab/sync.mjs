import fs from "node:fs"
import path from "node:path"
import sharp from "sharp"
import { createHash } from "node:crypto"
const read = (p) => (fs.existsSync(p) ? JSON.parse(fs.readFileSync(p)) : null)
const save = (p, v) => fs.writeFileSync(p, JSON.stringify(v, null, 2) + "\n")
const hash = (b) => createHash("sha256").update(b).digest("hex")
export async function sync() {
  const old = read("manifest.json") ?? []
  const sources = fs
    .readdirSync("../images", { withFileTypes: true })
    .filter((e) => e.isFile() && /\.(png|jpe?g|webp|avif|gif|tiff?|bmp|svg|heic|jfif)$/i.test(e.name))
    .map((e) => e.name)
    .sort(new Intl.Collator("en", { numeric: true }).compare)
  const rows = [],
    list = []
  fs.mkdirSync("www/assets", { recursive: true })
  for (let name of ["bodoni-moda", "ibm-plex-mono"])
    fs.copyFileSync(
      "node_modules/@fontsource/" + name + "/files/" + name + "-latin-400-normal.woff2",
      "www/assets/" + name + ".woff2",
    )
  for (const filename of sources) {
    const id =
      filename
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "") +
      "-" +
      hash(filename).slice(0, 6)
    const r = { filename, id, ...old.find((e) => e.id === id), ...read("notes/" + id + ".json") }
    rows.push(r)
    try {
      const bytes = fs.readFileSync(path.join("../images", filename))
      const image = sharp(bytes)
      const { width, height, format } = await image.metadata()
      r.size = [width, height]
      const file = id + "." + (["jpeg", "webp", "png", "avif", "gif"].includes(format) ? format : "png")
      const asset = "assets/" + file
      const digest = hash(bytes)
      if (r.digest !== digest || !fs.existsSync("www/" + asset)) {
        await image.stats()
        fs.writeFileSync(
          "www/" + asset,
          file.endsWith(".png") && format !== "png" ? await image.png().toBuffer() : bytes,
        )
      }
      r.digest = digest
      delete r.error
      list.push({ filename, id, asset })
    } catch (e) {
      r.error = e.message
      console.warn(filename, r.error)
      continue
    }
    r.observation ??= ""
    for (const side of ["a", "b"]) {
      const p = "www/scenes/" + id + "/" + side + ".js"
      const built = fs.existsSync(p)
      const version = built
        ? hash(
            fs.readFileSync(p) +
              r.digest +
              fs.readFileSync("www/kit.js") +
              fs.readFileSync("www/room.js"),
          )
        : null
      const review = read("review/" + id + "/" + side + ".json")
      r[side] = {
        concept: r[side + "Idea"] || "",
        implementation: built ? "implemented" : "missing",
        version,
        browser: review?.version === version ? review : "pending",
        ...read("notes/" + id + "-" + side + ".json"),
      }
    }
  }
  save("manifest.json", rows)
  save("www/list.json", list)
  console.log(
    list.length +
      " readable files, " +
      rows.filter((r) => !r.error && r.a.version && r.b.version).length +
      " complete pairs",
  )
  return rows
}
if (process.argv[1] === path.resolve("sync.mjs")) await sync()
