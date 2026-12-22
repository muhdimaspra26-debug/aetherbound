const test = require("node:test");
const assert = require("node:assert/strict");
const { createAssetAdapters } = require("../public/src/asset-adapters.js");

function registry(records) {
  return {
    get: id => records[id] || null,
    resolve: id => records[id] && records[id].url || null
  };
}

test("asset adapters require a registry and only resolve integrated supported records", async () => {
  assert.throws(() => createAssetAdapters(), /asset registry is required/);
  const adapters = createAssetAdapters({ registry: registry({
    "sprite.ready": { kind: "sprite", url: "/assets/actor.png" },
    "sprite.pending": null,
    "audio.ready": { kind: "audio", url: "/assets/cue.ogg" },
    "other.ready": { kind: "font", url: "/assets/font.woff2" }
  }) });
  assert.equal(await adapters.loadImage("sprite.pending"), null);
  assert.equal(await adapters.loadImage("audio.ready"), null);
  assert.equal(await adapters.playAudio("sprite.ready"), false);
  assert.equal(await adapters.playAudio("other.ready"), false);
});

test("image adapter caches successful loads and shares concurrent requests", async () => {
  let created = 0;
  const images = [];
  const adapters = createAssetAdapters({
    registry: registry({ "sprite.actor": { kind: "sprite", url: "/assets/actor.png" } }),
    createImage: () => {
      created++;
      const image = {};
      images.push(image);
      return image;
    }
  });
  const first = adapters.loadImage("sprite.actor");
  const second = adapters.loadImage("sprite.actor");
  assert.equal(created, 1);
  images[0].onload();
  const [a, b] = await Promise.all([first, second]);
  assert.equal(a, b);
  assert.equal(a.src, "/assets/actor.png");
  assert.equal(await adapters.loadImage("sprite.actor"), a);
  assert.equal(created, 1);
});

test("failed image loads are non-fatal and retryable", async () => {
  let attempts = 0;
  const errors = [];
  const adapters = createAssetAdapters({
    registry: registry({ "sprite.actor": { kind: "image", url: "/assets/actor.png" } }),
    createImage: () => {
      attempts++;
      return {
        set src(value) {
          this._src = value;
          queueMicrotask(() => this.onerror(new Error("decode failed")));
        },
        get src() { return this._src; }
      };
    },
    onError: event => errors.push(event)
  });
  assert.equal(await adapters.loadImage("sprite.actor"), null);
  assert.equal(await adapters.loadImage("sprite.actor"), null);
  assert.equal(attempts, 2);
  assert.equal(errors.length, 2);
  assert.equal(errors[0].kind, "image");
});

test("audio adapter waits for explicit play, clamps volume and handles rejection", async () => {
  const calls = [];
  const adapters = createAssetAdapters({
    registry: registry({ "audio.cue": { kind: "audio", url: "/assets/cue.ogg" } }),
    createAudio: url => ({
      url,
      play() { calls.push({ url: this.url, loop: this.loop, volume: this.volume }); return Promise.resolve(); }
    })
  });
  assert.equal(await adapters.playAudio("audio.cue", { loop: true, volume: 4 }), true);
  assert.deepEqual(calls, [{ url: "/assets/cue.ogg", loop: true, volume: 1 }]);

  const denied = createAssetAdapters({
    registry: registry({ "audio.cue": { kind: "audio", url: "/assets/cue.ogg" } }),
    createAudio: () => ({ play: () => Promise.reject(new Error("autoplay blocked")) })
  });
  assert.equal(await denied.playAudio("audio.cue"), false);
});

test("adapter factory and error callback failures never escape into gameplay", async () => {
  const errors = [];
  const adapters = createAssetAdapters({
    registry: registry({
      "sprite.bad": { kind: "sprite", url: "/assets/bad.png" },
      "audio.bad": { kind: "audio", url: "/assets/bad.ogg" }
    }),
    createImage: () => { throw new Error("image unavailable"); },
    createAudio: () => { throw new Error("audio unavailable"); },
    onError: event => { errors.push(event); throw new Error("observer failure"); }
  });
  assert.equal(await adapters.loadImage("sprite.bad"), null);
  assert.equal(await adapters.playAudio("audio.bad"), false);
  assert.deepEqual(errors.map(event => event.kind), ["image", "audio"]);
});

