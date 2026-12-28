# "Sync" routine: Figma V-frames to clone versions

Trigger: Andre says "sync" (or "sync the boards").

## What to look at
Figma file `DY Playground` (key `mjezf5cGQ99LfL6QAjn9pp`), page "Experience Redesign (UX/UI)" (node `452:7560`). It has 15 sections, one per clone page.
Query one section at a time with `get_metadata` (the whole page is about 3 MB). Never change the Figma file.

A frame is **new work to build** when its name is NOT:
- ending in "(Clone)" or "(Wireframe)", and
- marked "(WIP)".
New frames are named `<Page> (V1)`, `<Page> (V2)`, and so on.

## For each new frame
1. `create_session` (once), then `get_design_context` (load the figma-design-to-code skill first; pass `skillNames: "resource:figma-design-to-code"` if loaded as a resource) and `get_screenshot` for the frame. Check neighbouring frames and states.
2. Scaffold: from the `dy-clone` folder run
   `python3 _tools/new-version.py <page-folder> <vN> "<label>" <figma-node-id>`
   This copies the clone to `<page-folder>/<vN>.html` (the panel script tag comes with it), records the version in `_tools/versions.json` and regenerates `panel/versions.js`. The clone `index.html` is never changed.
3. Edit `<page-folder>/<vN>.html` so the page matches the Figma frame: reuse the clone's markup, CSS and assets where they match, change only what differs. Download any new Figma assets into `assets/figma/` (temporary Figma URLs expire in 7 days). Keep it self-contained: no external dependencies except what the clone already has.
4. Check it in a headless browser against the Figma screenshot. Note what does not match.
5. Label in the dropdown: the text inside the brackets of the Figma frame name, exactly as written (frame "PDP - Cable Flex X Station (v2 - Big Img)" gives "v2 - Big Img"). The Clone keeps its date label. Pages with no built version keep the placeholder.

## Finish
- The panel dropdown and split screen pick the new version up automatically from `panel/versions.js`. The index Versions column counts the Clone plus built versions.
- Copy to Andre's Mac, then verify:
  - Write files to `/mnt/project-files/<something>/`, wait about 12 seconds (the shared folder can serve a stale copy), then `device_commit_files`, then check md5 on the Mac matches. An earlier update silently did not arrive for this reason.
  - Bump the cache tag: the `VER` constant in `panel/panel.js` and the `?v=` on the script tag in all 15 pages and in `index.html` (for example `sed -i -E 's|panel.js\?v=[0-9a-z]+|panel.js?v=NEW|'`), so a normal reload picks the change up.
- Report: what was built per page, what differs from the design, anything unclear. Tell Andre to hard refresh (Cmd+Shift+R).

## Other notes
- The live davidyurman.com cannot be embedded (frame-ancestors 'self'); "Live site" in the dropdown opens it in a new tab or window.
- Component controller, Design | Wireframe and split screen apply to built versions too, because every version page loads the panel.
- Backups of the clone pages before the panel was added are in `_backup/`.

## Synced so far
- 24 Dec 2026: 08-cable-flex-pdp v2.html, label "v2 - Big Img" (Figma 632:29865). Dropdown labels use the text inside the brackets of the Figma frame name, exactly as written.

## Component library ("Add component")
- panel/library.js (list + metadata) and panel/library/<id>.js (one real block each) + library/css-<page>.js (that page's stylesheet links) are built from the 15 clone pages in _backup/. 67 components in groups Global, Content, Listing, Product detail, Footer and utility.
- Rebuild (only if the clones change): stage the _backup pages + their CSS, run _tools/library/extract.js (Playwright) then build.py. Both scripts are kept in _tools/library/ as reference (paths point at /tmp/lib).
- Runtime lives in panel.js (libGet, libShell, compAttach...). Added components are stored per page+version in localStorage (dyOrder:<slug>:<version> -> "added").

## Repository
https://github.com/AndreFigueiredo-RGA/DY_Experience_Builder is the source of truth. After every change to files in this folder: git add, commit with a clear message, push to main. Never leave changes only on disk.
- 24 Dec 2026 (re-sync): v2 now matches the updated frame: hero tile centred on the product; three Story modules (sketch, text, film) replace "Choose your width"; order below is Story modules, The Cable Collection, You May Also Like, Trending Now, services. Figma images saved in assets/figma/.
- 28 Dec 2026 (re-sync, Figma 649:33194): v2 = single-column gallery (7 tiles 840 wide, tall film), new PDP Selector (Metal swatches, sizes with ranges, find-my-size), larger price, sketch story module removed (assets/figma/v2-story-sketch.png now unused).
