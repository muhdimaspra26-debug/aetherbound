(function (root) {
  "use strict";

  const WAVES = Object.freeze([
    Object.freeze({ id: "scrap-drone-mk1", name: "SCRAP DRONE MK-I", subtitle: "UNIT PATROLI SEKTOR 9", hp: 140, lane: 360, tint: 0x94a3b8 }),
    Object.freeze({ id: "striker-drone-mk2", name: "STRIKER DRONE MK-II", subtitle: "PENYERANG CEPAT SEKTOR 9", hp: 185, lane: 390, tint: 0xf59e0b }),
    Object.freeze({ id: "sentinel-core-mk3", name: "SENTINEL CORE MK-III", subtitle: "PROTOTIPE BERAT SEKTOR 9", hp: 230, lane: 420, tint: 0xef4444 })
  ]);
  const PATTERNS = Object.freeze(["RAM", "LASER", "SLAM"]);
  const RULES = Object.freeze({
    meleeEnergy: 12, dodgeCost: 18, perfectGuardWindowMs: 240,
    dodgeWindowMs: 360, perfectGuardEnergy: 24, perfectDodgeEnergy: 20,
    guardDamageMultiplier: 0.22
  });

  function makeWaveEnemy(wave, index) {
    return {
      id: wave.id, side: "enemy", x: 690, y: wave.lane, hp: wave.hp, maxHp: wave.hp,
      speed: 82 + index * 10, facing: -1, attackCooldown: 450, attackMs: 0,
      hitFlash: 0, guarding: false, dodgeCooldown: 0, dodgeMs: 0, telegraphMs: 0,
      telegraphType: PATTERNS[index % PATTERNS.length], targetId: "player-dummy",
      staggerMs: 0
    };
  }

  function createState(baseState) {
    const enemy = makeWaveEnemy(WAVES[0], 0);
    return {
      ...baseState, result: null, waveIndex: 0, enemies: [enemy], enemy,
      selectedTargetId: enemy.id, sektor9: true, patternIndex: 0,
      perfectGuardCount: 0, perfectDodgeCount: 0
    };
  }

  function withEnemy(state, enemy) {
    return { ...state, enemy, enemies: [enemy], selectedTargetId: enemy.id };
  }

  function step(previous, input, deltaMs, originalStep) {
    const active = Boolean(previous?.sektor9);
    if (!active) return originalStep(previous, input, deltaMs);
    const dt = Math.max(0, Math.min(100, Number(deltaMs) || 0));
    const oldEnemy = previous.enemy;
    const command = { ...(input || {}) };
    const laneDirection = Math.sign(Number(command.moveY) || 0);
    const lanes = [360, 390, 420];
    let laneTarget = null;
    if (laneDirection && (previous.player.laneChangeCooldownMs || 0) <= 0) {
      let laneIndex = lanes.reduce((best, lane, index) =>
        Math.abs(lane - previous.player.y) < Math.abs(lanes[best] - previous.player.y) ? index : best, 0);
      laneTarget = lanes[Math.max(0, Math.min(lanes.length - 1, laneIndex + laneDirection))];
    }
    command.moveY = 0;
    const manualOverride = Boolean(command.attack || command.skill || command.dodge ||
      command.guard || command.move || command.moveX || command.moveY);
    if (root.__aetherboundSektor9Ai && !manualOverride) {
      const distance = Math.abs(previous.enemy.x - previous.player.x);
      const laneGap = previous.enemy.y - previous.player.y;
      if (previous.enemy.telegraphMs > 0 && previous.enemy.telegraphMs <= RULES.perfectGuardWindowMs) {
        command.guard = true;
      } else if (previous.player.energy >= 35 && previous.player.skillCooldownMs <= 0 && distance <= 170) {
        command.skill = true;
      } else if (distance <= 92 && Math.abs(laneGap) <= 34) {
        command.attack = true;
      } else {
        command.move = Math.abs(laneGap) > 34 ? 0 : (previous.enemy.x >= previous.player.x ? 1 : -1);
        command.moveY = Math.abs(laneGap) > 34 ? Math.sign(laneGap) : 0;
      }
    }
    const startedDodge = Boolean(command.dodge && previous.player.dodgeCooldown <= 0);
    if (startedDodge && (previous.player.energy || 0) < RULES.dodgeCost) command.dodge = false;
    const oldHp = previous.player.hp;
    const guardAgeMs = command.guard
      ? (previous.player.guarding ? (previous.player.guardAgeMs || 0) + dt : dt) : 0;
    const dodgeWasActive = startedDodge || (previous.player.dodgeMs || 0) > 0;
    const next = originalStep(previous, command, dt);
    next.sektor9 = true;
    next.waveIndex = previous.waveIndex || 0;
    next.patternIndex = previous.patternIndex || 0;
    next.perfectGuardCount = previous.perfectGuardCount || 0;
    next.perfectDodgeCount = previous.perfectDodgeCount || 0;
    next.lastDefense = previous.lastDefense || null;
    let player = { ...next.player,
      y: laneTarget === null ? next.player.y : laneTarget,
      laneChangeCooldownMs: laneTarget === null
        ? Math.max(0, (previous.player.laneChangeCooldownMs || 0) - dt) : 220
    };
    let enemy = next.enemy;
    let energy = player.energy || 0;

    if (startedDodge && command.dodge && player.dodgeMs > 0) energy = Math.max(0, energy - RULES.dodgeCost);

    const playerHit = Boolean(command.attack &&
      (previous.player.attackCooldown || 0) <= dt &&
      root.AetherboundBattleLogic?.inFrontAndRange?.(previous.player, oldEnemy, 78));
    const hitEnemy = enemy.hp < oldEnemy.hp;
    const comboTimer = Math.max(0, (previous.player.comboTimer || 0) - dt);
    if (playerHit && hitEnemy && command.attack && player.attackMs > 0) {
      const comboIndex = (previous.player.comboTimer || 0) > 0
        ? ((previous.player.comboIndex || 0) + 1) % 3 : 0;
      const comboDamage = [14, 17, 25][comboIndex];
      enemy = { ...enemy, hp: Math.max(0, oldEnemy.hp - Math.max(0, oldEnemy.hp - enemy.hp - 24) - comboDamage), hitFlash: 150 };
      player = { ...player, comboIndex, comboTimer: 680 };
      energy = Math.min(player.maxEnergy || 100, energy + RULES.meleeEnergy);
      if (enemy.hp > 0) next.result = null;
    } else {
      player = { ...player, comboTimer };
    }

    const enemyAttackResolved = oldEnemy.telegraphMs > 0 && oldEnemy.telegraphMs <= dt;
    const aimedAtPlayer = oldEnemy.targetId === player.id;
    const incomingDamage = Math.max(0, oldHp - player.hp);
    let perfectGuard = false;
    let perfectDodge = false;

    if (enemyAttackResolved && aimedAtPlayer && incomingDamage > 0 && command.guard && guardAgeMs <= RULES.perfectGuardWindowMs) {
      perfectGuard = true;
      energy = Math.min(player.maxEnergy || 100, energy + RULES.perfectGuardEnergy);
      player = { ...player, hp: oldHp };
      enemy = { ...enemy, staggerMs: 720, attackCooldown: Math.max(enemy.attackCooldown, 1250) };
    } else if (enemyAttackResolved && aimedAtPlayer && command.guard && incomingDamage > 0) {
      // The source prototype's 78% mitigation is stricter than the shared
      // prototype guard. Restore the difference without changing combat actions.
      const desiredDamage = Math.max(1, Math.round(incomingDamage * RULES.guardDamageMultiplier / 0.35));
      player = { ...player, hp: Math.min(player.maxHp, player.hp + incomingDamage - desiredDamage) };
    }

    if (enemyAttackResolved && aimedAtPlayer && dodgeWasActive &&
        (player.dodgeMs > 0 || previous.player.dodgeMs > 0) && incomingDamage === 0) {
      perfectDodge = true;
      energy = Math.min(player.maxEnergy || 100, energy + RULES.perfectDodgeEnergy);
    }

    if (perfectGuard || perfectDodge) {
      next.perfectGuardCount = (previous.perfectGuardCount || 0) + (perfectGuard ? 1 : 0);
      next.perfectDodgeCount = (previous.perfectDodgeCount || 0) + (perfectDodge ? 1 : 0);
      next.lastDefense = perfectGuard ? "PERFECT GUARD" : "PERFECT DODGE";
    }
    next.player = { ...player, energy, guardAgeMs };
    enemy = { ...enemy, staggerMs: (oldEnemy.staggerMs || 0) > 0 ? Math.max(0, oldEnemy.staggerMs - dt) : (enemy.staggerMs || 0) };
    next.enemy = enemy;
    next.enemies = [enemy];
    return next;
  }

  function install() {
    const logic = root.AetherboundBattleLogic;
    if (!logic || typeof logic.stepBattle !== "function") return false;

    // Keep the shared combat logic immutable. Sektor 9 gets a scene-local
    // adapter only after its own battle state is created.
    const Scene = root.AetherboundBattleScene;
    if (!Scene?.prototype || Scene.prototype.__sektor9Wrapped) return false;
    const proto = Scene.prototype;
    const originalCreate = proto.create;
    const originalUpdate = proto.update;
    const originalDrawArena = proto.drawArena;
    proto.drawArena = function () {
      if (!root.AetherboundSektor9Mode?.active) return originalDrawArena.call(this);
      this.cameras.main.setBackgroundColor("#0b1118");
      const g = this.add.graphics().setDepth(0);
      g.fillStyle(0x101820, 1).fillRect(0, 0, 960, 540);
      g.fillStyle(0x1b2730, 1).fillRect(0, 0, 960, 326);
      g.fillStyle(0x26343d, 1).fillPoints([
        { x: 0, y: 326 }, { x: 960, y: 326 }, { x: 960, y: 540 }, { x: 0, y: 540 }
      ], true);
      g.lineStyle(2, 0x50616b, 0.8);
      for (let x = 32; x <= 960; x += 96) {
        g.lineBetween(x, 34, x, 320);
        g.lineBetween(x, 320, 480 + (x - 480) * 0.92, 540);
      }
      for (const x of [110, 310, 650, 850]) {
        g.fillStyle(0x344550, 1).fillRect(x, 78, 42, 238);
        g.lineStyle(2, 0x71818a, 0.75).strokeRect(x, 78, 42, 238);
        g.fillStyle(0x22d3ee, 0.85).fillRect(x + 17, 94, 5, 202);
      }
      g.lineStyle(4, 0x22d3ee, 0.65).lineBetween(0, 112, 960, 112);
      g.lineStyle(2, 0x0891b2, 0.85).lineBetween(0, 122, 960, 122);
      g.lineStyle(3, 0xf59e0b, 0.85).lineBetween(0, 330, 960, 330);
      g.lineStyle(3, 0xf59e0b, 0.65).lineBetween(0, 468, 960, 468);
      for (const y of [360, 390, 420]) {
        g.lineStyle(1, 0x22d3ee, 0.24).lineBetween(0, y, 960, y);
        g.fillStyle(0x22d3ee, 0.055).fillRect(0, y - 13, 960, 26);
      }
      for (let x = 24; x < 960; x += 48) {
        g.fillStyle(0xf59e0b, 0.75).fillRect(x, 334, 24, 5);
        g.fillStyle(0xf59e0b, 0.55).fillRect(x, 460, 24, 5);
      }
      for (let i = 0; i < 38; i++) {
        const x = (i * 137) % 960;
        const y = 145 + ((i * 71) % 300);
        g.fillStyle(i % 3 === 0 ? 0x22d3ee : 0x94a3b8, 0.2);
        g.fillCircle(x, y, i % 4 === 0 ? 2 : 1);
      }
    };

    proto.create = function () {
      originalCreate.call(this);
      if (!root.AetherboundSektor9Mode?.active) return;
      this.state = createState(this.state);
      const sharedLogic = root.AetherboundBattleLogic;
      this.logic = Object.freeze({
        ...sharedLogic,
        stepBattle(previous, input = {}, deltaMs = 16) {
          return step(previous, input, deltaMs, sharedLogic.stepBattle.bind(sharedLogic));
        }
      });
      if (this.targetSelect) {
        this.targetSelect.replaceChildren(new Option(WAVES[0].name, WAVES[0].id));
        this.targetSelect.value = WAVES[0].id;
      }
      this.sektor9WaveIndex = 0;
      this.sektor9PatternIndex = 0;
      this.sektor9Hazard = this.add.graphics().setDepth(850);
      this.sektor9Banner = this.add.text(480, 24, "", {
        fontFamily: "monospace", fontSize: "16px", color: "#fbbf24",
        stroke: "#101820", strokeThickness: 4, align: "center"
      }).setOrigin(0.5).setDepth(1200);
      this.sektor9PatternLabel = this.add.text(480, 76, "", {
        fontFamily: "monospace", fontSize: "13px", color: "#fcd34d",
        stroke: "#101820", strokeThickness: 3
      }).setOrigin(0.5).setDepth(1200);
      this.enemyVisuals.slice(1).forEach(entry => entry.visual.root.setVisible(false));
      this.enemyVisuals[0].id = this.state.enemy.id;
      this.enemyVisual = this.enemyVisuals[0].visual;
      this.sektor9UpdateBanner();
    };

    proto.update = function (time, delta) {
      const before = this.state;
      originalUpdate.call(this, time, delta);
      if (!this.state?.sektor9) return;
      this.sektor9AfterUpdate(before, this.state, delta);
    };

    proto.sektor9UpdateBanner = function () {
      const wave = WAVES[this.sektor9WaveIndex];
      if (!wave) return;
      this.sektor9Banner.setText("SEKTOR 9  •  GELOMBANG " + (this.sektor9WaveIndex + 1) + "/3");
      this.sektor9PatternLabel.setText(wave.name + "  —  " + wave.subtitle);
      this.statusLabel.textContent = "GELOMBANG " + (this.sektor9WaveIndex + 1) + "/3 · " + wave.name;
      this.syncHud();
      const heading = document.getElementById("battle-enemy-heading");
      if (heading) heading.textContent = wave.name;
    };

    proto.sektor9AfterUpdate = function (before, current, delta) {
      if (!this.sektor9Hazard || !current.enemy) return;
      if ((current.perfectGuardCount || 0) > (before?.perfectGuardCount || 0) ||
          (current.perfectDodgeCount || 0) > (before?.perfectDodgeCount || 0)) {
        const guardPerfect = (current.perfectGuardCount || 0) > (before?.perfectGuardCount || 0);
        this.audio?.playTone({
          frequency: guardPerfect ? 1040 : 1320, duration: 0.16,
          wave: "sine", bus: "sfx"
        });
        const label = this.add.text(this.state.player.x, this.state.player.y - 108,
          guardPerfect ? "PERFECT GUARD" : "PERFECT DODGE", {
            fontFamily: "monospace", fontSize: "17px", color: "#fbbf24",
            stroke: "#101820", strokeThickness: 4
          }).setOrigin(0.5).setDepth(1300);
        this.tweens.add({ targets: label, y: label.y - 34, alpha: 0, duration: 620,
          onComplete: () => label.destroy() });
      }
      if (current.result === "victory" && this.sektor9WaveIndex < WAVES.length - 1) {
        this.sektor9WaveIndex += 1;
        const nextWave = WAVES[this.sektor9WaveIndex];
        const enemy = makeWaveEnemy(nextWave, this.sektor9WaveIndex);
        this.state = withEnemy({ ...current, result: null, waveIndex: this.sektor9WaveIndex }, enemy);
        this.enemyVisuals[0].id = enemy.id;
        this.enemyVisuals[0].visual.root.setVisible(true);
        this.enemyVisuals[0].visual.root.setAlpha(1);
        this.enemyVisuals[0].visual.torso.setFillStyle(nextWave.tint);
        this.enemyVisuals[0].visual.root.setPosition(enemy.x, enemy.y);
        this.enemyVisuals[0].visual.root.setDepth(10 + enemy.y);
        this.sektor9UpdateBanner();
      } else if (current.result === "victory") {
        this.sektor9Banner.setText("SEKTOR 9  •  SEMUA GELOMBANG SELESAI");
        this.sektor9PatternLabel.setText("AREA AMAN");
      }

      const enemy = this.state.enemy;
      if (before?.enemy?.telegraphMs <= 0 && enemy.telegraphMs > 0) {
        const type = PATTERNS[this.sektor9PatternIndex++ % PATTERNS.length];
        const tagged = { ...enemy, telegraphType: type };
        this.state = withEnemy(this.state, tagged);
      }
      const target = this.state.player;
      const activeEnemy = this.state.enemy;
      const type = activeEnemy.telegraphType || "RAM";
      this.sektor9Hazard.clear();
      this.sektor9PatternLabel.setText(activeEnemy.telegraphMs > 0
        ? activeEnemy.name || (WAVES[this.sektor9WaveIndex].name + "  •  " + type + " INCOMING")
        : WAVES[this.sektor9WaveIndex].name + "  •  " + (this.state.lastDefense || "SIAPKAN SERANGAN"));
      if (activeEnemy.telegraphMs > 0) {
        const y = activeEnemy.y;
        const x = target.x;
        this.sektor9Hazard.lineStyle(3, 0xf59e0b, 0.9);
        if (type === "RAM") {
          this.sektor9Hazard.fillStyle(0xf59e0b, 0.18).fillRect(
            Math.min(activeEnemy.x, target.x) - 12, y - 32,
            Math.max(24, Math.abs(target.x - activeEnemy.x) + 24), 64);
          this.sektor9Hazard.strokeRect(Math.min(activeEnemy.x, target.x) - 12, y - 32,
            Math.max(24, Math.abs(target.x - activeEnemy.x) + 24), 64);
        } else if (type === "LASER") {
          this.sektor9Hazard.lineStyle(2, 0xfbbf24, 0.95).lineBetween(activeEnemy.x, y - 48, x, target.y - 48);
          this.sektor9Hazard.lineStyle(1, 0xfde68a, 0.7).lineBetween(activeEnemy.x, y - 38, x, target.y - 38);
        } else {
          this.sektor9Hazard.fillStyle(0xf59e0b, 0.18).fillCircle(x, target.y - 18, 44);
          this.sektor9Hazard.strokeCircle(x, target.y - 18, 44);
          this.sektor9Hazard.strokeCircle(x, target.y - 18, 30);
        }
        this.sektor9PatternLabel.setText(type + "  •  BERSIAP");
      }
      if (this.state.lastDefense) {
        this.statusLabel.textContent = this.state.lastDefense + "  •  " + this.statusLabel.textContent;
      }
      if (this.state.enemy.staggerMs > 0) {
        this.enemyVisuals[0].visual.root.setAlpha(0.58);
      } else if (this.state.enemy.hp > 0) {
        this.enemyVisuals[0].visual.root.setAlpha(1);
      }
      this.syncHud();
      this.enemyHp.max = this.state.enemy.maxHp;
      this.enemyHp.value = this.state.enemy.hp;
      const wave = WAVES[this.sektor9WaveIndex];
      const heading = document.getElementById("battle-enemy-heading");
      if (heading) heading.textContent = wave.name;
      this.enemyVisuals[0].visual.torso.setFillStyle(wave.tint);
      if (this.targetSelect && this.targetSelect.value !== this.state.enemy.id) {
        this.targetSelect.value = this.state.enemy.id;
      }
    };
    proto.__sektor9Wrapped = true;
    return true;
  }

  const api = Object.freeze({
    waves: WAVES, patterns: PATTERNS, rules: RULES,
    createState, makeWaveEnemy, step,
    get active() { return Boolean(root.__aetherboundSektor9Active); },
    activate() { root.__aetherboundSektor9Active = true; },
    deactivate() { root.__aetherboundSektor9Active = false; }
  });
  root.AetherboundSektor9Mode = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;

  if (root.AetherboundBattleLogic && root.AetherboundBattleScene) install();
  else if (root.document && root.setInterval) {
    const timer = root.setInterval(() => {
      if (root.AetherboundBattleLogic && root.AetherboundBattleScene) {
        root.clearInterval(timer);
        install();
      }
    }, 0);
  }

  if (typeof document !== "undefined") {
    const aiToggle = document.getElementById("sektor9-ai-toggle");
    aiToggle?.addEventListener("click", () => {
      root.__aetherboundSektor9Ai = !root.__aetherboundSektor9Ai;
      aiToggle.textContent = root.__aetherboundSektor9Ai ? "AI ASSIST: ON" : "AI ASSIST: OFF";
      aiToggle.setAttribute("aria-pressed", String(root.__aetherboundSektor9Ai));
    });
    const launch = document.getElementById("sektor9-launch");
    const standard = document.getElementById("battle-launch");
    const exit = document.getElementById("battle-exit");
    launch?.addEventListener("click", () => {
      api.activate();
      root.document?.body?.classList.add("sektor9-active");
      standard?.click();
    });
    exit?.addEventListener("click", () => {
      api.deactivate();
      root.document?.body?.classList.remove("sektor9-active");
      root.__aetherboundSektor9Ai = false;
      if (aiToggle) {
        aiToggle.textContent = "AI ASSIST: OFF";
        aiToggle.setAttribute("aria-pressed", "false");
      }
    });
  }
})(typeof window !== "undefined" ? window : globalThis);
