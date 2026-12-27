const WORLD = window.AetherboundWorld;
const DEPTH = WORLD.depth;
const assetRuntimeApi = window.AetherboundAssetRuntime;
window.AetherboundAssetRuntimeReady = typeof assetRuntimeApi?.initialize === "function"
  ? Promise.resolve()
    .then(() => assetRuntimeApi.initialize())
    .then(state => {
      window.AetherboundAssetState = state;
      if (!state.ready && state.error) {
        console.warn("Aetherbound optional asset runtime unavailable; procedural fallback remains active.", state.error);
      }
      return state;
    })
    .catch(error => {
      const state = { ready: false, registry: null, media: null, error };
      window.AetherboundAssetState = state;
      console.warn("Aetherbound optional asset runtime unavailable; procedural fallback remains active.", error);
      return state;
    })
  : Promise.resolve({
    ready: false,
    registry: null,
    media: null,
    error: new Error("Asset runtime API is unavailable.")
  });
const movement = { up: false, down: false, left: false, right: false };
const battleMovement = { up: false, down: false, left: false, right: false };
window.AetherboundInputState = movement;
window.AetherboundBattleInputState = battleMovement;

const battleKeyMap = {
  KeyW: "up", ArrowUp: "up", KeyS: "down", ArrowDown: "down",
  KeyA: "left", ArrowLeft: "left", KeyD: "right", ArrowRight: "right",
  w: "up", ArrowUp: "up", s: "down", ArrowDown: "down",
  a: "left", ArrowLeft: "left", d: "right", ArrowRight: "right"
};
const setBattleKey = (event, active) => {
  const direction = battleKeyMap[event.code] || battleKeyMap[event.key];
  if (direction) battleMovement[direction] = active;
};
// Capture before Phaser's keyboard manager so scene focus cannot swallow movement.
window.addEventListener("keydown", event => setBattleKey(event, true), true);
window.addEventListener("keyup", event => setBattleKey(event, false), true);
window.addEventListener("blur", () => {
  for (const direction of Object.keys(battleMovement)) battleMovement[direction] = false;
});
const { resolveMovement, completeQuestObjective, getQuestProgress, advanceDialog, findNearestInteractable } = window.AetherboundLogic;
const AUDIO_MANAGER = window.AetherboundAudio.createAudioManager(window);
AUDIO_MANAGER.setMuted(true);
window.AetherboundAudioManager = AUDIO_MANAGER;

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
    this.prompt = document.getElementById("interaction-prompt");
    this.dialogOverlay = document.getElementById("dialog-overlay");
    this.dialogTitle = document.getElementById("dialog-title");
    this.dialogBody = document.getElementById("dialog-body");
    this.dialogHint = document.getElementById("dialog-hint");
    this.dialogReturnFocus = null;
    if (!this.prompt || !this.dialogOverlay || !this.dialogTitle || !this.dialogBody || !this.dialogHint) {
      throw new Error("Responsive game UI elements are missing from the page.");
    }
    this.dialogOverlay.addEventListener("keydown", event => {
      const key = event.key.toLowerCase();
      if (key !== "enter" && key !== " " && key !== "e") return;
      event.preventDefault();
      event.stopPropagation();
      this.handleAction();
    });
  }


  createQuestTracker() {
    this.questObjectives = {
      npc: "Temui NPC Uji",
      terminal: "Periksa Terminal Uji",
      beacon: "Periksa Penanda Sinyal"
    };
    let savedProgress = null;
    try { savedProgress = window.localStorage.getItem("aetherbound.exploration-quest.v1"); } catch (_) {}
    this.questCompleted = new Set(window.AetherboundLogic.parseQuestProgress(savedProgress, this.questObjectives));
    this.syncInteractableCompletionVisuals();
    this.questPanel = document.getElementById("quest-panel");
    if (!this.questPanel) throw new Error("Quest panel is missing from the page.");
    this.refreshQuestTracker();
  }

  syncInteractableCompletionVisuals() {
    for (const item of this.interactables) {
      const completed = this.questCompleted.has(item.questKey);
      item.completed = completed;
      item.marker.setFillStyle(completed ? 0x8dd9d0 : 0xf2d58a, 0.95);
      item.marker.setStrokeStyle(2, completed ? 0xe6fff8 : 0xfff0c4);
      item.marker.setScale(completed ? 1.25 : 1);
    }
  }

  showObjectiveCompletion(item) {
    const toast = this.add.text(item.x, item.y - 66, "OBJEKTIF SELESAI", {
      fontFamily: "monospace",
      fontSize: "13px",
      fontStyle: "bold",
      color: "#a8f3e7",
      stroke: "#17232d",
      strokeThickness: 4
    }).setOrigin(0.5, 1).setDepth(DEPTH.ui + 10);
    this.lastObjectiveToast = toast;
    this.tweens.add({
      targets: toast,
      y: item.y - 96,
      alpha: 0,
      duration: 1250,
      ease: "Cubic.Out",
      onComplete: () => toast.destroy()
    });
  }

  persistQuestProgress() {
    try {
      const serialized = window.AetherboundLogic.serializeQuestProgress(this.questCompleted, this.questObjectives);
      window.localStorage.setItem("aetherbound.exploration-quest.v1", serialized);
      return true;
    } catch (_) {
      // Storage can be unavailable in private/restricted browser contexts; gameplay remains usable.
      return false;
    }
  }

  refreshQuestTracker() {
    const keys = Object.keys(this.questObjectives);
    const progress = getQuestProgress(this.questCompleted, this.questObjectives);
    const count = progress.completed;
    const lines = keys.map(key =>
      (this.questCompleted.has(key) ? "✓ " : "○ ") + this.questObjectives[key]
    );
    this.questPanel.textContent =
      "TUGAS UJI  " + count + "/" + keys.length + "\n" + lines.join("\n") +
      (progress.allComplete ? "\n\nUJI EKSPLORASI SELESAI" : "");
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
    this.prompt.textContent = this.nearbyTarget
      ? (this.nearbyTarget.completed
        ? "✓ Sudah diperiksa: " + this.nearbyTarget.name + " — E untuk lihat lagi"
        : "Tekan INTERAKSI / E untuk: " + this.nearbyTarget.name)
      : "Jelajahi area dan dekati objek atau NPC";
    if (Phaser.Input.Keyboard.JustDown(k.SPACE) || Phaser.Input.Keyboard.JustDown(k.E)) {
      this.handleAction();
    }
  }

  handleAction() {
    if (this.dialog) {
      this.audio?.playTone({ frequency: 520, duration: 0.065, bus: "sfx" });
      const step = advanceDialog(this.dialog, this.dialogPage);
      if (step.closed) this.closeDialog();
      else {
        this.dialogPage = step.page;
        this.dialogBody.textContent = step.text;
      }
      return;
    }
    if (!this.nearbyTarget) return;
    const interactionTones = { test_npc: 660, test_terminal: 520, signal_beacon: 780 };
    this.audio?.playTone({
      frequency: interactionTones[this.nearbyTarget.id] || 620,
      duration: 0.085,
      wave: "triangle",
      bus: "sfx"
    });
    this.dialog = this.nearbyTarget;
    if (completeQuestObjective(this.questCompleted, this.dialog.questKey, this.questObjectives)) {
      this.persistQuestProgress();
      this.syncInteractableCompletionVisuals();
      this.showObjectiveCompletion(this.dialog);
      this.refreshQuestTracker();
      this.audio?.playTone({ frequency: 960, duration: 0.12, wave: "sine", bus: "sfx" });
    }
    this.dialogPage = 0;
    this.dialogTitle.textContent = this.dialog.name;
    this.dialogBody.textContent = this.dialog.pages[0];
    this.dialogReturnFocus = document.activeElement;
    this.dialogOverlay.hidden = false;
    this.dialogOverlay.focus();
    this.prompt.hidden = true;
    this.questPanel.hidden = true;
  }

  closeDialog() {
    this.audio?.playTone({ frequency: 390, duration: 0.075, wave: "sine", bus: "sfx" });
    this.dialog = null;
    this.dialogOverlay.hidden = true;
    if (this.dialogReturnFocus?.isConnected && typeof this.dialogReturnFocus.focus === "function") {
      this.dialogReturnFocus.focus();
    }
    this.dialogReturnFocus = null;
    this.prompt.hidden = false;
    this.questPanel.hidden = false;
  }
}

