import { asset, booking, currency, labWorlds, menu, packs, places, servicePrice } from './catalog.js?v=2.4';
import { createBeautyBag } from './core/bag.js?v=2.4';
import { sound, transitionSound, unlockSound } from './core/soundmotion.js';
import { mountFilm } from './core/film.js';
import { isCutout, mountWorlds } from './core/worlds.js?v=2.4';

const $ = selector => document.querySelector(selector);
const bag = createBeautyBag(labWorlds);
const dialog = $('#bag');
const serviceDialog = $('#services');
const image = $('#preview-image');
const services = $('#service-list');
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
let world = labWorlds[0];
let service = world.services[0];
let style = world.styles[0];
let place = places[0];
let bagPlace = null;
let soundEnabled = false;
let printed = false;
let returnFocus;
let imageRequest = 0;
const fx = name => { if (soundEnabled) sound(name); };

$('#lab-tabs').innerHTML = labWorlds.map(item => `<button type="button" data-tab="${item.id}">${item.title}</button>`).join('');
$('#place-tabs').innerHTML = places.map((item,index) => `<button type="button" data-place="${item.id}" aria-label="${item.name}">${String(index+1).padStart(2,'0')}</button>`).join('');

const displays = {hair:'rev02-muse', curls:'rev02-ringlets'};
const styleKey = { 'rev02-muse':'hair', 'rev02-ringlets':'curls' };
const compare = $('#compare-range');

function renderImage(id, label) {
  const displayed = displays[id] || id;
  const source = asset(displayed);
  const request = ++imageRequest;
  const canCompare = world.id==='makeup' && id==='makeup';
  const commit = (picked = displayed) => {
    if (imageRequest !== request) return;
    const original = picked === displayed;
    image.src = asset(picked);
    image.alt = original ? 'Referência ilustrativa · ' + label : 'Referência ilustrativa · ' + world.title;
    $('#preview').dataset.cutout = isCutout(picked);
    $('#preview-name').textContent = original ? label : world.title;
    $('#comparison').hidden = !(original && canCompare);
    $('#compare-overlay').hidden = !(original && canCompare);
  };
  if (!image.getAttribute('src') || image.getAttribute('src') === source) {commit();return;}
  const incoming = new Image();
  incoming.src = source;
  incoming.decode().then(() => commit(), () => commit(world.art === displayed ? 'makeup' : world.art));
}

function showSelection() {
  $('#lab-tabs').querySelectorAll('button').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.tab===world.id)));
  $('#lab-service-title').textContent = service.name;
  $('#service-price').textContent = servicePrice(service);
  $('#service-details').textContent = service.description + (service.minutes ? ' ' + service.minutes + ' min.' : '');
  const styles = service.art ? [] : world.styles;
  // Face and Body expose service choices through their gesture-size portrait studio, without imaginary shade variants.
  const treatments = ['face','body'].includes(world.id) ? world.services.slice(0,world.featured) : [];
  $('#style-picker').innerHTML = styles.length ? `
    <p class="eyebrow" id="style-title">${world.id==='hair'?'Inspiração de estilo':'Paleta ilustrativa'}</p>
    <div class="style-buttons" role="group" aria-labelledby="style-title">${styles.map(([name,id,swatch])=>
      `<button type="button" data-style="${id}" aria-pressed="${id===style?.[1]}"><i style="background-color:${swatch}" aria-hidden="true"></i>${name}</button>`).join('')}</div>
  ` : treatments.length ? `<div class="treatments" role="group" aria-label="Tratamentos em destaque">${treatments.map(item=>
    `<button type="button" data-treatment="${item.id}" aria-pressed="${item.id===service.id}"><img src="${asset(item.art||world.art)}" alt="" width="50" height="50" loading="lazy" decoding="async" draggable="false"><span>${item.minutes ? item.minutes+' min' : item.name.replace('Massagem de ','')}</span></button>`).join('')}</div>` : '';
  renderImage(service.art || style?.[1] || world.art, service.art ? service.name : style?.[0] || world.title);
  $('#pricing-note').innerHTML = service.group === 'jeitinho'
    ? `Preços de referência para Campo de Ourique. Consulta as durações na <a href="${packs}">BÆBE</a> e confirma o valor na marcação.`
    : `Preços de referência para Campo de Ourique, conforme a <a href="${menu}">carta oficial</a>.`;
}

