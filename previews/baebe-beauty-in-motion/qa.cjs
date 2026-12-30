const assert = require('node:assert/strict');
const fs = require('node:fs');
const { chromium, devices, webkit } = require('playwright');
const address = process.argv[2] || 'http://127.0.0.1:8137/';
const output = process.env.BAEBE_QA_OUT || 'qa-output';
const engine = process.env.BAEBE_WEBKIT ? webkit : chromium;

(async () => {
  const local = address.startsWith('http:');
  const browser = await engine.launch({
    ...(engine === chromium ? { executablePath: '/tmp/chromium', args: ['--no-sandbox','--disable-dev-shm-usage'] } : {}),
    ...(!local && process.env.HTTPS_PROXY ? { proxy:{server:process.env.HTTPS_PROXY} } : {})
  });
  fs.mkdirSync(output, {recursive:true});
  try {
    for (const viewport of ['desktop','iphone','small']) {
      const context = await browser.newContext({
        ...(viewport === 'desktop' ? {viewport:{width:1440,height:900}} : devices['iPhone 13']),
        ...(viewport === 'small' ? {viewport:{width:320,height:680},reducedMotion:'reduce'} : {}),
        ignoreHTTPSErrors:true
      });
      const page = await context.newPage();
      const pageIssues = [];
      page.on('pageerror', error => pageIssues.push(error.message));
      page.on('response', r => { if (r.status() >= 400) pageIssues.push(r.status() + ' ' + r.url()); });
      const res = await page.goto(address, {waitUntil:'networkidle'});
      assert.equal(res.status(),200);
      await page.evaluate(() => document.fonts.ready);
      assert.equal(await page.locator('.chapter').count(),5);
      assert.equal(await page.locator('#place-tabs button').count(),7);
      assert.equal(await page.locator('.hero-portrait img').evaluate(img=>img.complete && img.naturalWidth > 0),true);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),true);
      if (viewport === 'desktop') {
        await page.mouse.move(1100,430);
        await page.waitForTimeout(320);
        assert.ok(await page.locator('.hero-portrait').evaluate(el => Math.abs(parseFloat(el.style.getPropertyValue('--x'))) > 1));
      }
      if (viewport !== 'small') await page.screenshot({path:output + '/' + viewport + '-hero.png'});
      const decor = await page.locator('.hero-portrait img').evaluate(img => img.dispatchEvent(new MouseEvent('contextmenu',{bubbles:true,cancelable:true})));
      assert.equal(decor,false);
      await page.locator('#sound').click();
      assert.equal(await page.locator('#sound').getAttribute('aria-pressed'),'true');
      await page.locator('#sound').click();
      assert.equal(await page.locator('#sound').getAttribute('aria-pressed'),'false');
      await page.locator('.hero-action').click();
      await page.locator('#makeup .enter-lab').click();
      await page.locator('#compare-range').fill('40');
      assert.equal(await page.locator('#preview').evaluate(el=>el.style.getPropertyValue('--split')),'40%');
      await page.locator('[data-style=coral]').click();
      assert.match(await page.locator('#preview-image').getAttribute('src'),/coral\.webp/);
      if (viewport === 'iphone') await page.screenshot({path:output + '/iphone-lab.png'});
      await page.locator('#add').click();
      await page.locator('[data-tab=hair]').click();
      await page.locator('[data-service=jeitinho-longo]').click();
      await page.locator('#add').click();
      await page.locator('[data-tab=body]').click();
      await page.locator('[data-service=boost40]').click();
      await page.locator('#add').click();
      await page.locator('.quick-bag').click();
      assert.equal(await page.locator('#bag-place option').count(),1);
      const text = await page.locator('.bag-summary').innerText();
      assert.match(text,/75,00/);
      assert.match(text,/60 min/);
      await page.locator('[data-bag-action=print]').click();
      assert.match(await page.locator('.receipt-paper').innerText(),/Massagem Boost · 40 min/);
      assert.equal(await page.locator('.bag-actions a').getAttribute('href'),'https://www.styluson.pt/plataforma/index.php?cod=382');
      if (viewport === 'iphone') {
        await page.waitForTimeout(750);
        await page.screenshot({path:output + '/iphone-receipt.png'});
      }
      await page.locator('[data-bag-action=edit]').click();
      await page.locator('[data-remove=boost40]').click();
      await page.locator('#bag-place').selectOption('amoreiras');
      assert.match(await page.locator('.bag-summary').innerText(),/15,00/);
      await page.locator('.close').click();
      await page.reload({waitUntil:'networkidle'});
      assert.equal(await page.locator('.top [data-count]').innerText(),'2');
      for (const world of ['makeup','hair','nails','face','body']) {
        await page.locator('#' + world).scrollIntoViewIfNeeded();
        await page.locator('#' + world + ' img').evaluate(img => img.decode());
        await page.locator('[data-tab=' + world + ']').click();
        const services = await page.locator('#service-list button').count();
        for (let i=0;i<services;i++) {
          await page.locator('#service-list button').nth(i).click();
          assert.equal(await page.locator('#service-list button').nth(i).getAttribute('aria-pressed'),'true');
          await page.locator('#preview-image').evaluate(img=>img.decode());
        }
      }
      await page.locator('[data-tab=combos]').click();
      await page.locator('#catalogue-service').selectOption('color-glow-premium');
      assert.match(await page.locator('#service-details').innerText(),/129,00/);
      await page.locator('#add').click();
      await page.locator('.quick-bag').click();
      assert.equal(await page.locator('#bag-place option').count(),1);
      await page.locator('.close').click();
      await page.locator('[data-place=loft]').click();
      assert.match(await page.locator('#place').innerText(),/Quinta a domingo/);
      assert.deepEqual(pageIssues,[]);
      console.log(viewport + ': navegação, interação, seleção, totais, persistência, imagens e reserva OK');
      await context.close();
    }
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
