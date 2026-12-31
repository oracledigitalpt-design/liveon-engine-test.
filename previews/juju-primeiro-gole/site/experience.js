'use strict';

const featureScenes = [
  {id:'juju-the-juice', category:'signature-juices', label:'Sumos', lines:['JUJU The','Juice.'], tone:'plum', pieces:['pomegranate','orange','mint','ice']},
  {id:'pink-therapy', category:'smoothies', label:'Smoothies', lines:['Pink','Therapy.'], tone:'pink', pieces:['pitaya','coconut','ice']},
  {id:'green-please', category:'juice-bar', label:'Verdes', lines:['Green,','Please!'], tone:'green', pieces:['kiwi','ice']},
  {id:'chicken-teriyaki', category:'bagels', label:'Bagels', lines:['Chicken','Teriyaki.'], tone:'olive', pieces:['avocado','onion']},
  {id:'burrata', category:'sandwiches', label:'Sanduíches', lines:['Burrata.'], tone:'olive', pieces:[]},
  {id:'thai', category:'salad-bar', label:'Saladas', lines:['Thai.'], tone:'orange', pieces:[]},
  {id:'pink-cloud', category:'protein-shakes', label:'Batidos', lines:['Pink','Cloud.'], tone:'pink', pieces:['ice']},
  {id:'brownie-de-chocolate', category:'sweets', label:'Doces', lines:['Brownie de','Chocolate.'], tone:'plum', pieces:[]},
];
const featureItems = window.jujuCatalogue.flatMap(group => group.items);
const showcase = document.querySelector('.showcase');
const camera = showcase.querySelector('.camera');
const art = document.getElementById('floating-food');
const nav = document.getElementById('chapter-nav');
const motionOff = matchMedia('(prefers-reduced-motion: reduce)');
let selectedScene = 0;
let foregroundFrame = 0;
let serial = 0;
let gestureStart;

function chooseScene(index, explicit = true) {
  const definition = featureScenes[index];
  const item = featureItems.find(product => product.id === definition.id);
  if (!item) return;
  selectedScene = index;
  const revision = ++serial;
  if (explicit) showcase.dataset.engaged = 'true';
  showcase.dataset.tone = definition.tone;
  for (const [i, button] of [...nav.children].entries()) {
    button.setAttribute('aria-pressed', String(i === index));
  }
  const lines = heading => heading.flatMap((line, i) => {
    const node = document.createElement(i ? 'em' : 'span');
    node.textContent = line;
    return i ? [document.createElement('br'), node] : [node];
  });
  document.getElementById('feature-name').replaceChildren(...lines(definition.lines));
  document.getElementById('feature-ingredients').textContent = item.desc;
  document.getElementById('feature-product').dataset.product = item.id;
  document.getElementById('feature-menu').href = 'ementa.html?categoria=' + definition.category;
  document.getElementById('current-product').textContent = item.name;

  if (index === 0 && !explicit) return;
  const hero = new Image();
  hero.alt = '';
  hero.className = 'floating-hero';
  hero.decoding = 'async';
  hero.src = 'media/alpha/' + item.id + '.webp';
  const fragments = definition.pieces.map((piece, i) => {
    const fragment = new Image();
    fragment.alt = '';
    fragment.className = 'floating-piece piece-' + i;
    fragment.src = 'media/alpha/' + piece + '.webp';
    return fragment;
  });
  function swap() {
    if (revision !== serial) return;
    art.replaceChildren(hero, ...fragments);
    if (!motionOff.matches) {
      hero.animate([
        {opacity:.1, translate:'28px 18px'},
        {opacity:1,translate:'0 0'}
      ], {duration:420,easing:'cubic-bezier(.16,1,.3,1)'});
    }
  }
  hero.decode().then(swap, swap);
  if (explicit) nav.children[index].scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'});
}

for (const [i, scene] of featureScenes.entries()) {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = scene.label;
  button.addEventListener('click', () => chooseScene(i));
  nav.append(button);
}

function animateCamera() {
  foregroundFrame = 0;
  const flight = Math.max(100, showcase.offsetHeight - camera.offsetHeight);
  const position = motionOff.matches ? 1 : Math.max(0, Math.min(1, -showcase.getBoundingClientRect().top / flight));
  showcase.style.setProperty('--travel', (1 - (1 - position) ** 2).toFixed(3));
}

function requestCamera() {
  if (!foregroundFrame) foregroundFrame = requestAnimationFrame(animateCamera);
}
addEventListener('scroll', requestCamera, {passive:true});
addEventListener('resize', requestCamera);
motionOff.addEventListener('change', requestCamera);

art.addEventListener('pointermove', event => {
  if (motionOff.matches || event.pointerType !== 'mouse') return;
  const bounds = art.getBoundingClientRect();
  const x = (event.clientX - bounds.left - bounds.width/2) / bounds.width;
  const y = (event.clientY - bounds.top - bounds.height/2) / bounds.height;
  showcase.style.setProperty('--dx', (x * 26).toFixed(1)+'px');
  showcase.style.setProperty('--dy', (y * 22).toFixed(1)+'px');
});
art.addEventListener('pointerleave', () => {
  showcase.style.removeProperty('--dx');
  showcase.style.removeProperty('--dy');
});
art.addEventListener('pointerdown', event => {
  if (!event.isPrimary) return;
  gestureStart = [event.pointerId,event.clientX,event.clientY];
  art.setPointerCapture(event.pointerId);
});
art.addEventListener('pointerup', event => {
  if (!gestureStart || event.pointerId !== gestureStart[0]) return;
  const dx = event.clientX - gestureStart[1];
  const dy = event.clientY - gestureStart[2];
  gestureStart = undefined;
  if (Math.abs(dx) > 46 && Math.abs(dx) > Math.abs(dy) * 1.25) {
    chooseScene((selectedScene + (dx > 0 ? -1 : 1) + featureScenes.length) % featureScenes.length);
  }
});
art.addEventListener('pointercancel', () => { gestureStart = undefined; });

const orderDialog = document.getElementById('order-options');
let orderOpener;
for (const trigger of document.querySelectorAll('[data-order]')) {
  trigger.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || !orderDialog.showModal) return;
    event.preventDefault();
    orderOpener = trigger;
    orderDialog.showModal();
  });
}
orderDialog.querySelector('button').addEventListener('click', () => orderDialog.close());
orderDialog.addEventListener('close', () => orderOpener?.focus({preventScroll:true}));

chooseScene(0,false);
animateCamera();
