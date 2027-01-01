import { items, categories, venue } from './menu.js?v=2.3';
import { mountFilm } from './core/film-rev023.js';
import { mountReceipt } from './core/receipt.js';
import { mountReservation } from './core/reservation.js?v=2.3';

const $ = query => document.querySelector(query);
const menu = $('#menu-grid');
const menuSearch = $('#menu-search');
const product = $('#product');
const cartDialog = $('#cart');
const byId = new Map(items.map(item=>[item.id,item]));
const priceFormat = new Intl.NumberFormat('pt-PT',{style:'currency',currency:'EUR'});
const money = cents => cents===null ? 'Sob consulta' : priceFormat.format(cents/100);
const imagePath = id => 'media/'+id+'.webp';
const clean = value => value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('pt-PT');
const selection = new Map();
let current = items[0], units = 1, category = 'Toda a carta', focusReturn = null, receiptFromCart = false;

$('#official-menu').href=venue.menu;
$('#map').href=venue.map;
$('#phone').href='tel:'+venue.phone;
$('#instagram').href=venue.instagram;

function lineData(key) {
  const [id,variantId] = key.split(':');
  const item = byId.get(id);
  if (!item) return null;
  const variant = item.variants.find(([id])=>id===variantId);
  if (variantId && !variant) return null;
  return {item, variant, cents:item.cents===null ? null : item.cents+(variant?.[2]||0)};
}

// Each visit begins with an empty demonstration order.

function persist() {
  $('#bag-count').textContent=[...selection.values()].reduce((sum,count)=>sum+count,0);
}

const thumbObserver='IntersectionObserver' in window ? new IntersectionObserver(entries=>{
  for(const entry of entries){
    if (!entry.isIntersecting || !entry.target.isConnected) continue;
    thumbObserver.unobserve(entry.target);
    entry.target.src=entry.target.dataset.src;
  }
},{rootMargin:'520px 0px'}) : null;

function menuCard(item,index) {
  const button=document.createElement('button');
  button.type='button';
  button.className='dish';
  button.dataset.dish=item.id;
  button.setAttribute('aria-haspopup','dialog');
  const art=document.createElement('span');
  art.className='dish-art';
  const image=new Image(430,390);
  image.alt='';
  image.decoding='async';
  image.draggable=false;
  image.dataset.src=imagePath(item.id);
  if(index<4 || !thumbObserver)image.src=image.dataset.src;
  else thumbObserver.observe(image);
  art.append(image);
  const name=document.createElement('span');
  name.className='dish-name';
  name.textContent=item.name;
  const price=document.createElement('span');
  price.className='dish-price';
  price.textContent=item.cents===null?'Confirmar na casa':money(item.cents);
  const description=document.createElement('span');
  description.className='dish-description';
  description.textContent=item.description;
  button.append(art,name,description,price);
  return button;
}

function renderMenu() {
  const term=clean(menuSearch.value.trim());
  const shown=items.filter(item=>(category==='Toda a carta'||item.category===category)&&
    (!term||clean([item.name,item.description,item.category].join(' ')).includes(term)));
  thumbObserver?.disconnect();
  menu.replaceChildren();
  $('#results').textContent=shown.length+' opções';
  if (!shown.length) {
    const message=document.createElement('p');
    message.className='no-results';
    message.textContent='Nenhum resultado. Experimenta outro prato ou categoria.';
    menu.append(message);
    return;
  }
  let offset=0;
  for(const name of categories) {
    const group=shown.filter(item=>item.category===name);
    if (!group.length) continue;
    const section=document.createElement('section');
    section.className='menu-section';
    const title=document.createElement('h3');
    title.textContent=name;
    if(group.every(item=>item.cents===null)){const note=document.createElement('p');note.className='reference-note';note.textContent='Referências da casa · preços a confirmar';section.append(title,note);}

    const row=document.createElement('div');
    row.className='dishes';
    row.append(...group.map(item=>menuCard(item,offset++)));
    if(!title.isConnected && !section.contains(title)) section.append(title);
    section.append(row);
    menu.append(section);
  }
}

const categoryList=$('#categories');
for(const label of ['Toda a carta',...categories]){
  const button=document.createElement('button');
  button.type='button';
  button.textContent=label;
  button.setAttribute('aria-pressed',String(label===category));
  button.onclick=()=>{
    if(label===category)return;
    category=label;
    for(const tab of categoryList.children)tab.setAttribute('aria-pressed',String(tab===button));
    renderMenu();
    const offset=categoryList.getBoundingClientRect().top-(document.querySelector('.top').getBoundingClientRect().bottom);
    if(offset<4) document.querySelector('#menu-grid').scrollIntoView({block:'start',behavior:'smooth'});
  };
  categoryList.append(button);
}
let searchTimer;
menuSearch.addEventListener('input',()=>{
  clearTimeout(searchTimer);
  searchTimer=setTimeout(renderMenu,100);
});

