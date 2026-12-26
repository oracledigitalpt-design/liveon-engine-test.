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
cat > runtime/cinematic.js <<'JS'
import * as THREE from './vendor/three.module.js';
const gsap = window.gsap;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const hero = document.querySelector('header');
const stage = document.createElement('canvas');
stage.className = 'cinematic-stage';
stage.setAttribute('aria-hidden','true');
hero.prepend(stage);
let renderer;
try {
  renderer = new THREE.WebGLRenderer({canvas:stage,alpha:true,antialias:true});
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42,1,.1,100);
  camera.position.z = 7;
  const material = new THREE.MeshStandardMaterial({color:getComputedStyle(document.documentElement).getPropertyValue('--accent').trim(),metalness:.65,roughness:.32});
  const mesh = new THREE.Mesh(new THREE.TorusGeometry(1.45,.22,32,96),material);
  mesh.rotation.set(.5,.4,.2);
  scene.add(mesh,new THREE.HemisphereLight(0xffffff,0x222222,2));
  const light = new THREE.DirectionalLight(0xffffff,3);
  light.position.set(3,4,5); scene.add(light);
  const draw = () => renderer.render(scene,camera);
  const resize = () => { const w=hero.clientWidth,h=hero.clientHeight; renderer.setPixelRatio(Math.min(devicePixelRatio,1.5)); renderer.setSize(w,h,false); camera.aspect=w/h; camera.updateProjectionMatrix(); draw(); };
  new ResizeObserver(resize).observe(hero); resize();
  if (!calm) hero.addEventListener('pointermove',e=>{ const b=hero.getBoundingClientRect(); gsap.to(mesh.rotation,{x:.5+(e.clientY-b.top)/b.height*.4,y:.4+(e.clientX-b.left)/b.width*.5,duration:.65,overwrite:true,onUpdate:draw}); });
  stage.dataset.renderer='three';
} catch(e) { stage.remove(); hero.dataset.renderer='css-fallback'; }
if (!calm) gsap.fromTo(hero.querySelector('h1'),{opacity:0,y:24},{opacity:1,y:0,duration:.7,ease:'power2.out',clearProps:'transform,opacity'});
hero.dataset.motion='gsap';
JS
cat >> runtime/engine.css <<'CSS'
.cinematic-stage{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;opacity:.5}
header{isolation:isolate;overflow:hidden}
header p{position:relative;z-index:1}
CSS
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

