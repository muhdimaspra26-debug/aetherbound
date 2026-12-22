const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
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
  previous.enemy.telegraphMs = 90;
  previous.enemy.targetId = previous.player.id;
  const next = sektor9.step(previous, { guard: true }, 220, state => ({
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
  previous.enemy.telegraphMs = 90;
  previous.enemy.targetId = previous.player.id;
  previous.player.dodgeCooldown = 0;
  const next = sektor9.step(previous, { dodge: true }, 120, state => ({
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
  previous.player.x = 620;
  previous.player.y = 360;
  previous.enemy.y = 360;
  previous.enemies = [previous.enemy];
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


test("Sektor 9 melee combo cycles through three authored damage steps", () => {
  const previous = sektor9.createState(battleLogic.createBattleState());
  previous.player.x = 620;
  previous.player.y = 360;
  previous.enemy.y = 360;
  previous.enemies = [previous.enemy];
  const strike = (state, hp, comboTimer = 0, comboIndex = 0) => sektor9.step({
    ...state,
    player: { ...state.player, comboTimer, comboIndex }
  }, { attack: true }, 16, current => ({
    ...current,
    player: { ...current.player, attackMs: 190 },
    enemy: { ...current.enemy, hp: hp - 24 },
    enemies: [{ ...current.enemy, hp: hp - 24 }]
  }));
  const first = strike(previous, 140);
  const second = strike(first, first.enemy.hp, 680, first.player.comboIndex);
  const third = strike(second, second.enemy.hp, 680, second.player.comboIndex);
  assert.equal(first.enemy.hp, 126);
  assert.equal(second.enemy.hp, 109);
  assert.equal(third.enemy.hp, 84);
  assert.deepEqual([first.player.comboIndex, second.player.comboIndex, third.player.comboIndex], [0, 1, 2]);
});

test("Sektor 9 lane movement snaps between three depth lanes", () => {
  const previous = sektor9.createState(battleLogic.createBattleState());
  const next = sektor9.step(previous, { moveY: 1 }, 16, (state, input) => ({
    ...state,
    player: { ...state.player, y: state.player.y + (input.moveY || 0) * 4 }
  }));
  assert.equal(next.player.y, 420);
  assert.equal(next.player.laneChangeCooldownMs, 220);
});


test("Sektor 9 perfect guard window remains active when Guard is held across frames", () => {
  const previous = sektor9.createState(battleLogic.createBattleState());
  previous.enemy.telegraphMs = 100;
  previous.enemy.targetId = previous.player.id;
  const windup = sektor9.step(previous, { guard: true }, 16, state => ({
    ...state,
    player: { ...state.player, guarding: true },
    enemy: { ...state.enemy, telegraphMs: 84 },
    enemies: [{ ...state.enemy, telegraphMs: 84 }]
  }));
  const impact = sektor9.step(windup, { guard: true }, 100, state => ({
    ...state,
    player: { ...state.player, hp: state.player.hp - 3, guarding: true },
    enemy: { ...state.enemy, telegraphMs: 0 },
    enemies: [{ ...state.enemy, telegraphMs: 0 }]
  }));
  assert.equal(impact.player.hp, previous.player.hp);
  assert.equal(impact.lastDefense, "PERFECT GUARD");
});

test("Sektor 9 perfect dodge is recognized when the dodge begins before impact", () => {
  const previous = sektor9.createState(battleLogic.createBattleState());
  previous.player.energy = 50;
  previous.enemy.telegraphMs = 100;
  previous.enemy.targetId = previous.player.id;
  const dodgeStart = sektor9.step(previous, { dodge: true }, 16, state => ({
    ...state,
    player: { ...state.player, dodgeMs: 520, dodgeCooldown: 900 },
    enemy: { ...state.enemy, telegraphMs: 84 },
    enemies: [{ ...state.enemy, telegraphMs: 84 }]
  }));
  const impact = sektor9.step(dodgeStart, {}, 100, state => ({
    ...state,
    player: { ...state.player, dodgeMs: 420 },
    enemy: { ...state.enemy, telegraphMs: 0 },
    enemies: [{ ...state.enemy, telegraphMs: 0 }]
  }));
  assert.equal(impact.player.energy, 52);
  assert.equal(impact.lastDefense, "PERFECT DODGE");
});


test("loading Sektor 9 never replaces or wraps the shared battle logic API", () => {
  assert.equal(globalThis.AetherboundBattleLogic, battleLogic);
  assert.equal(globalThis.AetherboundBattleLogic.stepBattle, battleLogic.stepBattle);
  const standard = battleLogic.createBattleState();
  const next = battleLogic.stepBattle(standard, {}, 16);
  assert.equal(next.enemies.length, 2);
  assert.equal(Object.hasOwn(next, "sektor9"), false);
  assert.equal(Object.hasOwn(next, "waveIndex"), false);
});

test("Sektor 9 state adapter preserves shared combat API identity", () => {
  const state = sektor9.createState(battleLogic.createBattleState());
  assert.equal(state.sektor9, true);
  assert.equal(battleLogic.stepBattle, globalThis.AetherboundBattleLogic.stepBattle);
  assert.equal(state.enemies.length, 1);
});


test("installing the Sektor 9 scene adapter preserves the shared logic API", () => {
  class Scene {}
  Scene.prototype.create = function () {};
  Scene.prototype.update = function () {};
  Scene.prototype.drawArena = function () {};
  const originalStep = () => ({ standard: true });
  const logic = Object.freeze({ stepBattle: originalStep, inFrontAndRange: () => false });
  const root = { AetherboundBattleLogic: logic, AetherboundBattleScene: Scene };
  const context = { window: root, module: { exports: {} } };
  vm.runInNewContext(fs.readFileSync("public/src/sektor9-integration.js", "utf8"), context);
  assert.equal(root.AetherboundBattleLogic, logic);
  assert.equal(root.AetherboundBattleLogic.stepBattle, originalStep);
  assert.equal(Scene.prototype.__sektor9Wrapped, true);
});
