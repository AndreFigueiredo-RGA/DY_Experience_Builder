import json,re,hashlib,os,shutil
raw=json.load(open('/tmp/lib/out/raw.json'))
OUT='/tmp/lib/out/panel-lib'; shutil.rmtree(OUT,ignore_errors=True); os.makedirs(OUT+'/library')
GROUP={'01':'Content','03':'Content','04':'Content','14':'Content','15':'Content'}
for p in '02 05 06 07'.split(): GROUP[p]='Listing'
for p in '08 09 10 11 12 13'.split(): GROUP[p]='Product detail'
TITLES={'01':'Homepage','02':'Womens gift guide','03':'Womens landing','04':'Mens landing','05':'Bracelets listing','06':'Gold listing','07':'Engagement rings','08':'Cable Flex PDP','09':'Sculpted Cable gold PDP','10':'Sculpted Cable silver PDP','11':'Cable Flex colours PDP','12':'High jewelry necklace PDP','13':'High jewelry ring PDP','14':'Diamonds','15':'Stories'}
def clip(t,n=60): t=re.sub(r'\s+',' ',t).strip(); return t if len(t)<=n else t[:n-1]+'…'
items=[];glob={};keys={}
pages={}
for p in raw:
    pn=p['page'][:2]
    pages[p['page']]={'links':p['links'],'styles':p['styles']}
    for o in p['out']:
        k=o['kind']; g=None; lab=o['label']; cls=re.search(r'class="([^"]*)"',o['html'][:400]); cls=cls.group(1) if cls else ''
        if k=='utility': g='Global'; lab='Utility bar'
        elif k=='header': g='Global'; lab='Header'
        elif k=='signup': g='Footer and utility'; lab=lab or 'Email signup'
        elif k=='footer': g='Footer and utility'; lab='Footer'
        else:
            g=GROUP[pn]
            if 'main-grid-row' in cls: lab='Product grid · '+clip(p['h1'],32)
            elif lab and re.match(r'^(notify me)$',lab,re.I): lab=None
            if lab is None: lab=None
            if re.search(r'franchise-navigation',cls): lab='Stories navigation'
            if 'ch-lp-banner' in cls and pn=='15': lab=lab  # featured story title
            if pn=='15' and 'col-12' == cls.strip() and o['h']>3000: lab='Story listing'
            if 'next-article-wrapper' in cls: lab='Up next'
            if 'footer-seo-content' in cls: lab='SEO text · '+clip(lab or p['h1'],32)
            if 'plp-top-row' in cls: lab=lab
            if 'js-product-container' in cls: lab='Product detail · '+clip(lab or '',44)
        if k in('utility','header','signup','footer'):
            key=(k,)
            if key in glob: continue
            glob[key]=1
        else:
            key=(g,(lab or ''),pn if not lab else '')
            if lab:
                dk='PD' if 'js-product-container' in cls else lab
                prev=[i for i in items if i['dk']==dk and i['group']==g]
                if any(abs(i['h']-o['h'])/max(i['h'],o['h'])<0.35 for i in prev):
                    for i in prev:
                        if abs(i['h']-o['h'])/max(i['h'],o['h'])<0.35 and p['page'] not in i['also']: i['also'].append(p['page']); 
                    continue
        if not lab: lab='Section '+str(o.get('i',0)+1)+' · '+TITLES[pn] if k=='block' else k
        html=o['html']
        iid='c'+hashlib.md5(html.encode()).hexdigest()[:8]
        items.append(dict(dk=('PD' if 'js-product-container' in cls else lab),id=iid,label=lab,group=g,type=o['type'],h=o['h'],page=p['page'],also=[],pos=o['pos'],kb=len(html)//1024,chain=o['chain'],html=html,i=o.get('i',0),kind=k))
# page style/link sets
for i in items:
    pass
meta=[];
order=['Global','Content','Listing','Product detail','Footer and utility']
items.sort(key=lambda i:(order.index(i['group']),i['page'],i['i'] if i['kind']=='block' else {'utility':-2,'header':-1}.get(i['kind'],99)))
for i in items:
    with open('%s/library/%s.js'%(OUT,i['id']),'w',encoding='utf8') as f:
        f.write('DY_LIB_ITEM(%s,%s);\n'%(json.dumps(i['id']),json.dumps(i['html'],ensure_ascii=False)))
    meta.append({k:i[k] for k in('id','label','group','type','h','page','also','pos','kb','chain')})
    meta[-1]['src']=TITLES[i['page'][:2]]
for pg,d in pages.items():
    with open('%s/library/css-%s.js'%(OUT,pg),'w',encoding='utf8') as f:
        f.write('DY_LIB_CSS(%s,%s);\n'%(json.dumps(pg),json.dumps(d,ensure_ascii=False)))
with open(OUT+'/library.js','w',encoding='utf8') as f:
    f.write('window.DY_LIB = %s;\n'%json.dumps({'groups':order,'items':meta},ensure_ascii=False,indent=0))
print(len(items))
for i in items: print(i['id'],i['group'],'|',i['label'],'|',i['type'],i['h'],i['kb'],'KB',i['page'][:2],i['also'])
tot=sum(os.path.getsize(OUT+'/library/'+f) for f in os.listdir(OUT+'/library'))
print('total',tot//1024,'KB')
