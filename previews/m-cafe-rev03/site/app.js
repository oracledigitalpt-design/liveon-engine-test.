import { products } from './menu.js';
import variants from './options.js';

const $ = id => document.getElementById(id);
const source = id => `media/${id}.webp`;
const euro = cents => new Intl.NumberFormat('pt-PT', { style: 'currency', currency: 'EUR' }).format(cents / 100);
const maxQuantity = 20;
const storageKey = 'pluguz-m-cafe-cart-v3';
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const categories = [
  ['brunch','Brunch'],['breakfast','Pequeno-almoço','Terça a sexta, das 9h às 11h30 e a partir das 15h. Sábado e domingo, das 9h às 11h.'],
  ['bites','Para petiscar'],['lunch','Almoço'],['boards','Tábuas'],['kids','Menu Kids'],
  ['cafe','Café'],['wellness','Chás e lattes'],['frio','Bebidas'],['summer','Edições de verão','A disponibilidade destas bebidas é sazonal.'],['extras','Extras'],
];
const productById = new Map(products.map(product => [product.id, product]));
function make(tag, attributes = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, value);
  node.append(...children);
  return node;
}
function readCart() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) ?? '{}');
    return Object.fromEntries(Object.entries(saved).filter(([key, count]) =>
      getLine(key) && Number.isInteger(count) && count > 0 && count <= maxQuantity));
  } catch { return {}; }
}
function getLine(key) {
  const [id, ...raw] = key.split(':');
  const product = productById.get(id);
  if (!product) return null;
  const fields = variants[id] ?? [];
  if (raw.length !== fields.length) return null;
  const details = [];
  let price = product.price;
  for (const [group, field] of fields.entries()) {
    const indices = raw[group] ? raw[group].split('.').map(Number) : [];
    if ((!field.multiple && indices.length !== 1) || new Set(indices).size !== indices.length) return null;
    if (field.limits && (indices.length < field.limits[0] || indices.length > field.limits[1])) return null;
    for (const value of indices) {
      const option = field.values[value];
      if (!option) return null;
      price += option[1];
      details.push(option[0]);
    }
  }
  return { product, price, details };
}
const cart = readCart();
let category = 'all';
let selected;
let visibleProducts = [];
let quantity = 1;
let completed = false;
let toastTimer;
let soundEnabled = false;
let context;

function feedback(kind) {
  if (kind === 'add') navigator.vibrate?.(10);
  if (!soundEnabled) return;
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  if (!AudioContext) return;
  try {
    context ??= new AudioContext();
    const play = () => {
      const tap = context.createOscillator();
      const gain = context.createGain();
      const now = context.currentTime;
      tap.type = 'sine';
      tap.frequency.setValueAtTime(kind === 'add' ? 215 : 163, now);
      tap.frequency.exponentialRampToValueAtTime(108, now + .13);
      gain.gain.setValueAtTime(.0001, now);
      gain.gain.exponentialRampToValueAtTime(.04, now + .019);
      gain.gain.exponentialRampToValueAtTime(.0001, now + .16);
      tap.connect(gain); gain.connect(context.destination);
      tap.start(now); tap.stop(now + .18);
    };
    if (context.state === 'running') play();
    else context.resume().then(play).catch(() => {});
  } catch {}
}
$('sound').onclick = () => {
  soundEnabled = !soundEnabled;
  $('sound').setAttribute('aria-pressed', String(soundEnabled));
  $('sound').setAttribute('aria-label', soundEnabled ? 'Desativar som' : 'Ativar som');
  feedback('scene');
};

function activateLayers() {
  if (reduced.matches || !window.LiveonSensory) return;
  const active = new Set();
  const observe = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting) active.add(entry.target);
      else active.delete(entry.target);
    }
    update();
  });
  let frame = 0;
  function update() {
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      if (reduced.matches) return;
      for (const layer of active) {
        const box = layer.getBoundingClientRect();
        const progress = Math.max(-1, Math.min(1, (innerHeight / 2 - box.top - box.height / 2) / innerHeight));
        layer.style.setProperty('--my', `${progress * 54}px`);
        layer.style.setProperty('--dy', `${progress * -78}px`);
      }
    });
  }
  addEventListener('scroll', update, { passive: true });
  for (const layer of document.querySelectorAll('[data-layers]')) {
    observe.observe(layer);
    const surface = layer.closest('.cover') ?? layer;
    surface.addEventListener('pointermove', event => {
      if (event.pointerType !== 'mouse' || reduced.matches) return;
      const box = surface.getBoundingClientRect();
      const [x] = LiveonSensory.motion((event.clientX - box.left - box.width / 2) * .045, 0, box.width, 'heavy');
      layer.style.setProperty('--mx', `${x}px`);
      layer.style.setProperty('--dx', `${x * -1.35}px`);
    });
    surface.addEventListener('pointerleave', () => {
      layer.style.removeProperty('--mx'); layer.style.removeProperty('--dx');
    });
  }
}

