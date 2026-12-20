const WORLD = window.AetherboundWorld;
const DEPTH = WORLD.depth;
const movement = { up: false, down: false, left: false, right: false };
const { resolveMovement, completeQuestObjective, getQuestProgress, advanceDialog, findNearestInteractable } = window.AetherboundLogic;
const AUDIO_MANAGER = window.AetherboundAudio.createAudioManager(window);
AUDIO_MANAGER.setMuted(true);

class ExplorationScene extends Phaser.Scene {
  constructor() { super("ExplorationScene"); }

  create() {
    this.audio = AUDIO_MANAGER;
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
    this.environment = window.AetherboundEnvironment.drawTestEnvironment(this, WORLD, DEPTH);
    this.obstacles = WORLD.obstacles;
  }

  createPlayer() {
    this.player = this.add.container(WORLD.playerStart.x, WORLD.playerStart.y);
    const shadow = this.add.ellipse(0, 13, 30, 12, 0x071017, 0.55);
    const body = this.add.rectangle(0, 0, 22, 30, 0x8dd9d0).setStrokeStyle(2, 0xd8fff8);
    const head = this.add.circle(0, -20, 9, 0xe6c9a5).setStrokeStyle(2, 0x382f2b);
    this.player.add([shadow, body, head]);
    this.player.setDepth(DEPTH.actorBase + this.player.y + WORLD.renderDepthOffsets.player);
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
      id: "signal_beacon", name: "Penanda Sinyal", x: 690, y: 245, depthY: 245 + WORLD.renderDepthOffsets.beacon, visual: beacon,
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
      id: "test_terminal", name: "Terminal Uji", x: 790, y: 390, depthY: 390 + WORLD.renderDepthOffsets.terminal, visual: terminal,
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
      id: "test_npc", name: "NPC Uji", x: 445, y: 205, depthY: 205 + WORLD.renderDepthOffsets.npc, visual: npc,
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
      .setStrokeStyle(1, 0xfff0c4).setDepth(DEPTH.markerBase + data.y).setVisible(false);
    this.interactables.push({ ...data, marker });
  }

