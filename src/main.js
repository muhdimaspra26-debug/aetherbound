const WORLD = { width: 960, height: 540 };
const movement = { up: false, down: false, left: false, right: false };

class ExplorationScene extends Phaser.Scene {
  constructor() { super("ExplorationScene"); }

  create() {
    this.cameras.main.setBackgroundColor("#17232d");
    this.drawWorld();

    this.player = this.add.container(230, 300);
    const shadow = this.add.ellipse(0, 13, 30, 12, 0x071017, 0.55);
    const body = this.add.rectangle(0, 0, 22, 30, 0x8dd9d0).setStrokeStyle(2, 0xd8fff8);
    const head = this.add.circle(0, -20, 9, 0xe6c9a5).setStrokeStyle(2, 0x382f2b);
    this.player.add([shadow, body, head]);

    this.beacon = this.add.container(690, 245);
    this.beacon.add([
      this.add.circle(0, 0, 23, 0x3c8e9b, 0.22).setStrokeStyle(2, 0x8dd9d0),
      this.add.circle(0, 0, 9, 0x8dd9d0),
      this.add.rectangle(0, 30, 5, 34, 0x65818c)
    ]);

    this.message = this.add.text(24, 20, "AREA: SHARD OUTSKIRTS  |  STATUS: EXPLORATION TEST", {
      fontFamily: "monospace", fontSize: "14px", color: "#c5d5df"
    }).setScrollFactor(0);

    this.prompt = this.add.text(WORLD.width / 2, WORLD.height - 42, "Dekati penanda", {
      fontFamily: "system-ui", fontSize: "16px", color: "#8dd9d0",
      backgroundColor: "#101923cc", padding: { x: 12, y: 7 }
    }).setOrigin(0.5);

    this.keys = this.input.keyboard.addKeys("W,A,S,D,UP,DOWN,LEFT,RIGHT,SPACE");
    this.speed = 190;
    this.nearBeacon = false;
    this.notice = this.add.text(WORLD.width / 2, WORLD.height / 2, "", {
      fontFamily: "system-ui", fontSize: "18px", color: "#eff8ff",
      align: "center", backgroundColor: "#101923ee", padding: { x: 18, y: 14 },
      wordWrap: { width: 440 }
    }).setOrigin(0.5).setVisible(false);

    this.input.on("pointerdown", () => {
      // Tap on the playfield is intentionally not mapped to movement yet.
    });
    window.aetherboundScene = this;
  }

  drawWorld() {
    const g = this.add.graphics();
    g.fillStyle(0x1c2d38, 1).fillRect(0, 0, WORLD.width, WORLD.height);
    g.lineStyle(1, 0x2b414d, 0.8);
    for (let x = 0; x <= WORLD.width; x += 48) g.lineBetween(x, 0, x, WORLD.height);
    for (let y = 0; y <= WORLD.height; y += 48) g.lineBetween(0, y, WORLD.width, y);
    g.fillStyle(0x293d46, 1);
    g.fillEllipse(480, 270, 330, 180);
    g.fillStyle(0x344d55, 1);
    g.fillEllipse(480, 270, 230, 112);
    g.lineStyle(3, 0x5c7780, 0.8);
    g.strokeEllipse(480, 270, 330, 180);
    // Abstract industrial debris; placeholder geometry, not final art.
    [[120,120],[820,120],[140,430],[800,420],[470,90],[520,455]].forEach(([x,y]) => {
      g.fillStyle(0x52636a, 1).fillRect(x-15,y-9,30,18);
      g.lineStyle(2, 0x80939a, 0.8).strokeRect(x-15,y-9,30,18);
    });
  }

  update(_, delta) {
    const k = this.keys;
    const up = k.W.isDown || k.UP.isDown || movement.up;
    const down = k.S.isDown || k.DOWN.isDown || movement.down;
    const left = k.A.isDown || k.LEFT.isDown || movement.left;
    const right = k.D.isDown || k.RIGHT.isDown || movement.right;
    let dx = (right ? 1 : 0) - (left ? 1 : 0);
    let dy = (down ? 1 : 0) - (up ? 1 : 0);
    if (dx && dy) { dx *= Math.SQRT1_2; dy *= Math.SQRT1_2; }
    this.player.x = Phaser.Math.Clamp(this.player.x + dx * this.speed * delta / 1000, 28, WORLD.width - 28);
    this.player.y = Phaser.Math.Clamp(this.player.y + dy * this.speed * delta / 1000, 55, WORLD.height - 28);

    const distance = Phaser.Math.Distance.Between(this.player.x, this.player.y, this.beacon.x, this.beacon.y);
    this.nearBeacon = distance < 68;
    this.prompt.setText(this.nearBeacon ? "Tekan INTERAKSI / SPACE" : "Dekati penanda");
    if (Phaser.Input.Keyboard.JustDown(k.SPACE) && this.nearBeacon) this.interact();
  }

  interact() {
    this.notice.setText("Sinyal penanda terdeteksi.\n\nInteraksi berhasil — sistem dialog/quest belum dipasang.\n\nPrototype 0.1");
    this.notice.setVisible(true);
    this.time.delayedCall(2400, () => this.notice.setVisible(false));
  }
}

const config = {
  type: Phaser.AUTO,
  parent: "game",
  width: WORLD.width,
  height: WORLD.height,
  backgroundColor: "#17232d",
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  scene: [ExplorationScene]
};
new Phaser.Game(config);

document.querySelectorAll("[data-dir]").forEach(button => {
  const dir = button.dataset.dir;
  const press = event => { event.preventDefault(); movement[dir] = true; };
  const release = event => { event.preventDefault(); movement[dir] = false; };
  button.addEventListener("pointerdown", press);
  button.addEventListener("pointerup", release);
  button.addEventListener("pointerleave", release);
  button.addEventListener("pointercancel", release);
});
document.getElementById("interact").addEventListener("pointerdown", event => {
  event.preventDefault();
  if (window.aetherboundScene?.nearBeacon) window.aetherboundScene.interact();
});
