import { layer, sin, abs, mod, seed, seq, paper, grad, dot, path, line, space, fill } from "../../kit.js"
export default function make({ c, w, h, s }) {
  const r = seed(),
    grain = paper(c, w, h, 0.145),
    R = s * 0.22
  const hills = seq(5, (z, j) =>
    seq(451, (u) => [
      u,
      0.51 - 0.14 * z - (0.05 + 0.04 * z) * sin(u * 8 + j * 3) - 0.014 * sin(u * 37 + j) - r() * 0.018,
    ]),
  )
  const reflection = layer(w, h),
    mirror = reflection.getContext("2d")
  const sea = seq(2400, () => [r(), r(), r()])
  return ({ x, y, t, hold }) => {
    const X = w * (0.37 + 0.35 * (x - 0.5)),
      Y = h * (0.31 + 0.21 * (y - 0.5)),
      L = h * 0.61
    fill(c, w, h, grad(c, 0, 0, 0, L, "#a6a992", "#f7ebca", "#fab47f"))
    dot(c, X, Y, R, "#d8401e")
    dot(c, X + R * 1.9 * (1 - hold), Y, R * 0.82, hold > 0.03 ? "rgba(28,48,64," + hold + ")" : null)
    for (let j = 4; j >= 0; j--) {
      path(
        c,
        [
          [0, L],
          ...hills[j].map(([u, v]) => [u * w, (v + 0.037 * sin(u * 7 + j + t * 0.12)) * h]),
          [w, L],
        ],
        null,
        1,
        ["#152d38", "#2d5057", "#537172", "#76857b", "#a99778"][j],
      )
    }
    const Z = w * (0.6 + (x - 0.5) * 0.36),
      U = s * (0.16 + hold * 0.06)
    space(c, Z, L, 0, U)
    for (let z of [-1, 1]) {
      path(
        c,
        [
          [z * 0.62, 0],
          [z * 0.56, -1.46],
          [z * 0.41, -1.46],
          [z * 0.47, 0],
        ],
        null,
        1,
        "#180e14",
      )
      line(c, (z * 0.56 * U) / U, -1.43, z * 0.62, 0, "#d84219", 0.036)
    }
    line(c, -0.92, -1.12, 0.92, -1.12, "#be331c", 0.107)
    path(
      c,
      [
        [-1.24, -1.7],
        [0, -1.53],
        [1.24, -1.7],
        [1.1, -1.46],
        [0, -1.38],
        [-1.1, -1.46],
      ],
      null,
      1,
      "#1b1d26",
    )
    line(c, -1.02, -1.39, 1.02, -1.39, "#df4c23", 0.064)
    line(c, 0, -1.43, 0, -1.14, "#301b16", 0.14)
    c.restore()
    mirror.drawImage(c.canvas, 0, 0, w, h)
    for (let j = 0; j < h - L; j += 2) {
      const A =
        2 * sin(j * 0.49 + t * 1.8) + sin(j * 0.08 - t) * j * 0.035 + hold * 14 * sin(j * 0.14 + t)
      c.drawImage(reflection, 0, L - j - 2, w, 2, A - 20, L + j, w + 40, 2.2)
    }
    c.fillStyle = "#0e344c80"
    c.fillRect(0, L, w, h - L)
    for (let [u, v, d] of sea) {
      c.fillStyle = abs(u * w - X) < R * (v + 0.12) ? "#ffad6296" : "#ede5bd69"
      c.fillRect(
        u * w + sin(t + v * 160) * s * 0.018,
        L + v * v * (h - L),
        s * 0.056 * d,
        0.25 + d * 1.3,
      )
    }
    for (let i = 0; i < 21; i++) {
      let u = mod(0.72 + i * 0.018 + t * 0.012),
        Y = 0.19 * h + s * (0.04 * sin(u * 32) + 0.057 * sin(i * 8)),
        a = sin(t * 4 + i) * 4
      path(
        c,
        [
          [u * w - 6, Y - a],
          [u * w, Y],
          [u * w + 6, Y - a],
        ],
        "#211e24",
        1.35,
      )
    }
    grain()
  }
}
