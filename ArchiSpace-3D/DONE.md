# DONE

Newest first. Each entry says what changed, where, and how it was checked.
Evidence tags: **[B]** reproduced or confirmed in the running app, **[C]** confirmed by reading the code, **[P]** not tested.

## 2026-12-19: four features (index.html only; database and deployment are deliberately not touched yet)

| ID | Feature | Where | Verification |
| --- | --- | --- | --- |
| D2 (HIGH) | Split view toolbars wrap inside narrow panes instead of being cut off | CSS rule `.grp` (`flex-wrap:wrap;max-width:100%`) | [B] Split mode at 1100, 1024 and 901 px: every 2D and 3D toolbar button is fully inside its pane (15 and 17 buttons), no errors |
| F-MULTI | Multi-select, copy and paste. Shift or Ctrl + click adds or removes an object (3D, 2D, object list). A **Multi** button in the 3D bar and the 2D bar does the same by tap. Shift + drag on empty 2D space draws a selection box. Ctrl+A selects all on the floor. Ctrl+C, Ctrl+V and Ctrl+D copy, paste and duplicate the whole selection (the clipboard lives in memory only; pasting on another floor keeps the same position). Dragging one selected object in 2D moves all; in 3D the gizmo sits on an invisible pivot and moves or rotates the group around its centre (Scale mode is not available for groups). Arrow keys nudge the group as one undo step. Properties shows a group panel (Copy, Duplicate, Lock, Hide, Delete, material and colour for all). Right-click menu has Copy and Paste. Locked objects are skipped by move and delete. A lone door or window pastes sliding along its wall | `selSet`/`select`/`setSel`/`afterSel`/`syncSel`/`pivot`/`groupChange`, `del`, `dup`, `copySel`, `pasteSel`, `pasteItems`, `refreshMany`, `renderProps` (group branch), `nudge`, `showCtx`, pointer handlers in the 2D editor | [B] Playwright: shift/ctrl click, Multi button, marquee, group drag (+0.6/+0.4 for both, one undo step), copy/paste/duplicate (offsets 0.5 and 1.0, ids unique, undo), other-floor paste, select all, delete with a locked item (locked one kept), group lock/hide/material, nudge (one undo), group gizmo move and 90 degree rotate (distance and centre kept), touch taps at 390x844 and 768x1024. [P] Gizmo events were simulated, not dragged with a real mouse |
| F-POLY | Polygon rooms. A room can carry `pts` (outline in room-local coordinates, centred on the bounding box, `w` and `d` stay the bounding box). **Poly** tool in the 2D bar: click corners, click the first corner / double-click / Enter to finish, Backspace removes the last corner, Esc cancels. Library: **Add L-Shaped Room**; Properties: **Make L-shape** and **Reset to rectangle**. In 2D, a selected polygon room shows square corner handles (drag to move, double-click to remove) and round dots on edges (drag to add a corner). Outlines that cross themselves, have edges under 10 cm or area under 0.2 are refused. Walls follow the outline, doors and windows cut openings in any wall, floor slab is an extruded outline, area and label use the real area, hit-testing follows the outline. Saved and loaded through `validate` (bad outlines fall back to the rectangle) | `roomPts`, `polyOK`, `polyWallsLocal`, `roomWalls`, `normPoly`, `BUILD.room`, `wallPieces` (rotated boxes), `drawItem`, `drawPlan`, `hit2D`, `validate`, `polyClick`, `finishPoly`, `setTool2`, `reshape` | [B] L room: 6 walls, area 15 m2 for 5x4, wall boxes equal the ring area exactly (2.61 m2, no gap or overlap at 90 degree corners), hit-test (inside, edge, notch), corner drag, add corner, remove corner, undo/redo, poly tool with mouse and touch, crossing edge refused, triangle, door in a polygon wall, rotated room (world positions kept by `normPoly`, hit-test), reload keeps outline, GLB export works, extension buttons work with polygon rooms. [C] Corners that are not 90 degrees can show a small gap or overlap in 3D |
| F-STAIR | Stairwell. The floor slab of a room on the floor above a staircase (rise of at least 2.1 m) gets an opening the shape of the stairs (an L-shaped opening for L stairs). The opening follows when the stairs move, resize or are deleted, and on undo | `stairFoot`, `clipRect`, `stairHoles`, `BUILD.room`, `refresh`, `refreshMany`, `del`, `toggle` | [B] Slab becomes an extruded shape with no triangle over the stairwell; moving the stairs moves the hole; delete returns the plain box; undo brings the hole back; L stairs give a 6-point hole; visual check in 3D. A staircase only cuts a polygon room if the whole footprint is inside the outline |
| F-DOOR | Door swing. Swing doors have **Flip hinge side** and **Flip swing side** (Properties and right-click menu) and an **Open** slider (0 to 90 degrees). The 2D arc and the 3D leaf both follow | `drawItem` door branch, `BUILD.door`, `flipDoor`, `validate` | [B] Leaf rotation checked for default, open, flipped swing and flipped hinge (swings to the same side as the 2D arc); buttons work and undo; 2D screenshot with three variants |
| F-WALK | Walkthrough collision. Walls, window sills and columns block you (door openings are free, radius 0.25 m), you slide along walls, no tunnelling at fast speed. Stairs carry you up and down, the right floor's walls apply, and **C** turns collision off | `colliders`, `walkColliders`, `walkResolve`, `stairH`, `walkLevel`, `walkStep`, `enterWalk` | [B] Stops at 1.6 m from the north wall, window blocked, door passable, wall sliding, fast speed stops at the east wall, big time steps do not tunnel, climbs a straight staircase (height 0.09, 2.44, 3.0 m) and then collides with upper-floor walls, steps off the side midway drops back to the ground, C toggles. Furniture does not block you |

