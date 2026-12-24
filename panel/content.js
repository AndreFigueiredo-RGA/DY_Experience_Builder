/* Elevated storytelling content. Edit freely. All copy below is PLACEHOLDER.
   Reload the page after saving. (A .js file is used instead of .json so it works when you double-click pages.)
   Fields: id, type ("craft" or "quote"), slot ("after-hero" | "before-footer" | a data-dy-slot name),
           pages (["*"] for all pages, or folder names such as ["01-homepage","08-cable-flex-pdp"]),
           optional: selector + position to place a module anywhere ("beforebegin", "afterend"...),
           image (path relative to panel/, e.g. "new-images/craft.jpg"), flip (true puts image on the left),
           enabled (false hides it), placeholder (false removes the PLACEHOLDER tag),
           html (raw HTML instead of the fields). */
window.DY_PANEL_CONTENT = {
  /* Versions shown in the panel's dropdowns. "original: true" = the untouched clone (no storytelling or new photography).
     Any other version shows your storytelling and photography settings. */
  versions: [
    { id: 'clone', label: 'Clone 22 Dec 2026 11:32 am', original: true },
    { id: 'v1', label: 'V1 Version Name' }
  ],
  /* Empty on purpose: V1 is an unmodified copy of the clone until the designs from Figma are built.
     To try the storytelling mechanism, copy the examples below into this list.
     Examples (placeholder copy):
       { id: 'craft-story', type: 'craft', slot: 'after-hero', pages: ['01-homepage'],
         eyebrow: 'The Craft', title: 'Your headline', body: 'Your copy.', cta: 'Discover the story', image: '' },
       { id: 'founders-quote', type: 'quote', slot: 'before-footer', pages: ['*'],
         text: 'Your quote.', author: 'Attribution' }
  */
  modules: []
};
