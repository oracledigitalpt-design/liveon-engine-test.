'use strict';

(() => {
  const $ = id => document.getElementById(id);
  const groups = window.jujuCatalogue;
  const items = groups.flatMap(group => group.items.map(item => ({...item,group})));
  const illustrative = new Set([
    'juju-the-juice','pink-therapy','green-please','chicken-teriyaki','thai','burrata','pink-cloud',
    'brownie-de-chocolate','antiox','croissant-salmon','empanada-de-pato-com-laranja',
    'salmao-fumado-espinafres-e-queijo-feta','croissant-de-compota-e-manteiga','strawberry-matcha',
    'pistachio','agua-pedras-limao','affogato','salted-caramel','chocolat','golden-latte','mango-matcha',
    'purple-chocolate-cookie','espresso','descafeinado','espresso-duplo','americano','flat-white',
    'garlic-club','ham-e-twist','salmon','roast-beef','pulled-pork','veggie','juju-wasabi','egg-e-bacon',
    'latte','cold-brew','capuccino','cold-brew-latte','matcha-latte','espinafres-e-ricota-unidade','red-velvet',
  ]);
  const ingredients = {
    'juju-the-juice':['pomegranate','orange','mint'],
    'pink-therapy':['pitaya','coconut','ice'],
    'green-please':['kiwi','ice'],
    'chicken-teriyaki':['avocado','onion'],
    'pink-cloud':['ice'],
    'strawberry-matcha':['ice'],
    'red-velvet':['ice'],
  };
  const labels = {'signature-juices':'Sumos','juice-bar':'Sumos','smoothies':'Smoothies',
    'protein-shakes':'Batidos',sandwiches:'Sanduíches','salad-bar':'Saladas','cafe-co':'Café'};
  const counter = $('balcao');
  const canvas = $('canvas');
  const stack = $('food-stack');
  const categoryNav = $('categories');
  const strip = $('strip');
  const details = $('details');
  const selection = $('selection');
  const query = $('query');
  const groupFilter = $('group-filter');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const money = new Intl.NumberFormat('pt-PT',{style:'currency',currency:'EUR'});
  const glovo = 'https://glovoapp.com/pt/pt/lisboa/stores/juju-juice-bar-lis';
  const uber = 'https://www.ubereats.com/pt/store/juju-juice-bar-saldanha/9X2qoHgpQHqJS5edGOMztQ';
  let category = groups[0];
  let selected = items[0];
  let gesture;
  let artworkRevision = 0;
  let shown = 18;
  const basket = new Map();

  function node(tag,text,className) {
    const element = document.createElement(tag);
    if (text) element.textContent = text;
    if (className) element.className = className;
    return element;
  }
  function alpha(id) { return 'media/alpha/'+id+'.webp'; }
  function image(item,className,lazy=false) {
    const img = node('img','',className);
    img.alt = '';
    img.draggable = false;
    img.decoding = 'async';
    if (lazy) img.loading = 'lazy';
    img.src = alpha(item.id);
    return img;
  }
  function lookup(id) { return items.find(item => item.id === id); }
  function price(item) { return item.counter ? item.counter[0].price : item.price; }
  function source(item) {
    return item.counter ? item.counter[0].size+' · Balcão' : 'Entrega · '+(item.channel || 'Glovo');
  }
  function neighbors() {
    const index = category.items.findIndex(item => item.id === selected.id);
    return [-1,1].map(delta=>LiveonSensory.neighbor(category.items,index,delta));
  }
  function pose(dx=0,dy=0) {
    if (reduced.matches) return;
    const profile = ['sandwiches','bagels','salad-bar','quiches'].includes(category.key) ? 'heavy' : 'liquid';
    const [pan,lift,pitch,rotate] = LiveonSensory.motion(dx,dy,canvas.clientWidth,profile);
    for (const [key,value] of Object.entries({pan:pan+'px',lift:lift+'px',pitch:pitch+'deg',rotate:rotate+'deg',light:LiveonSensory.light(pan)+'%'})) {
      counter.style.setProperty('--'+key,value);
    }
  }
  function renderArt(item,dir) {
    const revision = ++artworkRevision;
    const img = image(item,'plate-product');
    const pieces = (ingredients[item.id] || []).map((id,index) => {
      const piece = node('img','','layer layer-'+index);
      piece.alt = '';
      piece.src = alpha(id);
      return piece;
    });
    function update() {
      if (revision !== artworkRevision) return;
      stack.replaceChildren(img,...pieces);
      pose();
      if (!reduced.matches && dir) {
        img.animate([{translate:Math.sign(dir)*48+'px 9px',opacity:.25},{translate:'0 0',opacity:1}],{
          duration:380,easing:'cubic-bezier(.16,1,.3,1)',
        });
      }
    }
    img.decode().then(update,update);
    [...canvas.querySelectorAll('.peek')].forEach((peek,index)=>{
      const next = neighbors()[index];
      peek.hidden = category.items.length < 2;
      if (next && !peek.hidden) peek.src = alpha(next.id);
    });
  }
  function show(item, jump=false,dir=0) {
    if (!item) return;
    const changed = category !== item.group;
    category = item.group;
    selected = item;
    if (changed || !strip.children.length) {
      strip.replaceChildren(...category.items.map(entry => {
        const product = lookup(entry.id);
        const button = node('button');
        button.type = 'button';
        button.dataset.product = product.id;
        button.append(image(product,'',true),node('span',product.name));
        button.addEventListener('click',()=>show(product,true,1));
        return button;
      }));
    }
    for (const button of categoryNav.children) button.setAttribute('aria-pressed',String(button.dataset.key===category.key));
    for (const button of strip.children) button.setAttribute('aria-pressed',String(button.dataset.product===item.id));
    if (jump) {
      categoryNav.querySelector('[aria-pressed=true]')?.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'});
      strip.querySelector('[aria-pressed=true]')?.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'});
    }
    counter.style.setProperty('--tint',category.tint);
    $('shelf-name').textContent = labels[category.key] || category.label;
    $('product-category').textContent = category.label;
    $('product-title').textContent = item.name;
    $('product-desc').textContent = item.desc;
    $('product-price').textContent = money.format(price(item)/100);
    $('product-price-source').textContent = source(item);
    $('scene-credit').hidden = !(illustrative.has(item.id) || item.illustrative);
    $('more').dataset.details = item.id;
    renderArt(item,dir);
  }
  for (const group of groups) {
    const button = node('button',group.label);
    button.type = 'button';
    button.dataset.key = group.key;
    button.addEventListener('click',()=>show(lookup(group.items.find(item=>item.lead)?.id || group.items[0].id),false,1));
    categoryNav.append(button);
  }

  canvas.addEventListener('pointerdown',event=>{
    if (!event.isPrimary) return;
    gesture = {id:event.pointerId,x:event.clientX,y:event.clientY};
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener('pointermove',event=>{
    if (gesture && gesture.id===event.pointerId) pose(event.clientX-gesture.x,event.clientY-gesture.y);
    else if (event.pointerType==='mouse') {
      const r=canvas.getBoundingClientRect();
      pose((event.clientX-r.left-r.width/2)*.12,(event.clientY-r.top-r.height/2)*.16);
    }
  });
  canvas.addEventListener('pointerleave',()=>{if(!gesture)pose();});
  canvas.addEventListener('pointercancel',()=>{gesture=undefined;pose();});
  canvas.addEventListener('pointerup',event=>{
    if (!gesture || gesture.id!==event.pointerId) return;
    const [dx,dy]=[event.clientX-gesture.x,event.clientY-gesture.y];
    gesture=undefined;
    pose();
    if (Math.abs(dx)<43 || Math.abs(dx)<Math.abs(dy)*1.15 || category.items.length<2) return;
    const candidates=neighbors();
    show(lookup(candidates[dx>0?0:1].id),false,dx>0?-1:1);
  });

  canvas.addEventListener('keydown', event=>{
    if (!['ArrowLeft','ArrowRight'].includes(event.key) || category.items.length<2) return;
    event.preventDefault();
    const right=event.key==='ArrowRight';
    show(lookup(neighbors()[right ? 1 : 0].id),false,right ? 1 : -1);
  });

  function renderGallery() {
    const term = query.value.trim();
    const found = LiveonCatalogue.filterList(items.map(item=>({...item,category:item.group.label})),
      groupFilter.value || 'Todos',term);
    $('matches').textContent=found.length+' '+(found.length===1?'artigo':'artigos')
      +(found.length>shown?' · '+shown+' visíveis':'');
    $('show-more').hidden=found.length<=shown;
    $('all-products').replaceChildren(...found.slice(0,shown).map(item=>{
      const card=node('article','','menu-item');
      const open=node('button','','gallery-item');
      open.type='button';
      open.append(image(item,'',true),node('strong',item.name),node('span',money.format(price(item)/100)));
      open.setAttribute('aria-label','Ver ficha de '+item.name);
      open.dataset.details=item.id;
      const add=node('button','+','quick-add');
      add.type='button';
      add.dataset.addProduct=item.id;
      add.setAttribute('aria-label','Juntar '+item.name+' à seleção');
      card.append(open,node('small',source(item)),add);
      return card;
    }));
    if(!found.length)$('all-products').append(node('p','Sem resultados. Experimenta pesquisar outro ingrediente.'));
  }
  for (const label of ['Todas as categorias',...groups.map(group=>group.label)]) {
    const option=node('option',label);
    option.value=label==='Todas as categorias'?'':label;
    groupFilter.append(option);
  }
  function applyFilters(){shown=18;renderGallery();}
  query.addEventListener('input',applyFilters);
  groupFilter.addEventListener('change',applyFilters);
  $('show-more').addEventListener('click',()=>{
    shown+=18;
    const previous=$('all-products').children.length;
    renderGallery();
    $('all-products').children[previous]?.querySelector('button')?.focus({preventScroll:true});
  });
  renderGallery();

  function goToItem(item) {
    if(!item)return;
    show(item,false,1);
    counter.focus({preventScroll:true});
    counter.scrollIntoView({block:'start',behavior:reduced.matches?'instant':'smooth'});
  }

  function link(text,url,className) {
    const anchor=node('a',text,className);
    anchor.href=url;
    anchor.target='_blank';
    anchor.rel='noopener';
    return anchor;
  }
  function showDetails(item) {
    if(!item) return;
    $('details-title').textContent=item.name;
    const body=$('details-body');
    body.replaceChildren(image(item,''));
    if(illustrative.has(item.id) || item.illustrative) body.append(node('small','Imagem ilustrativa'));
    if(item.desc)body.append(node('p',item.desc));
    if(item.counter){
      const dl=node('dl');
      for(const row of item.counter)dl.append(node('dt',row.size+' ao balcão'),node('dd',money.format(row.price/100)));
      body.append(dl);
    }
    const viaUber=item.channel==='Uber Eats';
    const add=node('button','Juntar à seleção','quiet');
    add.type='button';
    add.dataset.addProduct=item.id;
    const share=node('button','Copiar ligação do artigo','quiet');
    share.type='button';
    const feedback=node('p');
    feedback.setAttribute('role','status');
    share.addEventListener('click',async()=>{
      const itemURL=new URL('ementa.html',location.href);
      itemURL.searchParams.set('produto',item.id);
      if(await copy(itemURL.href))feedback.textContent='Ligação copiada.';
      else{
        const field=node('input');
        field.value=itemURL.href;
        field.readOnly=true;
        field.setAttribute('aria-label','Ligação do artigo');
        body.append(field);
        field.select();
      }
    });
    const actions=node('div','','details-actions');
    actions.append(link(viaUber?'Pedir no Uber Eats':'Pedir na Glovo',viaUber?uber:glovo,'add'),add);
    body.append(node('p',money.format(item.price/100)+' · Entrega '+(viaUber?'Uber Eats':'Glovo')),
      actions,share,feedback);
    details.showModal();
  }
  document.addEventListener('click',event=>{
    const trigger=event.target.closest('[data-details]');
    if(trigger)showDetails(lookup(trigger.dataset.details));
    const stageTrigger=event.target.closest('[data-stage-product]');
    if(stageTrigger){event.preventDefault();goToItem(lookup(stageTrigger.dataset.stageProduct));}
    const addTrigger=event.target.closest('[data-add-product]');
    if(addTrigger)addItems([lookup(addTrigger.dataset.addProduct)],addTrigger);
    if(event.target.closest('[data-selection]')){updateBasket();selection.showModal();}
    if(event.target.closest('[data-order]'))$('delivery').showModal();
    event.target.closest('[data-close]')?.closest('dialog')?.close();
  });

  try {
    const saved=JSON.parse(sessionStorage.getItem('juju-selection') || '[]');
    for (const [id, quantity] of saved) {
      const item=lookup(id);
      if (item && Number.isInteger(quantity) && quantity>0 && quantity<=99) basket.set(id,{item,quantity});
    }
  } catch {}

  function updateBasket() {
    try {
      sessionStorage.setItem('juju-selection',JSON.stringify([...basket].map(([id,line])=>[id,line.quantity])));
    } catch {}
    const count=[...basket.values()].reduce((sum,entry)=>sum+entry.quantity,0);
    $('selection-count').textContent=count;
    $('dock-count').textContent=count;
    $('selection-order').hidden=!count;
    $('selection-tools').hidden=!count;
    $('selection-browse').hidden=Boolean(count);
    $('selection-items').replaceChildren(...[...basket.values()].map(({item,quantity})=>{
      const row=node('div','','selection-line');
      const remove=node('button','Retirar 1');
      remove.type='button';
      remove.setAttribute('aria-label','Retirar uma unidade de '+item.name);
      remove.addEventListener('click',()=>{
        if(quantity>1)basket.set(item.id,{item,quantity:quantity-1});
        else basket.delete(item.id);
        updateBasket();
      });
      row.append(node('span',item.name),node('strong','× '+quantity),remove);
      return row;
    }));
    if(!basket.size)$('selection-items').append(node('p','Ainda não juntaste produtos.'));
  }
  function addItems(products, trigger) {
    const chosen=products.filter(Boolean);
    if(!chosen.length)return;
    for(const item of chosen)basket.set(item.id,{item,quantity:Math.min(99,(basket.get(item.id)?.quantity||0)+1)});
    updateBasket();
    $('notice').textContent=chosen.map(item=>item.name).join(' e ')+' na seleção';
    if(trigger?.classList.contains('quick-add')){
      trigger.textContent='✓';
      if(trigger.feedback)clearTimeout(trigger.feedback);
      trigger.feedback=setTimeout(()=>{trigger.textContent='+';},1000);
    } else if (trigger && details.contains(trigger)) {
      trigger.textContent='Juntar outra unidade';
    }
    if(!reduced.matches)$('selection-count').animate([{scale:1.35},{scale:1}],{duration:280});
  }
  $('add').addEventListener('click',()=>addItems([selected]));

  async function copy(value) {
    try{await navigator.clipboard.writeText(value);return true;}catch{return false;}
  }
  $('copy-selection').addEventListener('click',async()=>{
    const rows=[...basket.values()].map(({item,quantity})=>quantity+' × '+item.name);
    const value=['JUJU · Saldanha',...rows,'Av. Duque de Ávila 40A, Lisboa'].join('\n');
    const fallback=$('copy-fallback');
    fallback.hidden=await copy(value);
    $('copy-status').textContent=fallback.hidden?'Seleção copiada.':'Seleciona o texto para copiar.';
    if(!fallback.hidden){fallback.value=value;fallback.select();}
  });

  const pairings=[
    {label:'Pequeno-almoço',name:'Café & croissant',ids:['flat-white','croissant-de-compota-e-manteiga']},
    {label:'Almoço',name:'Bagel & sumo',ids:['chicken-teriyaki','juju-the-juice']},
    {label:'Lanche',name:'Smoothie & brownie',ids:['pink-therapy','brownie-de-chocolate']},
  ];
  let pairing=pairings[0];
  function renderPairing(pair) {
    pairing=pair;
    $('pairing-name').textContent=pair.name;
    const products=pair.ids.map(lookup);
    $('pairing-art').replaceChildren(...products.map(item=>image(item,'',true)));
    $('pairing-items').replaceChildren(...products.map(item=>{
      const button=node('button',item.name,'quiet');
      button.type='button';
      button.dataset.details=item.id;
      return button;
    }));
    [...$('pairing-tabs').children].forEach((button,index)=>button.setAttribute('aria-pressed',String(pairings[index]===pair)));
  }
  pairings.forEach(pair=>{
    const button=node('button',pair.label);
    button.type='button';
    button.addEventListener('click',()=>renderPairing(pair));
    $('pairing-tabs').append(button);
  });
  renderPairing(pairing);
  $('pairing-add').addEventListener('click',event=>{
    addItems(pairing.ids.map(lookup),event.currentTarget);
    selection.showModal();
  });
  $('quick-order').addEventListener('click',event=>{
    event.preventDefault();
    $('delivery').showModal();
  });
  const receipt=LiveonReceipt.mount({brand:'JUJU',subtitle:'Seleção de sabores · Saldanha',sound:false});
  const paper=document.querySelector('.liveon-receipt');
  paper.setAttribute('aria-label','Talão da seleção JUJU');
  paper.querySelector('.lr-kicker').textContent='JUJU Juice Bar';
  paper.querySelector('.lr-heading').textContent='A tua seleção';
  paper.querySelector('.lr-fiscal').textContent='Seleção local · Confirma disponibilidade no canal de pedido.';
  const channels=node('div','','lr-links');
  channels.append(link('Pedir na Glovo',glovo),link('Pedir no Uber Eats',uber));
  paper.querySelector('.lr-shell').append(channels);
  $('receipt').addEventListener('click',()=>{
    if(!basket.size)return;
    selection.close();
    receipt.open({items:[...basket.values()].map(({item,quantity})=>({name:item.name,quantity,unitCents:price(item)}))});
  });

  const params=new URLSearchParams(location.search);
  const group=groups.find(entry=>entry.key===params.get('categoria'));
  const directItem=lookup(params.get('produto'));
  if(directItem||group){
    show(directItem||lookup(group.items.find(item=>item.lead)?.id||group.items[0].id));
    if(!document.body.classList.contains('direct-menu'))requestAnimationFrame(()=>counter.scrollIntoView({block:'start',behavior:'instant'}));
  } else show(lookup('juju-the-juice'));
  updateBasket();
})();
