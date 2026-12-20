const WORLD = { width: 960, height: 540 };
const movement = { up: false, down: false, left: false, right: false };

class ExplorationScene extends Phaser.Scene {
  constructor() { super("ExplorationScene"); }

  create() {
    this.cameras.main.setBackgroundColor("#17232d");
    this.drawWorld();
    this.createPlayer();
    this.createInteractables();
    this.createInterface();
    this.createQuestTracker();

    this.keys = this.input.keyboard.addKeys("W,A,S,D,UP,DOWN,LEFT,RIGHT,SPACE,E");
    this.speed = 190;
    this.nearbyTarget = null;
    this.dialog = null;
    this.dialogPage = 0;
    window.aetherboundScene = this;
  }

  drawWorld() {
    const g = this.add.graphics();
    g.fillStyle(0x1c2d38, 1).fillRect(0, 0, WORLD.width, WORLD.height);
    g.lineStyle(1, 0x2b414d, 0.8);
    for (let x = 0; x <= WORLD.width; x += 48) g.lineBetween(x, 0, x, WORLD.height);
    for (let y = 0; y <= WORLD.height; y += 48) g.lineBetween(0, y, WORLD.width, y);

    g.fillStyle(0x293d46, 1).fillEllipse(480, 270, 330, 180);
    g.fillStyle(0x344d55, 1).fillEllipse(480, 270, 230, 112);
    g.lineStyle(3, 0x5c7780, 0.8).strokeEllipse(480, 270, 330, 180);

    // Reruntuhan dekoratif sekaligus penghalang sederhana untuk uji collision.
    this.obstacles = [[120,120],[820,120],[140,430],[800,420],[470,90],[520,455],[350,470],[650,85]];
    this.obstacles.forEach(([x,y]) => {
      g.fillStyle(0x52636a, 1).fillRect(x-15,y-9,30,18);
      g.lineStyle(2, 0x80939a, 0.8).strokeRect(x-15,y-9,30,18);
    });

    // Lampu lingkungan dekoratif untuk memberi sedikit kehidupan pada arena.
    [[90,260],[870,280],[300,80],[700,470]].forEach(([x,y], index) => {
      const light = this.add.circle(x, y, 3, 0x8dd9d0, 0.65);
      this.tweens.add({ targets: light, alpha: 0.18, duration: 900 + index * 170,
        yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
    });
  }

  createPlayer() {
    this.player = this.add.container(230, 300);
    const shadow = this.add.ellipse(0, 13, 30, 12, 0x071017, 0.55);
    const body = this.add.rectangle(0, 0, 22, 30, 0x8dd9d0).setStrokeStyle(2, 0xd8fff8);
    const head = this.add.circle(0, -20, 9, 0xe6c9a5).setStrokeStyle(2, 0x382f2b);
    this.player.add([shadow, body, head]);
    this.player.setDepth(10);
  }

  createInteractables() {
    this.interactables = [];

    const beacon = this.add.container(690, 245);
    const beaconGlow = this.add.circle(0, 0, 23, 0x3c8e9b, 0.22).setStrokeStyle(2, 0x8dd9d0);
    beacon.add([beaconGlow, this.add.circle(0, 0, 9, 0x8dd9d0),
      this.add.rectangle(0, 30, 5, 34, 0x65818c)]);
    this.tweens.add({ targets: beaconGlow, alpha: 0.45, scale: 1.2,
      duration: 1100, yoyo: true, repeat: -1 });
    this.registerInteractable({
      id: "signal_beacon", name: "Penanda Sinyal", x: 690, y: 245, visual: beacon,
      range: 76,
      questKey: "beacon",
      pages: [
        "Sebuah penanda sinyal masih memancarkan cahaya redup.",
        "Perangkat ini belum terhubung ke sistem misi. Interaksi dasar berhasil."
      ]
    });

    const terminal = this.add.container(790, 390);
    terminal.add([
      this.add.rectangle(0, 0, 42, 34, 0x536b75).setStrokeStyle(2, 0x9bb5bd),
      this.add.rectangle(0, -3, 30, 18, 0x17232d).setStrokeStyle(2, 0x8dd9d0),
      this.add.circle(13, 22, 3, 0x8dd9d0)
    ]);
    this.registerInteractable({
      id: "test_terminal", name: "Terminal Uji", x: 790, y: 390, visual: terminal,
      range: 76,
      questKey: "terminal",
      pages: [
        "Terminal uji — objek interaktif kedua.",
        "Sistem interaksi memakai data objek yang terpisah dari kode dialog, sehingga objek baru dapat ditambahkan tanpa membuat ulang sistemnya."
      ]
    });

    const npc = this.add.container(445, 205);
    npc.add([
      this.add.ellipse(0, 15, 32, 10, 0x071017, 0.5),
      this.add.rectangle(0, 0, 23, 27, 0xb58bd6).setStrokeStyle(2, 0xe5d4f5),
      this.add.circle(0, -19, 9, 0xe6c9a5).setStrokeStyle(2, 0x382f2b),
      this.add.rectangle(0, -4, 8, 18, 0x354c60)
    ]);
    this.registerInteractable({
      id: "test_npc", name: "NPC Uji", x: 445, y: 205, visual: npc,
      range: 82,
      questKey: "npc",
      pages: [
        "Halo, penjelajah. Ini adalah percakapan NPC untuk menguji sistem dialog Aetherbound.",
        "Dialog ini masih teks uji dan bukan bagian dari cerita atau lore resmi."
      ]
    });
  }

  registerInteractable(data) {
    const marker = this.add.circle(data.x, data.y - 48, 5, 0xf2d58a, 0.9)
      .setStrokeStyle(1, 0xfff0c4).setVisible(false);
    this.interactables.push({ ...data, marker });
  }

  createInterface() {
    this.add.text(24, 20, "AREA: SHARD OUTSKIRTS  |  STATUS: EXPLORATION TEST", {
      fontFamily: "monospace", fontSize: "14px", color: "#c5d5df"
    }).setScrollFactor(0).setDepth(30);

    this.prompt = this.add.text(WORLD.width / 2, WORLD.height - 42, "Jelajahi area", {
      fontFamily: "system-ui", fontSize: "16px", color: "#8dd9d0",
      backgroundColor: "#101923cc", padding: { x: 12, y: 7 }
    }).setOrigin(0.5).setDepth(30);

    this.dialogPanel = this.add.rectangle(WORLD.width / 2, 425, 850, 158, 0x0b121b, 0.96)
      .setStrokeStyle(2, 0x55717e).setDepth(40).setVisible(false);
    this.dialogTitle = this.add.text(80, 365, "", {
      fontFamily: "system-ui", fontSize: "20px", color: "#8dd9d0",
      fontStyle: "bold"
    }).setDepth(41).setVisible(false);
    this.dialogBody = this.add.text(80, 402, "", {
      fontFamily: "system-ui", fontSize: "17px", color: "#eff4f7",
      wordWrap: { width: 790 }, lineSpacing: 5
    }).setDepth(41).setVisible(false);
    this.dialogHint = this.add.text(880, 486, "INTERAKSI / E / SPACE  •  LANJUT", {
      fontFamily: "monospace", fontSize: "11px", color: "#a9bbc5"
    }).setOrigin(1, 0.5).setDepth(41).setVisible(false);
  }


  createQuestTracker() {
    this.questObjectives = {
      npc: "Temui NPC Uji",
      terminal: "Periksa Terminal Uji",
      beacon: "Periksa Penanda Sinyal"
    };
    this.questCompleted = new Set();
    this.questPanel = this.add.text(24, 52, "", {
      fontFamily: "system-ui", fontSize: "13px", color: "#e7f0f4",
      backgroundColor: "#101923dd", padding: { x: 10, y: 8 },
      lineSpacing: 4
    }).setDepth(32);
    this.refreshQuestTracker();
  }

  refreshQuestTracker() {
    const keys = Object.keys(this.questObjectives);
    const count = this.questCompleted.size;
    const lines = keys.map(key =>
      (this.questCompleted.has(key) ? "✓ " : "○ ") + this.questObjectives[key]
    );
    this.questPanel.setText(
      "TUGAS UJI  " + count + "/" + keys.length + "\n" + lines.join("\n") +
      (count === keys.length ? "\n\nUJI EKSPLORASI SELESAI" : "")
    );
  }

  update(_, delta) {
    if (this.dialog) {
      if (Phaser.Input.Keyboard.JustDown(this.keys.SPACE) ||
          Phaser.Input.Keyboard.JustDown(this.keys.E)) this.handleAction();
      return;
    }

    const k = this.keys;
    const up = k.W.isDown || k.UP.isDown || movement.up;
    const down = k.S.isDown || k.DOWN.isDown || movement.down;
    const left = k.A.isDown || k.LEFT.isDown || movement.left;
    const right = k.D.isDown || k.RIGHT.isDown || movement.right;
    let dx = (right ? 1 : 0) - (left ? 1 : 0);
    let dy = (down ? 1 : 0) - (up ? 1 : 0);
    if (dx && dy) { dx *= Math.SQRT1_2; dy *= Math.SQRT1_2; }

    const stepX = dx * this.speed * delta / 1000;
    const stepY = dy * this.speed * delta / 1000;
    const nextX = Phaser.Math.Clamp(this.player.x + stepX, 28, WORLD.width - 28);
    const nextY = Phaser.Math.Clamp(this.player.y + stepY, 55, WORLD.height - 28);

    // Uji collision axis-by-axis agar pemain dapat menyusuri sisi reruntuhan.
    if (!this.isBlocked(nextX, this.player.y)) this.player.x = nextX;
    if (!this.isBlocked(this.player.x, nextY)) this.player.y = nextY;

    let nearest = null;
    let nearestDistance = Infinity;
    for (const item of this.interactables) {
      const distance = Phaser.Math.Distance.Between(this.player.x, this.player.y, item.x, item.y);
      if (distance < item.range && distance < nearestDistance) {
        nearest = item;
        nearestDistance = distance;
      }
      item.marker.setVisible(distance < item.range);
    }
    this.nearbyTarget = nearest;
    this.prompt.setText(nearest
      ? "Tekan INTERAKSI / E untuk: " + nearest.name
      : "Jelajahi area dan dekati objek atau NPC");
    if (Phaser.Input.Keyboard.JustDown(k.SPACE) || Phaser.Input.Keyboard.JustDown(k.E)) {
      this.handleAction();
    }
  }

  isBlocked(x, y) {
    const playerRadius = 12;
    return this.obstacles.some(([obstacleX, obstacleY]) =>
      Math.abs(x - obstacleX) < 15 + playerRadius &&
      Math.abs(y - obstacleY) < 9 + playerRadius
    );
  }

  handleAction() {
    if (this.dialog) {
      this.dialogPage += 1;
      if (this.dialogPage >= this.dialog.pages.length) {
        this.closeDialog();
      } else {
        this.dialogBody.setText(this.dialog.pages[this.dialogPage]);
      }
      return;
    }
    if (!this.nearbyTarget) return;
    this.dialog = this.nearbyTarget;
    if (this.dialog.questKey && !this.questCompleted.has(this.dialog.questKey)) {
      this.questCompleted.add(this.dialog.questKey);
      this.refreshQuestTracker();
    }
    this.dialogPage = 0;
    this.dialogTitle.setText(this.dialog.name);
    this.dialogBody.setText(this.dialog.pages[0]);
    [this.dialogPanel, this.dialogTitle, this.dialogBody, this.dialogHint]
      .forEach(element => element.setVisible(true));
  }

  closeDialog() {
    this.dialog = null;
    [this.dialogPanel, this.dialogTitle, this.dialogBody, this.dialogHint]
      .forEach(element => element.setVisible(false));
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
  const press = event => {
    event.preventDefault();
    movement[dir] = true;
    if (button.setPointerCapture) button.setPointerCapture(event.pointerId);
  };
  const release = event => {
    event.preventDefault();
    movement[dir] = false;
  };
  button.addEventListener("pointerdown", press);
  button.addEventListener("pointerup", release);
  button.addEventListener("pointercancel", release);
  button.addEventListener("lostpointercapture", release);
});

document.getElementById("interact").addEventListener("pointerdown", event => {
  event.preventDefault();
  window.aetherboundScene?.handleAction();
});
