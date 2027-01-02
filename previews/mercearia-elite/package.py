from pathlib import Path
import json,re,shutil,html,os,subprocess
root=Path(__file__).resolve().parents[2]
src=Path(__file__).parent
dst=root/'dist/mercearia-elite'
dst.mkdir(parents=True,exist_ok=True)
media=dst/'media';media.mkdir(exist_ok=True)
from PIL import Image, ImageOps
from hashlib import sha256
from cutouts import extract_sheet, validate_cutout

generated=media/'generated'
generated.mkdir(exist_ok=True)
original=b''.join((src/'batches/lote-01'/f'{i:02d}.part').read_bytes() for i in range(13))
assert sha256(original).hexdigest()=='e53e0da8f914d7961ea0b0747b58909428b711c911566166b0187e1294bf8f5e'
extract_sheet(original, [
    'arroz-pato', 'bac-bras', 'alheira',
    'pudim', 'mousse', 'quiche',
    'caril-frango', 'tosta-atum', 'cheesecake-fatia',
], generated, legacy=True)
# Reuse approved library images without new generations.
from PIL import ImageDraw,ImageFilter,ImageChops
scone=Image.open(root/'previews/juju-primeiro-gole/site/media/alpha/scone-de-compota-e-manteiga.webp').convert('RGBA')
w,h=scone.size
mask=Image.new('L',scone.size,0)
ImageDraw.Draw(mask).polygon([(round(x*w/512),round(y*h/320)) for x,y in [(0,80),(165,67),(211,81),(246,104),(271,135),(295,174),(310,217),(309,260),(280,300),(230,320),(0,320)]],fill=255)
scone.putalpha(ImageChops.multiply(scone.getchannel('A'),mask.filter(ImageFilter.GaussianBlur(.7))))
scone=scone.crop(scone.getchannel('A').getbbox());scone.save(generated/'scone.webp',quality=92,method=4)
# Two slices of garlic bread from the approved generic grill collection.
garlic=Image.open(root/'templates/liveon-generic/assets/churrascaria/churrascaria/churrascaria-07.png').convert('RGBA')
garlic.save(generated/'pao-alho.webp',quality=92,method=4)

rows=json.loads((src/'menu.json').read_text(encoding='utf-8'))
assert len(rows)>=90 and len({p['id'] for p in rows})==len(rows)
sources={'generated':generated,'release':src/'imported/release','beach':root/'previews/beach-pizza/refinamento/site/menu-media','mcafe':root/'previews/m-cafe-rev03/site/media','lidia':root/'previews/lidia-picoas/site/media','brasita':root/'previews/brasita/catalog-assets','import':src/'imported'}
def copy_cutout(source, target, id_):
    with Image.open(source) as source_image:
        image = source_image.convert('RGBA')
    try:
        validate_cutout(image, id_)
    except ValueError:
        alpha = image.getchannel('A')
        transparent, peak = alpha.getextrema()
        if transparent != 0 or peak < 230:
            raise ValueError(f"{id_}: invalid catalog alpha {transparent, peak}")
        image = image.crop(alpha.getbbox())
        image.thumbnail((992, 992), Image.Resampling.LANCZOS)
        alpha = image.getchannel('A')
        peak = alpha.getextrema()[1]
        if peak < 255:
            image.putalpha(alpha.point(lambda value: round(value * 255 / peak)))
        image = ImageOps.expand(image, border=16, fill=(0, 0, 0, 0))
        validate_cutout(image, id_)
        image.save(target, quality=94, alpha_quality=100, method=5)
    else:
        shutil.copy2(source, target)
    with Image.open(target) as packed:
        validate_cutout(packed, id_)


for p in rows:
    photo=p.pop('photo')
    if photo:
        group,name=photo.split(':')
        source=sources[group]/(name+'.webp')
        assert source.is_file(),source
        filename=p['id']+'.webp'
        copy_cutout(source,media/filename,p['id'])
        p['source']='media/'+filename
        p['hasPhoto']=True
    else:
        p['source']='media/sem-fotografia.svg'
        p['hasPhoto']=False
    p['extra']=['',0]
    price_source = p.get('priceSource', 'house' if p['offer'] else 'delivery')
    p['desc'] += ' · Preço publicado pela casa.' if price_source == 'house' else ' · Preço de referência Uber Eats.'
    if p['offer']:
        p['desc'] += ' Imagem representativa do menu do dia.'
