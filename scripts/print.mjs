import sharp from "sharp"
// Small colour separations, all sampled from the artist's existing frames.
const media = "public/media/"
const plate = async (name) =>
  sharp(media + name + ".jpg")
    .removeAlpha()
    .raw()
    .toBuffer()
const [coyote, blue, sky] = await Promise.all(["coyote", "perfect-blue", "original-home-1"].map(plate))
const clamp = (x) => Math.min(1, Math.max(0, x))
const mix = (a, b, t) => a.map((c, i) => c + (b[i] - c) * clamp(t))
const read = (a, x, y, w = 1280) => {
  const n = 3 * (Math.floor(y) * w + Math.floor(x))
  return [a[n], a[n + 1], a[n + 2]]
}
let seed = 103
const random = () => {
  seed = (seed * 16807) % 2147483647
  return seed / 2147483647
}
const w = 2400,
  h = 1500
const pixels = Buffer.alloc(w * h * 3)
for (let y = 0; y < h; y++)
  for (let x = 0; x < w; x++) {
    const u = x / w,
      v = y / h
    const film = read(sky, u * 1599, v * 899, 1600)
    let rgb = mix([33, 68, 107], [112, 153, 179], 0.18 + v * 0.7 + (film[1] - 115) * 0.003)
    rgb = mix(rgb, [249, 229, 185], (v - 0.38) * 2.45)
    // Cloud shapes extracted from the small cluster above the mesa.
    for (const [left, top, scale] of [
      [-0.18, 0.355, 6.4],
      [0.74, 0.22, 7.6],
      [0.14, 0.593, 2.3],
      [0.36, 0.55, 1.5],
    ]) {
      const sx = 488 + (x - left * w) / scale,
        sy = (y - h * top) / scale
      if (sx > 488 && sx < 798 && sy >= 1 && sy < 120) {
        const [r, g, b] = read(blue, sx, sy)
        const mask = clamp((r - b + 82) / 72) * clamp(sy / 6)
        rgb = mix(rgb, mix([74, 103, 128], [255, 246, 213], (r - 104) / 135), mask * 0.92)
      }
    }
    // A strip of unprinted paper and two low exposures of desert.
    if (v > 0.642 && v < 0.649) rgb = [244, 235, 204]
    if (v >= 0.649) {
      const sx = 566 + Math.abs(1 - ((u * 1.31 + 0.29) % 2)) * 710,
        sy = 221 + (v - 0.649) * 1350
      const [r, g, b] = read(blue, sx, sy)
      if (sy < 342) {
        if ((g > 100 && b > 115 && b > r) || sy < 230)
          rgb = mix([221, 216, 197], [255, 243, 200], (v - 0.64) * 13)
        else rgb = mix([55, 79, 94], [237, 208, 165], (r + g + b) / 540)
      } else rgb = mix([30, 46, 42], [182, 184, 91], (r + g + b - 55) / 455)
    }
    // Hand matte the harvester and figure into the grass.
    const sx = 775 + (x - w * 0.677) / 1.03,
      sy = (y - h * 0.55) / 1.03
    if (sy >= 0 && sy < 718 && sx > 110 && sx < 1260) {
      const [r, g, b] = read(coyote, sx, sy)
      let matte = clamp((134 - b) / 46) * clamp((sx - 200) / 160) * clamp((1210 - sx) / 160)
      if (sy < 430 && (sx < 580 || sx > 980)) matte *= clamp((sy - 373) / 58)
      if (sy < 174 && (sx < 692 || sx > 864)) matte = 0
      if (sy >= 430)
        matte = Math.max(matte, clamp((sy - 430) / 44) * clamp((sx - 180) / 162) * clamp((1210 - sx) / 166))
      const tone = (r + g + b - 44) / 530
      rgb = mix(
        rgb,
        g > r * 1.19 && g > b * 1.04
          ? mix([18, 36, 26], [193, 194, 79], tone * 1.7)
          : mix([12, 29, 34], [246, 226, 180], tone * 1.45),
        matte,
      )
    }
    const noise = (random() + random() + random() - 1.5) * 22
    for (let i = 0; i < 3; i++) pixels[(y * w + x) * 3 + i] = Math.min(255, Math.max(0, rgb[i] + noise))
  }
const print = sharp(pixels, { raw: { width: w, height: h, channels: 3 } })
await print
  .clone()
  .webp({ quality: 86 })
  .toFile(media + "print.webp")
await print
  .clone()
  .resize(1200)
  .webp({ quality: 88 })
  .toFile(media + "proof.webp")
await print.clone().resize(960).jpeg().toFile(".artifacts/plate.jpg")
