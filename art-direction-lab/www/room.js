const $ = (s) => document.querySelector(s),
  canvas = $("canvas"),
  nav = $("nav"),
  select = $("select")
const list = await (await fetch("list.json")).json()
const reduced = matchMedia("(prefers-reduced-motion: reduce)")
let paused = reduced.matches,
  i = 0,
  side = "a",
  generation = 0,
  raf,
  last = 0,
  draw,
  state,
  slow = 0,
  interval = 0,
  tap = -500,
  px,
  py
const pad = (n) => String(n).padStart(2, "0")
list.forEach(({ filename }, j) => select.add(new Option(pad(j + 1) + "  " + filename, j)))
function route() {
  const [id, v] = location.hash.slice(1).split("/")
  i = Math.max(
    0,
    list.findIndex((r) => r.id === id),
  )
  side = v === "b" ? "b" : "a"
  history.replaceState(null, "", "#" + list[i].id + "/" + side)
  open()
}
function go(d = 0, v = side) {
  location.hash = list[(i + d + list.length) % list.length].id + "/" + v
}
function fail(e) {
  console.error(e)
  draw = null
  canvas.dataset.ready = "error"
  $("output").value = "Could not open this work. Try replay or next."
}
async function open() {
  const g = ++generation,
    { filename, id, asset } = list[i]
  cancelAnimationFrame(raf)
  draw = state = null
  canvas.dataset.ready = ""
  $("output").value = ""
  select.value = i
  $("#name").textContent = filename
  $("#pos").textContent = pad(i + 1) + " / " + pad(list.length)
  document.title = side.toUpperCase() + " · " + filename
  for (const v of ["a", "b"]) $("#" + v).setAttribute("aria-pressed", side === v)
  try {
    const img = side === "a" ? new Image() : null
    if (img) img.src = asset
    const [{ default: make }] = await Promise.all([
      import("./scenes/" + id + "/" + side + ".js"),
      img?.decode(),
      document.fonts.load("14px Bodoni"),
      document.fonts.load("12px Plex"),
    ])
    if (g !== generation) return
    const w = canvas.clientWidth,
      h = canvas.clientHeight,
      s = Math.min(w, h)
    const d = Math.min(
      devicePixelRatio,
      navigator.hardwareConcurrency <= 4 ? 1.25 : 2,
      Math.sqrt(2400000 / w / h),
    )
    canvas.width = Math.round(w * d)
    canvas.height = Math.round(h * d)
    const c = canvas.getContext("2d", { alpha: false })
    c.scale(d, d)
    draw = make({ c, w, h, s, img })
    state = {
      t: 0,
      dt: 0,
      x: 0.5,
      y: 0.5,
      u: 0.5,
      v: 0.5,
      hold: 0,
      down: false,
      speed: 0,
      trail: [],
      clicks: [],
      press: 0,
      travel: 0,
      active: 0,
    }
    last = 0
    slow = interval = 0
    frame(performance.now())
    if (draw) {
      canvas.dataset.ready = id + "/" + side
      canvas.dataset.gen = g
    }
  } catch (e) {
    if (g === generation) fail(e)
  }
}
function frame(now) {
  if (!draw) return
  const run = !paused && !document.hidden
  if (run) raf = requestAnimationFrame(frame)
  if (last && now - last < interval) return
  const dt = last ? Math.min((now - last) * 0.001, 0.09) : 0
  last = now
  const p = state
  p.dt = dt
  p.t += dt
  p.x += (p.u - p.x) * (1 - Math.exp(-12 * dt))
  p.y += (p.v - p.y) * (1 - Math.exp(-12 * dt))
  p.hold += ((p.down ? 1 : 0) - p.hold) * (1 - Math.exp(-dt * (p.down ? 2.7 : 1.4)))
  p.speed *= Math.exp(-4 * dt)
  p.active *= Math.exp(-0.6 * dt)
  p.trail = p.trail.filter((a) => p.t - a.t < 4)
  p.clicks = p.clicks.filter((a) => p.t - a.t < 9)
  const start = performance.now()
  try {
    draw(p)
  } catch (e) {
    cancelAnimationFrame(raf)
    fail(e)
    return
  }
  const cost = performance.now() - start
  if (cost > 21 || dt > 0.045) slow = Math.min(18, slow + 1)
  else slow = Math.max(0, slow - 0.25)
  if (slow > 4) interval = cost > 40 ? 48 : 31
  if (slow === 0) interval = 0
}
function play(b) {
  paused = b
  last = 0
  cancelAnimationFrame(raf)
  $("#play").title = b ? "Play (Space)" : "Pause (Space)"
  $("#play").setAttribute("aria-label", $("#play").title)
  $("#play path").setAttribute("d", b ? "M6 3L17 10 6 17Z" : "M7 4v12M13 4v12")
  if (!b && draw && !document.hidden) raf = requestAnimationFrame(frame)
}
function hide() {
  nav.hidden = !nav.hidden
  $("#hint").classList.toggle("show", nav.hidden)
  if (nav.hidden) canvas.focus()
}
function pointer(e) {
  if (!e.isPrimary || !state) return
  const p = state,
    x = e.clientX / canvas.clientWidth,
    y = e.clientY / canvas.clientHeight
  if (e.type === "pointerdown") {
    if (e.isTrusted) canvas.setPointerCapture(e.pointerId)
    if (nav.hidden && e.timeStamp - tap < 350 && Math.hypot(px - x, py - y) < 0.08) {
      hide()
      tap = -500
      return
    }
    tap = e.timeStamp
    px = x
    py = y
    p.down = true
    p.travel = 0
    p.press++
    p.clicks.unshift({ x, y, t: p.t })
    p.clicks.length = Math.min(p.clicks.length, 16)
  } else if (e.type !== "pointermove") p.down = false
  const dist = Math.hypot(x - p.u, y - p.v)
  if (p.down && e.type === "pointermove") p.travel += dist
  p.speed = Math.min(1, p.speed + dist * 3)
  p.active = 1
  p.u = x
  p.v = y
  p.trail.unshift({ x, y, t: p.t, down: p.down })
  if (p.trail.length > 160) p.trail.pop()
}
for (const n of ["pointerdown", "pointermove", "pointerup", "pointercancel"])
  canvas.addEventListener(n, pointer)
onblur = () => {
  if (state) state.down = false
}
$("#prev").onclick = () => go(-1)
$("#next").onclick = () => go(1)
$("#a").onclick = () => go(0, "a")
$("#b").onclick = () => go(0, "b")
$("#replay").onclick = open
$("#hide").onclick = hide
$("#play").onclick = () => play(!paused)
select.onchange = () => {
  go(Number(select.value) - i)
  select.blur()
}
onkeydown = (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey || e.target === select) return
  const key = e.key.toLowerCase()
  if (key === "arrowleft" || key === "arrowup") go(-1)
  else if (key === "arrowright" || key === "arrowdown") go(1)
  else if (["a", "b"].includes(key)) go(0, key)
  else if (key === "h") hide()
  else if (key === "r") open()
  else if (key === " " && e.target.tagName !== "BUTTON") play(!paused)
  else return
  e.preventDefault()
}
onhashchange = route
let timeout
onresize = () => {
  clearTimeout(timeout)
  timeout = setTimeout(open, 140)
}
document.onvisibilitychange = () => play(paused)
reduced.onchange = () => play(reduced.matches)
play(paused)
if (list.length) route()
else $("output").value = "No readable images found."
