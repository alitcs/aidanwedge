import {
  sin,
  cos,
  hypot,
  PI,
  mix,
  mod,
  seed,
  seq,
  layer,
  grad,
  dot,
  path,
  fit,
  bleed,
} from "../../kit.js"
export default function make({ c, w, h, s, img }) {
  const F = fit(img, w, h, w > h ? 1.16 : 1.24),
    { W, H, l, b } = F,
    r = seed()
  const birds = seq(270, () => ({ x: r(), y: 0.2 + r() * 0.13, vx: 0.07, vy: 0, j: r() })),
    bg = layer(w, h, (g) => {
      bleed(g, img, F, w, h, 0.055)
      if (l > 0) {
        g.fillStyle = grad(g, 0, 0, w, 0, "#362c1ec7", "#0000", "#0000", "#332d21c7")
        g.fillRect(0, 0, w, h)
      }
    })
  return ({ x, y, t, hold, dt, clicks }) => {
    c.drawImage(bg, 0, 0)
    for (const p of birds) {
      const a = sin(p.j * 126),
        u = 0.5 + 0.46 * a,
        v = 0.24 + 0.064 * sin(p.x * 11 + t) + 0.08 * p.j
      let D = hypot(x - p.x, y - p.y)
      p.vx += dt * ((0.054 + p.j * 0.052 - p.vx) * 2 + hold * ((x - p.x) * 2 + 0.16 * a))
      p.vy += dt * ((v - p.y) * 1.9 - p.vy * 1.62 + hold * ((y - p.y) * 3.3 + 0.62 * cos(p.j * 13)))
      p.x = mod(p.x + dt * p.vx)
      p.y += dt * p.vy
      const A = w * p.x,
        B = h * p.y,
        R = (0.002 + p.j ** 6 * 0.018) * s * (1 + hold * 0.39),
        k = sin(t * 6 + u * 7) * R
      path(
        c,
        [
          [A - R, B - k],
          [A - R * 0.6, B - k * 0.82],
          [A, B],
          [A + R * 0.62, B - k * 0.87],
          [A + R, B - k],
        ],
        p.j < 0.6 ? "#31291f" : "#fffdec",
        0.7 + R * 0.08,
      )
      if (p.j > 0.952) {
        const C = R * 1.43
        c.strokeStyle = "#fffddd"
        c.lineWidth = 0.7
        c.strokeRect(A - C, B - C, C * 2, C * 2)
        dot(c, A, B, 2, "#ed2413")
        path(
          c,
          [
            [A, B],
            [A - C, B - C],
            [x * w, y * h],
          ],
          "#ef922097",
          0.7,
        )
      }
    }
    const X = l + 0.754 * W,
      Y = b + 0.633 * H
    path(
      c,
      seq(89, (u) => [mix(X, x * w, u), mix(Y, y * h, u) - s * 0.19 * sin(PI * u)]),
      "#e78723",
      1.1,
    )
    if (hold > 0.02) {
      const R = hold * 0.098 * s
      c.save()
      c.translate(x * w, y * h)
      c.lineWidth = 0.8
      c.strokeStyle = "#fff9"
      c.strokeRect(-R * 1.2, -R * 1.2, R * 2.4, R * 2.4)
      for (let k of [-1, 1]) {
        let A = k * R * 0.57,
          B = -R * (0.37 + 0.33 * sin(t * 5 + k * 0.09)),
          C = R * k,
          D = B + R * 0.32 * sin(t * 5 - 0.92)
        path(
          c,
          [
            [0, 0],
            [A, B],
            [C, D],
            [A, B + R * 0.23],
            [0, R * 0.09],
          ],
          "#f8f4da",
          0.8,
          "#f0eedecc",
        )
        path(
          c,
          [
            [0, 0],
            [A, B],
            [C, D],
          ],
          "#a53515",
          1.2,
        )
        dot(c, A, B, 2.5, "#dd240b")
      }
      c.restore()
    }
    dot(c, x * w, y * h, 4, "#d04521", "#fff", 1)
  }
}
