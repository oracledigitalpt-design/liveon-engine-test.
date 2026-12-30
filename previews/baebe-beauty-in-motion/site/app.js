import { asset, booking, currency, labWorlds, menu, packs, places, servicePrice, worlds } from './catalog.js';
import { createBeautyBag } from './core/bag.js';
import { sound, transitionSound, unlockSound } from './core/soundmotion.js';

const $ = selector => document.querySelector(selector);
const bag = createBeautyBag(labWorlds);
const dialog = $('#bag');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let world = worlds[0];
let service = world.services[0];
let style = world.styles[0];
let place = places[0];
let bagPlace = null;
let soundEnabled = false;
let printed = false;
let toastTimer;
let returnFocus;
const linkArrow = '<span aria-hidden="true">↗</span>';
const fx = name => { if (soundEnabled) sound(name); };

function notify(message) {
  clearTimeout(toastTimer);
  const status = $('#status');
  status.textContent = message;
  status.classList.add('visible');
  toastTimer = setTimeout(() => status.classList.remove('visible'), 2300);
}

$('#chapters').innerHTML = worlds.map((chapter, i) => `
  <article class="chapter" id="${chapter.id}" data-world="${chapter.id}" aria-labelledby="heading-${chapter.id}">
    <div class="chapter-word" aria-hidden="true">${chapter.title}</div>
    <figure class="chapter-art"><img alt="${chapter.alt}" src="${asset(chapter.art)}" width="506" height="506" loading="lazy" decoding="async" draggable="false"></figure>
    <div class="chapter-copy">
      <p class="eyebrow">${chapter.title.toUpperCase()} / 0${i + 1}</p>
      <h2 id="heading-${chapter.id}">${chapter.headline}</h2>
      <p>${chapter.intro}</p>
      <a class="action enter-lab" data-world="${chapter.id}" href="#beauty-lab">Explorar ${chapter.title} ${linkArrow}</a>
    </div>
  </article>`).join('');

$('#lab-tabs').innerHTML = labWorlds.map(item => `<button type="button" data-tab="${item.id}">${item.title}</button>`).join('');
$('#place-tabs').innerHTML = places.map(item => `<button type="button" data-place="${item.id}">${item.name}<span aria-hidden="true">↗</span></button>`).join('');

function renderImage(id, label) {
  const img = $('#preview-image');
  if (img.getAttribute('src') !== asset(id)) img.src = asset(id);
  img.alt = 'Referência ilustrativa · ' + label;
  $('#preview').dataset.cutout = /^(berry|rose|red)$/.test(id);
  $('#preview-name').textContent = label;
  const comparison = $('#comparison');
  if (comparison) {
    comparison.hidden = world.id !== 'makeup' || id !== 'makeup';
    $('#compare-overlay').hidden = comparison.hidden;
    $('#preview').style.setProperty('--split', $('#compare-range').value + '%');
  }
}

function renderSelection() {
  $('#lab-tabs').querySelectorAll('button').forEach(button => button.setAttribute('aria-pressed', button.dataset.tab === world.id));
  const featured = world.services.slice(0, world.featured);
  $('#service-list').innerHTML = featured.map(item => `<button type="button" data-service="${item.id}" aria-pressed="${item.id === service.id}"><span>${item.name}</span><span>${servicePrice(item)}</span></button>`).join('');
  const extra = world.services.slice(world.featured);
  $('#more-services').innerHTML = extra.length ? `<label for="catalogue-service">Mais serviços e packs</label><select id="catalogue-service">
    <option value="">Consultar ${extra.length} opções</option>${extra.map(item => `<option value="${item.id}" ${item.id === service.id ? 'selected' : ''}>${item.name} · ${servicePrice(item)}</option>`).join('')}</select>` : '';
  $('#service-details').textContent = (world.services.indexOf(service) >= world.featured ? service.name + ' · ' + servicePrice(service) + '. ' : '') + service.description + (service.minutes ? ' ' + service.minutes + ' min.' : '');
  const styles = service.art ? [] : world.styles;
  $('#style-picker').innerHTML = styles.length ? `
    <p class="eyebrow" id="style-title">INSPIRAÇÃO DE ${world.id === 'nails' ? 'COR' : 'ESTILO'}</p>
    <div class="style-buttons" role="group" aria-labelledby="style-title">${styles.map(([name, id, swatch]) =>
      `<button type="button" data-style="${id}" aria-pressed="${id === style?.[1]}"><i style="--swatch:${swatch}" aria-hidden="true"></i>${name}</button>`).join('')}</div>
  ` : '';
  renderImage(service.art || style?.[1] || world.art, service.art ? service.name : style?.[0] || world.title);
  $('#pricing-note').innerHTML = service.group === 'jeitinho'
    ? `Valores e durações publicados pela <a href="${packs}">BÆBE</a>. Confirma na marcação.`
    : `Preços da <a href="${menu}">carta oficial</a> para Campo de Ourique. Confirma o valor e a duração ao marcar.`;
}

