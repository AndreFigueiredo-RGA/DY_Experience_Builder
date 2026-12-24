const {chromium}=require('playwright');
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const OUT='/tmp/claude-0/t/out';
const PAGES=JSON.parse(fs.readFileSync('pages.json'));
const ALLOW=h=>/(^|\.)davidyurman\.com$/.test(h)||h==='use.typekit.net';
const sha=s=>crypto.createHash('md5').update(s).digest('hex').slice(0,8);
const EXT={'image/jpeg':'.jpg','image/png':'.png','image/webp':'.webp','image/svg+xml':'.svg','image/gif':'.gif','text/css':'.css','font/woff2':'.woff2','font/woff':'.woff','application/font-woff2':'.woff2','application/font-woff':'.woff','video/mp4':'.mp4','application/javascript':'.js','image/avif':'.avif'};
function localName(u,ct){const x=new URL(u);let p=decodeURIComponent(x.pathname);if(p.endsWith('/'))p+='index';
 let ext=path.extname(p);const base=ext?p.slice(0,-ext.length):p;
 if(!ext||ext.length>6)ext=EXT[(ct||'').split(';')[0]]||ext||'.bin';
 const safe=(base+(x.search?'__'+sha(x.search):'')).replace(/[^A-Za-z0-9_\/.\-]/g,'_');
 return 'assets/'+x.host+safe+ext;}