function chooseWorld(id, preferred) {
  const next = labWorlds.find(item=>item.id===id);
  if (!next) return;
  if (next !== world) {
    if (soundEnabled) transitionSound(labWorlds.indexOf(next)-labWorlds.indexOf(world));
    world=next;
    service=world.services[0];
    style=service.art ? null : world.styles[0];
  }
  const picked=world.styles.find(item=>item[1]===(styleKey[preferred] || preferred));
  if (picked && !service.art) style=picked;
  const suggested = preferred && world.services.find(item => item.art === preferred);
  if (suggested) {service=suggested;style=null;}
  showSelection();
}
function chooseService(id) {
  const next = world.services.find(item=>item.id===id);
  if (!next) return;
  service=next;
  style=service.art ? null : style || world.styles[0];
  showSelection();
  fx('select');
}

$('#lab-tabs').addEventListener('click',event=>chooseWorld(event.target.closest('button')?.dataset.tab));
$('#style-picker').addEventListener('click',event=>{
  const button=event.target.closest('button');
  if (!button) return;
  if (button.dataset.treatment) {
    chooseService(button.dataset.treatment);
    $(`[data-treatment="${button.dataset.treatment}"]`)?.focus({preventScroll:true});
    return;
  }
  style=world.styles.find(item=>item[1]===button.dataset.style);
  if (!style)return;
  $('#style-picker').querySelectorAll('button').forEach(item=>item.setAttribute('aria-pressed',String(item===button)));
  renderImage(style[1],style[0]);
  fx('select');
});
compare.addEventListener('input',()=>{
  $('#preview').style.setProperty('--split',compare.value+'%');
  compare.setAttribute('aria-valuetext',compare.value+'% violeta, '+(100-compare.value)+'% coral');
});
const clean = value => value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
function showServices(query='') {
  const match=clean(query);
  const result=world.services.filter(item=>clean(item.name).includes(match));
  services.innerHTML=result.length ? result.map(item=>`<li><button type="button" data-service="${item.id}" aria-pressed="${item===service}"><span>${item.name}</span><small>${servicePrice(item)}</small></button></li>`).join('') : '<li class="no-match">Não encontrei esse serviço neste universo.</li>';
}
$('#show-services').addEventListener('click',()=>{
  $('#services-title').textContent=world.title;
  $('#find-service').value='';
  showServices();
  serviceDialog.showModal();
  $('#close-services').focus();
});
$('#find-service').addEventListener('input',event=>showServices(event.target.value));
$('#close-services').addEventListener('click',()=>serviceDialog.close());
serviceDialog.addEventListener('close',()=>$('#show-services').focus({preventScroll:true}));
services.addEventListener('click',event=>{
  const id=event.target.closest('[data-service]')?.dataset.service;
  if (!id)return;
  chooseService(id);
  serviceDialog.close();
});

function renderPlace() {
  $('#place-tabs').querySelectorAll('button').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.place===place.id)));
  const map='https://www.google.com/maps/search/?api=1&query='+encodeURIComponent('BÆBE '+place.name+' '+place.address);
  $('#place').innerHTML=`<h3>${place.name}</h3><p>${place.address}</p><p>${place.hours}</p><p><strong>${place.label}</strong></p><div class="place-actions"><a class="inline-action booking-cta" href="${booking}">Marcar na BÆBE</a><a href="${map}">Como chegar</a>${place.tel ? `<a href="tel:${place.tel}">Ligar</a>` : ''}</div>`;
  if(!reduce.matches) $('#place').animate([{opacity:.65,transform:'translateX(7px)'},{opacity:1,transform:'none'}],{duration:220,easing:'ease-out'});
}
function movePlace(offset) {
  place=places[(places.indexOf(place)+offset+places.length)%places.length];
  renderPlace();
  fx('select');
}
$('#place-tabs').addEventListener('click',event=>{
  const id=event.target.closest('button')?.dataset.place;
  if(id){place=places.find(item=>item.id===id);renderPlace();fx('select');}
});
let placeTouch;
$('#place').addEventListener('pointerdown',e=>{if(!e.target.closest('a'))placeTouch={x:e.clientX,y:e.clientY};},{passive:true});
$('#place').addEventListener('pointerup',e=>{
  if(!placeTouch)return;
  const dx=e.clientX-placeTouch.x,dy=e.clientY-placeTouch.y;
  placeTouch=null;
  if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.3)movePlace(dx<0?1:-1);
});
$('#place').addEventListener('pointercancel',()=>{placeTouch=null;});

