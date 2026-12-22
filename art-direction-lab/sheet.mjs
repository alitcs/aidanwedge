import sharp from "sharp"
import fs from "node:fs"
const indices = process.argv.slice(2).map(Number)
const rows = JSON.parse(fs.readFileSync("manifest.json"))
  .filter((e) => !e.error)
  .filter((e, i) => !indices.length || indices.includes(i + 1))
const entries = rows.flatMap((row) => ["a", "b"].map((v) => "review/" + row.id + "/" + v))
const items = []
if (indices.length) {
  for (const [i, base] of entries.entries()) {
    for (const j of [0, 1, 2, 3, 4, 5]) {
      const m = j > 2 ? 1 : 0
      const width = m ? 104 : 360
      items.push({
        input: await sharp(base + m + "-" + ["rest", "play", "echo"][j % 3] + ".jpg")
          .resize(width, 225)
          .toBuffer(),
        top: 228 * i,
        left: m ? 1080 + 106 * (j - 3) : j * 360,
      })
    }
  }
  await sharp({
    create: { width: 1398, height: 228 * entries.length, channels: 3, background: "#252525" },
  })
    .composite(items)
    .jpeg({ quality: 90 })
    .toFile("review/batch" + indices.join("-") + ".jpg")
} else {
  for (const [i, base] of entries.entries())
    items.push({
      input: await sharp(base + "0-rest.jpg")
        .resize(320)
        .toBuffer(),
      top: Math.floor(i / 6) * 202,
      left: (i % 6) * 322,
    })
  await sharp({
    create: {
      width: 1932,
      height: Math.ceil(entries.length / 6) * 202,
      channels: 3,
      background: "#333",
    },
  })
    .composite(items)
    .jpeg({ quality: 91 })
    .toFile("review/collection.jpg")
}
