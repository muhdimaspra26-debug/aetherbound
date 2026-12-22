(function (root) {
  // Ukuran dunia memakai unit logis Phaser; tile adalah grid referensi, bukan collision tilemap.
  const config = {
    width: 960,
    height: 540,
    tileSize: 48,
    playerStart: { x: 230, y: 300 },
    bounds: { minX: 28, maxX: 932, minY: 55, maxY: 512 },
    depth: {
      ground: 0,
      groundDetails: 10,
      actorBase: 100,
      markerBase: 700,
      ui: 1000,
      dialog: 1100
    },
    // Titik depth memakai garis kaki/bagian terbawah visual, bukan pusat container.
    renderDepthOffsets: { player: 15, rubble: 9, npc: 20, terminal: 22, beacon: 47 },
    obstacles: [[120,120],[820,120],[140,430],[800,420],[470,90],[520,455],[350,470],[650,85]],
    lights: [[90,260],[870,280],[300,80],[700,470]]
  };
  function deepFreeze(value) {
    if (!value || typeof value !== "object" || Object.isFrozen(value)) return value;
    Object.values(value).forEach(deepFreeze);
    return Object.freeze(value);
  }
  const frozenConfig = deepFreeze(config);
  root.AetherboundWorld = frozenConfig;
  if (typeof module !== "undefined" && module.exports) module.exports = frozenConfig;
})(typeof window !== "undefined" ? window : globalThis);
