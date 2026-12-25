(function (root) {
  function deriveCombatEvents(previous, current, input = {}, abilities = null) {
    if (!previous || !current) return [];
    const events = [];
    const abilityId = input.abilityId || (input.skill ? "arc-pulse" : null);
    const ability = abilityId ? abilities?.getAbility(abilityId) : null;
    if (ability && (current.player.abilityCooldowns?.[ability.id] || 0) >
        (previous.player.abilityCooldowns?.[ability.id] || 0)) {
      events.push({ type: "ability-cast", abilityId: ability.id, targetId: current.selectedTargetId || current.enemy?.id || null, cues: ability.audio || [] });
    }
    if (current.player.combo?.sequence > (previous.player.combo?.sequence || 0)) {
      const combo = current.player.combo;
      events.push({ type: "player-attack" });
      if (combo.stage > 0) events.push({ type: "player-combo-hit", stage: combo.stage, finisher: combo.stage === 3 });
    } else if (current.player.attackMs > 0 && previous.player.attackMs <= 0 &&
        previous.player.attackCooldown <= 0) events.push({ type: "player-attack" });
    if (input.dodge && current.player.dodgeMs > 0 && previous.player.dodgeCooldown <= 0) {
      events.push({ type: "player-dodge" });
    }
    if (input.guard && !previous.player.guarding && current.player.guarding) {
      events.push({ type: "player-guard" });
    }

    const oldEnemies = previous.enemies || [previous.enemy].filter(Boolean);
    const newEnemies = current.enemies || [current.enemy].filter(Boolean);
    for (const enemy of newEnemies) {
      const oldEnemy = oldEnemies.find(item => item.id === enemy.id);
      if (oldEnemy && enemy.hp < oldEnemy.hp) {
        events.push({ type: "enemy-hit", targetId: enemy.id, damage: oldEnemy.hp - enemy.hp });
      }
      if (oldEnemy && (enemy.staggerMs || 0) > (oldEnemy.staggerMs || 0)) {
        events.push({ type: "enemy-staggered", targetId: enemy.id, durationMs: enemy.staggerMs });
      }
    }

    const oldAllies = previous.allies || [];
    const newAllies = current.allies || [];
    for (const ally of newAllies) {
      const oldAlly = oldAllies.find(item => item.id === ally.id);
      if (oldAlly && ally.hp < oldAlly.hp) {
        events.push({ type: "ally-hit", targetId: ally.id, damage: oldAlly.hp - ally.hp });
      }
    }
    const playerDamage = Math.max(0, previous.player.hp - current.player.hp);
    const damagedAllies = (current.allies || []).map(ally => {
      const oldAlly = oldAllies.find(item => item.id === ally.id);
      return { id: ally.id, damage: oldAlly ? Math.max(0, oldAlly.hp - ally.hp) : 0 };
    }).filter(item => item.damage > 0);
    const allyDamage = damagedAllies.reduce((total, item) => total + item.damage, 0);
    if (playerDamage > 0) {
      events.push({ type: "player-hit", damage: playerDamage });
      if (current.player.guarding) {
        events.push({ type: "player-guarded-hit", damage: playerDamage });
        if (allyDamage > 0) {
          const intercepted = damagedAllies.reduce((largest, item) =>
            item.damage > largest.damage ? item : largest, damagedAllies[0]);
          events.push({ type: "ally-intercepted-hit", targetId: intercepted.id, damage: allyDamage });
        }
      }
    }
    const dodgedThreat = newEnemies.some(enemy => {
      const oldEnemy = oldEnemies.find(item => item.id === enemy.id);
      return oldEnemy && oldEnemy.hp > 0 && oldEnemy.telegraphMs > 0 &&
        oldEnemy.telegraphTargetId === current.player.id &&
        enemy.telegraphMs <= 0 && enemy.attackMs > 0 &&
        current.player.dodgeMs > 0 && playerDamage === 0;
    });
    if (dodgedThreat) events.push({ type: "player-dodge-success" });
    const startedTelegraph = newEnemies.some(enemy => enemy.telegraphMs > 0 &&
      (oldEnemies.find(oldEnemy => oldEnemy.id === enemy.id)?.telegraphMs || 0) <= 0);
    if (startedTelegraph) events.push({ type: "enemy-telegraph" });
    if (current.result && !previous.result) {
      events.push({ type: "battle-end", result: current.result });
    }
    return events;
  }

  const api = Object.freeze({ deriveCombatEvents });
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.AetherboundCombatEvents = api;
})(typeof window !== "undefined" ? window : globalThis);
