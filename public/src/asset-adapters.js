(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.AetherboundAssetAdapters = api;
})(typeof window !== "undefined" ? window : globalThis, function () {
  "use strict";

  function createAssetAdapters(options = {}) {
    const registry = options.registry;
    if (!registry || typeof registry.get !== "function" || typeof registry.resolve !== "function") {
      throw new TypeError("An initialized asset registry is required.");
    }
    const makeImage = options.createImage || (() => new Image());
    const makeAudio = options.createAudio || (url => new Audio(url));
    const onError = typeof options.onError === "function" ? options.onError : () => {};
    const imageCache = new Map();

    function report(kind, assetId, error) {
      try { onError({ kind, assetId, error }); } catch (_) {}
    }

    function resolveRecord(assetId, kind) {
      try {
        const record = registry.get(assetId);
        if (!record || (kind === "image"
          ? record.kind !== "sprite" && record.kind !== "image"
          : record.kind !== "audio")) return null;
        const url = registry.resolve(assetId);
        return url ? { record, url } : null;
      } catch (error) {
        report(kind, assetId, error);
        return null;
      }
    }

    function loadImage(assetId) {
      const resolved = resolveRecord(assetId, "image");
      if (!resolved) return Promise.resolve(null);
      const { url } = resolved;
      if (imageCache.has(assetId)) return imageCache.get(assetId);
      const promise = new Promise(resolve => {
        let image;
        try {
          image = makeImage();
          if (!image) throw new Error("Image factory returned no image.");
          image.onload = () => resolve(image);
          image.onerror = error => {
            // The tracked promise performs an identity-checked eviction. An
            // older request must not evict a newer request after cache clearing.
            report("image", assetId, error);
            resolve(null);
          };
          image.src = url;
        } catch (error) {
          imageCache.delete(assetId);
          report("image", assetId, error);
          resolve(null);
        }
      });
      let trackedPromise;
      trackedPromise = promise.then(image => {
        if (!image && imageCache.get(assetId) === trackedPromise) imageCache.delete(assetId);
        return image;
      });
      imageCache.set(assetId, trackedPromise);
      return trackedPromise;
    }

    function playAudio(assetId, playback = {}) {
      const resolved = resolveRecord(assetId, "audio");
      if (!resolved) return Promise.resolve(false);
      const { url } = resolved;
      let audio;
      try {
        audio = makeAudio(url);
        if (!audio) throw new Error("Audio factory returned no audio element.");
        audio.loop = Boolean(playback.loop);
        audio.volume = Number.isFinite(playback.volume)
          ? Math.max(0, Math.min(1, playback.volume)) : 1;
        const result = audio.play();
        return Promise.resolve(result).then(() => true, error => {
          report("audio", assetId, error);
          return false;
        });
      } catch (error) {
        report("audio", assetId, error);
        return Promise.resolve(false);
      }
    }

    function clearImageCache(assetId) {
      if (assetId === undefined) imageCache.clear();
      else imageCache.delete(assetId);
    }

    return Object.freeze({ loadImage, playAudio, clearImageCache });
  }

  return Object.freeze({ createAssetAdapters });
});
