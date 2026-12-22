# Characters Asset Package

Owns character-facing visual resources: player, party members, NPCs and enemies. Keep each actor's sprite sheets, portraits and animation metadata grouped by actor or stable actor ID.

**Conventions**
- Use a stable actor/asset ID; never encode story canon in a generic test asset.
- Record frame dimensions, frame count, frame duration, directional naming, foot pivot and collision footprint.
- Verify mirrored directions visually; filenames alone do not establish facing.
- Separate source artwork from optimized runtime exports.
- Do not register a named/canonical character until its reference and owner approval are available.

The package catalog is `manifest.json`. Actor subfolders should contain a short README when introduced.
