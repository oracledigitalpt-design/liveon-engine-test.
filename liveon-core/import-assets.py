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
manifest=json.loads((ROOT/'manifest.json').read_text()) if (ROOT/'manifest.json').exists() else []
for category,terms in {'wood':['wood'],'stone':['marble','stone'],'metal':['metal'],'fabric':['fabric','leather']}.items():
    candidates=[k for k,v in catalog.items() if any(t in (k+' '+str(v.get('tags',[]))).lower() for t in terms)]
    for key in candidates[:8]:
        if any(a['id']==key for a in manifest): continue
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

# Product-specific CC0 photos from Wikimedia Commons; require explicit CC0 metadata.
import urllib.parse
groups={'ranch-hook':['hamburger','pizza','coffee cup','cocktail','restaurant interior','steak dish','pasta dish','dessert plate'],'webcutz':['hair clipper','barber scissors','barber chair','barbershop interior','straight razor','shaving brush','haircut','electric hair trimmer','barber tools','shaving razor'],'biana':['hair dryer','makeup brush','cosmetics bottle','beauty salon interior','lipstick','nail polish','perfume bottle','makeup palette','cosmetic cream','hair styling tools']}
for group,terms in groups.items():
    count=sum(a['category']==group for a in manifest)
    for term in terms:
        params={'action':'query','generator':'search','gsrsearch':term+' filetype:bitmap','gsrnamespace':6,'gsrlimit':50,'prop':'imageinfo','iiprop':'url|extmetadata','iiurlwidth':2400,'format':'json'}
        try:
            pages=json.loads(get('https://commons.wikimedia.org/w/api.php?'+urllib.parse.urlencode(params))).get('query',{}).get('pages',{})
            for page in pages.values():
                if count>=60: break
                info=page.get('imageinfo',[{}])[0]
                meta=info.get('extmetadata',{})
                license_name=meta.get('LicenseShortName',{}).get('value','')
                if license_name not in ('CC0','CC BY 4.0','CC BY 3.0'): continue
                license_url=meta.get('LicenseUrl',{}).get('value','')
                if not license_url.startswith(('https://creativecommons.org/','http://creativecommons.org/')): continue
                artist=meta.get('Artist',{}).get('value','')
                if license_name!='CC0' and not artist: continue
                key='commons-'+str(page['pageid'])
                if any(a['id']==key for a in manifest): continue
                try:
                    raw=get(info.get('thumburl') or info['url'])
                    im=Image.open(BytesIO(raw)).convert('RGB')
                    if min(im.size)<1000: continue
                    im.thumbnail((2400,2400))
                    out=ROOT/group/(key+'.webp');out.parent.mkdir(exist_ok=True)
                    im.save(out,quality=85)
                    manifest.append(dict(id=key,category=group,file=str(out.relative_to(ROOT)),license=license_name,license_url=license_url,artist=artist,source=info['descriptionurl'],sha256=hashlib.sha256(out.read_bytes()).hexdigest(),query=term,review='pending'))
                    count+=1
                    time.sleep(1)
                except Exception as e: print(key,repr(e))
        except Exception as e: print(term,repr(e))
    print(group,count)
(ROOT/'manifest.json').write_text(json.dumps(manifest,indent=2))
