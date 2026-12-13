# ArchiSpace 3D: full project audit

Dec 13, 2026 · @Erica

The app (titled "Plan3D Studio" in the code) is a working, well-defended single-file 3D house planner. Its desktop editing core is solid, but phones and tablets have no visible way to open the Properties panel, the Photo to 3D button promises more than it delivers, and the code is a 764-line file with no tests or docs.

## Scope and method

All 764 lines of `index.html` were read; it is the only file in the zip. The app was then run in headless Chromium at nine screen sizes (1920×1080 down to 360×640), using a local copy of three.js 0.160.0, the version the page pins. Nothing in the project was changed, and nothing was installed into it.

Every finding carries an evidence tag:

- **\[B\]** reproduced in the running app.
- **\[C\]** confirmed by tracing the code, not exercised in the browser.
- **\[P\]** plausible from the code but unconfirmed; treat it as a hypothesis.

Limits: WebGL ran in software, so frame rates were not measured. No real touch device, Safari or Firefox was used. The project has no backend, accounts or API of its own, so those audit areas are not applicable. No page errors or console errors appeared in any run; Chromium logged only GPU-stall performance warnings.

## A. Project overview

The whole product is one static file, `ArchiSpace-3D-main/index.html` (122 KB, 764 lines): markup, a 94-line stylesheet and about 630 lines of JavaScript. There is no build step, server, package manifest, README, test or asset folder. Open it through any static web server and it runs.

| Layer | What it is | Where |
| --- | --- | --- |
| Rendering | three.js 0.160.0 loaded at runtime from cdn.jsdelivr.net through an import map, plus OrbitControls, TransformControls, GLTF and OBJ loaders and exporters | line 101, imports at 137–143 |
| 3D objects | 40 built-in object types, each drawn in code from boxes, cylinders and spheres; imported GLB, GLTF and OBJ models are stored inside the project | `DEF` 169–195, `BUILD` 255–309 |
| Walls and openings | Doors and windows cut real openings by splitting each wall into pieces around them | `opsFor`, `wallPieces` 237–243 |
| 2D editor | A canvas plan view with select, draw, place, measure, erase, pan, zoom and pinch | 419–494 |
| State | One global project object `P` (floors, items, environment, renovation flags) and a map `G` of three.js groups. Undo is a stack of 120 JSON snapshots | 312–321, 396–406 |
| Storage | IndexedDB database `plan3d`, store `projects`; autosave 1.5 s after any change; the last-open project id sits in localStorage | 617–624 |
| UI | Hand-built HTML and CSS; toolbar, bars, library and panels are generated from JavaScript strings | 7–100, 510–608 |
| Backend, API, login | None. The only network call is an optional, user-supplied photo-reconstruction endpoint | 681–686 |

The 2D plan and the 3D view both read the same project object, so an edit in one appears in the other. Naming is inconsistent: the repo is ArchiSpace-3D, the page title and logo say Plan3D Studio, the database is `plan3d` and the storage keys start `p3d_`.

## B. Existing features

I traced the click handler of every toolbar, view-bar, library, Properties, Scene and dialog button (lines 511–530, 566, 592–603, 626–631, 689). None is a dead control; each one calls real code. Status below means how far the feature goes, not whether its button works.

