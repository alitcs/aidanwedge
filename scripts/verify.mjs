import { chromium, expect } from "@playwright/test";
import { projects, legacyAliases, site } from "../src/data/content.ts";
import { access, mkdir, writeFile } from "node:fs/promises";

const base = process.env.TEST_URL || "http://127.0.0.1:5173";
await mkdir(".artifacts", { recursive: true });
const browser = await chromium.launch({ channel: "chrome", headless: true });
const context = await browser.newContext({
  viewport: { width: 1440, height: 1000 },
  reducedMotion: "reduce",
});
const page = await context.newPage();
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
const report = { routes: 0, aliases: 0, responsive: [], checks: [] };

try {
  expect(new Set(projects.map((p) => p.slug)).size).toBe(projects.length);
  for (const project of projects) {
    if (project.cover) await access(`public${project.cover}`);
    for (const slug of [
      ...(project.children || []),
      ...(project.related || []),
      ...(project.parent ? [project.parent] : []),
    ]) {
      expect(
        projects.some((p) => p.slug === slug),
        `${project.slug} relation ${slug}`,
      ).toBe(true);
    }
    await page.goto(`${base}/project/${project.slug}`, {
      waitUntil: "domcontentloaded",
    });
    await expect(page.locator("h1")).toHaveText(project.title);
    await expect(page.locator("#main")).toBeVisible();
    await expect(page).toHaveTitle(`${project.title} — Aidan Wedge`);
    if (project.children?.length)
      expect(await page.locator(".collection-entry").count()).toBe(
        project.children.length,
      );
    for (const block of project.blocks) {
      if ("text" in block && block.text.length > 50)
        expect(await page.locator("#main").innerText()).toContain(
          block.text.trim(),
        );
    }
    report.routes++;
  }
  report.checks.push(
    "All content routes, complete writing, relationships, collections, titles, and local covers",
  );

  for (const alias of [
    "bio",
    "home-page",
    "micros",
    "death-of-the-western-icon",
    "trailers",
    "people",
    "pandora’s-box-1",
  ]) {
    await page.goto(`${base}/${encodeURI(alias)}`, {
      waitUntil: "domcontentloaded",
    });
    await expect(page.locator("h1")).toBeVisible();
    if (alias === "bio") await expect(page).toHaveURL(`${base}/about`);
    else if (alias === "home-page") await expect(page).toHaveURL(`${base}/`);
    else
      await expect(page).toHaveURL(
        `${base}/project/${legacyAliases[alias] || alias}`,
      );
    report.aliases++;
  }
  await page.goto(`${base}/index`);
  await expect(page.locator(".work-row")).toHaveCount(projects.length);
  for (const [name, types] of [
    ["Films & video", ["film", "video"]],
    ["Writing", ["essay", "poetry", "writing"]],
    ["Collections", ["collection"]],
  ]) {
    await page.getByRole("button", { name, exact: true }).click();
    await expect(page.locator(".work-row")).toHaveCount(
      projects.filter((p) => types.includes(p.type)).length,
    );
    await expect(
      page.getByRole("button", { name, exact: true }),
    ).toHaveAttribute("aria-pressed", "true");
  }
  report.checks.push("Index filters display the correct works");

  await page.goto(`${base}/project/death-of-the-western-icon`);
  expect(await page.locator(".feature-player iframe").count()).toBe(0);
  await page
    .getByRole("button", { name: /Play Death of the Western Icon/ })
    .click();
  await expect(page.locator(".feature-player iframe")).toHaveAttribute(
    "src",
    /youtube-nocookie\.com\/embed\/lIWeb_kX9N0/,
  );
  await expect(
    page.getByRole("link", { name: "Watch on YouTube" }),
  ).toHaveAttribute("href", "https://www.youtube.com/watch?v=lIWeb_kX9N0");
  await page.goto(`${base}/project/render`);
  await expect(page.locator(".video-block")).toHaveCount(8);
  await expect(
    page.getByRole("link", { name: "Open original video" }),
  ).toHaveCount(8);
  report.checks.push(
    "Video players load on interaction; YouTube and original-file fallback links work",
  );

  for (const width of [320, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: width < 760 ? 844 : 1000 });
    for (const route of [
      "/",
      "/index",
      "/about",
      "/project/death-of-the-western-icon",
      "/project/other-side-of-embarrassment",
      "/project/render",
    ]) {
      await page.goto(`${base}${route}`);
      await page.locator("h1").waitFor();
      await page.waitForTimeout(150);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      );
      expect(overflow, `${width}px overflow on ${route}`).toBeLessThanOrEqual(
        1,
      );
      if (route === "/") {
        const markers = await page
          .locator(".sky-marker")
          .evaluateAll((es) =>
            es.map((e) => ({
              left: e.getBoundingClientRect().left,
              right: e.getBoundingClientRect().right,
            })),
          );
        for (const marker of markers) {
          expect(
            marker.left,
            `${width}px marker outside left edge`,
          ).toBeGreaterThanOrEqual(0);
          expect(
            marker.right,
            `${width}px marker outside right edge`,
          ).toBeLessThanOrEqual(width);
        }
      }
      const failedImages = await page
        .locator("img")
        .evaluateAll((imgs) =>
          imgs
            .filter(
              (img) =>
                img.complete &&
                !img.naturalWidth &&
                new URL(img.src).origin === location.origin,
            )
            .map((img) => img.src),
        );
      expect(failedImages, `images ${route}`).toEqual([]);
    }
    report.responsive.push(width);
  }
  report.checks.push(
    "No horizontal overflow or broken local images at 320, 390, 768, and 1440 pixels",
  );

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(base);
  const menu = page.getByRole("button", { name: "Menu" });
  await menu.click();
  await expect(page.locator("#mobile-menu")).toBeVisible();
  await expect(page.getByRole("button", { name: "Close" })).toHaveAttribute(
    "aria-expanded",
    "true",
  );
  await page.keyboard.press("Escape");
  await expect(page.locator("#mobile-menu")).toHaveCount(0);
  await menu.click();
  await page
    .locator("#mobile-menu")
    .getByRole("link", { name: "All work" })
    .click();
  await expect(page).toHaveURL(`${base}/index`);
  await expect(page.locator("#mobile-menu")).toHaveCount(0);
  await expect(page.locator('.footer-email')).toHaveAttribute('href', `mailto:${site.email}`);
  report.checks.push(
    "Mobile menu navigation, Escape dismissal, and original contact links",
  );
  await page.goto(`${base}/missing-page`);
  await expect(
    page.getByRole("link", { name: "Return to the ascent" }),
  ).toBeVisible();
  expect(errors).toEqual([]);
  report.checks.push(
    "Reduced-motion rendering, unknown-route recovery, and no JavaScript errors",
  );
  await writeFile(
    ".artifacts/verification.json",
    JSON.stringify(report, null, 2),
  );
  console.log(JSON.stringify(report, null, 2));
} finally {
  await browser.close();
}
