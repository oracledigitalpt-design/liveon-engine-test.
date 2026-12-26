#!/usr/bin/env bash
set -euo pipefail
npm install --save-exact gsap@3.13.0 three@0.180.0
pip install pillow
mkdir -p runtime/vendor
cp node_modules/gsap/dist/gsap.min.js runtime/vendor/
cp node_modules/three/build/three.module.js node_modules/three/build/three.core.js runtime/vendor/
cp node_modules/gsap/package.json runtime/vendor/gsap-package.json
cp node_modules/gsap/README.md runtime/vendor/gsap-README.md
head -c 1200 node_modules/gsap/dist/gsap.min.js
echo
cp node_modules/three/LICENSE runtime/vendor/three-LICENSE.txt
cp ../liveon-core/cinematic.js runtime/cinematic.js
cat ../liveon-core/cinematic.css >> runtime/engine.css
python - <<'PY'
from pathlib import Path
p=Path('src/build.js')
s=p.read_text().replace('copyFileSync }','copyFileSync, cpSync }')
s=s.replace('<script type="module" src="engine.js">','<script src="vendor/gsap.min.js"></script><script type="module" src="cinematic.js"></script><script type="module" src="engine.js">')
s=s.replace("['engine.js','engine.css','commerce.js']","['engine.js','engine.css','commerce.js','cinematic.js']")
s=s.replace("  return [`dist/", "  cpSync('runtime/vendor', `dist/${name}/vendor`, {recursive:true});\n  return [`dist/")
p.write_text(s)
PY
node --check runtime/cinematic.js
node --check src/build.js


cp ../liveon-core/product-stage.js runtime/product-stage.js
mkdir -p assets/input assets/prepared
python ../liveon-core/vision.py assets/input assets/prepared
python -m py_compile ../liveon-core/vision.py
node --check runtime/product-stage.js

# Demonstration fixture, not customer photography.
python - <<'PY'
from PIL import Image,ImageDraw
from pathlib import Path
p=Path('assets/input')
if not any(p.iterdir()):
    for i,c in enumerate(('#bc9465','#778e87')):
        im=Image.new('RGB',(800,800),'#222222')
        d=ImageDraw.Draw(im);d.rounded_rectangle((230,100,570,700),radius=80,fill=c)
        im.save(p/f'demo-{i}.png')
PY
python ../liveon-core/vision.py assets/input assets/prepared
cat >> runtime/cinematic.js <<'JS'
import {mountProductStage} from './product-stage.js';
const manifest=await fetch('./assets/manifest.json').then(r=>{if(!r.ok)throw Error('Missing asset manifest');return r.json()});
const product=document.createElement('section');
product.setAttribute('aria-label','Apresentação de produtos');
hero.after(product);
mountProductStage(product,manifest.map(a=>({src:'./assets/'+a.file,title:a.source,alt:a.source})),gsap);
JS
cat >> runtime/engine.css <<'CSS'
.liveon-product-stage{position:relative;display:grid;justify-items:center;gap:1rem;padding:2rem;touch-action:pan-y}
.liveon-product-stage img{width:min(70vw,420px);height:300px;object-fit:contain}
.liveon-product-stage button{margin:.5rem;padding:.7rem 1rem}
CSS
