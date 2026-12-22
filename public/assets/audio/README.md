# Audio Asset Package

Owns licensed runtime music, ambience and sound effects. Audio is divided into independent subpackages so content can be reviewed, loaded and budgeted by purpose.

**Conventions**
- Gameplay emits semantic cue IDs; gameplay rules never hard-code audio file paths.
- Record source/creator, acquisition date, license, attribution, proof, source/import hashes, codec, sample rate, channel count, duration and loudness/peak review.
- Document loop points and seam checks for music and ambience.
- Keep buses and user controls (master, music, ambience, UI, combat) in the audio runtime, not in asset metadata.
- Missing or unsupported files must degrade safely; audio must never block gameplay.
- Existing synthesized Web Audio remains a prototype fallback, not a production asset.

Subpackages: `music/`, `ambience/`, `sfx/`.
