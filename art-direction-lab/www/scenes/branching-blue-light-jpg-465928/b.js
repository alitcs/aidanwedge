import {
  sin,
  cos,
  atan2,
  hypot,
  floor,
  max,
  TAU,
  clamp,
  seed,
  paper,
  light,
  dot,
  space,
  fill,
} from "../../kit.js"
export default function make({ c, w, h, s }) {
  if (s < 500) {
    c.canvas.width = w
    c.canvas.height = h
  }
  const r = seed(87),
    grain = paper(c, w, h, 0.105),
    branches = []
  function fork(x, y, a, L, j, d) {
    const P = [[x, y]]
    for (let i = 1; i <= 12; i++) {
      a += r() * 0.35 - 0.175
      x += (cos(a) * L) / 12
      y += (sin(a) * L) / 12
      P.push([x, y])
      if (j && i % 4 === 0)
        fork(
          x,
          y,
          a + (r() > 0.5 ? -1 : 1) * (0.4 + r() * 0.85),
          L * (0.45 + r() * 0.26),
          j - 1,
          d + (i * L) / 12,
        )
    }
    for (const a of P) a.push(hypot(...a))
    branches.push({ P, L, d, j })
  }
  for (let i = 0; i < 14; i++) fork(0, 0, (i * TAU) / 14, 0.18 + r() * 0.12, s < 500 ? 4 : 5, 0)
  branches.sort((a, b) => a.j - b.j)
  return ({ t, x, y, hold, clicks }) => {
    fill(c, w, h, "#0a1546")
    const X = w * (0.5 + (x - 0.5) * 0.34),
      Y = h * (0.49 + (y - 0.5) * 0.38)
    light(c, X, Y, s * 0.86, "#134af2")
    space(c, X, Y, -0.08 * t, s * (0.86 + hold * 0.32))
    const a = atan2(y - 0.5, x - 0.5) + t * 0.08
    let depth = -1,
      A = cos(a),
      B = sin(a)
    c.fillStyle = "#fff8"
    for (const { P, L, d, j } of branches) {
      if (depth !== j) {
        if (depth !== -1) c.stroke()
        c.beginPath()
        c.strokeStyle = j > 2 ? "#f7ffffc4" : j ? "#8ee7ffaa" : "#89aaff70"
        c.lineWidth = (0.55 + j * j * 0.09) / s
        depth = j
      }
      const age = 0.35 + 0.16 * sin(t * 0.68) + hold * 0.48
      const f = clamp((age - d) / L, 0.02, 1)
      const end = max(1, floor(f * 12))
      for (let i = 0; ; i = Math.min(i + (j < 2 ? 3 : 2), end)) {
        const p = P[i],
          u = p[0],
          v = p[1],
          k = p[2],
          g = k * k * hold * 0.82
        const X = u + g * A + 0.018 * sin(v * 9 + t) * k,
          Y = v + g * B + 0.03 * cos(u * 12 + t) * k
        if (i) c.lineTo(X, Y)
        else c.moveTo(X, Y)
        if (i === end) break
      }
      if (!j && f > 0.6) {
        const [u, v] = P[12],
          k = hypot(u, v),
          g = k * k * hold * 0.82
        c.fillStyle = "#fff8"
        c.fillRect(
          u + g * cos(a) + 0.018 * sin(v * 9 + t) * k,
          v + g * sin(a) + 0.03 * cos(u * 12 + t) * k,
          1.4 / s,
          1.4 / s,
        )
      }
    }
    c.stroke()
    c.restore()
    for (const p of clicks) {
      const k = (t - p.t) * 0.42
      if (k < 1) dot(c, p.x * w, p.y * h, s * k, null, "rgba(177,226,255," + (1 - k) * 0.65 + ")", 0.7)
    }
    grain()
  }
}
