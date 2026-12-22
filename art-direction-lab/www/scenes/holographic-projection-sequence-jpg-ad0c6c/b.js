import { sin, cos, abs, min, PI, seed, seq, paper, grad, dot, path, space, fill } from "../../kit.js"
export default function make({ c, w, h, s }) {
  const r = seed(),
    grit = paper(c, w, h, 0.073),
    R = min(w * 0.41, h * 0.53)
  return ({ t, x, y, hold, speed }) => {
    fill(c, w, h, grad(c, 0, 0, 0, h, "#6db9bf", "#195565", "#032230", "#03161d"))
    for (let i = 0; i < 61; i++) {
      let D = i / 60
      path(
        c,
        seq(70, (u) => [
          u * w,
          h * (0.07 + D * D * 0.94) + s * 0.023 * sin(u * 13 + t + D * 18) * cos(t * 0.38 + D * 13),
        ]),
        "#b3ffff35",
        0.65,
      )
    }
    space(
      c,
      w * (0.5 + (x - 0.5) * 0.43),
      h * (0.43 + (y - 0.5) * 0.45),
      0.24 * sin(t * 0.83) + (x - 0.5) * 0.9,
      R,
    )
    const P = (u, v) => {
      let k = abs(u),
        wave = sin(t * 1.62 - v * 2.8 + k * 1.8)
      return [
        u * (1 - 0.19 * v * v),
        (0.18 * v + 0.18 * v * v * v) * (1 - k) +
          k * 0.43 * wave * (0.58 + hold * 0.68) +
          0.2 * k -
          0.13 * sin(k * PI),
      ]
    }
    path(
      c,
      seq(80, (v) => [0.22 * v * sin(v * 6 - t), 0.15 + v * 0.71]),
      "#abead8",
      0.007,
    )
    for (let i = -29; i < 30; i++)
      for (let j = -9; j < 10; j++) {
        let u = i / 30,
          v = j / 10,
          q = [P(u, v), P(u + 1 / 30, v), P(u + 1 / 30, v + 0.1), P(u, v + 0.1)]
        path(
          c,
          q,
          "#e0fffc75",
          0.0013,
          "rgba(134,236,227," +
            (0.21 + 0.18 * cos(i * 0.51 + j * 0.8 + t) + 0.09 * sin(i * 34 + j * 11)) +
            ")",
        )
      }
    for (let k of [-1, 1]) {
      path(
        c,
        seq(60, (u) => [k * (0.073 + u * 0.105 + 0.05 * sin(u * 6)), 0.03 - u * 0.43]),
        "#e9fff3",
        0.018,
      )
      dot(c, 0.12 * k, -0.19, 0.016, "#fff")
    }
    c.restore()
    grit()
  }
}
