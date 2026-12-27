const { test, expect } = require("@playwright/test");

async function pressGameKey(page, key) {
  await page.keyboard.down(key);
  await page.waitForTimeout(100);
  await page.keyboard.up(key);
}

async function tapWithTouch(page, selector) {
  const button = page.locator(selector);
  await button.scrollIntoViewIfNeeded();
  const box = await button.boundingBox();
  if (!box) throw new Error(`Touch target is not visible: ${selector}`);
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Emulation.setTouchEmulationEnabled", { enabled: true });
  await cdp.send("Input.dispatchTouchEvent", {
    type: "touchStart",
    touchPoints: [{ x: box.x + box.width / 2, y: box.y + box.height / 2, id: 1 }]
  });
  await page.waitForTimeout(70);
  await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  await cdp.detach();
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
  await expect.poll(() => page.evaluate(() => {
    const scene = window.aetherboundScene;
    const npc = scene.interactables.find(item => item.id === "test_npc");
    return npc?.completed === true && npc.marker.fillColor === 0x8dd9d0 &&
      scene.lastObjectiveToast?.text === "OBJEKTIF SELESAI";
  })).toBe(true);

  await pressGameKey(page, "e");
  await expect.poll(() => page.evaluate(() => window.aetherboundScene.dialogPage)).toBe(1);
  await pressGameKey(page, "e");
  await expect.poll(() => page.evaluate(() => window.aetherboundScene.dialog)).toBe(null);
});

test("exploration quest progress survives a page reload", async ({ page }) => {
  await page.evaluate(() => {
    localStorage.removeItem("aetherbound.exploration-quest.v1");
    window.aetherboundScene.player.setPosition(445, 205);
  });
  await page.waitForTimeout(80);
  await pressGameKey(page, "e");
  await expect.poll(() => page.evaluate(() =>
    window.aetherboundScene.questCompleted.has("npc")
  )).toBe(true);
  await expect.poll(() => page.evaluate(() =>
    JSON.parse(localStorage.getItem("aetherbound.exploration-quest.v1")).completed.includes("npc")
  )).toBe(true);

  await page.reload();
  await page.waitForFunction(() => Boolean(window.aetherboundScene?.player));
  await expect.poll(() => page.evaluate(() =>
    window.aetherboundScene.questCompleted.has("npc")
  )).toBe(true);
  await expect(page.locator("#quest-panel")).toContainText("1/3");
  await expect(page.locator("#quest-panel")).toContainText("Temui NPC Uji");
  const restoredVisual = await page.evaluate(() => {
    const npc = window.aetherboundScene.interactables.find(item => item.id === "test_npc");
    return { completed: npc.completed, markerColor: npc.marker.fillColor, scale: npc.marker.scaleX };
  });
  expect(restoredVisual).toEqual({ completed: true, markerColor: 0x8dd9d0, scale: 1.25 });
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

test("audio activation failure is clearly reported without interrupting gameplay", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "AudioContext", { configurable: true, value: undefined });
    Object.defineProperty(window, "webkitAudioContext", { configurable: true, value: undefined });
  });
  await page.reload();
  await page.waitForFunction(() => Boolean(window.aetherboundScene?.player));

  const toggle = page.locator("#audio-toggle");
  await toggle.click();
  await expect(toggle).toContainText("AUDIO: TIDAK TERSEDIA");
  await expect(toggle).toHaveAttribute("aria-pressed", "false");
  await expect(page.locator("#audio-status"))
    .toContainText("tidak mendukung audio");

  const before = await getPlayerPosition(page);
  await pressGameKey(page, "ArrowLeft");
  const after = await getPlayerPosition(page);
  expect(after.x).toBeLessThan(before.x);
});