const config = {
  type: Phaser.AUTO,
  parent: "game",
  width: WORLD.width,
  height: WORLD.height,
  backgroundColor: "#17232d",
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  scene: [ExplorationScene, window.AetherboundBattleScene]
};
const game = new Phaser.Game(config);

const battleLaunch = document.getElementById("battle-launch");
const battleUi = document.getElementById("battle-ui");
battleLaunch.addEventListener("click", () => {
  document.querySelectorAll("[data-party-command]").forEach(select => {
    select.value = "AUTO";
  });
  document.body.classList.add("battle-active");
  battleUi.hidden = false;
  // ScenePlugin.start queues the outgoing shutdown and incoming start as one transition.
  game.scene.getScene("ExplorationScene").scene.start("BattlePrototypeScene");
});
document.getElementById("battle-dodge").addEventListener("click", () => {
  window.aetherboundBattleScene?.performDodge();
});
document.getElementById("battle-attack").addEventListener("click", () => {
  window.aetherboundBattleScene?.performAttack();
});
document.getElementById("battle-skill").addEventListener("click", () => {
  window.aetherboundBattleScene?.performSkill();
});
document.getElementById("battle-vector-lance").addEventListener("click", () => {
  window.aetherboundBattleScene?.performAbility("vector-lance");
});
document.getElementById("battle-aether-break").addEventListener("click", () => {
  window.aetherboundBattleScene?.performAbility("aether-break");
});
const battleGuard = document.getElementById("battle-guard");
const setBattleGuard = active => { window.aetherboundBattleScene?.setGuard(active); };
battleGuard.addEventListener("pointerdown", event => { event.preventDefault(); setBattleGuard(true); });
for (const eventName of ["pointerup", "pointercancel", "lostpointercapture"]) {
  battleGuard.addEventListener(eventName, () => setBattleGuard(false));
}
document.querySelectorAll("[data-party-command]").forEach(select => {
  select.addEventListener("change", () => {
    window.aetherboundBattleScene?.setPartyCommand(
      select.dataset.partyCommand, select.value);
  });
});