| Feature | Status | Notes | Tag |
| --- | --- | --- | --- |
| Rooms (library with 8 presets, or drag in 2D) | Working | Rectangles only; each room builds its own floor slab, four walls and a label | C |
| Walls (library or 2D drag) | Working | Straight boxes; no corner joins between separate walls | C |
| Doors and windows | Working, with gaps | Cut real openings in walls. Swing door is a static slab in 3D; sliding door exists. Library placement does not snap to a wall (see D5) | B |
| Stairs (straight and L-shaped), roof (gable, hip), columns, floor slabs | Working | Roof and stairs are sized by hand; stairs cut no opening in the floor above | C |
| 32 furniture, fixture and decoration items | Working | Procedural models, 6 categories; lamps light up in night mode | C |
| Materials, colour, roughness, metalness, opacity, uploaded texture | Working | 10 material presets. Property sliders apply only on release | C |
| Multiple floors | Working | Add, rename, show or hide, delete, switch. Storey height is fixed at 3 m | C |
| 2D plan editor | Working | Select, move, resize, draw, measure, erase, pan, pinch zoom, snap, PNG export. No rotate handle | C |
| 3D tools | Working | Move, rotate and scale gizmo, four camera views plus reset, solid, wire and transparent modes, measure, preview, first-person walk | C |
| Walkthrough | Partial | Keyboard and on-screen pad work; no collision, no stair climbing | C |
| Keyboard | Working | Undo, redo, duplicate, delete, arrow-key nudge, W, E, R | C |
| Projects | Working | Autosave to IndexedDB confirmed; list, open, rename, duplicate, delete, JSON export and import | B |
| Exports | Working | JSON, 3D screenshot, plan PNG, GLB, OBJ (geometry only, labelled as such) | C |
| Import GLB, GLTF, OBJ models | Working | Stored base64 inside the project | C |
| Reference photos and trace under the 2D plan | Working | Photos are stored in the project | C |
| Photo to 3D (AI) | Partial | A request template for your own reconstruction server; nothing is generated by default | C |
| Renovation mode (mark original, before and after, 6 extension buttons) | Partial | Extension buttons can place rooms on top of existing ones (see D6) | B |
| Day and night, sun, background, shadows | Working | A value of 0 is lost after reload (see F4) | B |
| Units (m or ft) and grid snap | Working | Snap list is labelled in metres even in feet mode | C |
| First-run help and sample house | Working | Sample only reachable from the Help dialog; it adds to the open project | B |

**Duplicated functionality.** Photo to 3D opens from three places (toolbar, library Upload section, Scene tab). Import JSON is in both the Open and Export dialogs. A screenshot has three routes (toolbar, Export dialog, the 2D PNG button). These overlaps are harmless but add clutter.

**States present.** Loading spinner, empty states for Properties, object list and project list, success and error toasts, and a Saved or Unsaved indicator in the status bar. **States missing.** Inline field validation (invalid numbers are silently ignored, line 564), progress for large exports and imports, and any error reporting after start-up (see F12).

## C. Missing features

Only gaps that a user of a house-planning tool would hit in normal use are listed. Line numbers point to where the change belongs in `index.html`.

| Priority | Missing feature | Why it is needed and what it improves | Where to build it |
| --- | --- | --- | --- |
| HIGH | Door and window auto-snap to the nearest wall, on add and after a 3D drag | The library tooltip says to drag it onto a wall, but a new door lands at the view centre, 1.5 m from the nearest wall in the sample house \[B\]. Until snapped it cuts nothing. Snapping removes a step every user repeats | `addItem` 408 and the transform handler 346; reuse `nearestWall` 464 |
| HIGH | Multi-select, copy and paste, group move | Selection is a single id (`selId`, 312). Furnishing a room one item at a time is slow, and moving a whole room with its contents is impossible | State 312; 2D hit test 462; gizmo attach 370 |
| HIGH | Non-rectangular rooms and connected wall loops | Rooms are rectangles (`roomWalls`, 236) and drawn walls are separate boxes. L-shaped and angled plans, common in real houses, cannot be drawn cleanly | New polygon room type: `DEF` 169, `BUILD.room` 256, `drawItem` 433 |
| MEDIUM | Stairwell opening in the floor above | Stairs rise through a solid 0.2 m slab; the 3D model shows stairs poking into the upper floor | `BUILD.room` floor slab 256, using the same cut idea as `opsFor` 237 |
| MEDIUM | Door swing direction, hinge side, open state | The 2D swing arc is fixed (436) and the 3D door is a closed slab (270), so clearance and layout checks are not possible | Door properties 553, `drawItem` 436, `BUILD.door` 260 |
| MEDIUM | Walkthrough collision and floor height | Camera passes through walls and stays 1.6 m above the floor on stairs (386–388), which weakens the walkthrough as a design check | `walkStep` 388 |
| MEDIUM | Plan export fit for sharing: scale bar, north arrow, title block, PDF or SVG | The plan PNG shows only the project and floor name (692). Architects and clients need a scaled, printable sheet | `exportPlan` 692, `drawPlan` 449 |
| MEDIUM | Backup safety net | Projects live only in this browser's storage. Clearing site data deletes them, and the only backup is a manual JSON export. A periodic export reminder, or saving to a chosen file, prevents total loss | Storage 617–624, status bar 621 |
| MEDIUM | Starter templates | The only starter is a sample house hidden inside the Help dialog that adds to whatever is open (698–707). A template picker on New project gets new users to a useful first screen | `newProject` 623, `sample` 699 |
| LOW | Rotate handle and angle snap in the 2D plan | Rotation exists only in Properties and the 3D gizmo; the 2D handle only resizes (461) | 2D pointer code 466–491 |
| LOW | Per-floor height and floor reordering | Storey height is the constant `FH=3` (155) | `elev` 318, Scene tab 570 |
| LOW | More exterior and site objects | Exterior holds one item, a tree (211). Fences, driveways and terrain are the usual next needs | `CAT` 204, `DEF` 169, `BUILD` 255 |
| LOW | Area and material summary (optional) | Each room already shows its area; a floor total and wall length list would help costing, but only if costing is a goal | Scene tab 569 |

