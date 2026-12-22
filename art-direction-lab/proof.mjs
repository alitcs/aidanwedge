import sharp from "sharp"
import fs from "node:fs"
const rows = JSON.parse(fs.readFileSync("www/list.json"))
const first = Number(process.argv[2] || 1),
  last = Number(process.argv[3] || rows.length)
let items = []
for (let i = first; i <= last; i++)
  for (const v of ["a", "b"]) {
    const stem = "review/motion/" + rows[i - 1].id + "-" + v
    const webp = await sharp(stem + ".webp", { animated: true }).metadata()
    if (webp.pages !== 31) throw Error("Invalid sample count for " + stem)
    items.push({
      input: await sharp(stem + ".jpg")
        .resize(1440, 100)
        .toBuffer(),
      left: 0,
      top: items.length * 102,
    })
  }
await sharp({ create: { width: 1440, height: items.length * 102, channels: 3, background: "#444" } })
  .composite(items)
  .jpeg({ quality: 90 })
  .toFile("review/motion/" + first + "-" + last + ".jpg")
