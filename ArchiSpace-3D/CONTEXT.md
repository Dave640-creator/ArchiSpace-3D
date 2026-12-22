# CONTEXT: ArchiSpace 3D

Read this first. Last updated: 2026-12-19.

## What it is
A browser-based 3D house and floor-plan editor. The repo is called **ArchiSpace-3D**; the page title and logo say **Plan3D Studio**; the database is `plan3d`; storage keys start `p3d_`. Pick one name later (see PAST_ERRORS.md, open item N1).

Everything is in one file: `index.html` (about 950 lines: HTML, CSS, then one `<script type="module">`). There is no backend, login, build step or package manifest.

## How to run
Serve the folder with any static server, for example `python3 -m http.server 8000`, then open `http://localhost:8000/`. Needs internet the first time because three.js 0.160.0 loads from cdn.jsdelivr.net through the import map (line 107). Without it the app shows an error screen after 8 seconds.

## Architecture in one table
| Part | What | Where (line numbers in the current file) |
| --- | --- | --- |
| Rendering | three.js 0.160.0, OrbitControls, TransformControls, GLTF and OBJ loaders and exporters | import map 107 |
| Object catalog | `DEF`: 40 built-in object types plus imported models | 175 |
| Object builders | `BUILD`: each object drawn from boxes, cylinders and spheres | 307 |
| Walls and openings | `opsFor`, `wallPieces`: doors and windows cut openings by splitting walls | 287, 291 |
| State | one global project `P` (floors, items, env, renov), map `G` of three.js groups, `H` history of 120 JSON snapshots | near 318 |
| Undo | `restore` (snapshot is built just above it) | 514 |
| Add object | `addItem` | 517 |
| Selection | `select` | 444 |
| Move gizmo end | `finishTransform` | 353 |
| Polygon rooms and stairwell | `roomPts`, `polyOK`, `polyWallsLocal`, `stairHoles` | 245 to 285 |
| Nearest wall | `nearestWall` | 470 |
| 2D plan drawing | `drawPlan` | 591 |
| Renovation extension buttons | `extend` | 786 |
| Storage | IndexedDB db `plan3d`, store `projects`; `scheduleSave` 632, `saveNow` 633 (autosave 1.5 s after a change); last-open id in localStorage key `p3d_last` | 632 |
| Import validation | `validate` (clamps numbers, checks colours, whitelists types) | 813 |
| Reference photos and optional AI | `photoStudio`; API settings in localStorage key `p3d_api` | 677 |
| Walkthrough | `enterWalk`, `colliders`, `walkStep` | 469 |
| Plan export | `exportPlan` | 704 |
| Help and sample house | `help` 710, `sample` 711 | 710 |
| HTML escaping | `esc` | 160 |
| Mobile rules | `@media(max-width:900px)` | 92 |

Line numbers shift after every edit. Search by function name, not by number.

## Key behaviours to remember
- The 2D plan and the 3D view read the same project object `P`.
- A room is a rectangle (`w` x `d`) unless it has `pts`, an outline in room-local coordinates centred on its bounding box; `w` and `d` are always that bounding box. `roomPts`, `roomWalls`, `roomArea` and `roomCenter` hide the difference. Walls of polygon rooms are boxes along each edge (corners exact at 90 degrees).
- `selId` is the primary selection and `selSet` holds all selected ids (`selItems()` returns the objects). `select(id)` replaces, `select(id,true)` toggles, `setSel(ids)` sets many. `del()` and `dup()` act on all; `del(id)` on one. With several selected the gizmo is attached to `pivot`.
- A room on the floor above a staircase gets an opening (`stairHoles`). Stairs call `rebuildStruct` of the next floor through `refresh`.
- Doors have optional `flip` (hinge side), `inv` (swing side) and `open` (0 to 1).
- Walkthrough: `colliders(floorId)` builds wall boxes from `roomWalls` and `opsFor`; `walkLevel` follows stairs; `walk.noclip` (key C).
- Test hook: tests inject a `window.__T` object into a served copy of the page (see the tests folder); the project file itself has none.
- Storey height is the constant `FH = 3` m.
- Breakpoints: 1100 px (toolbar labels hide), 900 px (side panels become slide-ins, Split stacks vertically).
- On 900 px and below, the Library and Properties buttons (`#bL`, `#bR`) are fixed corner buttons; `#bR` turns teal when an object is selected; both are hidden in walk mode (`body.walking`).
- Doors and windows added without a position snap to the nearest wall within 1.5 m; after a Move-gizmo drag they snap within 0.5 m.
- Extension buttons try right, left, front, back of the room and use the first free side.

## Documents
- Audit report (sections A to H, roadmap): https://claude.ai/artifact/Js6BpfF3xmzJaV8WcscQok
- `DONE.md`: what has been completed and how it was verified.
- `PAST_ERRORS.md`: bugs found, with status.
- `RULES.md`: how to work on this project.

## Current status
Audit finished 2026-12-13. Five fixes applied and tested 2026-12-14. Four features (multi-select with copy and paste, split-toolbar wrap, stairwell + door swing + walk collision, polygon rooms) applied and tested 2026-12-19 (see DONE.md). Database and deployment are intentionally left for later. The remaining roadmap items are in the audit report, section G.

## How testing was done
Headless Chromium (Playwright) with a local copy of three.js 0.160.0 answering the CDN requests. Viewports: 1920x1080, 1440x900, 1280x720, 1100x800, 1024x768, 901x700, 768x1024, 390x844, 360x640. Touch emulation for 768 and below. Software WebGL, so frame rates were never measured.

## Update 2026-12-21
three.js is vendored (`vendor/three`, importmap uses `./vendor/...`), so the app must be served over http (not file://). Test harness `tests/lib.js` serves `/vendor/*` from disk. Accessibility helpers: `announce()`, `labelFor()`, modal focus trap. Keys `[` `]` step objects.

Redesign note: h4 headings in `#props`/`#scene` are auto-wrapped into `.csec` by `sectionize()` after each render. Status bar spans: st4 (tool/units/snap), st1 (coords/hint), st2 (selection), st3 (save).
Thumbnails: `thumb(type)` builds DEF[type] via construct() on a second WebGLRenderer; `fillThumbs()` fills open categories. Empty state: `updateEmpty()` (called from st()/setMode). Tooltips: `wireUI()` swaps title -> data-tip.
Labels: `roomSpot()/placeLabels()/relabelAll()/FLAT/TAKEN/LBQ`. Add feedback: `pulse()/popIn()/addNote()/freeSpot()`. Camera: `camTo()/setView()/fit3D()`. Hints: `updateHint()`.
Themes: `THEMES/ACCS/applyTheme()/themeDialog()/planTheme()`; new UI colours must use CSS tokens (`--p1..p3,--bd,--tx,--mu,--ac,--onac`), never raw colours.
