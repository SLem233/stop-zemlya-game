import assert from "node:assert/strict";
import { chromium } from "playwright";

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM });
const url =
  process.env.GAME_URL || "https://game.test/stop-zemlya-game/?v=full2";
const errors = [];
try {
  for (const mode of [
    "normal",
    "no-api",
    "denied",
    "ignored",
    "without-options",
    "prefixed",
  ]) {
    const page = await browser.newPage({
      viewport: { width: 1152, height: 409 },
      isMobile: true,
      hasTouch: true,
    });
    page.on("pageerror", (e) => errors.push(e));
    page.setDefaultTimeout(5000);
    if (!process.env.GAME_URL)
      await page.route("https://game.test/stop-zemlya-game/**", (route) => {
        const file =
          new URL(route.request().url()).pathname.split(
            "/stop-zemlya-game/",
          )[1] || "index.html";
        const headers =
          mode === "denied" ? { "Permissions-Policy": "fullscreen=()" } : {};
        return route.fulfill({ path: "dist/" + file, headers });
      });
    await page.addInitScript((mode) => {
      const root = Element.prototype;
      const request = root.requestFullscreen;
      if (mode === "no-api" || mode === "prefixed") {
        Object.defineProperty(document, "fullscreenEnabled", { value: false });
        root.requestFullscreen = undefined;
        root.webkitRequestFullscreen =
          mode === "prefixed" ? request : undefined;
      }
      if (mode === "ignored") root.requestFullscreen = () => undefined;
      if (mode === "denied")
        root.requestFullscreen = () => Promise.reject(new TypeError("Denied"));
      if (mode === "without-options")
        root.requestFullscreen = function (...args) {
          if (args.length) throw new TypeError("No options");
          return request.call(this);
        };
      Object.defineProperty(navigator, "clipboard", { value: undefined });
    }, mode);
    await page.goto(url);
    await page.waitForSelector("canvas");
    await page.waitForSelector("#full");
    const fit = async () => {
      const box = await page.locator("canvas").boundingBox();
      assert.ok(Math.abs(box.width / box.height - 16 / 9) < 0.001);
      assert.ok(Math.abs(box.height - page.viewportSize().height) < 1);
    };
    await fit();
    if (mode === "normal") await page.screenshot({ path: "tests/wide.png" });
    else {
      await page.tap("#game");
      if (mode !== "prefixed") await page.waitForSelector("#full-hint");
    }
    if (mode !== "prefixed") await page.tap("#full");
    if (["normal", "prefixed", "without-options"].includes(mode)) {
      await page.waitForSelector("#full[aria-pressed=true]");
      assert.ok(await page.evaluate(() => Boolean(document.fullscreenElement)));
      await page.tap("#full");
      await page.waitForSelector("#full[aria-pressed=false]");
    } else {
      await page.waitForSelector("#full-help");
      assert.ok(!(await page.isVisible("#restart")));
      await page.tap("#copy-link");
      await page.waitForSelector("#game-link");
      assert.equal(
        await page.inputValue("#game-link"),
        new URL("?v=full2", url).href,
      );
      if (mode === "no-api")
        await page.screenshot({ path: "tests/blocked.png" });
      await page.tap("#resume");
      await page.tap("#pause");
      await page.waitForSelector("#restart");
      assert.ok(!(await page.isVisible("#full-help")));
      await page.tap("#resume");
    }
    await page.setViewportSize({ width: 850, height: 360 });
    await page.waitForTimeout(180);
    await fit();
    await page.close();
    console.log(mode, "OK");
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
