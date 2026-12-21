# PAST ERRORS

Bugs and mistakes found so far, with status. Add new entries at the top of each section.
IDs match the audit report (https://claude.ai/artifact/Js6BpfF3xmzJaV8WcscQok): D = UI/UX, F = code.

## Fixed on 2026-12-19
| ID | Error | Cause | Fix |
| --- | --- | --- | --- |
| D2 | Split view at 1100 px and below: tool buttons clipped and unreachable (2D tools after Wall; 3D Axes and Walk) | The button groups in each pane did not wrap | `.grp` now wraps and is limited to the pane width. Checked at 1100, 1024 and 901 px |

## Fixed on 2026-12-14
| ID | Error | Cause | Fix |
| --- | --- | --- | --- |
| D1 | On phones and tablets the Properties button was off-screen, so delete, rotate and colour were out of reach | The button was the last item in a top bar 847 px wide with a hidden scrollbar; at 390 and 768 px it sat at x=800. Selecting an object never opened the panel | Fixed corner buttons, teal highlight on selection, tap canvas to close |
| D5 | New doors and windows floated 1.5 m from the nearest wall and cut no opening | `addItem` placed them at the view centre; snapping existed only in the 2D tool and a manual Snap to wall button | Snap in `addItem` and after a Move-gizmo drag |
| D6 | Extend living room placed a room fully inside the kitchen (10 m2 overlap) | The code used one room edge and never checked for overlap | Try four sides, use the first free one |
| D4 | Photo to 3D implied automatic 3D, but nothing is generated without the user's own server | Wording only | Renamed to Photos or Reference photos, wording says a service is needed |
| F4 | Sun intensity 0 and direction 0 reset to 1.1 and 45 after reload | `+e.sun||1.1` and `+e.az||45` treat 0 as missing | Test for a finite number instead |

## Still open (from the audit)
| ID | Severity | Error | Notes |
| --- | --- | --- | --- |
| F3 | HIGH | three.js loads from a CDN at every start; no offline copy, no integrity hash | Vendor or bundle it |
| D7 | HIGH | Category headers, object rows and photo thumbnails are not keyboard operable; dialogs have no role or focus trap; toasts not announced | Use real buttons and ARIA |
| D8 | MEDIUM | `maximum-scale=1,user-scalable=no` blocks pinch zoom | Remove it |
| D9 | MEDIUM | Load sample house adds to the open project without asking | Template picker, confirm |
| D10 | MEDIUM | Property sliders update only on release | Use the `input` event |
| D11 | MEDIUM | Dragging inside a room in 2D moves the room | Drag threshold |
| D3 | MEDIUM | Floating view bars cover up to 22% of the 3D pane | Compact bar |
| F5 | MEDIUM | Undo does not store renovation state; undoing Mark as original may leave baseline mode on [C, not run in the browser] | Add `P.renov` to the snapshot |
| F7 | MEDIUM | Every autosave rewrites the whole project including images and models | Store assets separately |
| F8 | MEDIUM | Two tabs on one project overwrite each other | BroadcastChannel or lock |
| F9 | MEDIUM | Reconstruction API key stored unencrypted in localStorage | Keep in memory or document |
| F11 | MEDIUM | 430 draw calls per frame for the 26-object sample; fixed shadow area | Merge geometry |
| F12 | MEDIUM | Errors after start-up are silent; failed IndexedDB open cached forever | Keep handler, show toasts |
| D12 to D19, F13 to F16 | LOW | Narrow position inputs, empty names, mixed Tagalog and English strings, 2D label overlap, terminology, contrast and touch targets, edge cases | See audit report sections D and F |
| N1 | LOW | Three product names (ArchiSpace-3D, Plan3D Studio, Plan3D) | Choose one |
| N3 | LOW | New features, known limits: polygon corners that are not 90 degrees can show a small gap or overlap in 3D; the group gizmo has Move and Rotate only; the copy clipboard is lost on reload; furniture does not block the walkthrough; an open door leaf does not block you; a staircase cuts a polygon room only if its whole footprint is inside; Shift + drag selection box needs a keyboard (on touch use Multi and tap); stairwell openings only reach the floor directly above | Decide if any needs work |
| N2 | LOW | Not tested: doors dropped by the gizmo-drag snap in the browser; rotated rooms with the extension buttons | Test when touched |

## Errors fixed in earlier versions (from comments already in the code)
| Marker | Error |
| --- | --- |
| FIX #1 | Ids from imported files could end up in HTML attributes; now only letters, digits, `_` and `-` are kept |
| FIX #2 | Textures are big base64 strings; history now stores a short `@key` and the data lives in lookup maps |
| FIX #3 | Walls are rebuilt so openings follow the visible doors and windows |
| FIX #5 | localStorage can throw (private mode, blocked storage), so it is never touched directly |
| FIX #6 | Items that could not be loaded were silently lost; the user is now told |
| FIX #7 | An async save during page unload is not guaranteed, so the app also saves when the tab goes to the background |

(No FIX #4 comment exists in the file.)

## Mistakes made during this work (so they are not repeated)
- A test tapped the middle of the screen to close the panel, but at 390 px the panel covers the middle. The tap must land outside the panel. This was a test error, not an app bug.
- A test looked for the delete button with the wrong attribute (`data-pa`, used by the right-click menu). The Properties panel uses `data-act="del"`.
- Test results were only trusted after rerunning with the corrected selectors.

- (2026-12-19) A first mobile test tapped a spot where a wall stood in front of the furniture, so the wrong object was picked. Use the Top view to tap furniture. Test error, not an app bug.
- (2026-12-19) A first poly-tool test clicked points outside the visible canvas and a bow-tie test ran on top of the sample house, so counts were wrong. Draw test shapes inside the visible plan on an empty floor.
- (2026-12-19) First version of walk collision rounded the floor level (a half-way stair step-off jumped you up a floor). Now above 80 percent of a storey counts as the upper floor. Fixed.
- (2026-12-19) First version of paste counted every paste together, so the first paste on another floor was shifted. Now counted per floor. Fixed.

## 2026-12-21
- Test setup: clipboard API needs a secure context (use https origin in harness). Walk floor level used Math.round (jumped floors) -> Math.floor(base/FH+.2). Paste offset must be counted per floor.
