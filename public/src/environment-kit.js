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
    const props = world.obstacles.map(([x, y]) => {
      const prop = scene.add.container(x, y);
      const block = scene.add.rectangle(0, 0, 30, 18, 0x52636a).setStrokeStyle(2, 0x80939a);
      prop.add(block);
      prop.setDepth(depth.actorBase + y);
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
