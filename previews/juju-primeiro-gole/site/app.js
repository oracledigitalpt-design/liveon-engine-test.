'use strict';

const $ = id => document.getElementById(id);
const categories = window.jujuCatalogue;
const products = categories.flatMap(group => group.items.map(item => ({
  ...item, category: group.label, tint: group.tint,
})));
const initial = categories[0];
const hero = document.querySelector('.intro');
const heroLayer = $('hero-image');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const order = 'https://glovoapp.com/pt/pt/lisboa/stores/juju-juice-bar-lis';
const uber = 'https://www.ubereats.com/pt/store/juju-juice-bar-saldanha/9X2qoHgpQHqJS5edGOMztQ';
const currency = new Intl.NumberFormat('pt-PT', { style: 'currency', currency: 'EUR' });
const dialog = $('product');
const filters = $('filters');
const query = $('query');
const scene = $('scene');
let current = initial;
let opener;
let frame = 0;
let savedScroll = 0;

function element(tag, value, className) {
  const node = document.createElement(tag);
  if (value) node.textContent = value;
  if (className) node.className = className;
  return node;
}

function photo(src, alt, className, lazy = true) {
  const img = element('img', '', className);
  img.alt = alt;
  img.decoding = 'async';
  if (lazy) img.loading = 'lazy';
  img.src = src;
  return img;
}

function monogram(name) {
  const glyph = element('span', name.trim().slice(0, 2), 'type-art');
  glyph.setAttribute('aria-hidden', 'true');
  return glyph;
}

function deliveryLink(label, url, className) {
  const link = element('a', label, className);
  link.href = url;
  link.target = '_blank';
  link.rel = 'noopener';
  return link;
}

function bindPhotoFallback(image, name) {
  image.addEventListener('error', () => image.replaceWith(monogram(name)), { once: true });
  return image;
}

function productButton(item) {
  const button = element('button', '', 'product-row');
  button.type = 'button';
  button.dataset.product = item.id;
  const picture = element('span', '', 'thumb');
  picture.style.setProperty('--tint', item.tint);
  picture.append(item.photo ? bindPhotoFallback(photo(item.photo, ''), item.name) : monogram(item.name));
  const label = element('span', '', 'product-label');
  label.append(element('strong', item.name), element('small', item.category));
  button.append(picture, label, element('span', currency.format(item.price / 100), 'product-price'));
  return button;
}

function renderRail() {
  const search = query.value.trim();
  const filtered = LiveonCatalogue.filterList(products, search ? 'Todos' : current.label, search);
  $('list-title').textContent = search ? 'Resultados' : current.label;
  $('results').textContent = filtered.length + (filtered.length === 1 ? ' artigo' : ' artigos');
  $('rail').replaceChildren(...filtered.map(productButton));
  if (!filtered.length) $('rail').append(element('p', 'Sem resultados. Experimenta outro nome ou ingrediente.'));
}

function showCategory(category, animate = true) {
  current = category;
  for (const button of filters.querySelectorAll('button')) {
    button.setAttribute('aria-pressed', String(button.dataset.category === category.key));
  }
  const item = category.items.find(entry => entry.lead) || category.items[0];
  scene.dataset.category = category.key;
  scene.style.setProperty('--scene-bg', category.tint);
  $('scene-category').textContent = category.label;
  $('scene-name').textContent = item.name;
  $('scene-description').textContent = item.desc;
  $('scene-item').dataset.product = item.id;
  const figure = element('figure');
  const cinematic = category === initial;
  const source = cinematic ? 'media/primeiro-gole.webp' : item.photo;
  if (source) {
    figure.append(bindPhotoFallback(photo(source, item.name), item.name));
    if (item.illustrative || cinematic) figure.append(element('figcaption', 'Imagem ilustrativa'));
    $('scene-media').replaceChildren(figure);
  } else {
    $('scene-media').replaceChildren(monogram(item.name));
  }
  if (animate && !motion.matches) {
    $('scene-media').getAnimations().forEach(animation => animation.cancel());
    $('scene-media').animate([{opacity: .45, transform:'translateX(12px)'}, {opacity:1, transform:'translateX(0)'}], {duration:280,easing:'ease-out'});
  }
  renderRail();
}

for (const category of categories) {
  const button = element('button', category.label);
  button.type = 'button';
  button.dataset.category = category.key;
  button.addEventListener('click', () => {
    query.value = '';
    showCategory(category);
    button.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'});
  });
  filters.append(button);
}

function showProduct(id, trigger) {
  const item = products.find(entry => entry.id === id);
  if (!item || dialog.open) return;
  savedScroll = window.scrollY;
  opener = trigger;
  const content = element('div');
  const source = item.photo || (item.id === 'juju-the-juice' ? 'media/primeiro-gole.webp' : '');
  if (source) {
    const media = element('figure', '', 'detail-media');
    media.append(bindPhotoFallback(photo(source, item.name, 'detail-image', false), item.name));
    if (item.illustrative) media.append(element('figcaption', 'Imagem ilustrativa', 'attribution'));
    content.append(media);
  }
  const body = element('div', '', 'detail-body');
  const title = element('h2', item.name);
  title.id = 'product-name';
  body.append(element('p', item.category, 'eyebrow'), title);
  if (item.desc) body.append(element('p', item.desc));
  const viaUber = item.channel === 'Uber Eats';
  const channel = viaUber ? 'Uber Eats' : 'Glovo';
  const price = currency.format(item.price / 100);
  body.append(
    element('strong', price),
    element('p', 'Preço de entrega · ' + channel, 'product-source'),
    deliveryLink(viaUber ? 'Pedir no Uber Eats' : 'Pedir na Glovo', viaUber ? uber : order, 'main-link')
  );
  if (item.counter) {
    body.append(element('p', 'Preço ao balcão', 'product-source'));
    const variants = element('dl', '', 'detail-variants');
    for (const option of item.counter) {
      variants.append(element('dt', option.size), element('dd', currency.format(option.price / 100)));
    }
    body.append(variants, deliveryLink('Ver na ementa de balcão', item.counterUrl, 'text-link'));
  }
  content.append(body);
  $('product-body').replaceChildren(content);
  dialog.showModal();
  dialog.scrollTop = 0;
}

document.addEventListener('click', event => {
  const trigger = event.target.closest('[data-product]');
  if (trigger) showProduct(trigger.dataset.product, trigger);
});
$('close-product').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => {
  if (event.target !== dialog) return;
  const box = dialog.getBoundingClientRect();
  if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dialog.close();
});
dialog.addEventListener('close', () => {
  opener?.focus({ preventScroll:true });
  if (Math.abs(window.scrollY - savedScroll) > 1) window.scrollTo({top:savedScroll,behavior:'instant'});
});
query.addEventListener('input', renderRail);

function updateCamera() {
  const distance = Math.max(100, hero.offsetHeight - hero.firstElementChild.offsetHeight);
  const position = Math.min(1, Math.max(0, -hero.getBoundingClientRect().top / distance));
  hero.style.setProperty('--progress', motion.matches ? 1 : (1 - (1 - position) ** 2).toFixed(4));
  frame = 0;
}

function requestCamera() {
  if (!frame) frame = requestAnimationFrame(updateCamera);
}
window.addEventListener('scroll', requestCamera, {passive:true});
window.addEventListener('resize', requestCamera);
motion.addEventListener('change', requestCamera);
showCategory(initial, false);
updateCamera();
