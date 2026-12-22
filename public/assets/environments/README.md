# Environments Asset Package

Owns world art: ground tiles, terrain transitions, structures, architecture, props, decals and environmental set dressing.

**Conventions**
- Keep terrain, structures and props in separate subfolders.
- Document tile dimensions, pixel density, integer scale, collision behavior and sorting/occlusion rules.
- Keep visual bounds separate from collision bounds and depth/sorting anchors.
- Do not label a room or structure with unresolved story canon.
- Preserve palette and material consistency across a scene kit.

The package catalog is `manifest.json`. Individual environment kits may add their own local README and manifest when they become substantial.


## Candidate inventory — proposed only

The manifest records three Sektor 9 candidates: side-view arena, background-only arena, and 32-tile top-down set. No binary was copied into this package. The source pack uses a 640×360 virtual canvas and 32×32 tiles; the current game world is 960×540 with a 48-unit tile grid. The 1.5× mapping and pixel-art scale need an explicit runtime decision and visual QA. The side-view candidate describes three lanes, while current combat uses a continuous vertical band.