function exitBattlePrototype() {
  // Start from the active scene plugin so Phaser performs an atomic scene handoff.
  window.aetherboundBattleScene?.scene.start("ExplorationScene");
  document.body.classList.remove("battle-active");
  battleUi.hidden = true;
  document.getElementById("game-ui").hidden = false;
}
document.getElementById("battle-exit").addEventListener("click", exitBattlePrototype);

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
  const state = audioManager.getState();
  // Never claim audio is active when the browser/device could not unlock it.
  if (!state.supported || !state.unlocked) {
    audioManager.setMuted(true);
    audioToggle.textContent = "AUDIO: TIDAK TERSEDIA";
    audioToggle.setAttribute("aria-pressed", "false");
    audioStatus.textContent = !state.supported
      ? "Perangkat/browser tidak mendukung audio — game tetap berjalan"
      : "Audio belum dapat diaktifkan — coba lagi setelah interaksi";
    return;
  }
  const muted = audioManager.toggleMuted();
  audioToggle.textContent = muted ? "AUDIO: MATI" : "AUDIO: AKTIF";
  audioToggle.setAttribute("aria-pressed", String(!muted));
  audioStatus.textContent = muted ? "Audio dibisukan" : "Audio siap";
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
    battleMovement[dir] = true;
    if (button.setPointerCapture && event.pointerId !== undefined) {
      try { button.setPointerCapture(event.pointerId); } catch (_) { /* touch fallback remains active */ }
    }
  };
  const release = event => {
    event.preventDefault();
    movement[dir] = false;
    battleMovement[dir] = false;
  };
  button.addEventListener("pointerdown", press);
  button.addEventListener("pointerup", release);
  button.addEventListener("pointercancel", release);
  button.addEventListener("lostpointercapture", release);
  // Keep touch events as a fallback for mobile browsers/WebViews that do not
  // consistently synthesize Pointer Events for emulated or native touch input.
  button.addEventListener("touchstart", press, { passive: false });
  button.addEventListener("touchend", release, { passive: false });
  button.addEventListener("touchcancel", release, { passive: false });
});

document.getElementById("interact").addEventListener("click", event => {
  event.preventDefault();
  window.aetherboundScene?.handleAction();
});
