import { sin, cos, PI, seq, paper, grad, light, dot, path, space, fill } from "../../kit.js"
export default function make({ c, w, h, s }) {
  const grain = paper(c, w, h, 0.058)
  return ({ x, y, t, hold, speed, travel }) => {
    fill(c, w, h, grad(c, 0, 0, w, h, "#190f2a", "#562339", "#1a172e"))
    const X = w * (0.5 + (x - 0.5) * 0.61),
      Y = h * (0.43 + (y - 0.5) * 0.4)
    light(c, X, Y, s * 0.6, "#ef834756")
    space(c, X, Y, t * 0.13)
    c.globalCompositeOperation = "screen"
    for (let j of [-1, 1])
      for (let i = 0; i < 154; i++) {
        const v = i / 154
        path(
          c,
          seq(100, (u) => {
            let a = PI * u + 0.8 * sin(u * 7 + t * 0.91 + v * 1.9) + hold * (u - 0.5) * 3.9
            let r = s * (0.026 + u * 0.56) * (0.81 + 0.19 * sin(v * 3.6 + u * 8 - t))
            return [j * r * sin(a + v * 0.73), -j * r * cos(a) + r * (v - 0.5) * 0.86]
          }),
          i % 13 === 0 ? "#ffdcad91" : j < 0 ? "#ff704528" : "#ffb9b724",
          i % 17 ? 0.8 : 1.4,
        )
      }
    light(c, 0, 0, s * 0.14, "#fa9553")
    dot(c, 0, 0, s * (0.029 + 0.014 * speed), "#ffedc8")
    c.restore()
    grain()
  }
}
