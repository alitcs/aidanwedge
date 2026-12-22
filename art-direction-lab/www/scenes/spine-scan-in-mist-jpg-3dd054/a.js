import { sin, min, exp, smooth, seq, layer, light, oval, dot, path, line, bleed } from "../../kit.js"
export default function make({ c, w, h, s, img }) {
  const W = min(w * 2.91, h * 2.17),
    H = W * 0.5,
    l = (w - W) * 0.5,
    b = (h - H) * 0.5
  const F = { W, H, l, b },
    base = layer(w, h, (g) => {
      bleed(g, img, F, w, h, 0.013)
      if (b > 0) {
        const f = g.createLinearGradient(0, 0, 0, h)
        f.addColorStop(0, "#c7d1d6")
        f.addColorStop(0.29, "#c7d1d600")
        f.addColorStop(0.69, "#c7d1d600")
        f.addColorStop(1, "#c7d1d6")
        g.fillStyle = f
        g.fillRect(0, 0, w, h)
      }
    })
  return ({ t, x, y, hold, speed }) => {
    c.drawImage(base, 0, 0)
    const U = (v) =>
      l +
      W * (0.438 + 0.031 * sin((v - 0.42) * 8) - 0.031) +
      s * (hold * (x - 0.5) * 0.39 + 0.01 * sin(t * 1.5)) * smooth((v - 0.23) * 2.7)
    for (let j = 0; j < 156; j++) {
      let v = j / 156,
        Y = b + H * v,
        D = U(v) - (l + W * (0.407 + 0.031 * sin((v - 0.42) * 8)))
      c.drawImage(base, 0, Y, w, H / 156, D, Y, w, H / 156 + 1)
    }
    for (let i = 0; i < 9; i++) {
      const v = 0.38 + i * 0.066,
        X = U(v),
        Y = b + v * H,
        k = exp(-((y - v) ** 2) * 59)
      oval(c, X, Y, W * 0.049 * (1 + hold * k), H * 0.024, null, "#effcca99", 1, -0.23)
      line(c, X, Y, X - W * 0.1, Y + H * 0.03, "#94ba615f", 0.7)
      dot(c, X - W * 0.1, Y + H * 0.03, 1.8, "#9fcc34")
      light(c, X, Y, s * 0.09, "rgba(170,255,28," + (0.12 + 0.41 * k * hold) + ")")
    }
    path(
      c,
      seq(110, (u) => [U(0.32 + u * 0.68), b + H * (0.32 + u * 0.68)]),
      "#b5f347",
      1.3,
    )
  }
}
