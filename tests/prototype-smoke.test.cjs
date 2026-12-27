const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const logic = require("../public/src/game-logic.js");
const battleLogic = require("../public/src/battle-logic.js");
const battleLogicSource = fs.readFileSync("public/src/battle-logic.js", "utf8");
const abilityConfig = require("../public/src/ability-config.js");
const combatEvents = require("../public/src/combat-events.js");
const combatFeedback = require("../public/src/combat-feedback.js");
const combatActions = require("../public/src/combat-actions.js");
const comboSystem = require("../public/src/combo-system.js");
const partyLogic = require("../public/src/party-logic.js");
const battleSceneSource = fs.readFileSync("public/src/battle-scene.js", "utf8");

const game = fs.readFileSync("public/src/main.js", "utf8");
const html = fs.readFileSync("public/index.html", "utf8");
const css = fs.readFileSync("public/style.css", "utf8");
const config = fs.readFileSync("wrangler.jsonc", "utf8");
const worldConfigSource = fs.readFileSync("public/src/world-config.js", "utf8");
const world = require("../public/src/world-config.js");
const environmentSource = fs.readFileSync("public/src/environment-kit.js", "utf8");
const environment = require("../public/src/environment-kit.js");
const audioSource = fs.readFileSync("public/src/audio-manager.js", "utf8");
const audio = require("../public/src/audio-manager.js");

const questObjectives = { npc: "Meet NPC", terminal: "Inspect terminal", beacon: "Inspect beacon" };

test("quest progress serialization keeps only known unique objective keys", () => {
  const serialized = logic.serializeQuestProgress(
    new Set(["npc", "npc", "unknown", "beacon"]), questObjectives
  );
  assert.deepEqual(JSON.parse(serialized), { version: 1, completed: ["npc", "beacon"] });
});

test("quest progress parser restores known objectives and ignores duplicates or unknown keys", () => {
  const restored = logic.parseQuestProgress(
    JSON.stringify({ version: 1, completed: ["terminal", "npc", "terminal", "removed-objective", 42] }),
    questObjectives
  );
  assert.deepEqual(restored, ["terminal", "npc"]);
});

test("quest progress parser safely rejects malformed or unsupported saves", () => {
  assert.deepEqual(logic.parseQuestProgress("{not-json", questObjectives), []);
  assert.deepEqual(logic.parseQuestProgress(JSON.stringify({ version: 2, completed: ["npc"] }), questObjectives), []);
  assert.deepEqual(logic.parseQuestProgress(JSON.stringify({ version: 1, completed: "npc" }), questObjectives), []);
});




test("incoming combat action resolves dodge, guard interception, and direct companion damage immutably", () => {
  const player = { id: "player", hp: 100, hitFlash: 0 };
  const ally = { id: "ally", hp: 100, hitFlash: 0 };
  const dodged = combatActions.resolveIncomingAttack(player, [ally], "player", {
    damage: 9, playerDodging: true
  });
  assert.equal(dodged.dodged, true);
  assert.equal(dodged.player, player);
  const guarded = combatActions.resolveIncomingAttack(player, [ally], "player", {
    damage: 9, playerGuarding: true, guardMultiplier: 0.35,
    allyGuardShare: 0.65, guardingAllyId: "ally"
  });
  assert.equal(guarded.player.hp, 99);
  assert.equal(guarded.allies[0].hp, 94);
  assert.equal(guarded.damage, 1);
  assert.equal(guarded.interceptedDamage, 6);
  const direct = combatActions.resolveIncomingAttack(player, [ally], "ally", { damage: 9 });
  assert.equal(direct.player, player);
  assert.equal(direct.allies[0].hp, 91);
  assert.equal(player.hp, 100);
  assert.equal(ally.hp, 100);
});

test("battle logic delegates enemy incoming hit resolution to pure combat actions", () => {
  assert.ok(battleLogicSource.includes("COMBAT_ACTIONS.resolveIncomingAttack"));
});

test("combat action module resolves ability costs, cooldowns and damage without mutating inputs", () => {
  const actor = { id: "player", energy: 100, maxEnergy: 100, abilityCooldowns: {}, skillCooldownMs: 0 };
  const target = { id: "enemy", hp: 50, hitFlash: 0 };
  const ability = abilityConfig.getAbility("arc-pulse");
  const result = combatActions.resolveAbilityCast(actor, target, ability, abilityConfig, () => true);
  assert.equal(result.ok, true);
  assert.equal(result.actor.energy, 65);
  assert.equal(result.actor.skillCooldownMs, 3200);
  assert.equal(result.actor.abilityCooldowns["arc-pulse"], 3200);
  assert.equal(result.target.hp, 12);
  assert.equal(actor.energy, 100);
  assert.equal(target.hp, 50);
  const blocked = combatActions.resolveAbilityCast(actor, target, ability, abilityConfig, () => false);
  assert.equal(blocked.ok, false);
  assert.equal(blocked.reason, "out-of-range");
  assert.equal(blocked.target, target);
});

test("Vector Lance cast validates energy, cooldown, range, damage cap and immutable state", () => {
  const lance = abilityConfig.getAbility("vector-lance");
  const actor = { id: "player", energy: 40, maxEnergy: 100,
    abilityCooldowns: { "arc-pulse": 900, "vector-lance": 0 } };
  const target = { id: "enemy", hp: 10, hitFlash: 0 };
  const result = combatActions.resolveAbilityCast(actor, target, lance, abilityConfig, () => true);
  assert.equal(result.ok, true);
  assert.equal(result.actor.energy, 20);
  assert.equal(result.actor.abilityCooldowns["vector-lance"], 1800);
  assert.equal(result.actor.abilityCooldowns["arc-pulse"], 900);
  assert.equal(result.target.hp, 0);
  assert.equal(result.damage, 10);
  assert.equal(result.defeated, true);
  assert.equal(actor.energy, 40);
  assert.equal(target.hp, 10);

  const lowEnergy = combatActions.resolveAbilityCast(
    { ...actor, energy: 19 }, target, lance, abilityConfig, () => true);
  assert.equal(lowEnergy.ok, false);
  assert.equal(lowEnergy.reason, "insufficient-energy");
  assert.equal(lowEnergy.actor.energy, 19);

  const onCooldown = combatActions.resolveAbilityCast({
    ...actor, abilityCooldowns: { "vector-lance": 1 }
  }, target, lance, abilityConfig, () => true);
  assert.equal(onCooldown.ok, false);
  assert.equal(onCooldown.reason, "cooldown");
  assert.equal(onCooldown.cooldownMs, 1);

  const outOfRange = combatActions.resolveAbilityCast(actor, target, lance, abilityConfig, () => false);
  assert.equal(outOfRange.ok, false);
  assert.equal(outOfRange.reason, "out-of-range");
  assert.equal(outOfRange.target, target);
});

test("combat feedback maps Vector Lance casts to a dedicated lance visual effect", () => {
  const events = [{ type: "ability-cast", abilityId: "vector-lance",
    targetId: "enemy", cues: abilityConfig.getAbility("vector-lance").audio }];
  const feedback = combatFeedback.deriveCombatFeedback(events);
  assert.equal(feedback.visualEffects.length, 1);
  assert.deepEqual(feedback.visualEffects[0], {
    type: "ability-lance", abilityId: "vector-lance", targetId: "enemy"
  });
  assert.equal(feedback.audioCues.length, 2);
  const breakerFeedback = combatFeedback.deriveCombatFeedback([{
    type: "ability-cast", abilityId: "aether-break", targetId: "enemy",
    cues: abilityConfig.getAbility("aether-break").audio
  }]);
  assert.deepEqual(breakerFeedback.visualEffects, [{
    type: "ability-break", abilityId: "aether-break", targetId: "enemy"
  }]);
  assert.equal(breakerFeedback.audioCues.length, 3);
});

test("combat action module resolves melee hit and miss with deterministic cooldown", () => {
  const attacker = { id: "ally", attackCooldown: 0, attackMs: 0 };
  const target = { id: "enemy", hp: 10, hitFlash: 0 };
  const hit = combatActions.resolveMeleeStrike(attacker, target, {
    cooldownMs: 760, attackMs: 180, damage: 12, canHit: () => true
  });
  assert.equal(hit.hit, true);
  assert.equal(hit.damage, 10);
  assert.equal(hit.defeated, true);
  assert.equal(hit.attacker.attackCooldown, 760);
  assert.equal(hit.target.hp, 0);
  assert.equal(attacker.attackCooldown, 0);
  const miss = combatActions.resolveMeleeStrike(attacker, target, {
    cooldownMs: 420, canHit: () => false, damage: 24
  });
  assert.equal(miss.hit, false);
  assert.equal(miss.target, target);
  assert.equal(miss.attacker.attackCooldown, 420);
});

test("battle logic delegates ability and melee resolution to combat action module", () => {
  assert.match(battleLogicSource, /resolveAbilityCast/);
  assert.match(battleLogicSource, /resolveMeleeStrike/);
  assert.match(battleLogicSource, /COMBAT_ACTIONS\.resolveAbilityCast/);
  assert.match(battleLogicSource, /COMBAT_ACTIONS\.resolveMeleeStrike/);
});

test("combat action damage resolution is pure, clamped, and reports defeat", () => {
  const target = { id: "target", hp: 20, hitFlash: 10, status: "active" };
  const result = combatActions.resolveDamage(target, 35, 240);
  assert.deepEqual(result, {
    actor: { id: "target", hp: 0, hitFlash: 240, status: "active" },
    damage: 20,
    defeated: true
  });
  assert.deepEqual(target, { id: "target", hp: 20, hitFlash: 10, status: "active" },
    "source actor must remain unchanged");
  assert.equal(combatActions.resolveDamage(target, -5).damage, 0);
  assert.equal(combatActions.resolveDamage(target, Infinity).damage, 0);
  assert.equal(combatActions.resolveDamage({ ...target, hp: 0 }, 10).defeated, false);
});

test("battle logic delegates all HP damage to the pure combat action module", () => {
  const source = fs.readFileSync("public/src/battle-logic.js", "utf8");
  assert.match(html, /src="src\/combat-actions\.js"/);
  assert.ok(html.indexOf('src="src/combat-actions.js"') <
    html.indexOf('src="src/battle-logic.js"'));
  assert.ok(source.includes("COMBAT_ACTIONS.resolveAbilityCast") &&
    source.includes("COMBAT_ACTIONS.resolveMeleeStrike") &&
    source.includes("COMBAT_ACTIONS.resolveIncomingAttack"));
  assert.doesNotMatch(source, /\.hp = Math\.max\(0, .* - (?:ability\.damage|COMBAT_RULES\.(?:playerDamage|allyDamage|enemyDamage)|playerDamage|allyDamage)\)/);
});

test("combat event module loads before the scene and presentation consumes derived events", () => {
  assert.match(html, /src="src\/combat-events\.js"/);
  assert.ok(html.indexOf('src="src/combat-events.js"') <
    html.indexOf('src="src/battle-scene.js"'));
  assert.match(battleSceneSource, /this\.combatEvents\.deriveCombatEvents/);
  assert.doesNotMatch(battleSceneSource, /const startedTelegraph = current\.enemies/);
});

