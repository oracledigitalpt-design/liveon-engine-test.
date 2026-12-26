import requests, re, json, hashlib, time
from bs4 import BeautifulSoup
from urllib.parse import urljoin,urlparse
from pathlib import Path
from PIL import Image
from io import BytesIO
root=Path('asset-library')
p=root/'manifest.json'
manifest=json.loads(p.read_text()) if p.exists() else []
session=requests.Session()
session.headers['User-Agent']='LIVEON asset library (pluguz.pt)'
url='https://mint.gg/free-3d-models/png/collection/food-and-drinks'
robots=session.get('https://mint.gg/robots.txt',timeout=20)
from urllib.robotparser import RobotFileParser
rp=RobotFileParser();rp.parse(robots.text.splitlines())
assert rp.can_fetch(session.headers['User-Agent'],url),'Robots policy disallows collection'
response=session.get(url,timeout=30);response.raise_for_status()
soup=BeautifulSoup(response.text,'html.parser')
assert 'CC0' in soup.get_text(),'License not found'
links=set()
for a in soup.find_all('a',href=True):
    href=urljoin(url,a['href'])
    if href.split('?')[0].lower().endswith('.png') and ('download' in a.get_text(' ',strip=True).lower() or a.has_attr('download')):
        links.add(href)
print('Discovered explicit PNG download links:',len(links))
assert links,'No explicit download links found; inspect collection manually'
from concurrent.futures import ThreadPoolExecutor
known={a['id'] for a in manifest}
def acquire(link):
    key='mint-'+hashlib.sha256(link.encode()).hexdigest()[:16]
    if key in known: return None
    try:
        if not rp.can_fetch(session.headers['User-Agent'],link) and urlparse(link).netloc=='mint.gg': return None
        with requests.get(link,headers=dict(session.headers),timeout=20,stream=True) as res:
            res.raise_for_status()
            raw=bytearray()
            for chunk in res.iter_content(65536):
                raw.extend(chunk)
                if len(raw)>12000000: raise ValueError('Asset too large')
        im=Image.open(BytesIO(raw))
        if 'A' not in im.getbands(): return None
        im=im.convert('RGBA')
        if im.getchannel('A').getextrema()[0]==255: return None
        if min(im.size)<1000: return None
        width,height=im.size
        im.thumbnail((4096,4096))
        out=root/'ranch-hook'/'cutouts'/(key+'.webp');out.parent.mkdir(parents=True,exist_ok=True)
        im.save(out,quality=88)
        record=dict(id=key,category='ranch-hook',kind='cutout',file=str(out.relative_to(root)),license='CC0-1.0',source=url,download=link,sha256=hashlib.sha256(out.read_bytes()).hexdigest(),review='pending',width=width,height=height)
        time.sleep(1)
        return record
    except Exception as e: print(key,repr(e))
with ThreadPoolExecutor(max_workers=3) as pool:
    for record in pool.map(acquire,sorted(links)):
        if record: manifest.append(record)
p.write_text(json.dumps(manifest,indent=2))
assert any(a.get('kind')=='cutout' for a in manifest),'No cutouts imported'
print('Catalog total',len(manifest))