function chooseWorld(id) {
  const next = labWorlds.find(item => item.id === id);
  if (!next || next === world) return;
  if (soundEnabled) transitionSound(labWorlds.indexOf(next) - labWorlds.indexOf(world));
  world = next;
  service = world.services[0];
  style = service.art ? null : world.styles[0];
  renderSelection();
}

$('#lab-tabs').addEventListener('click', event => chooseWorld(event.target.closest('button')?.dataset.tab));
$('#chapters').addEventListener('click', event => {
  const link = event.target.closest('.enter-lab');
  if (link) chooseWorld(link.dataset.world);
});
$('#service-list').addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button || button.dataset.service === service.id) return;
  service = world.services.find(item => item.id === button.dataset.service);
  style = service.art ? null : style || world.styles[0];
  renderSelection();
  $('button[data-service="' + service.id + '"]').focus({preventScroll:true});
  fx('select');
});
$('#more-services').addEventListener('change', event => {
  const selected = world.services.find(item => item.id === event.target.value);
  service = selected || world.services[0];
  style = service.art ? null : style || world.styles[0];
  renderSelection();
  $('#catalogue-service').focus({preventScroll:true});
  fx('select');
});
$('#style-picker').addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  style = world.styles.find(item => item[1] === button.dataset.style);
  $('#style-picker').querySelectorAll('button').forEach(item => item.setAttribute('aria-pressed', item === button));
  renderImage(style[1], style[0]);
  fx('select');
});
$('#compare-range').addEventListener('input', ({target}) => {
  $('#preview').style.setProperty('--split', target.value + '%');
  target.setAttribute('aria-valuetext', target.value + '% violeta, ' + (100 - target.value) + '% coral');
});

function renderPlace() {
  $('#place-tabs').querySelectorAll('button').forEach(button => button.setAttribute('aria-pressed', button.dataset.place === place.id));
  const map = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent('BÆBE ' + place.name + ' ' + place.address);
  $('#place').innerHTML = `<h3>${place.name}</h3><p>${place.address}</p><p>${place.hours}</p><p><strong>${place.label}</strong></p>
  <div class="place-actions"><a class="action" href="${booking}">Marcar na BÆBE ${linkArrow}</a><a href="${map}">Como chegar ${linkArrow}</a>${place.tel ? `<a href="tel:${place.tel}">Ligar</a>` : ''}</div>`;
}
$('#place-tabs').addEventListener('click', event => {
  const id = event.target.closest('button')?.dataset.place;
  if (!id) return;
  place = places.find(item => item.id === id);
  renderPlace();
  fx('select');
});

function updateCount() {
  const count = bag.items().length;
  document.querySelectorAll('[data-count]').forEach(label => label.textContent = count);
  $('.quick-bag').hidden = !count;
}

function totals(items, selectedPlace) {
  const prices = items.map(({service: row}) => selectedPlace.id === 'ourique' || row.group === 'jeitinho' ? row.cents : null);
  const priced = prices.filter(value => value !== null);
  const complete = priced.length === items.length;
  const minimum = items.some(({service: row}) => row.kind === 'from');
  const durationKnown = items.every(({service: row}) => row.minutes !== null);
  const minutes = items.reduce((total, {service: row}) => total + (row.minutes || 0), 0);
  const total = currency(priced.reduce((sum, value) => sum + value, 0));
  const price = !priced.length ? 'Preço na marcação' : !complete ? 'Subtotal conhecido ' + (minimum ? 'desde ' : '') + total : 'Estimativa ' + (minimum ? 'desde ' : '') + total;
  return {price, time: minutes ? (durationKnown ? '' : 'Pelo menos ') + minutes + ' min' : 'Duração na marcação'};
}

