# DY Experience Builder

Internal tool. Local HTML clones of 15 davidyurman.com pages, with a private side panel to compare the current site against improved versions.

## Open it
Double-click `index.html` (no server needed). It lists the 15 pages; each opens its clone with the side panel.

## Folders
- `NN-page-name/index.html` the clone of each page (only change: one script tag for the panel). Built versions (`v1.html` ...) live next to it.
- `assets/` images, CSS, fonts and scripts captured from the live site.
- `panel/` the side panel: `panel.js`, `panel.css`, `views.css`, versions (`versions.js`), library of components (`library.js`, `library/`), content and image maps.
- `_backup/` untouched copies of each page before the panel tag was added. `index-old.html` is the previous index.
- `_tools/` helper scripts (new versions, library build). `_qa/` capture checks.

## Working rules
- `panel/SYNC.md` describes how Figma boards become versions ("sync") and how the component library is built.
- This repository is the source of truth. After every change to the clone files: commit and push to `main` with a clear message, and bump the cache tag (`VER` in `panel/panel.js` and the `?v=` on each page's script tag and `index.html`).

## Contributing
See [CONTRIBUTING.md](CONTRIBUTING.md): Design in Figma, Place with Claude Code ("sync"), Commit through a pull request.
