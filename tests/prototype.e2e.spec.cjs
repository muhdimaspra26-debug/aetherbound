const { test, expect } = require("@playwright/test");

async function pressGameKey(page, key) {
  await page.keyboard.down(key);
  await page.waitForTimeout(100);
  await page.keyboard.up(key);
}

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

  // The configured spawn is near a blocking prop on its right side; move left
  // into the clear lane so this test measures input, not collision geometry.
  await page.keyboard.down("ArrowLeft");
  await page.waitForTimeout(350);
  await page.keyboard.up("ArrowLeft");

  const moved = await page.evaluate(() => ({
    x: window.aetherboundScene.player.x,
    y: window.aetherboundScene.player.y
  }));
  expect(moved.x).toBeLessThan(start.x - 10);
  expect(Math.abs(moved.y - start.y)).toBeLessThan(1);
});

test("NPC interaction opens, advances and closes dialogue while completing its test objective", async ({ page }) => {
  await page.evaluate(() => {
    window.aetherboundScene.player.setPosition(445, 205);
  });
  await page.waitForTimeout(80);

  await pressGameKey(page, "e");
  await expect.poll(() => page.evaluate(() => window.aetherboundScene.dialog?.id)).toBe("test_npc");
  await expect.poll(() => page.evaluate(() => window.aetherboundScene.questCompleted.has("npc"))).toBe(true);

  await pressGameKey(page, "e");
  await expect.poll(() => page.evaluate(() => window.aetherboundScene.dialogPage)).toBe(1);
  await pressGameKey(page, "e");
  await expect.poll(() => page.evaluate(() => window.aetherboundScene.dialog)).toBe(null);
});

test("audio mute button and master volume slider update the shared audio manager", async ({ page }) => {
  const toggle = page.locator("#audio-toggle");
  const slider = page.locator("#audio-volume");

  expect(await page.evaluate(() => window.aetherboundScene.audio.getState().muted)).toBe(true);
  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-pressed", "true");
  await expect(toggle).toContainText("AUDIO: AKTIF");

  await slider.evaluate(element => {
    element.value = "40";
    element.dispatchEvent(new Event("input", { bubbles: true }));
  });
  await expect.poll(() => page.evaluate(
    () => window.aetherboundScene.audio.getState().volumes.master
  )).toBe(0.4);
});