const normalize = value => value.toLocaleLowerCase('pt-PT').normalize('NFD').replace(/\p{Diacritic}/gu, '');
function renderMenu() {
  const query = normalize($('search').value.trim());
  const visible = products.filter(product => (category === 'all' || product.group === category) &&
    (!query || normalize(`${product.name} ${product.description}`).includes(query)));
  visibleProducts = visible;
  $('groups').replaceChildren();
  $('no-results').hidden = visible.length > 0;
  for (const [id,label,note] of categories) {
    const group = visible.filter(product => product.group === id);
    if (!group.length) continue;
    const head = make('h3', { id: `group-${id}` }, label);
    const section = make('section', { class: 'group', 'aria-labelledby': head.id }, head);
    if (note) section.append(make('p', { class: 'group-note' }, note));
    const row = make('div', { class: 'products' });
    for (const product of group) {
      const figure = make('figure', { class: 'product-photo' });
      if (product.image !== 'none') figure.append(make('img', { src: source(product.image), alt: '', loading: 'lazy', decoding: 'async', width: '420', height: '330' }));
      else figure.append(make('span', {}, 'Receita em rotação'));
      const copy = make('div', {},
        make('div', { class: 'product-text' }, make('h4', {}, product.name), make('span', { class: 'price' }, `${product.id === 'extra' ? 'Desde ' : ''}${euro(product.price)}`)),
        make('p', { class: 'product-description' }, product.description),make('span', { class: 'product-details' }, 'Escolher ↗'));
      const button = make('button', { type: 'button', 'aria-label': `Escolher ${product.name}` }, figure, copy);
      button.onclick = () => openProduct(product);
      row.append(make('article', { class: 'product' }, button));
    }
    section.append(row); $('groups').append(section);
  }
}
function selectCategory(id) {
  category = id;
  for (const button of $('categories').children) button.setAttribute('aria-pressed', String(button.dataset.group === id));
  renderMenu();
}
for (const [id,label] of [['all','Tudo'], ...categories]) {
  const option = make('button', { type: 'button', 'data-group': id, 'aria-pressed': String(id === 'all') }, label);
  option.onclick = () => { selectCategory(id); feedback('scene'); };
  $('categories').append(option);
}
$('search').addEventListener('input', () => { if (category !== 'all') selectCategory('all'); else renderMenu(); });
for (const link of document.querySelectorAll('[data-category]')) link.addEventListener('click', () => {
  $('search').value = ''; selectCategory(link.dataset.category); feedback('scene');
});

