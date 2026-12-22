import {
  sin,
  cos,
  abs,
  min,
  max,
  exp,
  clamp,
  mix,
  seed,
  seq,
  layer,
  grad,
  oval,
  path,
  line,
  txt,
  space,
  fit,
  sample,
  fill,
} from "../../kit.js"
export default function make({ c, w, h, s, img }) {
  const wide = w / h > 1.02,
    F = fit(img, w, h, wide ? min(1.44, w / h) : 1.04)
  const W = F.W,
    H = F.H,
    l = w - W,
    b = wide ? -H * 0.005 : (h - H) * 0.45
  const pix = sample(img),
    r = seed(),
    dust = seq(42000, () => {
      let u = r(),
        v = r(),
        j = pix(u, v)[0]
      return [u, v, j, r(), r()]
    }).filter((a) => a[2] > 60)
  const gold = "#ffbf54",
    ice = "#85e6f2",
    q = max(9, s * 0.013),
    G = layer(w, h, (g) => {
      fill(g, w, h, "black")
      g.drawImage(img, l, b, W, H)
      if (l > 0) {
        g.save()
        g.translate(l, 0)
        g.scale(-1, 1)
        g.drawImage(
          img,
          0,
          img.height * 0.557,
          img.width * 0.34,
          img.height * 0.443,
          0,
          b + H * 0.557,
          l,
          H * 0.443,
        )
        g.restore()
        g.fillStyle = grad(g, 0, 0, l, 0, "black", "#000e", "#0002")
        g.fillRect(0, 0, l, h)
        for (let j = 0; j < 59; j++) {
          const v = j / 59
          path(
            g,
            seq(120, (u) => [
              u * l,
              b +
                H *
                  (0.565 +
                    0.216 * v +
                    0.113 * (1 - u) * (0.81 + 0.24 * sin(10 * u + v * 5)) +
                    0.013 * sin(v * 10 + u * 13)),
            ]),
            j % 9 ? "#d2c9b748" : "#e7e1ce93",
            0.57,
          )
        }
      }
    })
  return ({ x, y, t, hold, active, speed }) => {
    const v = 0.54 + 0.16 * sin(t * 0.49),
      cut = mix(v, 0.23 + 0.41 * y, clamp(active + hold)),
      a = hold * 0.19 + 0.012 * active + 0.005 * sin(t * 0.8) ** 2
    fill(c, w, h, "#030505")
    for (let i = 0; i < 220; i++) {
      let j = ((i / 220) * h - b) / H,
        d = j - cut,
        off = Math.sign(d) * H * a * exp(-abs(d) * 6) * (0.42 + 0.035 * sin(40 * d + t))
      c.drawImage(G, 0, (h * i) / 220, w, h / 220, 0, (h * i) / 220 + off, w, h / 220 + 1)
    }
    const X = l + W * (0.32 + 0.52 * x),
      Y = b + H * cut
    space(c, X, Y)
    for (let i = 0; i < 31; i++) {
      const j = i / 30 - 0.5
      path(
        c,
        seq(96, (u) => [
          (u - 0.62) * w,
          (j * 45 + sin(u * 12 - t * 0.7 + j) * 21 + 8 * cos(u * 30 + j * 6)) * a * 10,
        ]),
        i === 15 ? gold : "#f5b75c52",
        0.65,
      )
    }
    c.restore()
    c.globalCompositeOperation = "lighter"
    for (let [u, v, j, d, k] of dust) {
      let z = v - cut
      if (abs(z) > 0.06 + a) continue
      let e = exp(-abs(z) * 9)
      c.fillStyle = d > 0.95 ? "#ffae24" : "rgba(227,217,191," + (0.18 + j / 500) + ")"
      const A = l + W * u + a * W * (x - 0.65) * k * e * 3,
        B = b + v * H + H * a * e * ((d - 0.5) * 1.5 + 0.27 * sin(t + u * 16 + v * 3))
      c.fillRect(A, B, 0.8 + k, 1 + e * k)
    }
    c.globalCompositeOperation = "source-over"
    for (let i = 0; i < 4; i++)
      oval(
        c,
        X,
        Y,
        s * (0.055 + i * 0.042),
        s * (0.012 + i * 0.012) * (1 + hold * 2),
        null,
        i === 1 ? gold : "#fff9",
        0.6,
        -0.2,
      )
    line(c, 0, Y, w, Y, "#fff5", 0.6)
    if (wide) {
      const L = w * 0.052
      txt(c, "STRATUM   /   " + (cut * 1000).toFixed(2), L, h * 0.12, q, gold)
      line(c, L, h * 0.135, L + w * 0.19, h * 0.135, "#eed8b277", 0.8)
      for (let j = 0; j < 42; j++) {
        let k = j / 42
        line(
          c,
          L + w * 0.19 * k,
          h * 0.135,
          L + w * 0.19 * k,
          h * 0.135 + (j % 7 ? 4 : 11),
          "#fdd7958a",
          0.65,
        )
      }
      for (let i = 0; i < 21; i++)
        path(
          c,
          seq(120, (u) => [
            L + u * w * 0.255,
            h * (0.39 + 0.006 * i) -
              s *
                (0.13 * exp(-((u - cut) ** 2) * 64) * sin(u * 12 + t * 0.3 + i * 0.07) ** 2 +
                  0.015 * sin(20 * u + i * 0.31)),
          ]),
          i === 10 ? ice : "#c3f5ff60",
          0.75,
        )
      txt(c, "∆  " + (hold * 249.5).toFixed(3) + "   μm", L, Y - 10, q, ice)
    }
  }
}
