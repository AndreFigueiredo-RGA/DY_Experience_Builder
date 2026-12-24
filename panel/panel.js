/* DY clone side panel. Internal use only. One tag per page: <script src="../panel/panel.js"></script>
   Loads panel/content.js (storytelling) and panel/image-map.js (new photography) itself. */
(function () {
  'use strict';
  if (window.__dyPanel) return; window.__dyPanel = true;

  var BASE = (function () {
    var s = document.currentScript; if (s && s.src) return s.src.replace(/[^\/]*$/, '');
    var all = document.getElementsByTagName('script');
    for (var i = all.length - 1; i >= 0; i--) if (/panel\.js/.test(all[i].src)) return all[i].src.replace(/[^\/]*$/, '');
    return '../panel/';
  })();
  var SHOW_EXTRA_OPTIONS = false; /* set true to bring back Schematic / storytelling / photography toggles in the sidebar */
  var KEY = 'dyPanel.v2', VER = '20261224b';
  var DEFAULTS = { open: true, view: 'design', story: false, photos: false, version: 'clone', vl: 'clone', vr: 'v1', split: false };
  var TITLES = { '01-homepage': 'Homepage', '02-womens-gift-guide': 'Gift Guide', '03-womens-lp': 'Women', '04-mens-lp': 'Men', '05-bracelets-plp': 'Bracelets', '06-gold-plp': 'Yellow Gold', '07-engagement-rings-lp': 'Engagement Rings', '08-cable-flex-pdp': 'Cable Flex X Station', '09-sculpted-cable-pdp-gold': 'Sculpted Cable, Gold', '10-sculpted-cable-pdp-silver': 'Sculpted Cable, Silver', '11-cable-flex-pdp-colours': 'Cable Flex, Colours', '12-high-jewelry-necklace-pdp': 'Petals Bib Necklace', '13-high-jewelry-ring-pdp': 'Petals Band Ring', '14-content-diamonds': 'Understanding Diamonds', '15-stories': 'Stories' };
  /* The live site sends "frame-ancestors 'self'", so it cannot be shown inside the panel or the split view.
     "Live site" in the dropdown opens the real page in a new tab (in split screen: a window on that pane's half of the screen). */
  var LIVE = {"01-homepage": "https://www.davidyurman.com/", "02-womens-gift-guide": "https://www.davidyurman.com/gifts/holiday-gift-guide/womens-all.html", "03-womens-lp": "https://www.davidyurman.com/women.html", "04-mens-lp": "https://www.davidyurman.com/mens.html", "05-bracelets-plp": "https://www.davidyurman.com/womens/bracelets.html", "06-gold-plp": "https://www.davidyurman.com/womens/yellow-gold-jewelry.html", "07-engagement-rings-lp": "https://www.davidyurman.com/wedding/engagement-rings.html", "08-cable-flex-pdp": "https://www.davidyurman.com/womens/bracelets/cable-flex-x-station-bracelet-in-sterling-silver-with-14k-yellow-gold-4mm-B18479+S4ZZZ.html?dwvar_B18479+S4ZZZ_color=ZZ&dwvar_B18479+S4ZZZ_metal=S4&dwvar_B18479+S4ZZZ_size=XS&quantity=1", "09-sculpted-cable-pdp-gold": "https://www.davidyurman.com/womens/bracelets/sculpted-cable-chain-bracelet-in-18k-yellow-gold-3.7mm-B18039+88.html?dwvar_B18039%2088_color=ZZ", "10-sculpted-cable-pdp-silver": "https://www.davidyurman.com/womens/bracelets/sculpted-cable-chain-bracelet-in-sterling-silver-3.7mm-B18039+SSZZZ.html?dwvar_B18039+SSZZZ_color=ZZ&dwvar_B18039+SSZZZ_metal=SS&quantity=1", "11-cable-flex-pdp-colours": "https://www.davidyurman.com/womens/bracelets/cable-flex-bracelet-in-sterling-silver-with-14k-yellow-gold-4mm-B18092+S4.html?dwvar_B18092%20S4_color=PE", "12-high-jewelry-necklace-pdp": "https://www.davidyurman.com/womens/necklaces/petals-bib-necklace-in-white-gold-with-rhodiated-black-and-diamonds-CN2927+WB.html?dwvar_CN2927%20WB_color=ZZ", "13-high-jewelry-ring-pdp": "https://www.davidyurman.com/womens/rings/petals-band-ring-in-yellow-gold-with-diamonds-CR3490+88.html?dwvar_CR3490%2088_color=DI", "14-content-diamonds": "https://www.davidyurman.com/world-of-yurman/stories/guides/understanding-dy-diamonds.html", "15-stories": "https://www.davidyurman.com/world-of-yurman/stories.html"};
  var DEFAULT_VERSIONS = [{ id: 'clone', label: 'Clone 22 Dec 2026 11:32 am', original: true }, { id: 'v1', label: 'V1 Version Name' }];
  /* Versions for this page: the Clone, then the versions built from Figma (panel/versions.js, one file per version in the page folder),
     or the placeholder "V1" from content.js while none exist. */
  function versions() {
    var all = (window.DY_PANEL_CONTENT || {}).versions || DEFAULT_VERSIONS;
    var clone = all.filter(function (v) { return v.original; }); if (!clone.length) clone = [DEFAULT_VERSIONS[0]];
    var built = (window.DY_VERSIONS || {})[SLUG];
    return clone.concat(built && built.length ? built : all.filter(function (v) { return !v.original; }));
  }
  var PAGE_ROOT = location.href.replace(/(\/\d\d-[^\/]+\/).*$/, '$1');
  function versionUrl(v) { return PAGE_ROOT + (v.original ? 'index.html' : (v.file || 'index.html')); }
  var CUR_VER = (/\/(v\d+)\.html$/.exec(location.pathname) || [])[1] || 'clone';
  function vById(id) { var l = versions(); for (var i = 0; i < l.length; i++) if (l[i].id === id) return l[i]; return l[0]; }
  function firstImproved() { var l = versions(); for (var i = 0; i < l.length; i++) if (!l[i].original) return l[i].id; return l[0].id; }
  var SLUG = (location.pathname.match(/\/(\d\d-[^\/]+)\//) || [])[1] || '';

  /* ---------- role: normal page, or a pane inside the split-screen view ---------- */
  var hash = location.hash.replace(/^#/, '');
  var role = /(^|&)dy=(before|after)/.exec(hash); role = role && role[2];
  var side = (/(^|&)side=(L|R)/.exec(hash) || [])[2], paneVer = (/(^|&)ver=([\w-]+)/.exec(hash) || [])[2];
  function hashState() { var m = /(^|&)s=([^&]*)/.exec(hash); try { return m ? JSON.parse(decodeURIComponent(m[2])) : null; } catch (e) { return null; } }

  /* ---------- persistence: localStorage, with window.name as a fallback ---------- */
  function load() {
    var s = {}, raw = null;
    try { raw = localStorage.getItem(KEY); } catch (e) {}
    if (!raw) { var m = /dyPanel=([^;]*)/.exec(window.name || ''); raw = m && decodeURIComponent(m[1]); }
    try { s = JSON.parse(raw) || {}; } catch (e) {}
    return Object.assign({}, DEFAULTS, s);
  }
  function save() {
    var raw = JSON.stringify(state);
    try { localStorage.setItem(KEY, raw); } catch (e) {}
    try { window.name = 'dyPanel=' + encodeURIComponent(raw); } catch (e) {}
  }
  var state = role ? Object.assign({}, DEFAULTS, hashState() || {}) : load();
  if (!role) state.version = CUR_VER;

  function loadScript(file, cb) {
    var s = document.createElement('script'); s.src = BASE + file + '?v=' + VER; s.onload = s.onerror = cb; document.head.appendChild(s);
  }
  function loadCss(href) { var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = BASE + href + '?v=' + VER; return l; }

  /* ---------- helpers ---------- */
  function visible(el) { var r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0; }
  function mainEl() { return document.getElementById('maincontent') || document.body; }
  function heroEl() {
    var main = mainEl(), imgs = main.querySelectorAll('img'), vw = window.innerWidth, pick = null;
    for (var i = 0; i < imgs.length; i++) {
      var r = imgs[i].getBoundingClientRect();
      if (r.width >= vw * 0.6 && r.height >= 300) { pick = imgs[i]; break; }
    }
    if (!pick) for (var j = 0; j < imgs.length; j++) {
      var q = imgs[j].getBoundingClientRect();
      if (q.width >= 300 && q.height >= 300 && !imgs[j].closest('header,footer,nav')) { pick = imgs[j]; break; }
    }
    if (!pick) return null;
    var el = pick;
    while (el.parentElement && el.parentElement !== main) {
      var sib = el.nextElementSibling, ps = getComputedStyle(el.parentElement);
      var flexy = /flex|grid/.test(ps.display) && !/column/.test(ps.flexDirection || '');
      if (sib && visible(sib) && sib.getBoundingClientRect().height > 40 && !flexy) break;
      el = el.parentElement;
    }
    return el;
  }
  function footerAnchor() { return document.querySelector('.home-email-signup') || document.getElementById('footercontent') || document.querySelector('footer'); }

  /* ---------- 1. views ---------- */
  var labelled = [];
  function blocks(root, depth) {
    var kids = [].filter.call(root.children, function (c) {
      return visible(c) && c.getBoundingClientRect().height > 40 && !c.matches('footer,.email-footer,.home-email-signup') && !c.querySelector('footer');
    });
    if (kids.length === 1 && depth < 8) return blocks(kids[0], depth + 1);
    return kids;
  }
  function label(el, text) { if (!el) return; el.setAttribute('data-dy-label', text); labelled.push(el); }
  function clearLabels() { labelled.forEach(function (e) { e.removeAttribute('data-dy-label'); }); labelled = []; }
  function addLabels() {
    clearLabels();
    label(document.querySelector('.header-banner'), 'Utility bar');
    label(document.querySelector('header'), 'Header / navigation');
    var bl = blocks(mainEl(), 0);
    bl.forEach(function (b, i) { label(b, (i === 0 ? 'Lead block' : 'Section ' + (i + 1))); });
    label(document.querySelector('.home-email-signup'), 'Email signup');
    label(document.getElementById('footercontent') || document.querySelector('footer'), 'Footer');
  }
  function tagIcons() {
    [].forEach.call(document.querySelectorAll('img'), function (i) {
      var r = i.getBoundingClientRect(), src = (i.getAttribute('src') || '').split('?')[0];
      var small = Math.max(r.width, r.height) > 0 ? Math.max(r.width, r.height) <= 64 : Math.max(+i.getAttribute('width') || 999, +i.getAttribute('height') || 999) <= 64;
      if (/\.svg$/i.test(src) || /^data:image\/svg/.test(src) || small) i.setAttribute('data-dy-icon', ''); else i.removeAttribute('data-dy-icon');
    });
    [].forEach.call(document.querySelectorAll('body *'), function (e) {
      if (e.hasAttribute('data-dy-icon') || e.tagName === 'SCRIPT' || e.tagName === 'STYLE') return;
      if (getComputedStyle(e).backgroundImage === 'none') return;
      var r = e.getBoundingClientRect(); if (r.width > 0 && Math.max(r.width, r.height) <= 64) e.setAttribute('data-dy-icon', '');
    });
  }
  function applyView(v) {
    if (v !== 'design' && !document.documentElement.classList.contains('dy-wf')) tagIcons();
    var c = document.documentElement.classList;
    c.toggle('dy-wf', v === 'wireframe' || v === 'schematic');
    c.toggle('dy-sc', v === 'schematic');
    if (v === 'schematic') addLabels(); else clearLabels();
    storyHosts.forEach(function (h) { h.wrap.classList.toggle('dy-wf', v !== 'design'); });
  }

  /* ---------- 2. elevated storytelling ---------- */
  var storyHosts = [];
  function moduleHtml(m) {
    function e(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
    if (m.html) return m.html;
    var img = m.image ? '<div class="m-img"><img src="' + e(m.image.indexOf('http') === 0 ? m.image : BASE + m.image) + '" alt=""></div>' : '<div class="m-img ph"><span>Image placeholder</span></div>';
    if (m.type === 'quote') return '<blockquote><p>' + e(m.text) + '</p><cite>' + e(m.author) + '</cite></blockquote>';
    return '<div class="m-copy"><p class="eyebrow">' + e(m.eyebrow) + '</p><h2>' + e(m.title) + '</h2><p>' + e(m.body) + '</p>' + (m.cta ? '<a class="cta">' + e(m.cta) + '</a>' : '') + '</div>' + img;
  }
  function insertAt(host, m) {
    var target = null, pos = m.position || 'afterend';
    if (m.selector) target = document.querySelector(m.selector);
    else if (m.slot) {
      var named = document.querySelector('[data-dy-slot="' + m.slot + '"]');
      if (named) { named.appendChild(host); return true; }
      if (m.slot === 'after-hero') { target = heroEl(); pos = 'afterend'; }
      else if (m.slot === 'before-footer') { target = footerAnchor(); pos = 'beforebegin'; }
    }
    if (!target) return false;
    target.insertAdjacentElement(pos, host); return true;
  }
  var storyStats = { n: 0 };
  function showStory() {
    hideStory();
    var mods = ((window.DY_PANEL_CONTENT || {}).modules || []).filter(function (m) {
      if (m.enabled === false) return false;
      var p = m.pages || ['*']; return p.indexOf('*') > -1 || p.indexOf(SLUG) > -1;
    });
    mods.forEach(function (m) {
      var host = document.createElement('div'); host.setAttribute('data-dy-story', m.id || ''); host.style.cssText = 'display:block;clear:both;width:100%';
      var root = host.attachShadow({ mode: 'open' }); root.appendChild(loadCss('story.css'));
      var wrap = document.createElement('section'); wrap.className = 'dy-story ' + (m.type === 'quote' ? 'quote' : 'craft') + (m.type === 'craft' && m.flip ? ' flip' : '');
      if (document.documentElement.classList.contains('dy-wf')) wrap.classList.add('dy-wf');
      wrap.innerHTML = (m.placeholder !== false ? '<span class="ph-tag">Placeholder copy</span>' : '') + moduleHtml(m);
      root.appendChild(wrap);
      if (insertAt(host, m)) storyHosts.push({ host: host, wrap: wrap });
    });
    storyStats.n = storyHosts.length;
  }
  function hideStory() { storyHosts.forEach(function (h) { h.host.remove(); }); storyHosts = []; storyStats.n = 0; }

  /* ---------- 3. new photography ---------- */
  var swapped = [];
  function norm(u) { try { u = decodeURIComponent(u); } catch (e) {} return u.split('#')[0].split('?')[0]; }
  function findNew(u) {
    var map = window.DY_IMAGE_MAP || {}, n = norm(u || '');
    if (!n) return null;
    for (var k in map) { if (k.charAt(0) === '_') continue; if (n === k || n.slice(-k.length) === k) return map[k]; }
    return null;
  }
  function resolveNew(f) { return /^(https?:|data:|file:|\/)/.test(f) ? f : BASE + f; }
  function swapPhotos() {
    restorePhotos();
    if (!Object.keys(window.DY_IMAGE_MAP || {}).length) return;
    [].forEach.call(document.querySelectorAll('img'), function (img) {
      if (img.closest('[data-dy-story]')) return;
      var cands = [img.getAttribute('src'), img.currentSrc].concat((img.getAttribute('srcset') || '').split(',').map(function (s) { return s.trim().split(/\s+/)[0]; }));
      var hit = null; for (var i = 0; i < cands.length && !hit; i++) hit = findNew(cands[i]);
      if (!hit) return;
      var rec = { el: img, src: img.getAttribute('src'), srcset: img.getAttribute('srcset'), sizes: img.getAttribute('sizes'), fit: img.style.objectFit, pic: [] };
      var pic = img.parentElement && img.parentElement.tagName === 'PICTURE' ? img.parentElement : null;
      if (pic) [].forEach.call(pic.querySelectorAll('source'), function (s) { rec.pic.push({ el: s, srcset: s.getAttribute('srcset') }); s.removeAttribute('srcset'); });
      img.removeAttribute('srcset'); img.removeAttribute('sizes'); img.setAttribute('src', resolveNew(hit)); img.style.objectFit = 'cover';
      swapped.push(rec);
    });
  }
  function restorePhotos() {
    swapped.forEach(function (r) {
      var i = r.el; r.src == null ? i.removeAttribute('src') : i.setAttribute('src', r.src);
      if (r.srcset != null) i.setAttribute('srcset', r.srcset); if (r.sizes != null) i.setAttribute('sizes', r.sizes);
      i.style.objectFit = r.fit; r.pic.forEach(function (p) { if (p.srcset != null) p.el.setAttribute('srcset', p.srcset); });
    });
    swapped = [];
  }
  function imageList() {
    var seen = {}, out = [];
    [].forEach.call(document.querySelectorAll('img'), function (img) {
      var u = norm(img.getAttribute('src') || ''); if (!u || /\.svg$/.test(u) || /^data:/.test(u) || seen[u]) return; seen[u] = 1;
      out.push(u.replace(/^.*?\/assets\//, ''));
    });
    return out;
  }

  /* ---------- component controller: reorder / hide the page's main blocks at runtime (the saved files are never touched) ---------- */
  var comp = { els: [], markers: [], meta: [], order: [], hidden: {}, scanned: false, ver: null, ready: false };
  function verId() { return role ? paneVer : state.version; }
  function ckey(v) { return 'dyOrder:' + SLUG + ':' + v; }
  function compLabel(el, i) {
    var h = el.querySelector('h1,h2,h3,h4');
    var t = h && h.textContent.replace(/\s+/g, ' ').trim();
    if (t && t.length > 1) return t.length > 30 ? t.slice(0, 29) + '\u2026' : t;
    var a = el.getAttribute('aria-label'); if (a) return a.slice(0, 30);
    var im = el.querySelector('img[alt]'); if (im && im.alt.trim().length > 2) return im.alt.trim().slice(0, 30);
    return null;
  }
  function compType(el, i) {
    var imgs = el.querySelectorAll('img').length;
    if (el.querySelector('.swiper-wrapper,.slick-track,.slick-slider,.swiper-container,.swiper')) return 'Carousel';
    if (i === 0 && imgs) return 'Hero';
    if (imgs >= 6) return 'Grid';
    if (imgs) return 'Media';
    return 'Text';
  }
  function compScan() {
    if (comp.scanned) return;
    comp.scanned = true;
    var els = blocks(mainEl(), 0).filter(function (el) { var p = getComputedStyle(el).position; return p !== 'fixed' && p !== 'sticky'; });
    if (els.length < 2) return;
    els.forEach(function (el, i) {
      var m = document.createComment('dy-slot-' + i); el.parentNode.insertBefore(m, el); comp.markers.push(m);
      comp.meta.push({ label: compLabel(el, i) || ('Section ' + (i + 1)), type: compType(el, i), h: Math.round(el.getBoundingClientRect().height), d: el.style.getPropertyValue('display'), dp: el.style.getPropertyPriority('display') });
    });
    comp.els = els; comp.n0 = els.length; comp.order = els.map(function (_, i) { return i; });
  }
  function compPlace() {
    comp.order.forEach(function (idx, k) { var m = comp.markers[k]; m.parentNode.insertBefore(comp.els[idx], m.nextSibling); });
    comp.els.forEach(function (el, i) {
      if (comp.hidden[i]) el.style.setProperty('display', 'none', 'important');
      else { el.style.removeProperty('display'); if (comp.meta[i].d) el.style.setProperty('display', comp.meta[i].d, comp.meta[i].dp); }
    });
  }
  function ident(n) { var a = []; for (var i = 0; i < n; i++) a.push(i); return a; }
  /* ---------- component library: the real blocks of the 15 clones (panel/library.js + panel/library/<id>.js) ---------- */
  var lib = { html: {}, wait: {}, req: {}, css: {}, cwait: {}, creq: {} };
  window.DY_LIB_ITEM = function (id, html) { lib.html[id] = html; var w = lib.wait[id] || []; delete lib.wait[id]; w.forEach(function (f) { f(); }); };
  window.DY_LIB_CSS = function (pg, d) { lib.css[pg] = d; var w = lib.cwait[pg] || []; delete lib.cwait[pg]; w.forEach(function (f) { f(); }); };
  function libItems() { return (window.DY_LIB || {}).items || []; }
  function libItem(id) { var l = libItems(); for (var i = 0; i < l.length; i++) if (l[i].id === id) return l[i]; return null; }
  function libGet(id, cb) {
    if (lib.html[id] != null) return cb();
    (lib.wait[id] = lib.wait[id] || []).push(cb);
    if (!lib.req[id]) { lib.req[id] = 1; loadScript('library/' + id + '.js', function () { if (lib.html[id] == null) window.DY_LIB_ITEM(id, ''); }); }
  }
  function libCssGet(pg, cb) {
    if (lib.css[pg] != null) return cb();
    (lib.cwait[pg] = lib.cwait[pg] || []).push(cb);
    if (!lib.creq[pg]) { lib.creq[pg] = 1; loadScript('library/css-' + pg + '.js', function () { if (lib.css[pg] == null) window.DY_LIB_CSS(pg, { links: [], styles: [] }); }); }
  }
  function pageHref(h) { try { return new URL(h, PAGE_ROOT + 'index.html').href; } catch (e) { return h; } }
  /* the source page's stylesheets that the current page does not have yet */
  function libCssEnsure(pg, cb) {
    libCssGet(pg, function () {
      var d = lib.css[pg] || {}, have = {}, hs = {};
      [].forEach.call(document.querySelectorAll('link[rel~=stylesheet]'), function (l) { have[l.href.split('?')[0]] = 1; });
      (d.links || []).forEach(function (h) { var u = pageHref(h); if (!have[u.split('?')[0]]) { have[u.split('?')[0]] = 1; var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = u; l.setAttribute('data-dy-lib', ''); document.head.appendChild(l); } });
      [].forEach.call(document.querySelectorAll('style'), function (x) { hs[x.textContent.trim()] = 1; });
      (d.styles || []).forEach(function (t) { var k = t.trim(); if (k && !hs[k]) { hs[k] = 1; var x = document.createElement('style'); x.setAttribute('data-dy-lib', ''); x.textContent = t; document.head.appendChild(x); } });
      cb();
    });
  }
  /* wrapper that repeats the classes of the block's original ancestors, so the page CSS (".parent .block") still matches */
  function libShell(item, forPreview) {
    var ch = item.chain || [], k = -1, i, have = {};
    for (i = 0; i < ch.length; i++) if (ch[i].m || ch[i].b) k = i;
    if (!forPreview) [document.body, mainEl()].forEach(function (e) { [].forEach.call(e.classList, function (c) { have[c] = 1; }); });
    var cls = [];
    for (i = 0; i <= k; i++) if (ch[i].m || ch[i].b) (ch[i].c || '').split(/\s+/).forEach(function (c) { if (c && c !== 'null' && !have[c] && cls.indexOf(c) < 0) cls.push(c); });
    var outer = document.createElement('div'); outer.setAttribute('data-dy-added', item.id); outer.className = cls.join(' ');
    var cur = outer;
    for (i = k + 1; i < ch.length; i++) { var e = document.createElement('div'); e.className = ch[i].c || ''; cur.appendChild(e); cur = e; }
    return { outer: outer, inner: cur };
  }
  function libFill(shell, item, limit) {
    var h = lib.html[item.id] || '';
    if (limit && h.length > limit) h = h.slice(0, h.lastIndexOf('<', limit));
    var t = document.createElement('template'); t.innerHTML = h;
    if (!limit) [].forEach.call(t.content.querySelectorAll('[id]'), function (n) { if (document.getElementById(n.id)) n.removeAttribute('id'); });
    shell.inner.appendChild(t.content);
    var f = shell.inner.firstElementChild;
    if (!limit && f && (item.pos === 'sticky' || item.pos === 'fixed')) f.style.setProperty('position', 'relative', 'important');
  }
  function compChanged() { if (role) compNotify(); else if (ui) ui.refresh(); }
  function compAttach(item, at) {
    var shell = libShell(item), id = comp.els.length;
    var last = comp.els[comp.order[comp.order.length - 1]];
    var m = document.createComment('dy-slot-' + id); last.parentNode.insertBefore(m, last.nextSibling);
    shell.outer.classList.add('dy-loading');
    comp.els.push(shell.outer); comp.meta.push({ label: item.label, type: item.type, h: item.h, d: '', dp: '', added: true, lib: item.id });
    comp.markers.push(m); comp.order.splice(at, 0, id);
    compPlace();
    libGet(item.id, function () {
      libCssEnsure(item.page, function () {
        var idx = comp.els.indexOf(shell.outer); if (idx < 0) return;
        libFill(shell, item); shell.outer.classList.remove('dy-loading');
        if (state.view !== 'design') tagIcons();
        comp.meta[idx].h = Math.round(shell.outer.getBoundingClientRect().height) || item.h;
        compChanged();
      });
    });
    return id;
  }
  function compClearAdded() {
    while (comp.els.length > comp.n0) { comp.els.pop().remove(); comp.meta.pop(); comp.markers.pop().remove(); }
  }
  function compRemove(id) {
    if (!comp.meta[id] || !comp.meta[id].added) return;
    comp.els[id].remove(); comp.els.splice(id, 1); comp.meta.splice(id, 1); comp.markers.pop().remove();
    comp.order = comp.order.filter(function (x) { return x !== id; }).map(function (x) { return x > id ? x - 1 : x; });
    var h = {}; Object.keys(comp.hidden).forEach(function (k) { k = +k; if (k !== id) h[k > id ? k - 1 : k] = true; }); comp.hidden = h;
  }
  function compLoad() {
    var v = verId(), n0 = comp.n0, saved = null;
    comp.ver = v; compClearAdded(); comp.order = ident(n0); comp.hidden = {};
    try { saved = JSON.parse(localStorage.getItem(ckey(v))); } catch (e) {}
    if (saved && saved.order) {
      var ad = saved.added || [], tot = n0 + ad.length;
      if (saved.order.length === tot && saved.order.slice().sort(function (a, b) { return a - b; }).every(function (x, i) { return x === i; }) && ad.every(function (a) { return libItem(a.lib); })) {
        ad.forEach(function (a) { compAttach(libItem(a.lib), comp.order.length); });
        comp.order = saved.order; (saved.hidden || []).forEach(function (i) { comp.hidden[i] = true; });
      }
    }
    compPlace();
  }
  function compSave() {
    var added = comp.meta.slice(comp.n0).map(function (m) { return { lib: m.lib }; });
    var identity = comp.order.every(function (x, i) { return x === i; }) && !Object.keys(comp.hidden).length && !added.length;
    try { if (identity) localStorage.removeItem(ckey(comp.ver)); else localStorage.setItem(ckey(comp.ver), JSON.stringify({ order: comp.order, hidden: Object.keys(comp.hidden).map(Number), added: added })); } catch (e) {}
  }
  function compSync() { if (!comp.ready) return; compScan(); if (comp.els.length && comp.ver !== verId()) compLoad(); }
  function compList() {
    compSync();
    return comp.order.map(function (i) { var m = comp.meta[i]; return { id: i, label: m.label, type: m.type, h: m.h, hidden: !!comp.hidden[i], added: !!m.added }; });
  }
  function compDo(a) {
    compSync(); if (!comp.els.length) return;
    if (a.op === 'move') { var it = comp.order.splice(a.from, 1)[0]; comp.order.splice(a.to, 0, it); }
    else if (a.op === 'hide') { if (comp.hidden[a.id]) delete comp.hidden[a.id]; else comp.hidden[a.id] = true; }
    else if (a.op === 'add') { var li = libItem(a.lib); if (!li) return; compAttach(li, a.at == null ? comp.order.length : Math.max(0, Math.min(a.at, comp.order.length))); }
    else if (a.op === 'remove') compRemove(a.id);
    else if (a.op === 'reset') { compClearAdded(); comp.order = ident(comp.n0); comp.hidden = {}; }
    compPlace(); compSave();
  }
  function compNotify() { if (role) parent.postMessage({ dyCompList: compList(), side: side }, '*'); }

  /* ---------- apply ---------- */
  function effective() {
    if (role === 'before') return { view: state.view, story: false, photos: false };
    /* Any non-original version (V1...) shows the elevated version: storytelling modules (content.js) and new photography (image-map.js).
       The manual toggles are hidden from the sidebar for now (see SHOW_EXTRA_OPTIONS) but still stored in state. */
    var improved = { view: state.view, story: SHOW_EXTRA_OPTIONS ? state.story : true, photos: SHOW_EXTRA_OPTIONS ? state.photos : true };
    if (role === 'after') return improved;
    if (vById(state.version).original) return { view: state.view, story: false, photos: false };
    return improved;
  }
  function apply() {
    var e = effective();
    if (e.story) showStory(); else hideStory();
    if (e.photos) swapPhotos(); else restorePhotos();
    applyView(e.view);
    if (!role) compSync();
    if (ui) ui.refresh();
  }

  /* ---------- split screen ---------- */
  var split = null, PANEL_W = '485px', splitComps = {};
  function paneUrl(vid, sd) { return versionUrl(vById(vid)) + '#dy=' + (vById(vid).original ? 'before' : 'after') + '&side=' + sd + '&ver=' + vid + '&s=' + encodeURIComponent(JSON.stringify(Object.assign({}, state, { split: false, open: false }))); }
  function showSplit() {
    hideSplit(); splitComps = {};
    var d = document.createElement('div'); d.setAttribute('data-dy-split', '');
    d.style.cssText = 'position:fixed;inset:0;z-index:2147482000;display:flex;background:#fff;padding-right:' + (state.open ? PANEL_W : '0');
    [['L', state.vl], ['R', state.vr]].forEach(function (pr, i) {
      var sd = pr[0], vid = pr[1];
      var p = document.createElement('div'); p.style.cssText = 'flex:1;position:relative;min-width:0;' + (i ? 'border-left:1px solid #1a1a1a' : '');
      var t = document.createElement('div'); t.textContent = vById(vid).label.toUpperCase(); t.style.cssText = 'position:absolute;top:8px;left:8px;z-index:2;background:#1a1a1a;color:#fff;font:600 10px/1 Helvetica,Arial,sans-serif;letter-spacing:.18em;padding:5px 8px';
      var f = document.createElement('iframe'); f.src = paneUrl(vid, sd); f.setAttribute('data-side', sd); f.style.cssText = 'width:100%;height:100%;border:0;display:block';
      p.appendChild(t); p.appendChild(f); d.appendChild(p);
    });
    document.documentElement.appendChild(d); split = d;
    underY = window.scrollY; pauseVideos(); document.body.style.display = 'none';
  }
  var underY = 0;
  function hideSplit() { if (split) { split.remove(); split = null; document.body.style.display = ''; window.scrollTo(0, underY); } }
  function syncSplit() { if (!split) return; [].forEach.call(split.querySelectorAll('iframe'), function (f) { f.contentWindow.postMessage({ dyState: Object.assign({}, state, { split: false }) }, '*'); }); }
  /* Scroll sync: only the pane being scrolled sends, once per animation frame; the receiver
     ignores the scroll event its own programmatic scroll causes (no feedback loop, no smooth-scroll lag). */
  var lastSet = -1, queued = false;
  function setScroll(y) {
    lastSet = Math.round(y);
    var de = document.documentElement, old = de.style.scrollBehavior; de.style.scrollBehavior = 'auto';
    window.scrollTo(0, y); de.style.scrollBehavior = old;
  }
  window.addEventListener('message', function (ev) {
    var d = ev.data || {};
    if (split && d.dyScroll != null) {
      var other = split.querySelector('iframe[data-side="' + (d.side === 'L' ? 'R' : 'L') + '"]');
      if (other) other.contentWindow.postMessage({ dyScrollTo: d.dyScroll }, '*');
    }
    if (role && d.dyScrollTo != null) setScroll(d.dyScrollTo);
    if (role && d.dyState) { state = Object.assign({}, state, d.dyState); apply(); }
    if (role && d.dyComp) { if (d.dyComp !== 'list') compDo(d.dyComp); compNotify(); }
    if (!role && d.dyCompList) { splitComps[d.side] = d.dyCompList; if (ui) ui.refresh(); }
  });
  if (role) window.addEventListener('scroll', function () {
    if (Math.round(window.scrollY) === lastSet) { lastSet = -1; return; }
    if (queued) return; queued = true;
    requestAnimationFrame(function () { queued = false; parent.postMessage({ dyScroll: window.scrollY, side: side }, '*'); });
  }, { passive: true });
  function pauseVideos() { [].forEach.call(document.querySelectorAll('video'), function (v) { try { v.removeAttribute('autoplay'); v.pause(); } catch (e) {} }); }
  if (role) { document.addEventListener('DOMContentLoaded', pauseVideos); window.addEventListener('load', function () { pauseVideos(); setTimeout(pauseVideos, 1500); }); }

  /* ---------- panel UI (shadow DOM keeps it clear of the site's CSS) ---------- */
  var ui = null;
  function buildUi() {
    var host = document.createElement('div'); host.setAttribute('data-dy-ui', ''); host.style.cssText = 'all:initial;position:fixed;top:0;right:0;z-index:2147483000';
    var root = host.attachShadow({ mode: 'open' }); root.appendChild(loadCss('panel.css'));
    var box = document.createElement('div'); box.className = 'dy'; root.appendChild(box);
    box.innerHTML = '<button class="tab" aria-label="Toggle clone control">DY</button><aside>' +
      '<div class="top"><a class="back" href="../index.html" aria-label="Back to the page list" title="Back to the page list"><svg width="11" height="17" viewBox="0 0 11 17" fill="none" stroke="#000" stroke-width="1.5"><path d="M9.5 1L2 8.5 9.5 16"/></svg></a>' +
      '<button class="close" type="button" aria-label="Close" title="Close"><svg width="19" height="18" viewBox="0 0 19 18" fill="none" stroke="#000" stroke-width="1.5"><path d="M1 1l17 16M18 1L1 17"/></svg></button></div>' +
      '<h2 class="title"></h2><div class="vers"></div>' +
      '<label class="chk right" data-k="split"><i></i><span>Split screen</span></label>' +
      '<div class="seg"><button data-v="design">Design</button><button data-v="wireframe">Wireframe</button></div>' +
      '<hr><div class="opts"' + (SHOW_EXTRA_OPTIONS ? '' : ' hidden') + '>' +
      '<label class="chk" data-k="schematic"><i></i><span>Schematic overlay</span></label><p class="note" data-n="schematic">Labels the page structure. Needs Wireframe.</p>' +
      '<label class="chk" data-k="story"><i></i><span>Elevated storytelling</span></label><p class="note" data-n="story"></p>' +
      '<label class="chk" data-k="photos"><i></i><span>New photography</span></label><p class="note" data-n="photos"></p>' +
      '<button class="link" type="button">List this page\u2019s images</button><textarea readonly hidden rows="8"></textarea></div><div class="comps"></div></aside>';
    var pkEl = document.createElement('div'); pkEl.className = 'pk';
    pkEl.innerHTML = '<div class="pk-top"><b>Add component</b><button class="pk-x" type="button" aria-label="Close"><svg width="15" height="14" viewBox="0 0 19 18" fill="none" stroke="#000" stroke-width="1.6"><path d="M1 1l17 16M18 1L1 17"/></svg></button></div>' +
      '<p class="pk-for"></p><input class="pk-q" type="text" placeholder="SEARCH" aria-label="Search components"><label class="pk-pos"><span>Insert</span><select></select></label><div class="pk-list"></div>';
    box.appendChild(pkEl);
    var $ = function (q) { return box.querySelector(q); };
    $('.back').setAttribute('href', BASE + '../index.html');
    $('.title').textContent = TITLES[SLUG] || document.title || 'Page';
    var vers = $('.vers'), openDd = null;
    function closeDd() { if (openDd) { openDd.classList.remove('open'); openDd = null; } }
    box.addEventListener('click', function (e) { if (!e.target.closest || !e.target.closest('.dd')) closeDd(); });
    function dd(key) {
      var d = document.createElement('div'); d.className = 'dd';
      d.innerHTML = '<button type="button" class="dd-b"><span></span><svg width="9" height="8" viewBox="0 0 9 8"><path d="M0 0h9L4.5 8z"/></svg></button><ul></ul>';
      d.querySelector('.dd-b').onclick = function (e) { e.stopPropagation(); var o = !d.classList.contains('open'); closeDd(); if (o) { d.classList.add('open'); openDd = d; } };
      d._key = key; return d;
    }
    var ddMain = dd('version'), ddL = dd('vl'), ddR = dd('vr');
    function fillDd(d) {
      d.querySelector('.dd-b span').textContent = vById(state[d._key]).label;
      var ul = d.querySelector('ul'); ul.innerHTML = '';
      versions().forEach(function (v) {
        var li = document.createElement('li'); li.textContent = v.label; if (v.id === state[d._key]) li.className = 'on';
        li.onclick = function (e) { e.stopPropagation(); closeDd(); if (d._key === 'version') { if (v.id === CUR_VER || (!v.file && !v.original)) { state.version = v.id; commit(); } else { state.version = v.id; save(); location.href = versionUrl(v); } } else { state[d._key] = v.id; save(); showSplit(); apply(); } };
        ul.appendChild(li);
      });
      if (LIVE[SLUG]) {
        var lv = document.createElement('li'); lv.className = 'live'; lv.textContent = 'Live site \u2197'; lv.title = 'The live site cannot be embedded, so it opens in a new ' + (state.split ? 'window' : 'tab');
        lv.onclick = function (e) { e.stopPropagation(); closeDd(); openLive(d._key === 'vl' ? 'L' : d._key === 'vr' ? 'R' : null); };
        ul.appendChild(lv);
      }
    }
    function openLive(sd) {
      var u = LIVE[SLUG]; if (!u) return;
      if (state.split && sd) {
        var w = screen.availWidth || 1440, h = screen.availHeight || 900, hw = Math.round(w / 2), x0 = screen.availLeft || 0, y0 = screen.availTop || 0;
        window.open(u, 'dyLive' + sd, 'popup=yes,left=' + (sd === 'L' ? x0 : x0 + hw) + ',top=' + y0 + ',width=' + hw + ',height=' + h);
      } else window.open(u, '_blank', 'noopener');
    }
    function toggle(k, fn) { $('[data-k="' + k + '"]').onclick = function (e) { e.preventDefault(); fn(); }; }
    function improve() { if (!state.split && vById(state.version).original) state.version = firstImproved(); }
    toggle('split', function () { state.split = !state.split; commit(); });
    toggle('schematic', function () { state.view = state.view === 'schematic' ? 'wireframe' : 'schematic'; commit(); });
    toggle('story', function () { state.story = !state.story; if (state.story) improve(); commit(); });
    toggle('photos', function () { state.photos = !state.photos; if (state.photos) improve(); commit(); });
    [].forEach.call(box.querySelectorAll('.seg button'), function (b) { b.onclick = function () { var v = b.getAttribute('data-v'); state.view = (v === 'wireframe' && state.view === 'schematic') ? 'schematic' : v; commit(); }; });
    var ta = $('textarea'); $('.link').onclick = function () { ta.hidden = !ta.hidden; ta.value = imageList().join('\n'); ta.select(); };
    $('.tab').onclick = function () { state.open = !state.open; commit(); };
    $('.close').onclick = function () { state.open = false; pkClose(); commit(); };
    var lastSig = '', dragging = null;
    /* ---- component picker: grouped library with live previews ---- */
    var pk = { sd: null, items: [], io: null, built: false };
    var PK_W = 376, PK_S = PK_W / 1440;
    function pkClose() { pkEl.classList.remove('show'); }
    function openPicker(sd, items, name) {
      pk.sd = sd; pk.items = items;
      pkEl.querySelector('.pk-for').textContent = state.split && name ? 'To: ' + name : '';
      var sel = pkEl.querySelector('select'); sel.innerHTML = '';
      var o0 = document.createElement('option'); o0.value = String(items.length); o0.textContent = 'At the end (before the footer)'; sel.appendChild(o0);
      var o1 = document.createElement('option'); o1.value = '0'; o1.textContent = 'At the start'; sel.appendChild(o1);
      items.forEach(function (it, k) { var o = document.createElement('option'); o.value = String(k + 1); o.textContent = 'After: ' + (it.label.length > 38 ? it.label.slice(0, 37) + '\u2026' : it.label); sel.appendChild(o); });
      if (!pk.built) buildPickerList();
      pkEl.classList.add('show'); pkEl.querySelector('.pk-q').focus();
    }
    function preview(card, it) {
      libGet(it.id, function () { libCssGet(it.page, function () {
        var d = lib.css[it.page] || {}, sh = libShell(it, true); libFill(sh, it, it.kb > 150 ? 150000 : 0);
        var bc = []; (it.chain || []).forEach(function (c) { if (c.b) bc = (c.c || '').split(/\s+/); });
        var base = PAGE_ROOT + 'index.html';
        var head = '<meta charset="utf-8"><base href="' + base + '">' + (d.links || []).map(function (h) { return '<link rel="stylesheet" href="' + pageHref(h) + '">'; }).join('') + (d.styles || []).map(function (t) { return '<style>' + t + '</style>'; }).join('') +
          '<style>html,body{margin:0!important;overflow:hidden!important;background:#fff}*{animation:none!important;transition:none!important}</style>';
        var hh = Math.min(it.h, 640), f = document.createElement('iframe');
        f.setAttribute('tabindex', '-1'); f.setAttribute('aria-hidden', 'true'); f.style.cssText = 'width:1440px;height:' + hh + 'px;border:0;transform:scale(' + PK_S + ');transform-origin:0 0;pointer-events:none;background:#fff';
        f.srcdoc = '<!doctype html><html><head>' + head + '</head><body class="' + bc.join(' ') + '">' + sh.outer.outerHTML + '</body></html>';
        card.querySelector('.pk-prev').appendChild(f);
      }); });
    }
    function buildPickerList() {
      pk.built = true;
      var list = pkEl.querySelector('.pk-list'), L = window.DY_LIB || { groups: [], items: [] };
      pk.io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting && !e.target._done) { e.target._done = 1; pk.io.unobserve(e.target); preview(e.target, e.target._it); } }); }, { root: list, rootMargin: '300px 0px' });
      L.groups.forEach(function (g) {
        var its = L.items.filter(function (i) { return i.group === g; }); if (!its.length) return;
        var gh = document.createElement('div'); gh.className = 'pk-g'; gh.setAttribute('data-g', g); gh.innerHTML = '<h3></h3><span></span>'; gh.querySelector('h3').textContent = g; gh.querySelector('span').textContent = its.length; list.appendChild(gh);
        its.forEach(function (it) {
          var c = document.createElement('button'); c.type = 'button'; c.className = 'pk-card'; c._it = it; c.setAttribute('data-g', g);
          c.innerHTML = '<span class="pk-prev"></span><b></b><em></em>';
          c.querySelector('.pk-prev').style.height = Math.max(40, Math.round(Math.min(it.h, 640) * PK_S)) + 'px';
          c.querySelector('b').textContent = it.label.length > 70 ? it.label.slice(0, 69) + '\u2026' : it.label; c.title = it.label;
          c.querySelector('em').textContent = it.src + ' \u00B7 ' + it.type;
          c._txt = (it.label + ' ' + it.src + ' ' + it.type + ' ' + it.group).toLowerCase();
          c.onclick = function () { var at = parseInt(pkEl.querySelector('select').value, 10); act(pk.sd, { op: 'add', lib: it.id, at: at }); pkClose(); };
          list.appendChild(c); pk.io.observe(c);
        });
      });
      pkEl.querySelector('.pk-q').addEventListener('input', function () {
        var q = this.value.trim().toLowerCase(), shown = {};
        [].forEach.call(list.querySelectorAll('.pk-card'), function (c) { var ok = !q || c._txt.indexOf(q) >= 0; c.style.display = ok ? '' : 'none'; if (ok) shown[c.getAttribute('data-g')] = 1; });
        [].forEach.call(list.querySelectorAll('.pk-g'), function (h) { h.style.display = shown[h.getAttribute('data-g')] ? '' : 'none'; });
      });
    }
    pkEl.querySelector('.pk-x').onclick = pkClose;
    box.addEventListener('keydown', function (e) { if (e.key === 'Escape') pkClose(); });
    function act(sd, a) {
      if (state.split) { var f = split && split.querySelector('iframe[data-side="' + sd + '"]'); if (f) f.contentWindow.postMessage({ dyComp: a }, '*'); }
      else { compDo(a); refresh(); }
    }
    var ICON_EYE = '<svg width="16" height="12" viewBox="0 0 16 12" fill="none" stroke="#000" stroke-width="1.3"><path d="M1 6s2.6-5 7-5 7 5 7 5-2.600 5-7 5-7-5-7-5z"/><circle cx="8" cy="6" r="2"/></svg>';
    var ICON_EYE_OFF = '<svg width="16" height="12" viewBox="0 0 16 12" fill="none" stroke="#000" stroke-width="1.3"><path d="M1 6s2.6-5 7-5 7 5 7 5-2.600 5-7 5-7-5-7-5z" opacity=".4"/><path d="M2 11L14 1"/></svg>';
    function renderComps() {
      var lists = state.split
        ? [{ sd: 'L', name: vById(state.vl).label, items: splitComps.L }, { sd: 'R', name: vById(state.vr).label, items: splitComps.R }]
        : [{ sd: null, name: '', items: comp.ready ? compList() : null }];
      var sig = JSON.stringify(lists); if (sig === lastSig) return; lastSig = sig;
      var host = $('.comps'); host.innerHTML = '';
      var h = document.createElement('div'); h.className = 'comps-h'; h.innerHTML = '<span>Contents</span>'; host.appendChild(h);
      var wrap = document.createElement('div'); wrap.className = 'stacks' + (state.split ? ' two' : ''); host.appendChild(wrap);
      lists.forEach(function (L) {
        var col = document.createElement('div'); col.className = 'stack';
        if (!L.items) { var n = document.createElement('p'); n.className = 'note0'; n.textContent = 'Detecting\u2026'; col.appendChild(n); }
        else if (!L.items.length) { var n2 = document.createElement('p'); n2.className = 'note0'; n2.textContent = 'No reorderable components found on this page.'; col.appendChild(n2); }
        else L.items.forEach(function (it, k) {
          var b = document.createElement('div'); b.className = 'cbox' + (it.hidden ? ' hid' : ''); b.tabIndex = 0; b.draggable = true;
          b.title = 'Drag to reorder (Option + arrow keys on keyboard)'; b.innerHTML = '<span class="cl"><b></b><em></em></span><span class="ctl"><button type="button" data-a="up" aria-label="Move up">\u25B2</button><button type="button" data-a="down" aria-label="Move down">\u25BC</button><button type="button" data-a="eye" aria-label="Show or hide">' + (it.hidden ? ICON_EYE_OFF : ICON_EYE) + '</button>' + (it.added ? '<button type="button" data-a="rm" aria-label="Remove this added component" title="Remove">\u00D7</button>' : '') + '</span>';
          if (it.added) b.classList.add('added');
          b.querySelector('b').textContent = it.label; b.querySelector('em').textContent = it.type + (it.added ? ' \u00B7 Added' : '');
          var move = function (to) { if (to >= 0 && to < L.items.length && to !== k) act(L.sd, { op: 'move', from: k, to: to }); };
          b.querySelector('[data-a=up]').onclick = function () { move(k - 1); };
          b.querySelector('[data-a=down]').onclick = function () { move(k + 1); };
          b.querySelector('[data-a=eye]').onclick = function () { act(L.sd, { op: 'hide', id: it.id }); };
          var rm = b.querySelector('[data-a=rm]'); if (rm) rm.onclick = function () { act(L.sd, { op: 'remove', id: it.id }); };
          b.addEventListener('keydown', function (e) { if (e.altKey && e.key === 'ArrowUp') { e.preventDefault(); move(k - 1); } else if (e.altKey && e.key === 'ArrowDown') { e.preventDefault(); move(k + 1); } });
          b.addEventListener('dragstart', function (e) { dragging = { sd: L.sd, k: k }; e.dataTransfer.effectAllowed = 'move'; try { e.dataTransfer.setData('text/plain', String(k)); } catch (x) {} b.classList.add('drag'); });
          b.addEventListener('dragend', function () { dragging = null; b.classList.remove('drag'); [].forEach.call(box.querySelectorAll('.over-t,.over-b'), function (n) { n.classList.remove('over-t', 'over-b'); }); });
          b.addEventListener('dragover', function (e) { if (!dragging || dragging.sd !== L.sd) return; e.preventDefault(); var r = b.getBoundingClientRect(), low = e.clientY > r.top + r.height / 2; b.classList.toggle('over-b', low); b.classList.toggle('over-t', !low); });
          b.addEventListener('dragleave', function () { b.classList.remove('over-t', 'over-b'); });
          b.addEventListener('drop', function (e) {
            if (!dragging || dragging.sd !== L.sd) return; e.preventDefault();
            var r = b.getBoundingClientRect(), dest = e.clientY > r.top + r.height / 2 ? k + 1 : k;
            if (dest > dragging.k) dest -= 1;
            var from = dragging.k; dragging = null; if (dest !== from) act(L.sd, { op: 'move', from: from, to: dest });
          });
          col.appendChild(b);
        });
        var acts = document.createElement('div'); acts.className = 'acts';
        var ad = document.createElement('button'); ad.type = 'button'; ad.className = 'reset add'; ad.textContent = 'Add component'; ad.title = 'Pick a component from the library and add it to this page';
        ad.onclick = function () { openPicker(L.sd, L.items || [], L.name); };
        var rs = document.createElement('button'); rs.type = 'button'; rs.className = 'reset'; rs.textContent = 'Reset'; rs.title = 'Restore the original order and remove added components'; rs.onclick = function () { act(L.sd, { op: 'reset' }); };
        acts.appendChild(ad); acts.appendChild(rs); col.appendChild(acts);
        wrap.appendChild(col);
      });
    }
    function refresh() {
      renderComps();
      box.classList.toggle('open', !!state.open);
      vers.innerHTML = ''; vers.classList.toggle('two', !!state.split);
      if (state.split) { vers.appendChild(ddL); vers.appendChild(ddR); fillDd(ddL); fillDd(ddR); } else { vers.appendChild(ddMain); fillDd(ddMain); }
      $('[data-k="split"]').classList.toggle('on', !!state.split);
      [].forEach.call(box.querySelectorAll('.seg button'), function (b) { var v = b.getAttribute('data-v'); b.classList.toggle('on', v === 'design' ? state.view === 'design' : state.view !== 'design'); });
      $('[data-k="schematic"]').classList.toggle('on', state.view === 'schematic');
      $('[data-k="story"]').classList.toggle('on', !!state.story); $('[data-k="photos"]').classList.toggle('on', !!state.photos);
      var n = Object.keys(window.DY_IMAGE_MAP || {}).filter(function (k) { return k.charAt(0) !== '_'; }).length;
      $('[data-n="story"]').textContent = state.story ? storyStats.n + ' module(s) on this page' : 'Editorial modules from panel/content.js';
      $('[data-n="photos"]').textContent = !n ? 'No mapping yet (panel/image-map.js)' : (state.photos ? swapped.length + ' image(s) swapped on this page' : n + ' mapped image(s)');
      if (split) split.style.paddingRight = state.open ? PANEL_W : '0';
    }
    return { host: host, refresh: refresh };
  }
  function commit() {
    save();
    if (state.split) { if (!split) showSplit(); else syncSplit(); } else hideSplit();
    apply();
  }

  /* ---------- start ---------- */
  function start() {
    /* saved choices may name a version that does not exist on this page (e.g. the old placeholder "v1") */
    (function () { var ids = versions().map(function (v) { return v.id; }); ['version', 'vl', 'vr'].forEach(function (k) { if (ids.indexOf(state[k]) < 0) state[k] = k === 'vl' ? 'clone' : (k === 'vr' ? firstImproved() : CUR_VER); }); })();
    document.head.appendChild(loadCss('views.css'));
    if (!role) { ui = buildUi(); document.documentElement.appendChild(ui.host); }
    apply();
    if (!role && state.split) showSplit();
    /* wait for late layout so hero detection and labels are accurate */
    window.addEventListener('load', function () { setTimeout(function () { if (!role || role === 'after') apply(); if (state.view !== 'design') tagIcons(); }, 400); });
    window.addEventListener('load', function () { setTimeout(function () { comp.ready = true; if (role) { compSync(); compNotify(); } else apply(); }, 700); });
  }
  var pending = 4; function done() { if (--pending === 0) start(); }
  loadScript('content.js', done); loadScript('image-map.js', done); loadScript('versions.js', done); loadScript('library.js', done);
})();