function selectedKey() {
  const fields = [...$('detail-options').querySelectorAll('fieldset')];
  const choices = fields.map(field => [...field.querySelectorAll('input:checked')].map(input => input.value).join('.'));
  return [selected.id, ...choices].join(':');
}
function refreshDetail() {
  const line = getLine(selectedKey());
  $('detail-quantity').textContent = quantity;
  $('detail-minus').disabled = quantity <= 1;
  $('detail-plus').disabled = quantity >= maxQuantity;
  $('detail-price').textContent = euro((line?.price ?? selected.price) * quantity);
  $('option-error').hidden = true;
}
function openProduct(product) {
  selected = product; quantity = 1;
  $('detail-title').textContent = product.name;
  $('detail-description').textContent = product.description;
  $('detail-photo').replaceChildren();
  if (product.image !== 'none') $('detail-photo').append(make('img', { src: source(product.image), alt: `Imagem ilustrativa de ${product.name}`, draggable: 'false' }));
  $('detail-options').replaceChildren();
  for (const [i, field] of (variants[product.id] ?? []).entries()) {
    const fieldset = make('fieldset', {}, make('legend', {}, field.label));
    const choices = make('div', { class: 'choices' });
    for (const [index, [name, price]] of field.values.entries()) {
      const input = make('input', { type: field.multiple ? 'checkbox' : 'radio', name: `choice-${i}`, value: String(index) });
      input.checked = !field.multiple && index === 0;
      input.onchange = refreshDetail;
      const label = field.values.length === 1 ? '' : name;
      const cost = price ? (product.id === 'extra' ? euro(product.price + price) : `+${euro(price)}`) : '';
      choices.append(make('label', { class: 'choice', 'aria-label': name }, input, `${label} ${cost}`.trim() || 'Incluir'));
    }
    fieldset.append(choices); $('detail-options').append(fieldset);
  }
  refreshDetail();
  if (!$('detail').open) $('detail').showModal();
  feedback('scene');
}
const detailPhoto = $('detail-photo');
let gesture;
detailPhoto.addEventListener('pointerdown', event => {
  if (!event.isPrimary || event.button !== 0 || !detailPhoto.querySelector('img')) return;
  gesture = { id: event.pointerId, x: event.clientX, y: event.clientY };
  detailPhoto.setPointerCapture(event.pointerId);
});
detailPhoto.addEventListener('pointerup', event => {
  if (gesture?.id !== event.pointerId) return;
  const dx = event.clientX - gesture.x;
  const dy = event.clientY - gesture.y;
  gesture = undefined;
  if (Math.abs(dx) < 44 || Math.abs(dx) < Math.abs(dy) * 1.35 || visibleProducts.length < 2) return;
  const index = visibleProducts.indexOf(selected);
  const product = LiveonSensory.neighbor(visibleProducts, index, dx < 0 ? 1 : -1);
  if (product) openProduct(product);
});
for (const type of ['pointercancel', 'lostpointercapture']) detailPhoto.addEventListener(type, event => {
  if (gesture?.id === event.pointerId) gesture = undefined;
});
$('detail-minus').onclick = () => { quantity--; refreshDetail(); };
$('detail-plus').onclick = () => { quantity++; refreshDetail(); };
$('detail-form').onsubmit = event => {
  event.preventDefault();
  const key = selectedKey();
  if (!getLine(key)) {
    $('option-error').textContent = 'Escolhe dois toppings para continuar.';
    $('option-error').hidden = false;
    return;
  }
  cart[key] = Math.min((cart[key] || 0) + quantity, maxQuantity);
  completed = false; refreshCart(); feedback('add'); $('detail').close();
  clearTimeout(toastTimer);
  $('toast').textContent = `${selected.name} adicionado ao pedido.`; $('toast').hidden = false;
  toastTimer = setTimeout(() => { $('toast').hidden = true; }, 1900);
};

const lines = () => Object.entries(cart);
const total = () => lines().reduce((sum, [key, count]) => sum + getLine(key).price * count, 0);
function refreshCart() {
  const count = lines().reduce((sum, [, count]) => sum + count, 0);
  $('cart-count').textContent = count;
  $('open-cart').setAttribute('aria-label', `Abrir pedido, ${count} ${count === 1 ? 'item' : 'itens'}`);
  $('floating-cart').hidden = !count;
  $('floating-count').textContent = count;
  $('floating-total').textContent = euro(total());
  try { localStorage.setItem(storageKey, JSON.stringify(cart)); } catch {}
}
function cartRow(key, count) {
  const { product, price, details } = getLine(key);
  const info = make('div', {}, make('strong', {}, product.name), make('small', {}, `${count} × ${euro(price)}`));
  if (details.length) info.append(make('small', {}, details.join(' · ')));
  if (completed) return make('div', { class: 'cart-row' }, info, make('strong', {}, euro(price * count)));
  const step = (amount, label, char) => {
    const button = make('button', { type: 'button', 'aria-label': `${label} ${product.name}`, 'data-step': key + '/' + amount }, char);
    button.disabled = amount > 0 && count >= maxQuantity;
    button.onclick = () => {
      if (count + amount > 0) cart[key] = count + amount;
      else delete cart[key];
      refreshCart(); renderCart();
      const next = [...$('cart-body').querySelectorAll('[data-step]:not(:disabled)')].find(item => item.dataset.step === button.dataset.step);
      (next ?? $('cart-body').querySelector('button') ?? $('cart').querySelector('.close')).focus();
    };
    return button;
  };
  return make('div', { class: 'cart-row' }, info, make('div', { class: 'quantity' },
    step(-1, count === 1 ? 'Retirar' : 'Diminuir', '−'), make('span', {}, String(count)), step(1, 'Acrescentar', '+')));
}
function renderCart() {
  const body = $('cart-body');
  $('cart-title').textContent = completed ? 'Resumo do pedido' : 'O teu pedido';
  body.replaceChildren();
  if (!lines().length) { body.append(make('p', {}, 'O pedido ainda está vazio.')); return; }
  if (completed) {
    const paper = make('section', { class: 'mc-receipt-paper', 'aria-label': 'Talão demonstrativo' },
      make('div', { class: 'mc-receipt-brand' }, 'M CAFÉ'),
      make('p', { class: 'mc-receipt-center' }, 'TALÃO DE PEDIDO · DEMONSTRAÇÃO'),
      make('p', { class: 'mc-receipt-center' }, new Date().toLocaleString('pt-PT')),
      ...lines().map(([key,count]) => cartRow(key,count)),
      make('div', { class: 'cart-total' }, 'Total', make('strong', {}, euro(total()))),
      make('p', { class: 'mc-receipt-center', role: 'status' }, 'Simulação concluída. Nenhum pedido foi enviado. Não é documento fiscal.'));
    const printer = make('div', { class: 'mc-receipt-printer', 'aria-hidden': 'true' }, 'M CAFÉ · LIVEON', make('i'));
    const back = make('button', { type: 'button', class: 'plain-button' }, 'Editar pedido');
    back.onclick = () => { completed = false; renderCart(); $('simulate').focus(); };
    body.append(make('div', { class: 'mc-receipt' }, printer, make('div', { class: 'mc-receipt-feed' }, paper)), back);
    return;
  }
  body.append(...lines().map(([key,count]) => cartRow(key,count)), make('div', { class: 'cart-total' }, 'Total', make('strong', {}, euro(total()))));
  const simulate = make('button', { class: 'primary', id: 'simulate', type: 'button' }, 'Simular pedido');
  simulate.onclick = () => { completed = true; renderCart(); body.querySelector('button').focus(); feedback('add'); };
  body.append(make('p', {}, 'Este pedido é uma simulação.'), simulate);
}
function openCart() { completed = false; renderCart(); $('cart').showModal(); }
$('open-cart').onclick = openCart;
$('floating-cart').onclick = openCart;
for (const button of document.querySelectorAll('[data-close]')) button.onclick = () => $(button.dataset.close).close();

