const { chromium, devices } = require('playwright');
const assert = require('node:assert/strict');

(async () => {
  const launchOptions = {};
  if (process.env.BEACH_CHROMIUM) launchOptions.executablePath = process.env.BEACH_CHROMIUM;
  if (process.env.BEACH_CHROMIUM) launchOptions.args = ['--no-sandbox', '--disable-dev-shm-usage'];
  const base = process.argv[2] || 'http://127.0.0.1:8137/';
  if(base.startsWith('https:') && process.env.HTTPS_PROXY) launchOptions.proxy={server:process.env.HTTPS_PROXY};
  const browser = await chromium.launch(launchOptions);
  try {
    for (const [label,options] of [['desktop',{viewport:{width:1440,height:900}}], ['desktop-direct',{viewport:{width:1440,height:900}}], ['mobile',devices['iPhone 13']]]) {
      const page = await browser.newPage({...options,ignoreHTTPSErrors:true});
      const failures=[];
      page.on('pageerror', e=>failures.push(String(e)));
      page.on('response', r=>{if(r.status()>=400 && r.url().startsWith(base) && !r.url().endsWith('favicon.ico'))failures.push(r.status()+' '+r.url());});
      await page.goto(base,{waitUntil:'networkidle'});
      await page.locator('.cover-image').evaluate(img=>img.decode());
      assert.ok((await page.locator('.cover-image').boundingBox()).height > 120,'Cover product has real mobile and desktop dimensions');
      assert.equal(await page.title(),'Beach Pizza · Experiência LIVEON');
      assert.equal(await page.locator('#bp-cover .bp-cover-detail').count(),3);
      assert.equal(await page.locator('.site-bar .wordmark').getAttribute('href'),null);
      assert.equal(await page.locator('#bp-cover .lead').textContent(),'Da marina.');
      if (process.env.BEACH_QA_OUTPUT) await page.screenshot({path:`${process.env.BEACH_QA_OUTPUT}/${label}-home.png`});
      if(label==='desktop'){
        await page.locator('.start').click();
        await page.waitForFunction(()=>document.querySelector('.scene[data-art="0"]').style.opacity>0.8);
        await page.frameLocator('iframe').locator('#menuGrid button').first().waitFor({timeout:18000});
        await page.locator('.static-page.catalog-active').waitFor({timeout:18000});
        const embedded = page.frameLocator('iframe');
        await embedded.locator('#add').click();
        await embedded.locator('#basket').click();
        await embedded.locator('#printReceipt').click();
        await embedded.locator('.liveon-receipt[open] .lr-paper').waitFor();
        assert.match(await embedded.locator('.lr-total').innerText(),/16,00/);
        await embedded.locator('.lr-send').click();
        await embedded.locator('#cart').waitFor({state:'hidden'});
        console.log('desktop cinematic entered the interactive catalogue and printed the LIVEON receipt');
        continue;
      }
      await page.locator('.cover-actions .open-menu').click();
      await page.waitForURL(/catalog\.html/,{waitUntil:'domcontentloaded',timeout:8500});
      const product = page.locator('#word');
      await product.waitFor();
      assert.match(await product.innerText(), /Margherita/i);
      await page.locator('#photo').evaluate(img=>img.decode());
      assert.equal(await page.locator('#categories button').count(),10);
      await page.locator('#menuGrid img').first().scrollIntoViewIfNeeded();
      await page.locator('#menuGrid img').first().evaluate(img=>img.decode());
      assert.match(await page.locator('#menuGrid img').first().getAttribute('src'),/^menu-thumbs\//);
      await page.evaluate(()=>scrollTo({top:0,behavior:'instant'}));
      if(label==='desktop-direct'){
        const images=await page.evaluate(()=>items.map(item=>imagePath(item[4])));
        assert.equal(images.length,101);
        assert.equal(new Set(images).size,101);
        for(let offset=0;offset<images.length;offset+=8){
          await Promise.all(images.slice(offset,offset+8).map(async path=>{
            const response=await page.request.get(new URL(path,base).href);
            assert.ok(response.ok(),`${response.status()} ${path}`);
            assert.match(response.headers()['content-type'],/^image\/webp/);
          }));
        }
        console.log('101 distinct menu images responded with WebP');
      }
      await page.locator('#plus').click();
      assert.equal(await page.locator('#quantity').innerText(),'2');
      assert.match(await page.locator('#price').innerText(),/32,00/);
      await page.locator('#extras summary').click();
      await page.getByLabel('Mozzarella',{exact:true}).check();
      await page.locator('#add').click();
      assert.equal(await page.locator('#basketCount').innerText(),'2');
      await page.locator('#basket').click();
      assert.match(await page.locator('#total').innerText(),/32,00/);
      await page.locator('#pickupName').fill('Cliente teste');
      await page.locator('#pickupTime').fill('19:30');
      await page.locator('#pickupNotes').fill('Bem passada');
      await page.locator('#whatsappDemo').click();
      assert.match(await page.locator('#waMessage').innerText(),/2 × Margherita/);
      assert.match(await page.locator('#waMessage').innerText(),/Mozzarella \(sob consulta\)/);
      assert.match(await page.locator('#waMessage').innerText(),/19:30/);
      await page.locator('#simulateSend').click();
      const receipt = page.locator('.liveon-receipt[open]');
      await receipt.waitFor();
      assert.match(await receipt.locator('.lr-status').innerText(),/Nenhum pedido real/);
      assert.match(await receipt.innerText(),/32,00/);
      assert.match(await receipt.innerText(),/Cliente teste/);
      assert.match(await receipt.innerText(),/Bem passada/);
      assert.equal(await receipt.locator('.lr-paper').evaluate(el=>getComputedStyle(el).animationName),'beach-liveon-print');
      assert.equal(await page.locator('.catalog-wordmark').getAttribute('href'),null);
      if (process.env.BEACH_QA_OUTPUT && label==='mobile') {
        await page.waitForTimeout(1400);
        await page.screenshot({path:`${process.env.BEACH_QA_OUTPUT}/mobile-receipt.png`});
      }
      await receipt.locator('.lr-back').click();
      await page.locator('#printReceipt').waitFor({state:'visible'});
      await page.locator('#printReceipt').click();
      await receipt.waitFor();
      await receipt.locator('.lr-back').click();
      await page.locator('#close').click();
      await page.locator('#categories').getByRole('button',{name:'Sobremesas',exact:true}).click();
      assert.equal(await page.locator('#menuGrid button').count(),5);
      const search = page.getByRole('searchbox');
      if(label==='mobile'){
        assert.ok(await search.evaluate(el=>parseFloat(getComputedStyle(el).fontSize)>=16),'Search focus must not trigger iOS input zoom');
      }
      await search.fill('camarao');
      await page.waitForFunction(()=>document.querySelector('#menuListTitle').textContent==='Resultados');
      assert.ok(await page.locator('#menuGrid button').count()>0);
      await page.locator('#menuGrid button').first().click();
      await page.waitForTimeout(700);
      assert.ok(await page.evaluate(()=>document.querySelector('#word').getBoundingClientRect().top>=document.querySelector('header').getBoundingClientRect().bottom+2),'Sticky header must clear selected product title');
      assert.match(await page.locator('.marina-address').innerText(),/2750-800/);
      await search.fill('sombrero');
      await page.waitForFunction(()=>document.querySelectorAll('#menuGrid button').length===1);
      assert.equal(await page.locator('#menuGrid button').count(),1);
      assert.match(await product.innerText(),/Sombrero/i);
      await page.getByRole('searchbox').fill('zzzz-sem-resultados');
      await page.locator('#stage').waitFor({state:'hidden'});
      assert.equal(await page.locator('#menuGrid button').count(),0);
      await page.locator('#categories').getByRole('button',{name:'Pizzas',exact:true}).click();
      const p1=await product.innerText();
      const box=await page.locator('#photo').boundingBox();
      if(label==='mobile'){
        const touch=await page.context().newCDPSession(page);
        const point={x:box.x+box.width*.7,y:box.y+box.height*.52,id:1};
        await touch.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[point]});
        for(let s=1;s<=6;s++)await touch.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{...point,x:point.x-s*15}]});
        await touch.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
      }else{
        const photo=page.locator('#photo');
        await page.mouse.move(box.x+box.width*.7,box.y+box.height*.52);
        await page.mouse.down();
        assert.equal(await photo.getAttribute('data-held'),'');
        await photo.dispatchEvent('lostpointercapture',{pointerId:1,isPrimary:true});
        assert.equal(await photo.getAttribute('data-held'),null);
        await page.mouse.up();
        await page.mouse.move(box.x+box.width*.7,box.y+box.height*.52);
        await page.mouse.down();
        await page.mouse.move(box.x+box.width*.3,box.y+box.height*.52,{steps:8});
        await page.mouse.up();
      }
      assert.notEqual(await product.innerText(),p1,'Swipe must browse products');
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth+1),'horizontal overflow');
      if (process.env.BEACH_QA_OUTPUT) await page.screenshot({path:`${process.env.BEACH_QA_OUTPUT}/${label}-catalog.png`});
      assert.deepEqual(failures,[]);
      console.log(label,'cover, catalogue, categories, search, swipe, quantities, total and simulated checkout passed');
      await page.close();
    }
  } finally { await browser.close(); }
})().catch(err=>{console.error(err);process.exit(1)});
