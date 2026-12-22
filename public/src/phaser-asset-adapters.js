(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.AetherboundPhaserAssetAdapters = api;
})(typeof window !== "undefined" ? window : globalThis, function () {
  "use strict";

  const ANIMATION_ID = /^[a-z0-9][a-z0-9._-]*$/i;

  function createPhaserAssetAdapters(options = {}) {
    const registry = options.registry;
    if (!registry || typeof registry.get !== "function" || typeof registry.resolve !== "function") {
      throw new TypeError("An initialized asset registry is required.");
    }
    const onError = typeof options.onError === "function" ? options.onError : () => {};
    const queued = new WeakMap();

    function report(kind, assetId, error) {
      try { onError({ kind, assetId, error }); } catch (_) {}
    }

    function resolveSheet(assetId) {
      try {
        const record = registry.get(assetId);
        if (!record || record.status !== "integrated" || record.kind !== "spritesheet") return null;
        const url = registry.resolve(assetId);
        if (!url) return null;
        const frame = record.frame;
        if (!frame || !Number.isInteger(frame.width) || frame.width < 1 ||
            !Number.isInteger(frame.height) || frame.height < 1 ||
            (frame.count !== undefined && (!Number.isInteger(frame.count) || frame.count < 1))) {
          throw new TypeError("Spritesheet frame metadata is invalid.");
        }
        return { record, url, frame };
      } catch (error) {
        report("spritesheet", assetId, error);
        return null;
      }
    }

    function queueSpritesheet(scene, assetId) {
      const resolved = resolveSheet(assetId);
      if (!resolved) return false;
      const loader = scene && scene.load;
      if (!loader || typeof loader.spritesheet !== "function") {
        report("spritesheet", assetId, new TypeError("A Phaser scene loader is required."));
        return false;
      }
      let sceneQueue = queued.get(loader);
      if (!sceneQueue) {
        sceneQueue = new Set();
        queued.set(loader, sceneQueue);
      }
      if (sceneQueue.has(assetId)) return true;
      try {
        loader.spritesheet(assetId, resolved.url, {
          frameWidth: resolved.frame.width,
          frameHeight: resolved.frame.height
        });
        sceneQueue.add(assetId);
        return true;
      } catch (error) {
        report("spritesheet", assetId, error);
        return false;
      }
    }

    function validateAnimation(animationId, definition, frame) {
      if (!ANIMATION_ID.test(animationId) || !definition || typeof definition !== "object" ||
          !Array.isArray(definition.frames) || definition.frames.length === 0 ||
          !definition.frames.every(index => Number.isInteger(index) && index >= 0) ||
          !Number.isFinite(definition.frameRate) || definition.frameRate <= 0 ||
          !Number.isInteger(definition.repeat) || definition.repeat < -1) {
        return new TypeError("Invalid animation definition: " + animationId);
      }
      if (frame.count !== undefined && definition.frames.some(index => index >= frame.count)) {
        return new RangeError("Animation frame is outside the declared sheet: " + animationId);
      }
      return null;
    }

    function createAnimations(scene, assetId) {
      const resolved = resolveSheet(assetId);
      const manager = scene && scene.anims;
      if (!resolved || !manager || typeof manager.create !== "function" ||
          typeof manager.generateFrameNumbers !== "function") return [];
      const definitions = resolved.record.animations;
      if (!definitions || typeof definitions !== "object" || Array.isArray(definitions)) return [];
      const created = [];
      for (const [animationId, definition] of Object.entries(definitions)) {
        const validationError = validateAnimation(animationId, definition, resolved.frame);
        if (validationError) {
          report("animation", assetId, validationError);
          continue;
        }
        const key = assetId + "." + animationId;
        try {
          if (typeof manager.exists === "function" && manager.exists(key)) continue;
          manager.create({
            key,
            frames: manager.generateFrameNumbers(assetId, { frames: definition.frames }),
            frameRate: definition.frameRate,
            repeat: definition.repeat
          });
          created.push(key);
        } catch (error) {
          report("animation", assetId, error);
        }
      }
      return created;
    }

    function play(sprite, assetId, animationId) {
      if (!sprite || typeof sprite.play !== "function" || !ANIMATION_ID.test(animationId || "")) return false;
      const resolved = resolveSheet(assetId);
      if (!resolved || !resolved.record.animations ||
          !Object.prototype.hasOwnProperty.call(resolved.record.animations, animationId) ||
          validateAnimation(animationId, resolved.record.animations[animationId], resolved.frame)) return false;
      const key = assetId + "." + animationId;
      try {
        if (typeof sprite.anims?.exists === "function" && !sprite.anims.exists(key)) return false;
        sprite.play(key);
        return true;
      } catch (error) {
        report("animation", assetId, error);
        return false;
      }
    }

    return Object.freeze({ queueSpritesheet, createAnimations, play });
  }

  return Object.freeze({ createPhaserAssetAdapters });
});
