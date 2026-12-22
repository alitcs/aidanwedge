import { sin, cos, abs, layer, oval, path, space, clip, fit, bleed } from "../../kit.js"
export default function make({ c, w, h, s, img }) {
  const F = fit(img, w, h, w > h ? 1.11 : 1.23),
    { W, H, l, b } = F
  const bg = layer(w, h, (g) => bleed(g, img, F, w, h, 0.033))
  return ({ x, y, t, hold, clicks }) => {
    c.drawImage(bg, 0, 0)
    const X = l + W * 0.486,
      Y = b + H * 0.465
    for (let j = 0; j < 6; j++) {
      let a = j * 0.62 + t * 0.09,
        d = W * (0.12 + 0.12 * abs(sin(j * 4.72))),
        q = t * (0.47 + j * 0.05) + j
      space(c, X + (x - 0.5) * W * 0.43, Y + hold * 0.19 * H, a + hold)
      oval(c, 0, 0, d, d * 0.47, null, "#fffcf3bc", 0.74)
      space(c, d * cos(q), 0.47 * d * sin(q), q * 0.3, 1 + hold)
      path(
        c,
        [
          [0, -7],
          [2, -2],
          [8, 0],
          [2, 2],
          [0, 7],
          [-2, 2],
          [-8, 0],
          [-2, -2],
        ],
        null,
        1,
        "#fff",
      )
      c.restore()
      c.restore()
    }
    space(c, l + 0.482 * W, b + 0.704 * H)
    oval(c, 0, 0, W * 0.24, H * 0.068, "#d2cabd25")
    c.clip()
    for (let i = 0; i < 42; i++) {
      const d = i / 42,
        k = sin(31 * d + t * 3) + cos(d * 17 + t)
      c.globalAlpha = 0.12 + hold * 0.87
      c.drawImage(
        img,
        0.247 * img.width,
        img.height * (0.65 - 0.4 * d),
        img.width * 0.5,
        img.height * 0.011,
        -0.25 * W + k * s * (0.005 + 0.024 * hold),
        H * (d - 0.5) * 0.14,
        W * 0.5,
        H * 0.0037,
      )
    }
    c.restore()
  }
}
