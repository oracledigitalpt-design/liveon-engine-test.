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
      await page.locator('.floating-hero').evaluate(img=>img.decode());
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),await page.evaluate(()=>innerWidth));
      const cta = page.locator('#feature-menu');
      const box = await cta.boundingBox();
      const height = await page.evaluate(()=>innerHeight);
      assert(box.y >= 0 && box.y + box.height <= height, 'Ementa no primeiro ecrã');
      const screenshot = name => page.screenshot({path:'/tmp/juju-rev04-'+name+'.png'});
      if(label==='iPhone 13'||label==='Desktop') await screenshot(label.replaceAll(' ','-'));
      if (opts.reducedMotion === 'reduce') {
        assert.equal(await page.locator('.camera').evaluate(el=>getComputedStyle(el).position),'relative');
      } else {
        await page.evaluate(()=>window.scrollTo({top:innerHeight*.35,behavior:'instant'}));
        await page.waitForFunction(()=>Number(getComputedStyle(document.getElementById('feature-name')).opacity)>.6);
        if(label==='iPhone 13') await screenshot('reveal');
      }
      const bagels = page.getByRole('button',{name:'Bagels',exact:true});
      await bagels.click();
      await page.waitForFunction(()=>document.querySelector('.floating-hero').src.endsWith('chicken-teriyaki.webp'));
      assert.match(await page.locator('#feature-ingredients').innerText(),/abacate/i);
      if(label==='iPhone 13'||label==='Desktop') {
        await page.locator('.floating-hero').evaluate(el=>Promise.all(el.getAnimations().map(anim=>anim.finished)));
        await screenshot('bagel-'+label.replaceAll(' ','-'));
      }
      const before = await page.evaluate(()=>scrollY);
      await page.locator('#feature-product').click();
      assert.equal(await page.locator('#product h2').innerText(),'Chicken Teriyaki');
      assert.match(await page.locator('#product .detail-image').getAttribute('src'),/alpha/);
      await page.getByRole('button',{name:'Fechar ficha'}).click();
      assert(Math.abs(await page.evaluate(()=>scrollY)-before)<4,'Scroll restaurado');
      if(label==='Desktop'){
        const stage = await page.locator('#floating-food').boundingBox();
        await page.mouse.move(stage.x+stage.width*.76,stage.y+stage.height*.45);
        await page.mouse.down();
        await page.mouse.move(stage.x+stage.width*.60,stage.y+stage.height*.45,{steps:5});
        await page.mouse.up();
        assert.equal(await page.locator('#chapter-nav button[aria-pressed=true]').innerText(),'Sanduíches');
      }
      await bagels.click();
      await cta.click();
      await page.waitForURL(/ementa.html[?]categoria=bagels/);
      assert.equal(await page.locator('#scene-name').innerText(),'Chicken Teriyaki');
      assert.equal(await page.locator('.product-row').count(),5);
      const tabs=await page.locator('#filters button').all();
      assert.equal(tabs.length,16);
      for(const tab of tabs) {
        await tab.click();
        await page.waitForFunction(()=> Boolean(document.querySelector('#scene-media .alpha-menu-product')?.naturalWidth));
      }
      await page.getByRole('button',{name:'Croissants',exact:true}).click();
      await page.locator('.product-row').first().click();
      assert.match(await page.locator('#product h2').innerText(),/Croissant/);
      assert.equal(await page.locator('#product figcaption').innerText(),'Imagem ilustrativa');
      await page.getByRole('button',{name:'Fechar ficha'}).click();
      await page.locator('#query').fill('morango');
      assert(await page.locator('.product-row').count()>=3);
      await page.getByRole('link',{name:'Experiência JUJU',exact:true}).click();
      await page.getByRole('link',{name:'Pedir',exact:true}).click();
      assert.equal(await page.locator('#order-options').isVisible(),true);
      assert.match(await page.locator('#order-options a').first().getAttribute('href'),/glovoapp/);
      await page.getByRole('button',{name:'Fechar opções'}).click();
      const map=page.locator('.visit-copy .main-link');
      assert.match(await map.getAttribute('href'),/google\.com\/maps/);
      assert.deepEqual(issues,[]);
      console.log(label+' · OK');
      await page.close();
    }
  } finally {await browser.close();server.close();}
})().catch(err=>{console.error(err);server.close();process.exitCode=1;});
