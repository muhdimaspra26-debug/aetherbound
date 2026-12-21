(function (root) {
  function resolveDamage(target, amount, hitFlashMs = 150) {
    if (!target || typeof target !== "object") return { actor: target, damage: 0, defeated: false };
    const requested = Number.isFinite(amount) ? Math.max(0, amount) : 0;
    const currentHp = Number.isFinite(target.hp) ? Math.max(0, target.hp) : 0;
    const damage = Math.min(currentHp, requested);
    if (damage <= 0) return { actor: target, damage: 0, defeated: false };
    const nextHp = currentHp - damage;
    return {
      actor: { ...target, hp: nextHp, hitFlash: Math.max(target.hitFlash || 0, hitFlashMs) },
      damage,
      defeated: nextHp <= 0
    };
  }

  function resolveAbilityCast(actor, target, ability, abilityRegistry, canReach) {
    if (!ability || !abilityRegistry || typeof abilityRegistry.getAbilityStatus !== "function") {
      return { ok: false, reason: "unknown-ability", actor, target, damage: 0, defeated: false };
    }
    const status = abilityRegistry.getAbilityStatus(actor, target, ability, canReach);
    if (!status.ok) return { ...status, actor, target, damage: 0, defeated: false };
    const cooldowns = { ...(actor.abilityCooldowns || {}), [ability.id]: ability.cooldownMs };
    const nextActor = {
      ...actor,
      energy: Math.max(0, (actor.energy ?? actor.maxEnergy ?? 0) - ability.cost),
      abilityCooldowns: cooldowns,
      attackMs: ability.effectDurationMs
    };
    if (ability.id === "arc-pulse") nextActor.skillCooldownMs = ability.cooldownMs;
    const damageResult = resolveDamage(target, ability.damage, 240);
    return {
      ok: true, actor: nextActor, target: damageResult.actor,
      damage: damageResult.damage, defeated: damageResult.defeated
    };
  }

  function resolveMeleeStrike(attacker, target, options = {}) {
    const nextAttacker = {
      ...attacker,
      attackCooldown: Math.max(0, options.cooldownMs || 0),
      attackMs: Math.max(0, options.attackMs || 190)
    };
    const hit = Boolean(target && typeof options.canHit === "function" && options.canHit());
    if (!hit) return { attacker: nextAttacker, target, hit: false, damage: 0, defeated: false };
    const damageResult = resolveDamage(target, options.damage, options.hitFlashMs ?? 150);
    return {
      attacker: nextAttacker, target: damageResult.actor, hit: damageResult.damage > 0,
      damage: damageResult.damage, defeated: damageResult.defeated
    };
  }


  function resolveIncomingAttack(player, allies, targetId, options = {}) {
    const party = (allies || []).slice();
    if (targetId === player?.id && options.playerDodging) {
      return { player, allies: party, dodged: true, damage: 0, interceptedDamage: 0 };
    }
    const baseDamage = Math.max(0, Number.isFinite(options.damage) ? options.damage : 0);
    if (targetId === player?.id) {
      const share = options.guardingAllyId
        ? Math.max(0, Math.min(1, options.allyGuardShare || 0)) : 0;
      const guardFactor = options.playerGuarding
        ? Math.max(0, options.guardMultiplier ?? 1) : 1;
      const playerDamage = Math.max(1, Math.round(baseDamage * guardFactor * (1 - share)));
      const nextPlayer = resolveDamage(player, playerDamage, options.hitFlashMs ?? 150).actor;
      let interceptedDamage = 0;
      const allyIndex = party.findIndex(ally => ally?.id === options.guardingAllyId && ally.hp > 0);
      if (allyIndex >= 0 && share > 0) {
        interceptedDamage = Math.max(1, Math.round(baseDamage * share));
        party[allyIndex] = resolveDamage(party[allyIndex], interceptedDamage, options.hitFlashMs ?? 150).actor;
      }
      return { player: nextPlayer, allies: party, dodged: false, damage: playerDamage, interceptedDamage };
    }
    const allyIndex = party.findIndex(ally => ally?.id === targetId);
    if (allyIndex < 0) return { player, allies: party, dodged: false, damage: 0, interceptedDamage: 0 };
    const damage = resolveDamage(party[allyIndex], baseDamage, options.hitFlashMs ?? 150);
    party[allyIndex] = damage.actor;
    return { player, allies: party, dodged: false, damage: damage.damage, interceptedDamage: 0 };
  }

  const api = Object.freeze({ resolveDamage, resolveAbilityCast, resolveMeleeStrike, resolveIncomingAttack });
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.AetherboundCombatActions = api;
})(typeof window !== "undefined" ? window : globalThis);
