(function (root) {
  function clamp(value, min, max) { return Math.max(min, Math.min(max, value)); }
  function resolveMovement(x, y, dx, dy, deltaMs, speed, obstacles, bounds) {
    const scale = dx !== 0 && dy !== 0 ? Math.SQRT1_2 : 1;
    const totalX = dx * scale * speed * Math.max(0, deltaMs) / 1000;
    const totalY = dy * scale * speed * Math.max(0, deltaMs) / 1000;
    // Substeps prevent fast frames from tunneling through thin obstacle hitboxes.
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(totalX), Math.abs(totalY)) / 8));
    const stepX = totalX / steps;
    const stepY = totalY / steps;
    const blocked = (px, py) => obstacles.some(([ox, oy]) =>
      Math.abs(px - ox) < 27 && Math.abs(py - oy) < 21
    );

    let resultX = clamp(x, bounds.minX, bounds.maxX);
    let resultY = clamp(y, bounds.minY, bounds.maxY);
    for (let i = 0; i < steps; i++) {
      const nextX = clamp(resultX + stepX, bounds.minX, bounds.maxX);
      const nextY = clamp(resultY + stepY, bounds.minY, bounds.maxY);
      if (!blocked(nextX, resultY)) resultX = nextX;
      if (!blocked(resultX, nextY)) resultY = nextY;
    }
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
  function advanceDialog(dialog, page) {
    if (!dialog || !Array.isArray(dialog.pages) || dialog.pages.length === 0) {
      return { page: 0, closed: true, text: "" };
    }
    const nextPage = page + 1;
    if (nextPage >= dialog.pages.length) return { page, closed: true, text: "" };
    return { page: nextPage, closed: false, text: dialog.pages[nextPage] };
  }
  function findNearestInteractable(x, y, items, distanceBetween) {
    let nearest = null;
    let nearestDistance = Infinity;
    for (const item of items) {
      const distance = distanceBetween(x, y, item.x, item.y);
      if (distance < item.range && distance < nearestDistance) {
        nearest = item;
        nearestDistance = distance;
      }
    }
    return nearest;
  }
  function serializeQuestProgress(completed, objectives) {
    const allowed = new Set(Object.keys(objectives || {}));
    const valid = [...(completed || [])].filter(key => allowed.has(key));
    return JSON.stringify({ version: 1, completed: [...new Set(valid)] });
  }
  function parseQuestProgress(raw, objectives) {
    if (typeof raw !== "string" || !raw) return [];
    try {
      const saved = JSON.parse(raw);
      if (!saved || saved.version !== 1 || !Array.isArray(saved.completed)) return [];
      const allowed = new Set(Object.keys(objectives || {}));
      return [...new Set(saved.completed.filter(key => typeof key === "string" && allowed.has(key)))];
    } catch (_) {
      return [];
    }
  }
  const api = { resolveMovement, completeQuestObjective, getQuestProgress, advanceDialog,
    findNearestInteractable, serializeQuestProgress, parseQuestProgress };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.AetherboundLogic = api;
})(typeof window !== 'undefined' ? window : globalThis);
