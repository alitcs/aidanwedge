import {
  sin,
  cos,
  exp,
  PI,
  TAU,
  clamp,
  mod,
  seed,
  seq,
  paper,
  grad,
  light,
  dot,
  path,
  space,
  fill,
} from "../../kit.js"
export default function make({ c, w, h, s }) {
  const R = s * (w < h ? 0.38 : 0.32),
    r = seed(),
    stars = seq(1350, () => [r(), r(), r()]),
    grain = paper(c, w, h, 0.046)
  return ({ x, y, t, hold, travel }) => {
    fill(c, w, h, "#020710")
    light(c, w * 0.55, h * 0.51, s * 0.68, "#133b4a")
    for (let [u, v, d] of stars) {
      c.fillStyle = "#8ed5d946"
      c.fillRect(u * w, mod(v - d * t * 0.008) * h, d * 1.55, d * 1.55)
    }
    space(c, w * 0.5, h * 0.49, -0.59 + 0.1 * sin(t * 0.25))
    const turn = (x - 0.5) * 2.6 + 0.44 * sin(t * 0.45 + 0.8),
      tip = (y - 0.5) * 1.6
    const g = grad(c, -R, -R, R, R, "#4c7083", "#e8fff1", "#8ea196", "#fff0cf", "#7796aa")
    let P = (u, v) => {
      const a = u * TAU * 2.64 - 1.4 + hold * u * 1.8,
        k = exp(2.8 * (u - 1)),
        q = R * k * (1.05 - hold * 0.095)
      const l = q * (1 + cos(v) * (0.402 + 0.04 * sin(u * 70)) + 0.022 * sin(v * 14 + u * 80)),
        X = l * cos(a),
        Y = l * sin(a),
        Z = q * 0.57 * sin(v) + hold * R * 0.32 * sin(a * 0.85)
      const A = X * cos(turn) + Z * sin(turn),
        B = Z * cos(turn) - X * sin(turn)
      return [A, Y * cos(tip) - B * sin(tip), B * cos(tip) + Y * sin(tip)]
    }
    const cuts = seq(174, (u, i) => ({ u, i, z: P(u, 1)[2] })).sort((a, b) => a.z - b.z)
    for (let { u, i, z } of cuts) {
      const a = PI * 0.74 + hold * 2.2 + 0.11 * sin(t * 1.1 + u * 21)
      let rib = seq(63, (v) => P(u, v * (TAU - hold * 2.65) + a))
      c.globalAlpha = clamp(0.85 + (0.55 * z) / R, 0.19, 1)
      path(c, rib, i % 7 ? "#a9d9cfac" : g, i % 7 ? 0.75 : 1.6, i % 7 ? null : "#07121a57")
    }
    c.globalAlpha = 1
    for (let i = 0; i < 35; i++)
      path(
        c,
        seq(280, (u) => P(u, i * 0.18 + hold * 0.6)),
        i % 5 ? "#fff5c224" : "#d6eacd92",
        0.55,
      )
    c.globalCompositeOperation = "lighter"
    for (let j = 0; j < 11; j++)
      path(
        c,
        seq(230, (u) => P(u, 1.5 + sin(t * 1.3 - u * 11 + j) * 0.14 + j * 0.013)),
        "#ed431e72",
        0.8,
      )
    for (let j = 0; j < 21; j++) {
      const [X, Y] = P(mod(j * 0.147 + t * 0.091), 1.59)
      light(c, X, Y, 7 + hold * 18, "#f4440f")
      dot(c, X, Y, 1.55, "#ffd77c")
    }
    c.restore()
    grain()
  }
}