test("combat event derivation stays pure and reports independent gameplay outcomes", () => {
  const previous = {
    player: { hp: 100, attackMs: 0, attackCooldown: 0, dodgeMs: 0,
      dodgeCooldown: 0, guarding: false, abilityCooldowns: { "arc-pulse": 0 } },
    enemies: [
      { id: "enemy-a", hp: 100, telegraphMs: 0 },
      { id: "enemy-b", hp: 100, telegraphMs: 0 }
    ],
    result: null
  };
  const current = {
    player: { hp: 91, attackMs: 190, attackCooldown: 420, dodgeMs: 0,
      dodgeCooldown: 900, guarding: true, abilityCooldowns: { "arc-pulse": 3200 } },
    enemies: [
      { id: "enemy-a", hp: 62, telegraphMs: 420 },
      { id: "enemy-b", hp: 76, telegraphMs: 0 }
    ],
    selectedTargetId: "enemy-b", result: "victory"
  };
  const events = combatEvents.deriveCombatEvents(previous, current,
    { abilityId: "arc-pulse", attack: true, guard: true }, abilityConfig);
  assert.deepEqual(events.map(event => event.type), [
    "ability-cast", "player-attack", "player-guard", "enemy-hit",
    "enemy-hit", "player-hit", "player-guarded-hit", "enemy-telegraph", "battle-end"
  ]);
  assert.equal(events.find(event => event.type === "ability-cast").targetId, "enemy-b",
    "ability presentation must retain the selected target identity");
  assert.deepEqual(events.filter(event => event.type === "enemy-hit")
    .map(event => ({ id: event.targetId, damage: event.damage })), [
      { id: "enemy-a", damage: 38 }, { id: "enemy-b", damage: 24 }
    ]);
  assert.equal(events.find(event => event.type === "battle-end").result, "victory");
  assert.equal(previous.enemies[0].hp, 100, "derivation must not mutate the previous snapshot");
  assert.equal(current.enemies[0].hp, 62, "derivation must not mutate the current snapshot");
});

test("combat event derivation ignores unchanged states and rejects duplicate transitions", () => {
  const snapshot = {
    player: { hp: 100, attackMs: 0, attackCooldown: 0, dodgeMs: 0,
      dodgeCooldown: 0, guarding: false, abilityCooldowns: {} },
    enemies: [{ id: "enemy-a", hp: 100, telegraphMs: 0 }],
    result: null
  };
  assert.deepEqual(combatEvents.deriveCombatEvents(snapshot, snapshot, {}, abilityConfig), []);
  const dead = { ...snapshot, enemies: [{ id: "enemy-a", hp: 0, telegraphMs: 0 }] };
  assert.deepEqual(combatEvents.deriveCombatEvents(snapshot, dead, {}, abilityConfig)
    .map(event => event.type), ["enemy-hit"]);
});

test("game JavaScript parses without syntax errors", () => {
  assert.doesNotThrow(() => new vm.Script(game));
});

test("HTML loads pinned Phaser with SRI and CORS before the game entry point", () => {
  assert.match(html, /phaser@3\.80\.1/);
  assert.match(html, /integrity="sha384-Fi7F0CYQBHYa\+s2vvYJeiqvOQf3tuZ28vafRGXvMt7ijxNTVf3\+eXPkNRIUi9JD2"/);
  assert.match(html, /crossorigin="anonymous"/);
  assert.match(html, /src="src\/game-logic\.js"/);
  assert.match(html, /src="src\/main\.js"/);
  assert.ok(html.indexOf("phaser@3.80.1") < html.indexOf('src="src/main.js"'));
});

