import {
  sin,
  cos,
  abs,
  min,
  max,
  TAU,
  clamp,
  exp,
  mix,
  path,
  grad,
  light,
  oval,
  dot,
  space,
  clip,
  fill,
} from "../../kit.js"
export default function make({ c, w, h, s, img }) {
  const horizontal = w > h,
    panels = horizontal ? [0.27, 0.46, 0.27] : [0.333, 0.334, 0.333]
  return ({ t, x, y, hold }) => {
    fill(c, w, h, "#07151b")
    let o = 0
    const weights = panels.map((_, j) => 0.12 + exp(-((3 * (horizontal ? x : y) - 0.5 - j) ** 2) * 2))
    const sizes = panels.map((v, j) => mix(v, weights[j] / weights.reduce((a, b) => a + b), hold))
    for (let j = 0; j < 3; j++) {
      const W = horizontal ? w * sizes[j] : w,
        H = horizontal ? h : h * sizes[j],
        X = horizontal ? o : 0,
        Y = horizontal ? 0 : o,
        k = max(W * 1.07, H * 1.78)
      o += horizontal ? W : H
      space(c, X, Y)
      clip(c, 0, 0, W - 2, H - 2)
      let a = hold * (x - 0.5) * 0.38
      const D = k * 0.56
      const U = clamp(W * 0.5 - [0.31, 0.49, 0.31][j] * k + a * W, W - k, 0),
        V = (H - D) * 0.5
      c.drawImage(img, 0, img.height * (j / 3 + 0.004), img.width, img.height * 0.324, U, V, k, D)
      if (V > 0) {
        c.fillStyle = grad(c, 0, V, 0, H - V, "#0e2a3700", "#d4faff17", "#08142300")
        c.fillRect(0, 0, W, H)
      }
      let sx = clamp(U + k * [0.25, 0.49, 0.31][j], 0.1 * W, 0.9 * W),
        sy = H * (0.51 + 0.21 * (y - 0.5) + 0.1 * cos(t + j) + hold * 0.17 * sin(t * 2 + j))
      c.globalCompositeOperation = "screen"
      for (let n = 0; n < 15; n++) {
        const z = n / 14,
          B = sy - (z - 0.5) * s * (0.14 + hold * 0.51)
        let R = (0.3 + 0.7 * abs(cos(z * 7 + t * 0.52 + j))) * min(s * 0.2, W * 0.42)
        oval(c, sx, B, R, R * 0.142, null, n === 7 ? "#fff5ef" : "#aeffff66", 0.7)
        for (let i = 0; i < 6; i++) {
          let a = t + n * 0.24 + (i * TAU) / 6
          dot(c, sx + R * cos(a), B + R * 0.14 * sin(a), i ? 1 : 2, "#c4f6eb")
        }
      }
      if (hold > 0.03) {
        c.globalAlpha = hold
        const R = min(W, H) * 0.24
        for (let j = 0; j < 9; j++) {
          const a = t * 0.7 + (j * TAU) / 9
          const A = [sx + R * cos(a), sy + R * 0.19 * sin(a)]
          path(c, [[sx, sy - R * 1.36], A, [sx, sy + R * 1.36]], "#ccffff99", 0.87)
          dot(c, ...A, j ? 2 : 4, "#e9fdff")
        }
      }
      light(c, sx, sy, s * 0.14, "#c1e6ea75")
      c.restore()
    }
  }
}
