import { groups, products } from './menu.js';

const $ = id => document.getElementById(id);
const money = new Intl.NumberFormat('pt-PT', { style: 'currency', currency: 'EUR' });
const euro = cents => money.format(cents / 100);
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const storageKey = 'pluguz-maide-demo-cart-v1';
const maxQuantity = 20;
const scenes = {
  brunch: { word: 'Brunch', dish: 'Ovos Benedict', hero: 'cinema/brunch', companions: ['catalog/bagel-de-salmao', 'catalog/shakshuka', 'catalog/espresso', 'ingredients/chives'], profile: 'heavy' },
  'all-day': { word: 'À mesa', dish: 'Tempura de camarão', hero: 'cinema/all-day', companions: ['catalog/gyozas', 'catalog/ramen-de-porco', 'ingredients/shrimp', 'ingredients/herbs'], profile: 'light' },
  drinks: { word: 'Café', dish: 'Cappuccino', hero: 'cinema/drinks', companions: ['catalog/iced-latte', 'catalog/affogato', 'catalog/espresso', 'ingredients/beans'], profile: 'liquid' },
};

function make(tag, attributes = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, value);
  node.append(...children);
  return node;
}

function readCart() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) ?? '{}');
    return Object.fromEntries(Object.entries(saved).filter(([id, count]) =>
      Object.hasOwn(products, id) && Number.isInteger(count) && count > 0 && count <= maxQuantity));
  } catch {
    return {};
  }
}

const cart = readCart();
let groupId = groups[0].id;
let sceneId = groupId;
let sceneRevision = 0;
let soundEnabled = false;
let context;
let selected;
let quantity = 1;
let completed = false;
let noticeTimer;
let pointer;
const menuQuantities = new Map();

function feedback(kind) {
  if (kind === 'add' || kind === 'scene') navigator.vibrate?.(kind === 'add' ? 11 : 6);
  if (!soundEnabled) return;
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  if (!AudioContext) return;
  try {
    context ??= new AudioContext();
    const play = () => {
      const now = context.currentTime;
      const tap = context.createOscillator();
      const envelope = context.createGain();
      tap.type = 'sine';
      tap.frequency.setValueAtTime(kind === 'add' ? 235 : 180, now);
      tap.frequency.exponentialRampToValueAtTime(82, now + .11);
      envelope.gain.setValueAtTime(.0001, now);
      envelope.gain.exponentialRampToValueAtTime(.038, now + .012);
      envelope.gain.exponentialRampToValueAtTime(.0001, now + .12);
      tap.connect(envelope).connect(context.destination);
      tap.start(now);
      tap.stop(now + .13);
    };
    if (context.state === 'running') play();
    else context.resume().then(play).catch(() => {});
  } catch {
    // Sound must never interrupt the interaction.
  }
}

function notify(message) {
  $('toast').textContent = message;
  clearTimeout(noticeTimer);
  noticeTimer = setTimeout(() => { $('toast').textContent = ''; }, 2500);
}

function photo(name, alt, classes) {
  return make('img', { src: 'assets/' + name + '.webp', alt, class: classes, draggable: 'false' });
}

function animateLayer(node, direction, index, isHero = false) {
  if (reduced.matches) return;
  const depth = isHero ? 1 : .44 + index * .15;
  const delay = isHero ? 45 : 110 + index * 75;
  node.animate([
    { opacity: 0, translate: (direction * 110 * depth) + 'px ' + (isHero ? 35 : -27) + 'px', scale: isHero ? .86 : .74, rotate: (direction * depth * 7) + 'deg' },
    { opacity: 1, translate: '0 0', scale: 1, rotate: '0deg' },
  ], { duration: isHero ? 770 : 650, delay, easing: 'cubic-bezier(.16,.76,.22,1)', fill: 'backwards' });
}

for (const scene of Object.values(scenes)) {
  for (const asset of [scene.hero, ...scene.companions]) {
    const preload = new Image();
    preload.fetchPriority = 'low';
    preload.src = 'assets/' + asset + '.webp';
  }
}