function renderBag() {
  const items = bag.items();
  const content = $('#bag-content');
  if (!items.length) {
    content.innerHTML = '<p class="bag-empty">A tua seleção está vazia.</p><button class="action" type="button" data-bag-action="discover">Explorar serviços ↗</button>';
    return;
  }
  const eligible = places.filter(location => items.every(({service: row}) => location.groups.includes(row.group)));
  if (!eligible.some(item => item.id === bagPlace?.id)) bagPlace = eligible[0] || null;
  if (!bagPlace) return;
  const summary = totals(items, bagPlace);
  const note = 'Confirma disponibilidade, valores e tempos no sistema oficial. A seleção fica neste dispositivo.';
  if (printed) {
    content.innerHTML = `<div class="receipt"><div class="receipt-slot" aria-hidden="true"></div><div class="receipt-window"><div class="receipt-paper">
      <p class="eyebrow">BÆBE / BEAUTY IN MOTION</p><h3>A tua seleção</h3><p>${bagPlace.name}</p>
      <ul>${items.map(({world: itemWorld, service: row, styleId}) => `<li><span>${row.name}<small>${itemWorld.styles.find(item => item[1] === styleId)?.[0] || itemWorld.title}</small></span><strong>${bagPlace.id === 'ourique' || row.group === 'jeitinho' ? servicePrice(row) : 'Sob consulta'}</strong></li>`).join('')}</ul>
      <p><strong>${summary.price}</strong></p><p>${summary.time}</p><small>Resumo de seleção · Demonstração PLUGUZ</small>
    </div></div></div><p>${note}</p><div class="bag-actions"><a class="action add" href="${booking}">Continuar para a reserva oficial ${linkArrow}</a><button type="button" class="action secondary" data-bag-action="edit">Editar seleção</button></div>`;
    return;
  }
  content.innerHTML = `<ul class="bag-items">${items.map(({world: itemWorld, service: row, styleId}) => {
    const picked = itemWorld.styles.find(item => item[1] === styleId);
    return `<li><img src="${asset(row.art || styleId || itemWorld.art)}" alt="" width="52" height="52"><div><strong>${row.name}</strong><small>${picked ? picked[0] : itemWorld.title}</small></div><button type="button" data-remove="${row.id}" aria-label="Retirar ${row.name}">Retirar</button></li>`;
  }).join('')}</ul>
  <div class="bag-locations"><label for="bag-place">Onde queres marcar?</label><select id="bag-place">${eligible.map(item => `<option value="${item.id}" ${item.id === bagPlace.id ? 'selected' : ''}>${item.name}</option>`).join('')}</select></div>
  <div class="bag-summary"><strong>${summary.price} · ${summary.time}</strong><small>${note}</small></div>
  <button type="button" class="action add" data-bag-action="print">Ver o meu resumo <span aria-hidden="true">↓</span></button>`;
}

$('#add').addEventListener('click', () => {
  const added = bag.add({worldId:world.id, serviceId:service.id, styleId:style?.[1] || null});
  updateCount();
  notify(added ? 'Guardado na Beauty Bag' : 'Seleção atualizada na Beauty Bag');
  fx('add');
});
document.querySelectorAll('.bag-open').forEach(button => button.addEventListener('click', event => {
  returnFocus = event.currentTarget;
  printed = false;
  renderBag();
  dialog.showModal();
  $('.close').focus();
}));
$('.close').addEventListener('click', () => dialog.close());
dialog.addEventListener('close', () => returnFocus?.focus());
dialog.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  if (button.dataset.remove) {
    bag.remove(button.dataset.remove);
    updateCount();
    renderBag();
    (dialog.querySelector('[data-remove]') || $('.close')).focus();
    fx('select');
  }
  if (button.dataset.bagAction === 'print' || button.dataset.bagAction === 'edit') {
    printed = button.dataset.bagAction === 'print';
    renderBag();
    dialog.scrollTop = 0;
    (dialog.querySelector('.bag-actions a') || dialog.querySelector('[data-bag-action="print"]')).focus({preventScroll:true});
    if (soundEnabled && printed) transitionSound(1);
  }
  if (button.dataset.bagAction === 'discover') {
    dialog.close();
    $('#beauty-lab').scrollIntoView();
    $('#lab-tabs button').focus({preventScroll:true});
    returnFocus = null;
  }
});
dialog.addEventListener('change', event => {
  if (event.target.id !== 'bag-place') return;
  bagPlace = places.find(item => item.id === event.target.value);
  renderBag();
  $('#bag-place').focus();
});
$('#sound').addEventListener('click', event => {
  soundEnabled = !soundEnabled;
  event.currentTarget.setAttribute('aria-pressed', soundEnabled);
  $('#sound-label').textContent = soundEnabled ? 'Silenciar som' : 'Ativar som';
  if (soundEnabled) { unlockSound(); transitionSound(1); }
});
document.addEventListener('contextmenu', event => {
  if (event.target.matches('img[draggable="false"]')) event.preventDefault();
});

