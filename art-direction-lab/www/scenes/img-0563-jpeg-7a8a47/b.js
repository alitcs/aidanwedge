import {
  sin,
  cos,
  abs,
  floor,
  min,
  max,
  exp,
  seq,
  paper,
  grad,
  dot,
  path,
  line,
  txt,
  space,
  fill,
} from "../../kit.js"
export default function make({ c, w, h, s }) {
  const grain = paper(c, w, h, 0.105)
  const text = "NOCTURNE",
    N = text.length,
    K = w / N
  return ({ x, y, t, hold, trail }) => {
    fill(c, w, h, "#1e281e")
    const heights = seq(N, (z, i) => {
      let k = 0
      for (let p of trail)
        k = max(k, (p.down ? 1 : 0.55) * exp(-abs(p.x * N - i - 0.5) * 2 - (t - p.t) * 1.8))
      return 0.12 * sin(t * 0.64 + i * 0.69) + 0.28 * k + 0.1 * hold * cos(i * 2 + t)
    })
    for (let i = 0; i < N; i++) {
      let a = heights[i],
        X = i * K,
        Y = h * (0.45 - a * 0.7)
      space(c, X, 0)
      fill(c, K - 1, h, grad(c, 0, 0, K, 0, "#172723", "#354234", "#222b22"))
      for (let j = 1; j < 12; j++)
        line(c, (j * K) / 12, 0, (j * K) / 12, h, j === 6 ? "#efb356" : "#f8cc702c", 0.7)
      const cy = Y + h * 0.016 * sin(i * 1.4 + t * 0.39),
        L = min(h * 0.44, K * 3.8)
      c.fillStyle = i === 3 ? "#d26636" : "#e8e0bf"
      c.fillRect(1, cy - L * 0.5, K - 2, L)
      space(c, K * 0.5, cy, 0, 1, (L / K) * 0.91)
      txt(c, text[i], 0, K * 0.32, K * 0.92, "#18251e", "center", "Bodoni")
      c.restore()
      for (let j = 0; j < 2; j++) dot(c, K * 0.5, cy + (j - 0.5) * L * 0.92, K * 0.023, "#4f481c")
      txt(c, "0" + (i + 1), K * 0.5, h * 0.84, max(9, K * 0.088), "#eee0b8", "center")
      c.restore()
    }
    path(
      c,
      seq(330, (u) => [
        w * u,
        h * 0.79 + s * 0.04 * sin(u * 84 - t * 3) * (1 + heights[min(7, floor(u * N))] * 4),
      ]),
      "#efb760",
      1,
    )
    grain()
  }
}