Regression: the five fixes from 2026-12-14 were re-run and still pass. No page errors or console errors in any run [B].

## 2026-12-14: five fixes (applied to a copy; the uploaded original is unchanged)

| ID | Fix | Where | Verification |
| --- | --- | --- | --- |
| D1 (CRITICAL) | Library and Properties buttons are now fixed corner buttons (46 px) on screens 900 px wide or less, so they stay on screen. The Properties button turns teal when an object is selected. Tapping the canvas closes an open panel. The buttons hide in walk mode. Panels got extra bottom padding so the buttons do not cover the last items | CSS inside `@media(max-width:900px)`; `select()`; `enterWalk` and `exitWalk`; a `pointerdown` listener on `#center` | [B] At 390x844, 360x640 and 768x1024 both buttons are fully inside the screen. A real tap opens the panel. Selecting an object turns the button teal. Tapping the canvas closes the panel (at 390 the panel is 310 px wide, so the tap must land on the strip to its left). Delete works from the panel (26 objects to 25). Buttons hide in walk mode and return after Escape |
| D5 (HIGH) | A door or window added from the library with no position snaps to the nearest wall within 1.5 m. After a Move-gizmo drag, it snaps within 0.5 m | `addItem`; `finishTransform` | [B] Library door and window in the sample house land on the wall centre line (distance 0, rotation matches the wall). [C] The gizmo-drag snap was **not** exercised in the browser |
| D6 (HIGH) | Extend living room and Extend kitchen try right, left, front and back and use the first side that does not overlap another room on the floor. If none is free, a notice appears and the room goes beside the house | `extend` | [B] In the sample house the living-room extension now goes to x=-3.75 (left) and the kitchen extension to x=6.75; maximum overlap with any other room is 0 m2 (before the fix it was 10 m2). Rotated rooms are not handled (the check assumes axis-aligned rooms) |
| D4 (HIGH) | Photo to 3D renamed so it no longer promises automatic 3D. Toolbar label is Photos with an explanatory tooltip; the dialog title is Reference photos; the AI section heading says it needs your own service; the library hint and the Scene button text match | `T` toolbar array, `HINTS`, `modal(...)` in `photoStudio`, Scene tab button | [B] Toolbar text and tooltip read back from the page. Other strings [C] |
| F4 (MEDIUM) | Sun intensity 0 and sun direction 0 are kept after reload (the code used `value||default`, and 0 is falsy) | `validate`, environment line | [B] Set both to 0, reloaded, both still 0 (before: 1.1 and 45) |

Console check: no page errors or console errors in any of the runs [B].

## 2026-12-13: full project audit
Read all 764 lines of the original `index.html`, ran it at nine screen sizes, reproduced the bugs above. Report: https://claude.ai/artifact/Js6BpfF3xmzJaV8WcscQok

## Not done yet (from the audit roadmap)
See section G of the audit report. Highest remaining items: vendor three.js instead of using the CDN (F3), keyboard and screen-reader access (D7), multi-select and copy and paste, polygon rooms, README and module split (F1, F2).

## Session 2026-12-21 (features follow-up)
- D11 2D drag threshold (5px mouse / 10px touch); D10 live slider update for door `open` etc.; D9 sample-house confirm only when project non-empty; F5 `renov` included in undo snapshots; D3 collapsible view toolbars (state in localStorage).
- Walk: furniture collision (key X), ajar door leaf blocks.
- Group scale for multi-selection (applied on release); system clipboard copy/paste (tagged JSON, sanitised via `validate()`).
- D7 accessibility: aria-labels on toolbar buttons, aria-pressed, tab roles, dialog role + focus trap + focus restore, labels linked to inputs, live region announcements, visible focus ring, lighter muted text colour, `[` / `]` object stepping, focusable object list rows.
- F3: three.js 0.160.0 vendored in `vendor/three` (no CDN). F-docs: README.md, GitHub Pages workflow, netlify.toml, vercel.json (prepared, NOT deployed).
- Verified: all Playwright scripts (t_*.js) rerun, no console errors; t_a11y.js added.

