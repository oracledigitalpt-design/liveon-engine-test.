from pathlib import Path
from PIL import Image
import numpy as np
from scipy import ndimage as ndi
import json, hashlib, urllib.request, subprocess, re, sys, collections
root=Path('asset-library/generic')
batch=root/'uploads/20261229'
def read(p): return json.loads(p.read_text())
def write(p,x): p.write_text(json.dumps(x,ensure_ascii=False,indent=2)+'\n')
def sha(p): return hashlib.sha256(p.read_bytes()).hexdigest()
def git(*a): return subprocess.check_output(['git',*a],text=True).strip()
if sys.argv[1]=='extract':
    items=[]
    for sheet in read(batch/'sources.json'):
        p=batch/'originals'/(sheet['sheet']+'.'+sheet['ext'])
        p.parent.mkdir(parents=True,exist_ok=True)
        if not p.exists(): p.write_bytes(urllib.request.urlopen(sheet['url'],timeout=45).read())
        assert sha(p)==sheet['sha256'],f'Original bytes differ: {p}'
        im=Image.open(p).convert('RGBA'); w,h=im.size
        assert (w,h)==(1254,1254)
        for x in sheet['items']:
            r,k=divmod(x['cell']-1,3)
            box=(round(k*w/3),round(r*h/3),round((k+1)*w/3),round((r+1)*h/3))
            raw=np.array(im.crop(box)); rgb=raw[:,:,:3].astype(float); alpha=raw[:,:,3]
            if sheet['sheet']=='skate':
                mask=alpha>20; lbl,num=ndi.label(mask); counts=np.bincount(lbl.ravel()); counts[0]=0
                keep=ndi.binary_dilation(lbl==counts.argmax(),iterations=2)
                outalpha=np.where(keep,alpha,0).astype(np.uint8)
            else:
                light=rgb.min(2); white=(light>=238)&((rgb.max(2)-light)<19)
                seed=np.zeros(white.shape,bool);seed[[0,-1],:]=white[[0,-1],:];seed[:,[0,-1]]=white[:,[0,-1]]
                bg=ndi.binary_propagation(seed,mask=white)
                outalpha=np.where(bg,0,255).astype(np.uint8)
                if sheet['sheet']=='lashes':
                    near=ndi.binary_dilation(bg,iterations=3)&(light>190)
                    outalpha[near]=np.clip((255-light[near])*4.0,0,255).astype(np.uint8)
                else:
                    near=ndi.binary_dilation(bg,iterations=1)&(light>210)&~bg
                    outalpha[near]=np.clip((255-light[near])*5.5,35,255).astype(np.uint8)
            raw[:,:,3]=outalpha
            cut=Image.fromarray(raw,'RGBA')
            bbox=cut.getchannel('A').point(lambda x:255 if x>35 else 0).getbbox(); assert bbox
            cut=cut.crop(bbox); canvas=Image.new('RGBA',(cut.width+20,cut.height+20));canvas.alpha_composite(cut,(10,10))
            out=batch/'images'/x['niche']/(x['id']+'.webp');out.parent.mkdir(parents=True,exist_ok=True);canvas.save(out,'WEBP',quality=90,method=4)
            assert canvas.getchannel('A').getextrema()==(0,255)
            items.append(dict(x,file=str(out),source_sheet=str(p),crop_box=list(box),width=canvas.width,height=canvas.height,sha256=sha(out),illustrative=True,alpha_status='initial extraction; edge QA pending'))
    assert len(items)==81 and len({i['sha256'] for i in items})==81
    assert collections.Counter(i['niche'] for i in items)=={'fashion':36,'beauty':22,'barber':5,'sport':9,'automotive':9}
    write(batch/'manifest.json',items)
elif sys.argv[1]=='integrate':
    asset_sha=git('rev-parse','HEAD')
    m=read(root/'manifest.json')
    old=sum(m['counts'].values()); assert old==54
    files=[Path('templates/liveon-generic/index.html'),Path('previews/liveon-generic/index.html')]
    s=files[0].read_text(); assert s==files[1].read_text()
    def get(name):return json.loads(re.search(r'const '+name+r'=(\{[^\n]*?\});',s).group(1))
    profiles=get('PROFILES'); profiles['fashion'][1]=['Sweatshirts','T-shirts','Calças','Bermudas','Casacos','Bonés','Malas','Calçado','Acessórios']; profiles['beauty'][1].insert(1,'Coloração')
    profiles['automotive'][1].append('Capacetes'); profiles['sport']=['Desporto',['Skate','Surf','Acessórios'],['Standard','Premium'],'Modelo']
    m['catalogs']['sport']=[]
    entries=read(batch/'manifest.json')
    for x in entries:
        assert x['category'] in profiles[x['niche']][1]
        assert sha(Path(x['file']))==x['sha256']
        m['catalogs'][x['niche']].append({'id':x['id'],'name':x['name'],'category':x['category'],'source':f'https://raw.githubusercontent.com/oracledigitalpt-design/liveon-engine-test./{asset_sha}/{x["file"]}','illustrative':True,'brand_motif':x['brand_motif']})
    m['counts']={n:len(v) for n,v in m['catalogs'].items()}
    assert sum(m['counts'].values())==135
    m['version']=3
    m['pending']={n:[c for c in profiles[n][1] if not any(x['category']==c for x in m['catalogs'][n])] for n in profiles}
    rules={x['source']:n+'|'+x['category'] for n,items in m['catalogs'].items() for x in items}
    assert len(rules)==135
    for name,obj in [('PROFILES',profiles),('NICHE_ASSETS',m['catalogs']),('NICHE_SOURCE_RULES',rules)]:
        s,count=re.subn(r'const '+name+r'=\{[^\n]*?\};',lambda _: 'const '+name+'='+json.dumps(obj,ensure_ascii=False,separators=(',',':'))+';',s,count=1);assert count==1
    oldlink=re.search(r'<a href="\?nicho=automotive"[^>]*>Automotive<small[^>]*>Automóvel</small></a>',s).group(0)
    sportlink=oldlink.replace('nicho=automotive','nicho=sport').replace('Automotive','Sport').replace('Automóvel','Desporto / skate &amp; surf')
    s=s.replace(oldlink,oldlink+sportlink,1)
    for p in files:p.write_text(s)
    write(root/'manifest.json',m);write(root/'policy.json',{'version':2,'policy':'Exact URL -> niche|category; changes require explicit review','rules':rules})
    test=root/'audit-niches.mjs'; code=test.read_text().replace('assert.equal(catalogs.automotive.length,0);','assert.equal(catalogs.automotive.filter(x=>x.category==="Capacetes").length,9);assert.equal(catalogs.sport.length,9);').replace('six profiles','seven profiles')
    test.write_text(code)
    h=Path('templates/liveon-generic/HANDOFF.md');h.write_text(h.read_text()+'\n## User-provided sheets — 2026-12-29\n- 81 new individual WebP files from nine original sheets, preserved in asset-library/generic/uploads/20261229.\n- 135 total catalog references, seven isolated profiles. Added sport profile; split haircuts across barber and beauty; flagged streetwear graphics. No new engine or deployment.\n- Exact source URLs pinned to asset commit '+asset_sha+'. Original checksums verified; alpha quality remains provisional; illustrative helmet finish, not safety certification.\n- Run node asset-library/generic/audit-niches.mjs; browser QA and publication still pending.\n')
    print(m['counts'])
