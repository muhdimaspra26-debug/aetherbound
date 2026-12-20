(function (root) {
  const BUS_NAMES = ["music", "ambience", "sfx"];
  const DEFAULT_VOLUMES = Object.freeze({ master: 0.65, music: 0.7, ambience: 0.35, sfx: 0.3 });

  function createAudioManager(host) {
    const AudioContextClass = host.AudioContext || host.webkitAudioContext;
    let context = null;
    let masterGain = null;
    const buses = Object.create(null);
    const volumes = { ...DEFAULT_VOLUMES };
    let muted = false;
    let unlocked = false;
    let ambienceNodes = null;

    function applyVolumes() {
      if (!masterGain) return;
      masterGain.gain.setTargetAtTime(muted ? 0 : volumes.master, context.currentTime, 0.015);
      for (const name of BUS_NAMES) {
        if (buses[name]) buses[name].gain.setTargetAtTime(volumes[name], context.currentTime, 0.015);
      }
    }

    async function unlock() {
      if (!AudioContextClass) return false;
      try {
        if (!context) {
          context = new AudioContextClass();
          masterGain = context.createGain();
          masterGain.connect(context.destination);
          for (const name of BUS_NAMES) {
            buses[name] = context.createGain();
            buses[name].connect(masterGain);
          }
          applyVolumes();
        }
        if (context.state === "suspended") await context.resume();
        unlocked = context.state === "running";
        if (unlocked && !muted) startAmbience();
        return unlocked;
      } catch (_) {
        // Browser/device audio failure is non-fatal; gameplay continues silently.
        unlocked = false;
        return false;
      }
    }

    function setVolume(bus, value) {
      if (!Object.prototype.hasOwnProperty.call(volumes, bus) || !Number.isFinite(value)) return false;
      volumes[bus] = Math.max(0, Math.min(1, value));
      applyVolumes();
      return true;
    }

    function setMuted(value) {
      muted = Boolean(value);
      applyVolumes();
      if (muted) stopAmbience();
      else if (unlocked) startAmbience();
      return muted;
    }

    function toggleMuted() {
      return setMuted(!muted);
    }

    function startAmbience() {
      if (!unlocked || muted || !context || ambienceNodes) return false;
      try {
        const now = context.currentTime;
        const gain = context.createGain();
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(0.035, now + 0.45);
        gain.connect(buses.ambience);

        const low = context.createOscillator();
        low.type = "sine";
        low.frequency.setValueAtTime(54, now);
        low.connect(gain);

        const upper = context.createOscillator();
        upper.type = "triangle";
        upper.frequency.setValueAtTime(81, now);
        upper.connect(gain);

        ambienceNodes = { gain, oscillators: [low, upper] };
        low.start(now);
        upper.start(now);
        return true;
      } catch (_) {
        stopAmbience();
        return false;
      }
    }

    function stopAmbience() {
      if (!ambienceNodes || !context) return false;
      const active = ambienceNodes;
      ambienceNodes = null;
      const now = context.currentTime;
      try {
        active.gain.gain.setTargetAtTime(0.0001, now, 0.025);
        for (const oscillator of active.oscillators) {
          oscillator.onended = () => {
            oscillator.disconnect();
            active.gain.disconnect();
          };
          oscillator.stop(now + 0.12);
        }
      } catch (_) {
        for (const oscillator of active.oscillators) {
          try { oscillator.disconnect(); } catch (_) {}
        }
        try { active.gain.disconnect(); } catch (_) {}
      }
      return true;
    }

    function playTone(options = {}) {
      if (!unlocked || !context || muted) return false;
      const bus = options.bus || "sfx";
      if (!buses[bus]) return false;
      const frequency = Math.max(60, Math.min(1600, Number(options.frequency) || 440));
      const duration = Math.max(0.035, Math.min(0.5, Number(options.duration) || 0.09));
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      const now = context.currentTime;
      oscillator.type = ["sine", "triangle", "square", "sawtooth"].includes(options.wave)
        ? options.wave : "sine";
      oscillator.frequency.setValueAtTime(frequency, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.16, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      oscillator.connect(gain);
      gain.connect(buses[bus]);
      oscillator.start(now);
      oscillator.stop(now + duration + 0.015);
      oscillator.onended = () => {
        oscillator.disconnect();
        gain.disconnect();
      };
      return true;
    }

    function getState() {
      return Object.freeze({
        supported: Boolean(AudioContextClass),
        unlocked,
        muted,
        ambienceActive: Boolean(ambienceNodes),
        volumes: Object.freeze({ ...volumes })
      });
    }

    return Object.freeze({ unlock, setVolume, setMuted, toggleMuted, playTone, startAmbience, stopAmbience, getState });
  }

  const api = Object.freeze({ createAudioManager, defaultVolumes: DEFAULT_VOLUMES });
  root.AetherboundAudio = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
