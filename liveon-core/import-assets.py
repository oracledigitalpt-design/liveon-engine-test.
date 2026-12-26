import json,urllib.request,hashlib,time
from pathlib import Path
from PIL import Image
from io import BytesIO
ROOT=Path('asset-library')
ROOT.mkdir(exist_ok=True)
UA='LIVEON/1.0 (https://pluguz.pt; internal asset library)'
def get(url,limit=12000000):
    with urllib.request.urlopen(urllib.request.Request(url,headers={'User-Agent':UA}),timeout=30) as f:
        data=f.read(limit+1)
        if len(data)>limit: raise ValueError('size limit')
        return data
catalog=json.loads(get('https://api.polyhaven.com/assets?type=textures'))
manifest=[]
for category,terms in {'wood':['wood'],'stone':['marble','stone'],'metal':['metal'],'fabric':['fabric','leather']}.items():
    candidates=[k for k,v in catalog.items() if any(t in (k+' '+str(v.get('tags',[]))).lower() for t in terms)]
    for key in candidates[:8]:
        try:
            files=json.loads(get('https://api.polyhaven.com/files/'+key))
            maps=[v for k,v in files.items() if 'diff' in k.lower() or 'albedo' in k.lower() or 'basecolor' in k.lower()]
            entry=next((m['1k'][ext] for m in maps if '1k' in m for ext in ('jpg','png') if ext in m['1k']),None)
            if not entry: raise ValueError('No color map: '+str(list(files)))
            raw=get(entry['url'])
            im=Image.open(BytesIO(raw)).convert('RGB')
            im.thumbnail((1024,1024))
            out=ROOT/category/(key+'.webp')
            out.parent.mkdir(exist_ok=True)
            im.save(out,quality=82)
            manifest.append(dict(id=key,category=category,file=str(out.relative_to(ROOT)),license='CC0-1.0',source='https://polyhaven.com/a/'+key,sha256=hashlib.sha256(out.read_bytes()).hexdigest()))
            time.sleep(.5)
        except Exception as e: print(key,repr(e))
(ROOT/'manifest.json').write_text(json.dumps(manifest,indent=2))
assert manifest,'No assets downloaded'
print('Downloaded',len(manifest),'assets')