## D. UI/UX issues

The visual language is consistent: one dark palette defined as CSS variables (line 8), one icon style, one button family, and a clear left library, centre canvas, right properties layout. The problems below are about reach, clarity and accessibility rather than style.

| ID | Severity | Where | Issue and evidence | Tag |
| --- | --- | --- | --- | --- |
| D1 | CRITICAL | Top bar, right panel (phones and tablets) | Below 900 px the side panels become slide-ins, but the Properties toggle is the last item of a bar whose content is 847 px wide with its scrollbar hidden (line 14). It sits at x=800, outside both a 390 px phone and a 768 px tablet. Selecting an object only switches the tab (371) and never opens the panel, so delete, rotate, colour and lock are unreachable unless the user discovers the hidden scroll | B |
| D2 | HIGH | Split view at 1100 px and below | Panes shrink to 288 px at 1100, 250 px at 1024 and 188 px at 901. Button groups do not wrap inside a pane (44–46), so the 2D tools after Wall (Door, Window, Measure, Erase, Pan) and the 3D Axes and Walk buttons are cut off and unreachable | B |
| D3 | MEDIUM | Floating view bars over the 3D pane | The bars take 74 px, or 154 px when four rows wrap: 22% of the pane height at 1024×768. They cover the model | B |
| D4 | HIGH | Toolbar button Photo to 3D | It is a top-level button described as AI reconstruction, but without the user's own server nothing is generated; the dialog admits this only after it opens. Users will expect a result | C |
| D5 | HIGH | Library, Add Door and Add Window | New doors and windows appear unsnapped, 1.5 m from the nearest wall in the sample house, while the tooltip says to drag onto a wall. The opening is not cut until the user presses Snap to wall | B |
| D6 | HIGH | Scene tab, Renovation buttons | Extend living room in the sample house adds a 2.5×4 m room at x=3.75 that lies entirely inside the existing 3×4 m kitchen: 10 m² of overlap | B |
| D7 | HIGH | Library headers, object list, photo thumbnails, dialogs | Category headers are `h4` elements with a click handler (531), the object list and thumbnails are clickable `div`s (590, 676), so keyboard users cannot open them. The code has one `aria-label` and no roles. Dialogs have no `role=dialog`, focus trap or focus return, and toasts are not announced | C |
| D8 | MEDIUM | Page viewport | `maximum-scale=1,user-scalable=no` (line 5) blocks pinch zoom, a WCAG text-resize failure | C |
| D9 | MEDIUM | Help dialog, Load sample house | It is the only way to see the sample, and it adds objects to the open project without asking, so pressing it twice stacks two houses | C |
| D10 | MEDIUM | Properties sliders | Roughness, metalness and opacity update only when released (the `change` event, 561), while Scene sliders update live (604). The inconsistency makes material tuning feel broken | C |
| D11 | MEDIUM | 2D Select tool | Dragging anywhere inside a room moves the room (hit test uses the whole interior, 462), so panning from inside a large room needs Space or the Pan tool | C |
| D12 | LOW | Properties panel, 290 px wide | Position inputs are 35–36 px wide, so values such as 12.345 truncate; the Texture file input overflows the right edge ("No file chosen" is cut) | B |
| D13 | LOW | Properties, Name field | An empty name is accepted and the object list then shows a blank row | B |
| D14 | LOW | Boot error and sample toast | Tagalog strings sit in an English interface: "May error sa script" (107), "Hindi na-load ang Three.js" (110), "Gamitin ang Add Roof para sa bubong" (707). Pick one language, or add real localisation | B |
| D15 | LOW | 2D plan at default zoom | In the sample house the Bedroom and Bathroom labels collide, furniture names print over room labels, and dimension text crosses neighbouring rooms | B |
| D16 | LOW | Naming | Floor means a slab (Add Floor), a storey (Scene > Floors) and a room floor material. The Preview button is called realistic but only hides helpers and sets tone mapping (356) | C |
| D17 | LOW | Scene tab, Grid snap | Options read 0.1 m, 0.25 m and so on even when units are feet (581) | C |
| D18 | LOW | Colour and touch targets | Danger-red text on the panel is 4.21:1 (needs 4.5:1 at 13 px). Muted grey labels pass narrowly (4.54–5.11:1) at 11–12 px. Icon buttons are 28–30 px against the 44 px touch guideline (46, 66) | C |
| D19 | LOW | Dialogs | Closing a confirm or prompt with the backdrop or × never settles its promise (504–506); harmless today, but fragile | C |

