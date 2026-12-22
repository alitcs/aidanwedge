import {
  cos,
  TAU,
  txt,
  path,
  sin,
  max,
  exp,
  mod,
  layer,
  light,
  dot,
  line,
  space,
  clip,
} from "../../kit.js"
export default function make({ c, w, h, s, img }) {
  const W = max(w, h * 0.89),
    H = W * 1.25,
    l = (w - W) * 0.5,
    b = h * 0.48 - H * 0.452,
    base = layer(w, h, (g) => g.drawImage(img, l, b, W, H))
  return ({ x, y, t, hold, travel, clicks }) => {
    c.drawImage(base, 0, 0)
    const Y = h * (0.5 + (y - 0.5) * 0.72),
      X = l + W * (0.79 - 0.66 * ((Y - b) / H))
    space(c, X, Y, 0.27)
    for (let i = -4; i <= 4; i++) {
      let f = exp(-i * i * 0.17)
      c.save()
      const D = H * (0.011 + hold * 0.008)
      clip(c, -w, i * D, w * 2, D)
      c.scale(1 + f * hold * 0.48, 1 + f * hold * 0.48)
      c.rotate(-0.27)
      c.drawImage(base, -X - ((x - 0.5) * 0.3 * W + sin(t + i) * s * 0.015) * f * hold, -Y)
      c.restore()
    }
    for (let j = 0; j < 3; j++) {
      let u = mod(t * 0.12 + j / 3)
      line(c, -w, 0, 0, 0, "#f681ad74", 0.5)
      dot(c, -u * X, 0, 1 + u * 3, "#fb85ab")
    }
    if (hold > 0.015) {
      c.globalAlpha = hold
      const R = s * (0.144 + hold * 0.123)
      dot(c, 0, 0, R, "#0b0b13ed", "#e8c5c37a", 0.7)
      for (let i = 0; i < 31; i++) {
        const a = (i * TAU) / 31 + (x - 0.5) * TAU + t * 0.15
        const U = R * cos(a),
          V = R * sin(a)
        line(c, U * 0.79, V * 0.79, U * 0.97, V * 0.97, i % 7 ? "#efcfca75" : "#ff6b95", 1)
        txt(c, String(i + 1).padStart(2, "0"), U * 0.695, V * 0.695 + 4, R * 0.074, "#f4ede5", "center")
      }
      const day = Math.min(31, Math.max(1, Math.round(1 + 30 * y)))
      const angle = ((day - 1) * TAU) / 31 + (x - 0.5) * TAU + t * 0.15
      line(c, 0, 0, cos(angle) * R, sin(angle) * R, "#ff7797", 1)
      dot(c, cos(angle) * R, sin(angle) * R, R * 0.035, "#ff7797")
      dot(c, 0, 0, R * 0.41, "#141018", "#fd8caa61", 1)
      txt(c, "M A Y", 0, -R * 0.19, R * 0.084, "#faa2b6", "center")
      txt(c, String(day).padStart(2, "0"), 0, R * 0.22, R * 0.43, "#fff7eb", "center", "Bodoni")
      c.globalAlpha = 1
    }
    light(c, 0, 0, s * 0.09, "#ff4a8644")
    line(c, 0, -7, 0, 7, "#ffb48d", 1.5)
    c.restore()
  }
}
