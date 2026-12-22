# RULES

How to work on this project. Rules 1 to 7 come from your audit brief and the way this work was done. Rules 8 to 12 describe conventions already in the code. Section "Proposed" is not agreed yet.

## Working rules
1. **Never edit the uploaded original.** Work on a copy and say where it is.
2. **Do not change existing functionality, and do not redesign, unless asked.** Fix only what was approved. No unsolicited structural changes.
3. **Do not install packages or dependencies into the project** without being asked. Tools needed only for testing go in a separate scratch folder.
4. **Ask before big changes.** Splitting the file into modules, changing storage or deploying each touch the core and need a decision first. (Multi-select and polygon rooms were agreed on 2026-12-19 and are done.)
5. **Give evidence.** Every issue gets a file and line (or function name) and a tag: **[B]** reproduced in the browser, **[C]** confirmed by reading code, **[P]** possible, not confirmed. Do not invent bugs or missing features.
6. **Test every fix in the browser** at 390x844, 768x1024 and 1440x900 (touch on for the first two), and check for console errors. State what was not tested.
7. **After each work session update the four files:** `DONE.md` (what changed and how it was checked), `PAST_ERRORS.md` (move fixed items, add new ones), `CONTEXT.md` (line numbers, status), and this file if a rule changes.

## Code conventions already used in `index.html`
8. Mark each change with a comment like `/* FIX D5: reason */`, using the audit id.
9. Escape any user text with `esc()` before it goes into `innerHTML`; keep HTML attributes double-quoted (`esc` does not escape single quotes). Use `textContent` where possible.
10. Anything loaded from a file or from IndexedDB goes through `validate()`. Test numbers with `Number.isFinite`, never with `||` (0 is a valid value).
11. Wrap `localStorage` and IndexedDB access in try/catch. Dispose three.js geometries, materials and textures when an object is rebuilt.
12. After changing a project, call `commit()` (for undo) and `scheduleSave()`. State that must survive undo must be in the snapshot.

## Style
- Use the CSS variables in `:root` (`--p1`, `--bd`, `--ac`, ...). Do not hard-code new colours without a reason.
- Keep the breakpoints at 1100 px and 900 px unless the change is about them.
- Small touch targets are a known problem; new buttons should be at least 44 px on touch screens.

## Proposed (not yet agreed; confirm before using)
- Keep the interface in one language (English). The code currently mixes in a few Tagalog strings (boot error and the sample-house toast).
- Pick one product name.

- Serve over http(s); keep `vendor/three` in sync with importmap version (0.160.0). New interactive controls need `aria-label` or a linked `<label>`.
- After editing `index.html`, rebuild `dist/index.html` (`node tools/build-standalone.mjs`) before delivering.
- New panel headings use `<h4>` (they become collapsible automatically). Use the CSS tokens, not hard-coded colours.
- Use theme tokens for every new colour so Light and Blueprint themes keep working; test a new UI in Light and Dark.
