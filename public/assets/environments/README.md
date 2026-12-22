# Environments Asset Package

Owns world art: ground tiles, terrain transitions, structures, architecture, props, decals and environmental set dressing.

**Conventions**
- Keep terrain, structures and props in separate subfolders.
- Document tile dimensions, pixel density, integer scale, collision behavior and sorting/occlusion rules.
- Keep visual bounds separate from collision bounds and depth/sorting anchors.
- Do not label a room or structure with unresolved story canon.
- Preserve palette and material consistency across a scene kit.

The package catalog is `manifest.json`. Individual environment kits may add their own local README and manifest when they become substantial.
