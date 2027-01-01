'use strict';

(() => {
  const $ = id => document.getElementById(id);
  const groups = window.jujuCatalogue;
  const items = groups.flatMap(group => group.items.map(item => ({...item,group})));
  const beverageGroups = new Set([
    'signature-juices', 'juice-bar', 'smoothies', 'protein-shakes',
    'lattes', 'shots', 'protein-hot-chocolate', 'cafe-co',
  ]);
  const openingDrinks = [
    'juju-the-juice', 'pink-therapy', 'green-please', 'sun-kissed',
    'smart-berry', 'bee-tropical', 'cold-brew-latte', 'summer-glow',
  ];
  const drinks = items.filter(item => beverageGroups.has(item.group.key));
  const allDrinks = {
    key:'all-drinks', label:'Todas as bebidas',
    items:[
      ...openingDrinks.map(id => drinks.find(item => item.id === id)).filter(Boolean),
      ...drinks.filter(item => !openingDrinks.includes(item.id)),
    ],
  };
  const counterGroups = [allDrinks,...groups];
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
  const whatsapp = document.querySelector('[data-order]').getAttribute('href');
  function basketTotals(lines) {
    return {
      cents:lines.reduce((sum,line)=>sum+(line.unitCents ?? 0)*line.quantity,0),
      pending:lines.some(line=>line.unitCents === null),
    };
  }
  function requestText(lines) {
    const {cents,pending}=basketTotals(lines);
    return [
      'Olá, JUJU Saldanha! Gostaria de pedir:',
      ...lines.map(({name,quantity,unitCents})=>quantity+' × '+name+' · '+
        (unitCents===null?'preço a confirmar':money.format(quantity*unitCents/100))),
      '',
      pending && !cents ? 'Total a confirmar.' :
        (pending?'Subtotal dos artigos com preço: ':'Total estimado: ')+money.format(cents/100),
      pending?'Valor final a confirmar com os restantes artigos.':'Podem confirmar a disponibilidade? Obrigado!',
    ].join('\n');
  }
  function whatsappLink(lines) {
    const url=new URL(whatsapp);
    url.searchParams.set('text',lines.length ? requestText(lines) : 'Olá, JUJU Saldanha! Gostaria de fazer um pedido.');
    return url.href;
  }
  let category = allDrinks;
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
    img.src = alpha(item.alphaId || item.id);
    return img;
  }
  function lookup(id) { return items.find(item => item.id === id); }
  function price(item) { return item.counter?.[0]?.price ?? item.counterPrice ?? null; }
  function hasSizes(item) { return item.counter?.length > 1; }
  function lineFor(item, size, extras=[]) {
    const variant = size ? item.counter?.find(option => option.size === size) : item.counter?.[0];
    if (size && !variant) return;
    const picked=(item.extras?.items || [])
      .filter(option=>Array.isArray(extras) && extras.includes(option.name))
      .slice(0,item.extras?.max);
    const extraNames=picked.map(option=>option.name);
    const base=variant?.price ?? item.counterPrice ?? null;
    const name=[item.name,variant?.size,extraNames.length ? 'Extras: '+extraNames.join(', ') : ''].filter(Boolean).join(' · ');
    return {
      key:JSON.stringify([item.id,variant?.size,extraNames]), item, size:variant?.size,
      extras:extraNames, name,
      unitCents:base === null ? null : base+picked.reduce((sum,option)=>sum+option.price,0),
    };
  }
  function source(item) {
    if(item.counter) return item.counter.map(variant=>variant.size).join(' / ')+' · Balcão';
    return item.counterPrice != null ? 'Balcão' : '';
  }
  function neighbors() {
    const index = category.items.findIndex(item => item.id === selected.id);
    return [-1,1].map(delta=>LiveonSensory.neighbor(category.items,index,delta));
  }
  function pose(dx=0,dy=0) {
    if (reduced.matches) return;
    const profile = ['sandwiches','bagels','salad-bar','quiches'].includes(selected.group.key) ? 'heavy' : 'liquid';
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
      if (next && !peek.hidden) peek.src = alpha(next.alphaId || next.id);
    });
  }
  function revealInStrip(container, element) {
    const row = container.getBoundingClientRect();
    const chip = element.getBoundingClientRect();
    if (chip.left < row.left) container.scrollLeft += chip.left - row.left;
    if (chip.right > row.right) container.scrollLeft += chip.right - row.right;
  }
  function show(item, dir=0, group=category) {
    if (!item) return;
    const changed = category !== group;
    category = group;
    selected = item;
    if (changed || !strip.children.length) {
      strip.replaceChildren(...category.items.map(entry => {
        const product = lookup(entry.id);
        const button = node('button');
        button.type = 'button';
        button.dataset.product = product.id;
        button.append(image(product,'',true),node('span',product.name));
        button.addEventListener('click',()=>show(product,1));
        return button;
      }));
    }
    for (const button of categoryNav.children) button.setAttribute('aria-pressed',String(button.dataset.key===category.key));
    for (const button of strip.children) button.setAttribute('aria-pressed',String(button.dataset.product===item.id));
    if (changed) {
      revealInStrip(categoryNav,categoryNav.querySelector('[aria-pressed=true]'));
      strip.scrollLeft = 0;
    }
    const activeProduct = strip.querySelector('[aria-pressed=true]');
    if (activeProduct) revealInStrip(strip,activeProduct);
    const position = category.items.findIndex(entry => entry.id === item.id) + 1;
    $('gesture').textContent = category.items.length > 1
      ? position+' de '+category.items.length+' · Desliza'
      : '1 artigo';
    counter.style.setProperty('--tint',item.group.tint);
    $('shelf-name').textContent = labels[item.group.key] || item.group.label;
    $('product-category').textContent = item.group.label;
    $('product-title').textContent = item.name;
    $('product-desc').textContent = item.desc;
    $('product-price').textContent = price(item) === null
      ? 'Preço a confirmar' : (hasSizes(item) ? 'Desde ' : '') + money.format(price(item)/100);
    $('product-price-source').textContent = source(item);
    $('product-price-source').hidden = !source(item);
    $('scene-credit').hidden = !(illustrative.has(item.id) || item.illustrative);
    renderArt(item,dir);
  }
  for (const group of counterGroups) {
    const button = node('button',group.label);
    button.type = 'button';
    button.dataset.key = group.key;
    button.addEventListener('click',()=>show(firstProduct(group),1,group));
    categoryNav.append(button);
  }

  function firstProduct(group) {
    return lookup(group.items.find(item => item.lead)?.id || group.items[0].id);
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
    show(lookup(candidates[dx>0?0:1].id),dx>0?-1:1);
  });

  canvas.addEventListener('keydown', event=>{
    if (!['ArrowLeft','ArrowRight'].includes(event.key) || category.items.length<2) return;
    event.preventDefault();
    const right=event.key==='ArrowRight';
    show(lookup(neighbors()[right ? 1 : 0].id),right ? 1 : -1);
  });

  function renderGallery() {
    const term = query.value.trim();
    const found = LiveonCatalogue.filterList(items.map(item=>({...item,category:item.group.label})),
      groupFilter.value || 'Todos',term);
    $('matches').textContent=found.length+' '+(found.length===1?'artigo':'artigos');
    $('show-more').hidden=found.length<=shown;
    $('all-products').replaceChildren(...found.slice(0,shown).map(item=>{
      const card=node('article','','menu-item');
      const open=node('button','','gallery-item');
      open.type='button';
      const displayedPrice = price(item) === null
        ? 'Preço a confirmar' : (hasSizes(item) ? 'Desde ' : '') + money.format(price(item)/100);
      open.append(
        image(item,'',true),node('strong',item.name),node('span',displayedPrice,'menu-item-price'),
        node('span','Escolher','menu-item-action')
      );
      if(source(item))open.append(node('small',source(item)));
      open.setAttribute('aria-label','Escolher '+item.name);
      open.dataset.details=item.id;
      card.append(open);
      return card;
    }));
    if(!found.length)$('all-products').append(node('p','Sem resultados. Experimenta pesquisar outro ingrediente.'));
  }
  for (const label of ['Todas',...groups.map(group=>group.label)]) {
    const option=node('option',label);
    option.value=label==='Todas'?'':label;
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
    show(item,1,beverageGroups.has(item.group.key) ? allDrinks : item.group);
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
    $('details-category').textContent=item.group.label;
    details.style.setProperty('--product-tint',item.group.tint);
    const body=$('details-body');
    const artwork=$('details-art');
    artwork.replaceChildren(image(item,''));
    if(illustrative.has(item.id) || item.illustrative) artwork.append(node('figcaption','Imagem ilustrativa'));
    body.replaceChildren();
    if(item.desc)body.append(node('p',item.desc,'detail-description'));

    let size = item.counter?.[0]?.size;
    const chosenExtras=new Set();
    function currentLine(){return lineFor(item,size,[...chosenExtras]);}
    function updateDetailsOrder(){
      direct.href=whatsappLink([{...currentLine(),quantity:1}]);
      const cents=currentLine().unitCents;
      if(cents!==null)priceLabel.textContent=money.format(cents/100)+' · Balcão';
      feedback.textContent='';
      review.hidden=true;
    }
    const add=node('button','Juntar à seleção','add');
    add.type='button';
    const review=node('button','Ver seleção','quiet');
    review.type='button';
    review.hidden=true;
    review.addEventListener('click',()=>{
      details.close();
      selection.showModal();
    });
    const feedback=node('p','','detail-notice');
    feedback.setAttribute('role','status');

    if(hasSizes(item)){
      const sizes=node('fieldset','','detail-sizes');
      sizes.append(node('legend','Tamanho ao balcão'));
      item.counter.forEach((variant,index)=>{
        const option=node('label','','detail-size');
        const input=node('input');
        input.type='radio';
        input.name='counter-size';
        input.value=variant.size;
        input.checked=index===0;
        input.addEventListener('change',()=>{
          size=variant.size;
          updateDetailsOrder();
        });
        option.append(input,node('span',variant.size),node('strong',money.format(variant.price/100)));
        sizes.append(option);
      });
      body.append(sizes);
    }
    if(item.extras){
      const extras=node('fieldset','','detail-extras');
      extras.append(node('legend','Extras · até '+item.extras.max));
      for(const option of item.extras.items){
        const label=node('label','','detail-extra');
        const input=node('input');
        input.type='checkbox';
        input.addEventListener('change',()=>{
          if(input.checked)chosenExtras.add(option.name);
          else chosenExtras.delete(option.name);
          for(const checkbox of extras.querySelectorAll('input')){
            checkbox.disabled=!checkbox.checked && chosenExtras.size>=item.extras.max;
          }
          updateDetailsOrder();
        });
        label.append(input,node('span',option.name),node('strong','+'+money.format(option.price/100)));
        extras.append(label);
      }
      body.append(extras);
    }
    const priceLabel=node('p','Preço a confirmar com a JUJU.','detail-single-size');
    body.append(priceLabel);
    add.addEventListener('click',()=>{
      addItems([item],size,[...chosenExtras]);
      feedback.textContent=size ? size+' na seleção.' : 'Adicionado à seleção.';
      review.hidden=false;
    });
    const actions=node('div','','details-actions');
    actions.append(add,review);

    const direct=link('Pedir este artigo no WhatsApp',whatsapp,'quiet');
    updateDetailsOrder();
    if(size && !hasSizes(item))priceLabel.prepend(size+' · ');
    const share=node('button','Copiar ligação','quiet detail-share');
    share.type='button';
    share.setAttribute('aria-label','Copiar ligação do artigo');
    share.addEventListener('click',async()=>{
      const itemURL=new URL('ementa.html',location.href);
      itemURL.searchParams.set('produto',item.id);
      if(await copy(itemURL.href)){
        share.textContent='Ligação copiada';
        return;
      }
      const field=node('input');
      field.value=itemURL.href;
      field.readOnly=true;
      field.setAttribute('aria-label','Ligação do artigo');
      share.replaceWith(field);
      field.select();
    });
    body.append(actions,feedback,direct,share);
    details.showModal();
  }
  document.addEventListener('click',event=>{
    const trigger=event.target.closest('[data-details]');
    if(trigger)showDetails(lookup(trigger.dataset.details));
    const stageTrigger=event.target.closest('[data-stage-product]');
    if(stageTrigger){event.preventDefault();goToItem(lookup(stageTrigger.dataset.stageProduct));}
    if(event.target.closest('[data-selection]')){updateBasket();selection.showModal();}
    if(event.target.closest('[data-order]') && basket.size){
      event.preventDefault();
      selection.showModal();
    }
    event.target.closest('[data-close]')?.closest('dialog')?.close();
  });

  try {
    const saved=JSON.parse(sessionStorage.getItem('juju-selection') || '[]');
    for (const [id, quantity, size, extras] of saved) {
      const item=lookup(id);
      const line=item && lineFor(item,size,extras);
      if (line && Number.isInteger(quantity) && quantity>0 && quantity<=99) {
        basket.set(line.key,{...line,quantity});
      }
    }
  } catch {}

  function updateBasket() {
    try {
      sessionStorage.setItem('juju-selection',JSON.stringify([...basket.values()].map(({item,quantity,size,extras})=>[item.id,quantity,size,extras])));
    } catch {}
    const lines=[...basket.values()];
    const count=lines.reduce((sum,entry)=>sum+entry.quantity,0);
    const {cents,pending}=basketTotals(lines);
    $('selection-count').textContent=count;
    $('dock-count').textContent=count;
    $('dock-order-value').hidden=!count;
    $('dock-order-value').textContent=pending ? (cents ? 'Subtotal '+money.format(cents/100) : 'A confirmar') : money.format(cents/100);
    $('selection-total').hidden=!count;
    $('selection-total-label').textContent=pending ? 'Subtotal confirmado' : 'Total estimado';
    $('selection-total-value').textContent=pending&&!cents?'A confirmar':money.format(cents/100);
    $('selection-order-note').textContent=pending
      ? 'Confirma o valor dos restantes artigos e a disponibilidade com a JUJU.'
      : 'A JUJU confirma a disponibilidade ao receber o pedido.';
    $('selection-order').hidden=!count;
    const messageLink=whatsappLink([...basket.values()]);
    $('selection-whatsapp').href=messageLink;
    document.querySelectorAll('[data-order]').forEach(anchor=>anchor.href=messageLink);
    $('selection-tools').hidden=!count;
    $('selection-browse').hidden=Boolean(count);
    $('selection-items').replaceChildren(...[...basket.values()].map(line=>{
      const {key,name,quantity}=line;
      const row=node('div','','selection-line');
      const remove=node('button','Retirar 1');
      remove.type='button';
      remove.setAttribute('aria-label','Retirar uma unidade de '+name);
      remove.addEventListener('click',()=>{
        if(quantity>1)basket.set(key,{...line,quantity:quantity-1});
        else basket.delete(key);
        updateBasket();
      });
      const description=node('span',name);
      description.append(node('small',line.unitCents===null ? 'Preço a confirmar' : money.format(line.unitCents*quantity/100),'selection-unit'));
      row.append(description,node('strong','× '+quantity),remove);
      return row;
    }));
    if(!basket.size)$('selection-items').append(node('p','Ainda não juntaste produtos.'));
  }
  function addItems(products, size, extras) {
    const chosen=products.filter(Boolean).map(item=>lineFor(item,size,extras)).filter(Boolean);
    if(!chosen.length)return;
    for(const line of chosen){
      const quantity=Math.min(99,(basket.get(line.key)?.quantity||0)+1);
      basket.set(line.key,{...line,quantity});
    }
    updateBasket();
    $('notice').textContent=chosen.map(line=>line.name).join(' e ')+' na seleção';
    if(!reduced.matches)$('selection-count').animate([{scale:1.35},{scale:1}],{duration:280});
  }
  $('add').addEventListener('click',()=>showDetails(selected));

  async function copy(value) {
    try{await navigator.clipboard.writeText(value);return true;}catch{return false;}
  }
  $('copy-selection').addEventListener('click',async()=>{
    const value=requestText([...basket.values()]);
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
      const button=node('button',lineFor(item).name,'quiet');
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
  $('pairing-add').addEventListener('click',()=>{
    addItems(pairing.ids.map(lookup));
    selection.showModal();
  });
  const receipt=LiveonReceipt.mount({
    brand:'JUJU Juice Bar', subtitle:'Saldanha · Lisboa', sound:false,
    onBack:()=>{ if(!selection.open)selection.showModal(); },
  });
  const paper=document.querySelector('.liveon-receipt');
  paper.classList.add('juju-receipt');
  paper.setAttribute('aria-label','Talão da seleção JUJU');
  const brandMark=node('img');
  brandMark.src='media/juju.svg';
  brandMark.alt='JUJU Juice Bar';
  brandMark.width=108;
  brandMark.height=82;
  paper.querySelector('.lr-brand').replaceChildren(brandMark);
  paper.querySelector('.lr-heading').textContent='A tua seleção';
  paper.querySelector('.lr-fiscal').textContent='Confirma disponibilidade e preço com a JUJU.';
  const channels=node('div','','lr-links');
  const receiptWhatsApp=link('Pedir no WhatsApp',whatsappLink([]));
  channels.append(receiptWhatsApp);
  paper.querySelector('.lr-shell').append(channels);
  $('receipt').addEventListener('click',()=>{
    if(!basket.size)return;
    selection.close();
    const lines=[...basket.values()];
    const {cents,pending}=basketTotals(lines);
    receiptWhatsApp.href=whatsappLink(lines);
    receipt.open({items:lines});
    paper.querySelector('.lr-total span').textContent=pending ? 'Subtotal confirmado' : 'Total estimado';
    paper.querySelector('.lr-total strong').textContent=pending&&!cents?'A confirmar':money.format(cents/100);
  });

  const params=new URLSearchParams(location.search);
  const group=counterGroups.find(entry=>entry.key===params.get('categoria'));
  const directProduct=params.get('produto');
  const directItem=lookup(directProduct==='pao-de-queijo-3unid' ? 'pao-de-queijo' : directProduct);
  if(directItem||group){
    const initialGroup = directItem?.group || group;
    show(directItem || firstProduct(initialGroup),0,initialGroup);
    if(!document.body.classList.contains('direct-menu'))requestAnimationFrame(()=>counter.scrollIntoView({block:'start',behavior:'instant'}));
  } else show(lookup('juju-the-juice'));
  updateBasket();
})();
