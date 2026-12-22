import { sin, mod, seed, seq, light, path, fit, fill } from "../../kit.js"
export default function make({ c, w, h, s, img }) {
  const F = fit(img, w, h, 1.02),
    { W, H, l, b } = F,
    r = seed(),
    spark = seq(4200, () => [r(), r() - 0.5, r()])
  const X = l + W * 0.611,
    Y = b + H * 0.27
  return ({ x, y, t, hold }) => {
    fill(c, w, h, "#030303")
    c.drawImage(img, l, b, W, H)
    if (l > 0) {
      let g = c.createLinearGradient(l, 0, l + 0.16 * W, 0)
      g.addColorStop(0, "#030303")
      g.addColorStop(1, "#03030300")
      c.fillStyle = g
      c.fillRect(l - 1, b, 0.16 * W + 1, H)
    }
    const U = H * (0.004 * sin(t * 3) + hold * (0.197 - y * 0.115)),
      A = X + U * (0.05 + x * 0.49),
      B = Y - U
    c.save()
    c.globalCompositeOperation = "lighter"
    for (let [p, f, k] of spark) {
      let u = mod(p + t * (0.18 + k * 0.09)),
        d = u * (H * 0.46 + U)
      let a =
        A -
        d * 0.29 +
        f * d * 0.76 * (1 + sin(p * 40 + t) * 0.4) +
        hold * s * sin(u * 4) * (0.5 - x) * 0.61
      c.fillStyle = k > 0.94 ? "#ff9f63" : "rgba(201,220,255," + 0.7 * (1 - u) ** 2 + ")"
      c.fillRect(a, B + d, k * 1.6, 1 + k)
    }
    path(
      c,
      [
        [A, B],
        [X - 0.02 * W, Y + 0.024 * H],
        [X + 0.018 * W, Y],
      ],
      null,
      1,
      "#fff4e6",
    )
    light(c, A, B, W * 0.128, "#ffd7c27c")
    c.restore()
    c.drawImage(
      img,
      img.width * 0.585,
      img.height * 0.208,
      img.width * 0.073,
      img.height * 0.07,
      A - 0.026 * W,
      B - 0.062 * H,
      0.073 * W,
      0.07 * H,
    )
  }
}
