import * as THREE from './vendor/three.module.js';
import { gsap } from './vendor/gsap/index.js';
const host=document.querySelector('[data-scene="2"] .photo'), img=host.querySelector('img');
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const diag=window.fornoVivo={ready:false,active:false,step:0,depth:false,errors:[],revision:THREE.REVISION,gsap:gsap.version};
const controls=document.createElement('div');controls.className='forno-controls';
controls.innerHTML='<button type="button" id="fvBack">Recuar</button><button type="button" id="fvStep">Avançar</button><button type="button" id="fvTilt">Inclinação</button><button type="button" id="fvSound" aria-pressed="false">Som</button><button type="button" id="fvCompare" aria-pressed="false">Foto original</button>';
host.append(controls);const canvas=document.createElement('canvas');canvas.className='forno-canvas';canvas.setAttribute('aria-label','Forno vivo: toca para avançar, arrasta para olhar');host.append(canvas);
const clamp=THREE.MathUtils.clamp;const state={x:0,y:0,z:0}, tilt={x:0,y:0};let original=false,renderer,scene,camera,mat,raf=0,ctx,gain,muted=true,drag=null,orientation=false;
function audio(on){if(!on){if(gain)gain.gain.setTargetAtTime(0,ctx.currentTime,.12);return}try{if(!ctx){ctx=new (window.AudioContext||window.webkitAudioContext)();const len=ctx.sampleRate*3,b=ctx.createBuffer(1,len,ctx.sampleRate),a=b.getChannelData(0);let v=0;for(let i=0;i<len;i++){v=.97*v+.03*(Math.random()*2-1);a[i]=v*2+(Math.random()<.0007?(Math.random()-.5)*.8:0)}const source=ctx.createBufferSource();source.buffer=b;source.loop=true;const filter=ctx.createBiquadFilter();filter.type='lowpass';filter.frequency.value=720;gain=ctx.createGain();gain.gain.value=0;source.connect(filter).connect(gain).connect(ctx.destination);source.start()}ctx.resume().catch(()=>{});gain.gain.setTargetAtTime(.09,ctx.currentTime,.2)}catch(e){diag.errors.push('audio: '+e.message)}}
function setSound(on){muted=!on;controls.querySelector('#fvSound').setAttribute('aria-pressed',String(on));audio(on&&diag.active&&!original)}
let userGesture=false;function gesture(){if(!userGesture){userGesture=true;setSound(true)}}
function step(n){gesture();diag.step=clamp(diag.step+n,0,3);gsap.to(state,{z:diag.step*.035,duration:reduced?0:.65,ease:'power2.inOut',overwrite:true});}
controls.querySelector('#fvBack').onclick=()=>step(-1);controls.querySelector('#fvStep').onclick=()=>step(1);
controls.querySelector('#fvSound').onclick=()=>{userGesture=true;setSound(muted)};
controls.querySelector('#fvCompare').onclick=()=>{original=!original;canvas.hidden=original;controls.querySelector('#fvCompare').setAttribute('aria-pressed',String(original));visibility()};
controls.querySelector('#fvTilt').onclick=async()=>{try{if(typeof DeviceOrientationEvent==='undefined')throw Error('Indisponível neste dispositivo');if(typeof DeviceOrientationEvent.requestPermission==='function'&&await DeviceOrientationEvent.requestPermission()!=='granted')throw Error('Permissão não concedida');orientation=!orientation;controls.querySelector('#fvTilt').setAttribute('aria-pressed',String(orientation));if(!orientation){tilt.x=tilt.y=0}}catch(e){controls.querySelector('#fvTilt').textContent='Inclinação indisponível'}};
addEventListener('deviceorientation',e=>{if(orientation&&diag.active){tilt.x=clamp((e.gamma||0)*.0004,-.014,.014);tilt.y=clamp(((e.beta||0)-45)*.0003,-.012,.012)}},{passive:true});
canvas.addEventListener('pointerdown',e=>{if(!diag.ready)return;gesture();canvas.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY,a:state.x,b:state.y,m:false}});
canvas.addEventListener('pointermove',e=>{if(!drag)return;let dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(Math.hypot(dx,dy)>6)drag.m=true;if(drag.m){state.x=clamp(drag.a-dx*.00018,-.045,.045);state.y=clamp(drag.b+dy*.00018,-.025,.025)}});
canvas.addEventListener('pointerup',e=>{if(!drag)return;const d=drag;drag=null;if(!d.m){const r=canvas.getBoundingClientRect(),u=(e.clientX-r.left)/r.width,v=(e.clientY-r.top)/r.height;if(v>.60||(u>.40&&u<.91&&v>.25&&v<.47))step(1)}});canvas.addEventListener('pointercancel',()=>drag=null);
function draw(){if(!diag.ready||!diag.active||original)return;let w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;if(canvas.width!==Math.round(w*renderer.getPixelRatio())||canvas.height!==Math.round(h*renderer.getPixelRatio()))renderer.setSize(w,h,false);camera.position.set(clamp(state.x+tilt.x,-.05,.05),clamp(state.y+tilt.y,-.03,.03),state.z*-1);camera.lookAt(camera.position.x*.35,camera.position.y*.35,-2);camera.updateMatrixWorld();mat.uniforms.time.value=reduced?0:performance.now()/1000;renderer.render(scene,camera);diag.frames=(diag.frames||0)+1}
function tick(){raf=0;if(!diag.active||original||document.hidden)return;draw();raf=requestAnimationFrame(tick)}
function visibility(){diag.active=document.querySelector('#experience').dataset.zone==='2';audio(!muted&&diag.active&&!original&&!document.hidden);if(diag.active&&!original&&!document.hidden&&!raf)raf=requestAnimationFrame(tick);if((!diag.active||original||document.hidden)&&raf){cancelAnimationFrame(raf);raf=0}}
new MutationObserver(visibility).observe(document.querySelector('#experience'),{attributes:true,attributeFilter:['data-zone']});document.addEventListener('visibilitychange',visibility);
const vertex='varying vec3 worldPos; void main(){vec4 p=modelMatrix*vec4(position,1.);worldPos=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}';
const fragment= `uniform sampler2D photo;uniform mat4 projector;uniform float time;varying vec3 worldPos;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
void main(){vec4 q=projector*vec4(worldPos,1.);vec2 uv=clamp(q.xy/q.w*.5+.5,vec2(.001),vec2(.999));vec2 p=vec2(uv.x,1.-uv.y);
float arch=1.-smoothstep(.88,1.,length((p-vec2(.652,.375))/vec2(.19,.095)));
float bottom=1.-smoothstep(.413,.433,p.y);float mask=arch*bottom;
vec2 warp=vec2(sin(p.y*83.+time*3.)*.0014,sin(p.x*71.-time*2.7)*.001)*mask;
vec3 c=texture2D(photo,clamp(uv+warp,vec2(.001),vec2(.999))).rgb;
float hot=smoothstep(.15,.55,c.r-c.b)*smoothstep(.18,.67,c.r);
c+=mask*hot*(.017*sin(time*5.+p.y*47.)+.009*sin(time*9.))*vec3(1.,.53,.1);
vec2 sp=vec2(p.x*115.,p.y*100.+time*1.6);vec2 id=floor(sp),f=fract(sp);float spark=(1.-smoothstep(.035,.12,length(f-vec2(hash(id),.5))))*step(.975,hash(id+17.))*mask;
c+=spark*vec3(.8,.35,.08);float vap=mask*(.5+.5*sin(p.y*150.+sin(p.x*43.)+time*1.3));c=mix(c,vec3(.48,.37,.27),vap*.014);gl_FragColor=vec4(clamp(c,0.,1.),1.);}`;
async function init(){try{
const texture=await new THREE.TextureLoader().loadAsync('assets/forno.webp');texture.colorSpace=THREE.NoColorSpace;texture.minFilter=THREE.LinearFilter;texture.magFilter=THREE.LinearFilter;texture.generateMipmaps=false;
const d=new Image();d.src='assets/forno-depth.png';await d.decode();const dc=document.createElement('canvas');dc.width=d.width;dc.height=d.height;const dcx=dc.getContext('2d',{willReadFrequently:true});dcx.drawImage(d,0,0);const data=dcx.getImageData(0,0,d.width,d.height).data;
diag.depth=true;renderer=new THREE.WebGLRenderer({canvas,antialias:false,alpha:false,powerPreference:'low-power'});renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.toneMapping=THREE.NoToneMapping;renderer.outputColorSpace=THREE.SRGBColorSpace;
scene=new THREE.Scene();camera=new THREE.PerspectiveCamera(48,2/3,.1,10);camera.position.set(0,0,0);camera.lookAt(0,0,-2);camera.updateMatrixWorld();
const projector=new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
mat=new THREE.ShaderMaterial({uniforms:{photo:{value:texture},projector:{value:projector},time:{value:0}},vertexShader:vertex,fragmentShader:fragment,side:THREE.DoubleSide,toneMapped:false});
const grid=new THREE.PlaneGeometry(2,2,128,192),p=grid.attributes.position;
const tangent=Math.tan(24*Math.PI/180);
function dist(u,v){const ix=clamp(Math.round(u*(d.width-1)),0,d.width-1),iy=clamp(Math.round(v*(d.height-1)),0,d.height-1);const depth=data[(iy*d.width+ix)*4]/255;const counter=1-THREE.MathUtils.smoothstep(v,.60,.69);const wall=THREE.MathUtils.smoothstep(v,.60,.69);return clamp(2.40-.90*depth-(1-counter)*.12,1.40,2.4)}
for(let i=0;i<p.count;i++){const nx=p.getX(i),ny=p.getY(i),u=(nx+1)*.5,v=(1-ny)*.5;const z=dist(u,v);p.setXYZ(i,nx*z*tangent*(2/3),ny*z*tangent,-z)}grid.computeBoundingSphere();scene.add(new THREE.Mesh(grid,mat));
diag.vertices=p.count;diag.ready=true;host.classList.add('forno-ready');visibility();
}catch(e){diag.errors.push(e.message);canvas.hidden=true;controls.hidden=true;console.error('Forno Vivo',e)}}init();