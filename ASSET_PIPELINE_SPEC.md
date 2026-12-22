# ASSET PIPELINE SPECIFICATION — AETHERBOUND

Status: technical production specification; no canon, art direction palette, character design, or story content is approved by this document.
Purpose: make future asset production traceable, reusable, mobile-friendly, and safe to integrate incrementally.

## 1. Repository layout

Keep editable/source files out of the public runtime bundle. Suggested structure:

```text
asset-source/                 # editable masters; never served to players
  concept/
  sprites/
  environment/
  ui/
  audio/
  fonts/
  licenses/
public/assets/                 # optimized runtime exports only
  manifest/
  sprites/
    characters/
    environment/
    effects/
    ui/
  audio/
    music/
    ambience/
    sfx/
  fonts/
```

Only create folders when the first approved asset is ready. Do not commit empty directories or large unused exports. Source files may live in a separate private archive if they are too large for Git; keep a stable source reference in the manifest.

## 2. Naming and versioning

- Use lowercase kebab-case names, ASCII characters, and explicit role suffixes.
- Pattern: `<domain>-<subject>-<action-or-variant>-v<major>.<extension>`.
- Examples are structural only: `character-kaelen-idle-v1.png`, `environment-rubble-a-v1.png`, `sfx-ui-confirm-v1.ogg`.
- Animation frame names use zero-padded indices: `...-000.png`, `...-001.png`.
- Never overwrite an approved source silently. Increment the asset version when dimensions, frame layout, timing, pivot, or visual content changes incompatibly.
- Keep filenames stable for non-breaking metadata corrections; update the manifest and changelog.

## 3. Manifest and provenance

Every runtime asset must have a manifest entry before it is referenced by game code. JSON is the canonical machine-readable format. Suggested fields:

```json
{
  "id": "environment-rubble-a",
  "version": 1,
  "path": "assets/sprites/environment/environment-rubble-a-v1.png",
  "type": "sprite",
  "format": "png",
  "dimensions": { "width": 192, "height": 96 },
  "frame": { "width": 48, "height": 48, "count": 4 },
  "pivot": { "x": 0.5, "y": 0.85 },
  "anchor": "feet",
  "license": {
    "kind": "original",
    "creator": "Aetherbound project",
    "source": null,
    "attribution": null,
    "proof": "asset-source/..."
  },
  "status": "prototype"
}
```

- Required provenance: creator, license kind, source URL or source identifier where applicable, attribution text, acquisition date, and proof/receipt location where available.
- Allowed license labels should be explicit: `original`, `CC0`, `CC-BY`, `CC-BY-SA`, `commercial-license`, or `unknown`. Treat `unknown` as blocked from release.
- Record license version and any share-alike or attribution obligations; do not assume all Creative Commons licenses permit all uses.
- Fonts, sound libraries, plugins, and purchased packs need their own provenance entries.
- Never include personal purchase/account data in public manifests.

## 4. Image and sprite export rules

- Keep editable masters in their native project format; export runtime sprites as PNG with transparency where needed.
- Prefer lossless PNG for pixel art, UI, line art, and spritesheets. Do not use lossy WebP/JPEG for pixel-art edges or transparent character sprites.
- WebP may be evaluated for large photographic/painted backgrounds only after visual comparison and browser testing; retain the lossless source.
- Use integer scaling for pixel-art presentation where practical. Avoid repeated resampling; export once at the intended logical resolution.
- Spritesheet metadata must declare frame width/height, a positive frame count, row/column layout, animation name, frame rate or per-frame durations, and pivot.
- Phaser spritesheet records use `kind: spritesheet` and a manifest `animations` map with zero-based `frames`, positive `frameRate`, and `repeat` (`-1` for looping or a non-negative integer).
- Each animated frame in a sheet must use equal-sized cells. Keep transparent padding consistent and avoid trimming frames independently unless trim offsets are recorded.
- Store collision footprint separately from visual bounds. Store the feet/pivot anchor explicitly; do not infer it from the image center.
- Atlas packing is deferred until there are enough assets to justify it. If introduced, preserve a deterministic atlas manifest and stable frame keys.

## 5. Audio export rules

- Keep original session/project and highest-quality source master outside the runtime bundle.
- Runtime music/ambience: evaluate OGG Vorbis or Opus with a browser-compatible fallback only if required by the target browser matrix.
- Short SFX: OGG is the initial preferred runtime format; test actual Android Chromium decoding before choosing a final codec policy.
- WAV is for source/master or debugging, not the default runtime format.
- Manifest must record sample rate, channel count, duration, loudness/peak review, loop start/end when applicable, and codec.
- Avoid clipping; normalize perceived loudness by category rather than forcing every file to the same peak.
- Music and ambience must loop cleanly where designed to loop. SFX must not be unnecessarily long.
- Audio remains optional, user-unlocked, independently volume-controlled, and non-blocking if an asset fails.

## 6. Runtime loading and performance

- Load only assets needed by the current scene or encounter; do not preload the entire future game.
- Use Phaser's loader and central asset IDs from the manifest rather than scattered hard-coded paths.
- Add loading progress and graceful fallback for missing/corrupt assets.
- Keep initial payload small; measure compressed transfer size and decoded memory, not file size alone.
- Avoid loading duplicate variants and unused source files into `public/assets`.
- Use cache keys that include major version when incompatible changes are possible.
- Validate on narrow mobile viewport and a real Android browser before calling an asset pipeline production-ready.

## 7. Integration acceptance checklist

An asset can move from draft to integrated only when:
1. Its canon/design status is approved or explicitly marked generic non-canon placeholder.
2. Source and license/provenance are recorded; no `unknown` license ships.
3. Dimensions, frame layout, pivot/foot anchor, and collision footprint are documented.
4. Export is lossless where required and visually checked at intended display scale.
5. Manifest path and ID are unique and resolve correctly.
6. Loader handles missing files without blocking gameplay.
7. Desktop Chromium and mobile viewport checks pass; Android physical-device validation is recorded separately.
8. The asset is actually used by a scene or justified as a preload dependency.

## 8. Current project boundary

This specification does not create or approve any final artwork, music, sound effect, palette, character sheet, or location design. Existing arena, rubble, lights, NPC, terminal, beacon, and dialogue remain technical non-canon placeholders. Do not convert their names or appearance into canon by copying them into asset IDs. No new lore or balance values are introduced.
