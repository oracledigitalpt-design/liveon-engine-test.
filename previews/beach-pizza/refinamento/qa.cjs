const { chromium, devices } = require('playwright');
const assert = require('node:assert/strict');

(async () => {
  const imported = await import('./qa-runtime/node_modules/@sparticuz/chromium/build/index.js');
  const bundled=imported.default ?? imported;
  const browser = await chromium.launch({executablePath:await bundled.executablePath(), args:bundled.args});
  const base = process.argv[2] || 'http://127.0.0.1:8137/';
  try {
    for (const [label,options] of [['desktop',{viewport:{width:1440,height:900}}], ['desktop-direct',{viewport:{width:1440,height:900}}], ['mobile',devices['iPhone 13']]]) {
      const page = await browser.newPage(options);
      const failures=[];
      page.on('pageerror', e=>failures.push(String(e)));
      page.on('response', r=>{if(r.status()>=400 && r.url().startsWith(base) && !r.url().endsWith('favicon.ico'))failures.push(r.status()+' '+r.url());});
      await page.goto(base,{waitUntil:'networkidle'});
      await page.locator('.cover-image').evaluate(img=>img.decode());
      assert.equal(await page.title(),'Beach Pizza · Experiência LIVEON');
      await page.screenshot({path:'tmp/beach-rev02/'+label+'-home.png'});
      if(label==='desktop'){
        await page.locator('.start').click();
        await page.waitForFunction(()=>document.querySelector('.scene[data-art="0"]').style.opacity>0.8);
        await page.frameLocator('iframe').locator('#menuGrid button').first().waitFor({timeout:18000});
        console.log('desktop cinematic entered the interactive catalogue');
        continue;
      }
      await page.locator('.cover-actions .open-menu').click();
      await page.waitForURL(/catalog\.html/,{waitUntil:'domcontentloaded',timeout:8500});
      const product = page.locator('#word');
      await product.waitFor();
      assert.match(await product.innerText(), /Margherita/i);
      await page.locator('#photo').evaluate(img=>img.decode());
      assert.equal(await page.locator('#categories button').count(),10);
      await page.locator('#plus').click();
      assert.equal(await page.locator('#quantity').innerText(),'2');
      await page.locator('#add').click();
      assert.equal(await page.locator('#basketCount').innerText(),'2');
      await page.locator('#basket').click();
      assert.match(await page.locator('#total').innerText(),/32,00/);
      await page.locator('#whatsappDemo').click();
      assert.match(await page.locator('#waMessage').innerText(),/2 × Margherita/);
      await page.locator('#simulateSend').click();
      assert.match(await page.locator('#waStatus').innerText(),/simulado/);
      await page.locator('#close').click();
      await page.locator('#categories').getByRole('button',{name:'Sobremesas',exact:true}).click();
      assert.equal(await page.locator('#menuGrid button').count(),5);
      await page.getByRole('searchbox').fill('sombrero');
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
        await page.mouse.move(box.x+box.width*.7,box.y+box.height*.52);
        await page.mouse.down();
        await page.mouse.move(box.x+box.width*.3,box.y+box.height*.52,{steps:8});
        await page.mouse.up();
      }
      assert.notEqual(await product.innerText(),p1,'Swipe must browse products');
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth+1),'horizontal overflow');
      await page.screenshot({path:'tmp/beach-rev02/'+label+'-catalog.png'});
      assert.deepEqual(failures,[]);
      console.log(label,'cover, catalogue, categories, search, swipe, quantities, total and simulated checkout passed');
      await page.close();
    }
  } finally { await browser.close(); }
})().catch(err=>{console.error(err);process.exit(1)});