assert all(isinstance(p['price'],int) and p['price']>0 for p in rows)
(media/'sem-fotografia.svg').write_text('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 480"><g fill="none" stroke="#709b88" stroke-width="2"><circle cx="320" cy="214" r="118" stroke-dasharray="2 12"/><circle cx="320" cy="214" r="99"/></g><g fill="#203c35" font-family="Arial,sans-serif" text-anchor="middle" font-weight="800"><text x="320" y="205" font-size="29" letter-spacing="3">MERCEARIA</text><text x="320" y="253" font-size="68" letter-spacing="-2">ELITE</text><text x="320" y="363" font-size="15" font-weight="400" letter-spacing="1">FOTOGRAFIA A CONFIRMAR</text></g></svg>',encoding='utf-8')
h=(root/'previews/liveon-generic/index.html').read_text(encoding='utf-8')
def replace(old,new):
    global h
    assert old in h,old[:120]
    h=h.replace(old,new,1)
a=h.index('const ACERVO=')
b=h.index('const PROFILES=',a)
h=h[:a]+'const ACERVO='+json.dumps({'pastelaria':{'label':'Mercearia Elite','items':rows}},ensure_ascii=False)+';\n'+h[b:]
replace("const requestedProfile=new URLSearchParams(location.search).get('nicho');","const requestedProfile='pastelaria';")
a=h.index('const P=(ACERVO[')
b=h.index('const picker=',a)
h=h[:a]+'const P=ACERVO.pastelaria.items;\n'+h[b:]
a=h.index("if(PROFILES[profileKey]){const back=")
b=h.index("const root=",a)
h=h[:a]+h[b:]
replace("const art=[P[0],P[2]||P[0],P[0]];", "const art=['arroz-pato','cheesecake-fatia','galao'].map(id=>P.find(p=>p.id===id)||P[0]);")
replace("if(PROFILES[profileKey]){$('nichePicker').remove();intro.hidden=true;}", """if(PROFILES[profileKey]){
  $('nichePicker').remove();
  intro.hidden=true;
  if(!location.hash&&!reduced&&!storage.load('intro-seen',false)){
    storage.save('intro-seen',true);
    requestAnimationFrame(()=>{openIntro();setTimeout(closeIntro,4400)});
  }
}""")
h=h.replace('Enviar pedido pelo WhatsApp','Simular envio do pedido')
h=h.replace('Pedido preparado para o WhatsApp','Talão da seleção · Demonstração')
h=h.replace('MARCA','MERCEARIA ELITE').replace('liveon-generic-','mercearia-elite-v1-')
h=h.replace("document.title='LIVEON · '+profile[0]","document.title='Mercearia Elite — Catálogo'")
h=h.replace('Liveon X — menu','Mercearia Elite — início').replace('· Seleção X','· São Pedro do Estoril').replace('Referência selecionada','Seleção').replace('Fotografia de produto · Catálogo demonstrativo','Imagem ilustrativa · Demonstração PLUGUZ')
replace('cp.append(name,price);',"const description=document.createElement('span');description.className='elite-card-desc';description.textContent=p.desc.split(' · Preço')[0];cp.append(name,description,price);tile.dataset.photo=String(p.hasPhoto);")
replace("stage.dataset.kind=p.category;","stage.dataset.kind=p.category;stage.dataset.photo=String(p.hasPhoto);document.querySelector('.detail-note').textContent=p.hasPhoto?'Imagem ilustrativa do acervo LIVEON':'Fotografia do produto a confirmar';")
replace("const palettes={","const palettes={'Doçaria':['#e6d9c4','#628f8a'],'Bolos inteiros':['#f3e5ce','#87afa2'],'Pequeno-almoço':['#e2efe0','#7ca895'],'Menu do dia':['#d8e6d5','#6a9691'],'Salgados e entradas':['#e8e4d3','#85a49b'],'Tostas XL':['#f0e2c7','#97b4a1'],'Pratos da casa':['#e1ead5','#82a398'],'Cafetaria':['#e6e3d8','#7fa59d'],")
replace('>Ofertas</button>','>Menu do dia</button>')
h=h.replace("view==='offers'?'Ofertas'","view==='offers'?'Menu do dia'")
h=h.replace('preço base','preço de referência').replace('Referência visual · preço ilustrativo','Preço publicado')
h=h.replace('Demonstração de conceito · Preços ilustrativos','Demonstração independente PLUGUZ · Imagens ilustrativas; preços de delivery sujeitos a confirmação')
h=h.replace("subtitle:' · Pedido personalizado',demo:true","subtitle:'São Pedro do Estoril · Seleção demonstrativa',demo:true")
h=h.replace("let mode=storage.load('mode','Recolha');","let mode='Recolha';")
h=h.replace("document.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>setMode(b.dataset.mode));setMode(mode);","document.querySelectorAll('[data-mode]').forEach(b=>{b.onclick=()=>setMode(b.dataset.mode);if(b.dataset.mode==='Entrega')b.hidden=true;});setMode(mode);")
replace('<section class="workbench" aria-label="Experiência do produto">','<section class="elite-intro"><div><p class="elite-eyebrow">SÃO PEDRO DO ESTORIL · DESDE A MANHÃ ATÉ AO LANCHE</p><h2>O sabor de <em>casa.</em></h2><p>Pequenos-almoços, almoços e doçaria artesanal. Escolhe o que te apetece.</p></div><a class="elite-daily" href="#ementa" id="elite-daily"><small>ALMOÇO DURANTE A SEMANA</small><strong>12,50 €</strong><span>Menu do dia</span></a></section><section class="workbench" aria-label="Experiência do produto">')
replace('<section class="explorer" aria-label="Explorar o catálogo">','<section class="explorer" id="ementa" aria-label="Explorar o catálogo">')
replace('<footer class="footer">','<section class="elite-visit"><div><p class="elite-eyebrow">A TUA MERCEARIA</p><h2>Encontramo-nos<br>em São Pedro.</h2><p>Rua Dom Afonso de Albuquerque 255, São Pedro do Estoril</p><p>Terça a sábado: 09h–19h30 · Domingo e segunda: 09h–18h</p></div><div class="elite-contact"><a href="tel:+351917647300">917 647 300</a><a href="https://restaurante.covermanager.com/mercearia-elite/">Reservas oficiais</a><a href="https://www.instagram.com/mercearia.elite/">Instagram</a><a href="https://merceariaelite.eatbu.com/?lang=pt">Site oficial</a><a href="https://www.ubereats.com/pt/store/mercearia-elite/DxPa6D-HTR6nqDazkNUBww">Carta e preços de delivery</a><a href="https://cdn.website.dish.co/media/1d/3f/9976607/O-nosso-Menu.pdf">Ementa oficial (PDF)</a><a href="creditos.html">Créditos das imagens</a></div></section><footer class="footer">')
replace("window.liveonX={","document.getElementById('elite-daily').addEventListener('click',()=>{document.querySelector('[data-view=offers]').click();});\nwindow.liveonX={")
replace('</head>','<meta name="robots" content="noindex"><meta name="description" content="Mercearia Elite, catálogo demonstrativo LIVEON por PLUGUZ."><style>'+ (src/'brand.css').read_text(encoding='utf-8')+'</style></head>')
(dst/'index.html').write_text(h,encoding='utf-8')
fonts=root/'previews/brasita/fonts'
if fonts.is_dir():shutil.copytree(fonts,dst/'fonts',dirs_exist_ok=True)
source_notes = json.loads((src/'asset-sources.json').read_text(encoding='utf-8'))
citations = []
for article in rows:
    photo = source_notes['photos'].get(article['id'])
    if photo:
        citations.append('<li><a href="' + html.escape(photo['url'], quote=True) + '">' +
                         html.escape(article['name']) + '</a> — ' +
                         html.escape(photo['attribution']) + '</li>')