const map={}; // url -> local rel to OUT
const CSSurls=new Set();
async function main(){
 const b=await chromium.launch();
 const only=process.argv[2]?process.argv[2].split(',').map(Number):null;
 for(const pg of PAGES){ if(only&&!only.includes(pg.n))continue;
  const ctx=await b.newContext({viewport:{width:1440,height:900},deviceScaleFactor:1});
  await ctx.addInitScript(()=>{const k=()=>{try{document.querySelectorAll('#email-modal-signup-wrapper,.email-popup,.modal-backdrop,#onetrust-consent-sdk').forEach(e=>e.remove());const b=document.body;if(b){b.classList.remove('email-signup-modal-open','scroll-lock','modal-open');if(b.style.position==='fixed'){const t=parseInt(b.style.top)||0;b.style.position='';b.style.top='';b.style.left='';b.style.right='';window.scrollTo(0,-t)}b.style.overflow=''}}catch(e){}};setInterval(k,150)});
  const p=await ctx.newPage();
  const saved={};
  p.on('response',async r=>{try{const u=r.url();const h=new URL(u).host;if(!ALLOW(h)||r.status()!==200)return;
    const ct=r.headers()['content-type']||'';if(/text\/html/.test(ct)||/json/.test(ct))return;
    if(/\.js(\?|$)/.test(u)||/javascript/.test(ct))return;
    const body=await r.body();const ln=localName(u,ct);const f=path.join(OUT,ln);
    fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,body);map[u]=ln;if(/css/.test(ct)||ln.endsWith('.css'))CSSurls.add(u);saved[u]=1;}catch(e){}});
  await p.goto(pg.url,{waitUntil:'domcontentloaded',timeout:90000});
  await p.waitForTimeout(6000);
  // dismiss overlays
  await p.evaluate(()=>{document.querySelectorAll('[id*=onetrust],[class*=onetrust],[class*=modal-backdrop],[class*=email-signup],[class*=newsletter-modal],[id*=attentive],[id*=ltkpopup]').forEach(e=>{if(getComputedStyle(e).position!=='static')e.remove()});document.body.style.overflow='';});
  // scroll
  let last=0;for(let i=0;i<80;i++){const h=await p.evaluate(()=>document.documentElement.scrollHeight);await p.evaluate(y=>window.scrollTo(0,y),i*500);await p.waitForTimeout(350);if(i*500>h+1000)break;}
  await p.waitForTimeout(2500);
  // trigger carousels/lazy: also scroll back
  await p.evaluate(()=>window.scrollTo(0,0));await p.waitForTimeout(1500);
  await p.screenshot({path:path.join(OUT,`_live_${pg.slug}.png`),fullPage:true});
  const info=await p.evaluate(()=>{
   const abs=u=>{try{return new URL(u,document.baseURI).href}catch(e){return u}};
   // collapse responsive images to what's currently used
   document.querySelectorAll('picture').forEach(pic=>{const img=pic.querySelector('img');if(img&&img.currentSrc){img.setAttribute('src',img.currentSrc);img.removeAttribute('srcset');img.removeAttribute('sizes');pic.querySelectorAll('source').forEach(s=>s.remove());}});
   document.querySelectorAll('img').forEach(img=>{if(img.currentSrc){img.setAttribute('src',img.currentSrc);img.removeAttribute('srcset');img.removeAttribute('sizes');}else{const d=img.getAttribute('data-src');if(d)img.setAttribute('src',abs(d));}img.removeAttribute('loading');});
   document.querySelectorAll('[src],[poster],[data-src],[data-bg]').forEach(e=>{['src','poster','data-src','data-bg'].forEach(a=>{if(e.hasAttribute(a))e.setAttribute(a,abs(e.getAttribute(a)))})});
   document.querySelectorAll('link[href]').forEach(e=>e.setAttribute('href',abs(e.getAttribute('href'))));
   document.querySelectorAll('a[href]').forEach(e=>{const h=e.getAttribute('href');if(h&&!h.startsWith('#')&&!h.startsWith('javascript')&&!h.startsWith('mailto')&&!h.startsWith('tel'))e.setAttribute('href',abs(h))});
   document.querySelectorAll('[style]').forEach(e=>{e.setAttribute('style',e.getAttribute('style').replace(/url\((['"]?)([^)'"]+)\1\)/g,(m,q,u)=>`url("${abs(u)}")`))});
   // inline CSS style blocks
   document.querySelectorAll('style').forEach(s=>{s.textContent=s.textContent.replace(/url\((['"]?)([^)'"]+)\1\)/g,(m,q,u)=>u.startsWith('data:')?m:`url("${abs(u)}")`)});
   const vids=[...document.querySelectorAll('video,video source')].map(v=>v.getAttribute('src')).filter(Boolean);
   // remove junk
   document.querySelectorAll('script,noscript,iframe,link[rel=preload],link[rel=prefetch],link[rel=preconnect],link[rel=dns-prefetch],link[rel=modulepreload],base,meta[http-equiv]').forEach(e=>e.remove());
   document.querySelectorAll('form').forEach(f=>{f.removeAttribute('action');f.setAttribute('onsubmit','return false')});
   document.querySelectorAll('[onclick],[onload]').forEach(e=>{e.removeAttribute('onclick');e.removeAttribute('onload')});
   const bg=[];document.querySelectorAll('*').forEach(e=>{const s=getComputedStyle(e).backgroundImage;if(s&&s!=='none')bg.push(s)});
   return {html:'<!DOCTYPE html>\n'+document.documentElement.outerHTML,vids,bg:[...new Set(bg)],height:document.documentElement.scrollHeight};
  });
  // fetch any computed bg / video urls not saved
  const extra=new Set(info.vids.map(v=>new URL(v,pg.url).href));
  for(const s of info.bg){for(const m of s.matchAll(/url\("?([^")]+)"?\)/g)){if(!m[1].startsWith('data:'))extra.add(new URL(m[1],pg.url).href)}}
  for(const u of extra){if(map[u])continue;try{const h=new URL(u).host;if(!ALLOW(h))continue;const r=await ctx.request.get(u,{timeout:120000});if(r.ok()){const ln=localName(u,r.headers()['content-type']);const f=path.join(OUT,ln);fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,await r.body());map[u]=ln;}}catch(e){console.log('extra fail',u)}}
  fs.mkdirSync(path.join(OUT,pg.slug),{recursive:true});
  fs.writeFileSync(path.join(OUT,pg.slug,'_raw.html'),info.html);
  console.log(pg.n,pg.slug,'height',info.height,'assets so far',Object.keys(map).length);
  await ctx.close();fs.writeFileSync(path.join(OUT,'_map.'+(process.argv[2]||'all').replace(/,/g,'_')+'.json'),JSON.stringify({map,css:[...CSSurls]}));
 }
 fs.writeFileSync(path.join(OUT,'_map.'+(process.argv[2]||'all').replace(/,/g,'_')+'.json'),JSON.stringify({map,css:[...CSSurls]}));
 await b.close();
}
main().catch(e=>{console.error(e);process.exit(1)});
