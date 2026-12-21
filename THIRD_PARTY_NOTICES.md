# Third-Party Notices

This file records the third-party packages currently used by the Aetherbound prototype. Runtime assets and development-only tooling are distinguished below. Versions and npm license metadata are cross-checked against the committed `package-lock.json`.

## Runtime dependency

### Phaser 3.80.1

- Component: Phaser HTML5 game framework, loaded by `public/index.html` from jsDelivr.
- Version: 3.80.1.
- License: MIT.
- Copyright: Copyright (c) 2024 Richard Davey, Phaser Studio Inc.
- Upstream release: https://github.com/phaserjs/phaser/releases/tag/v3.80.1
- Upstream license: https://github.com/phaserjs/phaser/blob/v3.80.1/LICENSE.md
- CDN URL: https://cdn.jsdelivr.net/npm/phaser@3.80.1/dist/phaser.min.js
- Integrity: SHA-384 SRI is pinned in the script element in `public/index.html`. Run #332 passed Chromium E2E after this integrity attribute was added.

MIT License

Copyright (c) 2024 Richard Davey, Phaser Studio Inc.

Permission is hereby granted, free of charge, to any person obtaining a copy of
this software and associated documentation files (the "Software"), to deal in
the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

## Development and CI dependencies

These packages are development/test tooling and are not included in the Wrangler `public/` runtime asset directory.

| Package | Locked version | License | Upstream license |
|---|---:|---|---|
| `@playwright/test` | 1.56.1 | Apache-2.0 | https://github.com/microsoft/playwright/blob/v1.56.1/LICENSE |
| `playwright` | 1.56.1 | Apache-2.0 | https://github.com/microsoft/playwright/blob/v1.56.1/LICENSE |
| `playwright-core` | 1.56.1 | Apache-2.0 | https://github.com/microsoft/playwright/blob/v1.56.1/LICENSE |
| `fsevents` | 2.3.2 | MIT (optional, Darwin only) | https://github.com/fsevents/fsevents/blob/v2.3.2/LICENSE |

The lockfile records npm registry URLs and SHA-512 integrity values for each package. `npm ci` is used in CI to install the committed dependency graph.

## Scope and maintenance

- This inventory covers the runtime framework and all packages listed in the current npm lockfile.
- It does not grant rights to any future images, fonts, music, sound effects, plugins, or other production assets. Each new asset must receive its own provenance and license record before use.
- Recheck this file whenever runtime dependencies or test tooling change.
