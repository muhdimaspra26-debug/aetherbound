const { test, expect } = require("@playwright/test");

async function pressGameKey(page, key) {
  await page.keyboard.down(key);
  await page.waitForTimeout(100);
  await page.keyboard.up(key);
}

async function waitForBattleScene(page) {
  await expect.poll(() => page.evaluate(() => Boolean(
    window.aetherboundBattleScene?.playerVisual &&
    window.aetherboundBattleScene?.state
  ))).toBe(true);
}

async function getPlayerPosition(page) {
  return page.evaluate(() => ({
    x: window.aetherboundScene.player.x,
    y: window.aetherboundScene.player.y
  }));
}

test.beforeEach(async ({ page }) => {
  page.on("pageerror", error => console.log("PAGE_ERROR", String(error?.stack || error)));
  await page.addInitScript(() => {
    window.__aetherboundErrors = [];
    window.addEventListener("error", event => {
      window.__aetherboundErrors.push(String(event.error?.stack || event.message));
    });
    window.addEventListener("unhandledrejection", event => {
      window.__aetherboundErrors.push("UNHANDLED_REJECTION " + String(event.reason?.stack || event.reason));
    });
    const nativeRaf = window.requestAnimationFrame.bind(window);
    window.__aetherboundRafProbe = { requested: 0, called: 0, lastTimestamp: null, errors: [] };
    window.requestAnimationFrame = callback => {
      window.__aetherboundRafProbe.requested += 1;
      return nativeRaf(timestamp => {
        window.__aetherboundRafProbe.called += 1;
        window.__aetherboundRafProbe.lastTimestamp = timestamp;
        try { callback(timestamp); }
        catch (error) {
          window.__aetherboundRafProbe.errors.push(String(error?.stack || error));
          throw error;
        }
      });
    };
  });
  await page.goto("/");
  await page.waitForFunction(() => Boolean(
    window.aetherboundScene && window.aetherboundScene.player
  ));
  await expect(page.locator("#game canvas")).toBeVisible();
});

test("Phaser scene boots and keyboard movement changes player position", async ({ page }) => {
  const start = await getPlayerPosition(page);

  // The configured spawn is near a blocking prop on its right side; move left
  // into the clear lane so this test measures input, not collision geometry.
  await page.keyboard.down("ArrowLeft");
  await page.waitForTimeout(350);
  await page.keyboard.up("ArrowLeft");

  const moved = await getPlayerPosition(page);
  expect(moved.x).toBeLessThan(start.x - 10);
  expect(Math.abs(moved.y - start.y)).toBeLessThan(1);
});

test("collision prevents the player from crossing a rubble obstacle", async ({ page }) => {
  await page.evaluate(() => {
    window.aetherboundScene.player.setPosition(90, 120);
  });
  await page.waitForTimeout(50);
  await page.keyboard.down("ArrowRight");
  await page.waitForTimeout(350);
  await page.keyboard.up("ArrowRight");

  const position = await getPlayerPosition(page);
  expect(position.x).toBeLessThanOrEqual(93);
  expect(position.y).toBeCloseTo(120, 0);
});

test("movement remains inside configured arena bounds", async ({ page }) => {
  await page.evaluate(() => {
    window.aetherboundScene.player.setPosition(920, 300);
  });
  await page.waitForTimeout(50);
  await page.keyboard.down("ArrowRight");
  await page.waitForTimeout(350);
  await page.keyboard.up("ArrowRight");

  const position = await getPlayerPosition(page);
  expect(position.x).toBeLessThanOrEqual(932);
  expect(position.x).toBeGreaterThanOrEqual(920);
});

