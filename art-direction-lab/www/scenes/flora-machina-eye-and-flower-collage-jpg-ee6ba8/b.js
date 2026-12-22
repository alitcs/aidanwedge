import {
  sin,
  cos,
  min,
  seed,
  seq,
  paper,
  grad,
  light,
  paint,
  oval,
  dot,
  path,
  space,
  clip,
  fill,
} from "../../kit.js"
export default function make({ c, w, h, s }) {
  const grain = paper(c, w, h, 0.104),
    R = min(w * 0.42, h * 0.34)
  const r = seed()
  const silk = seq(460, () => [r(), r(), r()])
  return ({ x, y, t, hold, press }) => {
    fill(c, w, h, "#110d08")
    light(c, w * 0.5, h * 0.42, s * 0.74, "#54512a")
    space(c, w * 0.5, h * 0.45, (x - 0.5) * 0.41)
    for (let j of [-1, 1]) {
      space(c, 0, 0, 0, j * R * (0.9 + 0.09 * sin(t * 1.32) - hold * 0.36), R)
      for (let h of [1, -1]) {
        space(c, 0, 0, h * (hold * 0.24 + 0.04 * cos(t)), 1, h)
        c.beginPath()
        c.moveTo(0, -0.15)
        if (h === -1) {
          c.bezierCurveTo(0.5, 0.65, 1.27, 0.87, 1.04, 0.51)
          c.bezierCurveTo(0.91, 0.17, 0.91, -0.22, 0.35, -0.12)
        } else {
          c.bezierCurveTo(0.58, -0.29, 1.06, 0.08, 0.62, 0.51)
          c.bezierCurveTo(0.4, 0.67, 0.32, 1.1, 0.37, 1.32)
          c.bezierCurveTo(0.1, 0.75, 0.08, 0.2, 0, -0.15)
        }
        c.closePath()
        paint(
          c,
          grad(c, 0, 0.1, 0.92, 0.45, "#361008", "#cc5526", "#d7aa56", "#242e20", "#bb723c"),
          "#f6be69",
          0.008,
        )
        c.clip()
        for (let i = 0; i < 46; i++) {
          let a = (i / 46) * 1.52 - 0.32
          path(
            c,
            seq(35, (u) => [u * 1.23, u * 1.23 * sin(a) + 0.09 * sin(u * 8 + i * 0.12)]),
            i % 4 ? "#3018039e" : "#ffc96b",
            i % 4 ? 0.003 : 0.008,
          )
        }
        for (let [u, v, d] of silk)
          oval(
            c,
            u * 1.16,
            v * 0.94 - 0.1,
            0.015 * d,
            0.005,
            d > 0.6 ? "#ffdf8c9c" : "#28170682",
            null,
            1,
            v,
          )
        let U = h === 1 ? 0.42 : 0.72,
          V = h === 1 ? 0.29 : 0.33
        for (let i = 0; i < 10; i++)
          dot(
            c,
            U,
            V,
            (10 - i) * 0.013,
            [
              "#361810",
              "#d49c49",
              "#191712",
              "#cc6532",
              "#20160b",
              "#141712",
              "#579278",
              "#e7b156",
              "#1a100e",
              "#000",
            ][i],
          )
        dot(c, U + 0.034 * (x - 0.5), V + 0.035 * (y - 0.5), 0.027 + 0.018 * hold, "#0b100e")
        dot(c, U - 0.016, V - 0.012, 0.008, "white")
        c.restore()
      }
      path(
        c,
        seq(46, (u) => [0.4 * u * u, -0.26 - 0.34 * u - 0.19 * sin(u * 2.9)]),
        "#efd277",
        0.005,
      )
      c.restore()
    }
    for (let i = 0; i < 20; i++)
      oval(
        c,
        0,
        R * (i - 10) * 0.034,
        R * (0.031 + 0.015 * sin(i * 0.3)),
        R * 0.05,
        grad(c, -R * 0.04, 0, R * 0.04, 0, "#241709", "#f5c464", "#4f3012"),
        "#25190c",
        1,
      )
    c.restore()
    grain()
  }
}