test("mobile controls are present and styled", () => {
  assert.match(css, /--ab-teal:\s*#8dd9d0/);
  assert.match(css, /\.topbar::before/);
  assert.match(css, /linear-gradient\(115deg/);
  assert.match(css, /prefers-reduced-motion:\s*reduce/);
  for (const direction of ["up", "down", "left", "right"]) {
    assert.ok(html.includes(`data-dir="${direction}"`), `missing ${direction} control`);
  }
  assert.match(html, /id="interact"/);
  assert.match(game, /getElementById\("interact"\)\.addEventListener\("click"/);
  assert.match(css, /touch-controls/);
  assert.match(css, /audio-controls\s*\{[^}]*flex-wrap:\s*wrap/s);
  assert.match(css, /@media \(min-width:\s*700px\)/);
  assert.equal(css.includes("\\n@media"), false, "media query must not contain a literal escaped newline");
  assert.match(html, /name="viewport" content="width=device-width, initial-scale=1"/);
});

test("exploration interactions, dialogue and objectives exist", () => {
  for (const token of ["registerInteractable", "handleAction", "closeDialog",
    "createQuestTracker", "refreshQuestTracker", "questCompleted"]) {
    assert.ok(game.includes(token), `missing feature: ${token}`);
  }
});

test("completed exploration objectives expose distinct visual feedback", () => {
  assert.match(game, /syncInteractableCompletionVisuals\(\)/);
  assert.match(game, /completed \? 0x8dd9d0 : 0xf2d58a/);
  assert.match(game, /showObjectiveCompletion\(this\.dialog\)/);
  assert.match(game, /OBJEKTIF SELESAI/);
  assert.match(game, /Sudah diperiksa:/);
});

test("exploration quest tracker restores versioned progress and tolerates unavailable storage", () => {
  assert.match(game, /aetherbound\.exploration-quest\.v1/);
  assert.match(game, /parseQuestProgress\(savedProgress, this\.questObjectives\)/);
  assert.match(game, /serializeQuestProgress\(this\.questCompleted, this\.questObjectives\)/);
  assert.match(game, /this\.persistQuestProgress\(\)/);
  assert.match(game, /catch \(_\) \{\s*\/\/ Storage can be unavailable/s);
});

test("movement has arena bounds and obstacle collision", () => {
  assert.match(game, /resolveMovement\(/);
  assert.match(game, /findNearestInteractable\(/);
  assert.match(game, /advanceDialog\(/);
  assert.match(game, /resolveMovement\(/);
  assert.match(game, /findNearestInteractable\(/);
  assert.match(game, /advanceDialog\(/);
  assert.match(game, /this\.obstacles/);
});

test("CI audits reachable Git history and preserves a machine-readable report", () => {
  const workflow = fs.readFileSync(".github/workflows/prototype-check.yml", "utf8");
  const scanner = fs.readFileSync("scripts/audit-git-history.py", "utf8");
  assert.match(workflow, /fetch-depth:\s*0/);
  assert.match(workflow, /python3 scripts\/audit-git-history\.py .*--fail-on-findings/);
  assert.match(workflow, /aetherbound-history-security-audit/);
  assert.match(scanner, /git\(\["rev-list", "--objects", "--all"\]\)/);
  assert.match(scanner, /"limitations":/);
  assert.match(scanner, /This is heuristic .* pattern scanning, not semantic PII review/);
  assert.doesNotMatch(scanner, /print\([^\n]*(?:token|secret|password)\s*=/i);
});

test("ability registry exposes independent Arc Pulse and Vector Lance tuning", () => {
  const arc = abilityConfig.getAbility("arc-pulse");
  const lance = abilityConfig.getAbility("vector-lance");
  assert.deepEqual(
    [arc.cost, arc.damage, arc.range, arc.cooldownMs],
    [35, 38, 170, 3200]);
  assert.deepEqual(
    [lance.cost, lance.damage, lance.range, lance.cooldownMs],
    [20, 22, 250, 1800]);
  assert.notEqual(arc.id, lance.id);
  assert.ok(Object.isFrozen(abilityConfig.ABILITIES));
  assert.ok(Object.isFrozen(lance.audio));
  const breaker = abilityConfig.getAbility("aether-break");
  assert.deepEqual(
    [breaker.cost, breaker.damage, breaker.range, breaker.cooldownMs],
    [45, 54, 110, 5200]);
  assert.ok(Object.isFrozen(breaker.audio));
});

test("battle state initializes cooldowns from the complete ability registry", () => {
  const state = battleLogic.createBattleState();
  assert.deepEqual(state.player.abilityCooldowns, {
    "arc-pulse": 0, "vector-lance": 0, "aether-break": 0
  });
});

test("Arc Pulse tuning has one source of truth in the ability registry", () => {
  const ability = abilityConfig.getAbility("arc-pulse");
  assert.deepEqual({
    cost: ability.cost,
    damage: ability.damage,
    range: ability.range,
    cooldownMs: ability.cooldownMs
  }, { cost: 35, damage: 38, range: 170, cooldownMs: 3200 });
  for (const duplicate of ["skillCost:", "skillDamage:", "skillRange:"]) {
    assert.equal(battleLogicSource.includes(duplicate), false,
      `battle logic must not duplicate registry field ${duplicate}`);
  }
  assert.equal(battleLogicSource.includes("cooldownMs: 3200"), false,
    "Arc Pulse cooldown value must remain owned by the ability registry");
  assert.match(battleLogicSource, /ABILITIES\?\.getAbility/);
});

test("Cloudflare publishes only the public game directory", () => {
  assert.match(config, /"directory"\s*:\s*"\.\/public"/);
});


test("movement helper enforces obstacle collision and arena bounds", () => {
  const bounds = { minX: 28, maxX: 200, minY: 28, maxY: 200 };
  assert.deepEqual(logic.resolveMovement(50, 100, 1, 0, 230, 100, [[100, 100]], bounds), { x: 73, y: 100 });
  const fastFrame = logic.resolveMovement(50, 100, 1, 0, 1000, 100, [[100, 100]], bounds);
  assert.ok(fastFrame.x < 73, "large frame delta must not tunnel through an obstacle");
  assert.ok(fastFrame.x >= 50, "collision must not push the player backwards");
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


test("dialog advances one page at a time and closes after the final page", () => {
  const dialog = { pages: ["First", "Second", "Third"] };
  assert.deepEqual(logic.advanceDialog(dialog, 0), { page: 1, closed: false, text: "Second" });
  assert.deepEqual(logic.advanceDialog(dialog, 1), { page: 2, closed: false, text: "Third" });
  assert.deepEqual(logic.advanceDialog(dialog, 2), { page: 2, closed: true, text: "" });
  assert.deepEqual(logic.advanceDialog(null, 0), { page: 0, closed: true, text: "" });
});

test("nearest interactable respects range and chooses the closest target", () => {
  const items = [
    { id: "far", x: 10, y: 0, range: 20 },
    { id: "near", x: 4, y: 0, range: 20 },
    { id: "out", x: 30, y: 0, range: 5 }
  ];
  const distance = (x1, y1, x2, y2) => Math.hypot(x2 - x1, y2 - y1);
  assert.equal(logic.findNearestInteractable(0, 0, items, distance).id, "near");
  assert.equal(logic.findNearestInteractable(100, 100, items, distance), null);
});


test("interaction prompt reads the selected nearby target", () => {
  assert.match(game, /this\.prompt\.textContent = this\.nearbyTarget/);
  assert.doesNotMatch(game, /this\.prompt\.setText\(nearest/);
});


test("scene passes raw directional input for one-time diagonal normalization", () => {
  assert.doesNotMatch(game, /if \(dx && dy\) \{ dx \*= Math\.SQRT1_2/);
  assert.match(game, /Normalisasi diagonal dilakukan sekali di resolveMovement/);
});

test("world configuration defines a consistent exploration grid and layers", () => {
  assert.equal(world.width, 960);
  assert.equal(world.height, 540);
  assert.equal(world.tileSize, 48);
  assert.equal(world.width % world.tileSize, 0);
  assert.ok(world.height % world.tileSize < world.tileSize);
  assert.equal(world.obstacles.length, 8);
  assert.ok(Object.isFrozen(world), "world config root must be immutable");
  assert.ok(Object.isFrozen(world.bounds), "world bounds must be immutable");
  assert.ok(Object.isFrozen(world.depth), "render depth config must be immutable");
  assert.ok(Object.isFrozen(world.renderDepthOffsets), "render offsets must be immutable");
  assert.ok(Object.isFrozen(world.obstacles) && world.obstacles.every(Object.isFrozen),
    "obstacle coordinates must be immutable");
  assert.ok(Object.isFrozen(world.lights) && world.lights.every(Object.isFrozen),
    "light coordinates must be immutable");
  assert.deepEqual(world.renderDepthOffsets, { player: 15, rubble: 9, npc: 20, terminal: 22, beacon: 47 });
  assert.ok(world.depth.ground < world.depth.groundDetails);
  assert.ok(world.depth.groundDetails < world.depth.actorBase);
  assert.ok(world.depth.actorBase < world.depth.markerBase);
  assert.ok(world.depth.markerBase < world.depth.ui);
  assert.ok(world.depth.ui < world.depth.dialog);
  assert.ok(html.includes('src="src/world-config.js"'));
  assert.ok(html.indexOf('src="src/world-config.js"') < html.indexOf('src="src/environment-kit.js"'));
  assert.ok(html.indexOf('src="src/environment-kit.js"') < html.indexOf('src="src/main.js"'));
  assert.match(game, /window\.AetherboundEnvironment\.drawTestEnvironment/);
  assert.match(game, /DEPTH\.markerBase \+ data\.y/);
  assert.match(game, /this\.player\.setDepth\(DEPTH\.actorBase \+ this\.player\.y \+ WORLD\.renderDepthOffsets\.player\)/);
  assert.match(game, /item\.visual\.setDepth\(DEPTH\.actorBase \+ \(item\.depthY \?\? item\.y\)\)/);
  assert.match(game, /depthY: 245 \+ WORLD\.renderDepthOffsets\.beacon/);
  assert.match(game, /depthY: 390 \+ WORLD\.renderDepthOffsets\.terminal/);
  assert.match(game, /depthY: 205 \+ WORLD\.renderDepthOffsets\.npc/);
});

test("world config exposes a browser global and has valid syntax", () => {
  assert.doesNotThrow(() => new vm.Script(worldConfigSource));
  const sandbox = {};
  vm.runInNewContext(worldConfigSource, sandbox);
  assert.equal(sandbox.AetherboundWorld.tileSize, 48);
});

test("audio manager exposes safe browser and Node API with volume, mute and tone controls", async () => {
  assert.doesNotThrow(() => new vm.Script(audioSource));
  assert.equal(typeof audio.createAudioManager, "function");
  assert.deepEqual({ ...audio.defaultVolumes }, { master: 0.65, music: 0.7, ambience: 0.35, sfx: 0.3 });
  const silentHost = {};
  const manager = audio.createAudioManager(silentHost);
  assert.equal(await manager.unlock(), false);
  assert.equal(manager.getState().supported, false);
  assert.equal(manager.playTone(), false);
  assert.equal(manager.setVolume("master", 2), true);
  assert.equal(manager.getState().volumes.master, 1);
  assert.equal(manager.setVolume("unknown", 0.5), false);
  assert.equal(manager.setVolume("toString", 0.5), false);
  assert.equal(manager.toggleMuted(), true);
  assert.equal(manager.getState().muted, true);

  class MockAudioContext {
    constructor() { this.state = "suspended"; this.currentTime = 1; this.destination = {}; this.oscillators = []; }
    async resume() { this.state = "running"; }
    createGain() {
      return { gain: { setTargetAtTime() {}, setValueAtTime() {}, exponentialRampToValueAtTime() {} },
        connect() {}, disconnect() {} };
    }
    createOscillator() {
      const oscillator = { frequency: { setValueAtTime() {} }, connect() {}, disconnect() {},
        start() { this.started = true; }, stop() { this.stopped = true; } };
      this.oscillators.push(oscillator);
      return oscillator;
    }
  }
  const supportedManager = audio.createAudioManager({ AudioContext: MockAudioContext });
  assert.equal(await supportedManager.unlock(), true);
  assert.equal(supportedManager.getState().unlocked, true);
  assert.equal(supportedManager.getState().ambienceActive, true);
  assert.equal(supportedManager.startAmbience(), false, "ambient loop must not duplicate");
  assert.equal(supportedManager.playTone({ frequency: 500, duration: 0.08 }), true);
  supportedManager.setMuted(true);
  assert.equal(supportedManager.getState().ambienceActive, false, "mute must stop ambient oscillators");
  assert.equal(supportedManager.playTone(), false);
  supportedManager.setMuted(false);
  assert.equal(supportedManager.getState().ambienceActive, true, "unmute resumes ambient loop");
  assert.equal(supportedManager.stopAmbience(), true);
  assert.equal(supportedManager.getState().ambienceActive, false);
  assert.equal(supportedManager.stopAmbience(), false, "stopping an inactive loop is harmless");
  assert.equal(supportedManager.setVolume("sfx", -1), true);
  assert.equal(supportedManager.getState().volumes.sfx, 0);
  assert.match(html, /src="src\/audio-manager.js"/);
  assert.match(game, /window\.AetherboundAudio\.createAudioManager/);
  assert.match(game, /unlockGameAudio/);
  assert.ok(html.indexOf('src="src/audio-manager.js"') < html.indexOf('src="src/main.js"'));
  assert.match(css, /audio-controls/);
});

test("environment kit builds all configured floor details, rubble props and lights", () => {
  const calls = { tweens: 0, containers: [], circles: 0, graphics: 0 };
  const drawable = () => ({
    setDepth(value) { this.depth = value; return this; },
    setStrokeStyle() { return this; },
    add(children) { this.children = children; return this; }
  });
  const graphics = () => {
    calls.graphics++;
    const item = drawable();
    for (const method of ["fillStyle", "fillRect", "lineStyle", "lineBetween",
      "fillEllipse", "strokeEllipse", "strokeRect", "fillCircle"]) {
      item[method] = () => item;
    }
    return item;
  };
  const scene = {
    add: {
      graphics,
      container(x, y) {
        const item = drawable();
        item.x = x; item.y = y;
        calls.containers.push(item);
        return item;
      },
      ellipse: () => drawable(),
      rectangle: () => drawable(),
      circle: () => { calls.circles++; return drawable(); }
    },
    tweens: { add: () => { calls.tweens++; } }
  };
  const result = environment.drawTestEnvironment(scene, world, world.depth);
  assert.equal(calls.graphics, 2);
  assert.equal(result.props.length, world.obstacles.length);
  assert.equal(result.lights.length, world.lights.length);
  assert.equal(calls.containers.length, world.obstacles.length);
  assert.equal(calls.tweens, world.lights.length);
  assert.equal(calls.circles, world.obstacles.length * 2 + world.lights.length);
  assert.equal(result.floor.depth, world.depth.ground);
  assert.equal(result.floorDetails.depth, world.depth.groundDetails);
  result.props.forEach((prop, index) => {
    assert.equal(prop.children.length, 6);
    assert.equal(prop.depth, world.depth.actorBase + world.obstacles[index][1]
      + world.renderDepthOffsets.rubble);
  });
  const standaloneProp = environment.createRubbleProp(scene, 77, 88, -1, world.depth, world);
  assert.deepEqual([standaloneProp.x, standaloneProp.y], [77, 88]);
  assert.equal(standaloneProp.children.length, 6);
  assert.equal(standaloneProp.depth, world.depth.actorBase + 88 + world.renderDepthOffsets.rubble);
});

test("environment kit is shared by browser and Node and uses configured props/lights", () => {
  assert.doesNotThrow(() => new vm.Script(environmentSource));
  assert.equal(typeof environment.drawTestEnvironment, "function");
  assert.equal(typeof environment.getRubbleStyle, "function");
  assert.equal(typeof environment.createRubbleProp, "function");
  assert.deepEqual(Object.keys(environment.materials), ["weatheredAlloy", "fracturedPlate", "salvageSteel", "darkComposite"]);
  assert.equal(environment.getRubbleStyle(0), environment.materials.weatheredAlloy);
  assert.equal(environment.getRubbleStyle(4), environment.materials.weatheredAlloy);
  assert.equal(environment.getRubbleStyle(-1), environment.materials.darkComposite);
  assert.equal(environment.getRubbleStyle(-4), environment.materials.weatheredAlloy);
  assert.equal(environment.getRubbleStyle(1.9), environment.materials.fracturedPlate);
  assert.equal(environment.getRubbleStyle(Number.NaN), environment.materials.weatheredAlloy);
  assert.equal(environment.getRubbleStyle(Number.POSITIVE_INFINITY), environment.materials.weatheredAlloy);
  assert.equal(environment.getRubbleStyle(1).detail, "plate");
  assert.equal(Object.isFrozen(environment.materials), true);
  assert.equal(Object.isFrozen(environment.getRubbleStyle(0)), true);
  assert.match(environmentSource, /MATERIAL_SEQUENCE/);
  assert.match(environmentSource, /getRubbleStyle/);
  assert.match(environmentSource, /world\.obstacles\.map/);
  assert.match(environmentSource, /world\.lights\.map/);
  assert.match(environmentSource, /MATERIALS/);
  assert.match(environmentSource, /MATERIAL_SEQUENCE/);
  assert.match(environmentSource, /floorDetails/);
  assert.match(environmentSource, /strokeRect\(332, 218, 296, 104\)/);
  assert.match(environmentSource, /floorDetails\.lineBetween\(170, 285, 300, 285\)/);
  assert.match(environmentSource, /world\.renderDepthOffsets\?\.rubble/);
  assert.match(environmentSource, /prop\.add\(\[shadow, block, bevel, detail, \.\.\.rivets\]\)/);
  assert.match(environmentSource, /scene\.add\.ellipse\(2, style\.height \* 0\.42/);
  assert.match(environmentSource, /const bevel = scene\.add\.rectangle/);
  assert.match(environmentSource, /const rivets = \[/);
  assert.match(game, /window\.AetherboundEnvironment\.drawTestEnvironment/);
});

test("critical in-game UI uses responsive accessible DOM overlays", () => {
  for (const id of ["game-ui", "quest-panel", "interaction-prompt", "dialog-overlay", "dialog-title", "dialog-body", "dialog-hint"]) {
    assert.ok(html.includes(`id="${id}"`), `missing DOM UI element: ${id}`);
  }
  assert.ok(css.includes("#game-ui {"));
  assert.ok(css.includes("font-size:clamp(14px"));
  assert.ok(game.includes('getElementById("dialog-overlay")'));
  assert.ok(game.includes("this.dialogOverlay.hidden = false"));
  assert.match(html, /aria-labelledby="dialog-title" aria-describedby="dialog-body" tabindex="-1"/);
  assert.match(html, /id="dialog-body" aria-live="polite" aria-atomic="true"/);
  assert.ok(game.includes("this.dialogOverlay.focus()"));
  assert.ok(game.includes('this.dialogOverlay.addEventListener("keydown"'));
  assert.ok(game.includes("event.stopPropagation()"));
  assert.ok(game.includes("this.dialogReturnFocus.focus()"));
  assert.ok(game.includes("this.questPanel.textContent"));
  assert.ok(game.includes('this.add.text(item.x, item.y - 66, "OBJEKTIF SELESAI"'));
  assert.ok(game.includes("this.questPanel.textContent"));
});

test("quest overlay is constrained on short game viewports and hidden during dialogue", () => {
  assert.match(css, /max-height:42%;overflow:auto/);
  assert.match(game, /this\.questPanel\.hidden = true/);
  assert.match(game, /this\.questPanel\.hidden = false/);
});


test("side-view battle logic creates isolated combatants and clamps movement", () => {
  const state = battleLogic.createBattleState();
  assert.equal(state.player.hp, 100);
  assert.equal(state.enemy.hp, 100);
  const moved = battleLogic.stepBattle(state, { move: -1 }, 1000);
  assert.ok(moved.player.x >= battleLogic.BATTLE_BOUNDS.minX);
  assert.ok(moved.player.x < state.player.x);
  assert.equal(state.player.x, 300, "simulation must not mutate its input state");
});

test("player attacks only hit a target in front and within range", () => {
  let state = battleLogic.createBattleState();
  for (let i = 0; i < 10; i++) state = battleLogic.stepBattle(state, { move: 1 }, 100);
  const before = state.enemy.hp;
  state = battleLogic.stepBattle(state, { attack: true }, 16);
  assert.equal(state.enemy.hp, before - battleLogic.COMBAT_RULES.playerDamage);
  const reversed = battleLogic.createBattleState();
  const missed = battleLogic.stepBattle(reversed, { move: -1, attack: true }, 16);
  assert.equal(missed.enemy.hp, 100);
});

test("attack cooldown prevents repeated hits until it expires", () => {
  let state = battleLogic.createBattleState();
  for (let i = 0; i < 10; i++) state = battleLogic.stepBattle(state, { move: 1 }, 100);
  state = battleLogic.stepBattle(state, { attack: true }, 16);
  const once = state.enemy.hp;
  state = battleLogic.stepBattle(state, { attack: true }, 16);
  assert.equal(state.enemy.hp, once);
  for (let i = 0; i < 5; i++) state = battleLogic.stepBattle(state, {}, 100);
  state = battleLogic.stepBattle(state, { attack: true }, 16);
  assert.equal(state.enemy.hp, once - 32, "the second landed hit uses combo stage-two damage");
  assert.equal(state.player.combo.stage, 2);
});

test("guard reduces incoming enemy damage and battle resolves on knockout", () => {
  let state = battleLogic.createBattleState();
  state.enemy = { ...state.enemy, x: state.player.x + 40, facing: -1, attackCooldown: 0 };
  const hp = state.player.hp;
  for (let i = 0; i < 6; i++) state = battleLogic.stepBattle(state, { guard: true }, 100);
  assert.equal(state.player.hp, hp - 3, "guard should reduce the telegraphed strike to three damage");
  state = { ...state,
    enemies: state.enemies.map((enemy, index) => index === 1 ? { ...enemy, hp: 0 } : enemy),
    enemy: { ...state.enemy, hp: 1 }
  };
  state = battleLogic.stepBattle(state, { attack: true }, 16);
  assert.equal(state.result, "victory");
  assert.equal(state.enemy.hp, 0);
});

test("enemy approaches player and attacks when in range", () => {
  let state = battleLogic.createBattleState();
  const start = state.enemy.x;
  state = battleLogic.stepBattle(state, {}, 100);
  assert.ok(state.enemy.x < start);
  state = { ...state, enemy: { ...state.enemy, x: state.player.x + 40, facing: -1, attackCooldown: 0 } };
  const hp = state.player.hp;
  for (let i = 0; i < 6; i++) state = battleLogic.stepBattle(state, {}, 100);
  assert.ok(state.player.hp < hp);
});


test("side-view battle scene is wired to isolated DOM controls and combat logic", () => {
  assert.match(html, /id="battle-launch"/);
  assert.match(html, /id="battle-ui"/);
  assert.match(html, /id="battle-attack"/);
  assert.match(html, /id="battle-guard"/);
  assert.match(html, /id="battle-dodge"/);
  assert.match(html, /id="battle-exit"/);
  assert.match(html, /data-party-command="kaelen"/);
  assert.match(html, /data-party-command="test-ally-01"/);
  assert.match(html, /data-party-command="test-ally-02"/);
  assert.match(html, /src="src\/battle-logic\.js"/);
  assert.match(html, /src="src\/battle-scene\.js"/);
  assert.match(game, /scene: \[ExplorationScene, window\.AetherboundBattleScene\]/);
  assert.match(game, /getScene\("ExplorationScene"\)\.scene\.start\("BattlePrototypeScene"\)/);
  assert.match(game, /aetherboundBattleScene\?\.scene\.start\("ExplorationScene"\)/);
  assert.match(battleSceneSource, /class BattlePrototypeScene extends Phaser\.Scene/);
  assert.match(battleSceneSource, /this\.logic\.stepBattle/);
  assert.match(battleSceneSource, /queueAttack\(\)/);
  assert.match(battleSceneSource, /performAttack\(\)/);
  assert.match(battleSceneSource, /setPartyCommand\(memberId, type\)/);
  assert.match(battleSceneSource, /createBattleState\(this\.partyState\)/);
});


test("battle lanes clamp vertical movement and reject attacks outside lane tolerance", () => {
  let state = battleLogic.createBattleState();
  const initialY = state.player.y;
  state = battleLogic.stepBattle(state, { moveY: -1 }, 1000);
  assert.ok(state.player.y < initialY);
  assert.ok(state.player.y >= battleLogic.BATTLE_BOUNDS.minY);
  const top = battleLogic.stepBattle(state, { moveY: -1 }, 1000);
  assert.equal(top.player.y, battleLogic.BATTLE_BOUNDS.minY);
  const mismatch = battleLogic.createBattleState();
  mismatch.enemy = { ...mismatch.enemy, x: mismatch.player.x + 40, y: mismatch.player.y + battleLogic.COMBAT_RULES.verticalTolerance + 1, facing: -1 };
  const missed = battleLogic.stepBattle(mismatch, { attack: true }, 16);
  assert.equal(missed.enemy.hp, 100);
});

test("battle enemy aligns its lane before striking", () => {
  let state = battleLogic.createBattleState();
  state.enemy = { ...state.enemy, x: state.player.x + 40, y: state.player.y - 70, facing: -1, attackCooldown: 0 };
  const aligned = battleLogic.stepBattle(state, {}, 100);
  assert.ok(aligned.enemy.y > state.enemy.y);
  assert.equal(aligned.player.hp, 100);
});


test("dodge grants an evasion window and enemy telegraph delays its strike", () => {
  let state = battleLogic.createBattleState();
  state.enemy = { ...state.enemy, x: state.player.x + 40, facing: -1, attackCooldown: 0 };
  state = battleLogic.stepBattle(state, {}, 16);
  assert.equal(state.player.hp, 100);
  assert.ok(state.enemy.telegraphMs > 0);
  state = battleLogic.stepBattle(state, { dodge: true }, 100);
  assert.ok(state.player.dodgeMs > 0);
  for (let i = 0; i < 5; i++) state = battleLogic.stepBattle(state, {}, 100);
  assert.equal(state.player.hp, 100);
  assert.equal(state.enemy.telegraphMs, 0);
});

test("dodge cooldown blocks immediate reactivation", () => {
  let state = battleLogic.createBattleState();
  state = battleLogic.stepBattle(state, { dodge: true }, 16);
  const cooldown = state.player.dodgeCooldown;
  state = battleLogic.stepBattle(state, { dodge: true }, 16);
  assert.equal(state.player.dodgeCooldown, cooldown - 16);
  assert.equal(state.player.dodgeMs, battleLogic.COMBAT_RULES.playerDodgeDurationMs - 16);
});


test("battle hitbox and hurtbox geometry is separate from rendered actors", () => {
  const state = battleLogic.createBattleState();
  const attack = battleLogic.getAttackHitbox(state.player, battleLogic.COMBAT_RULES.playerRange);
  const hurt = battleLogic.getHurtbox({ ...state.enemy, x: state.player.x + 60 });
  assert.equal(battleLogic.intersectsAabb(attack, hurt), true);
  assert.equal(battleLogic.intersectsAabb(
    battleLogic.getAttackHitbox(state.player, 30), hurt
  ), false);
  const rearTarget = { ...state.enemy, x: state.player.x - 20 };
  assert.equal(battleLogic.inFrontAndRange(state.player, rearTarget, 78), false);
});


test("AUTO companions follow the leader while ATTACK companions pursue the enemy", () => {
  let autoParty = partyLogic.createPartyState();
  autoParty = partyLogic.recruitMember(autoParty, "test-auto").state;
  autoParty = partyLogic.setActiveParty(autoParty, ["kaelen", "test-auto"]).state;
  let autoState = battleLogic.createBattleState(autoParty);
  autoState.allies[0].x = 500;
  autoState = battleLogic.stepBattle(autoState, {}, 100);
  assert.ok(autoState.allies[0].x < 500, "AUTO should regroup toward Kaelen while the enemy is distant");

  let attackParty = partyLogic.setMemberCommand(autoParty, "test-auto", "ATTACK").state;
  let attackState = battleLogic.createBattleState(attackParty);
  attackState.allies[0].x = 500;
  attackState = battleLogic.stepBattle(attackState, {}, 100);
  assert.ok(attackState.allies[0].x > 500, "ATTACK should pursue the distant enemy");
});

test("active party companions execute attack and defend orders in battle simulation", () => {
  let party = partyLogic.createPartyState();
  party = partyLogic.recruitMember(party, "test-ally-01").state;
  party = partyLogic.recruitMember(party, "test-ally-02").state;
  party = partyLogic.setActiveParty(party,
    ["kaelen", "test-ally-01", "test-ally-02"]).state;
  party = partyLogic.setMemberCommand(party, "test-ally-01", "ATTACK").state;
  party = partyLogic.setMemberCommand(party, "test-ally-02", "DEFEND").state;

  let state = battleLogic.createBattleState(party);
  assert.equal(state.allies.length, 2);
  assert.deepEqual(state.allies.map(ally => ally.id), ["test-ally-01", "test-ally-02"]);
  assert.equal(state.partyCommands["test-ally-01"].type, "ATTACK");

  const enemyHp = state.enemy.hp;
  for (let i = 0; i < 35; i++) state = battleLogic.stepBattle(state, {}, 100);
  assert.ok(state.enemy.hp < enemyHp, "ATTACK companion should autonomously damage the enemy");

  let guarded = battleLogic.createBattleState(party);
  guarded = {
    ...guarded,
    enemy: { ...guarded.enemy, x: guarded.player.x + 40, facing: -1,
      attackCooldown: 0, telegraphMs: 50 }
  };
  const incoming = battleLogic.stepBattle(guarded, {}, 100);
  assert.equal(incoming.player.hp, 97, "DEFEND companion should reduce damage to Kaelen");
  assert.equal(incoming.allies.find(ally => ally.id === "test-ally-02").hp, 94,
    "defending companion should absorb its share of the strike");
});

test("party architecture enforces three active members and a fifteen-member roster", () => {
  let state = partyLogic.createPartyState();
  assert.deepEqual(state.roster, ["kaelen"]);
  assert.deepEqual(state.active, ["kaelen"]);
  for (let i = 1; i <= 14; i++) {
    const result = partyLogic.recruitMember(state, "ally-" + i);
    assert.equal(result.ok, true);
    state = result.state;
  }
  assert.equal(state.roster.length, 15);
  const full = partyLogic.recruitMember(state, "ally-overflow");
  assert.equal(full.ok, false);
  assert.equal(full.reason, "roster-full");
  const party = partyLogic.setActiveParty(state, ["kaelen", "ally-1", "ally-2"]);
  assert.equal(party.ok, true);
  assert.equal(party.state.active.length, 3);
  assert.equal(partyLogic.setActiveParty(state, ["kaelen", "ally-1", "ally-2", "ally-3"]).ok, false);
  assert.equal(partyLogic.setActiveParty(state, ["kaelen", "unknown"]).ok, false);
});

test("party tactical commands are restricted to active members and valid targets", () => {
  let state = partyLogic.createPartyState();
  state = partyLogic.recruitMember(state, "ally-1").state;
  state = partyLogic.setActiveParty(state, ["kaelen", "ally-1"]).state;
  const defend = partyLogic.setMemberCommand(state, "ally-1", "DEFEND");
  assert.equal(defend.ok, true);
  assert.equal(defend.state.commands["ally-1"].type, "DEFEND");
  const focus = partyLogic.setMemberCommand(defend.state, "ally-1", "FOCUS", "enemy-dummy");
  assert.equal(focus.state.commands["ally-1"].targetId, "enemy-dummy");
  assert.equal(partyLogic.setMemberCommand(state, "not-active", "ATTACK").reason, "member-not-active");
  assert.equal(partyLogic.setMemberCommand(state, "ally-1", "FOCUS").reason, "invalid-command");
});


test("party updates are immutable and reject malformed IDs or focus targets", () => {
  const original = partyLogic.createPartyState();
  const recruited = partyLogic.recruitMember(original, "  ally-immutable  ");
  assert.equal(recruited.ok, true);
  assert.deepEqual(original.roster, ["kaelen"]);
  assert.ok(recruited.state.roster.includes("ally-immutable"));
  assert.equal(partyLogic.recruitMember(recruited.state, "ally-immutable").reason, "already-recruited");
  assert.equal(partyLogic.recruitMember(original, "   ").reason, "invalid-id");

  const active = partyLogic.setActiveParty(recruited.state, ["kaelen", "ally-immutable"]);
  const invalidFocus = partyLogic.setMemberCommand(active.state, "ally-immutable", "FOCUS", "   ");
  assert.equal(invalidFocus.ok, false);
  assert.equal(invalidFocus.reason, "invalid-command");
  const focus = partyLogic.setMemberCommand(active.state, "ally-immutable", "FOCUS", " enemy-dummy ");
  assert.equal(focus.ok, true);
  assert.equal(focus.state.commands["ally-immutable"].targetId, "enemy-dummy");
  assert.equal(active.state.commands["ally-immutable"].type, "AUTO");
});


test("multi-enemy registry preserves selected-target aliases and waits for all enemies", () => {
  let state = battleLogic.createBattleState();
  assert.equal(state.enemies.length, 2);
  assert.equal(state.selectedTargetId, "enemy-dummy");
  assert.equal(state.enemy, state.enemies[0]);

  // Legacy integrations replacing state.enemy remain supported.
  state = { ...state, enemy: { ...state.enemy, hp: 0 } };
  state = battleLogic.stepBattle(state, {}, 16);
  assert.equal(state.enemy.hp, 0);
  assert.equal(state.enemies[0].hp, 0);
  assert.equal(state.result, null);

  // Selecting the second registry entry changes which enemy receives damage.
  state.selectedTargetId = "enemy-dummy-02";
  state.enemy = state.enemies[1];
  state.player = { ...state.player, x: state.enemy.x - 55, y: state.enemy.y, facing: 1, attackCooldown: 0 };
  state.enemy = { ...state.enemy, facing: -1, attackCooldown: 10000 };
  state = battleLogic.stepBattle(state, { attack: true }, 0);
  assert.equal(state.enemies[0].hp, 0);
  assert.equal(state.enemies[1].hp, 76);
  assert.equal(state.result, null);

  state.enemies[1] = { ...state.enemies[1], hp: 0 };
  state.enemy = state.enemies[1];
  state = battleLogic.stepBattle(state, {}, 16);
  assert.equal(state.result, "victory");
});

test("battle target selector is present and connected to scene target API", () => {
  assert.match(html, /id="battle-target"/);
  assert.match(html, /value="enemy-dummy-02"/);
  assert.match(battleSceneSource, /setTarget\(targetId\)/);
  assert.match(battleSceneSource, /selectedTargetId/);
});


test("both enemies run independent AI and the unselected enemy can strike once", () => {
  let state = battleLogic.createBattleState();
  state.player = { ...state.player, x: 500, y: 390 };
  state.enemies = state.enemies.map((enemy, index) => ({
    ...enemy, x: index === 0 ? 545 : 540, y: 390,
    facing: -1, attackCooldown: 0, telegraphMs: 0
  }));
  state.enemy = state.enemies[0];
  const initialHp = state.player.hp;
  for (let i = 0; i < 8; i++) state = battleLogic.stepBattle(state, {}, 100);
  assert.ok(state.enemies[0].attackCooldown > 0, "selected enemy must attack");
  assert.ok(state.enemies[1].attackCooldown > 0, "unselected enemy must attack independently");
  const expectedDamage = state.enemies.reduce((total, enemy) =>
    total + battleLogic.ENEMY_ARCHETYPES[enemy.archetype].damage, 0);
  assert.equal(state.player.hp, initialHp - expectedDamage,
    "each enemy resolves one strike using its own archetype damage");
  const hpAfterStrikes = state.player.hp;
  for (let i = 0; i < 8; i++) state = battleLogic.stepBattle(state, {}, 100);
  assert.equal(state.player.hp, hpAfterStrikes, "attack cooldown prevents duplicate damage");
});

test("enemy telegraphs remain independent and reset when target leaves range", () => {
  let state = battleLogic.createBattleState();
  state.player = { ...state.player, x: 600, y: 390 };
  state.enemies = state.enemies.map((enemy, index) => ({
    ...enemy, x: index === 0 ? 640 : 638, y: 390, facing: -1,
    attackCooldown: 0, telegraphMs: 0
  }));
  state.enemy = state.enemies[0];
  state = battleLogic.stepBattle(state, {}, 16);
  assert.ok(state.enemies.every(enemy => enemy.telegraphMs > 0),
    "both enemies should independently enter telegraph");
  state.player = { ...state.player, x: 300 };
  state = battleLogic.stepBattle(state, {}, 16);
  assert.ok(state.enemies.every(enemy => enemy.telegraphMs === 0),
    "telegraphs cancel when the player exits attack range");
});

test("Arc Pulse consumes energy, damages selected target, and enforces cooldown", () => {
  let state = battleLogic.createBattleState();
  state.player = { ...state.player, x: 540, y: state.enemy.y, facing: 1 };
  state.enemies = state.enemies.map((enemy, index) => index === 0
    ? { ...enemy, x: 660, facing: -1, attackCooldown: 10000 }
    : { ...enemy, attackCooldown: 10000 });
  state.enemy = state.enemies[0];
  state.allies = state.allies.map(ally => ({ ...ally, hp: ally.hp, attackCooldown: 10000 }));
  state = battleLogic.stepBattle(state, { skill: true }, 0);
  assert.equal(state.enemy.hp, 62);
  assert.equal(state.player.energy, 65);
  assert.equal(state.player.skillCooldownMs, abilityConfig.getAbility("arc-pulse").cooldownMs);

  state = battleLogic.stepBattle(state, { skill: true }, 0);
  assert.equal(state.enemy.hp, 62, "cooldown prevents repeated casts");
  assert.equal(state.player.energy, 65);

  for (let tick = 0; tick < 10; tick++) state = battleLogic.stepBattle(state, {}, 100);
  assert.ok(Math.abs(state.player.energy - 73) < 0.001, "energy regenerates over ten 100ms combat frames");
  assert.equal(state.player.skillCooldownMs, 2200);

  state.player = { ...state.player, energy: 20, skillCooldownMs: 0 };
  state = battleLogic.stepBattle(state, { skill: true }, 0);
  assert.equal(state.enemy.hp, 62, "insufficient energy prevents casting");
  assert.equal(state.player.energy, 20);
});

test("Arc Pulse controls and feedback are wired into the battle scene", () => {
  assert.match(html, /id="battle-energy"/);
  assert.match(html, /id="battle-energy-label"/);
  assert.match(html, /id="battle-skill"/);
  assert.match(battleSceneSource, /performSkill\(\)/);
  assert.match(battleSceneSource, /performAbility\("arc-pulse"\)/);
  assert.match(battleSceneSource, /const pulse = this\.add\.circle/);
  assert.match(battleSceneSource, /this\.abilities\.getAbility/);
  assert.match(battleSceneSource, /this\.combatEvents\.deriveCombatEvents/);
  assert.match(battleSceneSource, /this\.combatFeedback\.deriveCombatFeedback/);
  assert.match(game, /battle-skill/);
});

test("ability registry is immutable and validates energy, cooldown, target and range", () => {
  const ability = abilityConfig.getAbility("arc-pulse");
  assert.equal(ability.id, "arc-pulse");
  assert.equal(Object.isFrozen(ability), true);
  assert.equal(abilityConfig.getAbility("missing"), null);
  const player = { energy: 100, skillCooldownMs: 0 };
  const target = { hp: 100 };
  const inRange = () => true;
  assert.equal(abilityConfig.getAbilityStatus(player, target, ability, inRange).ok, true);
  assert.equal(abilityConfig.getAbilityStatus({ ...player, energy: 34 }, target, ability, inRange).reason, "insufficient-energy");
  assert.equal(abilityConfig.getAbilityStatus({ ...player, skillCooldownMs: 1 }, target, ability, inRange).reason, "cooldown");
  assert.equal(abilityConfig.getAbilityStatus(player, { hp: 0 }, ability, inRange).reason, "invalid-target");
  assert.equal(abilityConfig.getAbilityStatus(player, target, ability, () => false).reason, "out-of-range");
  assert.equal(abilityConfig.getAbilityStatus(player, target, null, inRange).reason, "unknown-ability");
});

test("battle logic casts registered abilities and preserves legacy Arc Pulse fields", () => {
  let state = battleLogic.createBattleState();
  const target = state.enemy;
  state.player = { ...state.player, x: target.x - 120, y: target.y, facing: 1 };
  state.enemies = state.enemies.map(enemy => enemy.id === target.id
    ? { ...enemy, facing: -1, attackCooldown: 10000 } : enemy);
  state.enemy = state.enemies.find(enemy => enemy.id === target.id);
  state = battleLogic.stepBattle(state, { abilityId: "arc-pulse" }, 0);
  assert.equal(state.enemy.hp, 62);
  assert.equal(state.player.energy, 65);
  assert.equal(state.player.skillCooldownMs, 3200);
  assert.equal(state.player.abilityCooldowns["arc-pulse"], 3200);
  const blocked = battleLogic.stepBattle(state, { abilityId: "arc-pulse" }, 0);
  assert.equal(blocked.enemy.hp, 62);
  assert.equal(blocked.player.energy, 65);
});

test("enemy aggro selects nearby living party members and damages only its acquired target", () => {
  let party = partyLogic.createPartyState();
  party = partyLogic.recruitMember(party, "test-ally-01").state;
  party = partyLogic.setActiveParty(party, ["kaelen", "test-ally-01"]).state;
  let state = battleLogic.createBattleState(party);
  state.player = { ...state.player, x: 500, y: 390 };
  state.allies = state.allies.map(ally => ({ ...ally, x: 320, y: 390, hp: 100 }));
  state.enemies = state.enemies.map((enemy, index) => index === 0
    ? { ...enemy, x: 300, y: 390, facing: 1, attackCooldown: 0, telegraphMs: 50 }
    : { ...enemy, hp: 0 });
  state.enemy = state.enemies[0];
  state = battleLogic.stepBattle(state, {}, 100);
  assert.equal(state.enemies[0].targetId, "test-ally-01");
  assert.equal(state.allies[0].hp, 91, "the acquired companion receives the strike");
  assert.equal(state.player.hp, 100, "Kaelen is not damaged by an attack aimed at a companion");
});

test("defend command increases aggro and target selection has hysteresis", () => {
  let party = partyLogic.createPartyState();
  party = partyLogic.recruitMember(party, "defender").state;
  party = partyLogic.setActiveParty(party, ["kaelen", "defender"]).state;
  party = partyLogic.setMemberCommand(party, "defender", "DEFEND").state;
  const player = { id: "player", x: 300, y: 390, hp: 100 };
  const defender = { id: "defender", x: 360, y: 390, hp: 100 };
  const enemy = { id: "enemy", x: 340, y: 390, targetId: "player" };
  assert.equal(battleLogic.selectEnemyTarget(enemy, player, [defender], party.commands).id, "defender");
  const farEnemy = { ...enemy, x: 200, targetId: "player" };
  assert.equal(battleLogic.selectEnemyTarget(farEnemy, player, [defender], {}).id, "player");
  const deadDefender = { ...defender, hp: 0 };
  assert.equal(battleLogic.selectEnemyTarget(enemy, player, [deadDefender], party.commands).id, "player");
});

test("enemy target selection pressures exposed party members but respects ordered defenders", () => {
  const player = { id: "player", x: 300, y: 390, hp: 100, guarding: false };
  const ally = { id: "ally", x: 330, y: 390, hp: 100, guarding: false };
  const enemy = { id: "enemy", x: 350, y: 390, targetId: "player" };

  assert.equal(battleLogic.selectEnemyTarget(enemy, player, [ally], {}).id, "player",
    "hysteresis keeps the current target when the alternatives are close");
  assert.equal(battleLogic.selectEnemyTarget(enemy, { ...player, guarding: true }, [ally], {}).id, "ally",
    "a guarded player is less attractive than a nearby exposed companion");
  assert.equal(battleLogic.selectEnemyTarget(enemy, { ...player, guarding: true },
    [{ ...ally, guarding: true }], {}).id, "player",
    "when every candidate is guarded, the current target remains stable");
  assert.equal(battleLogic.selectEnemyTarget(enemy, { ...player, guarding: true },
    [{ ...ally, guarding: true }], { ally: { type: "DEFEND" } }).id, "ally",
    "an explicitly ordered defender continues to draw enemy aggro");
});

test("selected enemy auto-advances after defeat so companions keep attacking living targets", () => {
  let party = partyLogic.createPartyState();
  party = partyLogic.recruitMember(party, "test-ally-01").state;
  party = partyLogic.setActiveParty(party, ["kaelen", "test-ally-01"]).state;
  let state = battleLogic.createBattleState(party);
  state.player = { ...state.player, x: 300, y: 390, facing: 1, attackCooldown: 0 };
  state.allies = state.allies.map(ally => ({
    ...ally, x: 460, y: 390, facing: 1, attackCooldown: 0
  }));
  state.enemies = state.enemies.map((enemy, index) => index === 0
    ? { ...enemy, x: 360, y: 390, hp: 1, attackCooldown: 10000, telegraphMs: 0 }
    : { ...enemy, x: 520, y: 390, hp: 100, attackCooldown: 10000, telegraphMs: 0 });
  state.enemy = state.enemies[0];

  const next = battleLogic.stepBattle(state, { attack: true }, 0);

  assert.equal(next.enemies[0].hp, 0, "the selected enemy is defeated by Kaelen's strike");
  assert.equal(next.selectedTargetId, "enemy-dummy-02",
    "selection advances to the next living enemy immediately");
  assert.equal(next.enemy.id, "enemy-dummy-02",
    "the compatibility enemy alias follows the new selection");
  assert.equal(next.enemies[1].hp, 88,
    "the companion continues its AUTO attack against the newly selected living enemy");
  assert.equal(state.enemies[0].hp, 1, "the previous snapshot remains immutable");
  assert.equal(state.enemies[1].hp, 100, "the previous target snapshot remains immutable");
});

test("each enemy can acquire a different party target during the same combat step", () => {
  let party = partyLogic.createPartyState();
  party = partyLogic.recruitMember(party, "test-ally-01").state;
  party = partyLogic.setActiveParty(party, ["kaelen", "test-ally-01"]).state;
  party = partyLogic.setMemberCommand(party, "test-ally-01", "DEFEND").state;
  let state = battleLogic.createBattleState(party);
  state.player = { ...state.player, x: 300, y: 390, hp: 100 };
  state.allies = state.allies.map(ally => ({ ...ally, x: 700, y: 390, hp: 100 }));
  state.enemies = state.enemies.map((enemy, index) => ({
    ...enemy,
    x: index === 0 ? 310 : 690,
    y: 390,
    facing: index === 0 ? -1 : 1,
    attackCooldown: 0,
    telegraphMs: 50
  }));
  state.enemy = state.enemies[0];
  state = battleLogic.stepBattle(state, {}, 100);
  assert.equal(state.enemies[0].targetId, "player-dummy");
  assert.equal(state.enemies[1].targetId, "test-ally-01");
  assert.equal(state.player.hp, 91, "first enemy attacks Kaelen");
  assert.equal(state.allies[0].hp, 88, "Bruiser deals its archetype damage to its companion target");
});

test("enemy archetypes approach at distinct speeds and engage at distinct ranges", () => {
  let state = battleLogic.createBattleState();
  state.player = { ...state.player, x: 500, y: 390 };
  state.allies = [];
  state.enemies = state.enemies.map((enemy, index) => ({
    ...enemy, x: index === 0 ? 620 : 700, y: 390,
    attackCooldown: 0, telegraphMs: 0
  }));
  state.enemy = state.enemies[0];

  const moved = battleLogic.stepBattle(state, {}, 100);
  assert.equal(moved.enemies[0].x, 611.8,
    "Raider should close distance at 82 units per second");
  assert.equal(moved.enemies[1].x, 693.8,
    "Bruiser should close distance more deliberately at 62 units per second");

  const near = {
    ...state,
    enemies: state.enemies.map((enemy, index) => ({
      ...enemy, x: index === 0 ? 560 : 560, attackCooldown: 0, telegraphMs: 0
    }))
  };
  near.enemy = near.enemies[0];
  const engaged = battleLogic.stepBattle(near, {}, 0);
  assert.equal(engaged.enemies[0].telegraphMs, 0,
    "Raider must close further before entering attack range");
  assert.equal(engaged.enemies[1].telegraphMs, 680,
    "Bruiser can begin its heavier wind-up from a wider distance");
});

test("enemy archetypes use their own movement speed while correcting lane position", () => {
  let state = battleLogic.createBattleState();
  state.player = { ...state.player, x: 500, y: 430 };
  state.allies = [];
  state.enemies = state.enemies.map((enemy, index) => ({
    ...enemy, x: index === 0 ? 540 : 540, y: 390,
    attackCooldown: 0, telegraphMs: 0
  }));
  state.enemy = state.enemies[0];

  const moved = battleLogic.stepBattle(state, {}, 100);
  assert.equal(moved.enemies[0].y, 398.2,
    "Raider should correct its lane at 82 units per second");
  assert.equal(moved.enemies[1].y, 396.2,
    "Bruiser should correct its lane at 62 units per second");
});

test("enemy reacquires a living party member when its current target dies", () => {
  const player = { id: "player", x: 300, y: 390, hp: 100 };
  const ally = { id: "ally", x: 340, y: 390, hp: 0 };
  const enemy = { id: "enemy", x: 330, y: 390, targetId: "ally" };
  assert.equal(battleLogic.selectEnemyTarget(enemy, player, [ally], {}).id, "player");
});

test("enemy reacquires and attacks a living party member after its current target dies", () => {
  let party = partyLogic.createPartyState();
  party = partyLogic.recruitMember(party, "test-ally-01").state;
  party = partyLogic.setActiveParty(party, ["kaelen", "test-ally-01"]).state;
  let state = battleLogic.createBattleState(party);
  state.player = { ...state.player, x: 300, y: 390, hp: 100 };
  state.allies = state.allies.map(ally => ({ ...ally, x: 700, y: 390, hp: 0 }));
  state.enemies = state.enemies.map((enemy, index) => index === 0
    ? { ...enemy, x: 340, y: 390, targetId: "test-ally-01",
        facing: -1, attackCooldown: 0, telegraphMs: 50 }
    : { ...enemy, hp: 0, telegraphMs: 0 });
  state.enemy = state.enemies[0];

  state = battleLogic.stepBattle(state, {}, 100);

  assert.equal(state.enemies[0].targetId, "player-dummy");
  assert.equal(state.player.hp, 91, "the living player receives the reacquired strike");
  assert.equal(state.allies[0].hp, 0, "the defeated companion remains untouched");
});

test("enemy clears its target and telegraph when every party member is defeated", () => {
  let party = partyLogic.createPartyState();
  party = partyLogic.recruitMember(party, "test-ally-01").state;
  party = partyLogic.setActiveParty(party, ["kaelen", "test-ally-01"]).state;
  let state = battleLogic.createBattleState(party);
  state.player = { ...state.player, hp: 0 };
  state.allies = state.allies.map(ally => ({ ...ally, hp: 0 }));
  state.enemies = state.enemies.map((enemy, index) => index === 0
    ? { ...enemy, targetId: "player-dummy", telegraphMs: 180 }
    : { ...enemy, hp: 0 });
  state.enemy = state.enemies[0];

  state = battleLogic.stepBattle(state, {}, 100);

  assert.equal(state.enemies[0].targetId, null);
  assert.equal(state.enemies[0].telegraphMs, 0);
  assert.equal(state.result, "defeat");
});

test("battle scene renders aggro markers for threatened party members", () => {
  assert.match(battleSceneSource, /this\.aggroLabels =/);
  assert.match(battleSceneSource, /enemy\.targetId === entry\.id/);
  assert.match(battleSceneSource, /TARGET/);
});


const assetRegistry = require("../public/src/asset-registry.js");

test("asset registry loads package manifests and exposes only integrated assets", async () => {
  const manifest = {
    schema_version: 1,
    package_id: "aetherbound.characters",
    package_version: "1.2.0",
    runtime_root: "public/assets/characters",
    assets: [
      { asset_id: "actor.test.ready", path: "test/actor.png", kind: "sprite", status: "integrated" },
      { asset_id: "actor.test.pending", path: "test/pending.png", kind: "sprite", status: "approved" }
    ]
  };
  const registry = assetRegistry.createAssetRegistry({
    baseUrl: "/",
    manifests: ["assets/characters/manifest.json"],
    fetch: async url => ({
      ok: true,
      json: async () => {
        assert.equal(url, "/assets/characters/manifest.json");
        return manifest;
      }
    })
  });
  assert.equal(registry.isLoaded(), false);
  await registry.load();
  assert.equal(registry.isLoaded(), true);
  assert.equal(registry.get("actor.test.ready").package_id, "aetherbound.characters");
  assert.equal(registry.resolve("actor.test.ready"), "/assets/characters/test/actor.png");
  assert.equal(registry.get("actor.test.pending"), null);
  assert.equal(registry.resolve("actor.missing"), null);
  assert.equal(registry.list().length, 2);
  assert.equal(registry.list({ status: "integrated" }).length, 1);
  await registry.load();
  assert.equal(registry.list().length, 2);
});

test("asset registry rejects unsafe paths, invalid manifests and duplicate IDs", () => {
  const registry = assetRegistry.createAssetRegistry({ fetch: async () => ({ ok: true, json: async () => ({}) }) });
  const base = {
    schema_version: 1,
    package_id: "aetherbound.characters",
    package_version: "1.0.0",
    runtime_root: "public/assets/characters",
    assets: []
  };
  assert.throws(() => assetRegistry.validateManifest({
    ...base,
    assets: [{ asset_id: "actor.bad", path: "../outside.png", kind: "sprite", status: "integrated" }]
  }), /unsafe segment/);
  registry.registerManifest({
    ...base,
    assets: [{ asset_id: "actor.unique", path: "one.png", kind: "sprite", status: "proposed" }]
  });
  assert.throws(() => registry.registerManifest({
    ...base,
    package_id: "aetherbound.enemies",
    assets: [{ asset_id: "actor.unique", path: "two.png", kind: "sprite", status: "proposed" }]
  }), /Duplicate asset_id/);
});

test("asset registry rejects URL-normalized and encoded traversal paths", () => {
  const base = {
    schema_version: 1, package_id: "aetherbound.paths", package_version: "1.0.0",
    runtime_root: "public/assets/characters", assets: []
  };
  for (const unsafe of ["%2e%2e/secret.png", "%2E%2E/secret.png", "nested%2f..%2fsecret.png", "bad%", "image.png?x=1", "image.png#fragment"]) {
    assert.throws(() => assetRegistry.validateManifest({
      ...base, assets: [{ asset_id: "asset.test", path: unsafe, kind: "image", status: "proposed" }]
    }), /unsafe|URL delimiters/);
  }
});

test("asset registry rejects duplicate package IDs across fetched manifests atomically", async () => {
  const manifest = {
    schema_version: 1, package_id: "aetherbound.duplicate", package_version: "1.0.0",
    runtime_root: "public/assets/characters", assets: []
  };
  const registry = assetRegistry.createAssetRegistry({
    manifests: ["assets/one/manifest.json", "assets/two/manifest.json"],
    fetch: async () => ({ ok: true, json: async () => manifest })
  });
  await assert.rejects(registry.load(), /Duplicate package_id/);
  assert.equal(registry.isLoaded(), false);
  assert.equal(registry.list().length, 0);
});

test("asset registry enforces package ID uniqueness for direct registration", () => {
  const registry = assetRegistry.createAssetRegistry({ manifests: [] });
  const base = {
    schema_version: 1, package_id: "aetherbound.unique", package_version: "1.0.0",
    runtime_root: "public/assets/characters", assets: []
  };
  assert.equal(registry.registerManifest(base), 0);
  assert.throws(() => registry.registerManifest({
    ...base, assets: [{ asset_id: "actor.second", path: "second.png", kind: "sprite", status: "proposed" }]
  }), /Duplicate package_id/);
  assert.equal(registry.list().length, 0);
});

test("npm lockfile pins every dependency to HTTPS npm registry with SHA-512 integrity", () => {
  const manifest = JSON.parse(fs.readFileSync("package.json", "utf8"));
  const lock = JSON.parse(fs.readFileSync("package-lock.json", "utf8"));
  assert.equal(lock.lockfileVersion, 3);
  assert.deepEqual(lock.packages[""].devDependencies, manifest.devDependencies);
  const entries = Object.entries(lock.packages).filter(([path]) => path.startsWith("node_modules/"));
  assert.ok(entries.length > 0, "lockfile must contain installed packages");
  for (const [path, dependency] of entries) {
    assert.ok(dependency.version, `${path} must pin a version`);
    assert.match(dependency.resolved || "", /^https:\/\/registry\.npmjs\.org\//, `${path} must resolve from the npm registry over HTTPS`);
    assert.match(dependency.integrity || "", /^sha512-[A-Za-z0-9+/]+=*$/, `${path} must include SHA-512 integrity`);
  }
});

test("optional asset runtime scripts load after the registry and before gameplay", () => {
  const registryScript = html.indexOf('src="src/asset-registry.js"');
  const adaptersScript = html.indexOf('src="src/asset-adapters.js"');
  const phaserAdaptersScript = html.indexOf('src="src/phaser-asset-adapters.js"');
  const runtimeScript = html.indexOf('src="src/asset-runtime.js"');
  const gameScript = html.indexOf('src="src/main.js"');
  assert.ok(registryScript >= 0 && adaptersScript > registryScript);
  assert.ok(phaserAdaptersScript > adaptersScript);
  assert.ok(runtimeScript > phaserAdaptersScript && gameScript > runtimeScript);
  assert.match(game, /AetherboundAssetRuntimeReady\s*=\s*typeof assetRuntimeApi\?\.initialize/);
  assert.match(game, /Promise\.resolve\(\)\s*\.then\(\(\) => assetRuntimeApi\.initialize\(\)\)/);
  assert.match(game, /Asset runtime API is unavailable/);
  assert.match(game, /procedural fallback remains active/);
});

test("visual manifest template documents Phaser spritesheet animation metadata", () => {
  const template = JSON.parse(fs.readFileSync("VISUAL_ASSET_MANIFEST_TEMPLATE.json", "utf8"));
  const asset = template.assets[0];
  assert.match(asset.kind, /spritesheet/);
  assert.ok(Number.isInteger(asset.frame.count) && asset.frame.count > 0);
  assert.ok(Array.isArray(asset.animations.idle.frames));
  assert.ok(Number.isFinite(asset.animations.idle.frameRate));
  assert.ok(Number.isInteger(asset.animations.idle.repeat));
});

test("Cloudflare Workers preview configuration is explicit", () => {
  const config = JSON.parse(fs.readFileSync("wrangler.jsonc", "utf8"));
  assert.deepEqual(config.previews, {});
  assert.equal(config.assets.directory, "./public");
});


test("combat feedback maps pure events to deterministic audio and visual descriptions", () => {
  const events = [
    { type: "player-attack" },
    { type: "enemy-hit", targetId: "enemy-a", damage: 12 },
    { type: "ability-cast", abilityId: "arc-pulse", targetId: "enemy-b",
      cues: [{ frequency: 320, duration: 0.2, wave: "sine" }] },
    { type: "battle-end", result: "victory" }
  ];
  const feedback = combatFeedback.deriveCombatFeedback(events);
  assert.deepEqual(feedback.visualEffects, [
    { type: "ability-pulse", abilityId: "arc-pulse", targetId: "enemy-b" }
  ]);
  assert.deepEqual(feedback.audioCues, [
    { frequency: 185, duration: 0.11, wave: "sawtooth", bus: "sfx" },
    { frequency: 420, duration: 0.07, wave: "triangle", bus: "sfx" },
    { frequency: 105, duration: 0.16, wave: "square", bus: "sfx" },
    { frequency: 320, duration: 0.2, wave: "sine", bus: "sfx" },
    { frequency: 880, duration: 0.24, wave: "sine", bus: "sfx" }
  ]);
  assert.deepEqual(combatFeedback.deriveCombatFeedback([
    { type: "battle-end", result: "defeat" }
  ]).audioCues, [
    { frequency: 120, duration: 0.28, wave: "sawtooth", bus: "sfx" }
  ]);
  assert.deepEqual(events[2].cues, [{ frequency: 320, duration: 0.2, wave: "sine" }],
    "feedback derivation must not mutate source events");
});

test("battle scene delegates feedback mapping to the pure presentation module", () => {
  assert.ok(html.includes('src="src/combat-feedback.js"'));
  assert.ok(html.indexOf('src="src/combat-feedback.js"') <
    html.indexOf('src="src/battle-scene.js"'));
  assert.match(battleSceneSource, /this\.combatFeedback\.deriveCombatFeedback/);
  assert.equal(battleSceneSource.includes("const cues = {"), false);
});


test("battle scene renders floating damage labels from resolved combat events", () => {
  assert.match(battleSceneSource, /\["enemy-hit", "player-hit", "ally-hit"\]\.includes\(event\.type\)/);
  assert.match(battleSceneSource, /"-" \+ event\.damage/);
  assert.match(battleSceneSource, /onComplete: \(\) => label\.destroy\(\)/);
});


test("combat events report damage received by active companions", () => {
  const previous = {
    player: { hp: 100, attackMs: 0, attackCooldown: 0, dodgeMs: 0, dodgeCooldown: 0, guarding: false },
    enemies: [{ id: "enemy-a", hp: 100, telegraphMs: 0 }],
    allies: [{ id: "ally-a", hp: 100 }],
    result: null
  };
  const current = {
    ...previous,
    player: { ...previous.player },
    enemies: [{ ...previous.enemies[0] }],
    allies: [{ id: "ally-a", hp: 73 }]
  };
  const events = require("../public/src/combat-events.js").deriveCombatEvents(previous, current);
  assert.deepEqual(events.filter(event => event.type === "ally-hit"), [
    { type: "ally-hit", targetId: "ally-a", damage: 27 }
  ]);
});

test("battle scene renders companion damage feedback with its own target lookup and color", () => {
  assert.match(battleSceneSource, /"ally-hit"/);
  assert.match(battleSceneSource, /this\.state\.allies\.find\(ally => ally\.id === event\.targetId\)/);
  assert.match(battleSceneSource, /event\.type === "ally-hit" \? "#ffd58a"/);
});


test("combo chain escalates damage, expires cleanly, and resets after a finisher or miss", () => {
  let combo = comboSystem.createComboState();
  const first = comboSystem.resolveComboHit(combo, true);
  assert.equal(first.stage, 1);
  assert.equal(first.damage, 24);
  combo = first.state;
  const second = comboSystem.resolveComboHit(combo, true);
  assert.equal(second.stage, 2);
  assert.equal(second.damage, 32);
  combo = second.state;
  const third = comboSystem.resolveComboHit(combo, true);
  assert.equal(third.stage, 3);
  assert.equal(third.damage, 44);
  assert.equal(third.finisher, true);
  assert.equal(third.state.count, 0);
  assert.equal(third.state.windowMs, 0);
  const afterFinisher = comboSystem.resolveComboHit(third.state, true);
  assert.equal(afterFinisher.stage, 1);
  const missed = comboSystem.resolveComboHit(second.state, false);
  assert.equal(missed.state.count, 0);
  assert.equal(missed.damage, 0);
  assert.equal(comboSystem.tickCombo(second.state, 900).stage, 0);
  assert.equal(second.state.count, 2, "combo resolution must not mutate its input");
});

test("battle logic applies combo-scaled damage only to landed player melee hits", () => {
  let state = battleLogic.createBattleState();
  state.player = { ...state.player, x: 500, y: 390, facing: 1 };
  state.enemies = state.enemies.map((enemy, index) => index === 0
    ? { ...enemy, x: 560, y: 390, facing: -1, attackCooldown: 10000 }
    : { ...enemy, hp: 0, attackCooldown: 10000 });
  state.enemy = state.enemies[0];
  state = battleLogic.stepBattle(state, { attack: true }, 0);
  assert.equal(state.enemy.hp, 76);
  assert.equal(state.player.combo.stage, 1);
  for (let i = 0; i < 5; i++) state = battleLogic.stepBattle(state, {}, 100);
  state = battleLogic.stepBattle(state, { attack: true }, 0);
  assert.equal(state.enemy.hp, 44);
  assert.equal(state.player.combo.stage, 2);
  for (let i = 0; i < 5; i++) state = battleLogic.stepBattle(state, {}, 100);
  state = battleLogic.stepBattle(state, { attack: true }, 0);
  assert.equal(state.enemy.hp, 0);
  assert.equal(state.player.combo.stage, 3);
  assert.equal(state.result, "victory");
});

 
test("enemy telegraph is locked to its target and restarts when aggro changes", () => {
  let state = battleLogic.createBattleState();
  state.player = { ...state.player, x: 600, y: 390, guarding: false };
  state.allies = [{
    ...battleLogic.createBattleState({ active: ["test-defender"] }).allies[0],
    id: "test-defender", x: 535, y: 390, hp: 100
  }];
  state.partyCommands = { "test-defender": { type: "DEFEND" } };
  state.enemies = state.enemies.map((enemy, index) => index === 0
    ? { ...enemy, x: 545, y: 390, facing: -1, attackCooldown: 0,
        telegraphMs: 120, telegraphTargetId: "player-dummy" }
    : { ...enemy, hp: 0, attackCooldown: 10000 });
  state.enemy = state.enemies[0];

  state = battleLogic.stepBattle(state, {}, 16);
  assert.equal(state.enemy.targetId, "test-defender",
    "DEFEND aggro can redirect the enemy to the companion");
  assert.equal(state.enemy.telegraphTargetId, "test-defender");
  assert.equal(state.enemy.telegraphMs, battleLogic.ENEMY_ARCHETYPES.raider.telegraphMs,
    "retargeting restarts the complete telegraph instead of inheriting the old wind-up");
  assert.equal(state.player.hp, 100);
  assert.equal(state.allies[0].hp, 100,
    "the newly targeted defender receives a reaction window before damage");

  state = battleLogic.stepBattle(state, {}, 100);
  assert.equal(state.enemy.telegraphTargetId, "test-defender");
  assert.equal(state.enemy.telegraphMs, 320);
  assert.equal(state.allies[0].hp, 100);

  for (let tick = 0; tick < 4; tick++) state = battleLogic.stepBattle(state, {}, 100);
  assert.equal(state.enemy.telegraphMs, 0);
  assert.equal(state.enemy.telegraphTargetId, null);
  assert.equal(state.allies[0].hp, 91,
    "damage resolves only after the target-specific telegraph completes");
});

test("Aether Break staggers enemies and interrupts telegraphs", () => {
  let state = battleLogic.createBattleState();
  const targetId = state.enemy.id;
  state.player = { ...state.player, x: 540, y: 390, facing: 1 };
  state.enemies = state.enemies.map((enemy, index) => index === 0
    ? { ...enemy, x: 600, y: 390, hp: 100, facing: -1, attackCooldown: 0, telegraphMs: 180 }
    : { ...enemy, hp: 0, attackCooldown: 10000 });
  state.enemy = state.enemies[0];
  state = battleLogic.stepBattle(state, { abilityId: "aether-break" }, 0);
  assert.equal(state.enemy.hp, 46);
  assert.equal(state.enemy.staggerMs, 900);
  assert.equal(state.enemy.telegraphMs, 0);
  const interrupted = battleLogic.stepBattle(state, {}, 100);
  assert.equal(interrupted.enemy.staggerMs, 800);
  assert.equal(interrupted.enemy.telegraphMs, 0);
  assert.equal(interrupted.enemy.hp, 46);
  const events = require("../public/src/combat-events.js").deriveCombatEvents(
    { ...state, enemies: [{ ...state.enemy, staggerMs: 0 }, ...state.enemies.slice(1)] },
    state
  );
  assert.ok(events.some(event => event.type === "enemy-staggered" &&
    event.targetId === targetId && event.durationMs === 900));
});


test("enemy archetypes expose distinct telegraph, recovery, and damage profiles", () => {
  let state = battleLogic.createBattleState();
  assert.deepEqual(state.enemies.map(enemy => enemy.archetype), ["raider", "bruiser"]);
  assert.deepEqual(battleLogic.ENEMY_ARCHETYPES.raider, {
    telegraphMs: 420, cooldownMs: 1050, attackMs: 240, damage: 9,
    movementSpeed: 82, attackRange: 54
  });
  assert.deepEqual(battleLogic.ENEMY_ARCHETYPES.bruiser, {
    telegraphMs: 680, cooldownMs: 1450, attackMs: 320, damage: 12,
    movementSpeed: 62, attackRange: 68
  });

  state.player = { ...state.player, x: 500, y: 390 };
  state.allies = state.allies.map(ally => ({ ...ally, hp: 0 }));
  state.enemies = state.enemies.map((enemy, index) => ({
    ...enemy, x: index === 0 ? 545 : 540, y: 390,
    facing: -1, attackCooldown: 0, telegraphMs: 0
  }));
  state.enemy = state.enemies[0];

  state = battleLogic.stepBattle(state, {}, 0);
  assert.deepEqual(state.enemies.map(enemy => enemy.telegraphMs), [420, 680]);
  for (let tick = 0; tick < 5; tick++) state = battleLogic.stepBattle(state, {}, 100);
  assert.equal(state.enemies[0].attackCooldown, 1050);
  assert.equal(state.enemies[1].telegraphMs, 180);
  assert.equal(state.player.hp, 91);

  state = battleLogic.stepBattle(state, {}, 100);
  assert.equal(state.enemies[1].telegraphMs, 80);
  state = battleLogic.stepBattle(state, {}, 100);
  assert.equal(state.enemies[1].attackCooldown, 1450);
  assert.equal(state.enemies[1].attackMs, 320);
  assert.equal(state.player.hp, 79);
});


test("combat events distinguish a successful dodge from a defensive input", () => {
  const previous = {
    player: { id: "player", hp: 100, attackMs: 0, attackCooldown: 0,
      dodgeMs: 0, dodgeCooldown: 900, guarding: false, abilityCooldowns: {} },
    enemies: [{ id: "raider", hp: 100, telegraphMs: 180, telegraphTargetId: "player" }],
    allies: [], result: null
  };
  const dodged = { ...previous,
    player: { ...previous.player, dodgeMs: 420 },
    enemies: [{ ...previous.enemies[0], telegraphMs: 0, attackMs: 240, telegraphTargetId: null }] };
  assert.deepEqual(combatEvents.deriveCombatEvents(previous, dodged, { dodge: true })
    .filter(event => event.type === "player-dodge-success"), [{ type: "player-dodge-success" }]);
  const merelyStarted = { ...previous, player: { ...previous.player, dodgeMs: 420 } };
  assert.equal(combatEvents.deriveCombatEvents(previous, merelyStarted, { dodge: true })
    .some(event => event.type === "player-dodge-success"), false);
});

test("combat events report guarded hits and companion interception separately", () => {
  const previous = {
    player: { id: "player", hp: 100, attackMs: 0, attackCooldown: 0,
      dodgeMs: 0, dodgeCooldown: 0, guarding: false, abilityCooldowns: {} },
    enemies: [{ id: "raider", hp: 100, telegraphMs: 180, telegraphTargetId: "player" }],
    allies: [{ id: "defender", hp: 100 }], result: null
  };
  const current = { ...previous,
    player: { ...previous.player, hp: 99, guarding: true },
    allies: [{ id: "defender", hp: 94 }],
    enemies: [{ ...previous.enemies[0], telegraphMs: 0, telegraphTargetId: null }] };
  const events = combatEvents.deriveCombatEvents(previous, current);
  assert.ok(events.some(event => event.type === "player-guarded-hit" && event.damage === 1));
  assert.ok(events.some(event => event.type === "ally-intercepted-hit" && event.damage === 6));
});

test("defensive outcomes map to distinct audio cues and scene labels", () => {
  const feedback = combatFeedback.deriveCombatFeedback([
    { type: "player-dodge-success" }, { type: "player-guarded-hit" },
    { type: "ally-intercepted-hit" }
  ]);
  assert.equal(feedback.audioCues.length, 3);
  assert.ok(feedback.audioCues.every(cue => cue.bus === "sfx"));
  assert.match(battleSceneSource, /DODGE!/);
  assert.match(battleSceneSource, /GUARDED!/);
  assert.match(battleSceneSource, /GUARD INTERCEPT!/);
});
