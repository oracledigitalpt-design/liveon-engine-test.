import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
const root=new URL('./',import.meta.url);
const cfg=JSON.parse(fs.readFileSync(process.argv[2]||new URL('example.json',root),'utf8'));
const out=process.argv[3]||'factory-output';
const assets=process.argv[4];
const js=v=>JSON.stringify(v).replaceAll('<','\\u003c');
const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;');
function swap(h,re,value){assert.ok(re.test(h),'Missing template anchor '+re);return h.replace(re,()=>value)}
assert.ok(typeof cfg.brand==='string'&&cfg.brand.trim());
for(const k of ['scenes','words','stories','editorial','intro','closing'])assert.equal(cfg[k].length,3,k);
assert.ok(cfg.items.length);assert.equal(cfg.productHeadings.length,cfg.items.length);assert.equal(cfg.preparation.length,cfg.items.length);
for(const row of cfg.scenes){assert.equal(row.length,6);assert.equal(row[5].length,4);for(const id of [row[4],...row[5]])assert.match(id,/^[a-z0-9-]+$/);assert.match(row[3],/^(#[0-9a-fA-F]{3,8}|(?:radial|linear)-gradient\([#0-9a-zA-Z.,% ()-]+\))$/)}
for(const row of cfg.items){assert.equal(row.length,6);assert.ok(Number.isInteger(row[3])&&row[3]>=0);assert.match(row[4],/^[a-z0-9-]+$/)}
for(const row of cfg.words)assert.equal(row.length,2);
for(const row of cfg.stories)assert.equal(row.length,3);
for(const row of cfg.editorial){assert.equal(row.length,6);for(const pair of row)assert.equal(pair.length,2)}
fs.mkdirSync(out,{recursive:true});
let h=fs.readFileSync(new URL('reference/experience.html',root),'utf8');
h=swap(h,/const data=\[.*?\];/s,'const data='+js(cfg.scenes.map(r=>r.map((v,i)=>i<3?esc(v):v)))+';');
h=swap(h,/const words=\[.*?\]\[i\];/s,'const words='+js(cfg.words.map(r=>r.map(esc)))+'[i];');
h=swap(h,/const editorial=\[.*?editorial\.push\(.*?\);/s,'const editorial='+js(cfg.editorial)+'[i];');
h=swap(h,/monumental\.textContent=\[.*?\]\[i\];/s,'monumental.textContent='+js(cfg.words.map(r=>r[0]))+'[i];');
h=swap(h,/const mobileStory=\[.*?\]\[i\];/s,'const mobileStory='+js(cfg.stories.map(r=>['',r[0],r[1]]))+'[i];');
h=swap(h,/detail\.textContent=\[.*?\]\[i\];/s,'detail.textContent='+js(cfg.stories.map(r=>r[2]))+'[i];');
h=swap(h,/signature\.textContent='[^']*';/,'signature.textContent='+js(cfg.brand)+';');
let hi=0;h=h.replace(/<h1>.*?<\/h1>/gs,()=>{const r=[cfg.intro,cfg.closing][hi++];return '<h1><span class="lead">'+esc(r[0])+'</span><span class="impact">'+esc(r[1])+'</span><span class="closing"><strong>'+esc(r[2])+'</strong></span></h1>'});assert.equal(hi,2);
h=h.replace(/<title>.*?<\/title>/s,'<title>'+esc(cfg.brand)+'</title>');
h=h.replace("catalogFrame.src='catalog.html'","catalogFrame.src='catalog.html?v="+Date.now()+"'");
h=h.replace("catalogFrame.title='Catálogo interativo de pizzas'","catalogFrame.title='Catálogo interativo'");
let c=fs.readFileSync(new URL('reference/catalog.html',root),'utf8');
c=swap(c,/const items=\[.*?\];/s,'const items='+js(cfg.items)+';');
c=swap(c,/\$\('name'\)\.textContent=\[.*?\]\[i\];/s,"$('name').textContent="+js(cfg.productHeadings)+"[i];");
c=swap(c,/\$\('description'\)\.textContent=p\[1\];\$\('description'\)\.textContent=\[.*?\]\[i\];/s,"$('description').textContent=p[1];document.querySelector('.craft').textContent="+js(cfg.preparation)+"[i];");
c=c.replace(/<p class="craft">.*?<\/p>/s,'<p class="craft"></p>').replace("'Pizza '+p[0]","p[0]").replace("'food/pizza.webp'","'catalog-assets/'+p[4]+'.png'").replace(/<title>.*?<\/title>/s,'<title>'+esc(cfg.brand)+' — Catálogo</title>');
for(const [name,html] of [['index.html',h],['catalog.html',c]]){for(const m of html.matchAll(/<script>([\s\S]*?)<\/script>/g))new Function(m[1]);fs.writeFileSync(path.join(out,name),html)}
if(assets){for(const dir of ['food','catalog-assets'])fs.cpSync(path.join(assets,dir),path.join(out,dir),{recursive:true});for(const row of cfg.scenes)for(const id of [row[4],...row[5]])assert.ok(fs.statSync(path.join(out,'food',id+'.webp')).size>0);for(const row of cfg.items)assert.ok(fs.statSync(path.join(out,'catalog-assets',row[4]+'.png')).size>0)}else console.warn('HTML ONLY: missing asset provisioning; not deployable');
console.log('Generated',out);
