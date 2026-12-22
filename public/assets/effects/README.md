# Effects Asset Package

Owns non-UI visual effects such as combat impacts, ability feedback, projectiles, environmental particles, light bursts and animation flipbooks.

**Conventions**
- Gameplay emits semantic events; effect assets are mapped to those events by stable IDs.
- Record frame size/count/timing, blend mode, anchor, scale and reduced-motion alternative.
- Keep effects readable at gameplay zoom and avoid obscuring actors or telegraphs.
- Effects must never own or mutate combat/gameplay rules.
- Do not add faction- or lore-specific motifs without canon approval.

The package catalog is `manifest.json`.


## Candidate inventory — proposed only

One six-frame Kaelen VFX sheet is catalogued as `proposed`. The six standalone VFX PNGs in the source archive are pixel-identical to the corresponding sheet frames and are intentionally not registered as duplicate runtime assets. No binary was copied into this package; creator/license clearance remains unknown.
