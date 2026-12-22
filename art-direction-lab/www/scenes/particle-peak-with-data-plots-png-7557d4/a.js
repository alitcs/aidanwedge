import { sin, cos, abs, exp, PI, mod, seed, seq, path, fit, sample, fill } from "../../kit.js"
export default function make({ c, w, h, s, img }) {
  if (s < 500) {
    c.canvas.width = w
    c.canvas.height = h
  }
  const F = fit(img, w, h, w > h ? 1.7 : 1.13),
    { l, W, H } = F
  if (w > h) F.b = -H * 0.034
  const { b } = F,
    r = seed(),
    pix = sample(img, 700)
  const dust = seq(s < 500 ? 25000 : 74000, () => {
    let u = r(),
      v = 0.11 + r() * 0.36
    return [u, v, r(), pix(u, v)[0]]
  }).filter((p) => p[3] > 95)
  return ({ x, y, t, hold, clicks }) => {
    fill(c, w, h, "#020202")
    c.drawImage(img, l, b, W, H)
    let X = l + x * W
    if (hold > 0.01) {
      c.fillStyle = "rgba(0,0,0," + hold + ")"
      for (const p of dust)
        if (abs(p[0] - x) < 0.34) c.fillRect(l + W * p[0] - 1, b + H * p[1] - 1, 2, 2)
    }
    c.fillStyle = "#ffffffbf"
    for (let j = 0; j < dust.length; j++) {
      let [u, v, k, a] = dust[j],
        d = u - x
      if (abs(d) > 0.34) continue
      let p = mod(k + t * 0.18),
        q = exp(-d * d * 28),
        Y = b + v * H
      let f = (hold + 0.08) * q

      let U = X + d * W * (1 - 0.89 * sin(PI * p) * hold) + s * 0.035 * sin(19 * k + t) * f
      let V = Y + f * H * (0.33 * p * p - 0.085 * sin(p * PI) * (1 - y))
      if (k > 0.96) c.fillStyle = "#97ffca"
      c.fillRect(U, V, k + 0.45, k + 0.45)
      if (k > 0.96) c.fillStyle = "#ffffffbf"
    }
    for (let j of [-1, 1])
      if (l > 50) {
        path(
          c,
          seq(128, (u) => [
            w * 0.5 + j * (W * 0.5 + l * u),
            h * (0.47 + 0.18 * cos(u * 7 + t + j) * exp(-(((x - u) * 6) ** 2)) * sin(186 * u)),
          ]),
          "#ffffffa9",
          0.8,
        )
      }
  }
}
