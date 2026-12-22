import { sin, abs, exp, paper, grad, path, space, fit, fill } from "../../kit.js"
export default function make({ c, w, h, img }) {
  const grain = paper(c, w, h, 0.087),
    F = fit(img, w, h, 0.83),
    { W, H } = F,
    N = 18
  return ({ t, x, y, hold, speed }) => {
    fill(c, w, h, grad(c, 0, 0, w, h, "#898467", "#d5cca6", "#fff6dc"))
    const spread = 1 + hold * ((w / W) * 0.82 - 1),
      q = (W / N) * spread
    let L = w * 0.5 - q * N * 0.5,
      Y = h * 0.48 - H * 0.5
    for (let i = 0; i < N; i++) {
      const j = i / N,
        d = abs(j - x),
        k = exp(-d * 6)
      const rise = H * (0.004 + 0.075 * hold) * ((i % 2 ? 1 : -1) * 0.4 + k * sin(5 * j + t) * 2)
      const A = L + i * q,
        B = Y + rise,
        D = (i % 2 ? 1 : -1) * (0.006 + hold * 0.087) * H
      c.save()
      c.shadowColor = "#2b1e0d61"
      c.shadowBlur = 22
      c.shadowOffsetY = H * 0.038
      path(
        c,
        [
          [A, B],
          [A + q, B + D],
          [A + q, B + H + D],
          [A, B + H],
        ],
        null,
        1,
        "#544833",
      )
      c.restore()
      space(c, A, B)
      c.transform(1, D / q, 0, 1, 0, 0)
      c.drawImage(img, j * img.width, 0, img.width / N, img.height, 0, 0, q + 0.6, H)
      c.fillStyle = grad(
        c,
        0,
        0,
        q,
        0,
        i % 2 ? "#2e23143c" : "#fff7b722",
        i % 2 ? "#1509006c" : "#ffffff06",
      )
      c.fillRect(0, 0, q, H)
      c.restore()
    }
    grain()
  }
}
