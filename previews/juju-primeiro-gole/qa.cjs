const assert = require('node:assert/strict');
const http = require('node:http');
const fs = require('node:fs/promises');
const path = require('node:path');
const {webkit, devices} = require(process.env.JUJU_PLAYWRIGHT || 'playwright');
const root = path.join(__dirname, 'site');
const types = {'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.svg':'image/svg+xml','.woff2':'font/woff2'};
const server = http.createServer(async (req,res) => {
  try {
    const name = new URL(req.url,'http://localhost').pathname;
    const full = path.join(root,name==='/'?'index.html':name);
    res.setHeader('content-type',types[path.extname(full)]||'application/octet-stream');
    res.end(await fs.readFile(full));
  } catch {res.writeHead(404).end();}
});

(async()=>{
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const url=process.env.JUJU_TEST_URL || 'http://127.0.0.1:'+server.address().port+'/';
  const browser=await webkit.launch();
  try{
    for(const [name,opts] of [
      ['iPhone 13',devices['iPhone 13']],['iPhone SE',devices['iPhone SE']],
      ['Desktop',{viewport:{width:1440,height:900}}],
      ['Movimento reduzido',{...devices['iPhone 13'],reducedMotion:'reduce'}],
    ]){
      const page=await browser.newPage(opts);
      const issues=[];
      page.on('pageerror',error=>issues.push(error.message));
      page.on('response',r=>{if(r.url().startsWith(url)&&r.status()>=400)issues.push(r.status()+' '+r.url());});
      const httpResponse=await page.goto(url);
      assert.equal(httpResponse.status(),200);
      const cta=page.getByRole('link',{name:'Escolher no balcão'});
      assert(await cta.isVisible());
      assert(await cta.evaluate(el=>el.getBoundingClientRect().bottom<=innerHeight));
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),await page.evaluate(()=>innerWidth));
      if(name==='iPhone 13'||name==='Desktop'){
        await page.locator('.film-macro').evaluate(img=>img.decode());
        await page.screenshot({path:'/tmp/juju-r05-film-'+name.replace(' ','-')+'.png'});
      }
      if(opts.reducedMotion==='reduce'){
        assert.equal(await page.locator('.film-frame').evaluate(el=>getComputedStyle(el).position),'relative');
      }else{
        await page.evaluate(()=>scrollTo({top:innerHeight*.34,behavior:'instant'}));
        await page.waitForFunction(()=>Number(getComputedStyle(document.querySelector('.film-cup')).opacity)>.6);
        if(name==='iPhone 13')await page.screenshot({path:'/tmp/juju-r05-cup.png'});
      }
      await cta.click();
      const stage=page.locator('#canvas');
      const title=page.locator('#product-title');
      assert.equal(await title.innerText(),'JUJU The Juice');
      await stage.focus();
      await page.keyboard.press('ArrowRight');
      assert.notEqual(await title.innerText(),'JUJU The Juice');
      await page.locator('#categories').getByRole('button',{name:'Bagels',exact:true}).click();
      assert.equal(await title.innerText(),'Chicken Teriyaki');
      await page.waitForFunction(()=>document.querySelector('.plate-product')?.src.endsWith('chicken-teriyaki.webp'));
      if(name==='iPhone 13'||name==='Desktop'){
        await stage.scrollIntoViewIfNeeded();
        await page.locator('.plate-product').evaluate(el=>Promise.all(el.getAnimations().map(anim=>anim.finished)));
        await page.screenshot({path:'/tmp/juju-r05-stage-'+name.replace(' ','-')+'.png'});
      }
      if(name==='Desktop'){
        const box=await stage.boundingBox();
        await page.mouse.move(box.x+box.width*.72,box.y+box.height*.52);
        await page.mouse.down();
        await page.mouse.move(box.x+box.width*.47,box.y+box.height*.52,{steps:5});
        await page.mouse.up();
        assert.notEqual(await title.innerText(),'Chicken Teriyaki');
      }
      await page.getByRole('button',{name:'Juntar à seleção'}).click();
      await page.getByRole('button',{name:'A minha seleção'}).click();
      await page.getByRole('button',{name:'Ver talão'}).click();
      assert(await page.locator('.lr-items .lr-line').isVisible());
      assert(await page.getByRole('link',{name:'Pedir na Glovo',exact:true}).isVisible());
      await page.getByRole('button',{name:'Voltar à seleção'}).click();
      await page.getByRole('button',{name:'Ver a carta completa'}).click();
      assert.equal(await page.locator('.gallery-item').count(),88);
      const paths=await page.locator('.gallery-item img').evaluateAll(imgs=>imgs.map(img=>img.src));
      assert.equal(new Set(paths).size,88);
      if(name==='Desktop'){
        const allResults=await page.evaluate(async list=>Promise.all(list.map(async src=>{
          const img=new Image();
          img.src=src;
          try{await img.decode();return true;}catch{return src;}
        })),paths);
        assert.deepEqual(allResults.filter(value=>value!==true),[]);
      }
      await page.locator('#query').fill('affogato');
      assert.equal(await page.locator('.gallery-item').count(),1);
      await page.locator('.gallery-item').click();
      assert.equal(await title.innerText(),'AFFOGATO');
      await page.getByRole('button',{name:'Ver ficha'}).click();
      assert(await page.locator('#details').isVisible());
      assert.match(await page.getByRole('link',{name:'Pedir no Uber Eats'}).getAttribute('href'),/ubereats\.com/);
      await page.getByRole('button',{name:'Fechar ficha'}).click();
      assert.deepEqual(issues,[]);
      console.log(name+' · OK');
      await page.close();
    }
  }finally{await browser.close();server.close();}
})().catch(err=>{console.error(err);server.close();process.exitCode=1;});
