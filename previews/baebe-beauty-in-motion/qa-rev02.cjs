const assert=require('node:assert/strict');
const fs=require('node:fs');
const {chromium,webkit,devices}=require('playwright');
const address=process.argv[2]||'http://127.0.0.1:8137/';
const output=process.env.BAEBE_QA_OUT||'qa-output/rev02';
const engine=process.env.BAEBE_WEBKIT?webkit:chromium;

(async()=>{
const browser=await engine.launch({
  ...(engine===chromium?{executablePath:'/tmp/chromium',args:['--no-sandbox','--disable-dev-shm-usage']}:{}),
  ...(address.startsWith('https:')&&process.env.HTTPS_PROXY?{proxy:{server:process.env.HTTPS_PROXY}}:{})
});
fs.mkdirSync(output,{recursive:true});
try{
for(const mode of ['desktop','iphone','small']){
  const page=await browser.newPage({
    ...(mode==='desktop'?{viewport:{width:1440,height:900}}:devices['iPhone 13']),
    ...(mode==='small'?{viewport:{width:320,height:680},reducedMotion:'reduce'}:{}),
    ignoreHTTPSErrors:true
  });
  const errors=[];
  page.on('pageerror',err=>errors.push(err.message));
  page.on('response',res=>{if(res.status()>=400)errors.push(res.status()+' '+res.url());});
  assert.equal((await page.goto(address,{waitUntil:'domcontentloaded'})).status(),200);
  await page.evaluate(()=>document.fonts.ready);
  const own=selector=>page.locator(selector);
  await own('.layer-main img').evaluate(img=>img.decode());
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth===innerWidth),true);
  assert.match(await own('#book').getAttribute('href'),/styluson\.pt/);
  assert.equal(await own('link[rel=canonical]').getAttribute('href'),'https://oracledigitalpt-design.github.io/liveon-engine-test./baebe-beauty-in-motion/');
  assert.equal(await own('.quick-bag').count(),0);

  const capture=async name=>{if(mode!=='small')await page.screenshot({path:output+'/'+mode+'-'+name+'.png'});};
  await page.waitForTimeout(500);
  await capture('01');
  for(const beat of [1,2]){
    await own('[data-beat-nav="'+beat+'"]').click();
    await page.waitForFunction(value=>document.querySelector('#film-stage').dataset.beat===String(value),beat);
    await page.waitForTimeout(540);
    await capture('0'+(beat+1));
  }
  await own('.film-enter').click();
  await own('[data-world-tab="1"]').click();
  await page.waitForFunction(()=>document.querySelector('#world-art .world-photo').src.includes('rev02-muse'));
  await own('[data-world-view="1"]').click();
  await page.waitForFunction(()=>document.querySelector('#world-art .world-photo').src.includes('rev02-ringlets'));
  await page.waitForTimeout(770);
  await capture('hair');
  await own('#world-lab').click();
  await page.waitForFunction(()=>document.querySelector('#preview-image').src.includes('rev02-ringlets'));
  await own('#show-services').click();
  await own('#find-service').fill('jeitinho');
  assert.equal(await own('#service-list button').count(),3);
  await own('[data-service="jeitinho-longo"]').click();
  await own('#add').click();
  await own('[data-tab="makeup"]').click();
  await own('#compare-range').fill('42');
  assert.equal(await own('#preview').evaluate(el=>el.style.getPropertyValue('--split')),'42%');
  await capture('lab');
  await own('[data-style="coral"]').click();
  await page.waitForFunction(()=>document.querySelector('#preview-image').src.includes('coral.webp'));
  await own('#add').click();
  for(const tab of ['nails','face','body','combos']){
    await own('[data-tab="'+tab+'"]').click();
    await own('#show-services').click();
    assert.ok(await own('#service-list button').count()>=5);
    await own('#close-services').click();
  }
  await own('#bag-toggle').click();
  assert.match(await own('.bag-summary').innerText(),/35,00/);
  await own('[data-bag-action="print"]').click();
  assert.equal(await own('.bag-actions a').getAttribute('href'),'https://www.styluson.pt/plataforma/index.php?cod=382');
  await own('#bag .close').click();
  await own('[data-place=amoreiras]').click();
  assert.match(await own('#place').innerText(),/Amoreiras/);
  assert.deepEqual(errors,[]);
  console.log(mode+' OK: três cenas, vistas, Lab, carta, bag, talão e espaços');
  await page.close();
}
}finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
