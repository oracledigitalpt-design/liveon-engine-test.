from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
import json, shutil
dist=Path("dist")
source=Path("previews/liveon-x")
target=dist/"liveon-x"
target.mkdir(parents=True,exist_ok=True)
assets=target/"assets";assets.mkdir(exist_ok=True)
thumbs=target/"thumbs";thumbs.mkdir(exist_ok=True)
fonts=target/"fonts";fonts.mkdir(exist_ok=True)
shutil.copy2(dist/"bruto/fonts/dm-sans-latin-wght-normal.woff2",fonts/"dm-sans-latin-wght-normal.woff2")
ingredients=target/"ingredients";ingredients.mkdir(exist_ok=True)
for name in ("mozzarella","pepperoni"):
    shutil.copy2(dist/"food"/(name+".webp"),ingredients/(name+".webp"))
products=json.loads((source/"products.json").read_text())
for row in products:
    slug,path=row[0],row[4]
    with Image.open(dist/path) as im:
        im=im.convert("RGBA")
        bbox=im.getchannel("A").point(lambda x:255 if x>16 else 0).getbbox()
        assert bbox, path
        im=im.crop(bbox);im.thumbnail((900,900),Image.Resampling.LANCZOS)
        im.save(assets/(slug+".webp"),"WEBP",quality=86,method=5)
        assert (assets/(slug+".webp")).stat().st_size>1000
        im.thumbnail((260,260),Image.Resampling.LANCZOS)
        im.save(thumbs/(slug+".webp"),"WEBP",quality=78,method=4)
shutil.copy2(source/"index.html",target/"index.html")
for size in (192,512):
    im=Image.new("RGB",(size,size),"#efede7")
    d=ImageDraw.Draw(im);f=ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",int(size*.25))
    d.text((size/2,size/2),"LX",font=f,fill="#252722",anchor="mm")
    im.save(target/f"icon-{size}.png")
(target/"manifest.webmanifest").write_text(json.dumps({"name":"LIVEON X","short_name":"LIVEON X","start_url":"./","scope":"./","display":"standalone","background_color":"#efede7","theme_color":"#efede7","icons":[{"src":f"icon-{s}.png","sizes":f"{s}x{s}","type":"image/png"} for s in (192,512)]}))
p=target/"index.html";p.write_text(p.read_text().replace("</head>",'<link rel="manifest" href="manifest.webmanifest"><link rel="apple-touch-icon" href="icon-192.png"></head>'))
old=dist/"crave-pizza"
old_paths=[x.relative_to(old) for x in old.rglob("*.html")] if old.exists() else []
if old.exists():shutil.rmtree(old)
shutil.copytree(target,old)
for rel in set(old_paths+[Path("photo/index.html"),Path("photo/intro.html"),Path("photo/builder.html"),Path("catalog.html"),Path("spatial-experience-r9.html"),Path("spatial-experience-r10.html")]):
    if rel==Path("index.html"):continue
    dest=old/rel;dest.parent.mkdir(parents=True,exist_ok=True)
    href="../"*len(rel.parent.parts)+"index.html"
    dest.write_text(f'<!doctype html><html lang="pt-PT"><head><meta charset="utf-8"><meta http-equiv="refresh" content="0;url={href}"><title>LIVEON X</title></head><body><a href="{href}">Abrir LIVEON X</a><script>location.replace("{href}")</script></body></html>')
assert len(list(assets.glob("*.webp")))==len(products)
print(f"Published {len(products)} independently optimized products; isolated replacement of CRAVE test entry.")