## E. Responsiveness issues

The page never scrolls sideways at any of the nine sizes tested, modal dialogs fit (`min(580px,100%)`), and the side panels turn into slide-ins at 900 px. The weak spots are the top bar and the split view. All figures were measured in the running app \[B\].

| Screen | Result |
| --- | --- |
| Desktop, 1920×1080 and 1440×900 | Layout correct. At 1440 in Split mode the 3D pane is 458 px wide and its toolbars wrap to four rows (154 px tall) |
| Laptop, 1280×720 | Top bar content is 1327 px in a 1280 px bar, so it scrolls sideways with no visible scrollbar and the right-most buttons are partly cut. Split panes are 378 px |
| 1100×800 | Labels switch to icon-only (rule at 1100 px) and the bar fits. Split panes drop to 288 and 287 px and their toolbars are clipped |
| Small laptop or tablet landscape, 1024×768 | Split panes are 250 and 249 px; 2D tools after Wall and the 3D Axes and Walk buttons are unreachable. Even in 3D-only mode the toolbars are 154 px tall |
| 901×700 | Panels are still fixed (236 + 290 px), leaving 375 px for the canvas; Split panes are 188 and 187 px, unusable |
| Tablet portrait, 768×1024 | Panels slide in and Split stacks vertically, both correct. The Properties toggle is at x=800, outside the 768 px screen |
| Phone, 390×844 and 360×640 | Properties toggle is at x=800, outside the screen. View bars take 74 px (390) or 154 px (360) of the canvas. Status bar text is clipped. By code, the left panel closes after an object is added (408) |

**Other layout risks, from the CSS \[C\].** The reference-photo overlay (`#refov`, bottom-left, line 89) sits in the same corner as the walk-mode direction pad (85), so they overlap if both are open. The Split rule at 900 px stacks panes, but between 901 and 1100 px it still places them side by side.

**Not tested.** Real touch gestures on a device, iOS Safari address-bar resizing, phone landscape, and browser zoom above 100%.

## F. Code and architecture issues

The code is more careful than its layout suggests. Imported files are validated and clamped (`validate`, 632–650), user text is escaped before it reaches `innerHTML` (`esc`, 154), GPU resources are disposed on rebuild (365), history stores textures by short key instead of copying megabytes (399–401), and localStorage failures are caught (151). Comments labelled FIX #1 to #7 show earlier hardening. The findings below are what remains.

