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
      if(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth)) console.log(await page.evaluate(()=>[...document.querySelectorAll('body, body *')].map(e=>[e.tagName,e.id,e.className,e.clientWidth,e.scrollWidth,e.getBoundingClientRect().right]).filter(a=>a[5]>innerWidth||a[4]>a[3]+3).slice(0,70)));
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),await page.evaluate(()=>innerWidth));
      assert.equal(await page.locator('#montra-pages button').count(),9);
      assert.equal(await page.locator('.montra-cup').count(),8);
      if(name==='iPhone 13'||name==='Desktop'){
        await page.locator('.montra-cup').nth(4).evaluate(img=>img.decode());
        await page.screenshot({path:'/tmp/juju-r06-film-'+name.replace(' ','-')+'.png'});
      }
      const mainCarousel=page.locator('#rev06-stage');
      await mainCarousel.focus();
      await page.keyboard.press('ArrowRight');
      assert.equal(await page.locator('.montra-cup').count(),1);
      await page.keyboard.press('ArrowRight');
      assert.equal(await page.locator('#montra-product').innerText(),'Pink Therapy');
      await page.keyboard.press('ArrowLeft');
      await cta.click();
      const stage=page.locator('#canvas');
      const title=page.locator('#product-title');
      assert.equal(await title.innerText(),'JUJU The Juice');
      assert.equal(await page.locator('#strip button').count(),49);
      const categories=page.locator('#categories');
      await categories.getByRole('button',{name:'Sumos de assinatura',exact:true}).click();
      assert.equal(await page.locator('#strip button').count(),3);
      await categories.getByRole('button',{name:'Todas as bebidas',exact:true}).click();
      await page.locator('#add').click();
      const juice=page.locator('#details');
      for(const size of [450,350]){
        await juice.getByRole('radio',{name:new RegExp(size+' ml')}).check();
        await juice.getByRole('button',{name:'Juntar à seleção',exact:true}).click();
      }
      await juice.getByRole('button',{name:'Ver seleção',exact:true}).click();
      assert.match(await page.locator('#selection-items').innerText(),/450 ml[\s\S]*6,50/);
      assert.match(await page.locator('#selection-items').innerText(),/350 ml[\s\S]*5,10/);
      assert.match(await page.locator('#selection-total-value').innerText(),/11,60/);
      const variantDraft=new URL(await page.locator('#selection-whatsapp').getAttribute('href')).searchParams.get('text');
      assert.match(variantDraft,/450 ml.*6,50[\s\S]*350 ml.*5,10[\s\S]*11,60/);
      await page.getByRole('button',{name:'Fechar seleção'}).click();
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
      await page.locator('#add').click();
      await page.locator('#details').getByRole('button',{name:'Juntar à seleção',exact:true}).click();
      await page.locator('#details').getByRole('button',{name:'Ver seleção',exact:true}).click();
      await page.getByRole('button',{name:'Ver talão'}).click();
      assert(await page.locator('.juju-receipt').isVisible());
      assert.match(await page.locator('.lr-items').innerText(),/450 ml[\s\S]*6,50/);
      const receiptLink=await page.locator('.juju-receipt').getByRole('link',{name:'Pedir no WhatsApp',exact:true}).getAttribute('href');
      assert.equal(new URL(receiptLink).hostname,'wa.me');
      assert.equal(new URL(receiptLink).pathname,'/351911810973');
      assert.match(new URL(receiptLink).searchParams.get('text'),/JUJU The Juice · 450 ml/);
      await page.getByRole('button',{name:'Voltar à seleção'}).click();
      await page.getByRole('button',{name:'Fechar seleção'}).click();
      await page.getByRole('link',{name:'Ver a carta completa'}).click();
      assert.equal(await page.locator('.gallery-item').count(),18);
      assert.match(await page.locator('#matches').innerText(),/88 artigos/);
      const more=page.getByRole('button',{name:'Mostrar mais artigos'});
      for(let i=0;i<4;i++)await more.click();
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
      const result=page.getByRole('button',{name:'Escolher AFFOGATO'});
      await result.click();
      assert(await page.locator('#details').isVisible());
      assert.equal(await page.locator('#details-title').innerText(),'AFFOGATO');
      await page.locator('#details').getByRole('button',{name:'Juntar à seleção',exact:true}).click();
      assert.match(await page.getByRole('link',{name:'Pedir este artigo no WhatsApp'}).getAttribute('href'),/wa\.me\/351911810973/);
      await page.getByRole('button',{name:'Fechar ficha'}).click();
      assert(await result.evaluate(el=>document.activeElement===el));
      assert.equal(await page.locator('#query').inputValue(),'affogato');
      await page.locator('#open-selection').click();
      const request=await page.locator('#selection-whatsapp').getAttribute('href');
      assert.match(new URL(request).searchParams.get('text'),/1 × AFFOGATO/);
      assert.equal(await page.locator('a[href*="glovo"],a[href*="ubereats"]').count(),0);
      await page.getByRole('button',{name:'Fechar seleção'}).click();
      await page.getByRole('button',{name:'Almoço',exact:true}).click();
      await page.getByRole('button',{name:'Juntar os dois'}).click();
      assert.match(await page.locator('#selection-items').innerText(),/JUJU The Juice/);
      assert.match(await page.locator('#selection-items').innerText(),/AFFOGATO/);
      await page.getByRole('button',{name:'Fechar seleção'}).click();
      await page.goto(new URL('ementa.html?produto=pink-therapy',url).href);
      assert.equal(await page.locator('#product-title').innerText(),'Pink Therapy');
      assert.deepEqual(issues,[]);
      console.log(name+' · OK');
      await page.close();
    }
  }finally{await browser.close();server.close();}
})().catch(err=>{console.error(err);server.close();process.exitCode=1;});