function currentKey() {
  const extra=$('#product-variant')?.value;
  return current.id+(extra ? ':'+extra : '');
}
function updateProduct() {
  const data=lineData(currentKey());
  $('#quantity').value=units;
  $('#minus').disabled=units<=1;
  $('#plus').disabled=units>=99;
  $('#product-price').textContent=money(data.cents===null?null:data.cents*units);
  const picture=data.variant?.[0]==='pear-vegan'?'pear-vegan':current.id;
  const image=$('#product-image');
  if (image.getAttribute('src')!==imagePath(picture))image.src=imagePath(picture);
}
function openProduct(item,source) {
  focusReturn=source;
  current=item;
  units=1;
  $('#product-category').textContent=item.category;
  $('#product-name').textContent=item.name;
  $('#product-description').textContent=item.description+(item.cents===null?' Disponibilidade e preço a confirmar com o Lídia.':'');
  $('#product-image').alt='Imagem ilustrativa de '+item.name;
  const variants=$('#product-variants');
  variants.replaceChildren();
  if(item.variants.length){
    const label=document.createElement('label');
    label.htmlFor='product-variant';
    label.textContent='Escolher apresentação';
    const picker=document.createElement('select');
    picker.id='product-variant';
    picker.add(new Option('Apresentação da carta',''));
    for(const [id,title,amount] of item.variants)picker.add(new Option(title+' · +'+money(amount),id));
    picker.onchange=updateProduct;
    variants.append(label,picker);
  }
  updateProduct();
  product.showModal();
  product.querySelector('.close').focus({preventScroll:true});
}
menu.addEventListener('click',event=>{
  const button=event.target.closest('[data-dish]');
  if(button)openProduct(byId.get(button.dataset.dish),button);
});
$('#minus').onclick=()=>{units=Math.max(1,units-1);updateProduct();};
$('#plus').onclick=()=>{units=Math.min(99,units+1);updateProduct();};
$('#add').onclick=()=>{
  const key=currentKey();
  const old=selection.get(key)||0;
  const next=Math.min(99,old+units);
  selection.set(key,next);
  persist();
  $('#announcement').textContent=next===old?'Limite de 99 unidades.':(next-old)+' × '+current.name+' no pedido.';
  product.close();
};
product.querySelector('.close').onclick=()=>product.close();
product.addEventListener('close',()=>focusReturn?.focus({preventScroll:true}));

function renderCart() {
  const container=$('#cart-items');
  container.replaceChildren();
  let total=0, hasUnpriced=false;
  for(const [key,count] of selection){
    const data=lineData(key);
    if(!data)continue;
    hasUnpriced ||= data.cents===null;
    total+=(data.cents||0)*count;
    const row=document.createElement('div');
    row.className='cart-line';
    const title=document.createElement('div');
    const strong=document.createElement('strong');
    strong.textContent=data.item.name+(data.variant?' · '+data.variant[1]:'');
    const detail=document.createElement('small');
    detail.textContent=money(data.cents===null?null:data.cents*count);
    title.append(strong,detail);
    const qty=document.createElement('div');
    qty.className='quantity';
    for(const delta of [-1,0,1]){
      const element=document.createElement(delta?'button':'span');
      element.textContent=delta<0?'−':delta>0?'+':String(count);
      if(delta){
        element.type='button';
        element.setAttribute('aria-label',(delta<0?'Retirar uma unidade de ':'Adicionar uma unidade de ')+data.item.name);
        element.onclick=()=>{
          const next=Math.min(99,count+delta);
          if(next>0) selection.set(key,next); else selection.delete(key);
          persist();
          renderCart();
          (container.querySelector('button')||cartDialog.querySelector('.close')).focus({preventScroll:true});
        };
      }
      qty.append(element);
    }
    row.append(title,qty);
    container.append(row);
  }
  if(!selection.size)container.textContent='O pedido está vazio.';
  $('#cart-total-label').textContent=hasUnpriced?'Subtotal com preço':'Total estimado';
  $('#cart-total').textContent=money(hasUnpriced&&!total?null:total);
  $('#print').disabled=!selection.size;
}

const receipt=mountReceipt({brand:'Lídia',subtitle:'Restaurante & Bar · Picoas',demo:true,
  onFinish:()=>{receiptFromCart=false;$('#ementa').scrollIntoView();},
  onBack:()=>{if(receiptFromCart){cartDialog.showModal();renderCart();$('#print').focus({preventScroll:true});}}
});
$('#bag-toggle').onclick=()=>{renderCart();cartDialog.showModal();cartDialog.querySelector('.close').focus({preventScroll:true});};
cartDialog.querySelector('.close').onclick=()=>cartDialog.close();
$('#print').onclick=()=>{
  const rows=[...selection].map(([key,quantity])=>{
    const {item,variant,cents}=lineData(key);
    return {name:item.name+(variant?' · '+variant[1]:''),quantity,unitCents:cents??0,unpriced:cents===null};
  });
  const hasUnpriced=rows.some(row=>row.unpriced);
  const details=hasUnpriced?['Os artigos sob consulta não entram no subtotal.']:[];
  receiptFromCart=true;
  cartDialog.close();
  receipt.open({items:rows,hasUnpriced,details});
};
document.addEventListener('contextmenu',event=>{if(event.target.matches('img[draggable=false]'))event.preventDefault();});
persist();
renderMenu();
mountFilm();
mountReservation(venue);