test("exploration interactions dispatch distinct cues and quest completion feedback", async ({ page }) => {
  await page.evaluate(() => {
    window.__explorationSounds = [];
    window.aetherboundScene.audio = {
      playTone(options) {
        window.__explorationSounds.push(options);
        return true;
      }
    };
    window.aetherboundScene.player.setPosition(445, 205);
  });
  await expect.poll(() => page.evaluate(() => window.aetherboundScene.nearbyTarget?.id))
    .toBe("test_npc");
  await page.locator("#interact").click();
  await expect.poll(() => page.evaluate(() => {
    const frequencies = window.__explorationSounds.map(sound => sound.frequency);
    return frequencies.includes(660) && frequencies.includes(960);
  })).toBe(true);

  await page.evaluate(() => {
    const scene = window.aetherboundScene;
    scene.closeDialog();
    scene.nearbyTarget = scene.interactables.find(item => item.id === "test_terminal");
    scene.handleAction();
  });
  await expect.poll(() => page.evaluate(() =>
    window.__explorationSounds.some(sound => sound.frequency === 520)
  )).toBe(true);

  await page.evaluate(() => {
    const scene = window.aetherboundScene;
    scene.closeDialog();
    scene.nearbyTarget = scene.interactables.find(item => item.id === "signal_beacon");
    scene.handleAction();
  });
  await expect.poll(() => page.evaluate(() =>
    window.__explorationSounds.some(sound => sound.frequency === 780) &&
    window.__explorationSounds.some(sound => sound.frequency === 390)
  )).toBe(true);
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
    scene.setPartyCommand("test-ally-01", "DEFEND");
    scene.setPartyCommand("test-ally-02", "DEFEND");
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
  const after = await page.evaluate(() => window.aetherboundBattleScene.state.player.x);
  expect(after).toBeGreaterThan(before + 10);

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



test("mobile battle attack, skill, and dodge controls respond to touchscreen taps", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.locator("#battle-launch").click();
  await waitForBattleScene(page);

  await page.evaluate(() => {
    const scene = window.aetherboundBattleScene;
    scene.setPartyCommand("test-ally-01", "DEFEND");
    scene.setPartyCommand("test-ally-02", "DEFEND");
    const targetId = scene.state.selectedTargetId;
    scene.state.player = {
      ...scene.state.player, x: 360, y: 390, facing: 1,
      hp: 100, energy: 100, attackCooldown: 0, skillCooldownMs: 0
    };
    scene.state.enemies = scene.state.enemies.map(enemy => ({
      ...enemy, x: 420, y: 390, facing: -1, hp: 100,
      attackCooldown: 10000, telegraphMs: 0
    }));
    scene.state.enemy = scene.state.enemies.find(enemy => enemy.id === targetId);
    scene.syncHud();
  });

  await tapWithTouch(page, "#battle-attack");
  await expect.poll(() => page.evaluate(
    () => window.aetherboundBattleScene.state.enemy.hp
  )).toBe(76);

  await page.evaluate(() => {
    const scene = window.aetherboundBattleScene;
    scene.state.player = { ...scene.state.player, energy: 100, skillCooldownMs: 0 };
    scene.state.enemies = scene.state.enemies.map(enemy => ({ ...enemy, hp: 100 }));
    scene.state.enemy = scene.state.enemies.find(enemy => enemy.id === scene.state.selectedTargetId);
    scene.syncHud();
  });
  await tapWithTouch(page, "#battle-skill");
  await expect.poll(() => page.evaluate(
    () => window.aetherboundBattleScene.state.enemy.hp
  )).toBe(62);
  await expect(page.locator("#battle-energy-label")).toHaveText("65 / 100");

  const dodgeButton = page.locator("#battle-dodge");
  const dodgeBox = await dodgeButton.boundingBox();
  if (!dodgeBox) throw new Error("Dodge touch target is not visible");
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Emulation.setTouchEmulationEnabled", { enabled: true });
  const hpBeforeDodge = await page.evaluate(() => {
    const scene = window.aetherboundBattleScene;
    scene.state.player = { ...scene.state.player, hp: 100, dodgeMs: 0 };
    scene.state.enemies = scene.state.enemies.map((enemy, index) => index === 0
      ? { ...enemy, x: scene.state.player.x + 40, y: scene.state.player.y,
          attackCooldown: 0, telegraphMs: 0 }
      : { ...enemy, hp: 0, telegraphMs: 0 });
    scene.state.enemy = scene.state.enemies.find(enemy => enemy.id === scene.state.selectedTargetId);
    scene.state = scene.logic.stepBattle(scene.state, {}, 16);
    return scene.state.player.hp;
  });
  await cdp.send("Input.dispatchTouchEvent", {
    type: "touchStart",
    touchPoints: [{ x: dodgeBox.x + dodgeBox.width / 2, y: dodgeBox.y + dodgeBox.height / 2, id: 1 }]
  });
  await page.waitForTimeout(35);
  await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  await cdp.detach();
  await expect.poll(() => page.evaluate(
    () => window.aetherboundBattleScene.state.player.dodgeMs
  )).toBeGreaterThan(0);
  await expect.poll(() => page.evaluate(
    () => window.aetherboundBattleScene.playerVisual.root.alpha
  )).toBeLessThan(1);
  await page.locator("#battle-exit").click();
});

test("side-view battle supports vertical lane movement and lane-aware attacks", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.locator("#battle-launch").click();
  await waitForBattleScene(page);
  const canvas = page.locator("#game canvas");
  await canvas.focus();
  await expect(canvas).toBeFocused();
  const before = await page.evaluate(() => window.aetherboundBattleScene.state.player.y);
  await page.keyboard.down("ArrowUp");
  await page.waitForTimeout(500);
  const during = await page.evaluate(() => window.aetherboundBattleScene.state.player.y);
  await page.keyboard.up("ArrowUp");
  expect(during).toBeLessThan(before - 10);
  const after = await page.evaluate(() => window.aetherboundBattleScene.state.player.y);
  expect(after).toBeLessThan(before - 10);

  await page.evaluate(() => {
    const scene = window.aetherboundBattleScene;
    scene.setPartyCommand("test-ally-01", "DEFEND");
    scene.setPartyCommand("test-ally-02", "DEFEND");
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


test("battle runtime controls a three-member party and tactical orders", async ({ page }) => {
  await page.locator("#battle-launch").click();
  await waitForBattleScene(page);
  const initial = await page.evaluate(() => ({
    active: window.aetherboundBattleScene.partyState.active,
    allies: window.aetherboundBattleScene.state.allies.map(ally => ally.id),
    slots: [...document.querySelectorAll("[data-party-member]")].length
  }));
  expect(initial.active).toHaveLength(3);
  expect(initial.allies).toEqual(["test-ally-01", "test-ally-02"]);
  expect(initial.slots).toBe(3);
  await page.setViewportSize({ width: 390, height: 844 });
  const mobileParty = await page.evaluate(() => ({
    overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth,
    commandHeight: document.querySelector('[data-party-command="test-ally-01"]').getBoundingClientRect().height,
    allyVisuals: window.aetherboundBattleScene.allyVisuals.length
  }));
  expect(mobileParty.overflow).toBe(false);
  expect(mobileParty.commandHeight).toBeGreaterThanOrEqual(40);
  expect(mobileParty.allyVisuals).toBe(2);

  await page.locator('[data-party-command="test-ally-01"]').selectOption("ATTACK");
  await page.locator('[data-party-command="test-ally-02"]').selectOption("DEFEND");
  await page.locator('[data-party-command="kaelen"]').selectOption("AUTO");
  await expect.poll(() => page.evaluate(() => {
    const commands = window.aetherboundBattleScene.state.partyCommands;
    return commands["test-ally-01"]?.type === "ATTACK" &&
      commands["test-ally-02"]?.type === "DEFEND";
  })).toBe(true);

  const result = await page.evaluate(() => {
    const scene = window.aetherboundBattleScene;
    const playerX = scene.state.player.x;
    const playerY = scene.state.player.y;
    scene.state = {
      ...scene.state,
      enemy: { ...scene.state.enemy, x: playerX + 90, y: playerY,
        facing: -1, attackCooldown: 10000, telegraphMs: 0 },
      allies: scene.state.allies.map((ally, index) => index === 0
        ? { ...ally, x: playerX + 30, y: playerY, facing: 1, attackCooldown: 0 }
        : ally)
    };
    scene.state = scene.logic.stepBattle(scene.state, {}, 100);
    const enemyAfterAllyAttack = scene.state.enemy.hp;

    scene.state = {
      ...scene.state,
      enemy: { ...scene.state.enemy, x: playerX + 40, y: playerY,
        facing: -1, attackCooldown: 0, telegraphMs: 50 }
    };
    scene.state = scene.logic.stepBattle(scene.state, {}, 100);
    scene.syncHud();
    return {
      enemyAfterAllyAttack,
      playerHp: scene.state.player.hp,
      defenderHp: scene.state.allies.find(ally => ally.id === "test-ally-02").hp,
      defenderLabel: document.querySelector('[data-party-member="test-ally-02"] [data-party-hp-label]').textContent
    };
  });
  expect(result.enemyAfterAllyAttack).toBeLessThan(100);
  expect(result.playerHp).toBe(97);
  expect(result.defenderHp).toBe(94);
  expect(result.defenderLabel).toBe("94 / 100");
  await page.locator("#battle-exit").click();
  await page.locator("#battle-launch").click();
  await waitForBattleScene(page);
  await expect(page.locator('[data-party-command="test-ally-01"]')).toHaveValue("AUTO");
  await expect(page.locator('[data-party-command="test-ally-02"]')).toHaveValue("AUTO");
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


test("battle attacks and guard produce visible combat poses", async ({ page }) => {
  await page.locator("#battle-launch").click();
  await waitForBattleScene(page);
  await page.evaluate(() => {
    const scene = window.aetherboundBattleScene;
    scene.state = { ...scene.state,
      enemy: { ...scene.state.enemy, x: scene.state.player.x + 55, y: scene.state.player.y,
        facing: -1, attackCooldown: 10000 },
      player: { ...scene.state.player, facing: 1, attackCooldown: 0 }
    };
  });
  await page.locator("#battle-attack").click();
  await expect.poll(() => page.evaluate(() => {
    const visual = window.aetherboundBattleScene.playerVisual;
    return visual.slash.visible && visual.arm.angle < -20;
  })).toBe(true);

  await page.evaluate(() => window.aetherboundBattleScene.setGuard(true));
  await expect.poll(() => page.evaluate(() => {
    const visual = window.aetherboundBattleScene.playerVisual;
    return visual.shield.visible && visual.arm.angle > 20;
  })).toBe(true);
  await page.evaluate(() => window.aetherboundBattleScene.setGuard(false));
  await page.locator("#battle-dodge").click();
  await expect.poll(() => page.evaluate(() => {
    const scene = window.aetherboundBattleScene;
    return scene.playerVisual.root.alpha < 1 && Math.abs(scene.playerVisual.root.rotation) > 0.001;
  })).toBe(true);
  await page.locator("#battle-exit").click();
});


test("battle actions dispatch distinct sound effects through shared audio manager", async ({ page }) => {
  await page.evaluate(() => {
    window.__battleSounds = [];
    window.AetherboundAudioManager = {
      playTone(options) { window.__battleSounds.push(options); return true; }
    };
  });
  await page.locator("#battle-launch").click();
  await waitForBattleScene(page);
  await page.evaluate(() => {
    const scene = window.aetherboundBattleScene;
    scene.state = { ...scene.state,
      enemy: { ...scene.state.enemy, x: scene.state.player.x + 55, y: scene.state.player.y,
        facing: -1, attackCooldown: 10000 },
      player: { ...scene.state.player, facing: 1, attackCooldown: 0 }
    };
  });
  await page.locator("#battle-attack").click();
  await expect.poll(() => page.evaluate(() => window.__battleSounds.length)).toBeGreaterThanOrEqual(2);
  await page.evaluate(() => window.aetherboundBattleScene.performDodge());
  await expect.poll(() => page.evaluate(() =>
    window.__battleSounds.some(sound => sound.frequency === 680)
  )).toBe(true);
  await page.evaluate(() => {
    const scene = window.aetherboundBattleScene;
    const baselineEnemies = scene.state.enemies.map(enemy => ({
      ...enemy, telegraphMs: 0
    }));
    const previous = { ...scene.state, enemies: baselineEnemies,
      enemy: baselineEnemies.find(enemy => enemy.id === scene.state.selectedTargetId) || baselineEnemies[0],
      result: null
    };
    const warningEnemies = baselineEnemies.map((enemy, index) => index === 0
      ? { ...enemy, telegraphMs: 300 } : enemy);
    const warning = { ...previous, enemies: warningEnemies,
      enemy: warningEnemies.find(enemy => enemy.id === previous.selectedTargetId) || warningEnemies[0]
    };
    scene.playCombatFeedback(previous, warning, {});
    scene.playCombatFeedback(previous, { ...warning, result: "victory" }, {});
  });
  await expect.poll(() => page.evaluate(() =>
    window.__battleSounds.some(sound => sound.frequency === 540)
  )).toBe(true);
  await expect.poll(() => page.evaluate(() =>
    window.__battleSounds.some(sound => sound.frequency === 880)
  )).toBe(true);
  await page.locator("#battle-exit").click();
});


test("battle can switch targets and victory requires every enemy to be defeated", async ({ page }) => {
  await page.locator("#battle-launch").click();
  await waitForBattleScene(page);
  await page.locator("#battle-target").selectOption("enemy-dummy-02");
  await expect.poll(() => page.evaluate(() => window.aetherboundBattleScene.state.selectedTargetId))
    .toBe("enemy-dummy-02");

  await page.evaluate(() => {
    const scene = window.aetherboundBattleScene;
    scene.setPartyCommand("test-ally-01", "DEFEND");
    scene.setPartyCommand("test-ally-02", "DEFEND");
    const target = scene.state.enemies.find(enemy => enemy.id === "enemy-dummy-02");
    scene.state.player = { ...scene.state.player, x: target.x - 55, y: target.y, facing: 1, attackCooldown: 0 };
    scene.state.enemies = scene.state.enemies.map(enemy => enemy.id === target.id
      ? { ...enemy, facing: -1, attackCooldown: 10000 } : enemy);
    scene.state.enemy = scene.state.enemies.find(enemy => enemy.id === target.id);
    scene.performAttack();
  });
  await expect.poll(() => page.evaluate(() => window.aetherboundBattleScene.state.enemy.hp))
    .toBe(76);
  await expect(page.locator("#battle-enemy-heading")).toHaveText("DUMMY LAWAN 02");
  await expect(page.locator("#battle-enemy-hp-label")).toHaveText("76 / 100");

  const firstCheck = await page.evaluate(() => {
    const scene = window.aetherboundBattleScene;
    scene.state.enemies = scene.state.enemies.map(enemy => enemy.id === "enemy-dummy-02"
      ? { ...enemy, hp: 0 } : enemy);
    scene.state.enemy = scene.state.enemies.find(enemy => enemy.id === "enemy-dummy-02");
    scene.state = scene.logic.stepBattle(scene.state, {}, 16);
    return { result: scene.state.result, remainingHp: scene.state.enemies[0].hp };
  });
  expect(firstCheck.result).toBe(null);
  expect(firstCheck.remainingHp).toBe(100);

  await page.evaluate(() => {
    const scene = window.aetherboundBattleScene;
    scene.state.enemies = scene.state.enemies.map(enemy => ({ ...enemy, hp: 0 }));
    scene.state.enemy = scene.state.enemies.find(enemy => enemy.id === scene.state.selectedTargetId);
    scene.state = scene.logic.stepBattle(scene.state, {}, 16);
  });
  await expect.poll(() => page.evaluate(() => window.aetherboundBattleScene.state.result))
    .toBe("victory");
  await page.locator("#battle-exit").click();
});


test("both enemies telegraph and attack independently during browser battle", async ({ page }) => {
  await page.locator("#battle-launch").click();
  await waitForBattleScene(page);
  const result = await page.evaluate(() => {
    const scene = window.aetherboundBattleScene;
    scene.setPartyCommand("test-ally-01", "DEFEND");
    scene.setPartyCommand("test-ally-02", "DEFEND");
    scene.state.player = { ...scene.state.player, x: 500, y: 390 };
    scene.state.allies = scene.state.allies.map(ally => ({ ...ally, hp: 0 }));
    scene.state.enemies = scene.state.enemies.map((enemy, index) => ({
      ...enemy, x: index === 0 ? 545 : 540, y: 390,
      facing: -1, attackCooldown: 0, telegraphMs: 0
    }));
    scene.state.enemy = scene.state.enemies[0];
    scene.scene.pause();
    let state = scene.logic.stepBattle(scene.state, {}, 16);
    const telegraphStates = state.enemies.map(enemy => enemy.telegraphMs > 0);
    scene.state = state;
    scene.update(0, 0);
    const telegraphLabels = scene.telegraphLabels.map(entry => entry.label.text);
    state.enemies = state.enemies.map(enemy => ({ ...enemy, telegraphMs: 0, attackCooldown: 0 }));
    state.enemy = state.enemies.find(enemy => enemy.id === state.selectedTargetId);
    for (let i = 0; i < 8; i++) state = scene.logic.stepBattle(state, {}, 100);
    scene.state = state;
    return {
      cooldowns: state.enemies.map(enemy => enemy.attackCooldown),
      telegraphs: telegraphStates,
      telegraphLabels,
      hp: state.player.hp,
      enemies: state.enemies.length
    };
  });
  expect(result.enemies).toBe(2);
  expect(result.telegraphs).toEqual([true, true]);
  expect(result.telegraphLabels).toEqual(["!", "HEAVY"]);
  expect(result.cooldowns.every(value => value > 0)).toBe(true);
  expect(result.hp).toBe(79);
  await page.evaluate(() => window.aetherboundBattleScene?.scene.resume());
  await page.locator("#battle-exit").click();
});


test("Arc Pulse skill consumes energy, damages selected target, and enters cooldown", async ({ page }) => {
  await page.locator("#battle-launch").click();
  await waitForBattleScene(page);
  await page.evaluate(() => {
    const scene = window.aetherboundBattleScene;
    scene.setPartyCommand("test-ally-01", "DEFEND");
    scene.setPartyCommand("test-ally-02", "DEFEND");
    const target = scene.state.enemies.find(enemy => enemy.id === scene.state.selectedTargetId);
    scene.state.player = { ...scene.state.player, x: target.x - 120, y: target.y,
      facing: 1, energy: 100, skillCooldownMs: 0 };
    scene.state.enemies = scene.state.enemies.map(enemy => enemy.id === target.id
      ? { ...enemy, facing: -1, attackCooldown: 10000 } : { ...enemy, attackCooldown: 10000 });
    scene.state.enemy = scene.state.enemies.find(enemy => enemy.id === target.id);
    scene.syncHud();
    scene.scene.pause(); // Freeze regeneration so the cast cost can be asserted exactly.
  });

  await expect(page.locator("#battle-energy-label")).toHaveText("100 / 100");
  await page.locator("#battle-skill").click();
  await expect.poll(() => page.evaluate(() => window.aetherboundBattleScene.state.enemy.hp))
    .toBe(62);
  await expect(page.locator("#battle-energy-label")).toHaveText("65 / 100");
  await expect(page.locator("#battle-skill")).toBeDisabled();
  await expect(page.locator("#battle-skill")).toContainText("ARC PULSE");
  await expect.poll(() => page.evaluate(() =>
    Boolean(window.aetherboundBattleScene.skillEffect)
  )).toBe(true);

  const cooldown = await page.evaluate(() => window.aetherboundBattleScene.state.player.skillCooldownMs);
  expect(cooldown).toBeGreaterThan(0);
  await page.locator("#battle-exit").click();
});

test("incoming attack markers identify and count the party members under telegraph", async ({ page }) => {
  await page.locator("#battle-launch").click();
  await waitForBattleScene(page);
  const result = await page.evaluate(() => {
    const scene = window.aetherboundBattleScene;
    const allies = scene.state.allies.map(ally => ({
      ...ally, x: 320, y: 390, hp: 100, attackCooldown: 10000
    }));
    const enemies = scene.state.enemies.map(enemy => ({
      ...enemy, hp: 100, telegraphMs: 240,
      // Locked target takes precedence even while live aggro points elsewhere.
      targetId: "player-dummy", telegraphTargetId: "test-ally-01"
    }));
    scene.state = {
      ...scene.state,
      player: { ...scene.state.player, x: 600, y: 390, hp: 100 },
      allies, enemies, enemy: enemies[0]
    };
    scene.scene.pause();
    scene.syncIncomingMarkers();
    const allyMarker = scene.incomingLabels.find(entry => entry.id === "test-ally-01").label;
    const playerMarker = scene.incomingLabels.find(entry => entry.id === "player-dummy").label;
    const first = {
      allyVisible: allyMarker.visible,
      allyText: allyMarker.text,
      playerVisible: playerMarker.visible
    };

    // One wind-up retargets; its locked target changes while live aggro stays unchanged.
    scene.state.enemies = scene.state.enemies.map((enemy, index) => index === 0
      ? { ...enemy, telegraphTargetId: "player-dummy" } : enemy);
    scene.syncIncomingMarkers();
    return {
      first,
      allyAfterRetarget: allyMarker.text,
      allyVisibleAfterRetarget: allyMarker.visible,
      playerTextAfterRetarget: playerMarker.text,
      playerVisibleAfterRetarget: playerMarker.visible
    };
  });
  expect(result.first).toEqual({
    allyVisible: true, allyText: "INCOMING ×2", playerVisible: false
  });
  expect(result.allyAfterRetarget).toBe("INCOMING");
  expect(result.allyVisibleAfterRetarget).toBe(true);
  expect(result.playerTextAfterRetarget).toBe("INCOMING");
  expect(result.playerVisibleAfterRetarget).toBe(true);
  await page.locator("#battle-exit").click();
});


test("enemy aggro visibly marks and attacks a nearby companion", async ({ page }) => {
  await page.locator("#battle-launch").click();
  await waitForBattleScene(page);
  const outcome = await page.evaluate(() => {
    const scene = window.aetherboundBattleScene;
    const allies = scene.state.allies.map(ally => ({
      ...ally, x: 320, y: 390, hp: 100, attackCooldown: 10000
    }));
    const enemies = scene.state.enemies.map((enemy, index) => index === 0
      ? { ...enemy, x: 300, y: 390, facing: 1, hp: 100,
          attackCooldown: 0, telegraphMs: 100, targetId: null }
      : { ...enemy, hp: 0, telegraphMs: 0, targetId: null });
    scene.state = {
      ...scene.state,
      player: { ...scene.state.player, x: 600, y: 390, hp: 100 },
      allies, enemies, enemy: enemies[0]
    };
    // Freeze the real-time loop and advance one deterministic combat step.
    // A 100 ms remaining telegraph resolves immediately, independent of
    // browser frame pacing or background-tab throttling.
    scene.scene.pause();
    scene.state = scene.logic.stepBattle(scene.state, {}, 100);
    scene.update(0, 16); // Refresh Phaser target marker from the resolved state.
    return {
      playerHp: scene.state.player.hp,
      allyHp: scene.state.allies[0].hp,
      targetId: scene.state.enemies[0].targetId,
      markerVisible: scene.aggroLabels.find(entry => entry.id === scene.state.allies[0].id)
        ?.label.visible
    };
  });
  expect(outcome.playerHp).toBe(100);
  expect(outcome.allyHp).toBeLessThan(100);
  expect(outcome.targetId).toBe("test-ally-01");
  expect(outcome.markerVisible).toBe(true);
});


test("defeating the selected enemy advances the HUD target and companion attacks the next living enemy", async ({ page }) => {
  await page.locator("#battle-launch").click();
  await waitForBattleScene(page);
  const result = await page.evaluate(() => {
    const scene = window.aetherboundBattleScene;
    scene.setPartyCommand("test-ally-01", "AUTO");
    scene.setPartyCommand("test-ally-02", "DEFEND");
    const state = scene.state;
    state.player = { ...state.player, x: 300, y: 390, facing: 1, attackCooldown: 0 };
    state.allies = state.allies.map(ally => ally.id === "test-ally-01"
      ? { ...ally, x: 460, y: 390, facing: 1, attackCooldown: 0, hp: 100 }
      : { ...ally, hp: 0 });
    state.enemies = state.enemies.map((enemy, index) => index === 0
      ? { ...enemy, x: 360, y: 390, hp: 1, attackCooldown: 10000, telegraphMs: 0 }
      : { ...enemy, x: 520, y: 390, hp: 100, attackCooldown: 10000, telegraphMs: 0 });
    state.enemy = state.enemies[0];
    scene.scene.pause();
    scene.state = scene.logic.stepBattle(state, { attack: true }, 0);
    scene.syncHud();
    return {
      selectedTargetId: scene.state.selectedTargetId,
      enemyAliasId: scene.state.enemy.id,
      nextEnemyHp: scene.state.enemies[1].hp,
      targetSelectValue: scene.targetSelect?.value
    };
  });
  expect(result).toEqual({
    selectedTargetId: "enemy-dummy-02",
    enemyAliasId: "enemy-dummy-02",
    nextEnemyHp: 88,
    targetSelectValue: "enemy-dummy-02"
  });
  await page.locator("#battle-exit").click();
});

test("multiple enemies independently attack different party members in one browser combat step", async ({ page }) => {
  await page.locator("#battle-launch").click();
  await waitForBattleScene(page);
  const result = await page.evaluate(() => {
    const scene = window.aetherboundBattleScene;
    scene.setPartyCommand("test-ally-01", "DEFEND");
    const state = scene.state;
    state.player = { ...state.player, x: 300, y: 390, hp: 100 };
    state.allies = state.allies.map(ally => ({
      ...ally, x: 700, y: 390, hp: 100, attackCooldown: 10000
    }));
    state.enemies = state.enemies.map((enemy, index) => ({
      ...enemy,
      x: index === 0 ? 310 : 690,
      y: 390,
      facing: index === 0 ? -1 : 1,
      attackCooldown: 0,
      telegraphMs: 50
    }));
    state.enemy = state.enemies[0];
    scene.state = scene.logic.stepBattle(state, {}, 100);
    return {
      playerHp: scene.state.player.hp,
      allyHp: scene.state.allies[0].hp,
      targets: scene.state.enemies.map(enemy => enemy.targetId)
    };
  });
  expect(result.targets).toEqual(["player-dummy", "test-ally-01"]);
  expect(result.playerHp).toBe(91);
  expect(result.allyHp).toBe(88);
  await page.locator("#battle-exit").click();
});

test("manifest network failure does not block exploration startup or movement", async ({ page }) => {
  const pageErrors = [];
  page.on("pageerror", error => pageErrors.push(error.message));
  await page.route("**/assets/**/manifest.json", route => route.abort("failed"));
  await page.reload();
  await page.waitForFunction(() => Boolean(window.aetherboundScene?.player));
  await expect.poll(() => page.evaluate(async () => {
    const state = await window.AetherboundAssetRuntimeReady;
    return state.ready;
  })).toBe(false);
  const before = await getPlayerPosition(page);
  await pressGameKey(page, "ArrowLeft");
  const after = await getPlayerPosition(page);
  expect(after.x).toBeLessThan(before.x);
  expect(pageErrors).toEqual([]);
});


test("manifest-backed Phaser adapter loads a real synthetic spritesheet and plays its animation", async ({ page }) => {
  await page.evaluate(() => {
    const scene = window.aetherboundScene;
    const canvas = document.createElement("canvas");
    canvas.width = 4;
    canvas.height = 2;
    const context = canvas.getContext("2d");
    context.fillStyle = "#e04b4b";
    context.fillRect(0, 0, 2, 2);
    context.fillStyle = "#4b7de0";
    context.fillRect(2, 0, 2, 2);
    const dataUrl = canvas.toDataURL("image/png");
    const assetId = "test.synthetic.actor";
    const registry = {
      get: id => id === assetId ? {
        asset_id: assetId,
        kind: "spritesheet",
        status: "integrated",
        frame: { width: 2, height: 2, count: 2 },
        animations: { walk: { frames: [0, 1], frameRate: 4, repeat: -1 } }
      } : null,
      resolve: id => id === assetId ? dataUrl : null
    };
    const adapters = window.AetherboundPhaserAssetAdapters.createPhaserAssetAdapters({ registry });
    window.__phaserAdapterProbeQueued = adapters.queueSpritesheet(scene, assetId);
    scene.load.once("complete", () => {
      const animationsCreated = adapters.createAnimations(scene, assetId);
      const sprite = scene.add.sprite(32, 32, assetId);
      const playAccepted = adapters.play(sprite, assetId, "walk");
      window.__phaserAdapterProbeSprite = sprite;
      window.__phaserAdapterProbe = {
        queued: window.__phaserAdapterProbeQueued,
        textureExists: scene.textures.exists(assetId),
        animationsCreated,
        animationExists: scene.anims.exists(assetId + ".walk"),
        playAccepted,
        currentAnimation: sprite.anims.currentAnim?.key || null
      };
    });
    scene.load.start();
  });

  await expect.poll(() => page.evaluate(() => window.__phaserAdapterProbe || null))
    .toMatchObject({
      queued: true,
      textureExists: true,
      animationsCreated: ["test.synthetic.actor.walk"],
      animationExists: true,
      playAccepted: true,
      currentAnimation: "test.synthetic.actor.walk"
    });

  await page.evaluate(() => {
    window.__phaserAdapterProbeSprite?.destroy();
    delete window.__phaserAdapterProbe;
    delete window.__phaserAdapterProbeSprite;
    delete window.__phaserAdapterProbeQueued;
  });
});


test("Vector Lance spends its own energy cost, damages the selected enemy, and tracks independent cooldown", async ({ page }) => {
  await page.locator("#battle-launch").click();
  await waitForBattleScene(page);
  await page.evaluate(() => {
    const scene = window.aetherboundBattleScene;
    scene.setPartyCommand("test-ally-01", "DEFEND");
    scene.setPartyCommand("test-ally-02", "DEFEND");
    const target = scene.state.enemies.find(enemy => enemy.id === scene.state.selectedTargetId);
    scene.state.player = { ...scene.state.player, x: target.x - 180, y: target.y,
      facing: 1, energy: 100, skillCooldownMs: 0 };
    scene.state.enemies = scene.state.enemies.map(enemy => ({ ...enemy, attackCooldown: 10000 }));
    scene.state.enemy = scene.state.enemies.find(enemy => enemy.id === target.id);
    const addLine = scene.add.line.bind(scene.add);
    scene.__vectorLanceBeamCount = 0;
    scene.add.line = (...args) => {
      scene.__vectorLanceBeamCount += 1;
      return addLine(...args);
    };
    scene.syncHud();
    scene.scene.pause();
  });
  await expect(page.locator("#battle-vector-lance")).toBeEnabled();
  await page.locator("#battle-vector-lance").click();
  await expect.poll(() => page.evaluate(() =>
    window.aetherboundBattleScene.__vectorLanceBeamCount
  )).toBe(2);
  await expect.poll(() => page.evaluate(() => window.aetherboundBattleScene.state.enemy.hp)).toBe(78);
  await expect(page.locator("#battle-energy-label")).toHaveText("80 / 100");
  await expect(page.locator("#battle-vector-lance")).toBeDisabled();
  await expect(page.locator("#battle-vector-lance")).toContainText("VECTOR LANCE");
  const cooldowns = await page.evaluate(() => window.aetherboundBattleScene.state.player.abilityCooldowns);
  expect(cooldowns["vector-lance"]).toBe(1800);
  expect(cooldowns["arc-pulse"]).toBe(0);
  await page.locator("#battle-exit").click();
});


test("Vector Lance displays a floating damage number over the struck enemy", async ({ page }) => {
  await page.locator("#battle-launch").click();
  await waitForBattleScene(page);
  await page.evaluate(() => {
    const scene = window.aetherboundBattleScene;
    scene.setPartyCommand("test-ally-01", "DEFEND");
    scene.setPartyCommand("test-ally-02", "DEFEND");
    const target = scene.state.enemies.find(enemy => enemy.id === scene.state.selectedTargetId);
    scene.state.player = { ...scene.state.player, x: target.x - 180, y: target.y,
      facing: 1, energy: 100 };
    scene.state.enemies = scene.state.enemies.map(enemy => ({ ...enemy, attackCooldown: 10000 }));
    scene.state.enemy = scene.state.enemies.find(enemy => enemy.id === target.id);
    const addText = scene.add.text.bind(scene.add);
    scene.__damageLabels = [];
    scene.add.text = (x, y, value, style) => {
      if (String(value).startsWith("-")) scene.__damageLabels.push(String(value));
      return addText(x, y, value, style);
    };
    scene.syncHud();
    scene.scene.pause();
  });
  await page.locator("#battle-vector-lance").click();
  await expect.poll(() => page.evaluate(() =>
    window.aetherboundBattleScene.__damageLabels
  )).toContain("-22");
  await page.locator("#battle-exit").click();
});


test("Aether Break delivers a high-cost close-range strike with a distinct impact effect", async ({ page }) => {
  await page.locator("#battle-launch").click();
  await waitForBattleScene(page);
  await page.evaluate(() => {
    const scene = window.aetherboundBattleScene;
    scene.setPartyCommand("test-ally-01", "DEFEND");
    scene.setPartyCommand("test-ally-02", "DEFEND");
    const target = scene.state.enemies.find(enemy => enemy.id === scene.state.selectedTargetId);
    scene.state.player = { ...scene.state.player, x: target.x - 80, y: target.y,
      facing: 1, energy: 100 };
    scene.state.enemies = scene.state.enemies.map(enemy => ({ ...enemy, attackCooldown: 10000 }));
    scene.state.enemy = scene.state.enemies.find(enemy => enemy.id === target.id);
    scene.syncHud();
    scene.scene.pause();
  });
  await expect(page.locator("#battle-aether-break")).toBeEnabled();
  await page.locator("#battle-aether-break").click();
  await expect.poll(() => page.evaluate(() => window.aetherboundBattleScene.state.enemy.hp))
    .toBe(46);
  await expect(page.locator("#battle-energy-label")).toHaveText("55 / 100");
  await expect(page.locator("#battle-aether-break")).toBeDisabled();
  await expect(page.locator("#battle-aether-break")).toContainText("AETHER BREAK");
  const result = await page.evaluate(() => ({
    cooldown: window.aetherboundBattleScene.state.player.abilityCooldowns["aether-break"],
    effect: Boolean(window.aetherboundBattleScene.breakEffect)
  }));
  expect(result.cooldown).toBe(5200);
  expect(result.effect).toBe(true);
  await page.locator("#battle-exit").click();
});


test("enemy damage to a companion displays a floating damage number over that ally", async ({ page }) => {
  await page.locator("#battle-launch").click();
  await waitForBattleScene(page);
  const outcome = await page.evaluate(() => {
    const scene = window.aetherboundBattleScene;
    scene.setPartyCommand("test-ally-01", "DEFEND");
    const allies = scene.state.allies.map(ally => ({
      ...ally, x: 320, y: 390, hp: 100, attackCooldown: 10000
    }));
    const enemies = scene.state.enemies.map((enemy, index) => index === 0
      ? { ...enemy, x: 300, y: 390, facing: 1, hp: 100,
          attackCooldown: 0, telegraphMs: 100, targetId: "test-ally-01" }
      : { ...enemy, hp: 0, telegraphMs: 0, targetId: null });
    scene.state = {
      ...scene.state,
      player: { ...scene.state.player, x: 600, y: 390, hp: 100 },
      allies, enemies, enemy: enemies[0]
    };
    const addText = scene.add.text.bind(scene.add);
    scene.__allyDamageLabels = [];
    scene.add.text = (x, y, value, style) => {
      const label = addText(x, y, value, style);
      if (String(value).startsWith("-")) {
        scene.__allyDamageLabels.push({
          text: String(value), color: style.color, x, y
        });
      }
      return label;
    };
    scene.scene.pause();
    const previous = scene.state;
    const current = scene.logic.stepBattle(previous, {}, 100);
    scene.state = current;
    scene.playCombatFeedback(previous, current, {});
    return {
      allyHp: current.allies[0].hp,
      allyX: current.allies[0].x,
      allyY: current.allies[0].y,
      playerHp: current.player.hp,
      events: scene.combatEvents.deriveCombatEvents(previous, current)
    };
  });
  expect(outcome.allyHp).toBeLessThan(100);
  expect(outcome.playerHp).toBe(100);
  expect(outcome.events).toContainEqual({
    type: "ally-hit", targetId: "test-ally-01", damage: 9
  });
  await expect.poll(() => page.evaluate(() =>
    window.aetherboundBattleScene.__allyDamageLabels
  )).toContainEqual({
    text: "-9", color: "#ffd58a", x: outcome.allyX, y: outcome.allyY - 92
  });
  await page.locator("#battle-exit").click();
});


test("three landed melee hits build a visible combo and trigger a finisher", async ({ page }) => {
  await page.locator("#battle-launch").click();
  await waitForBattleScene(page);
  const result = await page.evaluate(() => {
    const scene = window.aetherboundBattleScene;
    scene.setPartyCommand("test-ally-01", "DEFEND");
    scene.setPartyCommand("test-ally-02", "DEFEND");
    const target = scene.state.enemies.find(enemy => enemy.id === scene.state.selectedTargetId);
    scene.state.player = { ...scene.state.player, x: target.x - 60, y: target.y, facing: 1 };
    scene.state.enemies = scene.state.enemies.map(enemy => ({ ...enemy, attackCooldown: 10000 }));
    scene.state.enemy = scene.state.enemies.find(enemy => enemy.id === target.id);
    scene.scene.pause();
    const hits = [];
    for (let index = 0; index < 3; index++) {
      const previous = scene.state;
      const current = scene.logic.stepBattle(previous, { attack: true }, 0);
      scene.state = current;
      scene.playCombatFeedback(previous, current, { attack: true });
      hits.push({ hp: current.enemies.find(enemy => enemy.id === target.id).hp, stage: current.player.combo.stage });
      if (index < 2) {
        for (let tick = 0; tick < 5; tick++) scene.state = scene.logic.stepBattle(scene.state, {}, 100);
      }
    }
    scene.syncHud();
    return { hits, label: scene.comboLabel?.textContent, meter: scene.comboMeter?.value };
  });
  expect(result.hits).toEqual([
    { hp: 76, stage: 1 }, { hp: 44, stage: 2 }, { hp: 0, stage: 3 }
  ]);
  expect(result.label).toBe("FINISHER SIAP");
  expect(result.meter).toBe(0);
  await page.locator("#battle-exit").click();
});

 
test("Aether Break staggers an enemy and interrupts its pending attack", async ({ page }) => {
  await page.locator("#battle-launch").click();
  await waitForBattleScene(page);
  await page.evaluate(() => {
    const scene = window.aetherboundBattleScene;
    scene.setPartyCommand("test-ally-01", "DEFEND");
    scene.setPartyCommand("test-ally-02", "DEFEND");
    const target = scene.state.enemies.find(enemy => enemy.id === scene.state.selectedTargetId);
    scene.state.player = { ...scene.state.player, x: target.x - 80, y: target.y,
      facing: 1, energy: 100 };
    scene.state.enemies = scene.state.enemies.map(enemy => enemy.id === target.id
      ? { ...enemy, hp: 100, attackCooldown: 0, telegraphMs: 180 }
      : { ...enemy, hp: 0, attackCooldown: 10000, telegraphMs: 0 });
    scene.state.enemy = scene.state.enemies.find(enemy => enemy.id === target.id);
    scene.syncHud();
    scene.scene.pause();
  });
  await page.locator("#battle-aether-break").click();
  const result = await page.evaluate(() => ({
    hp: window.aetherboundBattleScene.state.enemy.hp,
    staggerMs: window.aetherboundBattleScene.state.enemy.staggerMs,
    telegraphMs: window.aetherboundBattleScene.state.enemy.telegraphMs
  }));
  expect(result).toEqual({ hp: 46, staggerMs: 900, telegraphMs: 0 });
  await page.locator("#battle-exit").click();
});


test("defensive combat outcomes render distinct browser labels and audio cues", async ({ page }) => {
  await page.locator("#battle-launch").click();
  await waitForBattleScene(page);

  const result = await page.evaluate(() => {
    const scene = window.aetherboundBattleScene;
    scene.scene.pause();

    const labels = [];
    const cues = [];
    const addText = scene.add.text.bind(scene.add);
    scene.add.text = (x, y, value, style) => {
      const label = addText(x, y, value, style);
      if (["DODGE!", "GUARDED!", "GUARD INTERCEPT!"].includes(String(value))) {
        labels.push({ text: String(value), x, y, color: style.color });
      }
      return label;
    };
    scene.audio = {
      playTone(cue) {
        cues.push({ frequency: cue.frequency, bus: cue.bus });
        return true;
      }
    };

    const base = scene.state;
    const playerId = base.player.id;
    const targetAlly = base.allies[0];

    // Resolve a telegraph that was locked to the player while dodge is active.
    const dodgePrevious = {
      ...base,
      player: { ...base.player, hp: 100, dodgeMs: 0, guarding: false },
      enemies: base.enemies.map((enemy, index) => index === 0
        ? { ...enemy, hp: 100, telegraphMs: 180, telegraphTargetId: playerId, attackMs: 0 }
        : { ...enemy, hp: 0, telegraphMs: 0, telegraphTargetId: null })
    };
    const dodgeCurrent = {
      ...dodgePrevious,
      player: { ...dodgePrevious.player, dodgeMs: 300 },
      enemies: dodgePrevious.enemies.map((enemy, index) => index === 0
        ? { ...enemy, telegraphMs: 0, telegraphTargetId: null, attackMs: 240 }
        : enemy)
    };
    scene.state = dodgeCurrent;
    scene.playCombatFeedback(dodgePrevious, dodgeCurrent, {});

    // Resolve a guarded player hit and companion interception in one combat step.
    const guardPrevious = {
      ...base,
      player: { ...base.player, hp: 100, dodgeMs: 0, guarding: false },
      allies: base.allies.map(ally => ({ ...ally, hp: 100 }))
    };
    const guardCurrent = {
      ...guardPrevious,
      player: { ...guardPrevious.player, hp: 97, guarding: true },
      allies: guardPrevious.allies.map(ally => ally.id === targetAlly.id
        ? { ...ally, hp: 94 } : ally)
    };
    scene.state = guardCurrent;
    scene.playCombatFeedback(guardPrevious, guardCurrent, {});

    return {
      labels,
      cues,
      allyPosition: { x: targetAlly.x, y: targetAlly.y }
    };
  });

  expect(result.labels.map(label => label.text)).toEqual([
    "DODGE!", "GUARDED!", "GUARD INTERCEPT!"
  ]);
  expect(result.labels[0].color).toBe("#a8fff0");
  expect(result.labels[1].color).toBe("#ffd58a");
  expect(result.labels[2]).toMatchObject({
    x: result.allyPosition.x,
    y: result.allyPosition.y - 126
  });
  expect(result.cues).toEqual(expect.arrayContaining([
    { frequency: 920, bus: "sfx" },
    { frequency: 330, bus: "sfx" },
    { frequency: 390, bus: "sfx" }
  ]));

  await page.locator("#battle-exit").click();
});
