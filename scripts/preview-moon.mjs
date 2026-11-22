import { chromium, expect } from "@playwright/test";
import { mkdir } from "node:fs/promises";

await mkdir(".artifacts", { recursive: true });
const browser = await chromium.launch({ channel: "chrome", headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
page.on("pageerror", (e) => console.log("PAGE ERROR", e.message));
for (const [label, width, height] of [
  ["desktop", 1440, 1000],
  ["mobile", 390, 844],
  ["tablet", 768, 1000],
  ["small-mobile", 320, 844],
]) {
  await page.setViewportSize({ width, height });
  await page.goto("http://127.0.0.1:5173/", { waitUntil: "networkidle" });
  await page.waitForTimeout(2500);
  await expect(page.locator(".moon-photo")).toBeVisible();
  await page.screenshot({ path: `.artifacts/moon-${label}.png` });
  const bounds = await page.locator(".moon-destination").boundingBox();
  const caption = await page.locator(".moon-caption").boundingBox();
  expect(bounds.x).toBeGreaterThanOrEqual(0);
  expect(bounds.x + bounds.width).toBeLessThanOrEqual(width + 1);
  expect(caption.x + caption.width).toBeLessThanOrEqual(width + 1);
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - innerWidth,
  );
  if (overflow > 1)
    console.log(
      label,
      await page
        .locator("body *")
        .evaluateAll((es) =>
          es
            .filter((e) => e.getBoundingClientRect().right > innerWidth + 1)
            .map((e) => ({
              class: e.className,
              right: e.getBoundingClientRect().right,
            })),
        ),
    );
  expect(overflow).toBeLessThanOrEqual(1);
  if (label === "desktop" || label === "mobile") {
    await page.locator(".moon-destination").click();
    await expect(page).toHaveURL(/#horizon$/);
    await page.waitForTimeout(1900);
    await expect(page.locator("#horizon-heading")).toBeInViewport();
    await page.screenshot({ path: `.artifacts/horizon-${label}.png` });
  }
}
await browser.close();
console.log(
  "Moon composition, responsive bounds, and horizon navigation verified.",
);
