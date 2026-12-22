import { sin, seed, seq, line, txt, fit, fill } from "../../kit.js"
export default function make({ c, w, h, s, img }) {
  const { W, H, l, b } = fit(img, w, h, 0.88),
    r = seed()
  const grove = seq(53, () => [r(), r(), r()])
  return ({ t, x, y, hold }) => {
    fill(c, w, h, "#fff")
    const tracks = [0, 0.13, 0.413, 0.61, 0.786, 1]
    for (let i = 0; i < 5; i++) {
      const a = tracks[i],
        d = tracks[i + 1] - a,
        k = hold * (i ? 1 : 0)
      const A = l + k * (i - 2.5) * w * 0.12 * (x + 0.3),
        B = b + H * a + sin(i + t) * s * 0.009 * k
      if (i) {
        for (let j = 0; j < 5; j++)
          line(
            c,
            l + W * (0.2 + j * 0.14),
            b + H * a,
            A + W * (0.2 + j * 0.14),
            B + d * H * 0.62,
            "#54695385",
            0.6,
          )
      }
      c.drawImage(img, 0, a * img.height, img.width, d * img.height, A, B, W, H * d)
      if (i)
        for (let [p, v, u] of grove) {
          let X = A + W * (0.23 + p * 0.29),
            Y = B + d * H * 0.81,
            D = H * (0.02 + u * 0.082) * (0.65 + k * (1.85 - y))
          line(c, X, Y, X + sin(t + u * 5) * 2, Y - D, "#34432685", 0.55)
          for (let j = 0; j < 14; j++) {
            let z = j / 14
            line(
              c,
              X,
              Y - z * D,
              X + (j % 2 ? 1 : -1) * D * (1 - z) * 0.18 + sin(t + u * 5) * 2,
              Y - z * D - D * 0.14,
              "#7a91495e",
              1,
            )
          }
        }
      if (l > 90 && i)
        txt(c, "—  0" + i + "    /    " + (d * H).toFixed(1), w * 0.054, B + H * d * 0.68, 10, "#3b4739")
    }
  }
}
