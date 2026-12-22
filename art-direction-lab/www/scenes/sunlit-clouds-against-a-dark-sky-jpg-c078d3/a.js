import { sin, pow, hypot, max, exp, layer, light, dot, path, bleed, sample } from "../../kit.js"
export default function make({ c, w, h, s, img }) {
  const W = w > h ? w : max(w, h * 0.54),
    H = W * 2,
    l = (w - W) / 2,
    b = w > h ? h * 0.54 - H * 0.52 : (h - H) / 2,
    F = { W, H, l, b }
  const pix = sample(img, 500),
    stars = [],
    base = layer(w, h, (g) => bleed(g, img, F, w, h, 0.02))
  for (let i = 1; i < 499; i++)
    for (let j = 1; j < 615; j++) {
      const u = i / 500,
        v = j / 1000,
        X = l + u * W,
        Y = b + v * H
      if (Y < 0 || Y > h) continue
      if (
        pix(u, v)[0] > 118 &&
        pix(u + 0.008, v)[0] < 55 &&
        pix(u - 0.008, v)[0] < 55 &&
        pix(u, v - 0.006)[0] < 60
      )
        stars.push([X, Y])
    }
  let thread = [],
    pressId = -1
  return ({ t, x, y, hold, trail, clicks, press, down }) => {
    if (press !== pressId) {
      thread = []
      pressId = press
    }
    if (
      down &&
      (!thread.length || hypot(thread.at(-1)[0] - x * w, thread.at(-1)[1] - y * h) > s * 0.026)
    )
      thread.push([x * w, y * h, t])
    thread = thread.filter((q) => t - q[2] < 7).slice(-80)
    c.drawImage(base, 0, 0)
    c.globalCompositeOperation = "screen"
    for (let [X, Y] of stars) {
      let k = pow(0.5 + 0.5 * sin(X * 2 + t * 1.5), 6)
      light(c, X, Y, 3 + k * 13, "#fffcd17c")
    }
    const P = thread
    path(c, P, "#ffefa788", 1)
    for (let [A, B, d] of P) {
      let f = 1 - (t - d) / 7
      dot(c, A, B, 2 * f, "#fff8ea")
      light(c, A, B, 17 * f, "#ffbc6448")
    }
    if (stars.length > 0) {
      let last
      for (let [A, B] of P) {
        let near = stars.reduce((a, q) =>
          hypot(a[0] - A, a[1] - B) < hypot(q[0] - A, q[1] - B) ? a : q,
        )
        if (last && last !== near) path(c, [last, near], "#fff2d5ec", 0.8)
        dot(c, ...near, 2, "#ffecae")
        last = near
      }
    }
    for (let i = 0; i < 32; i++) {
      let X = (0.5 + sin(i * 4.3) * 0.49) * w,
        Y = h * (0.71 + 0.17 * sin(i * 4.7))
      let U = hypot(X - x * w, Y - y * h)
      light(c, X, Y, s * 0.21, "rgba(255,211,149," + (0.012 + 0.12 * hold * exp((-U / s) * 4)) + ")")
    }
    light(c, x * w, y * h, s * (0.043 + hold * 0.28), "#ffe7b967")
    c.globalCompositeOperation = "source-over"
  }
}
