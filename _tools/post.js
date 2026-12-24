const fs=require('fs'),path=require('path');
const OUT='/tmp/claude-0/t/out';
const PAGES=JSON.parse(fs.readFileSync('pages.json'));
const {map,css}=JSON.parse(fs.readFileSync(OUT+'/_map.all.json'));
const rel=(from,to)=>path.relative(path.dirname(from),to).split(path.sep).join('/');
// CSS rewrite
for(const u of css){const ln=map[u];const f=path.join(OUT,ln);let t=fs.readFileSync(f,'utf8');
 const fix=(m,q,x)=>{if(x.startsWith('data:')||x.startsWith('#'))return m;let a;try{a=new URL(x,u).href}catch(e){return m}
  if(map[a])return `url("${rel(ln,map[a])}")`;return m;};
 t=t.replace(/url\((['"]?)([^)'"]+)\1\)/g,fix).replace(/@import\s+(['"])([^'"]+)\1/g,(m,q,x)=>{const a=new URL(x,u).href;return map[a]?`@import "${rel(ln,map[a])}"`:m});
 fs.writeFileSync(f,t);}
const pageIdx={};
// map of live page URL (no query/hash) -> slug
const norm=u=>{try{const x=new URL(u);return x.origin+x.pathname}catch(e){return u}};
for(const p of PAGES)pageIdx[norm(p.url)]=p.slug;
for(const k of Object.keys(map))if(k.includes('#'))delete map[k];
const keys=Object.keys(map).sort((a,b)=>b.length-a.length);
const miss={};
for(const p of PAGES){const rf=path.join(OUT,p.slug,'_raw.html');if(!fs.existsSync(rf))continue;
 let h=fs.readFileSync(rf,'utf8').replace(/<link[^>]*(p\.typekit\.net|abtasty)[^>]*>/g,'');const here=path.join(p.slug,'index.html');
 const spr=fs.readdirSync(OUT+'/assets/www.davidyurman.com/on/demandware.static/Sites-davidyurman-Site/-/default').map(d=>OUT+'/assets/www.davidyurman.com/on/demandware.static/Sites-davidyurman-Site/-/default/'+d+'/images/compiled/sprites.svg').find(f=>fs.existsSync(f));
 if(spr){h=h.replace(/(href=")[^"]*sprites\.svg#/g,'$1#');const sv=fs.readFileSync(spr,'utf8').replace(/<\?xml[^>]*>/,'').replace(/<svg/,'<svg style="display:none" aria-hidden="true"');h=h.replace(/<body([^>]*)>/,(m)=>m+'\n'+sv);}
 const esc=s=>s.replace(/&/g,'&amp;');
 for(const u of keys){const r=rel(here,map[u]);if(h.includes(u))h=h.split(u).join(r);const e=esc(u);if(e!==u&&h.includes(e))h=h.split(e).join(r);}
 // links to cloned pages / neutralise others
 h=h.replace(/<a\b([^>]*?)href="(https?:[^"]*)"/g,(m,pre,u)=>{const s=pageIdx[norm(u.replace(/&amp;/g,'&'))];return s?`<a${pre}href="../${s}/index.html"`:`<a${pre}href="#" data-live-href="${u}"`});
 // remaining remote refs
 for(const m of h.matchAll(/(?:src|href|poster)="(https?:\/\/[^"]+)"/g)){const hs=new URL(m[1].replace(/&amp;/g,'&')).host;if(m[0].startsWith('href')&&!/\.(css)/.test(m[1]))continue;(miss[hs]=miss[hs]||new Set()).add(m[1].slice(0,120))}
 h=h.replace('<head>','<head>\n<meta charset="utf-8"><!-- DY clone: internal use only. Static snapshot of '+p.url.replace(/--/g,'')+' -->');
 fs.writeFileSync(path.join(OUT,p.slug,'index.html'),h);
}
for(const k in miss)console.log('REMOTE',k,miss[k].size,[...miss[k]].slice(0,2));
