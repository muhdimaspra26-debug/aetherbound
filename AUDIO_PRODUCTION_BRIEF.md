# Aetherbound — Audio Production Brief

Status: production preparation; no music or SFX in this brief is approved or shipped.
Branch: `feature/audio-production-pipeline`
Target: a restrained, readable exploration/combat soundscape with reliable browser playback and mobile fallbacks.

## Audio identity

Aetherbound audio should communicate physical machinery, worn technology, distance, danger, and controlled energy. Avoid generic sci-fi laser spam or constant loud ambience. Reserve distinctive tonal language for important player feedback and Aether-related effects without inventing new canon.

## First production pass

### Exploration
- UI confirm and cancel.
- Interaction activation and failed/unavailable feedback.
- Objective update.
- Footstep family, initially generic until surface materials are approved.
- Low-density industrial room tone: ventilation, distant machinery, electrical hum, subtle environmental movement.

### Combat
- Attack/weapon family only after equipment behavior is defined.
- Hit, guard, dodge, telegraph, and impact.
- Aether/Core resonance motif as an abstract sound identity; no new lore implication.
- Battle music only after encounter duration and pacing are stable.

## Technical delivery rules

- Prefer short, clean mono SFX for positional or centered gameplay feedback; use stereo only when spatial intent is meaningful.
- Establish a consistent sample rate and codec policy; retain high-quality masters outside runtime.
- Normalize perceived loudness across a sound family; avoid clipping and excessive transient peaks.
- Music and ambience need documented loop points and seam checks.
- Use separate buses for master, music, ambience, UI, and combat.
- Respect browser autoplay restrictions: initialize/unlock audio from a user gesture and provide a visible mute/volume state.
- Handle suspended AudioContext, failed decode, missing file, and unsupported codec without breaking gameplay.
- Provide independent volume sliders and a global mute control.
- Avoid stacking repeated events without cooldown/voice limits; important cues should not be masked.
- Provide reduced-audio and silent fallback behavior.

## Provenance requirements

Each asset must record stable ID, runtime path, source/creator, acquisition date, license and license URL, attribution, proof/reference, source and imported SHA-256, codec, sample rate, channels, bit depth where applicable, duration, peak/loudness review, loop points, owner approval, and integration status.

No unlicensed, unclear, scraped, or unapproved music/SFX may ship. Do not use generated audio exports as production assets until source terms and owner approval are documented.

## Integration boundaries

- Gameplay emits semantic audio cues; it does not hardcode asset file paths in combat/exploration rules.
- Audio manager maps cue IDs to manifest records.
- Missing assets degrade safely to silence or an explicitly approved temporary fallback.
- Audio playback never gates action resolution or causes gameplay state mutation.
- Keep synthesis/prototype fallback separate from production asset registry and label it clearly.
- Do not claim actual speaker output from event-dispatch tests.

## Validation

- Unit tests: cue mapping, missing asset behavior, cooldown/voice limiting, bus volume and mute state.
- Browser E2E: user-gesture unlock, cue dispatch, mute/volume, failed decode fallback, scene transitions.
- Manual listening: loudness balance, clipping, loop seam, speaker/headphone behavior.
- Mobile: suspended context recovery and actual Android speaker output must be tested on physical hardware and reported separately from Chromium emulation.

## Definition of done

- First exploration SFX family is licensed and registered.
- UI, ambience, and interaction cues play through manifest-driven mapping.
- User controls are available and persistent for the session.
- No audio failure blocks exploration or combat.
- CI passes and a listening review is completed.
