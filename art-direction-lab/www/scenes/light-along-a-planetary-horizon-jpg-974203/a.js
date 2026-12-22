import { sin, cos, min, exp, PI, TAU, seed, seq, layer, light, path, bleed } from "../../kit.js"
export default function make({ c, w, h, s, img }) {
  const W = w > h ? min(w * 0.86, h * 1.11) : w * 1.14,
    H = (W * img.height) / img.width,
    l = w * 0.37 - W * 0.302,
    b = h * 0.43 - 0.35 * H
  const bg = layer(w, h, (g) => bleed(g, img, { W, H, l, b }, w, h, 0.009))
  const r = seed(),
    jets = seq(410, () => [r(), r(), r()])
  return ({ t, y, x, hold, clicks }) => {
    c.drawImage(bg, 0, 0)
    const Y = (v) => l + W * (0.304 - (v - 0.265) ** 2 * 0.54)
    let target = h * (0.5 + (y - 0.5) * 0.76)
    c.globalCompositeOperation = "lighter"
    for (let [a, k, j] of jets) {
      let v = a * h,
        u = Y((v - b) / H),
        q = exp(-(((target - v) / s) ** 2) * 52)
      let d = s * (0.018 + 0.03 * cos(t * 2 + a * 31) + q * (0.065 + hold * 0.34)) * k
      path(
        c,
        seq(28, (m) => [
          u + sin(m * PI) * d * (x + 0.51),
          v + m * s * (0.014 + k * 0.08) + sin(m * TAU + t) * s * 0.01,
        ]),
        j < 0.22 ? "#c5efff38" : "#ffc49527",
        0.7,
      )
    }
    light(c, Y((target - b) / H), target, s * (0.09 + hold * 0.24), "#f1fcff55")
    c.globalCompositeOperation = "source-over"
  }
}
