import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM });
try {
  const page = await browser.newPage({
    viewport: { width: 844, height: 390 },
    hasTouch: true,
    isMobile: true,
  });
  const errors = [];
  page.on("pageerror", (e) => {
    errors.push(e);
    console.error(e);
  });
  const url = process.env.GAME_URL || "https://game.test/stop-zemlya-game/";
  if (!process.env.GAME_URL)
    await page.route(url + "**", (route) => {
      const file = route.request().url().slice(url.length) || "index.html";
      return route.fulfill({ path: "dist/" + file });
    });
  await page.goto(url);
  await page.waitForSelector("canvas", { timeout: 10000 });
  await page.waitForTimeout(600);
  await page.screenshot({ path: "tests/landscape.png" });
  const rect = await page.locator("#stick").boundingBox();
  const client = await page.context().newCDPSession(page);
  const touch = (type, touchPoints) =>
    client.send("Input.dispatchTouchEvent", { type, touchPoints });
  const right = {
    x: rect.x + rect.width * 0.8,
    y: rect.y + rect.height * 0.5,
    id: 1,
  };
  await touch("touchStart", [right]);
  await page.waitForTimeout(330);
  assert.ok(await page.locator("#stick div").getAttribute("style"));
  await touch("touchStart", [right, { x: 60, y: 310, id: 2 }]);
  await touch("touchEnd", []);
  await page.waitForTimeout(100);
  assert.equal(await page.locator("#stick div").getAttribute("style"), null);
  await page.waitForFunction(() => !!document.fullscreenElement, null, {
    timeout: 3000,
  });
  await page.tap("#full");
  await page.waitForFunction(() => !document.fullscreenElement, null, {
    timeout: 3000,
  });
  await page.tap("#full");
  await page.waitForFunction(() => !!document.fullscreenElement, null, {
    timeout: 3000,
  });
  const size = await page.locator("canvas").boundingBox();
  assert.ok(Math.abs(size.width / size.height - 16 / 9) < 0.01);
  await page.tap("#pause");
  await page.waitForSelector("#resume", { timeout: 2000 });
  await page.waitForTimeout(300);
  await page.screenshot({ path: "tests/paused.png" });
  const canvas = page.locator("canvas");
  const before = await canvas.evaluate((c) => c.toDataURL());
  await page.waitForTimeout(300);
  assert.ok(before === (await canvas.evaluate((c) => c.toDataURL())));
  await page.tap("#resume");
  await page.keyboard.press("Escape");
  await page.tap("#restart");
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForSelector("aside", { timeout: 2000 });
  await page.setViewportSize({ width: 640, height: 360 });
  await page.tap("#resume");
  await page.waitForTimeout(200);
  await page.screenshot({ path: "tests/small.png" });
  assert.equal(errors.length, 0);
  console.log(
    "Mobile layout, fullscreen, pointer capture, pause, restart, rotation OK",
  );
} finally {
  await browser.close();
}
