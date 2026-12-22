# Phaser Spritesheet Runtime Adapter

This optional adapter is the Phaser-specific companion to the manifest-backed asset registry. It does not replace the generic image/audio adapter and does not preload assets automatically.

## Manifest record

Use an integrated `spritesheet` record only after provenance, license, design approval, and runtime QA are complete:

```json
{
  "asset_id": "character.kaelen.battle",
  "path": "sprites/kaelen-battle-v1.png",
  "kind": "spritesheet",
  "status": "integrated",
  "frame": { "width": 112, "height": 96, "count": 28 },
  "animations": {
    "idle": { "frames": [0, 1, 2, 3], "frameRate": 6, "repeat": -1 }
  }
}
```

The existing registry lifecycle gate exposes only `integrated` records. The adapter checks the `spritesheet` kind and frame metadata before it queues anything. Animation definitions use zero-based frame indices; `frame.count` is required so every animation frame index is checked against the declared sheet bounds.

## Scene usage

Queue the asset from a scene's `preload()`, then register animations from `create()` after the loader has completed:

```js
const phaserAssets = AetherboundPhaserAssetAdapters.createPhaserAssetAdapters({
  registry: AetherboundAssetState.registry,
  onError: event => console.warn("Phaser asset unavailable", event)
});

preload() {
  phaserAssets.queueSpritesheet(this, "character.kaelen.battle");
}

create() {
  phaserAssets.createAnimations(this, "character.kaelen.battle");
  this.kaelen = this.add.sprite(220, 390, "character.kaelen.battle");
  phaserAssets.play(this.kaelen, "character.kaelen.battle", "idle");
}
```

The loader key is the stable semantic asset ID. Repeated queue requests for the same scene loader and ID are idempotent. Missing, unapproved, unsupported, or malformed assets return a safe false/empty result and report diagnostics through the optional observer; observer exceptions are contained.

## Boundaries

- This adapter queues Phaser spritesheets and registers animations; it does not change combat rules, collision, targeting, scene coordinates, pivots, depth sorting, or camera scaling.
- Sprite frame dimensions and animation metadata must come from the approved manifest, not hard-coded paths scattered across gameplay.
- Use separate gameplay hitbox/hurtbox and visual pivot metadata. Do not infer collision geometry from sprite bounds.
- This does not make the external Sektor 9 candidate pack production-approved. Its 640×360 canvas, 3-lane battle layout, missing collision footprints, and unknown license still require separate resolution.
- Browser decoding and visual behavior must be tested in Chromium and then on a physical Android device. Node tests cover adapter contracts only.
