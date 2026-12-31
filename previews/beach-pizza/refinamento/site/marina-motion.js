(() => {
  const cover = document.querySelector('#bp-cover');
  const art = cover.querySelector('.bp-cover-art');
  const canvas = cover.querySelector('.marina-water');
  const context = canvas.getContext('2d');
  if (!context) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const particles = Array.from({length:36}, (_,i) => [
    (i * 73 % 181) / 181, (i * 97 % 139) / 139, .5 + (i * 13 % 11) * .14
  ]);
  let width = 1, height = 1, ratio = 1, frame = 0, last = 0;
  let x = 0, y = 0, targetX = 0, targetY = 0;

  function resize() {
    width = cover.clientWidth;
    height = cover.clientHeight;
    ratio = Math.min(devicePixelRatio || 1, 1.4);
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    wake();
  }
  function wake() {
    if (!frame && !document.hidden) frame = requestAnimationFrame(draw);
  }
  function draw(now) {
    frame = 0;
    if (cover.inert || document.hidden) return;
    if (!reduced.matches && now-last < 32) { wake(); return; }
    last = now;
    x += (targetX-x) * .13;
    y += (targetY-y) * .13;
    const time = reduced.matches ? 0 : now * .001;
    const wind = reduced.matches ? 0 : Math.sin(time*.74);
    art.style.setProperty('--marina-x', (reduced.matches ? 0 : x) + 'px');
    art.style.setProperty('--marina-y', (reduced.matches ? 0 : y) + 'px');
    art.style.setProperty('--marina-wind',wind.toFixed(3));
    cover.style.setProperty('--sun-x',(65+x*.31)+'%');
    context.setTransform(ratio,0,0,ratio,0,0);
    context.clearRect(0,0,width,height);
    for(const [u,v,r] of particles) {
      const px = (u + Math.sin(time*.41+v*20)*.012) * width;
      const py = (.23 + v*.63 + Math.sin(time*.31+u*24)*.014) * height;
      const strength = .12 + .22*(1+Math.sin(time*1.12+u*29));
      context.fillStyle = 'rgba(255,215,164,'+strength.toFixed(2)+')';
      context.fillRect(px,py,r*(1+v*5),Math.max(.7,r*.55));
    }
    if (!reduced.matches) wake();
  }
  cover.addEventListener('pointermove', ({clientX,clientY}) => {
    if (reduced.matches) return;
    const bounds = cover.getBoundingClientRect();
    targetX = (clientX-bounds.left-width*.5) / width * 45;
    targetY = (clientY-bounds.top-height*.5) / height * 26;
    wake();
  },{passive:true});
  for(const name of ['pointerleave','pointerup','pointercancel']) cover.addEventListener(name,()=>{
    targetX = targetY = 0;
  },{passive:true});
  new MutationObserver(wake).observe(cover,{attributes:true,attributeFilter:['inert']});
  new ResizeObserver(resize).observe(cover);
  reduced.addEventListener('change',wake);
  document.addEventListener('visibilitychange',wake);
  resize();
})();
