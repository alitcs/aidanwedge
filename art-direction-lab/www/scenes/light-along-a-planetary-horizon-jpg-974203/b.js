import { sin, pow, mix, seed, seq, paper, grad, light, oval, path, line, fill } from "../../kit.js"
export default function make({ c, w, h, s }) {
  const r = seed(),
    grain = paper(c, w, h, 0.092),
    parts = seq(105, () => r())
  return ({ t, x, y, hold, active }) => {
    fill(c, w, h, "#0c1018")
    const X = w * (0.49 + 0.33 * (x - 0.5)),
      D = s * (0.047 + 0.011 * sin(t * 0.39) + hold * 0.22),
      Y = h * (0.63 + 0.25 * (y - 0.5))
    fill(c, w, Y, grad(c, 0, 0, 0, Y, "#526582", "#f8dcb0", "#fff9d5"))
    for (let j of [-1, 1]) {
      for (let i = 0; i < 104; i++) {
        let z = i / 103,
          A = X + j * (D * (1 + z) + w * 0.86 * z),
          B = Y + (h - Y) * z
        let K = parts[i],
          d = w * 0.012
        path(
          c,
          [
            [A, -1],
            [A + j * d, -1],
            [A + j * d, B + 0.009 * h],
            [A, B],
          ],
          null,
          1,
          grad(c, A, 0, A + j * d, 0, z < 0.1 ? "#e7a466" : "#4a4950", "#171923", "#141421"),
        )
        c.fillStyle = "rgba(6,10,19," + (0.53 + K * 0.38 - z * 0.08) + ")"
        c.fillRect(A, 0, d * j, B + 1)
      }
    }
    path(
      c,
      [
        [X - D, Y],
        [X + D, Y],
        [X + D * 3, h],
        [X - D * 3, h],
      ],
      null,
      1,
      grad(c, 0, Y, 0, h, "#fff5cb", "#9a714b", "#13151d"),
    )
    light(c, X, Y, s * (0.19 + hold * 0.27), "#ffd49086")
    for (let i = 0; i < 37; i++) {
      let u = pow(i / 37, 2),
        B = mix(Y, h, u)
      line(c, 0, B, w, B, "#e2c7a441", 0.7)
    }
    const U = X - D * 0.13,
      V = Y + h * 0.026
    oval(c, U, V - s * 0.042, s * 0.0052, s * 0.006, "#120d13")
    path(
      c,
      [
        [U, V - s * 0.04],
        [U - 0.006 * s, V],
        [U + 0.006 * s, V],
      ],
      null,
      1,
      "#161018",
    )
    path(
      c,
      [
        [U, V],
        [U + s * 0.03, h],
      ],
      "#190f1598",
      2,
    )
    grain()
  }
}
