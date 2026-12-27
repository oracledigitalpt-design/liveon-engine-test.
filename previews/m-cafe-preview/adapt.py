from pathlib import Path
import json,re
from PIL import Image,ImageDraw,ImageFont
p=Path('dist/m-cafe-preview')
f=p/'index.html'
s=f.read_text().replace('Take A Break','M CAFÉ').replace('TAKE A<br>BREAK','M<br>CAFÉ').replace('A pausa<br><em>perfeita.</em>','Plant powered.<br><em>Slow living.</em>').replace('Panquecas, café e tempo à mesa.','Brunch vegetal, café e tempo à mesa.').replace('https://linktr.ee/takeabreakcarcavelos','https://linktr.ee/hello.cafem').replace('https://drive.google.com/file/d/1jv91FIyn9HvYhhgai9mU1gpGm46ip3oa/view?usp=sharing','https://linktr.ee/hello.cafem').replace('Preços da ementa oficial. Imagens ilustrativas. Pedidos em demonstração.','Seleção da ementa fornecida. Imagens ilustrativas de conceito, não fotografias do M CAFÉ. Pedidos em demonstração.').replace('Demonstração independente · NINEBOOT | LIVEON','Conceito independente · Original by PLUGUZ').replace('v=1','v=mc3')
f.write_text(s)
f=p/'app.js'
s=f.read_text().replace('take-a-break-cart-v1','m-cafe-cart-v1').replace('Take A Break','M CAFÉ').replace('v=1','v=mc3')
f.write_text(s)
f=p/'products.js'
f.write_text("""export const products=[{id:'pancakes',name:'What a Choc',word:'Brunch',category:'Brunch',description:'Panquecas vegan de banana e chocolate, tahini, limão, agave e crumble de cacau e avelã. Imagem de conceito.',cents:1300},{id:'latte',name:'Latte',word:'Coffee',category:'Café',description:'Café 100% arábica. Imagem de conceito.',cents:420}];export const scenes=[{product:products[0],headline:'Brunch',line:'Plant powered',pieces:['berries','raspberry']},{product:products[1],headline:'Coffee',line:'Slow living',pieces:[]}];""")
sections=json.loads("[[\"Season specials\",[[\"hummus\",\"Spicy Hummus\",800],[\"waffle\",\"Waffeeling Sweet\",1300],[\"breakfast-bagel\",\"Breakfast Bagel\",1050],[\"salad\",\"Salad Bowl\",1500],[\"pizza\",\"Back to Black\",1450],[\"sagu\",\"Sagu\",800]]],[\"Brunch\",[[\"toast\",\"Kind of a Toast\",1450],[\"eggs\",\"Eggs-tra Blessed\",1250],[\"taco\",\"Let's Taco About It\",1300],[\"bagel\",\"Bagel Salty\",1050],[\"sweet\",\"Sweet & Cheesy\",1300],[\"chia\",\"Chia Rise\",1100],[\"waffle-salty\",\"Waffeeling Salty\",1350],[\"avo\",\"Avo Lover\",1250],[\"nest\",\"Eggs Nest\",1300],[\"choc\",\"What a Choc\",1300],[\"pear\",\"Pearfect Match\",1350],[\"acai\",\"Açaí (is) Parfait\",1100]]],[\"Almoço e snacks\",[[\"say-cheese\",\"Say Cheese\",850],[\"melt\",\"Melt My Heart\",850],[\"lupine\",\"Lupine Smash\",800],[\"stick\",\"Stick With You\",750],[\"bean\",\"How You Bean\",800],[\"soup\",\"Sopa do dia\",350],[\"daily\",\"Prato da semana\",1400],[\"pasta\",\"Pasta Bowl\",1450],[\"nam\",\"Ñam Bun\",1400],[\"vegan\",\"Vegan Bowl\",1550],[\"mburger\",\"M-Burger\",1480],[\"bboy\",\"B-Boy\",1480],[\"cozy\",\"Cozy Pasta\",1600],[\"veggie-board\",\"Veggie Board\",2800],[\"vegan-board\",\"Vegan Board\",2800]]],[\"Take a Break\",[[\"kick\",\"Kick Start\",1050],[\"yo\",\"Yo Morning\",820],[\"oats\",\"Almond Croissant Oats\",750]]],[\"Café e bebidas\",[[\"espresso\",\"Espresso\",150],[\"latte\",\"Latte\",420],[\"matcha\",\"Matcha Latte\",550],[\"golden\",\"Golden Latte\",550],[\"chai\",\"Chai Latte\",550],[\"date\",\"Date Latte\",620],[\"salted\",\"Salted Caramel Matcha\",620],[\"pumpkin\",\"Pumpkin Spice Latte\",650],[\"charcoal\",\"Charcoal Latte\",650],[\"sunrise\",\"Sunrise, Sunrise\",700],[\"good\",\"Good Mood\",700],[\"monkey\",\"Monkey Business\",700],[\"juice\",\"Sumo do dia\",450],[\"green\",\"Sumo Verde\",600],[\"lemon\",\"Lemon-aid\",500],[\"tea\",\"Hidrata Tea\",300]]]]")
(p/'full-menu.js').write_text('export const menuSections='+json.dumps([dict(name=n,items=[dict(id=i,name=l,cents=c) for i,l,c in rows]) for n,rows in sections],ensure_ascii=False)+'; export const menuItems=menuSections.flatMap(s=>s.items);')
# Align featured IDs with cart entries
f=p/'full-menu.js'
s=f.read_text().replace('"id": "choc"','"id": "pancakes"').replace('"id": "salad"','"id": "tartare"').replace('"id": "mburger"','"id": "burger"')
f.write_text(s)
f=p/'style.css'
s=f.read_text().replace('#153b32','#254348').replace('#fff7e7','#fff4ed').replace('#b9e2cd','#ffb6ce')
s+='\n.intro::before{background:linear-gradient(90deg,#254348f5,#25434880,transparent),linear-gradient(0deg,#254348bb,transparent 35%)} .scene[data-art="pancakes"]{background:#ffb6ce;color:#254348}.scene[data-art="latte"]{background:#dce7bd;color:#254348}.brand img{border-radius:0}.filled{background:#254348;color:#fff4ed}'
f.write_text(s)
f=p/'manifest.webmanifest'
s=json.loads(f.read_text());s.update(name='M CAFÉ — conceito LIVEON',short_name='M CAFÉ',background_color='#254348',theme_color='#254348');f.write_text(json.dumps(s))
f=p/'sw.js';f.write_text(f.read_text().replace('take-a-break-','m-cafe-').replace('v=1','v=mc3'))
for size,name in [(192,'icon-192.png'),(512,'icon-512.png'),(192,'brand.webp')]:
 im=Image.new('RGB',(size,size),'#dce7bd');d=ImageDraw.Draw(im);font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',int(size*.55));d.text((size/2,size/2),'M',font=font,fill='#254348',anchor='mm');im.save(p/'assets'/name)
