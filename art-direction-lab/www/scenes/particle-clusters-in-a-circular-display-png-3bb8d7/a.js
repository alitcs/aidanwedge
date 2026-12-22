import { sin, cos, PI, TAU, mix, mod, seed, seq, layer, dot, line, clip, fit, fill } from "../../kit.js"
export default function make({ c, w, h, s, img }) {
  const F = fit(img, w, h, w < h ? 1.92 : 1.03),
    { l, b, W, H } = F
  const bg = layer(w, h, (g) => {
      fill(g, w, h, "#a2a8b2")
      g.drawImage(img, l, b, W, H)
    }),
    r = seed(),
    atoms = seq(590, () => [r() * TAU, r(), r()])
  return ({ x, y, t, hold, speed }) => {
    c.drawImage(bg, 0, 0)
    let X = w * x,
      Y = h * y,
      R = s * (0.113 + hold * 0.119)
    dot(c, X, Y, R, "#d2dae035", "#fff", 1)
    c.save()
    c.clip()
    c.drawImage(bg, -X * (0.5 + hold), -Y * (0.5 + hold), w * (1.5 + hold), h * (1.5 + hold))
    c.restore()
    for (let [a, k, d] of atoms) {
      let z = a + t * 0.2 * k,
        U = X + R * (0.68 + k * 0.74) * sin(z),
        V = Y + R * (0.68 + k * 0.55) * cos(z)
      line(c, U, V, U + R * 0.2 * sin(a * 18 + t), V + R * 0.18 * cos(k * 61), "#0e141e8c", 0.5)
      dot(c, U, V, d * 1.6, "#111620bd")
      if (hold > 0.04 && k < 0.17) {
        c.globalAlpha = hold
        const u = mod(t * 0.31 + d),
          L = l + W * (d > 0.5 ? 0.816 : 0.14)
        c.drawImage(
          img,
          (d > 0.5 ? 0.819 : 0.118) * img.width,
          (0.39 + d * 0.25) * img.height,
          img.width * 0.043,
          16,
          mix(L, U, u),
          mix(h * 0.5, V, u) + sin(PI * u) * s * 0.1,
          44,
          14,
        )
        c.globalAlpha = 1
      }
    }
  }
}
