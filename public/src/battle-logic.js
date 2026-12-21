(function (root) {
  const ABILITIES = root.AetherboundAbilities || (typeof require === "function" ? require("./ability-config.js") : null);
  const COMBAT_ACTIONS = root.AetherboundCombatActions || (typeof require === "function" ? require("./combat-actions.js") : null);
  const BATTLE_BOUNDS = Object.freeze({ minX: 64, maxX: 896, minY: 350, maxY: 430, groundY: 390 });
  const COMBAT_RULES = Object.freeze({
    playerSpeed: 220,
    enemySpeed: 82,
    playerDamage: 24,
    enemyDamage: 9,
    playerRange: 78,
    enemyRange: 54,
    verticalTolerance: 34,
    playerCooldownMs: 420,
    enemyCooldownMs: 1050,
    enemyTelegraphMs: 420,
    playerDodgeCooldownMs: 900,
    playerDodgeDurationMs: 520,
    guardMultiplier: 0.35,
    allySpeed: 150,
    allyDamage: 12,
    allyRange: 72,
    allyCooldownMs: 760,
    allyGuardShare: 0.65,
    enemyTargetSwitchMargin: 28,
    defenderAggroRange: 115,
    defenderAggroBonus: 40,
    maxEnergy: 100,
    energyRegenPerSecond: 8,
    skillCost: 35,
    skillDamage: 38,
    skillRange: 170,
    skillCooldownMs: 3200
  });

  function makeCombatant(id, side, x, hp, speed) {
    return { id, side, x, y: BATTLE_BOUNDS.groundY, hp, maxHp: hp, speed,
      facing: side === "enemy" ? -1 : 1, attackCooldown: 0, attackMs: 0, hitFlash: 0, guarding: false,
      dodgeCooldown: 0, dodgeMs: 0, telegraphMs: 0 };
  }

  function createBattleState(partyState = null) {
    const activeIds = Array.isArray(partyState?.active)
      ? partyState.active.filter(id => id !== "kaelen").slice(0, 2) : [];
    const allies = activeIds.map((id, index) =>
      makeCombatant(id, "ally", 220 - index * 64, 100, COMBAT_RULES.allySpeed));
    const state = {
      elapsedMs: 0, result: null, partyLeaderId: "kaelen",
      partyCommands: { ...(partyState?.commands || {}) },
      player: makeCombatant("player-dummy", "player", 300, 100, COMBAT_RULES.playerSpeed),
      allies, selectedTargetId: "enemy-dummy",
      enemies: [
        makeCombatant("enemy-dummy", "enemy", 660, 100, COMBAT_RULES.enemySpeed),
        makeCombatant("enemy-dummy-02", "enemy", 790, 100, COMBAT_RULES.enemySpeed)
      ],
      enemy: null
    };
    state.player.energy = COMBAT_RULES.maxEnergy;
    state.player.maxEnergy = COMBAT_RULES.maxEnergy;
    state.player.skillCooldownMs = 0;
    state.player.abilityCooldowns = { "arc-pulse": 0 };
    state.enemy = state.enemies[0];
    return state;
  }

  // Geometry is independent from Phaser display objects: gameplay tests use
  // these boxes, while character art can change without changing combat rules.
  function getHurtbox(actor) {
    return { left: actor.x - 16, right: actor.x + 16,
      top: actor.y - 82, bottom: actor.y - 8 };
  }

  function getAttackHitbox(attacker, range) {
    return attacker.facing >= 0
      ? { left: attacker.x + 8, right: attacker.x + range,
          top: attacker.y - 70, bottom: attacker.y - 20 }
      : { left: attacker.x - range, right: attacker.x - 8,
          top: attacker.y - 70, bottom: attacker.y - 20 };
  }

  function intersectsAabb(a, b) {
    return a.left <= b.right && a.right >= b.left &&
      a.top <= b.bottom && a.bottom >= b.top;
  }

  function inFrontAndRange(attacker, target, range) {
    const dx = (target.x - attacker.x) * attacker.facing;
    if (dx < 0 || dx > range ||
        Math.abs(target.y - attacker.y) > COMBAT_RULES.verticalTolerance) return false;
    return intersectsAabb(getAttackHitbox(attacker, range), getHurtbox(target));
  }


  function selectEnemyTarget(enemy, player, allies, commands = {}) {
    const candidates = [player, ...(allies || [])].filter(actor => actor && actor.hp > 0);
    if (!candidates.length) return null;
    const score = actor => {
      const dx = Math.abs(actor.x - enemy.x);
      const dy = Math.abs(actor.y - enemy.y);
      let value = dx + dy * 1.4;
      if (actor.id === player.id) value -= 20;
      if (actor.id !== player.id && commands[actor.id]?.type === "DEFEND" &&
          dx <= COMBAT_RULES.defenderAggroRange &&
          dy <= COMBAT_RULES.verticalTolerance + 20) value -= COMBAT_RULES.defenderAggroBonus;
      return value;
    };
    const current = candidates.find(actor => actor.id === enemy.targetId);
    const best = candidates.reduce((chosen, actor) => score(actor) < score(chosen) ? actor : chosen, candidates[0]);
    if (!current) return best;
    return score(best) + COMBAT_RULES.enemyTargetSwitchMargin < score(current) ? best : current;
  }

  function stepBattle(previous, input = {}, deltaMs = 16) {
    if (previous.result) return previous;
    const dt = Math.max(0, Math.min(100, Number.isFinite(deltaMs) ? deltaMs : 0));
    const state = {
      elapsedMs: previous.elapsedMs + dt,
      result: null,
      player: { ...previous.player,
        energy: Math.min(COMBAT_RULES.maxEnergy,
          (previous.player.energy ?? COMBAT_RULES.maxEnergy) +
          COMBAT_RULES.energyRegenPerSecond * dt / 1000),
        skillCooldownMs: Math.max(0, (previous.player.skillCooldownMs || 0) - dt),
        abilityCooldowns: Object.fromEntries(Object.entries(previous.player.abilityCooldowns || {})
          .map(([id, value]) => [id, Math.max(0, value - dt)]))
      },
      allies: (previous.allies || []).map(ally => ({ ...ally })),
      partyLeaderId: previous.partyLeaderId || "kaelen",
      partyCommands: { ...(previous.partyCommands || {}) },
      selectedTargetId: previous.selectedTargetId || previous.enemy.id,
      enemies: (previous.enemies || [previous.enemy]).map(enemy => ({ ...enemy })),
      enemy: null
    };
    const selectedIndex = Math.max(0, state.enemies.findIndex(enemy => enemy.id === state.selectedTargetId));
    if (previous.enemies && previous.enemy !== previous.enemies[selectedIndex]) {
      state.enemies[selectedIndex] = { ...previous.enemy };
    }
    state.enemy = state.enemies[selectedIndex];
    const setSelectedEnemy = actor => {
      state.enemy = actor;
      state.enemies[selectedIndex] = actor;
    };
    for (const actor of [state.player, ...state.allies, ...state.enemies]) {
      actor.attackCooldown = Math.max(0, actor.attackCooldown - dt);
      actor.attackMs = Math.max(0, actor.attackMs - dt);
      actor.hitFlash = Math.max(0, actor.hitFlash - dt);
      actor.guarding = false;
      actor.dodgeCooldown = Math.max(0, actor.dodgeCooldown - dt);
    }
    state.player.dodgeMs = Math.max(0, state.player.dodgeMs - dt);
    state.player.skillCooldownMs = state.player.abilityCooldowns?.["arc-pulse"] ?? state.player.skillCooldownMs;

    const direction = input.moveX < 0 || input.move < 0 ? -1 : input.moveX > 0 || input.move > 0 ? 1 : 0;
    const laneDirection = input.moveY < 0 ? -1 : input.moveY > 0 ? 1 : 0;
    if (direction) {
      state.player.facing = direction;
      state.player.x = Math.max(BATTLE_BOUNDS.minX,
        Math.min(BATTLE_BOUNDS.maxX, state.player.x + direction * state.player.speed * dt / 1000));
    }
    if (laneDirection) {
      state.player.y = Math.max(BATTLE_BOUNDS.minY,
        Math.min(BATTLE_BOUNDS.maxY, state.player.y + laneDirection * state.player.speed * dt / 1000));
    }
    const leaderCommand = state.partyCommands[state.partyLeaderId] || { type: "AUTO" };
    const leaderFocusValid = leaderCommand.type !== "FOCUS" || leaderCommand.targetId === state.enemy.id;
    state.player.guarding = Boolean(input.guard || leaderCommand.type === "DEFEND");
    if (input.dodge && state.player.dodgeCooldown <= 0) {
      state.player.dodgeMs = COMBAT_RULES.playerDodgeDurationMs;
      state.player.dodgeCooldown = COMBAT_RULES.playerDodgeCooldownMs;
    }

    const abilityId = input.abilityId || (input.skill ? "arc-pulse" : null);
    const ability = abilityId ? ABILITIES?.getAbility(abilityId) : null;
    if (ability) {
      const abilityStatus = ABILITIES.getAbilityStatus(state.player, state.enemy, ability,
        () => inFrontAndRange(state.player, state.enemy, ability.range));
      if (abilityStatus.ok) {
        state.player.energy -= ability.cost;
        state.player.abilityCooldowns = { ...(state.player.abilityCooldowns || {}),
          [ability.id]: ability.cooldownMs };
        if (ability.id === "arc-pulse") state.player.skillCooldownMs = ability.cooldownMs;
        state.player.attackMs = ability.effectDurationMs;
        setSelectedEnemy(COMBAT_ACTIONS.resolveDamage(state.enemy, ability.damage, 240).actor);
      }
    }

    if ((input.attack || (leaderFocusValid && ["ATTACK", "FOCUS"].includes(leaderCommand.type))) && state.player.attackCooldown <= 0) {
      state.player.attackCooldown = COMBAT_RULES.playerCooldownMs;
      state.player.attackMs = 190;
      if (inFrontAndRange(state.player, state.enemy, COMBAT_RULES.playerRange)) {
        setSelectedEnemy(COMBAT_ACTIONS.resolveDamage(state.enemy, COMBAT_RULES.playerDamage, 150).actor);
      }
    }

    // Active companions execute their tactical orders independently from
    // Kaelen's direct controls. Test companion IDs are non-canon placeholders.
    for (let index = 0; index < state.allies.length; index++) {
      const ally = state.allies[index];
      if (state.enemy.hp <= 0 || ally.hp <= 0) continue;
      const command = state.partyCommands[ally.id] || { type: "AUTO", targetId: null };
      if (command.type === "DEFEND") {
        ally.guarding = true;
        const followGap = state.player.x - 76 - index * 22 - ally.x;
        if (Math.abs(followGap) > 12) {
          ally.x += Math.sign(followGap) * Math.min(Math.abs(followGap), ally.speed * dt / 1000);
        }
        ally.y += Math.sign(state.player.y - ally.y) * Math.min(
          Math.abs(state.player.y - ally.y), ally.speed * dt / 1000);
        ally.x = Math.max(BATTLE_BOUNDS.minX, Math.min(BATTLE_BOUNDS.maxX, ally.x));
        ally.y = Math.max(BATTLE_BOUNDS.minY, Math.min(BATTLE_BOUNDS.maxY, ally.y));
        continue;
      }
      if (command.type === "FOCUS" && command.targetId !== state.enemy.id) continue;
      if (command.type === "AUTO" && Math.abs(state.enemy.x - state.player.x) > 260) {
        const followGap = state.player.x - 64 - index * 22 - ally.x;
        if (Math.abs(followGap) > 16) {
          ally.x += Math.sign(followGap) * Math.min(Math.abs(followGap), ally.speed * dt / 1000);
        }
        ally.y += Math.sign(state.player.y - ally.y) * Math.min(
          Math.abs(state.player.y - ally.y), ally.speed * dt / 1000);
        ally.x = Math.max(BATTLE_BOUNDS.minX, Math.min(BATTLE_BOUNDS.maxX, ally.x));
        ally.y = Math.max(BATTLE_BOUNDS.minY, Math.min(BATTLE_BOUNDS.maxY, ally.y));
        continue;
      }

      const allyGap = state.enemy.x - ally.x;
      const allyLaneGap = state.enemy.y - ally.y;
      ally.facing = allyGap >= 0 ? 1 : -1;
      if (Math.abs(allyGap) > COMBAT_RULES.allyRange - 8) {
        ally.x += Math.sign(allyGap) * ally.speed * dt / 1000;
      } else if (Math.abs(allyLaneGap) > COMBAT_RULES.verticalTolerance) {
        ally.y += Math.sign(allyLaneGap) * ally.speed * dt / 1000;
      } else if (ally.attackCooldown <= 0) {
        ally.attackCooldown = COMBAT_RULES.allyCooldownMs;
        ally.attackMs = 180;
        if (inFrontAndRange(ally, state.enemy, COMBAT_RULES.allyRange)) {
          setSelectedEnemy(COMBAT_ACTIONS.resolveDamage(state.enemy, COMBAT_RULES.allyDamage, 150).actor);
        }
      }
      ally.x = Math.max(BATTLE_BOUNDS.minX, Math.min(BATTLE_BOUNDS.maxX, ally.x));
      ally.y = Math.max(BATTLE_BOUNDS.minY, Math.min(BATTLE_BOUNDS.maxY, ally.y));
    }

    // Each enemy independently acquires a living party target. Hysteresis
    // prevents rapid target flicker when party members move close together.
    for (const enemy of state.enemies) {
      if (enemy.hp <= 0) { enemy.telegraphMs = 0; enemy.targetId = null; continue; }
      const target = selectEnemyTarget(enemy, state.player, state.allies, state.partyCommands);
      if (!target) { enemy.telegraphMs = 0; enemy.targetId = null; continue; }
      enemy.targetId = target.id;
      const gap = target.x - enemy.x;
      const laneGap = target.y - enemy.y;
      if (Math.abs(gap) > COMBAT_RULES.enemyRange - 6) {
        enemy.facing = gap < 0 ? -1 : 1;
        enemy.x = Math.max(BATTLE_BOUNDS.minX, Math.min(BATTLE_BOUNDS.maxX, enemy.x + enemy.facing * enemy.speed * dt / 1000));
        enemy.telegraphMs = 0; continue;
      }
      if (Math.abs(laneGap) > COMBAT_RULES.verticalTolerance) {
        enemy.y = Math.max(BATTLE_BOUNDS.minY, Math.min(BATTLE_BOUNDS.maxY, enemy.y + Math.sign(laneGap) * enemy.speed * dt / 1000));
        enemy.telegraphMs = 0; continue;
      }
      enemy.facing = gap < 0 ? -1 : 1;
      if (enemy.attackCooldown > 0) { enemy.telegraphMs = 0; continue; }
      if (enemy.telegraphMs <= 0) { enemy.telegraphMs = COMBAT_RULES.enemyTelegraphMs; continue; }
      if (enemy.telegraphMs > dt) { enemy.telegraphMs -= dt; continue; }

      enemy.telegraphMs = 0;
      enemy.attackCooldown = COMBAT_RULES.enemyCooldownMs;
      enemy.attackMs = 240;
      if (target.id === state.player.id && state.player.dodgeMs > 0) continue;
      if (target.id === state.player.id) {
        const guardingAlly = state.allies.find(ally =>
          ally.hp > 0 && state.partyCommands[ally.id]?.type === "DEFEND" &&
          Math.abs(ally.x - state.player.x) <= COMBAT_RULES.defenderAggroRange * 1.5 &&
          Math.abs(ally.y - state.player.y) <= COMBAT_RULES.verticalTolerance + 20);
        const guardShare = guardingAlly ? COMBAT_RULES.allyGuardShare : 0;
        const playerDamage = Math.max(1, Math.round(COMBAT_RULES.enemyDamage *
          (state.player.guarding ? COMBAT_RULES.guardMultiplier : 1) * (1 - guardShare)));
        state.player = COMBAT_ACTIONS.resolveDamage(state.player, playerDamage, 150).actor;
        if (guardingAlly) {
          const allyDamage = Math.max(1, Math.round(COMBAT_RULES.enemyDamage * guardShare));
          const allyIndex = state.allies.findIndex(ally => ally.id === guardingAlly.id);
          if (allyIndex >= 0) {
            state.allies[allyIndex] = COMBAT_ACTIONS.resolveDamage(guardingAlly, allyDamage, 150).actor;
          }
        }
      } else {
        const targetDamage = COMBAT_ACTIONS.resolveDamage(target, COMBAT_RULES.enemyDamage, 150);
        const allyIndex = state.allies.findIndex(ally => ally.id === target.id);
        if (target.id === state.player.id) state.player = targetDamage.actor;
        else if (allyIndex >= 0) state.allies[allyIndex] = targetDamage.actor;
      }
    }

    state.enemies[selectedIndex] = state.enemy;
    state.enemy = state.enemies[selectedIndex];
    if (state.enemies.every(enemy => enemy.hp <= 0)) state.result = "victory";
    else if (state.player.hp <= 0 && state.allies.every(ally => ally.hp <= 0)) state.result = "defeat";
    return state;
  }

  const api = Object.freeze({ BATTLE_BOUNDS, COMBAT_RULES, createBattleState, stepBattle, selectEnemyTarget, inFrontAndRange, getHurtbox, getAttackHitbox, intersectsAabb });
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.AetherboundBattleLogic = api;
})(typeof window !== "undefined" ? window : globalThis);
