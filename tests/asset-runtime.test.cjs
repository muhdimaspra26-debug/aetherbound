const test = require("node:test");
const assert = require("node:assert/strict");
const { initialize } = require("../public/src/asset-runtime.js");

test("runtime initializes registry before constructing media adapters", async () => {
  const order = [];
  const registry = { load: async () => { order.push("registry"); } };
  const result = await initialize({
    registryApi: { createAssetRegistry: () => registry },
    adaptersApi: { createAssetAdapters: ({ registry: received }) => {
      assert.equal(received, registry);
      order.push("adapters");
      return { ready: true };
    } }
  });
  assert.equal(result.ready, true);
  assert.deepEqual(order, ["registry", "adapters"]);
});

test("manifest network failure is contained and does not throw from initialization", async () => {
  const failure = new Error("offline");
  const result = await initialize({
    registryApi: { createAssetRegistry: () => ({ load: () => Promise.reject(failure) }) },
    adaptersApi: { createAssetAdapters: () => { throw new Error("must not construct"); } }
  });
  assert.equal(result.ready, false);
  assert.equal(result.media, null);
  assert.equal(result.error, failure);
});

test("missing registry API returns a safe unavailable state", async () => {
  const result = await initialize({ registryApi: null, adaptersApi: null });
  assert.equal(result.ready, false);
  assert.equal(result.registry, null);
  assert.equal(result.media, null);
  assert.match(result.error.message, /unavailable/);
});

test("runtime remains usable without optional adapter API", async () => {
  const registry = { load: async () => {} };
  const result = await initialize({
    registryApi: { createAssetRegistry: () => registry },
    adaptersApi: null
  });
  assert.equal(result.ready, true);
  assert.equal(result.registry, registry);
  assert.equal(result.media, null);
});

test("registry factory failures are contained as an unavailable optional runtime", async () => {
  const failure = new Error("registry construction failed");
  const result = await initialize({
    registryApi: { createAssetRegistry: () => { throw failure; } },
    adaptersApi: { createAssetAdapters: () => { throw new Error("must not construct"); } }
  });
  assert.equal(result.ready, false);
  assert.equal(result.registry, null);
  assert.equal(result.media, null);
  assert.equal(result.error, failure);
});

test("invalid registry factory results fail safely without escaping initialization", async () => {
  const result = await initialize({
    registryApi: { createAssetRegistry: () => ({}) },
    adaptersApi: null
  });
  assert.equal(result.ready, false);
  assert.equal(result.registry.load, undefined);
  assert.equal(result.media, null);
  assert.match(result.error.message, /invalid registry/);
});


test("adapter options cannot replace the registry initialized by the runtime", async () => {
  const registry = { load: async () => {} };
  const untrustedRegistry = { load: async () => {} };
  let received;
  const result = await initialize({
    registryApi: { createAssetRegistry: () => registry },
    adaptersApi: { createAssetAdapters: options => {
      received = options.registry;
      return {};
    } },
    adapterOptions: { registry: untrustedRegistry }
  });
  assert.equal(result.ready, true);
  assert.equal(received, registry);
  assert.equal(result.registry, registry);
});
