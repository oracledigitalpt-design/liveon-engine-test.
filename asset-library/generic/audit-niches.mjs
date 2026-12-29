import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL(p,import.meta.url),'utf8');
const m=JSON.parse(read('./manifest.json')),policy=JSON.parse(read('./policy.json')).rules;
const template=read('../../templates/liveon-generic/index.html'),preview=read('../../previews/liveon-generic/index.html');
assert.equal(template,preview,'template/preview drift');
const get=name=>JSON.parse(template.match(new RegExp('const '+name+'=(\\{[^\\n]*?\\});'))[1]);
const profiles=get('PROFILES'),catalogs=get('NICHE_ASSETS'),rules=get('NICHE_SOURCE_RULES');
assert.deepEqual(catalogs,m.catalogs);assert.deepEqual(rules,policy);
const used=new Set();let count=0;
const valid=(p,n)=>Object.hasOwn(profiles,n)&&profiles[n][1].includes(p.category)&&Object.hasOwn(rules,p.source)&&rules[p.source]===n+'|'+p.category;
for(const [n,items] of Object.entries(catalogs)){assert.equal(items.length,m.counts[n]);const ids=new Set();for(const p of items){assert(valid(p,n),n+': '+p.id);assert(!used.has(p.source),'source duplicate');assert(!ids.has(p.id),'ID duplicate');assert(/^https:\/\/raw\.githubusercontent\.com\/oracledigitalpt-design\/[^/]+\/[0-9a-f]{40}\/.+\.webp$/.test(p.source),'unpinned source');assert(p.illustrative===true);used.add(p.source);ids.add(p.id);count++;for(const other of Object.keys(profiles).filter(k=>k!==n))assert(!valid(p,other),'cross-niche accepted');for(const cat of profiles[n][1].filter(c=>c!==p.category))assert(!valid({...p,category:cat},n),'wrong category accepted');assert(!valid({...p,source:p.source+'?other'},n),'unapproved URL accepted');}}
assert.equal(Object.keys(rules).length,count);assert.equal(catalogs.automotive.filter(x=>x.category==="Capacetes").length,9);assert.equal(catalogs.sport.length,9);assert.equal(catalogs.universal.length,0);assert(!/<img[^>]*\ssrc=["'][^"']+["']/i.test(template),'hardcoded image source');assert(template.includes('allowedSources.has(p.source)'));console.log('PASS '+count+' assets, seven profiles, source/category ownership, cross-niche negative tests, no static image src, template=preview');