activateLayers();
renderMenu();
refreshCart();

/* M CAFÉ checkout only — premium thermal receipt, adapted from Brasita. */
const receiptStyle = document.createElement('style');
receiptStyle.textContent = `
#cart .mc-receipt{margin:12px 0 20px;color:#16362c}
#cart .mc-receipt-printer{position:relative;z-index:2;background:linear-gradient(180deg,#31564a,#102a22);border-radius:14px 14px 5px 5px;padding:14px;color:#f7eedc;text-align:center;font-size:10px;letter-spacing:.18em;box-shadow:0 6px 12px #102d2540}
#cart .mc-receipt-printer i{display:block;height:8px;background:#081a14;border-radius:8px;margin-top:10px;box-shadow:inset 0 2px 3px #000}
#cart .mc-receipt-feed{overflow:hidden;padding-bottom:14px;margin:0 8px;animation:mc-feed 2.1s cubic-bezier(.2,.65,.25,1) both}
#cart .mc-receipt-paper{position:relative;background:#fff8e9;padding:24px 16px 30px;box-shadow:0 12px 24px #102d2520;animation:mc-paper 2.1s cubic-bezier(.2,.65,.25,1) both}
#cart .mc-receipt-paper:after{content:'';position:absolute;bottom:-7px;left:0;right:0;height:8px;background:linear-gradient(135deg,#fff8e9 50%,transparent 51%) 0 0/14px 14px,linear-gradient(225deg,#fff8e9 50%,transparent 51%) 0 0/14px 14px}
#cart .mc-receipt-brand{text-align:center;font-family:Georgia,serif;font-size:clamp(28px,8vw,48px);font-weight:700;letter-spacing:-.06em}
#cart .mc-receipt-center{text-align:center;font-size:11px;line-height:1.5;margin:10px 0}
#cart .mc-receipt-paper .cart-row{font-size:13px;border-bottom:1px dashed #16362c40}
#cart .mc-receipt-paper .cart-total{border-top:1px dashed #16362c80;border-bottom:0}
#cart .mc-receipt-paper .cart-total strong{font-size:26px}
@keyframes mc-feed{from{clip-path:inset(0 0 100% 0)}to{clip-path:inset(0 0 0 0)}}
@keyframes mc-paper{from{transform:translateY(-100%)}to{transform:translateY(0)}}
@media(prefers-reduced-motion:reduce){#cart .mc-receipt-feed,#cart .mc-receipt-paper{animation:none}}
`;
document.head.append(receiptStyle);
