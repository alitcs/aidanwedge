import { sin, abs, PI, seq, paper, grad, paint, dot, path, space, fill } from "../../kit.js"
export default function make({ c, w, h, s }) {
  const grain = paper(c, w, h, 0.064)
  return ({ t, x, y, hold, clicks }) => {
    fill(c, w, h, grad(c, 0, 0, w, h, "#bccac5", "#e8ede2", "#a7b6bd"))
    const P = (u) => [
      w * (0.5 + (x - 0.5) * 0.38 * sin(PI * u)) + s * 0.14 * sin(u * 6 + t * 0.44),
      h * (0.105 + 0.755 * u),
    ]
    path(c, seq(140, P), "#45604a", 1.4)
    for (let j = 0; j < 43; j++) {
      let u = j / 42,
        [X, Y] = P(u),
        a = u * 11 + t * 0.68 + hold * 5 * y,
        L = s * (0.16 + 0.19 * sin(PI * u))
      for (let k of [-1, 1]) {
        space(c, X, Y, k * (0.21 + 0.4 * y) * sin(u * 6 + t * 0.33), L * k, (0.75 + hold * 0.67) * L)
        const d = 0.16 + 0.8 * abs(sin(a)),
          R = d * (0.5 + 0.5 * sin(PI * u))
        c.beginPath()
        c.moveTo(0, 0)
        c.bezierCurveTo(0.32 * R, -0.24, R, -0.24, R, -0.06)
        c.bezierCurveTo(R, 0.13, 0.59 * R, 0.12, 0, 0)
        paint(
          c,
          grad(c, 0, 0, R, 0, "#7087667d", k * sin(a) > 0 ? "#d9fd9e94" : "#3a75746c", "#fffffed1"),
          "#ffffffda",
          0.003,
        )
        for (let i = -3; i < 4; i++)
          path(
            c,
            seq(18, (z) => [z * R * (1 - 0.028 * abs(i)), z * (-0.06 + i * 0.145 * (1 - z))]),
            "#414d4739",
            0.0025,
          )
        c.restore()
      }
      dot(c, X, Y, 2.4, "#60814a")
    }
    grain()
  }
}
