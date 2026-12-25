const { test, expect } = require("@playwright/test");

test("a DEFEND companion intercepts a real telegraphed hit and renders the matching feedback", async ({ page }) => {
  await page.goto("/");
  await page.locator("#battle-launch").click();
  await page.waitForFunction(() => Boolean(window.aetherboundBattleScene?.state));

  const result = await page.evaluate(() => {
    const scene = window.aetherboundBattleScene;
    scene.scene.pause();
    scene.setPartyCommand("test-ally-01", "DEFEND");

    const playerId = scene.state.player.id;
    const defenderId = "test-ally-01";
    const enemies = scene.state.enemies.map((enemy, index) => index === 0
      ? { ...enemy, x: 455, y: 390, hp: 100, facing: 1, attackCooldown: 0,
          telegraphMs: 50, telegraphTargetId: playerId, targetId: playerId }
      : { ...enemy, hp: 0, telegraphMs: 0, telegraphTargetId: null, targetId: null });
    scene.state = {
      ...scene.state,
      player: { ...scene.state.player, x: 500, y: 390, hp: 100, guarding: false },
      allies: scene.state.allies.map(ally => ally.id === defenderId
        ? { ...ally, x: 640, y: 390, hp: 100, attackCooldown: 10000 }
        : { ...ally, hp: 0 }),
      enemies,
      enemy: enemies[0]
    };

    const labels = [];
    const cues = [];
    const addText = scene.add.text.bind(scene.add);
    scene.add.text = (x, y, value, style) => {
      const label = addText(x, y, value, style);
      if (["GUARDED!", "GUARD INTERCEPT!"].includes(String(value))) {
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

    const previous = scene.state;
    const current = scene.logic.stepBattle(previous, { guard: true }, 100);
    scene.state = current;
    scene.playCombatFeedback(previous, current, { guard: true });
    const events = scene.combatEvents.deriveCombatEvents(previous, current, { guard: true });
    const defender = current.allies.find(ally => ally.id === defenderId);
    return {
      playerHp: current.player.hp,
      defenderHp: defender.hp,
      defenderPosition: { x: defender.x, y: defender.y },
      targetId: current.enemies[0].targetId,
      events,
      labels,
      cues
    };
  });

  expect(result.targetId).toBe("player-dummy");
  expect(result.playerHp).toBe(99);
  expect(result.defenderHp).toBe(94);
  expect(result.events).toContainEqual({
    type: "player-guarded-hit", damage: 1
  });
  expect(result.events).toContainEqual({
    type: "ally-intercepted-hit", targetId: "test-ally-01", damage: 6
  });
  expect(result.labels.map(label => label.text)).toEqual([
    "GUARDED!", "GUARD INTERCEPT!"
  ]);
  expect(result.labels[0].color).toBe("#ffd58a");
  expect(result.labels[1]).toMatchObject({
    x: result.defenderPosition.x,
    y: result.defenderPosition.y - 126,
    color: "#ffd58a"
  });
  expect(result.cues).toEqual(expect.arrayContaining([
    { frequency: 330, bus: "sfx" },
    { frequency: 390, bus: "sfx" }
  ]));
});
