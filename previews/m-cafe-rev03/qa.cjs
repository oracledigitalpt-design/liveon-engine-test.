const { chromium, devices } = require('playwright');
const assert = require('node:assert/strict');
const base = process.argv[2] ?? 'http://127.0.0.1:8147/';
const output = process.env.MCAFE_QA_OUTPUT;

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.MCAFE_CHROMIUM, args: ['--no-sandbox', '--disable-dev-shm-usage'] });
  try {
    for (const [mode, device] of [['desktop', { viewport: { width: 1440, height: 900 } }], ['mobile', devices['iPhone 13']]]) {
      const page = await browser.newPage(device);
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      page.on('response', response => { if (response.status() >= 400 && response.url().startsWith(base) && !response.url().endsWith('favicon.ico')) errors.push(response.url()); });
      await page.goto(base, { waitUntil: 'networkidle' });
      await page.locator('.cover-main').evaluate(image => image.decode());
      await page.evaluate(() => document.fonts.ready);
      assert.equal(await page.title(), 'M Café Carcavelos · Brunch, almoço e café');
      assert.equal(await page.locator('.product').count(), 82);
      assert.equal(await page.locator('#categories button').count(), 12);
      assert.equal(await page.locator('.chapter').count(), 3);
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `${mode} has horizontal overflow`);
      if (output) await page.screenshot({path: `${output}/${mode}-cover.png`});
      await page.locator('.cue').click();
      await page.waitForFunction(() => location.hash === '#brunch');
      await page.locator('.chapter-one .chapter-hero').evaluate(image => image.decode());
      if (output) await page.locator('.chapter-one').screenshot({path: `${output}/${mode}-chapter.png`});
      await page.getByRole('link', {name:'Explorar o brunch'}).click();
      await page.waitForFunction(() => location.hash === '#ementa');
      assert.equal(await page.locator('.product').count(), 12);
      await page.waitForFunction(() => document.getElementById('ementa').getBoundingClientRect().top < 100);
      if (output) await page.screenshot({path: `${output}/${mode}-menu.png`});
      await page.getByRole('button',{name:'Escolher Avo Lover'}).click();
      const photo = await page.locator('#detail-photo img').boundingBox();
      if (mode === 'desktop') {
        await page.mouse.move(photo.x + photo.width * .76, photo.y + photo.height / 2);
        await page.mouse.down();
        await page.mouse.move(photo.x + photo.width * .29, photo.y + photo.height / 2, {steps: 6});
        await page.mouse.up();
      } else {
        const touch = await page.context().newCDPSession(page);
        const start = {id: 1, x: photo.x + photo.width * .76, y: photo.y + photo.height / 2};
        await touch.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[start]});
        for (let step=1;step<=6;step++) await touch.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{...start,x:start.x-step*14}]});
        await touch.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
      }
      assert.equal(await page.locator('#detail-title').textContent(), 'Waffeeling Sweet');
      await page.getByRole('button',{name:'Fechar produto'}).click();
      const search = page.getByRole('searchbox');
      assert.ok(await search.evaluate(el=>parseFloat(getComputedStyle(el).fontSize)>=16));
      await search.fill('avo lover');
      assert.equal(await page.locator('.product').count(),1);
      await page.getByRole('button',{name:'Escolher Avo Lover'}).click();
      await page.getByRole('checkbox',{name:'Ovo escalfado'}).check();
      await page.getByRole('button',{name:'Aumentar quantidade'}).click();
      assert.match(await page.locator('#detail-price').innerText(),/28,00/);
      await page.locator('#detail-add').click();
      await page.getByRole('button',{name:'Abrir pedido, 2 itens'}).click();
      assert.match(await page.locator('#cart-body').innerText(),/Ovo escalfado/);
      await page.getByRole('button',{name:'Diminuir Avo Lover'}).click();
      assert.match(await page.locator('.cart-total').innerText(),/14,00/);
      await page.getByRole('button',{name:'Simular pedido'}).click();
      assert.match(await page.locator('#cart-body').innerText(),/Simulação concluída/);
      await page.getByRole('button',{name:'Fechar pedido'}).click();
      await search.fill('start your way');
      await page.getByRole('button',{name:'Escolher Start Your Way'}).click();
      await page.locator('#detail-add').click();
      await page.locator('#option-error').waitFor({state:'visible'});
      await page.getByRole('checkbox',{name:'Ovos mexidos'}).check();
      await page.getByRole('checkbox',{name:'Abacate'}).check();
      await page.locator('#detail-add').click();
      await page.reload({waitUntil:'networkidle'});
      assert.equal(await page.locator('#cart-count').innerText(),'2');
      await search.fill('zzzzxyz7');
      await page.locator('#no-results').waitFor({state:'visible'});
      assert.equal(await page.locator('.product').count(),0);
      await search.fill('');
      if (mode==='desktop') {
        const images = await page.locator('.product img').evaluateAll(nodes=>[...new Set(nodes.map(image=>image.getAttribute('src')))]);
        assert.equal(images.length,79);
        for (let offset=0;offset<images.length;offset+=8) await Promise.all(images.slice(offset,offset+8).map(async path=>{
          const response=await page.request.get(new URL(path,base).href);
          assert.ok(response.ok(),`${response.status()} ${path}`);
          assert.match(response.headers()['content-type'],/^image\/webp/);
        }));
      }
      assert.deepEqual(errors,[]);
      console.log(mode, '82 entries, category navigation, search, optional and required choices, quantities, persisted bag and demo checkout passed');
      await page.close();
    }
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
