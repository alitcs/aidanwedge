import {
  sin,
  cos,
  layer,
  atan2,
  floor,
  PI,
  TAU,
  mod,
  seq,
  paper,
  light,
  dot,
  path,
  space,
  fill,
} from "../../kit.js"
export default function make({ c, w, h, s }) {
  // The enamel has no strokes below a CSS pixel. Rasterise its moving layer at that scale on phones.
  if (s < 500) {
    c.canvas.width = w
    c.canvas.height = h
  }
  const ground = layer(w, h, (g) => {
    fill(g, w, h, "#c6bdb0")
    light(g, w * 0.45, h * 0.4, s * 0.67, "#fffef7bd")
  })
  const grain = paper(c, w, h, 0.1),
    R = s * 0.207
  // Small screens use cached beads instead of evaluating hundreds of glaze gradients per frame.
  const bead = layer(64, 64, (g) => {
    const glaze = g.createRadialGradient(21, 18, 1, 32, 32, 32)
    glaze.addColorStop(0, "#fffffe")
    glaze.addColorStop(0.46, "#efe6d6")
    glaze.addColorStop(0.93, "#908779")
    glaze.addColorStop(1, "#fff8dc")
    dot(g, 32, 32, 32, glaze)
  })
  return ({ x, y, t, hold, travel, clicks }) => {
    c.drawImage(ground, 0, 0)
    space(c, w * 0.5, h * 0.47, t * 0.069 + (x - 0.5) * 1.39)
    const tip = 0.69 + 0.94 * (y - 0.5)
    const P = (a) => {
      const r = R * (1.4 + 0.5 * cos(a * 3)),
        k = 2 * a
      let X = r * cos(k),
        Y = r * sin(k),
        Z = R * 0.86 * sin(a * 3 + t * 0.27)
      return [
        X + hold * R * 0.46 * cos(a * 7 + t),
        Y * cos(tip) - Z * sin(tip),
        Z * cos(tip) + Y * sin(tip),
      ]
    }
    const N = s < 500 ? 188 : 228
    const rows = seq(N, (_, i) => {
      let a = (i / N) * TAU,
        [X, Y, Z] = P(a),
        [U, V] = P(a + 0.002),
        angle = atan2(V - Y, U - X) + PI / 2
      const breadth = 0.127 * R * (1 + 0.14 * cos(a * 31 + t))
      const p = (q) => [X + breadth * q * cos(angle), Y + breadth * q * sin(angle)]
      const stripe = sin(7 * a - t)
      const band = p(hold * 4 * stripe)
      return { p, band, angle, z: Z, i }
    })
    path(
      c,
      [...rows, rows[0]].filter((_, i) => i % 3 === 0).map((e) => e.p(0).map((v) => v + R * 0.13)),
      "#49352631",
      R * 0.32,
    )
    c.lineCap = "round"
    const wire = [...rows, rows[0]].map((r) => r.band)
    if (hold > 0.1) path(c, wire, "#a4361d", 1.5)
    for (let a of [...rows].sort((a, b) => a.z - b.z)) {
      let b = rows[(a.i + 1) % N]
      if (s < 500) {
        const [X, Y] = a.p(0),
          size = R * (0.123 + 0.016 * cos(((a.i * TAU) / N) * 31 + t))
        c.drawImage(bead, X - size, Y - size, size * 2, size * 2)
        continue
      }
      const uv = cos(a.angle + 1.23)
      const left = a.p(-1),
        right = a.p(1)
      const ink = c.createLinearGradient(...left, ...right)
      ink.addColorStop(0, uv < 0 ? "#bfb8a2" : "#5b5043")
      ink.addColorStop(0.5 + 0.29 * uv, a.z < 0 ? "#eee3ce" : "#fffdf8")
      ink.addColorStop(1, uv > 0 ? "#b9b095" : "#584e44")
      path(c, [left, right, b.p(1), b.p(-1)], ink, 0.89, ink)
      if (a.i % 6 === 0) path(c, [a.p(-0.98), a.p(0.98)], "#73563982", 0.6)
      path(c, [a.band, b.band], "#c53717", R * 0.013)
    }
    if (s < 500) path(c, wire, "#b82915", 1)
    for (let i = 0; i < 9; i++) {
      const A = wire[floor(mod(i / 9 + t * 0.058) * N)]
      dot(c, ...A, i ? 2.6 : 5, "#fcf7dc", "#bb2a0c", 1)
    }
    c.restore()
    grain()
  }
}
