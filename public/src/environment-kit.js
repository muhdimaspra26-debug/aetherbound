(function (root) {
  // Palet material terpusat untuk placeholder environment; warna bukan spesifikasi canon.
  const MATERIALS = Object.freeze({
    weatheredAlloy: Object.freeze({ width: 30, height: 18, color: 0x52636a, trim: 0x80939a, detail: "seam" }),
    fracturedPlate: Object.freeze({ width: 25, height: 22, color: 0x46575f, trim: 0x71868e, detail: "plate" }),
    salvageSteel: Object.freeze({ width: 36, height: 14, color: 0x5a686d, trim: 0x8b999d, detail: "seam" }),
    darkComposite: Object.freeze({ width: 22, height: 26, color: 0x3f535d, trim: 0x788c94, detail: "plate" })
  });
  const MATERIAL_SEQUENCE = Object.freeze([
    "weatheredAlloy", "fracturedPlate", "salvageSteel", "darkComposite"
  ]);

  function getRubbleStyle(index) {
    // Indeks negatif berputar secara konsisten; input non-finite kembali ke material pertama.
    const safeIndex = Number.isFinite(index) ? Math.trunc(index) : 0;
    const sequenceIndex = ((safeIndex % MATERIAL_SEQUENCE.length) + MATERIAL_SEQUENCE.length)
      % MATERIAL_SEQUENCE.length;
    return MATERIALS[MATERIAL_SEQUENCE[sequenceIndex]];
  }

  // Factory prop terpisah agar variasi rubble dapat dipakai ulang oleh area lain.
  // Fungsi ini hanya membuat visual; collision tetap dikelola world.obstacles.
  function createRubbleProp(scene, x, y, index, depth, world) {
    const style = getRubbleStyle(index);
    const prop = scene.add.container(x, y);
    const shadow = scene.add.ellipse(2, style.height * 0.42, style.width + 9,
      Math.max(8, style.height * 0.55), 0x071017, 0.48);
    const block = scene.add.rectangle(0, 0, style.width, style.height, style.color)
      .setStrokeStyle(2, style.trim);
    const bevel = scene.add.rectangle(0, -style.height / 2 + 2, style.width - 6, 3,
      style.trim, 0.72);
    const detail = style.detail === "seam"
      ? scene.add.rectangle(0, -style.height / 2 + 7, style.width - 10, 2, 0x172630, 0.78)
      : scene.add.rectangle(0, 1, style.width - 10, style.height - 9, style.trim, 0.14)
          .setStrokeStyle(1, style.trim, 0.8);
    const rivets = [
      scene.add.circle(-style.width / 2 + 4, -style.height / 2 + 4, 1.4, 0xc0cdd0, 0.9),
      scene.add.circle(style.width / 2 - 4, style.height / 2 - 4, 1.4, 0x172630, 0.9)
    ];
    prop.add([shadow, block, bevel, detail, ...rivets]);
    prop.setDepth(depth.actorBase + y + (world.renderDepthOffsets?.rubble ?? 0));
    return prop;
  }

  function drawTestEnvironment(scene, world, depth) {
    const floor = scene.add.graphics().setDepth(depth.ground);
    floor.fillStyle(0x1c2d38, 1).fillRect(0, 0, world.width, world.height);
    floor.lineStyle(1, 0x2b414d, 0.8);
    for (let x = 0; x <= world.width; x += world.tileSize) floor.lineBetween(x, 0, x, world.height);
    for (let y = 0; y <= world.height; y += world.tileSize) floor.lineBetween(0, y, world.width, y);
    floor.fillStyle(0x293d46, 1).fillEllipse(480, 270, 330, 180);
    floor.fillStyle(0x344d55, 1).fillEllipse(480, 270, 230, 112);
    floor.lineStyle(3, 0x5c7780, 0.8).strokeEllipse(480, 270, 330, 180);

    // Detail lantai modular: panel, jalur kabel, baut, dan marka keselamatan.
    // Seluruh bentuk tetap dekorasi teknis non-canon untuk area uji.
    const floorDetails = scene.add.graphics().setDepth(depth.groundDetails);
    floorDetails.lineStyle(1, 0x49616b, 0.9);
    floorDetails.strokeRect(332, 218, 296, 104);
    floorDetails.lineBetween(332, 270, 628, 270);
    floorDetails.lineBetween(430, 218, 430, 322);
    floorDetails.lineBetween(530, 218, 530, 322);
    floorDetails.lineStyle(4, 0x101c25, 0.95);
    floorDetails.lineBetween(170, 285, 300, 285);
    floorDetails.lineBetween(660, 285, 790, 285);
    floorDetails.lineStyle(1, 0x71858d, 0.9);
    floorDetails.lineBetween(170, 281, 300, 281);
    floorDetails.lineBetween(660, 281, 790, 281);
    floorDetails.lineBetween(170, 289, 300, 289);
    floorDetails.lineBetween(660, 289, 790, 289);
    floorDetails.lineStyle(2, 0xd0ad68, 0.85);
    for (let i = 0; i < 7; i++) {
      const x = 350 + i * 13;
      floorDetails.lineBetween(x, 326, x + 7, 338);
    }
    floorDetails.fillStyle(0x9aabb0, 0.8);
    for (const [x, y] of [[342, 228], [618, 228], [342, 312], [618, 312],
      [442, 228], [518, 228], [442, 312], [518, 312]]) {
      floorDetails.fillCircle(x, y, 2);
    }

    // Props reruntuhan ini murni dekorasi uji; bukan objek atau lokasi canon.
    // Skala props mengikuti unit dunia; collision tetap ditentukan world.obstacles.
    // Layer bayangan, badan, bevel, dan detail membuat material lebih terbaca tanpa aset final.
    const props = world.obstacles.map(([x, y], index) =>
      createRubbleProp(scene, x, y, index, depth, world));
    const lights = world.lights.map(([x, y], index) => {
      const light = scene.add.circle(x, y, 3, 0x8dd9d0, 0.65).setDepth(depth.groundDetails);
      scene.tweens.add({ targets: light, alpha: 0.18, duration: 900 + index * 170,
        yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
      return light;
    });
    return { floor, floorDetails, props, lights };
  }
  const api = Object.freeze({ drawTestEnvironment, createRubbleProp, getRubbleStyle, materials: MATERIALS });
  root.AetherboundEnvironment = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
