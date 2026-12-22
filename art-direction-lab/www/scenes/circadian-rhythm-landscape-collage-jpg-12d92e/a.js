import {
  sin,
  cos,
  sqrt,
  max,
  mix,
  layer,
  grad,
  light,
  oval,
  dot,
  path,
  space,
  fit,
  bleed,
  fill,
} from "../../kit.js"
export default function make({ c, w, h, s, img }) {
  const F = fit(img, w, h, w > h ? 0.953 : 1, 0.5, w > h ? 0.478 : 0.5),
    { W, H, l, b } = F
  const plate = layer(w, h, (g) => {
    fill(g, w, h, "#304154")
    bleed(g, img, F, w, h, 0.04)
    if (l > 0) {
      for (let u = 0; u < l; u += 5) {
        const z = 0.5 + 0.5 * sin((3.14 * u) / l)
        g.drawImage(img, img.width * (0.14 + 0.3 * z), 0, 4, img.height, u, b, 5, H)
        g.drawImage(img, img.width * (0.855 + 0.137 * z), 0, 4, img.height, w - u - 5, b, 5, H)
      }
      g.fillStyle = "#2433447a"
      g.fillRect(0, 0, l, h)
      g.drawImage(img, l, b, W, H)
    }
    if (l > 0) {
      g.fillStyle = "#21334790"
      g.fillRect(w - l, 0, l, h)
      for (let i = 0; i < l; i += 4)
        for (let j = 0; j < h; j += 4) {
          g.fillStyle = "#24344366"
          g.fillRect(i, j, 2, 2)
          g.fillRect(w - i, j, 2, 2)
        }
    }
  })
  return ({ x, y, hold, t, active }) => {
    c.drawImage(plate, 0, 0)
    const k = max(hold, active * 0.35),
      X = mix(l + 0.168 * W, w * x, k),
      Y = mix(b + H * 0.13, y * h, k),
      R = W * (0.094 + 0.12 * hold)
    const a = (X - l) / W
    c.save()
    c.globalCompositeOperation = "multiply"
    fill(
      c,
      w,
      h,
      grad(
        c,
        X - s * 0.45,
        Y,
        X + s * 0.64,
        Y + s * 0.25,
        "rgba(15,32,76," + (0.16 + hold * 0.65) + ")",
        "#fff",
        "#f5ad758a",
      ),
    )
    c.restore()
    light(c, X, Y, R * 3, "#ffe69c60")
    dot(c, X, Y, R, null, "#fff8dc", 1)
    space(c, X, Y, t * 0.06)
    for (let j = 0; j < 13; j++) oval(c, 0, 0, R * cos(j * 0.245 + t * 0.37), R, null, "#fffce4b5", 0.65)
    for (let j = -6; j <= 6; j++)
      oval(c, 0, (j * R) / 7, R * sqrt(1 - (j / 7) ** 2), R * 0.1, null, "#fffce4b5", 0.55)
    for (let i = 0; i < 4; i++) {
      c.setLineDash([1, 6 + i * 2])
      let u = t * 0.18 * (1 + i * 0.7),
        r = R * (1.4 + i * 0.41)
      dot(c, 0, 0, r, null, "#fff9d9", 1.3)
      c.setLineDash([])
      dot(c, r * cos(u), r * sin(u), i === 1 ? 5 : 2.3, "#fff6da")
    }
    c.restore()
    path(
      c,
      [
        [l + W * 0.755, b + H * 0.925],
        [l + W * (0.755 + 0.26 * (0.7 - a)), b + H * 1.04],
        [l + W * 0.74, b + H * 0.925],
      ],
      null,
      1,
      "#121c2880",
    )
  }
}