function showScene(id, direction = 1) {
  if (id === sceneId) return;
  sceneId = id;
  groupId = id;
  $('menu-search').value = '';
  renderMenu();
  const scene = scenes[id];
  const revision = ++sceneRevision;
  document.querySelectorAll('.scene-nav button').forEach(button => {
    button.setAttribute('aria-pressed', String(button.dataset.scene === id));
  });
  const image = photo(scene.hero, 'Imagem ilustrativa de ' + scene.dish, 'scene-plate');
  const positions = ['first', 'second', 'third', 'fourth'];
  const companions = scene.companions.map((name, index) => photo(name, '', 'companion ' + positions[index]));
  const stage = $('stage');
  resetPointer();
  const apply = () => {
    if (revision !== sceneRevision) return;
    const outgoing = $('scene-art').cloneNode(true);
    outgoing.removeAttribute('id');
    outgoing.setAttribute('aria-hidden', 'true');
    outgoing.classList.add('art-outgoing');
    stage.querySelector('.art-outgoing')?.remove();
    stage.append(outgoing);
    if (!reduced.matches) {
      const fade = outgoing.animate([
        { opacity: 1, transform: 'translateX(0) scale(1)' },
        { opacity: 0, transform: 'translateX(' + (-direction * 90) + 'px) scale(.93)' },
      ], { duration: 480, easing: 'ease-out', fill: 'forwards' });
      fade.onfinish = () => outgoing.remove();
    } else outgoing.remove();
    stage.dataset.scene = id;
    $('experience').dataset.moment = id;
    const word = $('scene-type');
    word.textContent = scene.word;
    if (!reduced.matches) word.animate([{ opacity: 0, translate: '0 35px' }, { opacity: 1, translate: '0 0' }],
      { duration: 760, easing: 'ease-out' });
    $('scene-label').textContent = scene.dish;
    $('scene-art').replaceChildren(...companions, image);
    companions.forEach((element, index) => animateLayer(element, direction, index));
    animateLayer(image, direction, 0, true);
  };
  if (image.decode) image.decode().then(apply, apply);
  else apply();
  feedback('scene');
}

function stepScene(delta) {
  const ids = Object.keys(scenes);
  const next = window.LiveonSensory?.neighbor(ids, ids.indexOf(sceneId), delta);
  if (next) showScene(next, delta);
}

const stage = $('stage');
stage.addEventListener('keydown', event => {
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
  event.preventDefault();
  stepScene(event.key === 'ArrowRight' ? 1 : -1);
});
stage.addEventListener('pointerdown', event => {
  if (!event.isPrimary || event.button !== 0) return;
  pointer = { id: event.pointerId, x: event.clientX, y: event.clientY };
  stage.setPointerCapture(event.pointerId);
});
stage.addEventListener('pointermove', event => {
  if (reduced.matches || !window.LiveonSensory) return;
  const rect = stage.getBoundingClientRect();
  const dx = event.clientX - rect.x - rect.width / 2;
  const dy = event.clientY - rect.y - rect.height / 2;
  const [x, y, , tilt] = window.LiveonSensory.motion(dx, dy, rect.width, scenes[sceneId].profile);
  stage.style.setProperty('--pan-x', x * .06 + 'px');
  stage.style.setProperty('--pan-y', y * .16 + 'px');
  stage.style.setProperty('--tilt', tilt * .1 + 'deg');
  stage.style.setProperty('--layer-x', x * .25 + 'px');
  stage.style.setProperty('--layer-y', y * .44 + 'px');
});
function resetPointer() {
  pointer = undefined;
  stage.style.setProperty('--pan-x', '0px');
  stage.style.setProperty('--pan-y', '0px');
  stage.style.setProperty('--tilt', '0deg');
  stage.style.setProperty('--layer-x', '0px');
  stage.style.setProperty('--layer-y', '0px');
}
stage.addEventListener('pointerup', event => {
  if (pointer?.id !== event.pointerId) return;
  const dx = event.clientX - pointer.x;
  if (Math.abs(dx) > 40 && Math.abs(dx) > 1.4 * Math.abs(event.clientY - pointer.y)) stepScene(dx < 0 ? 1 : -1);
  resetPointer();
});
stage.addEventListener('pointercancel', resetPointer);
stage.addEventListener('pointerleave', () => { if (!pointer) resetPointer(); });
stage.addEventListener('lostpointercapture', resetPointer);
document.querySelectorAll('.scene-nav button').forEach(button => {
  button.onclick = () => showScene(button.dataset.scene);
});
$('sound').onclick = () => {
  soundEnabled = !soundEnabled;
  $('sound').setAttribute('aria-pressed', String(soundEnabled));
  $('sound').setAttribute('aria-label', soundEnabled ? 'Desativar som' : 'Ativar som');
  feedback('scene');
};
animateLayer(document.querySelector('.scene-plate'), 1, 0, true);
document.querySelectorAll('.stage .companion').forEach((element, i) => animateLayer(element, 1, i));