renderSelection();
renderPlace();
updateCount();

const hero = $('.hero-inner');
const layers = [...hero.querySelectorAll('[data-depth]')];
const chapterNodes = [...document.querySelectorAll('.chapter')];
const visible = new Set();
const cueLinks = [...document.querySelectorAll('.chapter-nav a')];
let frame = 0;
let visualX = 0;
let visualY = 0;
let pointX = 0;
let pointY = 0;
let heroVisible = true;

function updateMotion() {
  frame = 0;
  if (reducedMotion.matches) return;
  const height = innerHeight;
  const heroBounds = hero.getBoundingClientRect();
  if (heroVisible) {
    visualX += (pointX - visualX) * .17;
    visualY += (pointY - visualY) * .17;
    const scrollOffset = Math.max(0, -heroBounds.top);
    layers.forEach(layer => {
      const depth = Number(layer.dataset.depth);
      const [x,y] = window.LiveonSensory.motion(visualX, visualY, heroBounds.width);
      layer.style.setProperty('--x', x * depth + 'px');
      layer.style.setProperty('--y', y * depth + Math.min(scrollOffset, height) * .09 * depth + 'px');
    });
    if (Math.abs(visualX - pointX) + Math.abs(visualY - pointY) > .3) queueMotion();
  }
  let current = null;
  let nearest = Infinity;
  for (const chapter of visible) {
    const rect = chapter.getBoundingClientRect();
    const center = rect.top + rect.height / 2 - height / 2;
    const displacement = Math.max(-35, Math.min(35, center * .065));
    chapter.style.setProperty('--art-y', `calc(-6% + ${displacement}px)`);
    chapter.style.setProperty('--word-x', displacement * -.5 + 'px');
    if (Math.abs(center) < nearest) {
      nearest = Math.abs(center);
      current = chapter.id;
    }
  }
  markChapter(current);
}

function markChapter(current) {
  cueLinks.forEach(link => {
    const active = link.hash === '#' + current;
    if (active && !link.hasAttribute('aria-current')) link.setAttribute('aria-current','location');
    else if (!active && link.hasAttribute('aria-current')) link.removeAttribute('aria-current');
  });
}

function queueMotion() {
  if (!frame) frame = requestAnimationFrame(updateMotion);
}

const observer = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (entry.target === hero) heroVisible = entry.isIntersecting;
    else if (entry.isIntersecting) visible.add(entry.target);
    else visible.delete(entry.target);
  }
  if (reducedMotion.matches) markChapter([...visible][0]?.id || null);
  else queueMotion();
}, {rootMargin:'60px 0px'});
observer.observe(hero);
chapterNodes.forEach(chapter => observer.observe(chapter));
addEventListener('scroll', queueMotion, {passive:true});
addEventListener('resize', queueMotion, {passive:true});
if (matchMedia('(pointer: fine)').matches) {
  hero.addEventListener('pointermove', ({clientX,clientY}) => {
    const rect = hero.getBoundingClientRect();
    pointX = (clientX - rect.left - rect.width / 2) * .05;
    pointY = (clientY - rect.top - rect.height / 2) * .19;
    queueMotion();
  }, {passive:true});
  hero.addEventListener('pointerleave', () => { pointX = pointY = 0; queueMotion(); });
}