## Not done (honest)
- F11: render loop is already on-demand; draw-call merging not done (risk to selection/gizmos).
- F1/F2: index.html NOT split into modules (stateful code too intertwined; risk > benefit now).
- Database/storage (F7/F8/F9) skipped by request; deployment not executed (needs hosting account).
- Added `dist/index.html` (standalone build via `tools/build-standalone.mjs`, three.js inlined; double-click works offline). Tested on file:// : 26 objects, no errors. Rebuild after every edit to index.html.
- Fix: root `index.html` opens by double-click again (file:// -> CDN importmap, http(s) -> vendor/three). Tested on file:// with 26 objects, no errors.

## UI/UX redesign (2026-12-21)
- CSS-only/markup-light redesign; all event handlers kept. Flat neutral dark tokens (`--p1..p3,--in,--bd2`, radius 3px, 12px base), 40px top bar with underline-style active state, compact object library (one column, chevron categories), collapsible sections in Properties and Scene (`sectionize()`, state saved in LS `p3d_secs`), restyled search/inputs/file input, segmented status bar (tool, units, snap, coords/hint, selection, save state) via `stInfo()`.
- Mobile: status bar trimmed to tool + selection. Tested 1440x900, 768x1024, 390x844; all 13 t_*.js scripts pass, no console errors.

## UI polish round 2 (2026-12-21)
- Library: real 3D thumbnails (`thumb()`, separate 96px renderer, cached, built lazily per open category), material swatches, 2-column tiles; search matches name+category, auto-opens matches, "no match" note, Esc clears, `/` focuses search, fold state restored.
- Properties: sections General / Dimensions / Transform / Options / Material / Actions.
- Empty state card (`#empty`, shown in 3D/split when the project has no objects; hidden in 2D so drawing is not blocked) with Draw a room / Open 2D plan / Load sample house / Open project.
- Tooltips: fast custom tooltip (`#tip`, mouse only), aria-labels on toolbar buttons, active/disabled states, more viewport spacing.
- Tests: all t_*.js pass, t_ui2.js added; harness uses `.last()` for the sample button (the empty state has a second one). Standalone dist rebuilt and tested on file://.

## Round 3: labels, slab, props, build tools, camera (2026-12-21)
- LABELS (root cause: 2D drew room/furniture names at fixed centres, 3D put the label at the room centre under furniture). Now `placeLabels()` (2D) and `relabelAll()` (3D) share `roomSpot()`: pick the spot inside the room (polygon-aware) with least overlap with other text, dimension labels, the selection size label and furniture. Long names shrink; furniture names that do not fit or collide are hidden (full names in Objects list / Properties). 3D label texture shrinks long text instead of cutting it.
- FLOOR SLAB: measured: room slabs are flush with the walls (bbox equals room bounds), top at floor level; not detached. Real defects fixed: Add Floor / Add Room dropped at an arbitrary spot on top of existing rooms (`freeSpot()` now finds the nearest free place) and coplanar tops z-fought (standalone slab top is now +5 mm).
- PROPERTIES: units in labels, Position stacked with X/Y/Z colours matching the gizmo, no spinners, select-all on focus, sliders show values (%, degrees).
- BUILD tools grouped: Rooms and walls (room type selector lives here), Doors and windows, Stairs, Roof and structure; hint line; Add Room emphasised.
- CAMERA: presets glide, active preset highlighted (cleared on orbit), new Fit (selection or whole house, key F; double-click an object focuses it), keys 1-4 for views, nav hint in status bar.
- GIZMO: tooltips explain arrows/squares/rings/handles; status bar hint updates with tool, selection and snap (2D tool hints too).
- ADD FEEDBACK: plan pulse, 3D grow-in, message says what was added and what to do next (door/window say whether they snapped to a wall).
- Tests: t_lbl.js, t_slab.js, t_ui3.js added; all t_*.js pass with no console errors.

## Theme changer (2026-12-22)
- Top bar "Appearance" button (half-circle icon) opens a dialog: themes Dark (default), Light, Blueprint and accents Teal/Blue/Orange/Violet/Green; applied live and remembered in the browser (LS `p3d_theme`, `p3d_accent`, applied by a tiny head script so there is no flash).
- Implementation: CSS tokens swapped through `html[data-theme]` / `html[data-accent]`; hard-coded rgba colours replaced by `color-mix()` of tokens; 2D plan follows via `planTheme()` (reads `--ac`). 3D scene background stays the project's own Scene setting (Studio/Sky/...), exports and PNG plan keep their own colours.
- Tests: t_theme.js (switch, persist across reload, back to dark); all t_*.js still pass.
