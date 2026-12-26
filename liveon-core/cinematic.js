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
