import { groups, products } from './menu.js';

const $ = id => document.getElementById(id);
const money = new Intl.NumberFormat('pt-PT', { style: 'currency', currency: 'EUR' });
const euro = cents => money.format(cents / 100);
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const storageKey = 'pluguz-maide-demo-cart-v1';
const maxQuantity = 20;
const scenes = {
  brunch: { word: 'Brunch', dish: 'Ovos Benedict', hero: 'benedict', companions: ['bagel', 'shakshuka', 'espresso'], profile: 'heavy' },
  'all-day': { word: 'À mesa', dish: 'Tempura de camarão', hero: 'tempura', companions: ['gyozas', 'ramen'], profile: 'light' },
  drinks: { word: 'Café', dish: 'Cappuccino', hero: 'cappuccino', companions: ['iced-latte', 'affogato', 'espresso'], profile: 'liquid' },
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

function feedback(kind) {
  if (kind === 'add') navigator.vibrate?.(9);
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

function animateImage(image, index = 0) {
  if (reduced.matches) return;
  const offsets = [[-32, 12], [30, -12], [25, 28], [0, 24]];
  const [x, y] = offsets[index];
  image.animate([
    { opacity: 0, translate: x + 'px ' + y + 'px', scale: .94 },
    { opacity: 1, translate: '0 0', scale: 1 },
  ], { duration: 540 + index * 75, delay: index * 24, easing: 'cubic-bezier(.2,.72,.24,1)', fill: 'backwards' });
}

for (const scene of Object.values(scenes)) {
  if (scene === scenes.brunch) continue;
  for (const asset of [scene.hero, ...scene.companions]) {
    const preload = new Image();
    preload.src = 'assets/' + asset + '.webp';
  }
}

function showScene(id) {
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
  const positions = ['first', 'second', 'third'];
  const companions = scene.companions.map((name, index) => photo(name, '', 'companion ' + positions[index]));
  const stage = $('stage');
  stage.style.setProperty('--pan-x', '0px');
  stage.style.setProperty('--pan-y', '0px');
  stage.style.setProperty('--tilt', '0deg');
  const apply = () => {
    if (revision !== sceneRevision) return;
    stage.dataset.scene = id;
    $('scene-type').textContent = scene.word;
    $('scene-label').textContent = scene.dish;
    $('scene-art').replaceChildren(...companions, image);
    companions.forEach(animateImage);
    animateImage(image, 3);
  };
  if (image.decode) image.decode().then(apply, apply);
  else apply();
  feedback('scene');
}

function stepScene(delta) {
  const ids = Object.keys(scenes);
  const next = window.LiveonSensory?.neighbor(ids, ids.indexOf(sceneId), delta);
  if (next) showScene(next);
}

const stage = $('stage');
stage.addEventListener('keydown', event => {
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
  event.preventDefault();
  stepScene(event.key === 'ArrowRight' ? 1 : -1);
});
stage.addEventListener('pointerdown', event => {
  if (event.isPrimary && event.button === 0) pointer = { id: event.pointerId, x: event.clientX, y: event.clientY };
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
});
function resetPointer() {
  pointer = undefined;
  stage.style.setProperty('--pan-x', '0px');
  stage.style.setProperty('--pan-y', '0px');
  stage.style.setProperty('--tilt', '0deg');
}
stage.addEventListener('pointerup', event => {
  if (pointer?.id !== event.pointerId) return;
  const dx = event.clientX - pointer.x;
  if (Math.abs(dx) > 40 && Math.abs(dx) > 1.4 * Math.abs(event.clientY - pointer.y)) stepScene(dx < 0 ? 1 : -1);
  resetPointer();
});
stage.addEventListener('pointercancel', resetPointer);
stage.addEventListener('pointerleave', resetPointer);
document.querySelectorAll('.scene-nav button').forEach(button => {
  button.onclick = () => showScene(button.dataset.scene);
});
$('sound').onclick = () => {
  soundEnabled = !soundEnabled;
  $('sound').setAttribute('aria-pressed', String(soundEnabled));
  $('sound').setAttribute('aria-label', soundEnabled ? 'Desativar som' : 'Ativar som');
  feedback('scene');
};
animateImage(document.querySelector('.scene-plate'), 3);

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
  const details = make('span', { class: 'item-text' }, make('strong', {}, product.name));
  if (product.description) details.append(make('small', {}, product.description));
  if (product.source) details.append(make('small', {}, 'Preço no ' + product.source));
  const button = make('button', { class: 'item', type: 'button', 'aria-label': 'Ver ' + product.name + ', ' + euro(product.price) },
    details, make('span', { class: 'item-price' }, euro(product.price)), make('span', { class: 'item-add', 'aria-hidden': 'true' }, '+'));
  button.onclick = () => openDetail(product);
  return make('li', {}, button);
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
  $('menu-content').replaceChildren(...[...sections].map(([section, rows]) =>
    make('section', { class: 'menu-section' }, make('h3', {}, section), make('ul', {}, ...rows.map(menuItem)))));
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
  $('detail-description').textContent = product.description ?? '';
  $('detail-description').hidden = !product.description;
  $('detail-source').hidden = !product.source;
  $('detail-source').textContent = product.source ? 'Preço publicado no ' + product.source + '. Confirma o valor no restaurante.' : '';
  $('detail-image').hidden = !product.photo;
  $('detail-image').replaceChildren();
  if (product.photo) $('detail-image').append(photo(product.photo, 'Imagem ilustrativa de ' + product.name, ''),
    make('span', {}, 'Imagem ilustrativa'));
  refreshDetail();
  $('detail').showModal();
}
$('detail-minus').onclick = () => { quantity--; refreshDetail(); };
$('detail-plus').onclick = () => { quantity++; refreshDetail(); };
$('detail-add').onclick = () => {
  cart[selected.id] = (cart[selected.id] || 0) + quantity;
  completed = false;
  refreshCart();
  $('detail').close();
  feedback('add');
  notify(selected.name + ' · adicionado');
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
