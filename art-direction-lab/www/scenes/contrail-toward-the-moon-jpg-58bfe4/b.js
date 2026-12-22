import { sin, cos, atan2, PI, mix, seq, paper, grad, dot, path, space, fill } from "../../kit.js"
export default function make({ c, w, h, s }) {
  const grain = paper(c, w, h, 0.09)
  const tails = [[], []]
  return ({ x, y, t, dt, hold, speed, press }) => {
    fill(c, w, h, grad(c, 0, 0, 0, h, "#7bafb5", "#d7dfcb", "#faf1ce"))
    for (let j = 0; j < 2; j++) {
      const sign = j ? 1 : -1,
        a = t * 0.63 + j * PI,
        r = s * (j ? 0.057 : 0.092)
      let X = w * (0.48 + (x - 0.5) * 0.55) + s * (cos(a) * 0.18 + sign * 0.06),
        Y = h * (0.31 + (y - 0.5) * 0.37) + s * sin(a) * 0.11
      let T = tails[j]
      if (!T.length)
        T.push(...seq(130, (u) => [X - u * s * 0.23 + sin(u * 11 + a) * s * 0.11, Y + h * 0.7 * u]))
      T[0] = [X, Y]
      for (let i = 1; i < T.length; i++) {
        let p = T[i],
          q = T[i - 1],
          b = i / 130
        const K = atan2(
          p[1] + s * dt * 0.5 - q[1],
          p[0] + dt * s * (sin(t * 3 - i * 0.08) * 0.84 - 0.56) - q[0],
        )
        T[i] = [q[0] + cos(K) * h * 0.008, q[1] + sin(K) * h * 0.008]
      }
      const color = (press + j) % 2 ? "#151f2b" : "#dd3516"
      for (let i = 1; i < T.length; i++) {
        let p = T[i],
          q = T[i - 1]
        path(c, [p, q], color, r * (0.08 + 0.05 * sin(i * 0.36 + t)))
        if (i % 10 === 1) {
          space(c, ...p, sin(t * 3 + i * 0.1))
          path(
            c,
            [
              [-9, -4],
              [9, 4],
              [8, -6],
              [-8, 4],
            ],
            null,
            1,
            color,
          )
          c.restore()
        }
      }
      path(
        c,
        seq(60, (u) => [
          mix(X, w * (0.5 + 0.18 * sign), u) + sin(PI * u) * s * 0.15 * (1 - hold),
          mix(Y, h, u),
        ]),
        "#504a395c",
        0.8,
      )
      space(c, X, Y, 0.5 + sin(a) * 0.56 + speed * sign, r)
      path(
        c,
        [
          [0, -1.42],
          [-0.92, -0.36],
          [0, 1.36],
          [0.92, -0.36],
        ],
        null,
        1,
        color,
      )
      path(
        c,
        [
          [0, -1.42],
          [0.92, -0.36],
          [0, 1.36],
        ],
        null,
        1,
        "#fff4cb46",
      )
      path(
        c,
        [
          [-0.92, -0.36],
          [0, -0.6],
          [0.92, -0.36],
        ],
        "#f7ddac",
        0.012,
      )
      dot(c, 0, -0.36, 0.25, "#fff2cd")
      c.restore()
    }
    grain()
  }
}
