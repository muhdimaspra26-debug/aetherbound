(function (root) {
  function clamp(value, min, max) { return Math.max(min, Math.min(max, value)); }
  function resolveMovement(x, y, dx, dy, deltaMs, speed, obstacles, bounds) {
    const scale = dx !== 0 && dy !== 0 ? Math.SQRT1_2 : 1;
    const nextX = clamp(x + dx * scale * speed * deltaMs / 1000, bounds.minX, bounds.maxX);
    const nextY = clamp(y + dy * scale * speed * deltaMs / 1000, bounds.minY, bounds.maxY);
    const blocked = (px, py) => obstacles.some(([ox, oy]) => Math.abs(px - ox) < 27 && Math.abs(py - oy) < 21);
    let resultX = x, resultY = y;
    if (!blocked(nextX, y)) resultX = nextX;
    if (!blocked(resultX, nextY)) resultY = nextY;
    return { x: resultX, y: resultY };
  }
  function completeQuestObjective(completed, key, objectives) {
    if (!key || !Object.prototype.hasOwnProperty.call(objectives, key) || completed.has(key)) return false;
    completed.add(key); return true;
  }
  function getQuestProgress(completed, objectives) {
    const total = Object.keys(objectives).length;
    return { completed: completed.size, total, allComplete: total > 0 && completed.size === total };
  }
  const api = { resolveMovement, completeQuestObjective, getQuestProgress };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.AetherboundLogic = api;
})(typeof window !== 'undefined' ? window : globalThis);