const normalize = value => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const groupButtons = groups.map(group => {
  const button = make('button', { type: 'button', 'aria-pressed': 'false' }, group.name);
  button.onclick = () => {
    groupId = group.id;
    $('menu-search').value = '';
    renderMenu();
    feedback('scene');
  };
  return button;
});
$('groups').append(...groupButtons);

function menuItem(product) {
  const visual = make('button', { type: 'button', class: 'product-photo', 'aria-label': 'Ver ' + product.name + ', ' + euro(product.price) });
  const img = photo('catalog/' + product.id, '', 'product-image');
  img.loading = 'lazy';
  img.decoding = 'async';
  visual.append(img);
  visual.onclick = () => openDetail(product);
  const title = make('h4', {}, product.name);
  const price = make('strong', { class: 'item-price' }, euro(product.price));
  const description = make('p', { class: 'product-description' }, product.description ?? 'Ingredientes sob consulta.');
  const source = make('small', { class: 'product-source' }, product.source ? 'Preço no ' + product.source : '');
  const value = make('span', { class: 'product-count', 'aria-live': 'polite' });
  const minus = make('button', { type: 'button', 'aria-label': 'Diminuir quantidade de ' + product.name }, '−');
  const plus = make('button', { type: 'button', 'aria-label': 'Aumentar quantidade de ' + product.name }, '+');
  const add = make('button', { type: 'button', class: 'product-add', 'aria-label': 'Adicionar ' + product.name }, 'Adicionar');
  function update() {
    const remaining = maxQuantity - (cart[product.id] ?? 0);
    const count = Math.min(menuQuantities.get(product.id) ?? 1, remaining);
    menuQuantities.set(product.id, count || 1);
    value.textContent = String(count);
    minus.disabled = count <= 1;
    plus.disabled = count >= remaining;
    add.disabled = !count;
    add.textContent = count ? 'Adicionar' : 'Limite';
  }
  minus.onclick = () => { menuQuantities.set(product.id, menuQuantities.get(product.id) - 1); update(); };
  plus.onclick = () => { menuQuantities.set(product.id, menuQuantities.get(product.id) + 1); update(); };
  add.onclick = () => {
    addProduct(product, menuQuantities.get(product.id));
    menuQuantities.delete(product.id);
    update();
    if (!reduced.matches) visual.animate([{ scale: 1 }, { scale: .97 }, { scale: 1 }], { duration: 240 });
  };
  update();
  const card = make('article', { class: 'product', 'data-product': product.id },
    visual, make('div', { class: 'product-head' }, title, price), description, source,
    make('div', { class: 'product-controls' }, make('div', { class: 'quantity' }, minus, value, plus), add));
  card.addEventListener('cartchange', update);
  return card;
}

function renderMenu() {
  const query = normalize($('menu-search').value.trim());
  groupButtons.forEach((button, index) => button.setAttribute('aria-pressed', String(groups[index].id === groupId)));
  const matches = Object.values(products).filter(product => query
    ? normalize([product.name, product.description, product.section].join(' ')).includes(query)
    : product.group === groupId);
  const sections = new Map();
  for (const product of matches) {
    if (!sections.has(product.section)) sections.set(product.section, []);
    sections.get(product.section).push(product);
  }
  const shortcuts = [];
  const content = [...sections].map(([section, rows], index) => {
    const sectionId = 'carta-' + groupId + '-' + index;
    shortcuts.push(make('a', { href: '#' + sectionId }, section));
    return make('section', { class: 'menu-section', id: sectionId },
      make('h3', {}, section), make('div', { class: 'product-grid' }, ...rows.map(menuItem)));
  });
  $('sections').hidden = shortcuts.length <= 1 || Boolean(query);
  $('sections').replaceChildren(...shortcuts);
  $('menu-content').replaceChildren(...content);
  if (!sections.size) $('menu-content').append(make('p', { class: 'empty', role: 'status' }, 'Não encontrámos resultados para esta pesquisa.'));
}
$('menu-search').addEventListener('input', renderMenu);

function refreshDetail() {
  const remaining = maxQuantity - (cart[selected.id] || 0);
  $('detail-quantity').textContent = quantity;
  $('detail-minus').disabled = quantity <= 1;
  $('detail-plus').disabled = quantity >= remaining;
  $('detail-add').disabled = quantity < 1;
  $('detail-add').textContent = quantity ? 'Adicionar · ' + euro(quantity * selected.price) : 'Limite no pedido';
}

