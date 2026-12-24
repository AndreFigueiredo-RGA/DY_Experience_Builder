const { chromium } = require('playwright');
const fs = require('fs'), crypto = require('crypto');
(async () => {
  const b = await chromium.launch();
  const pages = fs.readdirSync('/tmp/lib').filter(d => /^\d\d-/.test(d)).sort();
  const all = [];
  for (const pg of pages) {
    const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, javaScriptEnabled: false });
    const page = await ctx.newPage();
    await page.route(/\.(png|jpe?g|webp|gif|avif)(\?|$)|\/dw\/image|scene7|\.mp4/i, r => r.fulfill({ path: '/tmp/ph.png', contentType: 'image/png' }));
    await page.route(u => !/^file:/.test(u.toString()), r => r.abort());
    await page.goto('file:///tmp/lib/' + pg + '/index.html', { waitUntil: 'load' }).catch(e => console.log('goto', e.message));
    const res = await page.evaluate(() => {
      const vis = el => { const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
      const main = document.getElementById('maincontent') || document.body;
      function blocks(root, d) {
        const kids = [].filter.call(root.children, c => vis(c) && c.getBoundingClientRect().height > 40 && !c.matches('footer,.email-footer,.home-email-signup') && !c.querySelector('footer'));
        if (kids.length === 1 && d < 8) return blocks(kids[0], d + 1);
        return kids;
      }
      function chain(el) { const o = []; let p = el.parentElement; while (p && p !== document.documentElement) { o.unshift({ t: p.tagName.toLowerCase(), c: p.getAttribute('class') || '', m: p === main && p !== document.body ? 1 : 0, b: p === document.body ? 1 : 0 }); p = p.parentElement; } return o; }
      function label(el) {
        const h = el.querySelector('h1,h2,h3,h4'); const t = h && h.textContent.replace(/\s+/g, ' ').trim();
        if (t && t.length > 1) return t;
        const a = el.getAttribute('aria-label'); if (a) return a;
        const im = el.querySelector('img[alt]'); if (im && im.alt.trim().length > 2) return im.alt.trim();
        return null;
      }
      function type(el, i) {
        const n = el.querySelectorAll('img').length;
        if (el.querySelector('.swiper-wrapper,.slick-track,.slick-slider,.swiper-container,.swiper')) return 'Carousel';
        if (i === 0 && n) return 'Hero'; if (n >= 6) return 'Grid'; if (n) return 'Media'; return 'Text';
      }
      function clean(el) {
        const c = el.cloneNode(true);
        c.querySelectorAll('script,noscript').forEach(x => x.remove());
        const w = document.createTreeWalker(c, NodeFilter.SHOW_COMMENT); const cm = []; while (w.nextNode()) cm.push(w.currentNode); cm.forEach(x => x.remove());
        return c.outerHTML;
      }
      const out = [];
      const add = (el, kind, i) => { if (!el || !vis(el)) return; const p = getComputedStyle(el).position;
        out.push({ kind, i, html: clean(el), chain: chain(el), label: label(el), type: kind === 'block' ? type(el, i) : kind, h: Math.round(el.getBoundingClientRect().height), pos: p }); };
      add(document.querySelector('.header-banner'), 'utility');
      add(document.querySelector('header'), 'header');
      let bl = [];
      blocks(main, 0).forEach(el => {
        const big = el.getBoundingClientRect().height > 6000 && !el.matches('.main-grid-row,.js-pdp-bottom-content,.js-product-container');
        const sub = big ? blocks(el, 0) : [];
        if (big && sub.length > 1) sub.forEach(x => bl.push(x)); else bl.push(el);
      });
      bl.forEach((el, i) => { if (getComputedStyle(el).position === 'fixed') return; add(el, 'block', i); });
      add(document.querySelector('.home-email-signup'), 'signup');
      add(document.getElementById('footercontent') || document.querySelector('footer'), 'footer');
      const links = [].map.call(document.querySelectorAll('link[rel=stylesheet]'), l => l.getAttribute('href'));
      const caps = out.length;
      const styles = [].filter.call(document.querySelectorAll('style'), s => !s.closest('header,footer,.header-banner,.home-email-signup,#maincontent')).map(s => s.textContent);
      const h1 = document.querySelector('h1'); 
      return { out, links, styles, title: document.title, h1: h1 ? h1.textContent.replace(/\s+/g,' ').trim() : '' };
    });
    res.page = pg; all.push(res);
    console.log(pg, res.out.length, res.out.map(o => o.kind + ':' + (o.label || '-').slice(0, 20) + ':' + o.h + (o.pos !== 'static' && o.pos !== 'relative' ? ':' + o.pos : '')).join(' | '));
    await ctx.close();
  }
  fs.writeFileSync('/tmp/lib/out/raw.json', JSON.stringify(all));
  await b.close();
})();