(dst/'creditos.html').write_text(
    '<!doctype html><html lang="pt-PT"><meta charset="utf-8"><meta name="viewport" content="width=device-width">'
    '<meta name="robots" content="noindex"><title>Créditos · Mercearia Elite</title>'
    '<body><main><h1>Créditos das imagens</h1><p>As imagens do catálogo são ilustrativas.</p>'
    '<ul>' + ''.join(citations) + '</ul><p><a href="./">Voltar à ementa</a></p></main></body></html>',
    encoding='utf-8',
)
(dst/'version.json').write_text(json.dumps({'revision':os.environ.get('GITHUB_SHA','local'),'items':len(rows),'illustrated':sum(p['hasPhoto'] for p in rows)}))
assert 'const requestedProfile=\'pastelaria\'' in h and 'const P=ACERVO.pastelaria.items' in h
assert 'const back=' not in h and 'id="menuTray"' in h
assert len(rows) == 94 and len({p['category'] for p in rows}) == 14
assert all(p['hasPhoto'] and (dst/p['source']).is_file() for p in rows)
for i,match in enumerate(re.finditer(r'<script(?:\s[^>]*)?>([\s\S]*?)</script>',h)):
    temp=dst/f'.qa-script-{i}.js'
    temp.write_text(match.group(1),encoding='utf-8')
    try:subprocess.run(['node','--check',str(temp)],check=True)
    finally:temp.unlink()
print(f'Mercearia Elite: {len(rows)} artigos, {len(set(p["category"] for p in rows))} categorias, {sum(p["hasPhoto"] for p in rows)} imagens reutilizadas, JavaScript validado.')
