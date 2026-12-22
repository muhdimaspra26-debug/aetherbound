(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.AetherboundAssetRegistry = api;
})(typeof window !== "undefined" ? window : globalThis, function () {
  "use strict";

  const DEFAULT_MANIFESTS = Object.freeze([
    "assets/characters/manifest.json",
    "assets/environments/manifest.json",
    "assets/effects/manifest.json",
    "assets/ui/manifest.json",
    "assets/audio/music/manifest.json",
    "assets/audio/ambience/manifest.json",
    "assets/audio/sfx/manifest.json"
  ]);
  const PACKAGE_ID = /^[a-z0-9]+(?:[.-][a-z0-9]+)*$/;
  const ASSET_ID = /^[a-z0-9]+(?:[._:-][a-z0-9]+)*$/;
  const LIFECYCLE = new Set(["proposed", "review", "approved", "integrated", "rejected", "retired"]);

  function normalizePath(value) {
    if (typeof value !== "string" || !value.trim() || value.includes("\\") ||
        value.startsWith("/") || /^[a-z][a-z0-9+.-]*:/i.test(value)) {
      throw new Error("Asset path must be a relative URL path.");
    }
    if (/[?#\u0000-\u001f\u007f]/.test(value)) {
      throw new Error("Asset path contains URL delimiters or control characters.");
    }
    const parts = value.split("/");
    if (parts.some(part => {
      if (!part) return true;
      let decoded;
      try { decoded = decodeURIComponent(part); } catch (_) { return true; }
      return decoded === "." || decoded === ".." || decoded.includes("%") || /[\\/\u0000-\u001f\u007f]/.test(decoded);
    })) {
      throw new Error("Asset path contains an unsafe segment.");
    }
    return parts.join("/");
  }

  function validateManifest(manifest, source) {
    if (!manifest || typeof manifest !== "object" || Array.isArray(manifest)) {
      throw new Error("Manifest must be an object: " + source);
    }
    if (manifest.schema_version !== 1 || !PACKAGE_ID.test(manifest.package_id || "") ||
        typeof manifest.package_version !== "string" ||
        !/^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/.test(manifest.package_version) ||
        !Array.isArray(manifest.assets)) {
      throw new Error("Manifest header is invalid: " + source);
    }
    const packageRoot = normalizePath(manifest.runtime_root);
    if (!packageRoot.startsWith("public/assets/")) throw new Error("Manifest runtime_root must be inside public/assets/.");
    const localIds = new Set();
    const assets = manifest.assets.map(asset => {
      if (!asset || typeof asset !== "object" || Array.isArray(asset) ||
          !ASSET_ID.test(asset.asset_id || "") || typeof asset.kind !== "string" ||
          !LIFECYCLE.has(asset.status)) {
        throw new Error("Asset record is invalid in " + source);
      }
      if (localIds.has(asset.asset_id)) throw new Error("Duplicate asset_id in manifest: " + asset.asset_id);
      localIds.add(asset.asset_id);
      const relative = normalizePath(asset.path);
      return Object.freeze({ ...asset, path: packageRoot.slice("public/".length) + "/" + relative });
    });
    return { packageId: manifest.package_id, packageVersion: manifest.package_version, assets };
  }

  function createAssetRegistry(options = {}) {
    const fetcher = options.fetch || (typeof fetch === "function" ? fetch.bind(globalThis) : null);
    const baseUrl = options.baseUrl || "";
    const manifestPaths = options.manifests || DEFAULT_MANIFESTS;
    const records = new Map();
    const registeredPackages = new Set();
    let loaded = false;
    let loadingPromise = null;

    function registerManifest(manifest, source = "inline manifest") {
      const parsed = validateManifest(manifest, source);
      if (registeredPackages.has(parsed.packageId)) {
        throw new Error("Duplicate package_id: " + parsed.packageId);
      }
      const pending = [];
      for (const asset of parsed.assets) {
        if (records.has(asset.asset_id)) throw new Error("Duplicate asset_id: " + asset.asset_id);
        pending.push([asset.asset_id, Object.freeze({
          ...asset,
          package_id: parsed.packageId,
          package_version: parsed.packageVersion
        })]);
      }
      for (const [id, record] of pending) records.set(id, record);
      registeredPackages.add(parsed.packageId);
      return pending.length;
    }

    async function performLoad() {
      if (typeof fetcher !== "function") throw new Error("Fetch is unavailable; cannot load asset manifests.");
      const staged = [];
      for (const manifestPath of manifestPaths) {
        const safePath = normalizePath(manifestPath);
        const response = await fetcher(baseUrl + safePath, { cache: "no-cache" });
        if (!response || !response.ok) throw new Error("Failed to load asset manifest: " + safePath);
        staged.push([await response.json(), safePath]);
      }
      const next = new Map();
      const packageIds = new Set(registeredPackages);
      for (const [manifest, source] of staged) {
        const parsed = validateManifest(manifest, source);
        if (packageIds.has(parsed.packageId)) {
          throw new Error("Duplicate package_id: " + parsed.packageId);
        }
        packageIds.add(parsed.packageId);
        for (const asset of parsed.assets) {
          if (next.has(asset.asset_id) || records.has(asset.asset_id)) {
            throw new Error("Duplicate asset_id: " + asset.asset_id);
          }
          next.set(asset.asset_id, Object.freeze({
            ...asset,
            package_id: parsed.packageId,
            package_version: parsed.packageVersion
          }));
        }
      }
      for (const [id, record] of next) records.set(id, record);
      for (const packageId of packageIds) registeredPackages.add(packageId);
      loaded = true;
      return registry;
    }

    function load() {
      if (loaded) return Promise.resolve(registry);
      if (loadingPromise) return loadingPromise;
      loadingPromise = performLoad().finally(() => { loadingPromise = null; });
      return loadingPromise;
    }

    function get(assetId) {
      const record = records.get(assetId);
      return record && record.status === "integrated" ? record : null;
    }

    function resolve(assetId) {
      const record = get(assetId);
      return record ? baseUrl + record.path : null;
    }

    function list(options = {}) {
      const category = options.category;
      return Array.from(records.values()).filter(record =>
        (!category || record.package_id === category || record.package_id.startsWith(category + ".")) &&
        (!options.status || record.status === options.status)
      );
    }

    const registry = Object.freeze({
      load,
      registerManifest,
      get,
      resolve,
      list,
      isLoaded: () => loaded
    });
    return registry;
  }

  return Object.freeze({ createAssetRegistry, validateManifest, DEFAULT_MANIFESTS });
});
