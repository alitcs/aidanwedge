import {
  sin,
  cos,
  pow,
  max,
  mod,
  seed,
  layer,
  grad,
  oval,
  dot,
  line,
  space,
  clip,
  fit,
  bleed,
} from "../../kit.js"
export default function make({ c, w, h, img }) {
  const F = fit(img, w, h, w < h ? 1.24 : 1.05),
    { l, b, W, H } = F,
    r = seed(),
    X = l + 0.47 * W,
    Y = b + 0.598 * H
  const bg = layer(w, h, (g) => {
    bleed(g, img, F, w, h, 0.054)
    if (b > 0) {
      g.fillStyle = grad(g, 0, 0, 0, h, "#0c0805", "#17070033", "#0000", "#15080055", "#080302")
      g.fillRect(0, 0, w, h)
    }
    if (l > 0) {
      g.fillStyle = grad(g, 0, 0, w, 0, "#1a0b03", "#1d080000", "#0000", "#210c05")
      g.fillRect(0, 0, w, h)
    }
  })
  return ({ x, y, t, hold, press }) => {
    c.drawImage(bg, 0, 0)
    const size = W * (0.096 + hold * 0.078),
      U = X + W * 0.046 * (x - 0.5),
      V = Y + H * 0.04 * (y - 0.5),
      blink = 1 - 0.97 * pow(max(0, cos(t * 0.84 - 2.8)), 85)
    space(c, U, V, 0, 1, blink)
    dot(c, 0, 0, size, "#190f08", "#4d3521", 2)
    c.clip()
    c.globalAlpha = 0.39 + hold * 0.59
    c.drawImage(img, -size * 1.96, -size * 3.2 * 0.24, size * 4, size * 5)
    c.globalAlpha = 0.8
    for (let i = 0; i < 173; i++) {
      let a = i * 2.4,
        R = size * (0.82 + 0.17 * sin(81 * i)),
        r = size * (0.33 + 0.23 * cos(t + i))
      line(c, r * cos(a), r * sin(a), R * cos(a), R * sin(a), i % 4 ? "#df9d4673" : "#75974a9c", 0.8)
    }
    dot(c, 0, 0, size * (0.46 - 0.36 * hold), "#130e07")
    oval(c, -size * 0.46, -size * 0.37, size * 0.2, size * 0.1, "#ffedbebb", null, 1, -0.4)
    c.restore()
    space(c, l + W * 0.495, b + H * 0.145)
    c.globalAlpha = hold
    dot(c, 0, 0, hold * W * 0.139, "#000")
    c.clip()
    c.drawImage(img, -W * 0.47, -H * 0.59, W, H)
    c.restore()
    c.fillStyle = "#17040033"
    for (let i = 0; i < h; i += 3) c.fillRect(0, i, w, 1)
    c.fillStyle = "#f2b56524"
    c.fillRect(0, mod(t * 0.23) * h, w, 5)
  }
}
