const test = require("node:test");
const assert = require("node:assert/strict");
const { createAssetRegistry } = require("../public/src/asset-registry.js");

function manifest(packageId, assetId) {
  return {
    schema_version: 1,
    package_id: packageId,
    package_version: "1.0.0",
    runtime_root: "public/assets/" + packageId.split(".").at(-1),
    assets: assetId ? [{ asset_id: assetId, path: "unit.png", kind: "sprite", status: "integrated" }] : []
  };
}

test("concurrent load calls share one manifest fetch and one registry result", async () => {
  let fetchCount = 0;
  let release;
  const gate = new Promise(resolve => { release = resolve; });
  const registry = createAssetRegistry({
    manifests: ["assets/characters/manifest.json"],
    fetch: async () => {
      fetchCount += 1;
      await gate;
      return { ok: true, json: async () => manifest("aetherbound.characters", "actor.ready") };
    }
  });
  const first = registry.load();
  const second = registry.load();
  assert.equal(fetchCount, 1);
  release();
  const [a, b] = await Promise.all([first, second]);
  assert.equal(a, registry);
  assert.equal(b, registry);
  assert.equal(registry.get("actor.ready").asset_id, "actor.ready");
  assert.equal(fetchCount, 1);
});

test("failed manifest load is atomic and can be retried", async () => {
  let attempts = 0;
  const registry = createAssetRegistry({
    manifests: ["assets/characters/manifest.json"],
    fetch: async () => {
      attempts += 1;
      if (attempts === 1) return { ok: false };
      return { ok: true, json: async () => manifest("aetherbound.characters", "actor.ready") };
    }
  });
  await assert.rejects(registry.load(), /Failed to load asset manifest/);
  assert.equal(registry.isLoaded(), false);
  assert.equal(registry.list().length, 0);
  await registry.load();
  assert.equal(registry.isLoaded(), true);
  assert.equal(attempts, 2);
});

test("duplicate IDs across fetched manifests reject the complete load", async () => {
  const registry = createAssetRegistry({
    manifests: ["assets/characters/manifest.json", "assets/effects/manifest.json"],
    fetch: async url => ({
      ok: true,
      json: async () => url.includes("characters")
        ? manifest("aetherbound.characters", "shared.id")
        : manifest("aetherbound.effects", "shared.id")
    })
  });
  await assert.rejects(registry.load(), /Duplicate asset_id/);
  assert.equal(registry.isLoaded(), false);
  assert.equal(registry.list().length, 0);
});

test("load detects IDs registered while network manifests are in flight", async () => {
  let release;
  const gate = new Promise(resolve => { release = resolve; });
  const registry = createAssetRegistry({
    manifests: ["assets/characters/manifest.json"],
    fetch: async () => {
      await gate;
      return { ok: true, json: async () => manifest("aetherbound.characters", "actor.shared") };
    }
  });
  const pending = registry.load();
  registry.registerManifest(manifest("aetherbound.inline", "actor.shared"));
  release();
  await assert.rejects(pending, /Duplicate asset_id/);
  assert.equal(registry.isLoaded(), false);
  assert.equal(registry.list().length, 1);
  assert.equal(registry.get("actor.shared").package_id, "aetherbound.inline");
});

test("manifest validation rejects duplicate IDs within a package and unsafe roots", () => {
  const registry = createAssetRegistry({ fetch: async () => ({ ok: true, json: async () => ({}) }) });
  assert.throws(() => registry.registerManifest({
    ...manifest("aetherbound.characters"),
    assets: [
      { asset_id: "actor.same", path: "a.png", kind: "sprite", status: "proposed" },
      { asset_id: "actor.same", path: "b.png", kind: "sprite", status: "proposed" }
    ]
  }), /Duplicate asset_id in manifest/);
  for (const runtimeRoot of [
    "public/assets/../outside",
    "public/assets/%2e%2e/outside",
    "public/assets/%2Foutside",
    "public/assets/%",
    "public/assets/%252e%252e/outside",
    "public/assets/%252Foutside",
    "public/assets/folder?query=1",
    "public/assets/folder#fragment"
  ]) {
    assert.throws(() => registry.registerManifest({
      ...manifest("aetherbound.characters"),
      runtime_root: runtimeRoot
    }), /unsafe segment|URL delimiters|relative URL path/);
  }
});


test("asset paths reject double-encoded separators and traversal", () => {
  const registry = createAssetRegistry({ fetch: async () => ({ ok: true, json: async () => ({}) }) });
  for (const unsafePath of ["%252e%252e/secret.png", "nested%252f..%252fsecret.png", "literal%25name.png"]) {
    assert.throws(() => registry.registerManifest({
      ...manifest("aetherbound.doubleencoding"),
      assets: [{ asset_id: "asset.test", path: unsafePath, kind: "sprite", status: "proposed" }]
    }), /unsafe segment/);
  }
});
