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
