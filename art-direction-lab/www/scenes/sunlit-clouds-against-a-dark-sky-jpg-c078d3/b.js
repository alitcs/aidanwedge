import {
  sin,
  cos,
  sqrt,
  PI,
  TAU,
  mod,
  seed,
  seq,
  paper,
  grad,
  light,
  paint,
  dot,
  path,
  line,
  space,
  fill,
} from "../../kit.js"
export default function make({ c, w, h, s }) {
  const r = seed(),
    grit = paper(c, w, h, 0.052),
    seeds = seq(380, () => [r(), r(), r()])
  return ({ x, y, t, hold, press }) => {
    fill(c, w, h, "#040f1c")
    light(c, w * 0.5, h * 0.5, s * 0.69, "#0f3542")
    const X = w * (0.5 + (x - 0.5) * 0.28),
      Y = h * (0.5 + (y - 0.5) * 0.33)
    space(c, X, Y, t * 0.071, s * 0.397)
    for (let j = 0; j < 54; j++) {
      let k = j / 54,
        a = j * 2.4,
        b = 0.86 - 0.63 * k + 0.13 * hold + 0.09 * sin(t * 0.9 + k * 7)
      space(c, 0, 0, a, b * (1 + 0.4 * hold * sin(a * 3 + k * 4)), b)
      c.beginPath()
      c.moveTo(0, 0)
      c.bezierCurveTo(-0.2, -0.58, -0.31, -0.63, 0.07, -1)
      c.bezierCurveTo(0.41, -0.68, 0.31, -0.41, 0, 0)
      paint(
        c,
        grad(c, 0, 0, 0.14, -1, "#081e2d", "#5874748a", "#f1efe8dc", "#fffce0"),
        "#fff9db94",
        0.002,
      )
      for (let i = -3; i < 4; i++) {
        path(
          c,
          seq(24, (u) => [i * 0.045 * sin(PI * u) + 0.07 * u * u, -u * 0.97]),
          "#e6f3ff4f",
          0.002,
        )
      }
      c.restore()
    }
    for (let [u, v, d] of seeds) {
      let a = u * TAU,
        L = 0.16 * sqrt(v) + hold * mod(t * 0.16 + d) ** 3 * 1.2
      line(c, 0, 0, cos(a) * L, sin(a) * L, "#ffde7033", 0.001)
      dot(c, cos(a) * L, sin(a) * L, 0.004 + d * 0.007, "#ffcc65")
    }
    c.restore()
    grit()
  }
}
