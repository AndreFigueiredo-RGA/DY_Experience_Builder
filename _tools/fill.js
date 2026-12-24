const {chromium,request}=require('playwright');
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const OUT='/tmp/claude-0/t/out';
const PAGES=JSON.parse(fs.readFileSync('pages.json'));
const J=JSON.parse(fs.readFileSync(OUT+'/_map.14_15.json'));const map=J.map;
const ALLOW=h=>/(^|\.)davidyurman\.com$/.test(h)||h==='use.typekit.net';
const sha=s=>crypto.createHash('md5').update(s).digest('hex').slice(0,8);
const EXT={'image/jpeg':'.jpg','image/png':'.png','image/webp':'.webp','image/svg+xml':'.svg','image/gif':'.gif','text/css':'.css','video/mp4':'.mp4','image/avif':'.avif'};
function localName(u,ct){const x=new URL(u);let p=decodeURIComponent(x.pathname);if(p.endsWith('/'))p+='index';let ext=path.extname(p);const base=ext?p.slice(0,-ext.length):p;if(!ext||ext.length>6)ext=EXT[(ct||'').split(';')[0]]||ext||'.bin';return 'assets/'+x.host+(base+(x.search?'__'+sha(x.search):'')).replace(/[^A-Za-z0-9_\/.\-]/g,'_')+ext;}
(async()=>{const rc=await request.newContext();let n=0,fail=[];
for(const p of PAGES){const rf=path.join(OUT,p.slug,'_raw.html');let h=fs.readFileSync(rf,'utf8');
 // absolutize root-relative refs
 h=h.replace(/((?:src|href|poster|xlink:href|data-[a-z-]+)=")\/(?!\/)([^"]*)"/g,(m,a,r)=>`${a}https://www.davidyurman.com/${r}"`);
 fs.writeFileSync(rf,h);
 const urls=new Set();for(const m of h.matchAll(/https?:\/\/[^\s"'<>)]+/g)){let u=m[0].replace(/&amp;/g,'&');urls.add(u)}
 for(const u of urls){let x;try{x=new URL(u)}catch(e){continue}if(!ALLOW(x.host)||map[u])continue;
  if(/\.html(\?|$)/.test(x.pathname)||!/\.(jpe?g|png|webp|svg|gif|mp4|woff2?|css|avif|webm|vtt|ttf|otf)$/i.test(x.pathname))continue;
  const ln0=localName(u,'');if(fs.existsSync(path.join(OUT,ln0))){map[u]=ln0;if(ln0.endsWith('.css'))J.css.push(u);continue}try{const r=await rc.get(u,{timeout:120000});if(r.ok()){const ln=localName(u,r.headers()['content-type']);fs.mkdirSync(path.dirname(path.join(OUT,ln)),{recursive:true});fs.writeFileSync(path.join(OUT,ln),await r.body());map[u]=ln;n++;if(ln.endsWith('.css'))J.css.push(u)}else fail.push(r.status()+' '+u)}catch(e){fail.push('ERR '+u)}}
}
for(let it=0;it<3;it++){for(const cu of [...new Set(J.css)]){const f=path.join(OUT,map[cu]);if(!fs.existsSync(f))continue;const t=fs.readFileSync(f,'utf8');for(const m of t.matchAll(/url\((['"]?)([^)'"]+)\1\)|@import\s+['"]([^'"]+)['"]/g)){const x0=m[2]||m[3];if(!x0||x0.startsWith('data:')||x0.startsWith('#')||x0.startsWith('..')&&!/^https?:/.test(x0)&&false)continue;let u;try{u=new URL(x0,cu).href}catch(e){continue}let x=new URL(u);if(!ALLOW(x.host)||map[u])continue;if(x.host==='p.typekit.net')continue;const ln0=localName(u,'');if(fs.existsSync(path.join(OUT,ln0))){map[u]=ln0;continue}try{const r=await rc.get(u,{timeout:120000});if(r.ok()){const ln=localName(u,r.headers()['content-type']);fs.mkdirSync(path.dirname(path.join(OUT,ln)),{recursive:true});fs.writeFileSync(path.join(OUT,ln),await r.body());map[u]=ln;n++;if(ln.endsWith('.css'))J.css.push(u)}else fail.push(r.status()+' '+u)}catch(e){fail.push('ERR '+u)}}}}
J.css=[...new Set(J.css)];fs.writeFileSync(OUT+'/_map.all.json',JSON.stringify(J));console.log('filled',n,'failed',fail.length);fs.writeFileSync('fail.txt',fail.join('\n'))})();
