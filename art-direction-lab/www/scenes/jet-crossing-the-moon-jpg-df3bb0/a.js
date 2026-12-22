import { sin, abs, clamp, mod, layer, dot, line, clip, fit, bleed } from "../../kit.js"
export default function make({ c, w, h, s, img }) {
  const F = fit(img, w, h, w > h ? 1.22 : 1.17),
    { W, H, l, b } = F
  F.b = w > h ? -H * 0.04 : b
  const X = l + W * 0.5,
    Y = F.b + H * 0.365,
    base = layer(w, h, (g) => {
      g.fillStyle = "#29455e"
      g.fillRect(0, 0, w, h)
      g.drawImage(img, l, F.b, W, H)
      if (F.b + H < h)
        g.drawImage(img, 0, img.height * 0.95, img.width, img.height * 0.05, l, F.b + H, W, h - H - F.b)
      if (l > 0) {
        g.fillStyle = "#29455e"
        g.fillRect(0, 0, l, h)
        g.fillRect(w - l, 0, l, h)
        for (let n = 1; n <= Math.ceil(l / W); n++) {
          for (let j of [1, -1]) {
            g.save()
            g.translate(w * 0.5 + j * W * n, 0)
            g.scale(n % 2 ? -1 : 1, 1)
            g.drawImage(
              img,
              0,
              img.height * 0.66,
              img.width,
              img.height * 0.34,
              -W * 0.5,
              F.b + 0.66 * H,
              W,
              H * 0.34,
            )
            g.restore()
          }
        }
        for (let i = 0; i < 4; i++) {
          let Y = F.b + H * (0.517 + i * 0.0195)
          line(g, l, Y, 0, Y + l * 0.644, "#bacfe25f", 1.7)
        }
      }
    })
  return ({ t, x, y, hold, clicks, active }) => {
    c.drawImage(base, 0, 0)
    let k = 0.014 + 0.014 * sin(t * 0.43) + hold * 0.89
    for (let i = -5; i <= 5; i++) {
      if (!i) continue
      const d = i * k * s * 0.114
      const A = X + d,
        B = Y - d * (0.67 + (y - 0.5) * 0.8)
      c.save()
      c.globalAlpha = clamp(k * 2) * (0.98 - 0.091 * abs(i))
      dot(c, A, B, W * 0.158, null, "#defaff79", 0.8)
      c.clip()
      c.translate(A, B)
      c.scale(1 - 0.047 * abs(i), 1 - 0.047 * abs(i))
      c.rotate(i * (x - 0.5) * 0.38)
      c.drawImage(img, -0.5 * W, -0.365 * H, W, H)
      if (i % 2) {
        c.globalCompositeOperation = "difference"
        dot(c, 0, 0, W * 0.16, "#fff0d7")
      }
      c.restore()
    }
    for (let j = 0; j < 4; j++) {
      const v = mod(t * 0.4 + j * 0.25),
        d = s * v
      line(c, X - d, Y + d * 0.68, X - d - s * 0.04, Y + (d + s * 0.04) * 0.68, "#fff9", 0.8)
    }
  }
}