  createInterface() {
    this.add.text(24, 20, "AREA: SHARD OUTSKIRTS  |  STATUS: EXPLORATION TEST", {
      fontFamily: "monospace", fontSize: "14px", color: "#c5d5df"
    }).setScrollFactor(0).setDepth(DEPTH.ui);

    this.prompt = this.add.text(WORLD.width / 2, WORLD.height - 42, "Jelajahi area", {
      fontFamily: "system-ui", fontSize: "16px", color: "#8dd9d0",
      backgroundColor: "#101923cc", padding: { x: 12, y: 7 }
    }).setOrigin(0.5).setDepth(DEPTH.ui);

    this.dialogPanel = this.add.rectangle(WORLD.width / 2, 425, 850, 158, 0x0b121b, 0.96)
      .setStrokeStyle(2, 0x55717e).setDepth(DEPTH.dialog).setVisible(false);
    this.dialogTitle = this.add.text(80, 365, "", {
      fontFamily: "system-ui", fontSize: "20px", color: "#8dd9d0",
      fontStyle: "bold"
    }).setDepth(DEPTH.dialog + 1).setVisible(false);
    this.dialogBody = this.add.text(80, 402, "", {
      fontFamily: "system-ui", fontSize: "17px", color: "#eff4f7",
      wordWrap: { width: 790 }, lineSpacing: 5
    }).setDepth(DEPTH.dialog + 1).setVisible(false);
    this.dialogHint = this.add.text(880, 486, "INTERAKSI / E / SPACE  •  LANJUT", {
      fontFamily: "monospace", fontSize: "11px", color: "#a9bbc5"
    }).setOrigin(1, 0.5).setDepth(DEPTH.dialog + 1).setVisible(false);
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
    }).setDepth(DEPTH.ui + 1);
    this.refreshQuestTracker();
  }

  refreshQuestTracker() {
    const keys = Object.keys(this.questObjectives);
    const progress = getQuestProgress(this.questCompleted, this.questObjectives);
    const count = progress.completed;
    const lines = keys.map(key =>
      (this.questCompleted.has(key) ? "✓ " : "○ ") + this.questObjectives[key]
    );
    this.questPanel.setText(
      "TUGAS UJI  " + count + "/" + keys.length + "\n" + lines.join("\n") +
      (progress.allComplete ? "\n\nUJI EKSPLORASI SELESAI" : "")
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
    // Normalisasi diagonal dilakukan sekali di resolveMovement().

    // Gerak dan collision dihitung oleh helper yang dapat diuji terpisah.
    const position = resolveMovement(this.player.x, this.player.y, dx, dy, delta, this.speed,
      this.obstacles, WORLD.bounds);
    this.player.setPosition(position.x, position.y);
    this.player.setDepth(DEPTH.actorBase + this.player.y + WORLD.renderDepthOffsets.player);
    for (const item of this.interactables) item.visual.setDepth(DEPTH.actorBase + (item.depthY ?? item.y));

    for (const item of this.interactables) {
      const distance = Phaser.Math.Distance.Between(this.player.x, this.player.y, item.x, item.y);
      item.marker.setVisible(distance < item.range);
    }
    this.nearbyTarget = findNearestInteractable(this.player.x, this.player.y, this.interactables,
      (x1, y1, x2, y2) => Phaser.Math.Distance.Between(x1, y1, x2, y2));
    this.prompt.setText(this.nearbyTarget
      ? "Tekan INTERAKSI / E untuk: " + this.nearbyTarget.name
      : "Jelajahi area dan dekati objek atau NPC");
    if (Phaser.Input.Keyboard.JustDown(k.SPACE) || Phaser.Input.Keyboard.JustDown(k.E)) {
      this.handleAction();
    }
  }

  handleAction() {
    this.audio?.playTone({ frequency: this.dialog ? 520 : 660, duration: 0.07, bus: "sfx" });
    if (this.dialog) {
      const step = advanceDialog(this.dialog, this.dialogPage);
      if (step.closed) this.closeDialog();
      else {
        this.dialogPage = step.page;
        this.dialogBody.setText(step.text);
      }
      return;
    }
    if (!this.nearbyTarget) return;
    this.dialog = this.nearbyTarget;
    if (completeQuestObjective(this.questCompleted, this.dialog.questKey, this.questObjectives)) {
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

const audioToggle = document.getElementById("audio-toggle");
const audioStatus = document.getElementById("audio-status");
const audioVolume = document.getElementById("audio-volume");
const audioManager = AUDIO_MANAGER;
audioVolume.addEventListener("input", () => {
  audioManager.setVolume("master", Number(audioVolume.value) / 100);
});

async function unlockGameAudio() {
  const unlocked = await audioManager.unlock();
  const state = audioManager.getState();
  audioStatus.textContent = !state.supported ? "Audio tidak didukung — mode senyap" :
    unlocked ? (state.muted ? "Audio dibisukan" : "Audio siap") : "Audio tidak tersedia — game tetap berjalan";
}

audioToggle.addEventListener("click", async () => {
  await unlockGameAudio();
  const muted = audioManager.toggleMuted();
  audioToggle.textContent = muted ? "AUDIO: MATI" : "AUDIO: AKTIF";
  audioToggle.setAttribute("aria-pressed", String(!muted));
  audioStatus.textContent = muted ? "Audio dibisukan" :
    (audioManager.getState().unlocked ? "Audio siap" : "Audio tidak tersedia — game tetap berjalan");
  if (!muted) audioManager.playTone({ frequency: 740, duration: 0.08 });
});

// AudioContext hanya dibuat/resume setelah input nyata dari pengguna.
document.addEventListener("pointerdown", unlockGameAudio, { once: true, passive: true });
document.addEventListener("keydown", unlockGameAudio, { once: true });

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
