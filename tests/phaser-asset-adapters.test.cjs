const test = require("node:test");
const assert = require("node:assert/strict");
const { createPhaserAssetAdapters } = require("../public/src/phaser-asset-adapters.js");

function registry(records) {
  return {
    get: id => records[id] || null,
    resolve: id => records[id]?.url || null
  };
}

function makeSheet() {
  return {
    asset_id: "character.test.battle",
    kind: "spritesheet",
    status: "integrated",
    url: "/assets/characters/test.png",
    frame: { width: 32, height: 48, count: 8 },
    animations: {
      idle: { frames: [0, 1, 2, 3], frameRate: 6, repeat: -1 },
      attack: { frames: [4, 5, 6, 7], frameRate: 10, repeat: 0 }
    }
  };
}

test("Phaser adapter requires an initialized registry", () => {
  assert.throws(() => createPhaserAssetAdapters(), /asset registry is required/);
});

test("spritesheet queue is lifecycle-gated, semantic, and idempotent per loader", () => {
  const sheet = makeSheet();
  const calls = [];
  const loader = { spritesheet: (...args) => calls.push(args) };
  const adapters = createPhaserAssetAdapters({
    registry: registry({
      "character.test.battle": sheet,
      "character.pending": { ...sheet, status: "proposed" },
      "character.image": { ...sheet, kind: "image" }
    })
  });
  assert.equal(adapters.queueSpritesheet({ load: loader }, "character.pending"), false);
  assert.equal(adapters.queueSpritesheet({ load: loader }, "character.image"), false);
  assert.equal(adapters.queueSpritesheet({ load: loader }, "character.test.battle"), true);
  assert.equal(adapters.queueSpritesheet({ load: loader }, "character.test.battle"), true);
  assert.deepEqual(calls, [[
    "character.test.battle",
    "/assets/characters/test.png",
    { frameWidth: 32, frameHeight: 48 }
  ]]);
});

test("queue failure and malformed frame metadata fail safely", () => {
  const errors = [];
  const bad = { ...makeSheet(), frame: { width: 0, height: 48, count: 8 } };
  const noCount = { ...makeSheet(), frame: { width: 32, height: 48 } };
  const adapters = createPhaserAssetAdapters({
    registry: registry({
      "character.bad": bad,
      "character.good": makeSheet(),
      "character.no-count": noCount
    }),
    onError: event => errors.push(event)
  });
  assert.equal(adapters.queueSpritesheet({ load: {} }, "character.good"), false);
  assert.equal(adapters.queueSpritesheet({ load: { spritesheet() { throw new Error("loader failure"); } } }, "character.good"), false);
  assert.equal(adapters.queueSpritesheet({ load: { spritesheet() {} } }, "character.bad"), false);
  assert.equal(adapters.queueSpritesheet({ load: { spritesheet() {} } }, "character.no-count"), false);
  assert.equal(errors.length, 4);
});

test("animation definitions register with stable semantic keys and can be replayed", () => {
  const created = [];
  const existing = new Set();
  const manager = {
    exists: key => existing.has(key),
    generateFrameNumbers: (texture, config) => ({ texture, ...config }),
    create: config => { created.push(config); existing.add(config.key); }
  };
  const adapters = createPhaserAssetAdapters({ registry: registry({ "character.test.battle": makeSheet() }) });
  const scene = { anims: manager };
  assert.deepEqual(adapters.createAnimations(scene, "character.test.battle"), [
    "character.test.battle.idle", "character.test.battle.attack"
  ]);
  assert.equal(created.length, 2);
  assert.equal(created[0].frames.texture, "character.test.battle");
  assert.deepEqual(created[0].frames.frames, [0, 1, 2, 3]);
  assert.deepEqual(adapters.createAnimations(scene, "character.test.battle"), []);
  const played = [];
  const sprite = { play: key => played.push(key), scene: { anims: manager } };
  assert.equal(adapters.play(sprite, "character.test.battle", "idle"), true);
  assert.deepEqual(played, ["character.test.battle.idle"]);
  assert.equal(adapters.play(sprite, "character.test.battle", "missing"), false);
  const looseSprite = { play: key => played.push(key), scene: { anims: manager } };
  assert.equal(adapters.play(looseSprite, "character.test.battle", "missing"), false);
  assert.equal(played.length, 1, "unregistered animations must never be played");
});

test("animation metadata rejects out-of-range and malformed frame definitions", () => {
  const errors = [];
  const sheet = {
    ...makeSheet(),
    animations: {
      invalidFrame: { frames: [0, 8], frameRate: 8, repeat: 0 },
      invalidRate: { frames: [0], frameRate: 0, repeat: 0 },
      invalidRepeat: { frames: [0], frameRate: 8, repeat: -2 },
      "bad name": { frames: [0], frameRate: 8, repeat: 0 }
    }
  };
  const adapters = createPhaserAssetAdapters({
    registry: registry({ "character.test.battle": sheet }),
    onError: event => errors.push(event)
  });
  const created = [];
  const scene = { anims: {
    create: config => created.push(config),
    generateFrameNumbers: (key, config) => ({ key, ...config })
  } };
  assert.deepEqual(adapters.createAnimations(scene, "character.test.battle"), []);
  assert.equal(created.length, 0);
  assert.equal(errors.length, 4);
  const played = [];
  assert.equal(adapters.play({ play: key => played.push(key) }, "character.test.battle", "invalidFrame"), false);
  assert.equal(played.length, 0, "invalid frame metadata must not reach Phaser playback");
});

test("error observer exceptions are contained", () => {
  const adapters = createPhaserAssetAdapters({
    registry: registry({ "character.test.battle": makeSheet() }),
    onError: () => { throw new Error("observer failed"); }
  });
  assert.equal(adapters.queueSpritesheet({ load: {} }, "character.test.battle"), false);
});
