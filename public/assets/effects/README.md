# Effects Asset Package

Owns non-UI visual effects such as combat impacts, ability feedback, projectiles, environmental particles, light bursts and animation flipbooks.

**Conventions**
- Gameplay emits semantic events; effect assets are mapped to those events by stable IDs.
- Record frame size/count/timing, blend mode, anchor, scale and reduced-motion alternative.
- Keep effects readable at gameplay zoom and avoid obscuring actors or telegraphs.
- Effects must never own or mutate combat/gameplay rules.
- Do not add faction- or lore-specific motifs without canon approval.

The package catalog is `manifest.json`.
