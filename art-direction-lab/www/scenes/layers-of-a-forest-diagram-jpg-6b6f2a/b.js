import { sin, hypot, floor, exp, seed, seq, paper, path, space, fill } from "../../kit.js"
export default function make({ c, w, h, s }) {
  const r = seed(324),
    N = 16,
    U = s * (w < h ? 0.037 : 0.044),
    cells = seq(N * N, (_, i) => [floor(i / N) - 8, (i % N) - 8, r(), r()]).sort(
      (a, b) => a[0] + a[1] - b[0] - b[1],
    ),
    grain = paper(c, w, h, 0.06)
  return ({ x, y, t, hold, clicks }) => {
    fill(c, w, h, "#ebe9d7")
    space(c, w * 0.5, h * 0.57, 0, U)
    const angle = (x - 0.5) * 1.16
    for (let [a, b, j, v] of cells) {
      let u = a - b,
        d = a + b,
        X = u * 0.81,
        Y = d * 0.4
      path(
        c,
        [
          [X - 0.81, Y],
          [X, Y - 0.4],
          [X + 0.81, Y],
          [X, Y + 0.4],
          [X - 0.81, Y],
        ],
        "#877f694a",
        0.019,
      )
      let k = hypot(a - ((x - 0.5) * 8 + (y - 0.5) * 8), b - ((y - 0.5) * 8 - (x - 0.5) * 8))
      let H =
        (0.29 + v * v * 6 + hold * 5) * exp(-k * k * 0.018) * (0.79 + 0.23 * sin(t * 0.94 + d * 0.54))
      if (j > 0.86 || H < 0.26) continue
      let A = X + sin(angle) * H * 0.35
      path(
        c,
        [
          [X - 0.79, Y],
          [X, Y + 0.4],
          [X + H, Y + 0.4],
          [X + 0.79 + H, Y],
        ],
        null,
        1,
        "#7e876626",
      )
      path(
        c,
        [
          [X - 0.79, Y],
          [A - 0.79, Y - H],
          [A, Y - H + 0.4],
          [X, Y + 0.4],
        ],
        "#71804ea1",
        0.026,
        j < 0.14 ? "#d46624aa" : "#80924fb0",
      )
      path(
        c,
        [
          [X, Y + 0.4],
          [A, Y - H + 0.4],
          [A + 0.79, Y - H],
          [X + 0.79, Y],
        ],
        "#fff9e6",
        0.022,
        j < 0.14 ? "#964929d3" : "#16443abf",
      )
      path(
        c,
        [
          [A - 0.79, Y - H],
          [A, Y - H - 0.4],
          [A + 0.79, Y - H],
          [A, Y - H + 0.4],
        ],
        "#fff",
        0.036,
        j < 0.14 ? "#f7a84f" : "#deeb9caa",
      )
    }
    c.restore()
    grain()
  }
}