(p/'version.json').write_text(json.dumps({'revision':'mc3'}))
assert 'Take A Break' not in (p/'index.html').read_text()
(p/'products.js').write_text("""export const products=[{id:'pancakes',name:'Brunch doce',word:'Brunch',category:'Brunch',description:'Sugestão visual de apresentação da carta.',cents:1300},{id:'tartare',name:'Salad Bowl',word:'Fresh',category:'Almoço',description:'Imagem ilustrativa de composição gastronómica.',cents:1500},{id:'latte',name:'Latte',word:'Coffee',category:'Café',description:'Imagem ilustrativa de café de especialidade.',cents:420},{id:'burger',name:'M-Burger',word:'Lunch',category:'Almoço',description:'Imagem ilustrativa de apresentação.',cents:1480}];export const scenes=[{product:products[0],headline:'Brunch',line:'Plant powered',pieces:['berries','raspberry']},{product:products[1],headline:'Fresh',line:'Good food, good mood',pieces:['avocado','sprouts']},{product:products[2],headline:'Coffee',line:'Slow living',pieces:['beet','ginger']}];""")
sections=json.loads("[[\"Season specials\",[[\"hummus\",\"Spicy Hummus\",800],[\"waffle\",\"Waffeeling Sweet\",1300],[\"breakfast-bagel\",\"Breakfast Bagel\",1050],[\"salad\",\"Salad Bowl\",1500],[\"pizza\",\"Back to Black\",1450],[\"sagu\",\"Sagu\",800]]],[\"Brunch\",[[\"toast\",\"Kind of a Toast\",1450],[\"eggs\",\"Eggs-tra Blessed\",1250],[\"taco\",\"Let's Taco About It\",1300],[\"bagel\",\"Bagel Salty\",1050],[\"sweet\",\"Sweet & Cheesy\",1300],[\"chia\",\"Chia Rise\",1100],[\"waffle-salty\",\"Waffeeling Salty\",1350],[\"avo\",\"Avo Lover\",1250],[\"nest\",\"Eggs Nest\",1300],[\"choc\",\"What a Choc\",1300],[\"pear\",\"Pearfect Match\",1350],[\"acai\",\"Açaí (is) Parfait\",1100]]],[\"Almoço e snacks\",[[\"say-cheese\",\"Say Cheese\",850],[\"melt\",\"Melt My Heart\",850],[\"lupine\",\"Lupine Smash\",800],[\"stick\",\"Stick With You\",750],[\"bean\",\"How You Bean\",800],[\"soup\",\"Sopa do dia\",350],[\"daily\",\"Prato da semana\",1400],[\"pasta\",\"Pasta Bowl\",1450],[\"nam\",\"Ñam Bun\",1400],[\"vegan\",\"Vegan Bowl\",1550],[\"mburger\",\"M-Burger\",1480],[\"bboy\",\"B-Boy\",1480],[\"cozy\",\"Cozy Pasta\",1600],[\"veggie-board\",\"Veggie Board\",2800],[\"vegan-board\",\"Vegan Board\",2800]]],[\"Take a Break\",[[\"kick\",\"Kick Start\",1050],[\"yo\",\"Yo Morning\",820],[\"oats\",\"Almond Croissant Oats\",750]]],[\"Café e bebidas\",[[\"espresso\",\"Espresso\",150],[\"latte\",\"Latte\",420],[\"matcha\",\"Matcha Latte\",550],[\"golden\",\"Golden Latte\",550],[\"chai\",\"Chai Latte\",550],[\"date\",\"Date Latte\",620],[\"salted\",\"Salted Caramel Matcha\",620],[\"pumpkin\",\"Pumpkin Spice Latte\",650],[\"charcoal\",\"Charcoal Latte\",650],[\"sunrise\",\"Sunrise, Sunrise\",700],[\"good\",\"Good Mood\",700],[\"monkey\",\"Monkey Business\",700],[\"juice\",\"Sumo do dia\",450],[\"green\",\"Sumo Verde\",600],[\"lemon\",\"Lemon-aid\",500],[\"tea\",\"Hidrata Tea\",300]]]]")
(p/'full-menu.js').write_text('export const menuSections='+json.dumps([dict(name=n,items=[dict(id=i,name=l,cents=c) for i,l,c in rows]) for n,rows in sections],ensure_ascii=False)+'; export const menuItems=menuSections.flatMap(s=>s.items);')
# Align featured IDs with cart entries
f=p/'full-menu.js'
s=f.read_text().replace('"id": "choc"','"id": "pancakes"')
f.write_text(s)
f=p/'style.css'
s=f.read_text().replace('#153b32','#254348').replace('#fff7e7','#fff4ed').replace('#b9e2cd','#ffb6ce')
s+='\n.intro::before{background:linear-gradient(90deg,#254348f5,#25434880,transparent),linear-gradient(0deg,#254348bb,transparent 35%)} .scene[data-art="pancakes"]{background:#ffb6ce;color:#254348}.scene[data-art="latte"]{background:#dce7bd;color:#254348}.brand img{border-radius:0}.filled{background:#254348;color:#fff4ed}'
f.write_text(s)
f=p/'manifest.webmanifest'
s=json.loads(f.read_text());s.update(name='M CAFÉ — conceito LIVEON',short_name='M CAFÉ',background_color='#254348',theme_color='#254348');f.write_text(json.dumps(s))
f=p/'sw.js';f.write_text(f.read_text().replace('take-a-break-','m-cafe-').replace('v=1','v=mc3'))
for size,name in [(192,'icon-192.png'),(512,'icon-512.png'),(192,'brand.webp')]:
 im=Image.new('RGB',(size,size),'#dce7bd');d=ImageDraw.Draw(im);font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',int(size*.55));d.text((size/2,size/2),'M',font=font,fill='#254348',anchor='mm');im.save(p/'assets'/name)
