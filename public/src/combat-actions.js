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
  const api = Object.freeze({ resolveDamage });
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.AetherboundCombatActions = api;
})(typeof window !== "undefined" ? window : globalThis);
