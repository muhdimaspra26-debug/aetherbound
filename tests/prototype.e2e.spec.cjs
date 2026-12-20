const { test, expect } = require("@playwright/test");

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await page.waitForFunction(() => Boolean(
    window.aetherboundScene && window.aetherboundScene.player
  ));
  await expect(page.locator("#game canvas")).toBeVisible();
});

test("Phaser scene boots and keyboard movement changes player position", async ({ page }) => {
  const start = await page.evaluate(() => ({
    x: window.aetherboundScene.player.x,
    y: window.aetherboundScene.player.y
  }));

  await page.keyboard.down("ArrowRight");
  await page.waitForTimeout(350);
  await page.keyboard.up("ArrowRight");

  const moved = await page.evaluate(() => ({
    x: window.aetherboundScene.player.x,
    y: window.aetherboundScene.player.y
  }));
  expect(moved.x).toBeGreaterThan(start.x + 20);
  expect(Math.abs(moved.y - start.y)).toBeLessThan(1);
});

test("NPC interaction opens, advances and closes dialogue while completing its test objective", async ({ page }) => {
  await page.evaluate(() => {
    window.aetherboundScene.player.setPosition(445, 205);
  });
  await page.waitForTimeout(80);

  await page.keyboard.press("e");
  await expect.poll(() => page.evaluate(() => window.aetherboundScene.dialog?.id)).toBe("test_npc");
  await expect.poll(() => page.evaluate(() => window.aetherboundScene.questCompleted.has("npc"))).toBe(true);

  await page.keyboard.press("e");
  await expect.poll(() => page.evaluate(() => window.aetherboundScene.dialogPage)).toBe(1);
  await page.keyboard.press("e");
  await expect.poll(() => page.evaluate(() => window.aetherboundScene.dialog)).toBe(null);
});

test("audio mute button and master volume slider update the shared audio manager", async ({ page }) => {
  const toggle = page.locator("#audio-toggle");
  const slider = page.locator("#audio-volume");

  expect(await page.evaluate(() => window.aetherboundScene.audio.getState().muted)).toBe(true);
  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-pressed", "true");
  await expect(toggle).toContainText("AUDIO: AKTIF");

  await slider.fill("40");
  await expect.poll(() => page.evaluate(
    () => window.aetherboundScene.audio.getState().volumes.master
  )).toBeCloseTo(0.4, 2);
});