(p/'version.json').write_text(json.dumps({'revision':'mc3'}))
assert 'Take A Break' not in (p/'index.html').read_text()

# Add a visual editorial gallery using the full inherited photography bank.
f=p/'index.html'
s=f.read_text().replace('<div id="full-menu-categories"></div>','''<div class="visual-menu"><h3>À mesa, sem pressa.</h3><div class="visual-rail">'''+''.join('<figure><img loading="lazy" src="./assets/'+asset+'.webp" alt="Imagem ilustrativa"><figcaption>'+label+'</figcaption></figure>' for asset,label in [('pancakes','Brunch'),('tartare','Fresh & green'),('latte','Coffee moments'),('burger','Lunch')])+'''</div><p>Fotografia de conceito. A produção visual final será adaptada à carta do estabelecimento.</p></div><div id="full-menu-categories"></div>''')
f.write_text(s)
f=p/'style.css'
f.write_text(f.read_text()+"""
.visual-menu{margin:3rem 0}.visual-menu h3{font:500 clamp(38px,7vw,100px)/1 var(--display);letter-spacing:-.06em}.visual-rail{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(230px,32%);gap:20px;overflow-x:auto;scroll-snap-type:x mandatory;padding:10px 0 24px}.visual-rail figure{margin:0;scroll-snap-align:start;background:#f8d5df;padding:16px;color:#254348}.visual-rail figure:nth-child(even){background:#e2e8c9}.visual-rail img{width:100%;height:clamp(180px,30vw,360px);object-fit:contain}.visual-rail figcaption{font:500 28px var(--display)}@media(max-width:600px){.visual-rail{grid-auto-columns:78%}}
""")

# Preserve the original cart module contract and guarantee every featured ID resolves.
f=p/'full-menu.js'
f.write_text("import { products } from './products.js?v=mc3';\n"+f.read_text()+"\nfor (const product of products) { if (!menuSections.some(section => section.items.some(item => item.id === product.id))) { let section = menuSections.find(section => section.name === product.category); if (!section) { section = {name: product.category, items: []}; menuSections.push(section); } section.items.push(product); } }\nexport const menuItems = menuSections.flatMap(({items}) => items);\n")
