(function (root) {
  class BattlePrototypeScene extends Phaser.Scene {
    constructor() { super("BattlePrototypeScene"); }

    create() {
      this.logic = root.AetherboundBattleLogic;
      this.abilities = root.AetherboundAbilities;
      this.combatEvents = root.AetherboundCombatEvents;
      this.combatFeedback = root.AetherboundCombatFeedback;
      this.comboSystem = root.AetherboundComboSystem;
      this.audio = root.AetherboundAudioManager || null;
      this.partyLogic = root.AetherboundPartyLogic;
      this.partyState = this.partyLogic.createPartyState();
      // Explicit non-canon test companions exercise party runtime before
      // story recruitment and final ally assets are approved.
      for (const id of ["test-ally-01", "test-ally-02"]) {
        this.partyState = this.partyLogic.recruitMember(this.partyState, id).state;
      }
      this.partyState = this.partyLogic.setActiveParty(
        this.partyState, ["kaelen", "test-ally-01", "test-ally-02"]).state;
      this.state = this.logic.createBattleState(this.partyState);
      this.keys = this.input.keyboard.addKeys("W,A,S,D,UP,DOWN,LEFT,RIGHT,J,K,L,U,I,O,SPACE");
      // Keep keyboard input routed to Phaser after the launch button loses focus.
      const canvas = this.game.canvas;
      if (canvas) {
        canvas.setAttribute("tabindex", "0");
        canvas.focus({ preventScroll: true });
      }
      // Phaser keyboard events mirror into the shared state as a second path.
      // This complements the window capture handlers and survives focus changes.
      const keyDirections = {
        KeyW: "up", ArrowUp: "up", KeyS: "down", ArrowDown: "down",
        KeyA: "left", ArrowLeft: "left", KeyD: "right", ArrowRight: "right"
      };
      this.input.keyboard.on("keydown", event => {
        const direction = keyDirections[event.code] || keyDirections[event.key];
        if (direction) (root.AetherboundBattleInputState || {})[direction] = true;
      });
      this.input.keyboard.on("keyup", event => {
        const direction = keyDirections[event.code] || keyDirections[event.key];
        if (direction && root.AetherboundBattleInputState) root.AetherboundBattleInputState[direction] = false;
      });
      this.guardTouch = false;
      this.dodgeQueued = false;
      this.attackQueued = false;
      this.drawArena();
      this.playerVisual = this.createDummy(0x8dd9d0, 0xd8fff8, 0x354c60);
      const enemyPalettes = [[0xc9826d, 0xffd5c8, 0x583c42], [0x9d8bc7, 0xe5dcff, 0x493e62]];
      this.enemyVisuals = this.state.enemies.map((enemy, index) => ({
        id: enemy.id, visual: this.createDummy(...enemyPalettes[index % enemyPalettes.length])
      }));
      this.enemyVisual = this.enemyVisuals[0].visual;
      const allyPalettes = [
        [0x7eabd0, 0xd8efff, 0x354b68],
        [0xc1a16c, 0xffe8b7, 0x5c4a32]
      ];
      this.allyVisuals = this.state.allies.map((ally, index) => ({
        id: ally.id,
        visual: this.createDummy(...allyPalettes[index % allyPalettes.length])
      }));
      this.aggroLabels = ["player-dummy", ...this.state.allies.map(ally => ally.id)].map(id => ({
        id, label: this.add.text(0, 0, "TARGET", {
          fontFamily: "monospace", fontSize: "12px", color: "#ffb58a",
          stroke: "#17232d", strokeThickness: 4
        }).setOrigin(0.5).setVisible(false)
      }));
      this.incomingLabels = ["player-dummy", ...this.state.allies.map(ally => ally.id)].map(id => ({
        id, label: this.add.text(0, 0, "INCOMING", {
          fontFamily: "monospace", fontSize: "12px", fontStyle: "bold",
          color: "#ffd58a", stroke: "#17232d", strokeThickness: 5
        }).setOrigin(0.5).setVisible(false)
      }));
      this.partySlots = [...document.querySelectorAll("[data-party-member]")];
      this.comboLabel = document.getElementById("battle-combo-label");
      this.comboMeter = document.getElementById("battle-combo-meter");
      this.playerHp = document.getElementById("battle-player-hp");
      this.enemyHp = document.getElementById("battle-enemy-hp");
      this.playerHpLabel = document.getElementById("battle-player-hp-label");
      this.enemyHpLabel = document.getElementById("battle-enemy-hp-label");
      this.targetSelect = document.getElementById("battle-target");
      this.targetSelect?.addEventListener("change", () => this.setTarget(this.targetSelect.value));
      this.statusLabel = document.getElementById("battle-status");
      this.telegraphLabels = this.state.enemies.map(enemy => ({ id: enemy.id, label: this.add.text(0, 0, "!", { fontFamily: "monospace", fontSize: "24px", color: "#ffd58a", stroke: "#17232d", strokeThickness: 4 }).setOrigin(0.5).setVisible(false) }));
      this.telegraphLabel = this.telegraphLabels[0]?.label || null;
      root.aetherboundBattleScene = this;
      this.syncHud();
      this.events.once("shutdown", () => {
        if (root.aetherboundBattleScene === this) root.aetherboundBattleScene = null;
      });
    }

    drawArena() {
      this.cameras.main.setBackgroundColor("#17232d");
      const g = this.add.graphics();
      g.fillStyle(0x1c2b35, 1).fillRect(0, 0, 960, 540);
      g.fillStyle(0x243741, 1).fillRect(0, 0, 960, 340);
      g.lineStyle(2, 0x40545d, 0.8);
      for (let x = 48; x < 960; x += 96) {
        g.lineBetween(x, 40, x, 330);
        g.lineBetween(x, 330, x + 48, 390);
      }
      g.fillStyle(0x101920, 1).fillRect(0, 390, 960, 150);
      g.lineStyle(3, 0x6b8588, 0.9).lineBetween(0, 390, 960, 390);
      for (let x = 80; x < 960; x += 160) {
        g.fillStyle(0x344852, 1).fillRect(x, 354, 54, 36);
        g.lineStyle(2, 0x647b82, 0.7).strokeRect(x, 354, 54, 36);
      }
      for (let x = 90; x < 900; x += 180) {
        g.fillStyle(0x738d91, 0.25).fillCircle(x, 90, 4);
      }
    }

    createDummy(bodyColor, trimColor, legColor) {
      const root = this.add.container(0, 0);
      const shadow = this.add.ellipse(0, 0, 54, 16, 0x05090c, 0.55);
      const legs = this.add.rectangle(0, -15, 25, 26, legColor).setStrokeStyle(2, 0x17232d);
      const torso = this.add.rectangle(0, -47, 34, 42, bodyColor).setStrokeStyle(3, trimColor);
      const head = this.add.rectangle(0, -78, 24, 20, trimColor).setStrokeStyle(2, 0x17232d);
      const arm = this.add.rectangle(22, -48, 12, 30, bodyColor).setStrokeStyle(2, trimColor);
      const accent = this.add.rectangle(0, -48, 5, 31, 0x26343d);
      const shield = this.add.rectangle(34, -48, 13, 34, 0x79c8d4, 0.95)
        .setStrokeStyle(3, 0xd8fff8).setVisible(false);
      const slash = this.add.graphics().setVisible(false);
      slash.lineStyle(5, 0xe9fbff, 0.95);
      slash.beginPath();
      slash.arc(0, -48, 39, Phaser.Math.DegToRad(-58), Phaser.Math.DegToRad(42), false);
      slash.strokePath();
      root.add([shadow, legs, torso, head, arm, accent, shield, slash]);
      root.setDepth(10);
      return { root, torso, arm, shield, slash };
    }

    setTarget(targetId) {
      const target = this.state.enemies?.find(enemy => enemy.id === targetId && enemy.hp > 0);
      if (!target) return false;
      this.state.selectedTargetId = targetId;
      this.state.enemy = target;
      if (this.targetSelect) this.targetSelect.value = targetId;
      this.syncHud();
      return true;
    }

    queueAttack() { this.attackQueued = true; }
    setPartyCommand(memberId, type) {
      const result = this.partyLogic.setMemberCommand(
        this.partyState, memberId, type, type === "FOCUS" ? this.state.selectedTargetId : null);
      if (!result.ok) return false;
      this.partyState = result.state;
      this.state.partyCommands = { ...this.partyState.commands };
      this.syncHud();
      return true;
    }
    performAttack() {
      if (this.state.result) return;
      const previous = this.state;
      const guard = this.guardTouch || this.keys.K.isDown ||
        this.partyState.commands.kaelen?.type === "DEFEND";
      this.state = this.logic.stepBattle(previous, { attack: true, guard }, 0);
      this.playCombatFeedback(previous, this.state, { attack: true, guard, dodge: false });
      this.syncHud();
    }
    setGuard(active) { this.guardTouch = Boolean(active); }
    performDodge() { this.dodgeQueued = true; }
    performSkill() { return this.performAbility("arc-pulse"); }
    performAbility(abilityId) {
      if (this.state.result || !this.abilities.getAbility(abilityId)) return false;
      const previous = this.state;
      this.state = this.logic.stepBattle(previous, { abilityId }, 0);
      const used = (this.state.player.abilityCooldowns?.[abilityId] || 0) >
        (previous.player.abilityCooldowns?.[abilityId] || 0);
      if (used) this.playCombatFeedback(previous, this.state, { abilityId });
      this.syncHud();
      return used;
    }

    update(_, delta) {
      const k = this.keys;
      const touch = root.AetherboundBattleInputState || root.AetherboundInputState || {};
      const left = k.A.isDown || k.LEFT.isDown || touch.left;
      const right = k.D.isDown || k.RIGHT.isDown || touch.right;
      const up = k.W.isDown || k.UP.isDown || touch.up;
      const down = k.S.isDown || k.DOWN.isDown || touch.down;
      const move = (right ? 1 : 0) - (left ? 1 : 0);
      const moveY = (down ? 1 : 0) - (up ? 1 : 0);
      const attack = this.attackQueued || Phaser.Input.Keyboard.JustDown(k.J) ||
        Phaser.Input.Keyboard.JustDown(k.SPACE);
      const guard = this.guardTouch || k.K.isDown ||
        this.partyState.commands.kaelen?.type === "DEFEND";
      const dodge = this.dodgeQueued || Phaser.Input.Keyboard.JustDown(k.L);
      const skill = Phaser.Input.Keyboard.JustDown(k.U);
      const vectorLance = Phaser.Input.Keyboard.JustDown(k.I);
      const aetherBreak = Phaser.Input.Keyboard.JustDown(k.O);
      this.attackQueued = false;
      this.dodgeQueued = false;
      const previous = this.state;
      this.state = this.logic.stepBattle(previous, {
        move, moveY, attack, guard, dodge,
        abilityId: skill ? "arc-pulse" : vectorLance ? "vector-lance" :
          aetherBreak ? "aether-break" : null
      }, delta);
      this.playCombatFeedback(previous, this.state, {
        attack, guard, dodge,
        abilityId: skill ? "arc-pulse" : vectorLance ? "vector-lance" :
          aetherBreak ? "aether-break" : null
      });

      this.playerVisual.root.setPosition(this.state.player.x, this.state.player.y);
      this.playerVisual.root.setScale(this.state.player.facing, 1);
      this.playerVisual.root.setDepth(10 + this.state.player.y);
      this.playerVisual.torso.setFillStyle(this.state.player.hitFlash > 0 ? 0xffffff : 0x8dd9d0);
      this.playerVisual.root.setAlpha(this.state.player.dodgeMs > 0 ? 0.55 : 1);
      this.syncCombatPose(this.playerVisual, this.state.player);
      this.playerVisual.root.setRotation(this.state.player.dodgeMs > 0
        ? -0.16 * Math.sin((this.state.player.dodgeMs / 520) * Math.PI) : 0);
      for (const entry of this.enemyVisuals) {
        const actor = this.state.enemies.find(item => item.id === entry.id);
        if (!actor) continue;
        const visual = entry.visual;
        visual.root.setPosition(actor.x, actor.y);
        visual.root.setScale(actor.facing, 1);
        visual.root.setDepth(10 + actor.y);
        visual.torso.setFillStyle(actor.hitFlash > 0 ? 0xffffff :
          (entry.id === "enemy-dummy" ? 0xc9826d : 0x9d8bc7));
        visual.root.setAlpha(actor.hp > 0 ? 1 : 0.3);
        this.syncCombatPose(visual, actor);
        visual.root.setRotation(0);
      }
      this.enemyVisual = this.enemyVisuals.find(entry => entry.id === this.state.selectedTargetId)?.visual || this.enemyVisual;
      for (const entry of this.allyVisuals) {
        const actor = this.state.allies.find(item => item.id === entry.id);
        if (!actor) continue;
        const visual = entry.visual;
        visual.root.setPosition(actor.x, actor.y);
        visual.root.setScale(actor.facing, 1);
        visual.root.setDepth(10 + actor.y + (entry.id === "test-ally-01" ? 0 : 1));
        visual.torso.setFillStyle(actor.hitFlash > 0 ? 0xffffff :
          (entry.id === "test-ally-01" ? 0x7eabd0 : 0xc1a16c));
        visual.root.setAlpha(actor.hp > 0 ? 1 : 0.35);
        this.syncCombatPose(visual, actor);
      }
      for (const entry of this.aggroLabels) {
        const actor = entry.id === "player-dummy" ? this.state.player :
          this.state.allies.find(ally => ally.id === entry.id);
        const threatCount = this.state.enemies.filter(enemy =>
          enemy.hp > 0 && enemy.targetId === entry.id).length;
        if (!actor) { entry.label.setVisible(false); continue; }
        entry.label.setPosition(actor.x, actor.y - 112);
        entry.label.setText(threatCount > 1 ? "TARGET ×" + threatCount : "TARGET");
        entry.label.setVisible(actor.hp > 0 && threatCount > 0);
        entry.label.setDepth(1100 + actor.y);
      }
      this.syncIncomingMarkers();
      for (const entry of this.telegraphLabels) {
        const enemy = this.state.enemies.find(item => item.id === entry.id);
        if (!enemy) continue;
        entry.label.setPosition(enemy.x, enemy.y - 112);
        const heavyTell = enemy.archetype === "bruiser";
        entry.label.setText(heavyTell ? "HEAVY" : "!");
        entry.label.setColor(heavyTell ? "#ff9b86" : "#ffd58a");
        entry.label.setFontSize(heavyTell ? "15px" : "24px");
        entry.label.setVisible(enemy.hp > 0 && enemy.telegraphMs > 0);
        entry.label.setDepth(1000 + enemy.y);
      }
      this.telegraphLabel = this.telegraphLabels.find(entry => entry.id === this.state.selectedTargetId)?.label || this.telegraphLabel;
      this.syncHud();
    }

    playCombatFeedback(previous, current, input) {
      const events = this.combatEvents.deriveCombatEvents(
        previous, current, input, this.abilities);
      const feedback = this.combatFeedback.deriveCombatFeedback(events);
      for (const event of events) {
        if (event.type === "enemy-staggered") {
          const target = this.state.enemies.find(enemy => enemy.id === event.targetId);
          if (target) {
            const label = this.add.text(target.x, target.y - 118, "STAGGER!", {
              fontFamily: "monospace", fontSize: "19px", fontStyle: "bold",
              color: "#ffd58a", stroke: "#17232d", strokeThickness: 5
            }).setOrigin(0.5).setDepth(1320 + target.y);
            const ring = this.add.circle(target.x, target.y - 46, 24, 0xffb45f, 0.08)
              .setStrokeStyle(5, 0xffd58a, 0.95).setDepth(1280 + target.y);
            this.tweens.add({ targets: label, y: label.y - 24, alpha: 0,
              duration: 620, ease: "Cubic.Out", onComplete: () => label.destroy() });
            this.tweens.add({ targets: ring, scale: 2.1, alpha: 0,
              duration: Math.min(520, event.durationMs), onComplete: () => ring.destroy() });
          }
          continue;
        }
        if (event.type === "player-combo-hit") {
          const text = event.finisher ? "FINISHER!" : "COMBO ×" + event.stage;
          const label = this.add.text(this.state.player.x, this.state.player.y - 128, text, {
            fontFamily: "monospace", fontSize: event.finisher ? "24px" : "18px",
            fontStyle: "bold", color: event.finisher ? "#ffd58a" : "#a8fff0",
            stroke: "#17232d", strokeThickness: 5
          }).setOrigin(0.5).setDepth(1300 + this.state.player.y);
          this.tweens.add({ targets: label, y: label.y - 28, alpha: 0, scale: 1.18,
            duration: 540, ease: "Cubic.Out", onComplete: () => label.destroy() });
          if (event.finisher) {
            const ring = this.add.circle(this.state.player.x, this.state.player.y - 42, 18, 0xffd58a, 0.08)
              .setStrokeStyle(4, 0xffd58a, 0.95).setDepth(1250 + this.state.player.y);
            this.tweens.add({ targets: ring, scale: 2.5, alpha: 0, duration: 360,
              onComplete: () => ring.destroy() });
          }
          continue;
        }
        if (["player-dodge-success", "player-guarded-hit", "ally-intercepted-hit"].includes(event.type)) {
          const isAlly = event.type === "ally-intercepted-hit";
          const actor = isAlly
            ? this.state.allies.find(ally => ally.id === event.targetId) || this.state.player
            : this.state.player;
          const message = event.type === "player-dodge-success" ? "DODGE!" :
            isAlly ? "GUARD INTERCEPT!" : "GUARDED!";
          const color = event.type === "player-dodge-success" ? "#a8fff0" : "#ffd58a";
          const label = this.add.text(actor.x, actor.y - 126, message, {
            fontFamily: "monospace", fontSize: "18px", fontStyle: "bold",
            color, stroke: "#17232d", strokeThickness: 5
          }).setOrigin(0.5).setDepth(1340 + actor.y);
          this.tweens.add({ targets: label, y: label.y - 30, alpha: 0, scale: 1.12,
            duration: 560, ease: "Cubic.Out", onComplete: () => label.destroy() });
          continue;
        }
        if (!["enemy-hit", "player-hit", "ally-hit"].includes(event.type)) continue;
        const actor = event.type === "player-hit" ? this.state.player :
          event.type === "ally-hit"
            ? this.state.allies.find(ally => ally.id === event.targetId)
            : this.state.enemies.find(enemy => enemy.id === event.targetId);
        if (!actor || !event.damage) continue;
        const label = this.add.text(actor.x, actor.y - 92, "-" + event.damage, {
          fontFamily: "monospace", fontSize: "20px", fontStyle: "bold",
          color: event.type === "player-hit" ? "#ff9b86" :
            event.type === "ally-hit" ? "#ffd58a" : "#e8ffff",
          stroke: "#17232d", strokeThickness: 5
        }).setOrigin(0.5).setDepth(1200 + actor.y);
        this.tweens.add({
          targets: label, y: label.y - 34, alpha: 0,
          duration: 620, ease: "Cubic.Out",
          onComplete: () => label.destroy()
        });
      }
      if (this.audio) {
        for (const cue of feedback.audioCues) this.audio.playTone(cue);
      }
      for (const effect of feedback.visualEffects) {
        const target = this.state.enemies.find(enemy => enemy.id === effect.targetId) ||
          this.state.enemy;
        if (!target) continue;
        const ability = this.abilities.getAbility(effect.abilityId);
        if (effect.type === "ability-pulse") {
          const pulse = this.add.circle(target.x, target.y - 46, 18, 0x8dd9d0, 0.18)
            .setStrokeStyle(4, 0xd8fff8, 1).setDepth(40 + target.y);
          this.skillEffect = pulse;
          this.tweens.add({ targets: pulse, scale: 2.8, alpha: 0,
            duration: ability.effectDurationMs, onComplete: () => {
              pulse.destroy();
              if (this.skillEffect === pulse) this.skillEffect = null;
            } });
        } else if (effect.type === "ability-lance") {
          const startX = this.state.player.x;
          const startY = this.state.player.y - 46;
          const endY = target.y - 46;
          const depth = 50 + Math.max(this.state.player.y, target.y);
          const beamGlow = this.add.line(0, 0, startX, startY, target.x, endY, 0x36dfff, 0.42)
            .setOrigin(0).setLineWidth(14).setDepth(depth);
          const beamCore = this.add.line(0, 0, startX, startY, target.x, endY, 0xe8ffff, 0.98)
            .setOrigin(0).setLineWidth(4).setDepth(depth + 1);
          const impact = this.add.circle(target.x, endY, 12, 0x55eaff, 0.16)
            .setStrokeStyle(3, 0xd8ffff, 1).setDepth(depth + 2);
          this.tweens.add({ targets: [beamGlow, beamCore],
            alpha: 0, duration: ability.effectDurationMs });
          this.tweens.add({ targets: impact, alpha: 0, scale: 2.2,
            duration: ability.effectDurationMs, onComplete: () => {
              beamGlow.destroy();
              beamCore.destroy();
              impact.destroy();
            } });
        } else if (effect.type === "ability-break") {
          const startX = this.state.player.x;
          const startY = this.state.player.y - 48;
          const endX = target.x;
          const endY = target.y - 48;
          const depth = 60 + Math.max(this.state.player.y, target.y);
          const shockRing = this.add.circle(endX, endY, 22, 0xffb45f, 0.12)
            .setStrokeStyle(6, 0xffd58a, 0.95).setDepth(depth);
          const strikeGlow = this.add.line(0, 0, startX, startY, endX, endY, 0xff9b48, 0.65)
            .setOrigin(0).setLineWidth(18).setDepth(depth + 1);
          const strikeCore = this.add.line(0, 0, startX, startY, endX, endY, 0xfff0c2, 1)
            .setOrigin(0).setLineWidth(5).setDepth(depth + 2);
          this.breakEffect = shockRing;
          this.tweens.add({ targets: [strikeGlow, strikeCore], alpha: 0,
            duration: ability.effectDurationMs });
          this.tweens.add({ targets: shockRing, scale: 2.7, alpha: 0,
            duration: ability.effectDurationMs, onComplete: () => {
              shockRing.destroy();
              strikeGlow.destroy();
              strikeCore.destroy();
              if (this.breakEffect === shockRing) this.breakEffect = null;
            } });
        }
      }
      return events;
    }

    syncCombatPose(visual, actor) {
      const attacking = actor.attackMs > 0;
      visual.arm.setAngle(actor.guarding ? 48 : attacking ? -62 : 0);
      visual.shield.setVisible(Boolean(actor.guarding));
      visual.slash.setVisible(Boolean(attacking && !actor.guarding));
      visual.slash.setAlpha(Math.min(1, actor.attackMs / 95));
    }

    syncIncomingMarkers() {
      // Display the locked wind-up target; fall back to live aggro before lock exists.
      for (const entry of this.incomingLabels) {
        const actor = entry.id === "player-dummy" ? this.state.player :
          this.state.allies.find(ally => ally.id === entry.id);
        const incomingCount = this.state.enemies.filter(enemy =>
          enemy.hp > 0 && enemy.telegraphMs > 0 &&
          (enemy.telegraphTargetId || enemy.targetId) === entry.id).length;
        if (!actor) { entry.label.setVisible(false); continue; }
        entry.label.setPosition(actor.x, actor.y - 140);
        entry.label.setText(incomingCount > 1 ? "INCOMING ×" + incomingCount : "INCOMING");
        entry.label.setVisible(actor.hp > 0 && incomingCount > 0);
        entry.label.setDepth(1150 + actor.y);
      }
    }

    syncHud() {
      this.playerHp.value = this.state.player.hp;
      const energyBar = document.getElementById("battle-energy");
      const energyLabel = document.getElementById("battle-energy-label");
      const abilityButtons = [
        ["arc-pulse", "battle-skill"],
        ["vector-lance", "battle-vector-lance"],
        ["aether-break", "battle-aether-break"]
      ];
      const playerEnergy = this.state.player.energy ?? this.state.player.maxEnergy ?? 100;
      const maxEnergy = this.state.player.maxEnergy ?? 100;
      if (energyBar) { energyBar.max = maxEnergy; energyBar.value = playerEnergy; }
      if (energyLabel) energyLabel.textContent = Math.floor(playerEnergy) + " / " + maxEnergy;
      for (const [abilityId, buttonId] of abilityButtons) {
        const button = document.getElementById(buttonId);
        const ability = this.abilities.getAbility(abilityId);
        if (!button || !ability) continue;
        const cooldown = this.state.player.abilityCooldowns?.[abilityId] || 0;
        button.disabled = Boolean(this.state.result) || playerEnergy < ability.cost || cooldown > 0;
        button.textContent = cooldown > 0
          ? ability.name + " · " + (cooldown / 1000).toFixed(1) + "s"
          : playerEnergy < ability.cost
            ? ability.name + " · ENERGI KURANG" : ability.name + " · " + ability.cost + " EN";
      }
      if (this.comboLabel) {
        const combo = this.state.player.combo || this.comboSystem.createComboState();
        this.comboLabel.textContent = combo.stage === 3 ? "FINISHER SIAP" :
          combo.windowMs > 0 ? "COMBO " + combo.count + " / 3" : "COMBO SIAP";
      }
      if (this.comboMeter) {
        const combo = this.state.player.combo || this.comboSystem.createComboState();
        this.comboMeter.value = combo.windowMs > 0 ? combo.count : 0;
      }
      this.enemyHp.value = this.state.enemy.hp;
      if (this.targetSelect && this.targetSelect.value !== this.state.selectedTargetId) {
        this.targetSelect.value = this.state.selectedTargetId;
      }
      const enemyHeading = document.getElementById("battle-enemy-heading");
      if (enemyHeading) enemyHeading.textContent = this.state.enemy.id === "enemy-dummy-02"
        ? "DUMMY LAWAN 02" : "DUMMY LAWAN 01";
      this.playerHpLabel.textContent = this.state.player.hp + " / " + this.state.player.maxHp;
      this.enemyHpLabel.textContent = this.state.enemy.hp + " / " + this.state.enemy.maxHp;
      for (const slot of this.partySlots) {
        const id = slot.dataset.partyMember;
        const actor = id === "kaelen" ? this.state.player :
          this.state.allies.find(ally => ally.id === id);
        const hp = slot.querySelector("[data-party-hp]");
        const label = slot.querySelector("[data-party-hp-label]");
        if (actor && hp && label) {
          hp.value = actor.hp;
          hp.max = actor.maxHp;
          label.textContent = actor.hp + " / " + actor.maxHp;
        }
      }
      this.statusLabel.textContent = this.state.result === "victory" ? "UJI SELESAI — SEMUA TARGET DINETRALKAN" :
        this.state.result === "defeat" ? "UNIT PEMAIN TUMBANG — UJI SELESAI" :
        this.state.player.dodgeMs > 0 ? "MENGHINDAR" :
        this.state.enemy.telegraphMs > 0 ? "LAWAN MENYIAPKAN SERANGAN" :
        this.state.player.guarding ? "BERTAHAN" : "Pertarungan simulasi aktif";
    }
  }
  root.AetherboundBattleScene = BattlePrototypeScene;
})(window);
