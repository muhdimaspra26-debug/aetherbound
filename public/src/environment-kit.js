(function (root) {
  function drawTestEnvironment(scene, world, depth) {
    const floor = scene.add.graphics().setDepth(depth.ground);
    floor.fillStyle(0x1c2d38, 1).fillRect(0, 0, world.width, world.height);
    floor.lineStyle(1, 0x2b414d, 0.8);
    for (let x = 0; x <= world.width; x += world.tileSize) floor.lineBetween(x, 0, x, world.height);
    for (let y = 0; y <= world.height; y += world.tileSize) floor.lineBetween(0, y, world.width, y);
    floor.fillStyle(0x293d46, 1).fillEllipse(480, 270, 330, 180);
    floor.fillStyle(0x344d55, 1).fillEllipse(480, 270, 230, 112);
    floor.lineStyle(3, 0x5c7780, 0.8).strokeEllipse(480, 270, 330, 180);

    // Props reruntuhan ini murni dekorasi uji; bukan objek atau lokasi canon.
    const propStyles = [
      { width: 30, height: 18, color: 0x52636a, trim: 0x80939a, detail: "seam" },
      { width: 25, height: 22, color: 0x46575f, trim: 0x71868e, detail: "plate" },
      { width: 36, height: 14, color: 0x5a686d, trim: 0x8b999d, detail: "seam" },
      { width: 22, height: 26, color: 0x3f535d, trim: 0x788c94, detail: "plate" }
    ];
    const props = world.obstacles.map(([x, y], index) => {
      const prop = scene.add.container(x, y);
      const style = propStyles[index % propStyles.length];
      const block = scene.add.rectangle(0, 0, style.width, style.height, style.color)
        .setStrokeStyle(2, style.trim);
      const detail = style.detail === "seam"
        ? scene.add.rectangle(0, -style.height / 2 + 4, style.width - 8, 2, style.trim, 0.7)
        : scene.add.rectangle(0, 0, style.width - 10, style.height - 8, style.trim, 0.16)
            .setStrokeStyle(1, style.trim, 0.8);
      prop.add([block, detail]);
      prop.setDepth(depth.actorBase + y + (world.renderDepthOffsets?.rubble ?? 0));
      return prop;
    });
    const lights = world.lights.map(([x, y], index) => {
      const light = scene.add.circle(x, y, 3, 0x8dd9d0, 0.65).setDepth(depth.groundDetails);
      scene.tweens.add({ targets: light, alpha: 0.18, duration: 900 + index * 170,
        yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
      return light;
    });
    return { floor, props, lights };
  }
  const api = Object.freeze({ drawTestEnvironment });
  root.AetherboundEnvironment = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
