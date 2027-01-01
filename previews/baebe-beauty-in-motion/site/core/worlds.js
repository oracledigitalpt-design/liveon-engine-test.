import { asset, worlds } from '../catalog.js?v=2.4';

const direction = {
  makeup: {props:['rev02-brush','rev02-powder'], views:[['Violeta','makeup'],['Coral','coral'],['Ameixa','evening']]},
  hair: {props:['rev02-hair','rev02-gloss'], views:[['Ondas','rev02-muse'],['Caracóis','rev02-ringlets'],['Liso','rev02-straight']]},
  nails: {props:['rev02-lacquer','rev02-gel'], views:[['Vinho','berry'],['Madrepérola','rev02-pearl'],['Lilás','rev02-lilac'],['Vermelho','red']]},
  face: {props:['rev02-water','rev02-cream'], views:[['Luminosidade','face'],['Massagem facial','sculpt']]},
  body: {props:['rev02-gel','rev02-cream'], views:[['Boost','body'],['Relaxamento','relax']]}
};
const cutouts = /^(rev02-|berry|rose|red)/;
export function isCutout(id){return cutouts.test(id);}

export function mountWorlds(openLab, respond) {
  const tabs = document.querySelector('#world-tabs');
  const stage = document.querySelector('#world-stage');
  const art = document.querySelector('#world-art');
  const views = document.querySelector('#world-views');
  const labLink = document.querySelector('#world-lab');
  let current = 0;
  let view = 0;
  let pointer = null;
  let renderId = 0;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  tabs.innerHTML = worlds.map((world,i)=>`<button type="button" data-world-tab="${i}">${world.title}</button>`).join('');

  function render() {
    const world = worlds[current];
    const scene = direction[world.id];
    const image = scene.views[view][1];
    const first = art.querySelector('.world-photo');
    const id = ++renderId;
    const photo = new Image();
    photo.className = 'world-photo' + (isCutout(image) ? ' world-cutout' : ' world-portrait');
    photo.alt = '';
    photo.draggable = false;
    photo.decoding = 'async';
    photo.loading = 'eager';
    photo.onerror = () => { if (photo.dataset.fallback) return; photo.dataset.fallback = '1'; photo.src = asset(world.art === image ? 'hero' : world.art); };
    photo.src = asset(image);
    const applyArt = () => {
      if (id !== renderId) return;
      art.innerHTML = '<div class="world-orbit"></div>';
      art.append(photo);
      for (const [i, source] of scene.props.entries()) {
        const prop = new Image();
        prop.className = 'world-prop' + (i ? ' prop-secondary' : '');
        prop.alt = '';
        prop.draggable = false;
        prop.src = asset(source);
        art.append(prop);
      }
    };
    applyArt();
    stage.dataset.world = world.id;
    document.querySelector('#world-type').textContent = world.title;
    document.querySelector('#world-category').textContent = world.title;
    document.querySelector('#world-headline').textContent = world.headline;
    document.querySelector('#world-description').textContent = world.intro;
    tabs.querySelectorAll('button').forEach((button,i)=>button.setAttribute('aria-pressed',String(i===current)));
    views.innerHTML = scene.views.map(([name],i)=>`<button type="button" data-world-view="${i}" aria-pressed="${i===view}">${name}</button>`).join('');
  }

  function select(index, restoreFocus = false) {
    if (index===view) return;
    view=index;
    render();
    if (restoreFocus) views.querySelector(`[data-world-view="${view}"]`).focus({preventScroll:true});
    respond();
  }
  tabs.addEventListener('click',event=>{
    const button=event.target.closest('button');
    if (!button || current===Number(button.dataset.worldTab)) return;
    current=Number(button.dataset.worldTab);
    view=0;
    render();
    respond();
  });
  views.addEventListener('click',event=>{
    const button=event.target.closest('button');
    if (button) select(Number(button.dataset.worldView),true);
  });
  labLink.addEventListener('click',()=>openLab(worlds[current].id, direction[worlds[current].id].views[view][1]));
  stage.addEventListener('pointerdown',event=>{
    if(event.target.closest('button,a'))return;
    pointer={id:event.pointerId,x:event.clientX,y:event.clientY};
  },{passive:true});
  stage.addEventListener('pointermove',event=>{
    if(reduce.matches)return;
    const rect=stage.getBoundingClientRect();
    const x=pointer?.id===event.pointerId ? event.clientX-pointer.x : (event.clientX-rect.left-rect.width/2)*.24;
    const y=event.clientY-rect.top-rect.height/2;
    if(pointer || event.pointerType==='mouse'){
      stage.style.setProperty('--pointer-x',Math.max(-20,Math.min(20,x*.25))+'px');
      stage.style.setProperty('--pointer-y',Math.max(-12,Math.min(12,y*.05))+'px');
    }
  },{passive:true});
  const reset = ()=>{
    pointer=null;
    stage.style.setProperty('--pointer-x','0px');
    stage.style.setProperty('--pointer-y','0px');
  };
  stage.addEventListener('pointerup',event=>{
    if(pointer?.id===event.pointerId){
      const dx=event.clientX-pointer.x, dy=event.clientY-pointer.y;
      if(Math.abs(dx)>50 && Math.abs(dx)>Math.abs(dy)*1.3){
        const list=direction[worlds[current].id].views;
        select((view+(dx<0?1:-1)+list.length)%list.length);
      }
    }
    reset();
  });
  stage.addEventListener('pointercancel',reset);
  stage.addEventListener('pointerleave',reset);
  render();
}
