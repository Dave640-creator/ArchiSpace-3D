# ArchiSpace 3D (Plan3D Studio)

Browser-based 3D house / floor-plan editor. Single page (`index.html`) + three.js 0.160.0 (vendored in `vendor/three`, no CDN needed).

## Run locally
**Double-click `index.html`** (needs internet: it loads three.js from the CDN when opened as a file). On a server or hosting it uses the local `vendor/three` instead.

**Offline:** double-click `dist/index.html` (single file, three.js inlined).

To rebuild it after editing `index.html`: `npm i -g esbuild` then `node tools/build-standalone.mjs`.

The source `index.html` uses ES modules, which browsers block on `file://`, so serve the folder when working on it:

    python3 -m http.server 8080      # then open http://localhost:8080/

## Main features
2D + 3D split view, polygon (L-shaped) rooms, stairs with automatic stairwell hole, door swing/hinge, multi-select + copy/paste (also between browser tabs), walk mode with wall/furniture collision, undo/redo, GLB/OBJ/JSON export. Keyboard: `[` / `]` step through objects, arrows nudge, `Ctrl+C/V/A`, `C`/`X` in walk mode.

## Deploy (static hosting)
No build step. Publish the folder as-is.
- GitHub Pages: push to `main`; `.github/workflows/pages.yml` publishes it (enable Pages > Source: GitHub Actions).
- Netlify / Vercel: import the repo, no build command, publish directory `.` (`netlify.toml`, `vercel.json` included).

## Notes
- Projects are saved in the browser (IndexedDB). Database / cloud sync is not implemented yet.
- Project notes for contributors: `CONTEXT.md`, `RULES.md`, `DONE.md`, `PAST_ERRORS.md`.
- three.js is MIT licensed (`vendor/three/LICENSE`).
