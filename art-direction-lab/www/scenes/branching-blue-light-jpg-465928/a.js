import {
  sin,
  cos,
  floor,
  max,
  mix,
  mod,
  seed,
  seq,
  light,
  path,
  space,
  clip,
  print,
  fill,
} from "../../kit.js"
export default function make({ c, w, h, s, img }) {
  const W = Math.max(w, h * 0.66),
    H = W * 1.5,
    l = (w - W) / 2,
    b = h * 0.51 - H * 0.54
  const F = { W, H, l, b },
    K = [0.52, 0.47],
    J = [0.5, 0.56],
    L = [0.47, 0.69],
    O = [0.49, 0.53]
  const polys = [
    [[0, 0], [0.44, 0], [0.52, 0.2], K, [0.38, 0.4], [0, 0.15]],
    [[0, 0.15], [0.38, 0.4], K, J, [0.36, 0.46], [0, 0.4]],
    [[0, 0.4], [0.36, 0.46], J, L, [0, 1]],
    [[0, 1], L, [0.41, 1]],
    [L, [0.47, 0.665], [0.72, 0.665], [1, 0.74], [1, 1], [0.41, 1]],
    [[0.47, 0.665], J, [0.64, 0.5], [1, 0.48], [1, 0.74], [0.72, 0.665]],
    [J, K, [0.52, 0.2], [0.44, 0], [0.8, 0], [1, 0], [1, 0.18], [0.75, 0.35], [0.64, 0.5]],
    [
      [0.64, 0.5],
      [0.75, 0.35],
      [1, 0.18],
      [1, 0.48],
    ],
  ]
  const r = seed(),
    veins = polys.map((poly) =>
      poly.flatMap(([u, v], j) =>
        seq(30, (p, i) => {
          const [a, d] = poly[(j + 1) % poly.length]
          return [l + W * mix(u, a, p) + r() * 3.5, b + H * mix(v, d, p) + r() * 3.5]
        }),
      ),
    )
  return ({ t, x, y, hold, active }) => {
    fill(c, w, h, "#071831")
    light(c, x * w, y * h, s * 0.75, "#55b9ff")
    for (let j = 0; j < veins.length; j++) {
      const a = [-2.1, -2.75, -3.36, -4.28, -5.13, -5.96, -7.46, -6.82][j],
        d = (0.001 + 0.002 * cos(t + j) + hold * 0.049 + active * 0.006) * s
      const P = veins[j]
      space(c, w * 0.5, h * 0.5)
      c.translate(d * cos(a) + d * (x - 0.5) * sin(j) * 2, d * sin(a) + d * (y - 0.5) * cos(j) * 2)
      c.rotate(0.042 * hold * sin(j))
      c.translate(-w * 0.5, -h * 0.5)
      path(c, P, "#d7faff", 2 + hold * 4, "#80d2ff")
      c.clip()
      print(c, img, F)
      light(c, x * w, h * y, s * 0.39, "#e6faff48")
      c.restore()
    }
    c.globalCompositeOperation = "lighter"
    for (let j = 0; j < 98; j++) {
      let u = mod(j * 0.137 + t * 0.22),
        P = veins[j % 8],
        q = P[floor(u * P.length)]
      light(c, ...q, 2 + hold * 6, "#8ed4ff")
      if (hold > 0.4 && j % 4 === 0)
        path(
          c,
          seq(18, (k) => [q[0] + k * dX(j) + sin(k * 51) * 1.7, q[1] + k * s * 0.06 * sin(j)]),
          "#caecffaf",
          0.8,
        )
    }
    function dX(j) {
      return cos(j) * s * 0.06 * hold
    }
    c.globalCompositeOperation = "source-over"
  }
}