| ID | Severity | Issue and evidence | Fix direction | Tag |
| --- | --- | --- | --- | --- |
| F1 | MEDIUM | Everything is in one file: 764 lines, 195 of them over 200 characters, the longest 6,324 (the icon table, line 158). Globals are single letters (`P`, `G`, `H`, `F`, `T`, `U`). Reading or reviewing it is slow, and any change risks side effects | Split into modules: catalog, builders, 2D editor, UI, storage | C |
| F2 | MEDIUM | No README, package.json, lockfile, tests, linter, licence or .gitignore, no favicon or manifest. Nothing guards the fragile parts (`validate`, `opsFor`, undo and restore) | Add README and a Vite setup; unit-test those three functions | C |
| F3 | HIGH | three.js is fetched from cdn.jsdelivr.net at every start (101) with no integrity hash and no offline copy. If the CDN is blocked, the app shows only an error screen after 8 s (110). The pin to 0.160.0 is good; the version is old | Vendor three.js into the repo or bundle it; add `integrity` | C |
| F4 | MEDIUM | Sun intensity 0 and sun direction 0 are lost on reload: `validate` uses `+e.sun\|\|1.1` and `+e.az\|\|45` (636), and 0 is falsy. I set both to 0, reloaded, and got 1.1 and 45 | Test `Number.isFinite` instead of truthiness | B |
| F5 | MEDIUM | Undo snapshots hold floors, items and current floor only (401), not `P.renov` (316) or environment. `restore` (405) rewrites items but leaves `renov.base` as it was, so undoing Mark as original can leave baseline mode on with items no longer flagged. Not run in the browser | Include renovation state in the snapshot, or exclude those actions from undo | C |
| F6 | HIGH | Extension buttons compute positions from one room edge (612) or the group bounding box (608–614) and never test for overlap. They also ignore a room's rotation. This is the cause of D6 | Check rectangle overlap and choose a free side, or warn | B |
| F7 | MEDIUM | Every autosave rewrites the whole project to IndexedDB (622), including base64 textures, up to 1600 px reference photos and imported models. A duplicated object copies its texture string again (411). Large projects will save slowly and grow | Store assets as separate records keyed by id | C |
| F8 | MEDIUM | Two browser tabs can open the same project and overwrite each other: there is no BroadcastChannel, storage event or lock, and one global key `p3d_last` (622, 624). A search of the file for these found none | Warn or lock when the project is open elsewhere | C |
| F9 | MEDIUM | The photo-reconstruction API key is saved unencrypted in localStorage under `p3d_api` (681), and the app downloads whatever URL the service returns (685). It only runs when the user clicks, but a script on the same origin could read the key | Keep the key in memory only, or document the risk | C |
| F10 | OK | Security review: no XSS or injection path found. All user strings go through `esc` or `textContent`, imported colours are regex-checked, ids are stripped to word characters (149), and imports get new ids. `esc` skips single quotes, which is safe only while every attribute stays double-quoted | Keep as is; note the rule in a README | C |
| F11 | MEDIUM | Performance: the 26-object sample draws 430 calls per frame including the shadow pass \[B\]. Each box is its own mesh and geometry (233), nothing is merged or instanced, and any change rebuilds the whole object and, for doors, windows and walls, every wall on that floor (368). `preserveDrawingBuffer` is on (324) and the shadow box is a fixed 50 m around the origin (331), so plans far from the origin lose shadows | Merge geometry per object; reuse geometries; follow the model with the shadow camera | B |
| F12 | MEDIUM | Errors: the global handler shows an error only until start-up ends and is then silent (106–110). A failed IndexedDB open is cached forever (617). Invalid numbers in fields are dropped without a message (564) | Keep the handler after boot and surface failures as toasts | C |
| F13 | LOW | Size fields have no upper limit (416), but import clamps at 500 (644), so a value above 500 changes after reload. The 3D gizmo can drive elevation below zero (346) while the keyboard cannot (722) | Share one set of limits | C |
| F14 | LOW | Space is blocked for the page in 2D and Split modes (749), which may stop Space from pressing a focused button. No blur handler (751) means a held key can stick in walk mode if the window loses focus | Limit the Space rule to the canvas; clear keys on blur | P |
| F15 | LOW | Uploaded textures are redrawn to JPEG (166), so transparent PNGs get a black background | Keep PNG when the file has alpha | P |
| F16 | LOW | A schema version `v:1` is saved (316) but never read or migrated; `validate` always starts from a blank project | Add version checks before the data model changes | C |

