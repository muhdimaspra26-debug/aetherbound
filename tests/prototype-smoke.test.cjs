const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const logic = require("../public/src/game-logic.js");

const game = fs.readFileSync("public/src/main.js", "utf8");
const html = fs.readFileSync("public/index.html", "utf8");
const css = fs.readFileSync("public/style.css", "utf8");
const config = fs.readFileSync("wrangler.jsonc", "utf8");

test("game JavaScript parses without syntax errors", () => {
  assert.doesNotThrow(() => new vm.Script(game));
});

test("HTML loads Phaser before the game entry point", () => {
  assert.match(html, /phaser@3\.80\.1/);
  assert.match(html, /src="src\/main\.js"/);
  assert.ok(html.indexOf("phaser@3.80.1") < html.indexOf('src="src/main.js"'));
});

test("mobile controls are present and styled", () => {
  for (const direction of ["up", "down", "left", "right"]) {
    assert.ok(html.includes(`data-dir="${direction}"`), `missing ${direction} control`);
  }
  assert.match(html, /id="interact"/);
  assert.match(css, /touch-controls/);
});

test("exploration interactions, dialogue and objectives exist", () => {
  for (const token of ["registerInteractable", "handleAction", "closeDialog",
    "createQuestTracker", "refreshQuestTracker", "questCompleted"]) {
    assert.ok(game.includes(token), `missing feature: ${token}`);
  }
});

test("movement has arena bounds and obstacle collision", () => {
  assert.match(game, /Phaser\.Math\.Clamp/);
  assert.match(game, /resolveMovement\(/);
  assert.match(game, /this\.obstacles/);
});

test("Cloudflare publishes only the public game directory", () => {
  assert.match(config, /"directory"\s*:\s*"\.\/public"/);
});


test("movement helper enforces obstacle collision and arena bounds", () => {
  const bounds = { minX: 28, maxX: 200, minY: 28, maxY: 200 };
  assert.deepEqual(logic.resolveMovement(50, 100, 1, 0, 1000, 100, [[100, 100]], bounds), { x: 73, y: 100 });
  assert.deepEqual(logic.resolveMovement(50, 50, -1, 0, 1000, 100, [], bounds), { x: 28, y: 50 });
});

test("diagonal movement is normalized", () => {
  const p = logic.resolveMovement(100, 100, 1, 1, 1000, 100, [], { minX: 0, maxX: 500, minY: 0, maxY: 500 });
  assert.ok(Math.abs(p.x - p.y) < 1e-9);
  assert.ok(Math.abs(p.x - 100 - 100 / Math.sqrt(2)) < 1e-9);
});

test("quest objective completion is unique and progress is accurate", () => {
  const objectives = { npc: "Meet NPC", beacon: "Inspect beacon" };
  const completed = new Set();
  assert.equal(logic.completeQuestObjective(completed, "npc", objectives), true);
  assert.equal(logic.completeQuestObjective(completed, "npc", objectives), false);
  assert.equal(logic.completeQuestObjective(completed, "unknown", objectives), false);
  assert.deepEqual(logic.getQuestProgress(completed, objectives), { completed: 1, total: 2, allComplete: false });
  logic.completeQuestObjective(completed, "beacon", objectives);
  assert.equal(logic.getQuestProgress(completed, objectives).allComplete, true);
});
