# Aetherbound — Visual Production Brief

Status: production preparation; no asset in this document is approved or shipped.
Branch: `feature/visual-production-pipeline`
Target: a first cohesive, reviewable exploration vertical slice.

## Visual identity

**Direction:** 2.5D HD pixel art, top-down three-quarter exploration, hard science fiction with industrial-punk / scavenger-punk material language.

The visual language should feel engineered, weathered, and inhabited rather than a collection of primitive shapes. Favor readable silhouettes, deliberate material clusters, layered environmental storytelling, and restrained luminous Aether accents.

### Palette and material rules
- Base values: deep graphite, oxidized steel, worn iron, muted concrete and dust.
- Secondary material colors: desaturated industrial amber, restrained hazard markings, aged paint and fabric.
- Aether/emissive accents: controlled cool cyan/blue-white; use sparingly so interactive and combat signals remain legible.
- Do not assign faction colors, insignia, Core technology markings, or named story symbols until the relevant canon decision is approved.
- Maintain a clear value hierarchy: traversable ground, solid obstacles, interactables, actors, and emissive effects must separate at gameplay scale.

### Rendering rules
- Use a consistent pixel density and integer scale. Avoid mixing filtered high-resolution art with crisp pixel sprites.
- Define a single primary light direction per scene; emissive elements may add local light but must not flatten silhouettes.
- Use explicit layer order: ground, ground decals, low props, actors, high props/occluders, foreground, emissive/light pass, UI.
- Collision footprint, visual bounds, sorting anchor, and foot pivot are separate data.
- Keep important actor silhouettes readable against both bright and dark ground.
- Provide a low-effects/reduced-motion option for repeated flashes and screen effects.

## First vertical slice scope

The first slice is deliberately small: one non-canon industrial exploration room or short corridor, one generic non-canon test actor, one interaction prop, one objective marker, and one short UI flow. It must not be presented as a canonical named location or as final Kaelen art.

### Environment kit
1. Ground base family with edge/corner transitions.
2. Floor panel variants, seams, cracks, stains, and restrained decals.
3. Cable bundles, pipes, salvage plates, crates, and a few readable debris silhouettes.
4. One interaction prop with active/inactive states.
5. One focal background structure to establish depth and scale.
6. Foreground occluder samples and lighting/emissive accents.

### Character test kit
- Generic mannequin/test character only until the source reference and owner approval for Kaelen are resolved.
- Required first animation set: idle, walk in supported directions, interact, and one simple feedback pose.
- Keep direction naming and frame order in a metadata file; do not assume a sprite sheet's visual facing from filename alone.
- Record frame size, frame count, frame duration, pivot/foot anchor, collision footprint, and scale.
- Verify directional consistency, especially mirrored diagonals, before integration.

### UI kit
- Interaction prompt, dialogue panel, objective tracker, party/status panel, and battle action feedback.
- Define typography scale, panel borders, icon silhouette rules, focus/hover/pressed/disabled states, and mobile layout.
- Avoid tiny text and thin low-contrast borders on narrow screens.
- UI assets must remain separate from world textures and must support localization-safe expansion.

## Asset acceptance and provenance

Every asset must have:
- stable asset ID and destination path;
- source/creator and acquisition date;
- license name, license URL, attribution text, and proof/reference;
- owner approval status and reviewer;
- original source file hash and imported file hash;
- dimensions, color mode, frame count, pivot/anchor and intended scale where applicable;
- optimization notes and runtime budget;
- status: proposed, review, approved, integrated, rejected, or retired.

No asset may enter production runtime while license/provenance or approval is unknown. Do not scrape random concept art or use unverified AI/Gemini exports as production art.

## Integration sequence

1. Approve visual reference and palette/material board.
2. Produce/import the smallest environment kit and generic test actor.
3. Add manifest entries before runtime references.
4. Build a dedicated visual adapter/asset loader rather than embedding asset-specific paths across gameplay modules.
5. Preserve collision and game logic interfaces; visuals consume state/events and do not own gameplay rules.
6. Add asset-load fallback and diagnostic logging.
7. Run smoke, Chromium E2E, narrow viewport, payload-size and decoded-memory checks.
8. Present a Cloudflare Preview only after the room, actor, UI, and interaction are visibly integrated.

## Definition of done

- Scene no longer reads as the same placeholder geometry.
- One coherent room uses actual licensed/approved art assets.
- Generic actor animation is consistent and directionally correct.
- Interaction and objective UI have a recognizable shared visual system.
- Manifest and provenance are complete.
- No collision, targeting, depth sorting, or touch regression.
- CI passes; physical Android verification remains separately reported.

## Non-goals

- No canon decisions or new lore.
- No final Kaelen design without source approval.
- No faction insignia or named location art based on unresolved references.
- No mass asset import before a representative slice has passed review.
