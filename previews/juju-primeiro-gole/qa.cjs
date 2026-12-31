const assert = require('node:assert/strict');
const http = require('node:http');
const fs = require('node:fs/promises');
const path = require('node:path');
const {webkit, devices} = require(process.env.JUJU_PLAYWRIGHT || 'playwright');
const root = path.join(__dirname, 'site');
const types = {'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.svg':'image/svg+xml','.woff2':'font/woff2'};
const server = http.createServer(async (req,res) => {
  try {
    const name = new URL(req.url, 'http://localhost').pathname;
    const full = path.join(root, name === '/' ? 'index.html' : name);
    res.setHeader('content-type', types[path.extname(full)] || 'application/octet-stream');
    res.end(await fs.readFile(full));
  } catch {
    res.writeHead(404).end();
  }
});
(async()=>{
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const url=process.env.JUJU_TEST_URL || 'http://127.0.0.1:'+server.address().port+'/';
  const browser=await webkit.launch();
  try {
    for (const [label, opts] of [
      ['iPhone 13', {...devices['iPhone 13']}],
      ['iPhone SE', {...devices['iPhone SE']}],
      ['Desktop', {viewport:{width:1440,height:900}}],
      ['Movimento reduzido',{...devices['iPhone 13'],reducedMotion:'reduce'}],
    ]) {
      const page = await browser.newPage(opts);
      const issues=[];
      page.on('pageerror', e=>issues.push(e.message));
      page.on('response', r=>{if(r.url().startsWith(url)&&r.status()>=400)issues.push(r.status()+' '+r.url());});
      const response=await page.goto(url);
      assert.equal(response.status(),200);
      await page.locator('#hero-image').evaluate(img=>img.decode());
      assert.equal(await page.locator('h1').innerText(),'Primeiro\ngole.');
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),await page.evaluate(()=>innerWidth));
      const cta = page.locator('.hero-copy .main-link');
      const box = await cta.boundingBox();
      const height = await page.evaluate(()=>innerHeight);
      assert(box.y >= 0 && box.y + box.height <= height, 'CTA no primeiro ecrã');
      const firstTransform = await page.locator('#hero-image').evaluate(img=>getComputedStyle(img).transform);
      if (opts.reducedMotion === 'reduce') {
        assert.equal(firstTransform,'none');
      } else {
        await page.evaluate(()=>window.scrollTo({top:innerHeight*.32,behavior:'instant'}));
        await page.waitForFunction(old=>getComputedStyle(document.getElementById('hero-image')).transform!==old,firstTransform);
        if(label==='iPhone 13') await page.screenshot({path:'/tmp/juju-webkit-reveal.png'});
        await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));
        await page.waitForFunction(old=>getComputedStyle(document.getElementById('hero-image')).transform===old,firstTransform);
      }
      if(label==='iPhone 13') await page.screenshot({path:'/tmp/juju-webkit-mobile.png'});
      await page.locator('.hero-product button').click();
      assert.equal(await page.locator('dialog h2').innerText(),'JUJU The Juice');
      assert.match(await page.locator('dialog dl').innerText(),/450 ml/);
      await page.locator('#close-product').click();
      await cta.click();
      await page.waitForFunction(()=> location.hash === '#ementa');
      await page.getByRole('button',{name:'Bagels',exact:true}).click();
      assert.equal(await page.locator('#scene-name').innerText(),'Chicken Teriyaki');
      assert.equal(await page.locator('.product-row').count(),5);
      await page.getByRole('button',{name:'Croissants',exact:true}).click();
      assert.equal(await page.locator('.product-row').count(),3);
      await page.locator('.product-row').first().scrollIntoViewIfNeeded();
      const row = page.locator('.product-row').first();
      const before = await page.evaluate(()=>scrollY);
      await row.click();
      assert.match(await page.locator('dialog h2').innerText(),/Croissant/);
      assert.equal(await page.locator('dialog figcaption').innerText(),'Imagem ilustrativa');
      await page.locator('#close-product').click();
      assert(Math.abs(await page.evaluate(()=>scrollY)-before)<4,'Scroll restaurado');
      if(label==='Desktop'){
        await row.focus(); await page.keyboard.press('Enter'); await page.keyboard.press('Escape');
        await page.waitForFunction(()=>!document.getElementById('product').open);
        assert.equal(await row.evaluate(node=>document.activeElement===node),true);
      }
      await page.locator('#query').fill('morango');
      assert(await page.locator('.product-row').count()>=3);
      await page.locator('#query').fill('sem-resultado-abc');
      assert.equal(await page.locator('.product-row').count(),0);
      await page.getByRole('button',{name:'Lattes',exact:true}).click();
      assert.equal(await page.locator('.product-row').count(),7);
      await page.locator('.product-row').first().click();
      assert.match(await page.locator('dialog a.main-link').getAttribute('href'),/ubereats\.com/);
      await page.locator('#close-product').click();
      assert.match(await page.locator('#visita a.main-link').getAttribute('href'),/google\.com\/maps/);
      assert.deepEqual(issues,[]);
      console.log(label+' · OK');
      await page.close();
    }
  } finally {await browser.close();server.close();}
})().catch(err=>{console.error(err);server.close();process.exitCode=1;});
