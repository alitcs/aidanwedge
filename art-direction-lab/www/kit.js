export const { sin, cos, sqrt, pow, atan2, hypot, abs, floor, min, max, exp, PI } = Math,
  TAU = PI * 2
export const clamp = (x, a = 0, b = 1) => max(a, min(b, x)),
  mix = (a, b, t) => a + (b - a) * t,
  mod = (a, b = 1) => ((a % b) + b) % b
export const smooth = (x) => ((x = clamp(x)), x * x * (3 - 2 * x))
export function seed(n = 15) {
  return () => (n = (Math.imul(1664525, n) + 1013904223) >>> 0) / 4294967296
}
export const seq = (n, f) => Array.from({ length: n }, (_, i) => f(i / max(1, n - 1), i))
export function layer(w, h, fn) {
  const canvas = document.createElement("canvas")
  canvas.width = Math.ceil(w)
  canvas.height = Math.ceil(h)
  const ctx = canvas.getContext("2d")
  fn?.(ctx)
  return canvas
}
export function paper(c, w, h, amount = 0.07) {
  const r = seed(),
    l = layer(256, 256, (g) => {
      const a = g.createImageData(256, 256)
      for (let i = 0; i < a.data.length; i += 4) {
        a.data[i] = a.data[i + 1] = a.data[i + 2] = r() < 0.5 ? 255 : 0
        a.data[i + 3] = r() * 255 * amount
      }
      g.putImageData(a, 0, 0)
    })
  const pattern = c.createPattern(l, "repeat")
  return () => {
    c.fillStyle = pattern
    c.fillRect(0, 0, w, h)
  }
}
export function grad(c, x, y, X, Y, ...colors) {
  const g = c.createLinearGradient(x, y, X, Y)
  colors.forEach((v, i) => g.addColorStop(i / (colors.length - 1), v))
  return g
}
export function light(c, x, y, r, col, end = "transparent") {
  const a = c.createRadialGradient(x, y, 0, x, y, r)
  a.addColorStop(0, col)
  a.addColorStop(1, end)
  c.fillStyle = a
  c.fillRect(x - r, y - r, r * 2, r * 2)
}
export function paint(c, fill, line, lw = 1) {
  if (fill) {
    c.fillStyle = fill
    c.fill()
  }
  if (line) {
    c.strokeStyle = line
    c.lineWidth = lw
    c.stroke()
  }
}
export function oval(c, x, y, a, b, fill, line, lw = 1, angle = 0) {
  c.beginPath()
  c.ellipse(x, y, abs(a), abs(b), angle, 0, TAU)
  paint(c, fill, line, lw)
}
export function dot(c, x, y, r, col, line, lw) {
  oval(c, x, y, r, r, col, line, lw)
}
export function path(c, points, line, lw = 1, fill) {
  c.beginPath()
  for (const p of points) c.lineTo(p[0], p[1])
  if (fill) c.closePath()
  paint(c, fill, line, lw)
}
export function line(c, x, y, X, Y, col, lw) {
  path(
    c,
    [
      [x, y],
      [X, Y],
    ],
    col,
    lw,
  )
}
export function txt(c, text, x, y, size, color, align = "left", font = "Plex") {
  c.font = size + "px " + font
  c.fillStyle = color
  c.textAlign = align
  c.fillText(text, x, y)
}
export function space(c, x, y, a = 0, k = 1, j = k) {
  c.save()
  c.translate(x, y)
  c.rotate(a)
  c.scale(k, j)
}
export function clip(c, x, y, W, H) {
  c.beginPath()
  c.rect(x, y, W, H)
  c.clip()
}
export function fit(img, w, h, z = 1, cx = 0.5, cy = 0.5) {
  const k = min(w / img.width, h / img.height) * z,
    W = img.width * k,
    H = img.height * k
  return { W, H, l: w * cx - W * 0.5, b: h * cy - H * 0.5 }
}
export function print(c, img, f) {
  c.drawImage(img, f.l, f.b, f.W, f.H)
}
export function bleed(c, img, { W, H, l, b }, w, h, frac = 0.08) {
  const a = img.width,
    d = img.height
  for (const [x, X, u, U] of [
    [0, frac, 0, l],
    [0, 1, l, W],
    [1 - frac, frac, l + W, w - l - W],
  ]) {
    if (U <= 0) continue
    c.drawImage(img, x * a, 0, X * a, d, u, b, U + 0.5, H + 0.5)
    if (b > 0) c.drawImage(img, x * a, 0, X * a, d * frac, u, 0, U + 0.5, b + 0.5)
    if (b + H < h)
      c.drawImage(img, x * a, d * (1 - frac), X * a, d * frac, u, b + H, U + 0.5, h - b - H + 0.5)
  }
}
export function slice(c, img, f, x, y, w, h) {
  c.drawImage(
    img,
    x * img.width,
    y * img.height,
    w * img.width,
    h * img.height,
    f.l + f.W * x,
    f.b + f.H * y,
    f.W * w,
    f.H * h,
  )
}
export function sample(img, W = 360) {
  const H = Math.round((W * img.height) / img.width)
  const d = layer(W, H, (c) => c.drawImage(img, 0, 0, W, H))
    .getContext("2d")
    .getImageData(0, 0, W, H).data
  return (x, y) => {
    const i = (floor(clamp(x, 0, 0.999999) * W) + W * floor(clamp(y, 0, 0.999999) * H)) * 4
    return [d[i], d[i + 1], d[i + 2]]
  }
}
export function fill(c, w, h, col) {
  c.fillStyle = col
  c.fillRect(0, 0, w, h)
}
