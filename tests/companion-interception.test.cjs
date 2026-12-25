const test = require("node:test");
const assert = require("node:assert/strict");
const battleLogic = require("../public/src/battle-logic.js");
const combatEvents = require("../public/src/combat-events.js");

test("a nearby DEFEND companion intercepts part of a telegraphed hit against a guarding player", () => {
  const playerId = "player-dummy";
  const defenderId = "test-defender";
  const initial = battleLogic.createBattleState({
    active: [defenderId],
    commands: { [defenderId]: { type: "DEFEND" } }
  });
  const previous = {
    ...initial,
    player: { ...initial.player, x: 500, y: 390, hp: 100, guarding: false },
    allies: initial.allies.map(ally => ally.id === defenderId
      ? { ...ally, x: 640, y: 390, hp: 100, attackCooldown: 10000 }
      : { ...ally, hp: 0 }),
    enemies: initial.enemies.map((enemy, index) => index === 0
      ? { ...enemy, x: 455, y: 390, hp: 100, facing: 1, attackCooldown: 0,
          telegraphMs: 50, telegraphTargetId: playerId, targetId: playerId }
      : { ...enemy, hp: 0, telegraphMs: 0, telegraphTargetId: null, targetId: null })
  };
  previous.enemy = previous.enemies[0];

  const current = battleLogic.stepBattle(previous, { guard: true }, 100);
  const events = combatEvents.deriveCombatEvents(previous, current);

  assert.equal(current.enemies[0].targetId, playerId,
    "the telegraph remains locked to the player rather than being redirected to the defender");
  assert.equal(current.player.hp, 99,
    "the guarding player takes only the reduced share of the hit");
  assert.equal(current.allies[0].hp, 94,
    "the nearby DEFEND companion absorbs its configured share");
  assert.ok(events.some(event => event.type === "player-guarded-hit" && event.damage === 1));
  assert.ok(events.some(event => event.type === "ally-intercepted-hit" &&
    event.targetId === defenderId && event.damage === 6));
  assert.ok(events.some(event => event.type === "ally-hit" &&
    event.targetId === defenderId && event.damage === 6));
  assert.equal(previous.player.hp, 100, "combat stepping must not mutate the previous snapshot");
  assert.equal(previous.allies[0].hp, 100, "companion damage must preserve snapshot immutability");
});