**Not applicable.** There is no backend, API, authentication or server database to audit. The IndexedDB layer is a single store of whole-project documents, and its create, open, rename, duplicate and delete operations are implemented (625–631). There are no dependencies to install and no environment variables.

## G. Prioritized improvement roadmap

One item is critical (a usability blocker, not a crash or a security hole). All files are `index.html` unless a new file is named; numbers are line numbers. Issue ids point back to sections D and F.

| Priority | Issue | Recommended solution | Affected files | Expected result |
| --- | --- | --- | --- | --- |
| CRITICAL | D1: Properties, delete, rotate and colour unreachable on phones and tablets | Put the Library and Properties toggles in a fixed bottom bar; open Properties as a bottom sheet when an object is selected at 900 px or less; show a scroll hint if the top bar still overflows | 14, 92–99, 371, 512–515 | Every edit control reachable on a phone or tablet |
| HIGH | D2: Split view toolbars clipped at 1100 px and below | Let button groups wrap or fold into a More menu; stack the panes below 1100 px | 44–46, 92–99, 119, 127, 697 | Every tool visible at every width |
| HIGH | D5: Doors and windows not snapped on add | Snap to the nearest wall in `addItem` and after a 3D gizmo drag, using `nearestWall` | 408, 346, 464 | Openings cut as soon as the object is added |
| HIGH | D6, F6: Extension buttons overlap existing rooms | Test rectangle overlap, pick a free side or warn, respect rotation | 608–614 | No stacked rooms |
| HIGH | D4: Photo to 3D promises more than it does | Rename to Reference photos; move the server settings under Advanced; make the tooltip say a server is needed | 202, 511, 665–686 | No false expectation |
| HIGH | F3: Runtime dependency on a CDN | Vendor three.js and its add-ons or bundle them; add integrity hashes | 101, 106–110, 137–143; new `vendor/` folder | Works offline and behind firewalls |
| HIGH | D7: Not operable by keyboard or screen reader | Use real buttons for category headers, object rows and thumbnails; give dialogs a role and focus trap; announce toasts; label icon buttons | 160, 504, 525–531, 590, 676 | Keyboard and assistive-technology use |
| HIGH | Missing: multi-select, copy and paste | Selection set, marquee in 2D, group gizmo | 312, 370, 462 | Furnish and move whole rooms |
| HIGH | Missing: non-rectangular rooms and joined walls | Polygon room type and wall-joint cleanup | 169, 236, 256, 433 | L-shaped and angled plans |
| MEDIUM | D8: Pinch zoom disabled | Remove `maximum-scale` and `user-scalable=no` | 5 | Page can be zoomed |
| MEDIUM | F4: Sun 0 and direction 0 reset on reload | Use `Number.isFinite` checks | 636 | Saved values survive |
| MEDIUM | F5: Undo ignores renovation baseline | Add `P.renov` to the snapshot | 316, 401–405, 600–602 | Undo restores a consistent state |
| MEDIUM | F8: Two tabs overwrite each other | BroadcastChannel or Web Locks warning | 617–624 | No silent lost edits |
| MEDIUM | D9: Sample house hidden and added without asking | Template picker on New project; confirm before adding to a non-empty project | 623, 698–707 | Useful first screen |
| MEDIUM | D10: Sliders update only on release | Listen to `input` for range fields | 541, 561 | Live material feedback |
| MEDIUM | D11: Dragging inside a room moves it | Require a drag threshold, or select first then drag | 462, 472 | Fewer accidental moves |
| MEDIUM | D3: View bars cover up to 22% of the 3D pane | Merge groups into one compact bar with a menu | 44–46, 119, 518–521 | More canvas |
| MEDIUM | F7, F11: Slow saves and many draw calls | Store assets as separate records; merge geometry per object; follow the model with the shadow camera | 233, 324, 331, 368, 622 | Faster saves, fewer than 150 draw calls for the sample (target) |
| MEDIUM | Missing: stairwell opening, door swing, walkthrough collision | See section C | 256, 260–270, 388, 436 | More realistic design checks |
| MEDIUM | Missing: shareable plan export and backup reminder | Scale bar, north arrow, PDF or SVG; periodic export prompt | 449, 692, 617–624 | Printable plans; fewer lost projects |
| MEDIUM | F12: Silent errors | Keep the global handler after boot; toast failures; message for invalid input | 106–110, 564, 617 | Problems become visible |
| MEDIUM | F1, F2: One undocumented file | README, package.json, Vite, ES modules, unit tests for `validate`, `opsFor`, undo | new `src/`, `tests/`, `README.md` | Maintainable base for new features |
| LOW | D12, D13, D17: Form details | Stack X, E, Z inputs under 300 px; style the file input; fall back to the old name when empty; show snap in feet | 541–547, 557, 565, 581 | Cleaner Properties panel |
| LOW | D14: Mixed Tagalog and English | Choose one language or add localisation | 107, 110, 707 | Consistent wording |
| LOW | D15: Overlapping 2D labels | Hide furniture names unless zoomed in; offset dimension text | 447–448 | Readable plan |
| LOW | D16: Terminology | Rename slab, storey and floor material; rename Preview or make it do more | 205, 356, 521, 570 | Less confusion |
| LOW | D18: Contrast and touch targets | Lighten danger red to reach 4.5:1; enlarge icon buttons to 44 px on touch | 8, 46, 62, 66 | Meets common accessibility guidance |
| LOW | D19, F13–F16: Edge cases | Settle dialog promises; shared limits; Space and blur handling; keep PNG alpha; schema version check | 166, 316, 346, 416, 504–506, 749–751 | Fewer corner-case surprises |
| LOW | Naming and branding | One product name; add favicon and manifest | 6, 17, 512, 617 | Professional first impression |

