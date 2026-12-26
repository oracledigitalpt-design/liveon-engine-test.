#!/usr/bin/env python3
"""Local photo preparation: orientation, bounded size, color and WebP."""
import sys,json,os
from pathlib import Path
from PIL import Image,ImageOps,ImageEnhance
src,dst=map(Path,sys.argv[1:3])
dst.mkdir(parents=True,exist_ok=True)
manifest=[]
segment=os.environ.get('LIVEON_SEGMENT')=='1'
if segment:
    from rembg import remove,new_session
    session=new_session('u2netp')
for p in sorted(src.glob('*')):
    if p.suffix.lower() not in {'.jpg','.jpeg','.png','.webp'}: continue
    with Image.open(p) as raw:
        im=ImageOps.exif_transpose(raw)
        if min(im.size)<480: raise ValueError(f'Insufficient resolution: {p}')
        im=im.convert('RGBA' if 'A' in im.getbands() else 'RGB')
        im.thumbnail((1800,1800),Image.Resampling.LANCZOS)
        im=ImageEnhance.Color(im).enhance(1.04)
        if segment:
            im=remove(im,session=session)
            coverage=sum(im.getchannel('A').histogram()[128:])/(im.width*im.height)
            if not .06 < coverage < .94: raise ValueError(f'Unusable mask: {p}')
        out=dst/(p.stem+'.webp')
        im.save(out,quality=86,method=6)
        manifest.append(dict(source=p.name,file=out.name,width=im.width,height=im.height,bytes=out.stat().st_size))
(dst/'manifest.json').write_text(json.dumps(manifest,indent=2))
