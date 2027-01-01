'use strict';

(() => {
  const opening = document.querySelector('.montra');
  if (document.body.classList.contains('direct-menu')) return;
  const canvas = document.getElementById('rev06-stage');
  const art = document.getElementById('montra-art');
  const pages = document.getElementById('montra-pages');
  const pause = document.getElementById('montra-pause');
  const product = document.getElementById('montra-product');
  const description = document.getElementById('montra-ingredients');
  const heading = document.getElementById('film-title');
  const cta = document.getElementById('montra-cta');
  const ingredients = ['pomegranate','orange','mint','ice'];
  const catalogue = new Map(jujuCatalogue.flatMap(group => group.items.map(item => [item.id,item])));
  const scenes = [
    {id:'juju-the-juice',tail:'The Juice',tone:'#290a25',light:'#b22349',accent:'#ffd1a9',ingredients},
    {id:'pink-therapy',tail:'Therapy',tone:'#391126',light:'#a34665',accent:'#ffcfdd',ingredients:['pitaya','coconut','ice']},
    {id:'green-please',tail:'Please!',tone:'#142e23',light:'#4f7530',accent:'#e1e7ac',ingredients:['kiwi','ice']},
    {id:'sun-kissed',tail:'Kissed',tone:'#4a2017',light:'#ca6b22',accent:'#ffe2a5',ingredients:['orange','ice']},
    {id:'smart-berry',tail:'Berry',tone:'#25152e',light:'#713e86',accent:'#edccfb',ingredients:['ice']},
    {id:'bee-tropical',tail:'Tropical',tone:'#412318',light:'#af6423',accent:'#f7d88e',ingredients:['mint','ice']},
    {id:'cold-brew-latte',tail:'Latte',tone:'#30211f',light:'#865431',accent:'#f8d3ad',ingredients:['ice']},
    {id:'summer-glow',tail:'Glow',tone:'#4c2516',light:'#d37a29',accent:'#ffe1a3',ingredients:['orange','ice']},
  ];
  const composition = [
    ['summer-glow',-47,11,.59,-15,1],['bee-tropical',-38,3,.68,-12,2],['green-please',-28,3,.77,-11,3],['pink-therapy',-15,0,.91,-7,4],
    ['juju-the-juice',0,-2,1.08,-1,7],['sun-kissed',16,0,.91,9,5],['smart-berry',30,4,.78,11,4],['cold-brew-latte',43,6,.68,13,3],
  ];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let active = 0;
  let touch;
  let frame = 0;
  let motion = [0,0];

  function asset(id,className) {
    const image = new Image();
    image.alt = '';
    image.className = className;
    image.decoding = 'async';
    image.draggable = false;
    image.src = 'media/alpha/'+id+'.webp';
    return image;
  }
  function cup(id,x,y,scale,angle,depth,order=0) {
    const image=asset(id,'montra-cup');
    const drift = x < 0 ? -1 : 1;
    const distance = Math.min(24, Math.round(Math.abs(x)*.48)+5);
    image.style.cssText = [
      '--x:'+x+'%', '--y:'+y+'%', '--scale:'+scale, '--angle:'+angle+'deg', '--depth:'+depth,
      '--drift-x:'+distance*drift+'px', '--drift-y:'+(12+order%3*7)+'px',
      '--tilt:'+(x === 0 ? 2 : drift*5)+'deg',
      '--tempo:'+(2.05+order%4*.28)+'s', '--phase:'+(-order*.21)+'s',
      '--unfold-delay:'+Math.abs(order-4)*55+'ms',
    ].join(';');
    return image;
  }
  const ensemble=composition.map((args,index)=>cup(...args,index));
  const shared=ingredients.map((id,i)=>asset(id,'montra-fruit fruit-'+i));

  function render(index,dir=0) {
    active=(index+scenes.length+1)%(scenes.length+1);
    const scene=scenes[active-1];
    const artItems=scene?[cup(scene.id,0,-1,1,-5,4),...scene.ingredients.map((id,i)=>asset(id,'montra-fruit fruit-'+i))]:[...ensemble,...shared];
    art.replaceChildren(...artItems);
    art.dataset.single=String(Boolean(scene));
    for (const [key,value] of Object.entries(scene||scenes[0])) {
      if(['tone','light','accent'].includes(key)) opening.style.setProperty('--'+key,value);
    }
    const item=catalogue.get(scene?.id||'juju-the-juice');
    const tail=scene?.tail||'gole.';
    const name=scene?item.name.slice(0,item.name.length-tail.length).replace(/[-, ]+$/,'').trim():'Primeiro';
    const italic=document.createElement('em');
    italic.textContent=tail;
    heading.replaceChildren(document.createTextNode(name),document.createElement('br'),italic);
    product.textContent=item.name;
    product.dataset.details=item.id;
    description.textContent=item.desc;
    cta.dataset.stageProduct=item.id;
    pages.querySelectorAll('button').forEach((button,i)=>button.setAttribute('aria-current',String(i===active)));
    pose(0,0);
    if(dir && !reduced.matches && !opening.hasAttribute('data-motion-paused')){
      art.getAnimations().filter(a=>!a.id).forEach(a=>a.cancel());
      art.animate([{opacity:.35,translate:(dir*36)+'px 5px'},{opacity:1,translate:'0px 0px'}],{duration:320,easing:'cubic-bezier(.16,1,.3,1)'});
    }
  }

  function pose(dx,dy) {
    if(reduced.matches || opening.hasAttribute('data-motion-paused'))return;
    motion=[dx,dy];
    if(frame)return;
    frame=requestAnimationFrame(()=>{
      frame=0;
      const [x,y,,rotation]=LiveonSensory.motion(motion[0],motion[1],canvas.clientWidth,'liquid');
      art.style.transform='translate3d('+x*.32+'px,'+y*.8+'px,0) rotate('+rotation*.21+'deg)';
    });
  }

  ['Todas as bebidas',...scenes.map(scene=>catalogue.get(scene.id).name)].forEach((name,index)=>{
    const button=document.createElement('button');
    button.type='button';
    button.setAttribute('aria-label',name);
    button.addEventListener('click',()=>render(index,index>=active?1:-1));
    pages.append(button);
  });
  pause.hidden = false;
  pause.addEventListener('click', () => {
    const paused = opening.toggleAttribute('data-motion-paused');
    pause.setAttribute('aria-pressed', String(paused));
    if (paused) {
      cancelAnimationFrame(frame);
      frame = 0;
      art.style.removeProperty('transform');
    }
  });
  const visibility=new IntersectionObserver(([entry])=>opening.toggleAttribute('data-playing',entry.isIntersecting),{threshold:.12});
  visibility.observe(opening);
  canvas.addEventListener('pointerdown',event=>{
    if(!event.isPrimary||event.button!==0)return;
    touch=[event.pointerId,event.clientX,event.clientY];
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener('pointermove',event=>{
    if(touch?.[0]===event.pointerId)pose(event.clientX-touch[1],event.clientY-touch[2]);
  });
  canvas.addEventListener('pointerup',event=>{
    if(touch?.[0]!==event.pointerId)return;
    const dx=event.clientX-touch[1],dy=event.clientY-touch[2];
    touch=undefined;
    pose(0,0);
    if(Math.abs(dx)>39 && Math.abs(dx)>Math.abs(dy)*1.2)render(active+(dx<0?1:-1),dx<0?1:-1);
  });
  canvas.addEventListener('pointercancel',()=>{touch=undefined;pose(0,0);});
  canvas.addEventListener('keydown',event=>{
    if(!['ArrowLeft','ArrowRight'].includes(event.key))return;
    event.preventDefault();
    const dir=event.key==='ArrowRight'?1:-1;
    render(active+dir,dir);
  });
  render(0);
})();
