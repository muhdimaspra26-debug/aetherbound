(function (root) {
  // Prototype ability data is deliberately separate from story/canon content.
  const ABILITIES = Object.freeze({
    "arc-pulse": Object.freeze({
      id: "arc-pulse", name: "ARC PULSE", cost: 35, damage: 38,
      range: 170, cooldownMs: 3200, effectDurationMs: 280,
      audio: Object.freeze([
        Object.freeze({ frequency: 760, duration: 0.2, wave: "sine" }),
        Object.freeze({ frequency: 380, duration: 0.13, wave: "triangle" })
      ])
    })
  });
  function getAbility(id) { return ABILITIES[id] || null; }
  function getAbilityStatus(player, target, ability, inRange) {
    if (!ability) return { ok: false, reason: "unknown-ability" };
    if (!player || !target || target.hp <= 0) return { ok: false, reason: "invalid-target" };
    const cooldown = player.abilityCooldowns?.[ability.id] ??
      (ability.id === "arc-pulse" ? player.skillCooldownMs : 0) ?? 0;
    if (cooldown > 0) return { ok: false, reason: "cooldown", cooldownMs: cooldown };
    if ((player.energy ?? 0) < ability.cost) return { ok: false, reason: "insufficient-energy" };
    if (typeof inRange !== "function" || !inRange()) return { ok: false, reason: "out-of-range" };
    return { ok: true, reason: null };
  }
  const api = Object.freeze({ ABILITIES, getAbility, getAbilityStatus });
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.AetherboundAbilities = api;
})(typeof window !== "undefined" ? window : globalThis);
