import { chromium } from 'playwright';
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import path from 'node:path';
const root=process.cwd();
const browser=await chromium.launch({headless:true,args:['--enable-webgl','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const errors=[];
// Local Three.js vendor is prepared by CI, identical to the published package.
await fs.mkdir('qa-output',{recursive:true});
try {
 for(const width of [375,390,430,768,1280,1440]){
  const context=await browser.newContext({viewport:{width,height:width<768?844:900},reducedMotion:'reduce',acceptDownloads:true});
  const page=await context.newPage();
  page.on('pageerror',e=>errors.push(width+': '+e.message));
  // Resolve the pinned Three.js dependency locally for reproducible browser QA.
  await page.route('https://cdn.jsdelivr.net/npm/three@0.169.0/**',async route=>{
   const relative=new URL(route.request().url()).pathname.split('/three@0.169.0/')[1];
   const file=path.resolve(root,'node_modules/three',relative);
   if(!file.startsWith(path.resolve(root,'node_modules/three')+path.sep))return route.abort();
   try{await route.fulfill({body:await fs.readFile(file),contentType:relative.endsWith('.wasm')?'application/wasm':'text/javascript',headers:{'access-control-allow-origin':'*'}})}catch{await route.abort()}
  });
  await page.goto('http://127.0.0.1:8000/previews/lacagemart/',{waitUntil:'domcontentloaded'});
  await page.locator('#skip-intro').click();
  await page.waitForFunction(()=>document.querySelector('#status').textContent.includes('superfícies editáveis'),{},{timeout:60000});
  assert.equal(await page.locator('#stage canvas').count(),1);
  assert.equal(await page.locator('meta[name=liveon-revision]').getAttribute('content'),'engine-r1');
  assert.ok(await page.locator('#error').isHidden());
  assert.ok(await page.locator('#zone option').count()>0,'model exposes editable materials');
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'horizontal overflow at '+width);
  await page.screenshot({path:'qa-output/atelier-'+width+'.png',fullPage:true});
  if(width===390||width===1440){
   const palette=page.locator('[data-color="#a12c27"]');
   await palette.click();await page.locator('[data-f="metal"]').click();
   if(await page.locator('[data-texture="solid"]').isEnabled())await page.locator('[data-texture="solid"]').click();
   await page.locator('#intensity').fill('65');
   await page.locator('#compare').click();
   assert.equal(await page.locator('#compare').getAttribute('aria-pressed'),'true');
   await page.locator('#compare').click();
   assert.equal(await page.locator('#compare').getAttribute('aria-pressed'),'false');
   await page.locator('[data-view="bottom"]').click();await page.locator('[data-view="front"]').click();
   await page.locator('#spin').click();await page.locator('#spin').click();
   for(const i of [1,2,0]){
    await page.locator('[data-p="'+i+'"]').click();
    await page.waitForFunction(name=>document.querySelector('#name').textContent===name+'.'&&document.querySelector('#status').textContent.includes('superfícies editáveis'),['Capacete','Mota','Jante'][i],{timeout:60000});
    assert.ok(await page.locator('#zone option').count()>0);
    await page.locator('#stage').screenshot({path:'qa-output/model-'+width+'-'+i+'.png'});
   }
   assert.equal(await page.locator('#color').inputValue(),'#a12c27');
   assert.equal(await page.locator('#intensity').inputValue(),'65');
   assert.equal(await page.locator('[data-f="metal"]').getAttribute('aria-pressed'),'true');
   await page.locator('#quote').click();
   assert.ok((await page.locator('#summary').textContent()).includes('#a12c27'));
   const exported=page.waitForEvent('download');await page.locator('#export').click();
   const d=await exported;assert.equal(d.suggestedFilename(),'lacagemart-configuracao.json');
   await page.reload({waitUntil:'domcontentloaded'});await page.locator('#skip-intro').click();
   await page.waitForFunction(()=>document.querySelector('#status').textContent.includes('superfícies editáveis'),{},{timeout:60000});
   assert.equal(await page.locator('#color').inputValue(),'#a12c27');
   await page.locator('#reset').click();assert.ok((await page.locator('#summary').textContent()).includes('Ainda sem alterações'));
  }
  await context.close();
  console.log('PASS viewport '+width);
 }
 const context=await browser.newContext({viewport:{width:1280,height:900},reducedMotion:'no-preference'});
 const page=await context.newPage();page.on('pageerror',e=>errors.push('film: '+e.message));
 await page.route('https://cdn.jsdelivr.net/npm/three@0.169.0/**',async route=>{const relative=new URL(route.request().url()).pathname.split('/three@0.169.0/')[1];const file=path.resolve(root,'node_modules/three',relative);if(!file.startsWith(path.resolve(root,'node_modules/three')+path.sep))return route.abort();try{await route.fulfill({body:await fs.readFile(file),contentType:relative.endsWith('.wasm')?'application/wasm':'text/javascript',headers:{'access-control-allow-origin':'*'}})}catch{await route.abort()}});
 await page.goto('http://127.0.0.1:8000/previews/lacagemart/',{waitUntil:'domcontentloaded'});
 await page.locator('#enter').click();
 await page.waitForFunction(()=>document.body.classList.contains('film'));
 await page.waitForFunction(()=>document.querySelector('#status').textContent.includes('superfícies editáveis'),{},{timeout:60000});
 await page.screenshot({path:'qa-output/film.png'});
 await page.waitForFunction(()=>document.querySelector('#stage').dataset.filmSeen==='0,1,2',{},{timeout:90000});
 await page.screenshot({path:'qa-output/film-third.png'});
 await page.waitForFunction(()=>!document.body.classList.contains('film'),{},{timeout:30000});
 await page.waitForFunction(()=>document.querySelector('#stage').dataset.product==='0'&&document.querySelector('#status').textContent.includes('superfícies editáveis'),{},{timeout:60000});
 await page.locator('#replay').click();
 await page.waitForFunction(()=>document.body.classList.contains('film'));
 await page.locator('#skip-film').click();
 await page.waitForFunction(()=>!document.body.classList.contains('film'));
 assert.deepEqual(errors,[],'browser errors');
 await context.close();
 console.log('PASS film and browser error check');
} finally {await browser.close()}