test("player movement is blocked while NPC dialogue is open", async ({ page }) => {
  await page.evaluate(() => {
    window.aetherboundScene.player.setPosition(445, 205);
  });
  await page.waitForTimeout(80);
  await pressGameKey(page, "e");
  await expect.poll(() => page.evaluate(() => window.aetherboundScene.dialog?.id)).toBe("test_npc");

  const before = await getPlayerPosition(page);
  await page.keyboard.down("ArrowLeft");
  await page.waitForTimeout(300);
  await page.keyboard.up("ArrowLeft");
  const after = await getPlayerPosition(page);

  expect(after.x).toBeCloseTo(before.x, 0);
  expect(after.y).toBeCloseTo(before.y, 0);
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

test("compact mobile layouts keep controls reachable without horizontal overflow", async ({ page }) => {
  for (const width of [390, 320]) {
    await page.setViewportSize({ width, height: 740 });
    const layout = await page.evaluate(() => {
      const buttons = [...document.querySelectorAll(".touch-controls button")];
      return {
        viewportWidth: window.innerWidth,
        documentWidth: document.documentElement.scrollWidth,
        targets: buttons.map(button => {
          const rect = button.getBoundingClientRect();
          return { width: rect.width, height: rect.height };
        })
      };
    });
    expect(layout.documentWidth).toBeLessThanOrEqual(layout.viewportWidth);
    expect(layout.targets.length).toBe(5);
    for (const target of layout.targets) {
      expect(target.width).toBeGreaterThanOrEqual(44);
      expect(target.height).toBeGreaterThanOrEqual(44);
    }
  }
});

test("mobile viewport and simulated touchscreen input move the player with touch controls", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const controls = page.locator(".touch-controls");
  const left = page.locator('[data-dir="left"]');
  await expect(controls).toBeVisible();
  await expect(left).toBeVisible();
  await expect(page.locator("#interact")).toBeVisible();

  const before = await getPlayerPosition(page);
  const box = await left.boundingBox();
  const touchX = box.x + box.width / 2;
  const touchY = box.y + box.height / 2;
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Emulation.setTouchEmulationEnabled", { enabled: true });
  await cdp.send("Input.dispatchTouchEvent", {
    type: "touchStart",
    touchPoints: [{ x: touchX, y: touchY, id: 1 }]
  });
  await page.waitForTimeout(300);
  await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  await cdp.detach();

  const after = await getPlayerPosition(page);
  expect(after.x).toBeLessThan(before.x - 10);
  expect(Math.abs(after.y - before.y)).toBeLessThan(1);
});

test("mobile interaction button supports pointer and keyboard activation", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.evaluate(() => {
    window.aetherboundScene.player.setPosition(445, 205);
  });
  await page.waitForTimeout(80);

  const interact = page.locator("#interact");
  await interact.click();
  await expect.poll(() => page.evaluate(() => window.aetherboundScene.dialog?.id)).toBe("test_npc");

  await interact.focus();
  await interact.press("Enter");
  await expect.poll(() => page.evaluate(() => window.aetherboundScene.dialogPage)).toBe(1);

  await interact.press("Enter");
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

test("mobile game dialogue and quest UI remain readable DOM overlays", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const metrics = await page.evaluate(() => ({
    bodyFont: parseFloat(getComputedStyle(document.querySelector("#dialog-body")).fontSize),
    questFont: parseFloat(getComputedStyle(document.querySelector("#quest-panel")).fontSize),
    overlayPosition: getComputedStyle(document.querySelector("#game-ui")).position,
    canvasWidth: document.querySelector("#game canvas").getBoundingClientRect().width
  }));
  expect(metrics.bodyFont).toBeGreaterThanOrEqual(14);
  expect(metrics.questFont).toBeGreaterThanOrEqual(11);
  expect(metrics.overlayPosition).toBe("absolute");
  expect(metrics.canvasWidth).toBeGreaterThan(300);
  await page.evaluate(() => window.aetherboundScene.player.setPosition(445, 205));
  await page.waitForTimeout(80);
  await page.locator("#interact").click();
  await expect(page.locator("#dialog-overlay")).toBeVisible();
  await expect(page.locator("#dialog-body")).toContainText("Halo, penjelajah");
  await expect(page.locator("#interaction-prompt")).toBeHidden();
});

test("responsive game overlays fit narrow, landscape, and desktop viewports", async ({ page }) => {
  const viewports = [
    { width: 320, height: 568 },
    { width: 390, height: 844 },
    { width: 667, height: 375 },
    { width: 768, height: 1024 },
    { width: 1280, height: 720 }
  ];
  for (const viewport of viewports) {
    await page.setViewportSize(viewport);
    const metrics = await page.evaluate(() => {
      const game = document.querySelector("#game").getBoundingClientRect();
      const ui = document.querySelector("#game-ui").getBoundingClientRect();
      const quest = document.querySelector("#quest-panel").getBoundingClientRect();
      return {
        viewportWidth: window.innerWidth,
        documentWidth: document.documentElement.scrollWidth,
        gameWidth: game.width,
        uiWidth: ui.width,
        questWidth: quest.width,
        questHeight: quest.height,
        gameHeight: game.height
      };
    });
    expect(metrics.documentWidth).toBeLessThanOrEqual(metrics.viewportWidth);
    expect(Math.abs(metrics.uiWidth - metrics.gameWidth)).toBeLessThanOrEqual(2);
    expect(metrics.questWidth).toBeLessThan(metrics.gameWidth * 0.52);
    expect(metrics.questHeight).toBeLessThanOrEqual(metrics.gameHeight * 0.44);
  }

  await page.setViewportSize({ width: 320, height: 568 });
  await page.evaluate(() => window.aetherboundScene.player.setPosition(445, 205));
  await page.waitForTimeout(80);
  await page.locator("#interact").click();
  await expect(page.locator("#dialog-overlay")).toBeVisible();
  await expect(page.locator("#quest-panel")).toBeHidden();
  const dialog = await page.locator("#dialog-overlay").boundingBox();
  const game = await page.locator("#game").boundingBox();
  expect(dialog.x).toBeGreaterThanOrEqual(game.x);
  expect(dialog.y).toBeGreaterThanOrEqual(game.y);
  expect(dialog.x + dialog.width).toBeLessThanOrEqual(game.x + game.width);
  expect(dialog.y + dialog.height).toBeLessThanOrEqual(game.y + game.height);
});


test("dialogue announces updated text and restores keyboard focus", async ({ page }) => {
  await page.evaluate(() => window.aetherboundScene.player.setPosition(445, 205));
  await page.waitForTimeout(80);
  const interact = page.locator("#interact");
  await interact.focus();
  await interact.press("Enter");
  const dialog = page.locator("#dialog-overlay");
  await expect(dialog).toBeVisible();
  await expect(dialog).toBeFocused();
  await expect(page.locator("#dialog-body")).toHaveAttribute("aria-live", "polite");
  await page.keyboard.press("Space");
  await expect(page.locator("#dialog-body")).toContainText("bukan bagian dari cerita");
  await page.keyboard.press("Space");
  await expect(dialog).toBeHidden();
  await expect(interact).toBeFocused();
});


test("side-view battle prototype launches, damages a target, and returns to exploration", async ({ page }) => {
  await page.locator("#battle-launch").click();
  await expect(page.locator("#battle-ui")).toBeVisible();
  await expect.poll(() => page.evaluate(() => Boolean(window.aetherboundBattleScene))).toBe(true);
  await expect.poll(() => page.evaluate(() => window.aetherboundBattleScene.state.elapsedMs)).toBeGreaterThan(100);
  expect(await page.evaluate(() => window.aetherboundBattleScene.sys.game.loop.frame)).toBeGreaterThan(25);
  await page.evaluate(() => {
    const scene = window.aetherboundBattleScene;
    scene.state = {
      ...scene.state,
      enemy: { ...scene.state.enemy, x: scene.state.player.x + 60, y: scene.state.player.y, facing: -1, attackCooldown: 10000 },
      player: { ...scene.state.player, facing: 1, attackCooldown: 0 }
    };
  });
  await page.locator("#battle-attack").click();
  await expect.poll(() => page.evaluate(() => window.aetherboundBattleScene.state.enemy.hp)).toBe(76);
  await expect(page.locator("#battle-enemy-hp-label")).toHaveText("76 / 100");
  await page.locator("#battle-exit").click();
  await expect(page.locator("#battle-ui")).toBeHidden();
  await expect.poll(() => page.evaluate(() => Boolean(window.aetherboundScene?.player))).toBe(true);
  await expect(page.locator("#battle-launch")).toBeVisible();
});


test("side-view battle supports mobile D-pad movement and held guard input", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.locator("#battle-launch").click();
  await expect(page.locator("#battle-ui")).toBeVisible();
  await waitForBattleScene(page);
  await expect(page.locator(".touch-controls")).toBeVisible();
  const rightButton = page.locator('[data-dir="right"]');
  await rightButton.scrollIntoViewIfNeeded();

  await page.evaluate(() => {
    const scene = window.aetherboundBattleScene;
    const originalLogic = scene.logic;
    const step = originalLogic.stepBattle.bind(originalLogic);
    scene.__inputProbe = [];
    scene.logic = { ...originalLogic, stepBattle: (state, input, delta) => {
      scene.__inputProbe.push({ input: { ...input }, delta });
      return step(state, input, delta);
    } };
    scene.__frameProbe = { count: 0, updateEvents: 0, postUpdateEvents: 0, errors: window.__aetherboundErrors.slice() };
    scene.__frameProbe.rafProbe = window.__aetherboundRafProbe;
    // Phaser Scene lifecycle events are emitted by Systems.events.
    scene.sys.events.on("preupdate", () => { scene.__frameProbe.preUpdateEvents = (scene.__frameProbe.preUpdateEvents || 0) + 1; });
    scene.sys.events.on("update", () => { scene.__frameProbe.updateEvents += 1; });
    scene.sys.events.on("postupdate", () => { scene.__frameProbe.postUpdateEvents += 1; });
    scene.sys.events.once("shutdown", () => { scene.__frameProbe.shutdown = true; });
    const gameEvents = scene.sys.game.events;
    gameEvents.on("step", () => { scene.__frameProbe.gameStepEvents = (scene.__frameProbe.gameStepEvents || 0) + 1; });
    gameEvents.on("poststep", () => { scene.__frameProbe.gamePostStepEvents = (scene.__frameProbe.gamePostStepEvents || 0) + 1; });
    scene.__frameProbe.active = scene.sys.isActive();
    scene.__frameProbe.status = scene.sys.settings.status;
    scene.__frameProbe.sleeping = scene.sys.isSleeping();
    scene.__frameProbe.paused = scene.sys.isPaused();
    scene.__frameProbe.gameLoop = {
      running: scene.sys.game.loop.running,
      paused: scene.sys.game.loop.paused,
      frame: scene.sys.game.loop.frame,
      actualFps: scene.sys.game.loop.actualFps,
      gameRunning: scene.sys.game.isRunning,
      visibility: document.visibilityState
    };
    scene.__frameProbe.updateMethod = String(scene.update).slice(0, 180);
    window.addEventListener("error", event => {
      scene.__frameProbe.errors.push(String(event.error?.stack || event.message));
    });
  });
  const before = await page.evaluate(() => window.aetherboundBattleScene.state.player.x);
  const right = await rightButton.evaluate(element => {
    const rect = element.getBoundingClientRect();
    return { x: rect.x, y: rect.y, width: rect.width, height: rect.height };
  });
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Emulation.setTouchEmulationEnabled", { enabled: true });
  await cdp.send("Input.dispatchTouchEvent", {
    type: "touchStart",
    touchPoints: [{ x: right.x + right.width / 2, y: right.y + right.height / 2, id: 1 }]
  });
  await page.waitForTimeout(500);
  await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  const touchProbe = await page.evaluate(() => ({
    after: window.aetherboundBattleScene.state.player.x,
    held: window.AetherboundBattleInputState.right,
    samples: window.aetherboundBattleScene.__inputProbe.slice(-8)
  }));
  console.log("BATTLE_TOUCH_INPUT_PROBE", JSON.stringify(touchProbe));
  expect(touchProbe.after).toBeGreaterThan(before + 10);

  await page.evaluate(() => {
    const scene = window.aetherboundBattleScene;
    scene.state = {
      ...scene.state,
      enemy: { ...scene.state.enemy, x: scene.state.player.x + 40, facing: -1, attackCooldown: 0 }
    };
  });
  const guardButton = page.locator("#battle-guard");
  await guardButton.scrollIntoViewIfNeeded();
  const guard = await guardButton.evaluate(element => {
    const rect = element.getBoundingClientRect();
    return { x: rect.x, y: rect.y, width: rect.width, height: rect.height };
  });
  await cdp.send("Input.dispatchTouchEvent", {
    type: "touchStart",
    touchPoints: [{ x: guard.x + guard.width / 2, y: guard.y + guard.height / 2, id: 2 }]
  });
  await page.waitForTimeout(460);
  await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  await cdp.detach();

  const hp = await page.evaluate(() => window.aetherboundBattleScene.state.player.hp);
  expect(hp).toBe(97);
  await page.locator("#battle-exit").click();
  await expect(page.locator("#battle-ui")).toBeHidden();
});


