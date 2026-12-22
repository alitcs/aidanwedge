import { sin, cos, atan2, min, exp, PI, mod, seq, layer, paper, txt, space, fill } from "../../kit.js"
export default function make({ c, w, h, s }) {
  const grain = paper(c, w, h, 0.08)
  const glyphs = "AIDANWEDGE  «•?!»  abcdefghijklmnopqrstuvwxyz   "
  let sheets = seq(4, (_, j) =>
    layer(1800, 48, (g) => {
      for (let i = 0; i < 76; i++)
        txt(
          g,
          glyphs[(i * 13 + j * 19) % glyphs.length],
          i * 24,
          36,
          32,
          j === 0 ? "#b32e19" : "#27262a",
          "left",
          "Bodoni",
        )
    }),
  )
  let ink = 0
  return ({ t, x, y, hold, press, dt, travel }) => {
    ink += dt * ((x - 0.5) * hold * 1.8 + 0.042)
    fill(c, w, h, "#eeeae2")
    txt(c, "II", w * 0.5, h * 0.71, s * 0.65, "#cecbc2", "center", "Bodoni")
    const X = x * w,
      Y = y * h
    for (let j = 0; j < 16; j++) {
      const f = j / 15,
        d = (f - 0.5) * s * 0.47
      const P = (u) => {
        let U = w * u,
          V =
            h * 0.5 +
            s * (0.18 * sin(u * 7 + t * 0.3) + 0.091 * cos(u * 9 - f * 2 + t * 0.6)) +
            d * cos(u * 5 + t * 0.26)
        let a =
          hold * exp(-(((U - X) ** 2 + (V - Y) ** 2) / s / s) * 5) * PI * (1.8 + 0.47 * sin(j * 0.3))
        return [X + (U - X) * cos(a) - (V - Y) * sin(a), Y + (V - Y) * cos(a) + (U - X) * sin(a)]
      }
      for (let i = 0; i < 76; i++) {
        const u = mod(i / 76 + ink * (0.58 + f * 0.67))
        const [A, B] = P(u),
          [C, D] = P(u + 0.0001)
        const k = (0.48 + f * 0.64 + 0.3 * sin(u * 8 + f + t)) * min(w / 1180, 1.32)
        space(c, A, B, atan2(D - B, C - A), k)
        c.drawImage(sheets[j === 6 ? 0 : 1 + (j % 3)], i * 24, 0, 24, 48, -11, -24, 24, 48)
        c.restore()
      }
    }
    grain()
  }
}
