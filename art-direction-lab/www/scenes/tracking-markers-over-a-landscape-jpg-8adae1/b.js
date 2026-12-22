import {
  sin,
  cos,
  min,
  max,
  PI,
  TAU,
  mod,
  seed,
  seq,
  paper,
  layer,
  oval,
  dot,
  path,
  line,
  space,
  fill,
} from "../../kit.js"
export default function make({ c, w, h, s }) {
  if (s < 500) {
    c.canvas.width = w
    c.canvas.height = h
  }
  const grain = paper(c, w, h, 0.11),
    R = min(w * 0.35, h * 0.34),
    r = seed()
  let phase = 0.43
  const scratches = seq(340, () => [r(), r()])
  function horse(a, ink, trace) {
    const Q = sin(a),
      C = cos(a)
    space(c, 0, Q * 0.057, 0.04 * cos(a))
    const hoof = (back, far) => {
      const u = back ? -0.47 : 0.44,
        z = a + far * 0.9 + (back ? PI * 0.74 : 0)
      let A = [u, -0.01],
        B = [u + 0.32 * cos(z) + (back ? 0.078 : -0.016), 0.277 + 0.094 * sin(z)]
      let D = [u + 0.54 * cos(z - 0.37), 0.739 - Q * 0.057 - 0.04 * u * cos(a) - max(0, sin(z)) * 0.32],
        E = [D[0] - 0.054, D[1] - 0.061]
      path(c, [A, B, E, D, [D[0] + 0.062, D[1] + 0.006]], ink, 0.05)
      path(
        c,
        [
          [u - 0.13, -0.103],
          [u + 0.142, -0.118],
          [B[0] + 0.033, B[1] + 0.05],
          [B[0] - 0.042, B[1] + 0.02],
        ],
        null,
        1,
        ink,
      )
      if (trace) {
        path(c, [A, B, E, D], "#f7c274", 0.006)
        for (let p of [A, B, E, D]) dot(c, ...p, 0.018, "#ff650e")
      }
    }
    for (let b of [0, 1]) hoof(b, 1)
    oval(c, -0.03, -0.08, 0.567, 0.214, ink)
    oval(c, -0.463, -0.091, 0.242, 0.239, ink)
    oval(c, 0.42, -0.13, 0.212, 0.198, ink)
    c.beginPath()
    c.moveTo(0.17, -0.18)
    c.bezierCurveTo(0.48, -0.29, 0.52, -0.81, 0.87, -0.66)
    c.lineTo(0.948, -0.724)
    c.lineTo(0.944, -0.592)
    c.lineTo(1.167, -0.349)
    c.quadraticCurveTo(1.151, -0.252, 1.079, -0.267)
    c.lineTo(0.821, -0.37)
    c.quadraticCurveTo(0.75, -0.33, 0.559, -0.013)
    c.closePath()
    c.fillStyle = ink
    c.fill()
    dot(c, 0.933, -0.501, 0.018, trace ? "#ff6b19" : "#ebd9bb")
    for (let j = 0; j < 26; j++) {
      path(
        c,
        seq(23, (u) => [
          -0.57 - 0.68 * u,
          -0.25 + 0.24 * u + 0.065 * sin(a * 2 - j * 0.07 - u * 8) + j * 0.007 * u,
        ]),
        ink,
        0.009,
      )
      path(
        c,
        seq(13, (u) => [
          0.84 - 0.38 * u - 0.011 * j,
          -0.64 + 0.31 * u + 0.033 * cos(a + u * 8 + j * 0.16),
        ]),
        ink,
        0.007,
      )
    }
    for (let b of [0, 1]) hoof(b, 0)
    if (trace) {
      path(
        c,
        [
          [-0.47, -0.01],
          [0.44, -0.01],
          [0.72, -0.54],
          [0.933, -0.501],
        ],
        "#fa7618",
        0.009,
      )
      for (let [u, v] of [
        [-0.47, -0.01],
        [0.44, -0.01],
        [0.933, -0.501],
      ])
        dot(c, u, v, 0.023, "#ff6309")
    }
    c.restore()
  }
  const N = w > h ? 11 : 5,
    L = w / N
  // Develop the strip once. Only the registration line moves during playback.
  const stage = c
  const strip = layer(w, h * 0.19, (g) => {
    c = g
    c.lineCap = "round"
    for (let i = 0; i < N; i++) {
      space(c, i * L, 0)
      c.strokeStyle = "#372a2096"
      c.strokeRect(0, 0, L, h * 0.184)
      space(c, L * 0.5, h * 0.092, 0, min(L * 0.343, h * 0.084))
      horse((i * TAU) / N, "#3c352a", false)
      c.restore()
      c.restore()
    }
    c = stage
  })
  return ({ t, x, y, hold, dt, travel }) => {
    phase += dt * (4.9 + hold * (x - 0.5) * 16 - hold * 4.9)
    fill(c, w, h, "#e4d6b9")
    for (let [a, b] of scratches) line(c, w * a, h * b, w * a + s * 0.027, h * b, "#53433233", 0.7)
    line(c, 0, h * 0.5 + R * 0.75, w, h * 0.5 + R * 0.75, "#241b1b", 1)
    c.lineCap = "round"
    for (let j = hold > 0.012 ? 4 : 0; j >= 0; j--) {
      space(c, w * 0.52 - j * s * 0.058, h * 0.49, 0, R)
      c.globalAlpha = j ? 0.105 * hold : 1
      horse(phase - j * 0.46, j ? "#c04b10" : "#221d1a", !j)
      c.restore()
    }
    c.drawImage(strip, 0, 0)
    for (let i = 0; i < N; i++) {
      space(c, i * L, 0)
      line(c, 0, h * 0.184, L, h * 0.184, mod(phase / TAU) * N > i ? "#f25711" : "#302f2a", 3)
      c.restore()
    }
    grain()
  }
}
