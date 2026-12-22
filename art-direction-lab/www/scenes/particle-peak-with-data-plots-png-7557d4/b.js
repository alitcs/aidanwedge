import { sin, cos, pow, exp, mod, seq, paper, path, space, fill } from "../../kit.js"
export default function make({ c, w, h, s }) {
  const grain = paper(c, w, h, 0.083)
  return ({ t, x, y, hold, speed, press }) => {
    fill(c, w, h, "#f6bd11")
    space(c, w * 0.5, h * 0.49, (x - 0.5) * 0.5)
    const T = seq(82, (u, i) => [mod(u + t * 0.046), i]).sort((a, b) => a[0] - b[0])
    for (let [v, i] of T) {
      const d = pow(v, 2.4),
        A = 1 + d * 3
      let f = (u) =>
        s *
        (0.021 + hold * 0.069) *
        sin(u * 14 - t + v * 9) *
        cos(v * 16 + t * 1.5) *
        exp(-((u - x) ** 2) * 9)
      for (let j of [-1, 1]) {
        path(
          c,
          seq(150, (u) => [
            (u - 0.5) * w * 1.5,
            j * s * (0.052 + d * 0.64 + (f(u) / s) * A) +
              s * (0.16 * sin(u * 6 + t * 0.45 + d * 5) + 0.3 * (y - 0.5)),
          ]),
          "#171306",
          0.64 + d * 8,
        )
      }
    }
    c.restore()
    grain()
  }
}
