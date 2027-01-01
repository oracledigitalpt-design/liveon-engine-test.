const assert=require('node:assert/strict');
const fs=require('node:fs');
const {chromium,webkit,devices}=require('playwright');
const url=process.argv[2]||'http://127.0.0.1:8170/';
const engine=process.env.LIDIA_WEBKIT?webkit:chromium;
const dir=process.env.LIDIA_QA||'lidia/qa-output';

(async()=>{
 const options=engine===chromium?{executablePath:'/tmp/chromium',args:['--no-sandbox','--disable-dev-shm-usage']}:{};
 if(url.startsWith('https:')&&process.env.HTTPS_PROXY)options.proxy={server:process.env.HTTPS_PROXY};
 const browser=await engine.launch(options);
 fs.mkdirSync(dir,{recursive:true});
 try {
 for(const mode of ['desktop','iphone','small']){
  const page=await browser.newPage({
   ...(mode==='desktop'?{viewport:{width:1440,height:900}}:devices['iPhone 13']),
   ...(mode==='small'?{viewport:{width:320,height:680},reducedMotion:'reduce'}:{}),
   ignoreHTTPSErrors:true
  });
  const errors=[];
  page.on('pageerror',err=>errors.push(err.message));
  page.on('response',response=>{if(response.status()>=400&&!response.url().endsWith('favicon.ico'))errors.push(response.status()+' '+response.url());});
  assert.equal((await page.goto(url,{waitUntil:'domcontentloaded'})).status(),200);
  const own=selector=>page.locator(selector);
  await page.evaluate(()=>document.fonts.ready);
  await own('.plate-one').evaluate(img=>img.decode());
  await page.waitForTimeout(380);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth===innerWidth),true);
  assert.equal(await own('.dish').count(),44);
  assert.equal(await own('.dish-description').count(),44);
  assert.equal(await own('.lettering').count(),0);
  assert.equal(await own('#room-photograph').count(),1);
  await own('#room-photograph').evaluate(img=>img.decode());
  await page.waitForFunction(()=>document.querySelector('#room-photograph').dataset.scene==='0');
  assert.equal(await own('#room-photograph').evaluate(img=>img.naturalWidth>0 && getComputedStyle(img).opacity==='1'),true);
  assert.equal(await own('.plate-one').evaluate(img=>img.dispatchEvent(new MouseEvent('contextmenu',{bubbles:true,cancelable:true}))),false);
  if(mode!=='small')await page.screenshot({path:dir+'/'+mode+'-jardim.jpg',quality:90});
  for(const beat of [1,2]){
   await own('[data-scene="'+beat+'"]').click();
   await page.waitForFunction(value=>document.querySelector('.film-stage').dataset.beat===String(value),beat);
   await page.waitForTimeout(460);
   await page.waitForFunction(value=>document.querySelector('#room-photograph').dataset.scene===String(value),beat);
   await own('#room-photograph').evaluate(img=>img.decode());
   assert.match(await own('#room-photograph').getAttribute('src'),beat===1?/sala\.webp/:/esplanada\.webp/);
   assert.equal(await own('#room-photograph').evaluate(img=>img.naturalWidth>0 && getComputedStyle(img).opacity==='1' && img.getBoundingClientRect().height>100),true);
   if(mode!=='small')await page.screenshot({path:dir+'/'+mode+'-scene-'+beat+'.jpg',quality:90});
  }
  await own('.top a[href="#ementa"]').click();
  await own('#categories button').getByText('Entradas',{exact:true}).click();
  assert.equal(await own('.dish').count(),7);
  await own('[data-dish=pear]').click();
  await own('#product-variant').selectOption('pear-vegan');
  await own('#plus').click();
  assert.match(await own('#product-price').innerText(),/29,80/);
  await own('#add').click();
  assert.equal(await own('#bag-count').innerText(),'2');
  await own('#categories button').getByText('Sobremesas',{exact:true}).click();
  await own('[data-dish=lime-tart]').click();
  assert.equal(await own('#product-price').innerText(),'Sob consulta');
  await own('#add').click();
  await own('#bag-toggle').click();
  assert.match(await own('#cart-total-label').innerText(),/Subtotal/);
  assert.match(await own('#cart-total').innerText(),/29,80/);
  await own('#print').click();
  assert.equal(await own('.liveon-receipt').evaluate(el=>el.open),true);
  assert.match(await own('.lr-items').innerText(),/Sob consulta/);
  assert.match(await own('.lr-total').innerText(),/29,80/);
  if(mode==='iphone'){
   await page.waitForTimeout(1350);
   await page.screenshot({path:dir+'/iphone-receipt.jpg',quality:90});
  }
  await own('.lr-send').click();
  await own('.reserve').click();
  await own('#reserve-date').fill('2027-01-17');
  await own('#reserve-guests').selectOption('4');
  await own('#reservation-form button').click();
  assert.match(await own('#reservation-summary').innerText(),/4 pessoas/);
  const booking = new URL(await own('#reservation-official').getAttribute('href'));
  assert.equal(booking.origin,'https://reservation.umai.io');
  assert.equal(booking.searchParams.get('date'),'2027-01-17');
  assert.equal(booking.searchParams.get('party_size'),'4');
  assert.equal(await own('#reserve-time').count(),0);
  assert.equal(await own('#phone').getAttribute('href'),'tel:+351213304946');
  if(mode==='iphone')await page.screenshot({path:dir+'/iphone-reservation.jpg',quality:90});
  await own('#reserve-guests').selectOption('3');
  assert.equal(await own('#reservation-review').isVisible(),false);
  await own('.top a[href="#ementa"]').click();
  await own('#categories button').getByText('Toda a carta',{exact:true}).click();
  await own('#menu-search').fill('polvo');
  await page.waitForFunction(()=>document.querySelectorAll('.dish').length===1);
  assert.equal(await own('.dish').getAttribute('data-dish'),'octopus');
  await own('#menu-search').fill('');
  await page.waitForFunction(()=>document.querySelectorAll('.dish').length===44);
  await own('.visit-photo').scrollIntoViewIfNeeded();
  await own('.visit-photo img').evaluate(img=>img.decode());
  assert.equal(await own('.visit-photo img').evaluate(img=>img.naturalWidth>0 && getComputedStyle(img).position==='static' && img.getBoundingClientRect().height>100),true);
  assert.deepEqual(errors,[]);
  console.log(mode+' · 3 ambientes, carta, variante, carrinho, talão e preparação de reserva OK');
  await page.close();
 }
 }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
