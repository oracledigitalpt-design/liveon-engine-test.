const poses = {
  // x, y (fractions of the stage), scale, rotation, opacity, depth
  portrait: [[.62,.65,1,0,1,.6],[.48,.61,1.35,-8,0,.7],[.24,.63,.6,-22,0,.5]],
  eye:      [[.44,.55,.72,13,0,.3],[.58,.52,1.02,-8,1,.48],[.64,.52,1.35,-16,0,.47]],
  muse:     [[.77,.65,.7,12,0,.5],[.69,.67,.82,8,0,.6],[.58,.64,1.08,-7,1,.76]],
  brush:    [[.84,.39,1,-17,1,1.3],[.31,.45,1.5,-95,1,1.35],[.06,.61,.8,-145,0,1.3]],
  powder:   [[.36,.63,.97,-7,.9,1.4],[.63,.32,1.8,43,.86,1.26],[.81,.50,1.5,118,0,1.1]],
  lip:      [[.35,.76,.9,12,1,1.2],[.83,.69,1.22,54,1,1.25],[.76,.52,.9,94,.7,1]],
  gloss:    [[.76,.73,.8,-20,.9,1.05],[.79,.73,1.1,19,.78,1.2],[.22,.55,1.4,79,1,1.18]],
  water:    [[.8,.7,.5,39,0,1.15],[.77,.35,.77,33,0,1.28],[.82,.33,1.05,9,.88,1.3]]
};
const palette = [
  [[100,63,224],[31,14,63],[255,144,234]],
  [[247,120,207],[97,23,145],[253,220,140]],
  [[85,68,227],[34,22,82],[252,181,235]]
];
const cap = (value,min,max) => Math.min(max,Math.max(min,value));
const mix = (a,b,t) => a+(b-a)*t;
const ease = t => t*t*(3-2*t);

