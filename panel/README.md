# DY clone side panel (internal use only)

Every clone page loads `panel/panel.js` with one script tag. The tab on the right edge ("DY") opens the panel. Settings are remembered across pages.

## What it does
- **Version dropdown**: pick which version of the page you see. The "Clone" version is the page exactly as captured; any other version applies the settings below. Versions are listed in `content.js` (`versions`). "Split screen" shows two versions side by side (a dropdown per side) with synced scrolling.
- **Page view**: Design (as is) or Wireframe (greyscale boxes, placeholder images). Tick "Schematic overlay" to add labelled blocks to the wireframe. The view applies to every version, including both split panes.
- **Elevated storytelling**: injects editorial modules defined in `content.js`.
- **New photography**: swaps images using `image-map.js`.

## Add storytelling content
Open `content.js`. Each module has a type (`craft` or `quote`), a slot (`after-hero` or `before-footer`), the pages it appears on (`["*"]` for all, or folder names like `"01-homepage"`), and its copy. Placeholder tags show until you set `placeholder: false`. Save and reload the page.

## Add your own images
1. Put files in `panel/new-images/`.
2. Open the page, open the panel, click "List this page's images" and copy the file name of the image you want to replace.
3. Add a line to `image-map.js`: `"original-file-name.jpg": "new-images/your-file.jpg",`
4. Reload, switch on "New photography". The panel shows how many images were swapped. New images are cropped to fit the original frame.

## Notes
- Works by double-clicking; no server needed. The settings files are `.js` (not `.json`) because browsers block reading JSON from local files.
- Add more settings in the `SETTINGS` list in `panel.js`.
- Backups of every page before the panel tag was added are in `_backup/`.

## Components (below the divider)
The sidebar lists the page's main blocks (hero, grids, carousels, editorial sections) as boxes. Drag a box, or use its up/down buttons (or Alt + arrow keys when a box is focused), to reorder the real page immediately. The eye icon hides a block. "Reset" restores the original order. In split screen each pane has its own list. The saved clone files are never changed; the order is remembered per page and version in the browser and reapplied on reload. The header, mega menu, footer, email signup and fixed or sticky elements are not listed and stay in place.
