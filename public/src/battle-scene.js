(function (root) {
  class BattlePrototypeScene extends Phaser.Scene {
    constructor() { super("BattlePrototypeScene"); }

    create() {
      this.logic = root.AetherboundBattleLogic;
      this.abilities = root.AetherboundAbilities;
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
      this.keys = this.input.keyboard.addKeys("W,A,S,D,UP,DOWN,LEFT,RIGHT,J,K,L,U,SPACE");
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
      this.partySlots = [...document.querySelectorAll("[data-party-member]")];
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
    performSkill() {
      if (this.state.result) return false;
      const previous = this.state;
      this.state = this.logic.stepBattle(previous, { skill: true }, 0);
      const used = this.state.player.skillCooldownMs > previous.player.skillCooldownMs;
      if (used) {
        this.playCombatFeedback(previous, this.state, { skill: true });
        const target = this.state.enemy;
        const ability = this.abilities.getAbility("arc-pulse");
        this.skillEffect = this.add.circle(target.x, target.y - 46, 18, 0x8dd9d0, 0.18)
          .setStrokeStyle(4, 0xd8fff8, 1).setDepth(40 + target.y);
        this.tweens.add({ targets: this.skillEffect, scale: 2.8, alpha: 0,
          duration: ability.effectDurationMs, onComplete: () => this.skillEffect?.destroy() });
      }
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
      this.attackQueued = false;
      this.dodgeQueued = false;
      const previous = this.state;
      this.state = this.logic.stepBattle(previous, { move, moveY, attack, guard, dodge, skill }, delta);
      this.playCombatFeedback(previous, this.state, { attack, guard, dodge, skill });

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
      for (const entry of this.telegraphLabels) {
        const enemy = this.state.enemies.find(item => item.id === entry.id);
        if (!enemy) continue;
        entry.label.setPosition(enemy.x, enemy.y - 112);
        entry.label.setVisible(enemy.hp > 0 && enemy.telegraphMs > 0);
        entry.label.setDepth(1000 + enemy.y);
      }
      this.telegraphLabel = this.telegraphLabels.find(entry => entry.id === this.state.selectedTargetId)?.label || this.telegraphLabel;
      this.syncHud();
    }

    playCombatFeedback(previous, current, input) {
      if (!this.audio) return;
      const abilityId = input.abilityId || (input.skill ? "arc-pulse" : null);
      const ability = abilityId ? this.abilities?.getAbility(abilityId) : null;
      if (ability && (current.player.abilityCooldowns?.[ability.id] || 0) >
          (previous.player.abilityCooldowns?.[ability.id] || 0)) {
        for (const cue of ability.audio || []) this.audio.playTone({ ...cue, bus: "sfx" });
      }
      if (current.player.attackMs > 0 && previous.player.attackMs <= 0 &&
          previous.player.attackCooldown <= 0) {
        this.audio.playTone({ frequency: 185, duration: 0.11, wave: "sawtooth", bus: "sfx" });
        this.audio.playTone({ frequency: 420, duration: 0.07, wave: "triangle", bus: "sfx" });
      }
      if (input.dodge && current.player.dodgeMs > 0 && previous.player.dodgeCooldown <= 0) {
        this.audio.playTone({ frequency: 680, duration: 0.12, wave: "sine", bus: "sfx" });
      }
      if (input.guard && !previous.player.guarding && current.player.guarding) {
        this.audio.playTone({ frequency: 260, duration: 0.08, wave: "triangle", bus: "sfx" });
      }
      if (current.enemy.hp < previous.enemy.hp) {
        this.audio.playTone({ frequency: 105, duration: 0.16, wave: "square", bus: "sfx" });
      }
      if (current.player.hp < previous.player.hp) {
        this.audio.playTone({ frequency: 82, duration: 0.19, wave: "sawtooth", bus: "sfx" });
      }
      // A short warning cue makes the enemy telegraph readable without relying
      // only on the visual marker, including on small mobile screens.
      const startedTelegraph = current.enemies.some(enemy => enemy.telegraphMs > 0 &&
        (previous.enemies.find(oldEnemy => oldEnemy.id === enemy.id)?.telegraphMs || 0) <= 0);
      if (startedTelegraph) {
        this.audio.playTone({ frequency: 540, duration: 0.09, wave: "triangle", bus: "sfx" });
      }
      if (current.result && !previous.result) {
        this.audio.playTone(current.result === "victory"
          ? { frequency: 880, duration: 0.24, wave: "sine", bus: "sfx" }
          : { frequency: 120, duration: 0.28, wave: "sawtooth", bus: "sfx" });
      }
    }

    syncCombatPose(visual, actor) {
      const attacking = actor.attackMs > 0;
      visual.arm.setAngle(actor.guarding ? 48 : attacking ? -62 : 0);
      visual.shield.setVisible(Boolean(actor.guarding));
      visual.slash.setVisible(Boolean(attacking && !actor.guarding));
      visual.slash.setAlpha(Math.min(1, actor.attackMs / 95));
    }

    syncHud() {
      this.playerHp.value = this.state.player.hp;
      const energyBar = document.getElementById("battle-energy");
      const energyLabel = document.getElementById("battle-energy-label");
      const skillButton = document.getElementById("battle-skill");
      const skill = this.abilities.getAbility("arc-pulse");
      const playerEnergy = this.state.player.energy ?? this.state.player.maxEnergy ?? 100;
      const maxEnergy = this.state.player.maxEnergy ?? 100;
      if (energyBar) { energyBar.max = maxEnergy; energyBar.value = playerEnergy; }
      if (energyLabel) energyLabel.textContent = Math.floor(playerEnergy) + " / " + maxEnergy;
      if (skillButton) {
        const cooldown = this.state.player.skillCooldownMs || 0;
        skillButton.disabled = Boolean(this.state.result) || playerEnergy < skill.cost || cooldown > 0;
        skillButton.textContent = cooldown > 0
          ? skill.name + " · " + (cooldown / 1000).toFixed(1) + "s"
          : playerEnergy < this.logic.COMBAT_RULES.skillCost
            ? skill.name + " · ENERGI KURANG" : skill.name + " · " + skill.cost + " EN";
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
