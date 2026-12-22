import {
  sin,
  cos,
  max,
  exp,
  PI,
  mod,
  smooth,
  seed,
  seq,
  layer,
  dot,
  path,
  space,
  clip,
  fit,
  bleed,
} from "../../kit.js"
export default function make({ c, w, h, img }) {
  const F = fit(img, w, h, w > h ? 1.19 : 1.09),
    { l, b, W, H } = F
  const bg = layer(w, h, (g) => bleed(g, img, F, w, h, 0.022)),
    r = seed(),
    dust = seq(1800, () => [r(), r() - 0.5, r()])
  return ({ t, x, y, hold, speed, clicks, active }) => {
    c.drawImage(bg, 0, 0)
    let X = l + W * 0.625,
      Y = b + H * 0.334,
      M = l + W * 0.735,
      N = b + H * 0.195
    const wave = (u, j) => {
      let k = 0.004 * sin(u * 11 - t * 1.7) + 0.016 * speed * sin(u * 23 - t * 4)
      for (let p of clicks) {
        const d = t - p.t - u * 0.7
        k += 0.045 * sin(d * 13) * exp(-max(0, d) * 1.8) * smooth(d * 8)
      }
      return (
        W * sin(u * PI) * (k * (j + 1) + (x - 0.5) * 0.45 * hold + 0.08 * hold * cos(9 * u + t + j * PI))
      )
    }
    for (let j = 0; j < 2; j++) {
      function P(u) {
        return [X - W * 0.575 * u + wave(u, j) + j * 2, Y + H * 0.668 * u]
      }
      path(c, seq(180, P), "#f7faff93", 1)
      for (let [d, v, k] of dust) {
        let u = mod(d + t * 0.047),
          [A, B] = P(u)
        c.fillStyle = "rgba(239,249,254," + (0.12 + k * 0.45) + ")"
        c.fillRect(A + v * (u * 20 + 1), B + v * 8, 1 + k, 1 + k)
      }
    }
    for (let p of clicks) {
      const d = t - p.t - 0.6
      if (d > 0 && d < 2.4)
        dot(c, M, N, W * (0.074 + d * 0.19), null, "rgba(223,249,251," + (0.65 - d * 0.27) + ")", 1)
    }
    if (hold > 0.06) {
      c.globalAlpha = hold
      const radius = 0.08 * W
      space(c, M, N)
      c.scale(1 + hold * 0.65, 1 + hold * 0.65)
      dot(c, 0, 0, radius, null, "#fff9", 0.5)
      c.clip()
      c.drawImage(img, -W * 0.735, -H * 0.195, W, H)
      c.restore()
      c.globalAlpha = 1
    }
  }
}