function openDetail(product) {
  selected = product;
  quantity = cart[product.id] === maxQuantity ? 0 : 1;
  $('detail-section').textContent = product.section;
  $('detail-title').textContent = product.name;
  $('detail-description').textContent = product.description ?? 'Ingredientes sob consulta.';
  $('detail-source').hidden = !product.source;
  $('detail-source').textContent = product.source ? 'Preço publicado no ' + product.source + '. Confirma o valor no restaurante.' : '';
  $('detail-image').hidden = false;
  $('detail-image').replaceChildren(photo('catalog/' + product.id, 'Imagem ilustrativa de ' + product.name, ''),
    make('span', {}, 'Imagem ilustrativa'));
  refreshDetail();
  $('detail').showModal();
}
$('detail-minus').onclick = () => { quantity--; refreshDetail(); };
$('detail-plus').onclick = () => { quantity++; refreshDetail(); };
function addProduct(product, count) {
  cart[product.id] = Math.min((cart[product.id] || 0) + count, maxQuantity);
  completed = false;
  refreshCart();
  feedback('add');
  notify(product.name + ' · adicionado');
}
$('detail-add').onclick = () => {
  addProduct(selected, quantity);
  $('detail').close();
};

const lines = () => Object.entries(cart);
const total = () => lines().reduce((sum, [id, count]) => sum + products[id].price * count, 0);
function refreshCart() {
  const count = lines().reduce((sum, [, count]) => sum + count, 0);
  $('cart-count').textContent = count;
  $('open-cart').setAttribute('aria-label', 'Abrir pedido, ' + count + (count === 1 ? ' item' : ' itens'));
  $('floating-cart').hidden = !count;
  $('floating-count').textContent = count;
  $('floating-total').textContent = euro(total());
  try { localStorage.setItem(storageKey, JSON.stringify(cart)); } catch {}
  document.querySelectorAll('.product').forEach(card => card.dispatchEvent(new Event('cartchange')));
}

function cartRow(id, count, readonly) {
  const product = products[id];
  const details = make('div', {}, make('strong', {}, product.name), make('span', {}, count + ' × ' + euro(product.price)));
  if (readonly) return make('div', { class: 'cart-row' }, details, make('strong', {}, euro(product.price * count)));
  const step = (amount, label, char) => {
    const button = make('button', { type: 'button', 'aria-label': label + ' ' + product.name, 'data-step': id + ':' + amount }, char);
    button.disabled = amount > 0 && count >= maxQuantity;
    button.onclick = () => {
      if (count + amount > 0) cart[id] = count + amount;
      else delete cart[id];
      refreshCart();
      renderCart();
      const next = $('cart-body').querySelector('[data-step="' + id + ':' + amount + '"]:not(:disabled)');
      (next ?? $('cart-body').querySelector('button') ?? $('cart').querySelector('.close')).focus();
    };
    return button;
  };
  const controls = make('div', { class: 'quantity' },
    step(-1, count === 1 ? 'Retirar' : 'Diminuir', '−'), make('span', {}, String(count)), step(1, 'Acrescentar', '+'));
  return make('div', { class: 'cart-row' }, details, controls);
}

function renderCart() {
  $('cart-title').textContent = completed ? 'Resumo do pedido' : 'O teu pedido';
  const empty = !lines().length;
  const body = $('cart-body');
  body.replaceChildren();
  if (empty) {
    body.append(make('p', {}, 'O pedido ainda está vazio.'));
    return;
  }
  body.append(...lines().map(([id, count]) => cartRow(id, count, completed)));
  body.append(make('div', { class: 'cart-total' }, make('strong', {}, 'Total'), make('strong', {}, euro(total()))));
  if (completed) {
    body.append(make('p', { class: 'price-source', role: 'status' }, 'Simulação concluída. Nenhum pedido foi enviado.'));
    const back = make('button', { type: 'button', class: 'plain-button' }, 'Editar pedido');
    back.onclick = () => { completed = false; renderCart(); $('simulate').focus(); };
    body.append(back);
    return;
  }
  body.append(make('p', { class: 'price-source' }, 'Este pedido é uma simulação.'));
  const simulate = make('button', { class: 'action', id: 'simulate', type: 'button' }, 'Simular pedido');
  simulate.onclick = () => {
    completed = true;
    renderCart();
    $('cart-body').querySelector('button').focus();
    feedback('add');
  };
  body.append(make('div', { class: 'cart-actions' }, simulate));
}

function openCart() {
  completed = false;
  renderCart();
  $('cart').showModal();
}
$('open-cart').onclick = openCart;
$('floating-cart').onclick = openCart;
document.querySelectorAll('[data-close]').forEach(button => {
  button.onclick = () => $(button.dataset.close).close();
});

renderMenu();
refreshCart();
