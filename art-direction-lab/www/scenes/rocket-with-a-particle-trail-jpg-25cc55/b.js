import {
  sin,
  cos,
  sqrt,
  PI,
  mix,
  smooth,
  seed,
  seq,
  paper,
  grad,
  dot,
  path,
  line,
  fill,
} from "../../kit.js"
export default function make({ c, w, h, s }) {
  const r = seed(),
    seeds = seq(292, (u, i) => [i * 2.4, sqrt(u), r(), r()]),
    grain = paper(c, w, h, 0.084)
  let wind = 0
  return ({ x, y, t, hold, travel, dt, speed }) => {
    wind += dt * (speed * 0.46 - wind * 0.33)
    fill(c, w, h, grad(c, 0, 0, w, h, "#520e19", "#cf3218", "#e45027"))
    const X = w * (0.37 + x * 0.19),
      Y = h * (0.39 + y * 0.096),
      R = s * 0.3
    path(
      c,
      seq(100, (u) => [X + s * (0.21 * u * u + 0.045 * sin(u * 5 + t) * u), Y + h * 0.65 * u]),
      "#361b0c",
      s * 0.007,
    )
    for (let [a, u, k, d] of seeds) {
      let f = smooth((hold + wind - k * 1.18) * 2.5)
      let z = a + 0.1 * sin(t + k * 6),
        p = cos(z),
        q = sin(z),
        D = R * u
      let A = X + D * p + f * s * ((x - 0.5) * 2.1 * d + 0.19 * cos(t + u * PI)),
        B = Y + D * q - f * h * (0.11 + 0.54 * d)
      let M = mix(X, A - D * 0.27 * p, f),
        N = mix(Y, B - D * 0.27 * q, f)
      line(c, M, N, A, B, "#ffedc58c", 0.8)
      for (let j = -4; j <= 4; j++) {
        let v = z + j * 0.25 + f * sin(t + u * 5)
        line(c, A, B, A + cos(v) * R * 0.097, B + sin(v) * R * 0.097, "#fff6dcab", 0.72)
      }
      dot(c, M, N, 1.8, "#3c1a13")
    }
    dot(c, X, Y, R * 0.059, "#2f170c")
    grain()
  }
}
