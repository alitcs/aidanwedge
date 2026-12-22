import { chromium, expect } from "@playwright/test"
import fs from "node:fs"
const origin = process.env.TEST_URL || "http://127.0.0.1:5173"
const dir = ".artifacts/public/"
fs.mkdirSync(dir, { recursive: true })
const b = await chromium.launch()
const errors = []
const report = { errors, clips: [], youtube: [], layout: [] }
const shot = (p, name) => p.screenshot({ path: dir + name + ".jpg", quality: 88 })
const create = async (options = {}) => {
  const p = await b.newPage(options)
  p.setDefaultTimeout(7000)
  p.on("pageerror", (e) => errors.push(e.message.slice(0, 160)))
  return p
}
try {
  const p = await create({
    viewport: { width: 1440, height: 900 },
    recordVideo: { dir, size: { width: 960, height: 600 } },
  })
  await p.goto(origin)
  await p.waitForSelector(".moving")
  await p.keyboard.press("Tab")
  await expect(p.locator(".skip")).toBeFocused()
  await p.mouse.click(80, 180)
  for (const y of [...Array.from({ length: 51 }, (_, i) => i * 20), 350, 760, 320, 0, 600, 980]) {
    await p.evaluate((y) => scrollTo(0, y), y)
    await p.waitForTimeout(48)
  }
  await p.waitForTimeout(400)
  await p.locator(".frame").click()
  await expect(p.locator("h1")).toHaveText("Death of the Western Icon")
  await p.goBack()
  await p.waitForSelector(".moving")
  await expect.poll(() => p.evaluate(() => scrollY)).toBe(980)
  await p.reload()
  await p.waitForSelector(".moving")
  await expect.poll(() => p.evaluate(() => scrollY)).toBe(980)
  await p.locator(".scroll").click()
  await shot(p, "trail")
  await p.locator(".stop h2 a").first().click()
  await expect(p.locator("h1")).toHaveText("Rollout")
  await p.locator(".grid a").first().click()
  await p.locator(".chapters a").last().click()
  await expect(p.locator("h1")).toHaveText("The Gift of Fire")
  await p.context().close()
  for (const [width, height] of [
    [1440, 900],
    [390, 844],
    [320, 680],
    [820, 1180],
    [844, 390],
    [720, 450],
  ]) {
    const mobile = width <= 390
    const page = await create({ viewport: { width, height }, hasTouch: mobile })
    for (const [name, route] of Object.entries({
      home: "/",
      work: "/work",
      film: "/death-of-the-western-icon",
      lore: "/lore",
      essay: "/the-want-to-be-wanted",
      bio: "/bio",
      rollout: "/rollout",
      micros: "/micros",
      render: "/render",
      client: "/lior-iliaev",
    })) {
      await page.goto(origin + route)
      await page.evaluate(() => document.fonts.ready)
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
      if (overflow > 1) report.layout.push({ name, width, overflow })
      if (width >= 390 || ["home", "film", "work", "bio"].includes(name)) await shot(page, name + width)
    }
    await page.close()
  }
  const phone = await create({ viewport: { width: 390, height: 844 }, hasTouch: true })
  await phone.goto(origin)
  await phone.locator('header a[href="/work"]').tap()
  await phone.getByLabel("Format or collection").selectOption("scripture")
  await phone.getByLabel("Search by title").fill("embarrassment")
  await phone.locator(".list a").first().tap()
  await expect(phone.locator("h1")).toHaveText(/Embarrassment/)
  await phone.goBack()
  await expect(phone.getByLabel("Search by title")).toHaveValue("embarrassment")
  await phone.getByRole("button", { name: "Reset" }).tap()
  await phone.locator(".list a").first().tap()
  await expect(phone.getByText(/UST\/Wax/)).toBeVisible()
  await phone.locator('header a[href="/bio"]').tap()
  await expect(phone.locator('main a[href^="mailto:"]')).toBeVisible()
  await phone.goto(origin)
  await phone.locator(".toggle").tap()
  await phone.reload()
  await expect(phone.locator(".still")).toBeVisible()
  for (const reduced of [true, false]) {
    const page = await create({ reducedMotion: reduced ? "reduce" : "no-preference" })
    if (!reduced)
      await page.addInitScript(() => {
        HTMLCanvasElement.prototype.getContext = () => null
      })
    await page.goto(origin)
    await page.waitForTimeout(350)
    await expect(page.locator(".moving")).toHaveCount(0)
    await page.locator(".now").click()
    await expect(page.locator("h1")).toContainText("Death")
    await page.close()
  }
  const nojs = await create({ javaScriptEnabled: false })
  await nojs.goto(origin + "/the-future-of-art-metaphysics")
  await expect(nojs.getByText("Substack", { exact: true }).first()).toBeVisible()
  await nojs.close()
  const player = await create()
  const manifest = JSON.parse(fs.readFileSync("seed/manifest.json"))
  for (const row of manifest.filter((m) => m.media?.some((i) => i.src.includes("cargo.site")))) {
    await player.goto(origin + row.canonical)
    const play = player.locator(".screen button")
    for (let i = 0; i < row.media.length; i++) {
      await play.nth(i).click()
      try {
        await player.waitForFunction(() => document.querySelector("video")?.currentTime > 0)
        report.clips.push(row.path + " " + i)
      } catch {
        errors.push("play " + row.path + " " + i)
      }
      await player.reload()
    }
  }
  const yt = await create()
  const entries = JSON.parse(fs.readFileSync("seed/entries.json"))
  for (const e of entries.filter((e) =>
    e.blocks.some((b) => b.type === "Video" && b.url.includes("youtu")),
  )) {
    await yt.goto(origin + "/work/" + e.slug)
    await yt.locator(".screen button").first().click()
    const src = await yt.locator(".screen iframe").getAttribute("src")
    const info = { id: src.split("/embed/")[1].split("?")[0] }
    try {
      await yt.waitForTimeout(1200)
      const frame = yt.frames()[1]
      info.playing = await frame.evaluate(() => !!document.querySelector("video")?.currentTime)
      info.response = (await frame.locator("body").innerText({ timeout: 3000 })).slice(0, 110)
    } catch {
      info.response = "Provider unavailable"
    }
    report.youtube.push(info)
  }
  expect(errors).toEqual([])
  expect(report.layout).toEqual([])
} finally {
  fs.writeFileSync(dir + "report.json", JSON.stringify(report, null, 2))
  console.log(
    report.layout,
    errors,
    "clips",
    report.clips.length,
    "YouTube playing",
    report.youtube.filter((y) => y.playing).length,
  )
  await b.close()
}
