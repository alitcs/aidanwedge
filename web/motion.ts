import type { Summary } from "./model"
const limit = (n: number) => Math.min(1, Math.max(0, n))
const ease = (n: number) => limit(n) ** 2 * (3 - 2 * limit(n))
const lerp = (a: number, b: number, t: number) => a + (b - a) * t
export function motion(root: HTMLElement, e: Summary, variant: string) {
  const canvas = root.querySelector("canvas")!
  const ctx = canvas.getContext("2d")
  if (!ctx || matchMedia("(prefers-reduced-motion: reduce)").matches) return () => {}
  const scene = root.querySelector<HTMLElement>(".scene")!
  const frame = root.querySelector<HTMLElement>(".frame")!
  const jet = root.querySelector<HTMLElement>(".jet")!
  const sample = document.createElement("canvas")
  const sc = sample.getContext("2d", { willReadFrequently: true })!
  const cols = 64,
    rows = 36
  sample.width = cols
  sample.height = rows
  const tex = new Image()
  let dots: {
    x: number
    y: number
    u: number
    v: number
    dx: number
    dy: number
    color: string
    lag: number
  }[] = []
  let w = 0,
    h = 0,
    raf = 0
  const init = () => {
    w = scene.clientWidth
    h = scene.clientHeight
    const ratio = Math.min(1.5, devicePixelRatio, 2000 / w)
    canvas.width = w * ratio
    canvas.height = h * ratio
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
    sc.fillStyle = "#213632"
    sc.fillRect(0, 0, cols, rows)
    sc.font = "italic 15px serif"
    sc.fillStyle = "#fff1d5"
    sc.fillText(e.short || e.title, 2, 22, 60)
    if (tex.naturalWidth) {
      const scale = Math.max(cols / tex.width, rows / tex.height)
      sc.drawImage(
        tex,
        ((cols - tex.width * scale) * e.x) / 100,
        ((rows - tex.height * scale) * e.y) / 100,
        tex.width * scale,
        tex.height * scale,
      )
    }
    const pixels = sc.getImageData(0, 0, cols, rows).data
    let seed = [...e.id].reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 7)
    const rand = () => {
      seed = (1664525 * seed + 1013904223) >>> 0
      return seed / 4294967296
    }
    dots = Array.from({ length: cols * rows }, (_, i) => {
      const u = ((i % cols) + 0.5) / cols,
        v = (Math.floor(i / cols) + 0.5) / rows
      return {
        x: Math.round((rand() * w) / 5) * 5,
        y: Math.round((rand() * h * 0.73) / 5) * 5,
        u,
        v,
        dx: (rand() - 0.5) * w * 0.12,
        dy: (rand() - 0.5) * h * 0.16,
        color: "rgb(" + pixels.slice(i * 4, i * 4 + 3).join(",") + ")",
        lag: rand() * 0.11,
      }
    })
    draw()
  }
  function draw() {
    raf = 0
    const distance = root.offsetHeight - h
    const t = distance ? limit(-root.getBoundingClientRect().top / distance) : 0
    frame.classList.toggle("ready", t > 0.77)
    const spread = ease((t - 0.3) / 0.6)
    const style = scene.style
    style.setProperty("--leave", String(1 - ease(t / 0.36)))
    style.setProperty("--reveal", String(ease((t - 0.67) / 0.24)))
    style.setProperty("--advance", String(spread))
    style.setProperty("--align", String(ease(t / 0.39)))
    ctx!.clearRect(0, 0, w, h)
    if (t === 0 || t >= 0.96) return
    const ax = jet.getBoundingClientRect(),
      ox = ax.x + ax.width / 2,
      oy = ax.y + ax.height / 2
    const fx = frame.offsetLeft,
      fy = frame.offsetTop,
      fw = frame.offsetWidth,
      fh = frame.offsetHeight
    if (variant === "dusk") {
      ctx!.globalAlpha = Math.sin(Math.PI * t)
      const crop = fw * ease(t)
      ctx!.drawImage(sample, 0, 0, Math.max(0.1, cols * ease(t)), rows, fx, fy, crop, fh)
      return
    }
    ctx!.globalAlpha = limit(t * 7) * (1 - ease((t - 0.74) / 0.19))
    for (const d of dots) {
      const a = ease((t - d.lag) / 0.34),
        b = ease((t - 0.28 - d.lag) / 0.235),
        c = ease((t - 0.57 - d.lag) / 0.22)
      const point = 0.12 + 0.88 * d.u
      const trailX = ox + (w * 0.655 - ox) * point + d.dx * point
      const trailY = oy + (h * 0.62 - oy) * point + d.dy * point
      const px = lerp(lerp(d.x, trailX, a), w * 0.61 + (d.u - 0.5) * fw * 0.29, b)
      const py = lerp(lerp(d.y, trailY, a), h * 0.55 + (d.v - 0.5) * fh * 0.29, b)
      const x = lerp(px, fx + d.u * fw, c),
        y = lerp(py, fy + d.v * fh, c)
      ctx!.fillStyle = a > 0.9 ? d.color : "#f5edcf"
      const radius = 1 + a * 0.6 + ((b * fw) / cols) * 0.102 + ((c * fw) / cols) * 0.39
      ctx!.beginPath()
      ctx!.arc(x, y, radius, 0, Math.PI * 2)
      ctx!.fill()
    }
  }
  const queue = () => {
    if (!raf && !document.hidden) raf = requestAnimationFrame(draw)
  }
  root.classList.add("moving")
  init()
  if (e.poster.startsWith("/")) {
    tex.onload = init
    tex.src = root.querySelector<HTMLImageElement>(".frame img")?.src || e.poster
  }
  window.addEventListener("scroll", queue, { passive: true })
  window.addEventListener("resize", init)
  window.addEventListener("pageshow", queue)
  return () => {
    tex.onload = null
    root.classList.remove("moving")
    scene.removeAttribute("style")
    cancelAnimationFrame(raf)
    window.removeEventListener("scroll", queue)
    window.removeEventListener("resize", init)
    window.removeEventListener("pageshow", queue)
  }
}