test("side-view battle supports vertical lane movement and lane-aware attacks", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.locator("#battle-launch").click();
  await waitForBattleScene(page);
  const canvas = page.locator("#game canvas");
  await canvas.focus();
  await expect(canvas).toBeFocused();
  await page.evaluate(() => {
    const scene = window.aetherboundBattleScene;
    const originalLogic = scene.logic;
    const step = originalLogic.stepBattle.bind(originalLogic);
    scene.__inputProbe = [];
    scene.logic = { ...originalLogic, stepBattle: (state, input, delta) => {
      scene.__inputProbe.push({ input: { ...input }, delta });
      return step(state, input, delta);
    } };
    scene.__frameProbe = { preUpdateEvents: 0, updateEvents: 0, postUpdateEvents: 0, gameStepEvents: 0, gamePostStepEvents: 0, errors: window.__aetherboundErrors.slice() };
    scene.__frameProbe.rafProbe = window.__aetherboundRafProbe;
    scene.sys.events.on("preupdate", () => { scene.__frameProbe.preUpdateEvents += 1; });
    scene.sys.events.on("update", () => { scene.__frameProbe.updateEvents += 1; });
    scene.sys.events.on("postupdate", () => { scene.__frameProbe.postUpdateEvents += 1; });
    scene.sys.events.on("shutdown", () => { scene.__frameProbe.shutdown = true; });
    scene.sys.game.events.on("step", () => { scene.__frameProbe.gameStepEvents += 1; });
    scene.sys.game.events.on("poststep", () => { scene.__frameProbe.gamePostStepEvents += 1; });
    scene.__frameProbe.active = scene.sys.isActive();
    scene.__frameProbe.status = scene.sys.settings.status;
    scene.__frameProbe.sleeping = scene.sys.isSleeping();
    scene.__frameProbe.paused = scene.sys.isPaused();
    scene.__frameProbe.gameLoop = {
      running: scene.sys.game.loop.running,
      paused: scene.sys.game.loop.paused,
      frame: scene.sys.game.loop.frame,
      actualFps: scene.sys.game.loop.actualFps,
      gameRunning: scene.sys.game.isRunning,
      visibility: document.visibilityState
    };
    scene.__frameProbe.updateMethod = String(scene.update).slice(0, 180);
    const originalUpdate = scene.update.bind(scene);
    scene.update = (time, delta) => {
      scene.__frameProbe.directUpdateCalls = (scene.__frameProbe.directUpdateCalls || 0) + 1;
      return originalUpdate(time, delta);
    };
    const originalSysStep = scene.sys.step.bind(scene.sys);
    scene.sys.step = (time, delta) => {
      scene.__frameProbe.systemStepCalls = (scene.__frameProbe.systemStepCalls || 0) + 1;
      return originalSysStep(time, delta);
    };
    const game = scene.sys.game;
    const manager = game.scene;
    const originalManagerUpdate = manager.update.bind(manager);
    manager.update = (time, delta) => {
      scene.__frameProbe.managerUpdateCalls = (scene.__frameProbe.managerUpdateCalls || 0) + 1;
      return originalManagerUpdate(time, delta);
    };
    const loop = game.loop;
    for (const method of ["tick", "step"]) {
      if (typeof loop[method] !== "function") continue;
      const original = loop[method].bind(loop);
      loop[method] = (...args) => {
        const key = method + "Calls";
        scene.__frameProbe[key] = (scene.__frameProbe[key] || 0) + 1;
        return original(...args);
      };
    }
    scene.__frameProbe.loopFields = {
      running: loop.running, paused: loop.paused,
      hasTick: typeof loop.tick === "function",
      hasStep: typeof loop.step === "function",
      rafId: loop.raf, tickRequest: loop.tickRequest
    };
    scene.__frameProbe.heartbeat = 0;
    const heartbeat = window.setInterval(() => { scene.__frameProbe.heartbeat += 1; }, 50);
    scene.events.once("shutdown", () => window.clearInterval(heartbeat));
    window.addEventListener("error", event => {
      scene.__frameProbe.errors.push(String(event.error?.stack || event.message));
    });
  });
  const before = await page.evaluate(() => window.aetherboundBattleScene.state.player.y);
  await page.keyboard.down("ArrowUp");
  await page.waitForTimeout(500);
  const during = await page.evaluate(() => ({
    y: window.aetherboundBattleScene.state.player.y,
    input: window.AetherboundBattleInputState.up,
    samples: window.aetherboundBattleScene.__inputProbe.slice(-8),
    elapsedMs: window.aetherboundBattleScene.state.elapsedMs,
    frameProbe: window.aetherboundBattleScene.__frameProbe,
    liveGameLoopFrame: window.aetherboundBattleScene.sys.game.loop.frame,
    liveLoop: {
      running: window.aetherboundBattleScene.sys.game.loop.running,
      paused: window.aetherboundBattleScene.sys.game.loop.paused,
      raf: window.aetherboundBattleScene.sys.game.loop.raf,
      tickRequest: window.aetherboundBattleScene.sys.game.loop.tickRequest
    },
    active: window.aetherboundBattleScene.sys.isActive(),
    status: window.aetherboundBattleScene.sys.settings.status
  }));
  console.log("BATTLE_KEY_INPUT_PROBE", JSON.stringify(during));
  await page.keyboard.up("ArrowUp");
  expect(during.input).toBe(true);
  expect(during.y).toBeLessThan(before - 10);
  const after = await page.evaluate(() => window.aetherboundBattleScene.state.player.y);
  expect(after).toBeLessThan(before - 10);

  await page.evaluate(() => {
    const scene = window.aetherboundBattleScene;
    scene.state = {
      ...scene.state,
      player: { ...scene.state.player, x: 300, y: 360, facing: 1, attackCooldown: 0 },
      enemy: { ...scene.state.enemy, x: 350, y: 420, facing: -1, attackCooldown: 10000 }
    };
  });
  await page.locator("#battle-attack").click();
  expect(await page.evaluate(() => window.aetherboundBattleScene.state.enemy.hp)).toBe(100);
  await page.evaluate(() => {
    const scene = window.aetherboundBattleScene;
    scene.state = { ...scene.state, player: { ...scene.state.player, attackCooldown: 0 },
      enemy: { ...scene.state.enemy, y: 380 } };
  });
  await page.locator("#battle-attack").click();
  await expect.poll(() => page.evaluate(() => window.aetherboundBattleScene.state.enemy.hp)).toBe(76);
  await page.locator("#battle-exit").click();
});


test("battle dodge button avoids an enemy telegraphed strike", async ({ page }) => {
  await page.locator("#battle-launch").click();
  await waitForBattleScene(page);
  await page.evaluate(() => {
    const scene = window.aetherboundBattleScene;
    scene.state = { ...scene.state,
      enemy: { ...scene.state.enemy, x: scene.state.player.x + 40, y: scene.state.player.y,
        facing: -1, attackCooldown: 0, telegraphMs: 0 } };
    // Start the telegraph through the same deterministic combat step used by
    // the scene, then let the live scene process the dodge input.
    scene.state = scene.logic.stepBattle(scene.state, {}, 16);
  });
  await expect.poll(() => page.evaluate(() => window.aetherboundBattleScene.state.enemy.telegraphMs)).toBeGreaterThan(0);
  const before = await page.evaluate(() => window.aetherboundBattleScene.state.player.hp);
  await page.locator("#battle-dodge").click();
  await page.waitForTimeout(450);
  const after = await page.evaluate(() => window.aetherboundBattleScene.state.player.hp);
  expect(after).toBe(before);
  await page.locator("#battle-exit").click();
});
