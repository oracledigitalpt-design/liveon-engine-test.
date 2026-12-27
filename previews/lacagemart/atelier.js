import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';

const $=id=>document.getElementById(id);
const products=[
 {name:'Capacete',file:'motorcycle-helmet.glb',word:'FORMA.',desc:'Uma superfície. Infinitas interpretações.',label:'Forma e identidade'},
 {name:'Mota',file:'sport-motorcycle-v1-lod0.glb',word:'FORÇA.',desc:'Transforma a matéria em presença.',label:'Movimento e presença'},
 {name:'Jante',file:'wheel.glb',word:'MATÉRIA.',desc:'O detalhe que define o conjunto.',label:'Precisão e detalhe'}
];
const finishes={mate:{roughness:.82,metalness:.06,clearcoat:0},brilho:{roughness:.18,metalness:.12,clearcoat:.85},metal:{roughness:.24,metalness:.8,clearcoat:.6},satin:{roughness:.45,metalness:.23,clearcoat:.25}};
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const storageKey='lacagemart.reborn2';let saved={};
try{saved=JSON.parse(localStorage.getItem(storageKey)||'{}')||{};if(Array.isArray(saved)||typeof saved!=='object')saved={}}catch{}
let renderer,scene,camera,orbit,model,parts=[],active=0,requested=0,generation=0,selected=0,comparison=false,soundOn=true,audio,ready=false,transition=null,filmId=0,filmActive=false,filmMotion=null;
const stage=$('stage'),status=$('status'),ray=new T.Raycaster(),pointer=new T.Vector2(),loader=new GLTFLoader();
function setStatus(s){status.textContent=s}
function showError(s){$('error-message').textContent=s;$('error').hidden=false;setStatus(s);stage.dataset.loading='false'}
function save(){try{localStorage.setItem(storageKey,JSON.stringify(saved))}catch{}}
function edits(){return saved[products[active].file]||{}}
function play(){if(!soundOn)return;try{const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;audio??=new AC();audio.resume().catch(()=>{});const t=audio.currentTime,o=audio.createOscillator(),g=audio.createGain();o.type='sine';o.frequency.setValueAtTime(190,t);o.frequency.exponentialRampToValueAtTime(95,t+.13);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.022,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+.16);o.connect(g).connect(audio.destination);o.start(t);o.stop(t+.17)}catch{}}
function controlsEnabled(v){document.querySelectorAll('.controls button,.controls select,.controls input,[data-view],#spin,#compare,#reset,#photo').forEach(e=>e.disabled=!v)}
function nice(s){return String(s||'').replace(/[_-]+/g,' ').replace(/\s+/g,' ').trim()}
function setPressed(selector,fn){document.querySelectorAll(selector).forEach(b=>b.setAttribute('aria-pressed',String(fn(b))))}
function getEdit(p){const e=edits()[p.key];return e&&typeof e==='object'?e:{}}
function currentPart(){return parts[selected]}
function applyPart(p){const e=getEdit(p),m=p.material,o=p.original;m.copy(o);if(!comparison){if(/^#[0-9a-f]{6}$/i.test(e.color||''))m.color.copy(o.color).lerp(new T.Color(e.color),T.MathUtils.clamp((Number.isFinite(e.intensity)?e.intensity:100)/100,0,1));if(e.texture==='solid')m.map=null;const f=finishes[e.finish];if(f){m.roughness=f.roughness;m.metalness=f.metalness;if('clearcoat'in m){m.clearcoat=f.clearcoat;m.clearcoatRoughness=.15}}}m.needsUpdate=true}
function applyAll(){parts.forEach(applyPart)}
function updateUI(){const p=currentPart();if(!p)return;const e=getEdit(p),c=e.color||('#'+p.original.color.getHexString());$('color').value=c;$('hex').textContent=c.toUpperCase();$('intensity').value=Number.isFinite(e.intensity)?e.intensity:100;$('intensity-value').value=$('intensity').value+'%';setPressed('[data-color]',b=>b.dataset.color.toLowerCase()===c.toLowerCase());setPressed('[data-f]',b=>b.dataset.f===e.finish);setPressed('[data-texture]',b=>b.dataset.texture===(e.texture||'keep'));$('zone').value=String(selected);$('zone-hint').textContent=p.label+' · material selecionado';$('compare').textContent=comparison?'Ver personalizado':'Ver original';$('compare').setAttribute('aria-pressed',String(comparison))}
function change(patch){const p=currentPart();if(!ready||!p)return;const file=products[active].file;saved[file]??={};saved[file][p.key]={...getEdit(p),label:p.label,...patch};comparison=false;applyAll();save();updateUI();updateSummary()}
function disposeModel(obj,oldParts){if(!obj)return;const geos=new Set(),mats=new Set(),textures=new Set();obj.traverse(m=>{if(m.isMesh){geos.add(m.geometry);for(const mat of [].concat(m.material)){mats.add(mat);for(const v of Object.values(mat))if(v?.isTexture)textures.add(v)}}});oldParts.forEach(p=>{mats.add(p.original);mats.add(p.material)});geos.forEach(g=>g.dispose());mats.forEach(m=>m.dispose());textures.forEach(t=>t.dispose())}
function setView(kind,instant=false){if(!ready)return;const factor=(kind==='detail'?2.8:5.5)*Math.max(1,.82/Math.max(.2,camera.aspect));const dir=kind==='bottom'?new T.Vector3(.08,-1,.12):kind==='front'?new T.Vector3(0,.35,1):kind==='side'?new T.Vector3(1,.25,.04):kind==='detail'?new T.Vector3(.65,.25,1):new T.Vector3(1,.45,1.35);dir.normalize().multiplyScalar(factor);orbit.autoRotate=false;setPressed('#spin',()=>false);if(instant||reduce){camera.position.copy(dir);orbit.target.set(0,0,0);orbit.update();transition=null}else transition={start:performance.now(),from:camera.position.clone(),to:dir}}
function fit(g){const box=new T.Box3().setFromObject(g),size=box.getSize(new T.Vector3()),center=box.getCenter(new T.Vector3()),max=Math.max(size.x,size.y,size.z);if(!(max>0&&Number.isFinite(max)))throw Error('Invalid model bounds');const group=new T.Group();group.add(g);g.position.sub(center);group.scale.setScalar(2.85/max);return group}
async function load(i){if(!renderer||!products[i])return;requested=i;const t=++generation;ready=false;controlsEnabled(false);transition=null;orbit.autoRotate=false;setPressed('#spin',()=>false);$('error').hidden=true;stage.dataset.loading='true';setStatus('A carregar '+products[i].name+'…');setPressed('[data-p]',b=>+b.dataset.p===i);
try{const gltf=await loader.loadAsync('./'+products[i].file);if(t!==generation){disposeModel(gltf.scene,[]);return}const next=fit(gltf.scene),newParts=[];let meshIndex=0;
gltf.scene.traverse(mesh=>{if(!mesh.isMesh)return;const index=meshIndex++,src=[].concat(mesh.material);const output=src.map((original,slot)=>{if(!original?.color||!('roughness'in original))return original;const m=original.clone(),key=index+':'+slot,name=nice(mesh.name)||'Peça '+(index+1),mat=nice(original.name)||'Material '+(slot+1);newParts.push({mesh,slot,key,label:name+' / '+mat,material:m,original:original.clone()});return m});mesh.material=Array.isArray(mesh.material)?output:output[0]});
if(model){scene.remove(model);disposeModel(model,parts)}model=next;parts=newParts;active=i;selected=0;comparison=false;scene.add(model);$('zone').replaceChildren(...parts.map((p,j)=>new Option(p.label,String(j))));$('name').textContent=products[i].name+'.';$('word').textContent=products[i].word;$('number').textContent='0'+(i+1)+' / '+products[i].label;$('description').textContent=products[i].desc;ready=true;controlsEnabled(true);if(!parts.length)document.querySelectorAll('.controls button,.controls select,.controls input').forEach(e=>e.disabled=true);applyAll();updateUI();setView('three',true);stage.dataset.loading='false';setStatus(parts.length+' superfícies editáveis · arrasta para rodar');if(!reduce&&!filmActive)stage.animate([{opacity:.15,transform:'scale(.96)'},{opacity:1,transform:'scale(1)'}],{duration:480,easing:'cubic-bezier(.2,.8,.2,1)'});updateSummary();
}catch(e){if(t!==generation)return;console.error(e);ready=Boolean(model);controlsEnabled(ready);setPressed('[data-p]',b=>+b.dataset.p===active);showError('Não foi possível carregar '+products[i].name+'. Verifica a ligação e tenta novamente.')}}

function summaryData(){return products.map(p=>({produto:p.name,superficies:Object.entries(saved[p.file]||{}).map(([zona,e])=>({zona,...e}))})).filter(p=>p.superficies.length)}
function summaryText(){const d=summaryData();if(!d.length)return 'Ainda sem alterações. Escolhe uma peça e personaliza uma superfície.';return d.map(p=>p.produto+'\n'+p.superficies.map(e=>'  '+(e.label||('Superfície '+e.zona))+' · '+[e.color,e.finish,e.texture==='solid'?'lacagem uniforme':null,e.intensity===undefined?null:e.intensity+'%'].filter(Boolean).join(' / ')).join('\n')).join('\n\n')}
function updateSummary(){$('summary').textContent=summaryText()}
function download(data,name,type){const url=URL.createObjectURL(new Blob([data],{type})),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),2000)}
function gotoSummary(){$('summary-section').scrollIntoView({behavior:reduce?'instant':'smooth'});play()}
document.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{play();load(+b.dataset.p)});
$('zone').onchange=()=>{selected=+$('zone').value;updateUI();play()};
$('color').oninput=e=>change({color:e.target.value});
document.querySelectorAll('[data-color]').forEach(b=>b.onclick=()=>{change({color:b.dataset.color});play()});
document.querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>{change({finish:b.dataset.f});play()});
document.querySelectorAll('[data-texture]').forEach(b=>b.onclick=()=>{change({texture:b.dataset.texture});play()});
$('intensity').oninput=e=>{const p=currentPart();if(p)change({color:getEdit(p).color||$('color').value,intensity:+e.target.value})};
$('compare').onclick=()=>{if(!ready)return;comparison=!comparison;applyAll();updateUI();play()};
$('reset').onclick=()=>{if(!ready)return;delete saved[products[active].file];comparison=false;save();applyAll();updateUI();updateSummary();play()};
$('sound').onclick=()=>{soundOn=!soundOn;$('sound').textContent=soundOn?'Som ligado':'Som desligado';$('sound').setAttribute('aria-pressed',String(soundOn));if(soundOn)play()};
document.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>{setView(b.dataset.view);play()});
$('spin').onclick=()=>{if(!ready)return;transition=null;orbit.autoRotate=!orbit.autoRotate;setPressed('#spin',()=>orbit.autoRotate);play()};
$('quote').onclick=gotoSummary;$('summary-link').onclick=gotoSummary;$('retry').onclick=()=>renderer?load(requested):location.reload();
$('export').onclick=()=>{download(JSON.stringify({version:2,configuracao:summaryData()},null,2),'lacagemart-configuracao.json','application/json');$('feedback').textContent='Ficheiro de configuração preparado.';play()};
$('copy').onclick=async()=>{const text='Pedido de orçamento LacagemArt\n'+summaryText()+'\nConfiguração ilustrativa, sujeita a validação.';try{await navigator.clipboard.writeText(text);$('feedback').textContent='Pedido copiado. Podes partilhá-lo com o profissional.'}catch{download(text,'lacagemart-pedido.txt','text/plain');$('feedback').textContent='Pedido guardado em texto.'}play()};
$('photo').onclick=()=>{if(!ready||!renderer)return;renderer.render(scene,camera);renderer.domElement.toBlob(blob=>{if(!blob){$('feedback').textContent='Não foi possível gerar a imagem.';return}const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download='lacagemart-'+products[active].name.toLowerCase()+'.png';a.click();setTimeout(()=>URL.revokeObjectURL(u),2000)},'image/png');play()};
const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));
function endFilm(){filmId++;filmActive=false;filmMotion=null;document.body.classList.remove('film');if(model){model.position.set(0,0,0);model.rotation.set(0,0,0)}if(orbit){orbit.enabled=true;orbit.autoRotate=false}if(ready)setView('three',true);play()}
async function startFilm(){if(!renderer||!orbit||reduce){play();return}const id=++filmId;filmActive=true;document.body.classList.add('film');window.scrollTo(0,0);orbit.enabled=false;play();
for(let i=0;i<products.length;i++){if(id!==filmId)return;$('film-counter').textContent='0'+(i+1)+' / 03';$('film-progress').value=i;await load(i);if(id!==filmId)return;if(!ready||active!==i)continue;const current=model;current.position.x=i%2?2.2:-2.2;current.rotation.y=i%2?-.7:.7;filmMotion={object:current,position:current.position.x,velocity:0,last:0,start:performance.now(),angle:current.rotation.y};play();if(!reduce){$('word').animate([{opacity:0,transform:'translateY(35px)'},{opacity:.57,transform:'translateY(0)'}],{duration:900,easing:'ease-out'});$('name').animate([{opacity:0,transform:'translateX(-22px)'},{opacity:1,transform:'translateX(0)'}],{duration:750,easing:'ease-out'})}await delay(2350);if(id!==filmId)return;$('film-progress').value=i+1}
if(id===filmId){endFilm();await load(0)}}
$('enter').addEventListener('click',startFilm);
$('skip-intro').addEventListener('click',play);
$('skip-film').onclick=endFilm;$('replay').onclick=startFilm;
controlsEnabled(false);updateSummary();
try{
renderer=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:false});renderer.setPixelRatio(Math.min(devicePixelRatio,1.75));renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.15;stage.prepend(renderer.domElement);
scene=new T.Scene();camera=new T.PerspectiveCamera(36,1,.05,60);camera.position.set(3,1.7,5);orbit=new OrbitControls(camera,renderer.domElement);orbit.enableDamping=true;orbit.enablePan=false;orbit.minDistance=2;orbit.maxDistance=10;orbit.autoRotateSpeed=.65;orbit.addEventListener('start',()=>{transition=null;orbit.autoRotate=false;setPressed('#spin',()=>false)});
const pmrem=new T.PMREMGenerator(renderer),room=new RoomEnvironment(),env=pmrem.fromScene(room,.05);scene.environment=env.texture;room.dispose();pmrem.dispose();scene.add(new T.HemisphereLight(0xffffff,0x93918a,1.5));const key=new T.DirectionalLight(0xfff7ea,2.4),rim=new T.DirectionalLight(0xe4eeff,1.5);key.position.set(3,5,4);rim.position.set(-4,2,-3);scene.add(key,rim);
const resize=()=>{const w=stage.clientWidth,h=stage.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();if(ready&&!filmActive&&!transition){const min=5.5*Math.max(1,.82/camera.aspect);if(camera.position.distanceTo(orbit.target)>4.8&&camera.position.distanceTo(orbit.target)<min)camera.position.sub(orbit.target).setLength(min).add(orbit.target)}};new ResizeObserver(resize).observe(stage);resize();
let press=null;renderer.domElement.addEventListener('pointerdown',e=>{press={x:e.clientX,y:e.clientY,id:e.pointerId}});renderer.domElement.addEventListener('pointercancel',()=>press=null);renderer.domElement.addEventListener('pointerup',e=>{if(!press||press.id!==e.pointerId||Math.hypot(e.clientX-press.x,e.clientY-press.y)>8){press=null;return}press=null;if(!ready||!model)return;const b=renderer.domElement.getBoundingClientRect();pointer.set((e.clientX-b.left)/b.width*2-1,-((e.clientY-b.top)/b.height)*2+1);ray.setFromCamera(pointer,camera);const hit=ray.intersectObject(model,true).find(h=>parts.some(p=>p.mesh===h.object&&p.slot===(h.face?.materialIndex||0)));if(hit){const index=parts.findIndex(p=>p.mesh===hit.object&&p.slot===(hit.face?.materialIndex||0));if(index>=0){selected=index;updateUI();play()}}});
renderer.setAnimationLoop(time=>{if(filmMotion&&filmActive&&model===filmMotion.object){const f=filmMotion,dt=Math.min(40,time-f.last||16)/1000;f.last=time;const decay=Math.exp(-14*dt),temp=(f.velocity+14*f.position)*dt;f.velocity=(f.velocity-14*temp)*decay;f.position=(f.position+temp)*decay;model.position.x=f.position;model.rotation.y=f.angle+(time-f.start)*.0004}if(transition){let x=T.MathUtils.clamp((time-transition.start)/550,0,1);camera.position.lerpVectors(transition.from,transition.to,1-Math.pow(1-x,3));if(x===1)transition=null}orbit.update();renderer.render(scene,camera)});
document.addEventListener('visibilitychange',()=>{if(document.hidden){orbit.autoRotate=false;setPressed('#spin',()=>false)}});
load(0);
}catch(e){console.error(e);showError('O dispositivo não conseguiu iniciar a visualização WebGL. A configuração guardada continua disponível.');controlsEnabled(false)}