**Suggested order.** Fix the critical and high items first, since each is a small, local change. Then do the modular split (F1, F2) before building multi-select or polygon rooms, because both rewrite the selection and room code that every other feature touches.

## H. Overall evaluation

A capable prototype with real depth for a single file, not yet production-ready. Desktop use is good; mobile access, shared editing safety and long-term maintainability are the weak points.

| Area | Score | Why |
| --- | --- | --- |
| Feature completeness | 6 / 10 | Broad: 40 built-in objects, linked 2D and 3D, multiple floors, wall openings, textures, model import, five export formats, walkthrough, renovation mode. Held back by rectangle-only rooms, no multi-select or copy and paste, and two partial features (Photo to 3D, extensions) |
| UI design | 7 / 10 | One coherent dark theme built on CSS variables, matching outline icons, clear three-column layout. Loses points for dense small labels (11–13 px), overlay toolbars that cover the model, and clipped controls in narrow panes |
| UX quality | 5 / 10 | Good feedback: toasts, a Saved indicator, undo and redo, empty states, first-run help. Offset by unsnapped doors and windows, extensions that overlap rooms, an AI button that does not deliver, a hidden sample house, and no keyboard access to several controls |
| Responsiveness | 4 / 10 | No sideways page scroll at any tested size, and panels and Split do adapt at 900 px. But Properties is out of reach on phones and tablets, and Split is clipped from 1100 px down |
| Code quality | 5 / 10 | Careful validation, escaping, disposal and history design; no XSS path found. Three reproduced logic bugs (F4, F6, plus the door snap gap) and no tests; extremely dense, global-state code |
| Performance | 6 / 10 | Renders only when something changes and caps pixel ratio. But 430 draw calls for 26 objects, full-project saves on every edit, and a fixed shadow area. Real frame rates were not measured |
| Maintainability | 3 / 10 | One 764-line file with lines up to 6,324 characters, single-letter globals, no README, build, tests or linter, and three product names |
| Overall project quality | 5 / 10 | Real, working software with sound defensive habits, held back by mobile access, a few logic bugs and a structure that will make every new feature harder than the last |

The scores are my judgement from the evidence above, not a measured benchmark; Performance in particular needs a test on real hardware.
