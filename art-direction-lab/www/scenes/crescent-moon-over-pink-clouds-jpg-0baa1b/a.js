import {
  sin,
  PI,
  mix,
  mod,
  smooth,
  seed,
  layer,
  grad,
  light,
  dot,
  space,
  fit,
  bleed,
  fill,
} from "../../kit.js"
export default function make({ c, w, h, s, img }) {
  const F = fit(img, w, h, w > h ? 1.78 : 1.04),
    { l, b, W, H } = F
  F.b = w > h ? -H * 0.128 : b
  const r = seed(),
    bg = layer(w, h, (g) => {
      bleed(g, img, F, w, h, 0.017)
      if (l > 0) {
        g.save()
        g.translate(l, 0)
        g.scale(-1, 1)
        g.drawImage(img, 0, 0, img.width * 0.403, img.height, l * -0.01, F.b, l * 1.01, H)
        g.restore()
        g.save()
        g.translate(l + W, 0)
        g.scale(-1, 1)
        g.drawImage(img, img.width * 0.886, 0, img.width * 0.114, img.height, -l, F.b, l, H)
        g.restore()
        g.fillStyle = grad(g, 0, 0, w, 0, "#14203960", "#47384400", "#47384400", "#2521395c")
        g.fillRect(0, 0, w, h)
      }
    })
  const M = l + W * 0.42,
    N = F.b + H * 0.208,
    A = l + W * 0.41,
    B = F.b + H * 0.63
  return ({ x, y, t, hold, active }) => {
    c.drawImage(bg, 0, 0)
    const z = hold * 0.15 + 0.008 * sin(t * 0.51) + 0.012 * active
    for (let i = 0; i < 118; i++) {
      let u = i / 118,
        Y = h * u,
        v = (Y - F.b) / H,
        d = smooth((v - 0.33) * 5) * s * z
      if (v < 0.33) continue
      let L = l + W * (0.49 + 0.13 * sin(v * 19)),
        q = h / 118
      c.fillStyle = grad(c, L - d, Y, L + d, Y, "#5d5362", "#31364a", "#7b646c")
      c.fillRect(L - d, Y, d * 2, q + 1)
      c.drawImage(bg, 0, Y, L, q, -d, Y, L, q + 0.5)
      c.drawImage(bg, L, Y, w - L, q, L + d, Y, w - L, q + 1)
    }
    c.globalCompositeOperation = "screen"
    light(c, M, N, s * 0.22, "#ffc29622")
    for (let i = 0; i < 90; i++) {
      let a = mod(i * 0.618 + t * 0.044),
        k = sin(a * PI),
        u = mix(M, A, a) + k * s * ((x - 0.4) * hold + 0.064 * sin(i * 17 + t)),
        v = mix(N, B, a) + k * s * 0.09 * sin(i * 5 - t * 0.6)
      dot(c, u, v, 0.35 + hold * 1.15, "#ffcfa3b3")
    }
    if (hold > 0.03) {
      space(c, M + (x - 0.5) * W * 0.5, mix(N, B, hold * 0.82), t * 0.15)
      const R = s * 0.145 * hold
      c.beginPath()
      c.arc(0, 0, R, 0.3, 4.2)
      c.bezierCurveTo(-R, R * 0.15, -R * 0.1, R * 1.1, R * 0.955, R * 0.295)
      c.fillStyle = "#ffd9ae"
      c.fill()
      light(c, 0, 0, R * 2, "#ff925d62")
      c.restore()
    }
    c.globalCompositeOperation = "source-over"
  }
}
