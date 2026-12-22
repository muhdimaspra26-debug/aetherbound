(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.AetherboundAssetRuntime = api;
})(typeof window !== "undefined" ? window : globalThis, function () {
  "use strict";

  async function initialize(options = {}) {
    const registryApi = options.registryApi || (typeof window !== "undefined" && window.AetherboundAssetRegistry);
    const adaptersApi = options.adaptersApi || (typeof window !== "undefined" && window.AetherboundAssetAdapters);
    if (!registryApi || typeof registryApi.createAssetRegistry !== "function") {
      return Object.freeze({ ready: false, registry: null, media: null, error: new Error("Asset registry API is unavailable.") });
    }
    let registry = options.registry || null;
    try {
      if (!registry) registry = registryApi.createAssetRegistry(options.registryOptions || {});
      if (!registry || typeof registry.load !== "function") {
        throw new TypeError("Asset registry factory returned an invalid registry.");
      }
      await registry.load();
      const media = adaptersApi && typeof adaptersApi.createAssetAdapters === "function"
        ? adaptersApi.createAssetAdapters({ ...(options.adapterOptions || {}), registry }) : null;
      return Object.freeze({ ready: true, registry, media, error: null });
    } catch (error) {
      // Asset availability is optional: preserve the registry for diagnostics,
      // but never make gameplay startup depend on manifest network success.
      return Object.freeze({ ready: false, registry, media: null, error });
    }
  }

  return Object.freeze({ initialize });
});
