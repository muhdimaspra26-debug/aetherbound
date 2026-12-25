(function (root) {
  "use strict";

  const ACTION_CUES = Object.freeze({
    "player-attack": [
      { frequency: 185, duration: 0.11, wave: "sawtooth" },
      { frequency: 420, duration: 0.07, wave: "triangle" }
    ],
    "player-dodge": [{ frequency: 680, duration: 0.12, wave: "sine" }],
    "player-guard": [{ frequency: 260, duration: 0.08, wave: "triangle" }],
    "player-dodge-success": [{ frequency: 920, duration: 0.16, wave: "sine" }],
    "player-guarded-hit": [{ frequency: 330, duration: 0.12, wave: "triangle" }],
    "ally-intercepted-hit": [{ frequency: 390, duration: 0.14, wave: "triangle" }],
    "enemy-hit": [{ frequency: 105, duration: 0.16, wave: "square" }],
    "enemy-staggered": [{ frequency: 92, duration: 0.22, wave: "triangle" }],
    "player-hit": [{ frequency: 82, duration: 0.19, wave: "sawtooth" }],
    "enemy-telegraph": [{ frequency: 540, duration: 0.09, wave: "triangle" }]
  });

  function deriveCombatFeedback(events = []) {
    const audioCues = [];
    const visualEffects = [];
    for (const event of events) {
      if (!event || typeof event !== "object") continue;
      if (event.type === "ability-cast") {
        for (const cue of event.cues || []) audioCues.push({ ...cue, bus: "sfx" });
        if (["arc-pulse", "vector-lance", "aether-break"].includes(event.abilityId)) {
          visualEffects.push({
            type: event.abilityId === "vector-lance" ? "ability-lance" :
              event.abilityId === "aether-break" ? "ability-break" : "ability-pulse",
            abilityId: event.abilityId,
            targetId: event.targetId || null
          });
        }
      } else if (event.type === "battle-end") {
        audioCues.push(event.result === "victory"
          ? { frequency: 880, duration: 0.24, wave: "sine", bus: "sfx" }
          : { frequency: 120, duration: 0.28, wave: "sawtooth", bus: "sfx" });
      } else {
        for (const cue of ACTION_CUES[event.type] || []) {
          audioCues.push({ ...cue, bus: "sfx" });
        }
      }
    }
    return { audioCues, visualEffects };
  }

  const api = Object.freeze({ deriveCombatFeedback });
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.AetherboundCombatFeedback = api;
})(typeof window !== "undefined" ? window : globalThis);