test("synchronous image factory failure is evicted and can be retried", async () => {
  let attempts = 0;
  const images = [];
  const adapters = createAssetAdapters({
    registry: registry({ "sprite.retry": { kind: "sprite", url: "/assets/retry.png" } }),
    createImage: () => {
      attempts++;
      if (attempts === 1) throw new Error("temporary allocation failure");
      const image = {};
      images.push(image);
      return image;
    }
  });
  assert.equal(await adapters.loadImage("sprite.retry"), null);
  const retry = adapters.loadImage("sprite.retry");
  assert.equal(attempts, 2);
  images[0].onload();
  assert.ok(await retry);
});

test("stale image failure cannot evict a newer request after cache clearing", async () => {
  const images = [];
  const adapters = createAssetAdapters({
    registry: registry({ "sprite.race": { kind: "sprite", url: "/assets/race.png" } }),
    createImage: () => {
      const image = {};
      images.push(image);
      return image;
    }
  });
  const first = adapters.loadImage("sprite.race");
  adapters.clearImageCache("sprite.race");
  const second = adapters.loadImage("sprite.race");
  assert.equal(images.length, 2);

  images[0].onerror(new Error("stale request failed"));
  assert.equal(await first, null);
  const third = adapters.loadImage("sprite.race");
  assert.equal(images.length, 2, "newer in-flight request should remain cached");

  images[1].onload();
  const [secondImage, thirdImage] = await Promise.all([second, third]);
  assert.equal(secondImage, images[1]);
  assert.equal(thirdImage, images[1]);
});

test("registry lookup and URL resolution failures stay non-fatal", async () => {
  const errors = [];
  const brokenLookup = createAssetAdapters({
    registry: {
      get() { throw new Error("registry lookup failed"); },
      resolve() { throw new Error("should not resolve"); }
    },
    onError: event => errors.push(event)
  });
  assert.equal(await brokenLookup.loadImage("sprite.broken"), null);
  assert.equal(await brokenLookup.playAudio("audio.broken"), false);
  assert.deepEqual(errors.map(event => event.kind), ["image", "audio"]);

  const brokenResolve = createAssetAdapters({
    registry: {
      get: id => ({ kind: id.startsWith("sprite") ? "sprite" : "audio" }),
      resolve() { throw new Error("URL resolution failed"); }
    },
    onError: event => errors.push(event)
  });
  assert.equal(await brokenResolve.loadImage("sprite.broken"), null);
  assert.equal(await brokenResolve.playAudio("audio.broken"), false);
  assert.deepEqual(errors.slice(2).map(event => event.kind), ["image", "audio"]);
});

test("real registry lifecycle gate prevents non-integrated assets reaching media adapters", async () => {
  const { createAssetRegistry } = require("../public/src/asset-registry.js");
  const realRegistry = createAssetRegistry({ fetch: async () => ({ ok: true, json: async () => ({}) }) });
  realRegistry.registerManifest({
    schema_version: 1,
    package_id: "aetherbound.adaptergate",
    package_version: "1.0.0",
    runtime_root: "public/assets/adaptergate",
    assets: [
      { asset_id: "sprite.proposed", path: "proposed.png", kind: "sprite", status: "proposed" },
      { asset_id: "sprite.integrated", path: "integrated.png", kind: "sprite", status: "integrated" }
    ]
  });
  let imageLoads = 0;
  const adapters = createAssetAdapters({
    registry: realRegistry,
    createImage: () => {
      imageLoads++;
      const image = {};
      queueMicrotask(() => image.onload());
      return image;
    }
  });
  assert.equal(realRegistry.get("sprite.proposed"), null);
  assert.equal(await adapters.loadImage("sprite.proposed"), null);
  assert.equal(imageLoads, 0);
  assert.equal(realRegistry.get("sprite.integrated").status, "integrated");
  assert.ok(await adapters.loadImage("sprite.integrated"));
  assert.equal(imageLoads, 1);
});
