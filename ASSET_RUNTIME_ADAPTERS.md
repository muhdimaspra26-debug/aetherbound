# Asset Runtime Adapters

This module is an optional presentation boundary between the manifest-backed asset registry and browser media primitives.

## Contract

- Construct with an initialized AetherboundAssetRegistry instance.
- Image loading accepts only registered assets with lifecycle state integrated and kind sprite or image.
- Audio playback accepts only registered integrated assets with kind audio.
- Image requests are single-flight and successful images are cached. Failed loads are evicted so a later call can retry. Cache eviction is identity-checked, so a stale request cannot evict a newer in-flight request after an explicit cache clear.
- Audio playback is explicit: calling playAudio is the only operation that requests playback. Browser autoplay rejection is converted to false and reported through the optional error callback.
- Missing, unapproved, unsupported, or failed assets return null / false; they must not stop gameplay.
- onError is diagnostic only. Errors thrown by the observer are contained.

## Browser usage

    const registry = AetherboundAssetRegistry.createAssetRegistry();
    await registry.load();
    const media = AetherboundAssetAdapters.createAssetAdapters({
      registry,
      onError: event => console.warn("Asset unavailable", event)
    });
    const actorImage = await media.loadImage("actor.kaelen.idle");
    if (actorImage) {
      // Pass the image to the relevant renderer.
    }

## Phaser spritesheet support

For frame-based Phaser textures, use the separate [Phaser Spritesheet Runtime Adapter](ASSET_PHASER_SPRITESHEET_ADAPTER.md). It consumes integrated `spritesheet` records, queues assets through a scene loader, and registers animation definitions from manifest metadata. It does not change combat geometry or automatically load every asset.

## Integration boundary

The adapters are loaded as browser scripts but are not wired into exploration, combat, or UI rendering yet. The visual manifests now contain 10 `proposed` candidate records, but the registry deliberately exposes only `integrated` records; therefore no candidate is currently resolvable by runtime adapters. Existing procedural rendering and Web Audio fallback remain unchanged. Gameplay integration requires provenance/license clearance, design approval, optimized binary exports, integrated manifest entries, and a separate visual/audio acceptance pass.

## Verification

The dedicated Node test file covers lifecycle gating, single-flight image caching, failure/retry behavior, stale-request cache races, explicit audio playback, volume clamping, autoplay rejection, and observer/factory failures. These tests verify adapter logic, not browser decoding or physical-device speaker output.
