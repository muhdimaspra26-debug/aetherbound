(function (root) {
  "use strict";

  const DAMAGE_BY_STAGE = Object.freeze([0, 24, 32, 44]);
  const WINDOW_MS = 900;

  function createComboState() {
    return { count: 0, stage: 0, windowMs: 0, sequence: 0 };
  }

  function tickCombo(combo, deltaMs) {
    const dt = Math.max(0, Number.isFinite(deltaMs) ? deltaMs : 0);
    const windowMs = Math.max(0, (combo?.windowMs || 0) - dt);
    return {
      count: windowMs > 0 ? (combo?.count || 0) : 0,
      stage: windowMs > 0 ? (combo?.stage || 0) : 0,
      windowMs,
      sequence: combo?.sequence || 0
    };
  }

  function resolveComboHit(combo, landed) {
    const current = combo || createComboState();
    if (!landed) {
      return { state: { count: 0, stage: 0, windowMs: 0, sequence: current.sequence + 1 },
        stage: 0, damage: 0, finisher: false };
    }
    const stage = current.windowMs > 0 ? Math.min(3, current.count + 1) : 1;
    const finisher = stage === 3;
    return {
      state: {
        count: finisher ? 0 : stage,
        stage,
        windowMs: finisher ? 0 : WINDOW_MS,
        sequence: current.sequence + 1
      },
      stage,
      damage: DAMAGE_BY_STAGE[stage],
      finisher
    };
  }

  const api = Object.freeze({ WINDOW_MS, DAMAGE_BY_STAGE, createComboState, tickCombo, resolveComboHit });
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.AetherboundComboSystem = api;
})(typeof window !== "undefined" ? window : globalThis);
