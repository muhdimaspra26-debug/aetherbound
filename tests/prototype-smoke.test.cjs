const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");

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
  assert.match(game, /isBlocked\(nextX, this\.player\.y\)/);
  assert.match(game, /isBlocked\(this\.player\.x, nextY\)/);
  assert.match(game, /this\.obstacles\.some/);
});

test("Cloudflare publishes only the public game directory", () => {
  assert.match(config, /"directory"\s*:\s*"\.\/public"/);
});