export function mountFilm(onScene) {
  const film = document.querySelector('.film');
  const stage = document.querySelector('#film-stage');
  const pin = stage.querySelector('.film-media');
  const canvas = document.querySelector('#dust');
  const brush = stage.querySelector('.layer-brush');
  const ctx = canvas.getContext('2d');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const steps = [...stage.querySelectorAll('[data-beat-nav]')];
  const copy = [...stage.querySelectorAll('[data-copy]')];
  const layers = [...stage.querySelectorAll('[data-layer]')].map(el => [el, poses[el.dataset.layer]]);
  const mobile = matchMedia('(max-width: 700px)');
  const motes = Array.from({length:42},(_,i) => ({
    x:((i*73)%181)/181,y:((i*97)%109)/109,r: .55+((i*11)%13)/6, s:i*.45
  }));
  let top = 0, distance = 1, w = 1, h = 1, dpr = 1;
  let p = 0, active = 0, tick = 0, previous = 0, manual = 0, visible = true;
  let targetX = 0, targetY = 0, x = 0, y = 0;
  let dragX = 0, dragY = 0, brushGesture = null;

  function dimensions() {
    ({width:w,height:h} = stage.getBoundingClientRect());
    dpr = Math.min(devicePixelRatio || 1,1.5);
    canvas.width = Math.round(w*dpr);
    canvas.height = Math.round(h*dpr);
    top = Math.max(0,scrollY + film.getBoundingClientRect().top - (parseFloat(getComputedStyle(stage).top) || 0));
    distance = Math.max(1, film.offsetHeight - h);
    request();
  }

  function go(index) {
    if (reduce.matches) { manual = index; request(); return; }
    scrollTo({top:top+Math.max(0,distance*(index/2)-1),behavior:'smooth'});
  }

  function setBeat(index) {
    if (active === index) return;
    if (visible && !reduce.matches) onScene(index-active);
    active = index;
    stage.dataset.beat = String(index);
    copy.forEach((element,i) => element.hidden = i!==index);
    steps.forEach((element,i) => element.setAttribute('aria-pressed',String(i===index)));
  }

  function particles(time,color) {
    if (!ctx) return;
    ctx.setTransform(dpr,0,0,dpr,0,0);
    ctx.clearRect(0,0,w,h);
    ctx.fillStyle = 'rgb('+color.join(' ')+')';
    for (const mote of motes) {
      const ms = time*.001;
      const px = (mote.x + Math.sin(ms*.45+mote.s)*.065 + x*.00032 + p*.031) * w;
      const py = (mote.y + Math.cos(ms*.53+mote.s)*.051 + y*.00022 - p*.023) * h;
      ctx.globalAlpha = .14 + .41*(.5+.5*Math.sin(ms*.8+mote.s));
      ctx.beginPath();
      ctx.ellipse(px,py,mote.r*.78,mote.r*1.1,mote.s+ms*.35,0,Math.PI*2);
      ctx.fill();
    }
  }

  function frame(now) {
    tick = 0;
    if (!visible) return;
    if (now-previous < 30 && !reduce.matches) {request();return;}
    previous = now;
    p = reduce.matches ? manual : cap((scrollY-top)/distance*2,0,2);
    const left = Math.min(1,Math.floor(p));
    const t = ease(p-left);
    const center = Math.round(p);
    setBeat(center);
    x = mix(x,targetX,.15);
    y = mix(y,targetY,.15);
    const [panX,panY] = window.LiveonSensory?.motion(x,y,w) || [x,y*.2];
    const colors = palette[left].map((triplet,i) => triplet.map((c,j) => Math.round(mix(c,palette[left+1][i][j],t))));
    colors.forEach((color,i)=>stage.style.setProperty('--tone'+i,'rgb('+color.join(' ')+')'));
    stage.style.setProperty('--light-x',50+x*.55+'%');
    stage.style.setProperty('--phase',p);
    for (const [el, path] of layers) {
      const a = path[left], b = path[left+1];
      const opacity = mix(a[4],b[4],t);
      if (opacity < .005) {el.style.opacity = 0; continue;}
      const mid = Math.sin(t*Math.PI);
      const depth = mix(a[5],b[5],t);
      const orbit = reduce.matches ? 0 : Math.sin(now*.00105+depth*4)*depth;
      const posX = mix(a[0],b[0],t);
      const posY = mix(a[1],b[1],t);
      const rx = mobile.matches ? .5+(posX-.5)*1.5 : posX;
      const ry = mobile.matches ? .035 : 0;
      const isBrush = el === brush;
      const tx = rx*w + panX*depth + orbit*6 + (isBrush?dragX:0);
      const ty = (posY+ry)*h + panY*depth + orbit*9 - mid*depth*17 +(isBrush?dragY:0);
      const r = mix(a[3],b[3],t) + orbit*2;
      el.style.transform = `translate3d(${tx}px,${ty}px,0) translate(-50%,-50%) rotate(${r}deg) scale(${mix(a[2],b[2],t)})`;
      el.style.opacity = opacity;
    }
    if (!reduce.matches) {particles(now,colors[2]);request();}
    else if (ctx) ctx.clearRect(0,0,canvas.width,canvas.height);
  }

  function request(){if (!tick && visible) tick = requestAnimationFrame(frame);}
  steps.forEach((button,index)=>button.addEventListener('click',()=>go(index)));
  stage.querySelector('#film-next').addEventListener('click',event=>{
    if (active < 2) { event.preventDefault(); go(active+1); }
  });
  pin.addEventListener('pointermove', ({clientX,clientY,pointerType})=>{
    if(reduce.matches || pointerType==='touch')return;
    const rect=stage.getBoundingClientRect();
    targetX=(clientX-rect.left-w/2)*.072;
    targetY=(clientY-rect.top-h/2)*.11;
    request();
  },{passive:true});
  pin.addEventListener('pointerleave',()=>{targetX=targetY=0;});
  stage.addEventListener('pointerdown',event=>{
    if(reduce.matches || event.target.closest('button,a'))return;
    brushGesture={id:event.pointerId,x:event.clientX,y:event.clientY};
  },{passive:true});
  stage.addEventListener('pointermove',event=>{
    if (brushGesture?.id!==event.pointerId)return;
    const dx=event.clientX-brushGesture.x, dy=event.clientY-brushGesture.y;
    if (Math.abs(dx)<Math.abs(dy))return;
    dragX=cap(dx*.57,-85,85); dragY=cap(dy*.22,-28,28);request();
  },{passive:true});
  for (const name of ['pointerup','pointercancel','pointerleave']) stage.addEventListener(name,()=>{
    brushGesture=null;
    dragX=dragY=0;
    request();
  });
  new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting;
    request();
  }).observe(film);
  new ResizeObserver(dimensions).observe(stage);
  reduce.addEventListener('change',dimensions);
  addEventListener('scroll',request,{passive:true});
  dimensions();
}
