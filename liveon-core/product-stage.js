export function mountProductStage(root, assets, gsap) {
  if (!root || !assets.length || !gsap) return;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  let index=0,start=null,ctx;
  const image=document.createElement('img'); image.alt=''; image.draggable=false;
  const label=document.createElement('span'); label.setAttribute('aria-live','polite');
  const controls=document.createElement('div');
  function sound(){try{ctx ||= new AudioContext();ctx.resume();const o=ctx.createOscillator(),g=ctx.createGain();o.frequency.setValueAtTime(190,ctx.currentTime);o.frequency.exponentialRampToValueAtTime(90,ctx.currentTime+.12);g.gain.setValueAtTime(.025,ctx.currentTime);g.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+.15);o.connect(g).connect(ctx.destination);o.start();o.stop(ctx.currentTime+.16)}catch{}}
  function show(step=0){index=(index+step+assets.length)%assets.length;const a=assets[index];image.src=a.src;image.alt=a.alt||a.title||'';label.textContent=a.title||'';if(!reduced)gsap.fromTo(image,{x:step*45,opacity:.35},{x:0,opacity:1,duration:.45,overwrite:true});if(step)sound()}
  for(const [name,step] of [['Anterior',-1],['Seguinte',1]]){const b=document.createElement('button');b.type='button';b.textContent=name;b.onclick=()=>show(step);controls.append(b)}
  root.classList.add('liveon-product-stage');root.append(image,label,controls);
  root.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;start=e.clientX;root.setPointerCapture(e.pointerId)});
  root.addEventListener('pointerup',e=>{if(start!==null&&Math.abs(e.clientX-start)>35)show(e.clientX<start?1:-1);start=null});
  root.addEventListener('pointercancel',()=>start=null);show();
}
