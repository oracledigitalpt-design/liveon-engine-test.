const clamp = (x, min, max) => Math.min(max, Math.max(min, x));
const mix = (x, y, t) => x + (y - x) * t;
const fade = x => x * x * (3 - 2 * x);
const qs = (node, query) => [...node.querySelectorAll(query)];

export function mountFilm() {
  const film = document.querySelector('.film');
  const stage = film.querySelector('.film-stage');
  const photograph = stage.querySelector('#room-photograph');
  const media = matchMedia('(max-width: 700px)');
  const photos = [
    {desktop:'jardim.webp',mobile:'jardim-mobile.webp',alt:'Jardim interior do Lídia'},
    {desktop:'sala.webp',mobile:'sala.webp',alt:'Sala do Lídia'},
    {desktop:'esplanada.webp',mobile:'esplanada.webp',alt:'Esplanada do Lídia'}
  ];
  const photoURL = index => new URL('../media/'+photos[index][media.matches?'mobile':'desktop']+'?v=023',import.meta.url).href;
  const preloaded = new Map();
  function preload(index) {
    const url=photoURL(index);
    if(!preloaded.has(url)) {
      const img=new Image();
      img.src=url;
      preloaded.set(url,img);
    }
    return preloaded.get(url);
  }
  let photoRequest=0;
  function showPhoto(index) {
    const token=++photoRequest;
    const candidate=preload(index);
    const apply=()=>{
      if(token!==photoRequest || !candidate.naturalWidth)return;
      photograph.src=candidate.src;
      photograph.alt=photos[index].alt;
      photograph.dataset.scene=String(index);
    };
    if(candidate.complete && candidate.naturalWidth)apply();
    else candidate.addEventListener('load',apply,{once:true});
  }
  photos.forEach((_,i)=>preload(i));
  const plates = qs(stage, '.plate');
  const garnishes = qs(stage, '.garnish');
  const captions = qs(stage, '[data-copy]');
  const choices = qs(stage, '[data-scene]');
  const canvas = stage.querySelector('canvas');
  const context = canvas.getContext('2d');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const mobile = matchMedia('(max-width: 700px)');
  const motes = Array.from({length:28},(_,index) => [
    (index*73 % 181)/181,(index*97 % 139)/139,.4+(index*13 % 11)*.11
  ]);
  let width = 1, height = 1, ratio = 1, start = 0, distance = 1;
  let frame = 0, previous = 0, visible = true, active = 0, manual = 0;
  let px = 0, py = 0, tx = 0, ty = 0;

  function layout() {
    ({width,height} = stage.getBoundingClientRect());
    start = scrollY + film.getBoundingClientRect().top - (parseFloat(getComputedStyle(stage).top) || 0);
    distance = Math.max(1, film.offsetHeight-height);
    ratio = Math.min(devicePixelRatio || 1, 1.4);
    canvas.width = width*ratio;
    canvas.height = height*ratio;
    request();
  }
  function change(index) {
    if (reduced.matches) { manual=index; request(); return; }
    scrollTo({top:start + Math.max(0,distance*index/2-2),behavior:'smooth'});
  }
  function select(index) {
    if (index===active) return;
    active=index;
    stage.dataset.beat=String(index);
    showPhoto(index);
    captions.forEach((element,i) => element.hidden=i!==index);
    choices.forEach((element,i)=>element.setAttribute('aria-pressed',String(i===index)));
  }
  function draw(now) {
    frame=0;
    if (!visible || document.hidden) return;
    if (!reduced.matches && now-previous<31) {request();return;}
    previous=now;
    const p=reduced.matches ? manual : clamp((scrollY-start)/distance*2,0,2);
    const from=Math.min(1, Math.floor(p));
    const t=fade(p-from);
    select(Math.round(p));
    px=mix(px,tx,.14);
    py=mix(py,ty,.14);
    const core=window.LiveonSensory;
    const [x,y]=reduced.matches ? [0,0] : core?.motion(px,py,width,'heavy') || [px,py*.22];
    const clock=reduced.matches ? 0 : now*.001;
    stage.style.setProperty('--x',x+'px');
    stage.style.setProperty('--y',y+'px');
    stage.style.setProperty('--p',p);
    const opacity=index=>index===from ? 1-t : index===from+1 ? t : 0;
    plates.forEach((plate,i)=>{
      const alpha=opacity(i);
      plate.style.opacity=alpha;
      if (alpha<=0) return;
      const wind=reduced.matches ? 0 : Math.sin(clock*.75+i*.8);
      const entry=(i===from ? -.65 : 1) * (1-alpha);
      const lean=i===2?-.4:.55;
      const offset=mobile.matches ? 20 : 80;
      plate.style.transform=`translate3d(${x*.57+entry*offset}px,${y*.67+wind*5+Math.abs(entry)*18}px,0) rotate(${entry*7+wind*lean}deg) scale(${.92+alpha*.08})`;
    });
    garnishes.forEach((piece,i)=>{
      const shift=(i===0?1:-1);
      const flow=reduced.matches ? 0 : Math.sin(clock*.68+i*2);
      const towards=p>1 ? 2-p : 1;
      piece.style.opacity=Math.max(.03,towards*(i===0?.89:1));
      piece.style.transform=`translate3d(${x*(1.7+i*.32)+flow*14+shift*p*25}px,${y*(1.65+i*.43)+flow*10}px,0) rotate(${flow*7+shift*p*8}deg)`;
    });
    if (reduced.matches || !context) return;
    context.setTransform(ratio,0,0,ratio,0,0);
    context.clearRect(0,0,width,height);
    for(const [u,v,r] of motes) {
      const px=(u+Math.sin(clock*.27+v*13)*.022)*width;
      const py=(v*.87+.065+Math.cos(clock*.3+u*19)*.026)*height;
      context.beginPath();
      context.fillStyle='rgba(247,205,151,'+(.105+.2*(.5+.5*Math.sin(clock*.7+u*20)))+')';
      context.arc(px,py,r,0,Math.PI*2);
      context.fill();
    }
    request();
  }
  function request(){if(!frame&&visible&&!document.hidden)frame=requestAnimationFrame(draw);}
  choices.forEach((button,index)=>button.addEventListener('click',()=>change(index)));
  stage.querySelector('#film-next').addEventListener('click',event=>{if(active<2){event.preventDefault();change(active+1);}});
  stage.addEventListener('pointermove', ({clientX,clientY})=>{
    if (reduced.matches) return;
    const box=stage.getBoundingClientRect();
    tx=(clientX-box.left-width/2)/width*48;
    ty=(clientY-box.top-height/2)/height*68;
    request();
  },{passive:true});
  for(const name of ['pointerleave','pointerup','pointercancel'])stage.addEventListener(name,()=>{tx=ty=0;},{passive:true});
  addEventListener('scroll',request,{passive:true});
  addEventListener('resize',layout,{passive:true});
  reduced.addEventListener('change',layout);
  document.addEventListener('visibilitychange',request);
  new ResizeObserver(layout).observe(stage);
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;request();}).observe(film);
  media.addEventListener('change',()=>showPhoto(active));
  showPhoto(0);
  layout();
}
