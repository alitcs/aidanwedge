import sharp from "sharp"
import fs from "node:fs"
for (const name of ["film-title", "luna", "perfect-blue", "retrospective"]) {
  const src = "public/media/" + name
  await sharp(src + ".jpg")
    .resize(name === "luna" ? 420 : 960)
    .webp({ quality: 81 })
    .toFile(src + ".webp")
  console.log(name, fs.statSync(src + ".webp").size)
}
await sharp("public/media/print.webp").resize(1050).webp({ quality: 68 }).toFile("public/media/phone.webp")
await sharp("public/media/print.webp").resize(1850).webp({ quality: 77 }).toFile("public/media/desktop.webp")
