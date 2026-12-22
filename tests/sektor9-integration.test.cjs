const test = require("node:test");
const assert = require("node:assert/strict");
const battleLogic = require("../public/src/battle-logic.js");
const sektor9 = require("../public/src/sektor9-integration.js");

test("Sektor 9 exposes three sequential wave definitions and three telegraph patterns", () => {
  assert.deepEqual(sektor9.waves.map(wave => wave.name), [
    "SCRAP DRONE MK-I", "STRIKER DRONE MK-II", "SENTINEL CORE MK-III"
  ]);
  assert.deepEqual(sektor9.patterns, ["RAM", "LASER", "SLAM"]);
  const state = sektor9.createState(battleLogic.createBattleState());
  assert.equal(state.sektor9, true);
  assert.equal(state.enemies.length, 1);
  assert.equal(state.enemy.hp, 140);
  assert.equal(state.enemy.y, 360);
});

test("Sektor 9 perfect guard negates a late telegraphed hit and grants energy", () => {
  const previous = sektor9.createState(battleLogic.createBattleState());
  previous.player.energy = 40;
  previous.player.guarding = false;
  previous.enemy.telegraphMs = 220;
  previous.enemy.targetId = previous.player.id;
  const next = sektor9.step(previous, { guard: true }, 100, state => ({
    ...state,
    player: { ...state.player, hp: state.player.hp - 3, guarding: true },
    enemy: { ...state.enemy, telegraphMs: 0, attackCooldown: 1050 },
    enemies: [{ ...state.enemy, telegraphMs: 0, attackCooldown: 1050 }]
  }));
  assert.equal(next.player.hp, previous.player.hp);
  assert.equal(next.player.energy, 64);
  assert.equal(next.enemy.staggerMs, 720);
  assert.equal(next.lastDefense, "PERFECT GUARD");
});

test("Sektor 9 perfect dodge grants bonus energy after an active telegraph", () => {
  const previous = sektor9.createState(battleLogic.createBattleState());
  previous.player.energy = 50;
  previous.enemy.telegraphMs = 120;
  previous.enemy.targetId = previous.player.id;
  previous.player.dodgeCooldown = 0;
  const next = sektor9.step(previous, { dodge: true }, 100, state => ({
    ...state,
    player: { ...state.player, dodgeMs: 520, dodgeCooldown: 900 },
    enemy: { ...state.enemy, telegraphMs: 0, attackCooldown: 1050 },
    enemies: [{ ...state.enemy, telegraphMs: 0, attackCooldown: 1050 }]
  }));
  assert.equal(next.player.energy, 52);
  assert.equal(next.perfectDodgeCount, 1);
  assert.equal(next.lastDefense, "PERFECT DODGE");
});

test("Sektor 9 melee hits restore twelve energy without mutating previous state", () => {
  const previous = sektor9.createState(battleLogic.createBattleState());
  previous.player.energy = 30;
  const next = sektor9.step(previous, { attack: true }, 16, state => ({
    ...state,
    player: { ...state.player, attackMs: 190 },
    enemy: { ...state.enemy, hp: state.enemy.hp - 24 },
    enemies: [{ ...state.enemy, hp: state.enemy.hp - 24 }]
  }));
  assert.equal(next.player.energy, 42);
  assert.equal(previous.player.energy, 30);
});

test("Sektor 9 Dodge enforces its energy cost", () => {
  const previous = sektor9.createState(battleLogic.createBattleState());
  previous.player.energy = 10;
  let received;
  const next = sektor9.step(previous, { dodge: true }, 16, (state, input) => {
    received = input;
    return { ...state, player: { ...state.player, dodgeMs: input.dodge ? 520 : 0 } };
  });
  assert.equal(received.dodge, false);
  assert.equal(next.player.energy, 10);
});
