(function (root) {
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
    guardMultiplier: 0.35
  });

  function makeCombatant(id, side, x, hp, speed) {
    return { id, side, x, y: BATTLE_BOUNDS.groundY, hp, maxHp: hp, speed,
      facing: side === "player" ? 1 : -1, attackCooldown: 0, attackMs: 0, hitFlash: 0, guarding: false,
      dodgeCooldown: 0, dodgeMs: 0, telegraphMs: 0 };
  }

  function createBattleState() {
    return {
      elapsedMs: 0,
      result: null,
      player: makeCombatant("player-dummy", "player", 300, 100, COMBAT_RULES.playerSpeed),
      enemy: makeCombatant("enemy-dummy", "enemy", 660, 100, COMBAT_RULES.enemySpeed)
    };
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

  function stepBattle(previous, input = {}, deltaMs = 16) {
    if (previous.result) return previous;
    const dt = Math.max(0, Math.min(100, Number.isFinite(deltaMs) ? deltaMs : 0));
    const state = {
      elapsedMs: previous.elapsedMs + dt,
      result: null,
      player: { ...previous.player },
      enemy: { ...previous.enemy }
    };
    for (const actor of [state.player, state.enemy]) {
      actor.attackCooldown = Math.max(0, actor.attackCooldown - dt);
      actor.attackMs = Math.max(0, actor.attackMs - dt);
      actor.hitFlash = Math.max(0, actor.hitFlash - dt);
      actor.guarding = false;
      actor.dodgeCooldown = Math.max(0, actor.dodgeCooldown - dt);
      actor.dodgeMs = Math.max(0, actor.dodgeMs - dt);
    }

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
    state.player.guarding = Boolean(input.guard);
    if (input.dodge && state.player.dodgeCooldown <= 0) {
      state.player.dodgeMs = COMBAT_RULES.playerDodgeDurationMs;
      state.player.dodgeCooldown = COMBAT_RULES.playerDodgeCooldownMs;
    }

    if (input.attack && state.player.attackCooldown <= 0) {
      state.player.attackCooldown = COMBAT_RULES.playerCooldownMs;
      state.player.attackMs = 190;
      if (inFrontAndRange(state.player, state.enemy, COMBAT_RULES.playerRange)) {
        state.enemy.hp = Math.max(0, state.enemy.hp - COMBAT_RULES.playerDamage);
        state.enemy.hitFlash = 150;
      }
    }

    const gap = state.player.x - state.enemy.x;
    const laneGap = state.player.y - state.enemy.y;
    if (Math.abs(gap) > COMBAT_RULES.enemyRange - 6) {
      state.enemy.facing = gap < 0 ? -1 : 1;
      state.enemy.x += state.enemy.facing * state.enemy.speed * dt / 1000;
      state.enemy.x = Math.max(BATTLE_BOUNDS.minX,
        Math.min(BATTLE_BOUNDS.maxX, state.enemy.x));
    } else if (Math.abs(laneGap) > COMBAT_RULES.verticalTolerance) {
      state.enemy.y += Math.sign(laneGap) * state.enemy.speed * dt / 1000;
      state.enemy.y = Math.max(BATTLE_BOUNDS.minY,
        Math.min(BATTLE_BOUNDS.maxY, state.enemy.y));
    } else if (state.enemy.attackCooldown <= 0) {
      if (state.enemy.telegraphMs <= 0) {
        state.enemy.telegraphMs = COMBAT_RULES.enemyTelegraphMs;
      } else if (state.enemy.telegraphMs <= dt) {
        state.enemy.telegraphMs = 0;
        state.enemy.attackCooldown = COMBAT_RULES.enemyCooldownMs;
        state.enemy.attackMs = 240;
        if (state.player.dodgeMs <= 0) {
          const damage = Math.max(1, Math.round(COMBAT_RULES.enemyDamage *
            (state.player.guarding ? COMBAT_RULES.guardMultiplier : 1)));
          state.player.hp = Math.max(0, state.player.hp - damage);
          state.player.hitFlash = 150;
        }
      } else {
        state.enemy.telegraphMs -= dt;
      }
    }

    if (state.enemy.hp <= 0) state.result = "victory";
    else if (state.player.hp <= 0) state.result = "defeat";
    return state;
  }

  const api = Object.freeze({ BATTLE_BOUNDS, COMBAT_RULES, createBattleState, stepBattle, inFrontAndRange, getHurtbox, getAttackHitbox, intersectsAabb });
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.AetherboundBattleLogic = api;
})(typeof window !== "undefined" ? window : globalThis);
