import { chromium } from "@playwright/test";
import { mkdir } from "node:fs/promises";

await mkdir(".artifacts", { recursive: true });
const browser = await chromium.launch({ channel: "chrome", headless: true });
const page = await browser.newPage({
  viewport: { width: 1440, height: 1000 },
  deviceScaleFactor: 1,
});
page.on("pageerror", (error) => console.log("PAGE ERROR:", error.message));
await page.goto("http://127.0.0.1:5173/", { waitUntil: "networkidle" });
await page.waitForTimeout(2100);
await page.screenshot({ path: ".artifacts/home-desktop.png" });
await page.screenshot({ path: ".artifacts/home-full.png", fullPage: true });
await page.evaluate(() => window.scrollTo(0, 1450));
await page.waitForTimeout(1800);
await page.screenshot({ path: ".artifacts/film-chapter.png" });
await page.goto("http://127.0.0.1:5173/project/other-side-of-embarrassment", {
  waitUntil: "networkidle",
});
await page.waitForTimeout(700);
await page.screenshot({ path: ".artifacts/writing-desktop.png" });
await page.goto("http://127.0.0.1:5173/project/micros", {
  waitUntil: "networkidle",
});
await page.waitForTimeout(700);
await page.screenshot({ path: ".artifacts/micros-desktop.png" });
await page.goto("http://127.0.0.1:5173/index", { waitUntil: "networkidle" });
await page.waitForTimeout(700);
await page.screenshot({ path: ".artifacts/index-desktop.png" });
await page.setViewportSize({ width: 390, height: 844 });
await page.goto("http://127.0.0.1:5173/", { waitUntil: "networkidle" });
await page.waitForTimeout(2100);
await page.screenshot({ path: ".artifacts/home-mobile.png" });
await page.goto("http://127.0.0.1:5173/project/other-side-of-embarrassment", {
  waitUntil: "networkidle",
});
await page.waitForTimeout(700);
await page.screenshot({ path: ".artifacts/writing-mobile.png" });
await browser.close();
console.log("Screenshots saved to .artifacts/");
