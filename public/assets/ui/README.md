# UI Asset Package

Owns interface-only visual resources: icons, panels, buttons, typography, prompts, objective markers and status graphics.

**Conventions**
- Keep UI assets independent from world textures and actor sprites.
- Record intrinsic dimensions, scale, safe area, theme variants and interaction states.
- Maintain contrast and readable sizing on narrow/mobile screens.
- Leave room for localization expansion; do not bake mutable text into images.
- Use stable IDs for UI references and document font licensing/embedding rights.

The package catalog is `manifest.json`.
