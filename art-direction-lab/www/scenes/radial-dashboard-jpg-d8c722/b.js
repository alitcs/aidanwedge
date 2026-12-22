import { sin, cos, TAU, seq, paper, grad, dot, path, line, txt, space, fill } from "../../kit.js"
export default function make({ c, w, h, s }) {
  const R = s * (w < h ? 0.46 : 0.405),
    grain = paper(c, w, h, 0.091)
  let offset = 0
  return ({ t, x, y, hold, dt, press }) => {
    offset += dt * hold * (x - 0.5) * 9
    fill(c, w, h, "#161218")
    space(c, w * 0.5, h * 0.475, t * 0.031, R)
    const rose = grad(c, -1, -1, 1, 1, "#6a362c", "#ffc9a8", "#a96b44", "#ffe1b2", "#7e4028")
    for (let j = 0; j < 8; j++) dot(c, 0, 0, 1 - j * 0.017, null, rose, j % 4 ? 0.002 : 0.012)
    for (let i = 0; i < 365; i++) {
      let a = (i * TAU) / 365
      line(
        c,
        0.89 * cos(a),
        0.89 * sin(a),
        (0.89 - (i % 5 ? 0.02 : 0.06)) * cos(a),
        (0.89 - (i % 5 ? 0.02 : 0.06)) * sin(a),
        rose,
        0.004,
      )
    }
    for (let j = 0; j < 12; j++) {
      space(c, 0, 0, (j * TAU) / 12)
      txt(c, "JFMAMJJASOND"[j], 0, -0.74, 0.077, "#f5d4b2", "center", "Bodoni")
      c.restore()
    }
    for (let i = 0; i < 7; i++) {
      let a = (i * TAU) / 6,
        r = i ? 0.215 : 0.238
      space(
        c,
        i ? 0.46 * cos(a) : 0,
        i ? 0.46 * sin(a) : 0,
        (i ? 1 : -1) * (t * 0.38 + offset) + i * 0.13,
        r,
      )
      path(
        c,
        seq(97, (u, j) => [
          cos(u * TAU) * (j % 4 < 2 ? 1 : 0.85),
          sin(u * TAU) * (j % 4 < 2 ? 1 : 0.85),
        ]),
        rose,
        0.036,
      )
      for (let j = 0; j < 5; j++) {
        dot(c, 0, 0, 0.81 - j * 0.044, null, rose, 0.02)
        space(c, 0, 0, (j * TAU) / 5)
        path(
          c,
          [
            [0, 0],
            [0.2, -0.75],
            [0.33, -0.62],
          ],
          rose,
          0.054,
        )
        c.restore()
      }
      dot(c, 0, 0, 0.17, "#a93646", rose, 0.04)
      c.restore()
    }
    space(c, 0, 0, t * 0.08 + offset * 0.46)
    path(
      c,
      [
        [-0.012, 0.31],
        [0, -0.97],
        [0.013, 0.31],
      ],
      null,
      1,
      "#ff8297",
    )
    dot(c, 0, 0, 0.046, "#262122", rose, 0.012)
    c.restore()
    c.restore()
    grain()
  }
}
