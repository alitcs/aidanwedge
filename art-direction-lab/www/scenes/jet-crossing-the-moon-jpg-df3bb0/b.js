import {
  sin,
  cos,
  pow,
  PI,
  TAU,
  mod,
  seed,
  seq,
  paper,
  dot,
  path,
  space,
  clip,
  fill,
} from "../../kit.js"
export default function make({ c, w, h, s }) {
  const r = seed(),
    grain = paper(c, w, h, 0.084),
    spots = seq(36, () => [r(), r() - 0.5, r()])
  return ({ t, x, y, clicks, hold, press }) => {
    fill(c, w, h, "#c7dad4")
    for (let i = 0; i < 8; i++) {
      let R = (i + mod(t * 0.31)) * s * 0.072
      dot(c, w * 0.51, h * 0.49, R, null, "#789c9d6d", 0.9)
    }
    for (let p of clicks)
      for (let i = 0; i < 6; i++)
        dot(c, p.x * w, p.y * h, (t - p.t + i * 0.21) * s * 0.24, null, "#f7f5d4", 1.5)
    for (let j = 0; j < 6; j++) {
      const a = t * 0.38 + (j * TAU) / 6,
        R = s * (0.31 + 0.046 * sin(j + t) - hold * 0.08 + 0.04 * hold * cos(2 * j + t * 2))
      space(
        c,
        w * (0.5 + (x - 0.5) * 0.34) + cos(a) * R,
        h * (0.48 + (y - 0.5) * 0.43) + sin(a) * R,
        a + PI * 0.5,
        s * (j % 2 ? 0.19 : 0.29),
      )
      const Y = (u) => sin(u * 7 + t * 4 + j) * 0.13 * u * u
      const fin = (u, k) => 0.126 * pow(sin(u * PI), 0.51) * (1.6 - 1.42 * u) * k
      for (let k of [-1, 1])
        for (let i = 0; i < 17; i++) {
          let z = i / 17
          path(
            c,
            [
              [0.2, Y(0.3)],
              [0.14 - z * 0.28, k * (0.19 + 0.05 * sin(z * PI))],
            ],
            "#25465c9e",
            0.005,
          )
          path(
            c,
            [
              [-0.38, Y(0.87)],
              [-0.64 - z * 0.15, k * z * 0.157 + Y(1)],
            ],
            "#213f507c",
            0.007,
          )
        }
      c.save()
      const P = [1, -1].flatMap((k) =>
        seq(52, (z) => {
          let u = k === 1 ? z : 1 - z
          return [0.5 - u, Y(u) + fin(u, k)]
        }),
      )
      path(c, P, "#203b4d", 0.003, j % 3 ? "#fffbeb" : "#163f56")
      c.clip()
      for (let [u, v, d] of spots)
        dot(c, 0.5 - u, v * 0.34, d * 0.098, d > 0.57 ? "#bc3f24" : "#162f3e7c")
      c.restore()
      for (let k of [-1, 1]) dot(c, 0.404, k * 0.057, 0.015, "#0f1919")
      c.restore()
    }
    grain()
  }
}