function updateCount() {
  const count = bag.items().length;
  document.querySelectorAll('[data-count]').forEach(label => label.textContent = count);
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
    content.innerHTML = '<p class="bag-empty">A tua seleção está vazia.</p><button class="action" type="button" data-bag-action="discover">Explorar serviços</button>';
    return;
  }
  const eligible = places.filter(location => items.every(({service: row}) => location.groups.includes(row.group)));
  if (!eligible.some(item => item.id === bagPlace?.id)) bagPlace = eligible.find(item => item.id === place.id) || eligible[0] || null;
  if (!bagPlace) { content.innerHTML = '<p>Não existe um espaço com disponibilidade confirmada para toda esta seleção. Retira serviços e tenta novamente.</p><button class="action" type="button" data-bag-action="discover">Explorar serviços</button>'; return; }
  const summary = totals(items, bagPlace);
  const note = 'Os preços de referência são de Campo de Ourique. Confirma o valor e a duração no sistema oficial. A seleção fica neste dispositivo.';
  if (printed) {
    content.innerHTML = `<div class="receipt"><div class="receipt-slot" aria-hidden="true"></div><div class="receipt-window"><div class="receipt-paper">
      <p class="eyebrow">BÆBE / BEAUTY IN MOTION</p><h3>A tua seleção</h3><p>${bagPlace.name}</p>
      <ul>${items.map(({world: itemWorld, service: row, styleId}) => `<li><span>${row.name}<small>${itemWorld.styles.find(item => item[1] === styleId)?.[0] || itemWorld.title}</small></span><strong>${bagPlace.id === 'ourique' || row.group === 'jeitinho' ? servicePrice(row) : 'Sob consulta'}</strong></li>`).join('')}</ul>
      <p><strong>${summary.price}</strong></p><p>${summary.time}</p><small>Resumo de seleção · Demonstração PLUGUZ</small>
    </div></div></div><p>${note}</p><div class="bag-actions"><a class="action add booking-cta" href="${booking}">Continuar para a reserva oficial</a><button type="button" class="action secondary" data-bag-action="edit">Editar seleção</button></div>`;
    return;
  }
  content.innerHTML = `<ul class="bag-items">${items.map(({world: itemWorld, service: row, styleId}) => {
    const picked = itemWorld.styles.find(item => item[1] === styleId);
    return `<li><img src="${asset(row.art || styleId || itemWorld.art)}" alt="" width="52" height="52"><div><strong>${row.name}</strong><small>${picked ? picked[0] : itemWorld.title}</small></div><button type="button" data-remove="${row.id}" aria-label="Retirar ${row.name}">Retirar</button></li>`;
  }).join('')}</ul>
  <div class="bag-locations"><label for="bag-place">Onde queres marcar?</label><select id="bag-place">${places.map(item => { const available = eligible.some(location => location.id === item.id); return `<option value="${item.id}" ${item.id === bagPlace.id ? 'selected' : ''} ${available ? '' : 'disabled'}>${item.name}${available ? '' : ' · seleção não disponível'}</option>`; }).join('')}</select><small class="bag-location-note">Os sete espaços estão listados. Os espaços indisponíveis para a seleção atual aparecem desativados; confirma os serviços na reserva oficial.</small></div>
  <div class="bag-summary"><strong>${summary.price} · ${summary.time}</strong><small>${note}</small></div>
  <button type="button" class="action add" data-bag-action="print">Ver o meu resumo</button>`;
}

$('#add').addEventListener('click', () => {
  const added = bag.add({worldId:world.id, serviceId:service.id, styleId:style?.[1] || null});
  updateCount();
  const count = $('#bag-toggle [data-count]');
  if (!reduce.matches) count.animate([{opacity:.48},{opacity:1}],{duration:350,easing:'ease-out'});
  $('#status').textContent = added ? 'Guardado na Beauty Bag' : 'Seleção atualizada na Beauty Bag';
  fx('add');
});
document.querySelectorAll('.bag-open').forEach(button => button.addEventListener('click', event => {
  returnFocus = event.currentTarget;
  printed = false;
  renderBag();
  dialog.showModal();
  $('#bag .close').focus();
}));
$('#bag .close').addEventListener('click', () => dialog.close());
dialog.addEventListener('close', () => returnFocus?.focus());
dialog.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  if (button.dataset.remove) {
    bag.remove(button.dataset.remove);
    updateCount();
    renderBag();
    (dialog.querySelector('[data-remove]') || $('#bag .close')).focus();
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

showSelection();
renderPlace();
updateCount();
mountWorlds(chooseWorld,()=>fx('select'));
mountFilm(delta=>{if(soundEnabled)transitionSound(delta);});
