(function (root) {
  const MAX_ROSTER_SIZE = 15;
  const MAX_ACTIVE_PARTY = 3;
  const COMMANDS = Object.freeze(["AUTO", "ATTACK", "DEFEND", "FOCUS"]);

  function createPartyState() {
    return {
      roster: ["kaelen"],
      active: ["kaelen"],
      commands: { kaelen: { type: "AUTO", targetId: null } }
    };
  }

  function recruitMember(previous, memberId) {
    if (typeof memberId !== "string" || !memberId.trim()) {
      return { ok: false, reason: "invalid-id", state: previous };
    }
    memberId = memberId.trim();
    if (previous.roster.includes(memberId)) {
      return { ok: false, reason: "already-recruited", state: previous };
    }
    if (previous.roster.length >= MAX_ROSTER_SIZE) {
      return { ok: false, reason: "roster-full", state: previous };
    }
    return {
      ok: true,
      reason: null,
      state: {
        ...previous,
        roster: [...previous.roster, memberId],
        commands: { ...previous.commands, [memberId]: { type: "AUTO", targetId: null } }
      }
    };
  }

  function setActiveParty(previous, memberIds) {
    if (!Array.isArray(memberIds) || memberIds.length > MAX_ACTIVE_PARTY ||
        new Set(memberIds).size !== memberIds.length ||
        memberIds.some(id => !previous.roster.includes(id))) {
      return { ok: false, reason: "invalid-active-party", state: previous };
    }
    return { ok: true, reason: null, state: { ...previous, active: [...memberIds] } };
  }

  function setMemberCommand(previous, memberId, type, targetId = null) {
    if (!previous.active.includes(memberId)) {
      return { ok: false, reason: "member-not-active", state: previous };
    }
    if (!COMMANDS.includes(type) || (type === "FOCUS" &&
        (typeof targetId !== "string" || !targetId.trim()))) {
      return { ok: false, reason: "invalid-command", state: previous };
    }
    return {
      ok: true,
      reason: null,
      state: {
        ...previous,
        commands: {
          ...previous.commands,
          [memberId]: { type, targetId: type === "FOCUS" ? targetId.trim() : null }
        }
      }
    };
  }

  const api = Object.freeze({
    MAX_ROSTER_SIZE, MAX_ACTIVE_PARTY, COMMANDS,
    createPartyState, recruitMember, setActiveParty, setMemberCommand
  });
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.AetherboundPartyLogic = api;
})(typeof window !== "undefined" ? window : globalThis);
