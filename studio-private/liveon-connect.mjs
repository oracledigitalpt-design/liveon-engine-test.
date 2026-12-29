// Optional, server-side booking bridge. Never accept a CRM establishment ID from the browser.
const formatters=new Map();
const localParts=(t,z)=>{let f=formatters.get(z);if(!f){f=new Intl.DateTimeFormat("en-GB",{timeZone:z,year:"numeric",month:"2-digit",day:"2-digit",weekday:"short",hour:"2-digit",minute:"2-digit",hourCycle:"h23"});if(formatters.size>=16)formatters.clear();formatters.set(z,f)}return Object.fromEntries(f.formatToParts(new Date(t)).map(x=>[x.type,x.value]))};
const dateKey=p=>p.year+"-"+p.month+"-"+p.day;
const timeKey=p=>p.hour+":"+p.minute;
export function localInstant(date,time,zone){
 if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||!/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(time))throw Error("Data ou hora inválida");
 const utc=Date.parse(date+"T"+time+":00Z");if(!Number.isFinite(utc))throw Error("Data inválida");
 // Iterate timezone offsets instead of relying on the browser timezone.
 let t=utc;for(let i=0;i<4;i++){const p=localParts(t,zone),shown=Date.parse(dateKey(p)+"T"+timeKey(p)+":00Z");if(shown===utc)break;t+=utc-shown;}
 const p=localParts(t,zone);if(dateKey(p)!==date||timeKey(p)!==time)throw Error("Horário inválido");
 for(const offset of [-120,-90,-60,-30,30,60,90,120]){const q=localParts(t+offset*60000,zone);if(dateKey(q)===date&&timeKey(q)===time)throw Error("Horário ambíguo");}
 return t;
}
export async function lookupLink(env,slug){
 if(!env.CRM_DB)return null;
 try{return await env.CRM_DB.prepare("SELECT slug,client_id,crm_id,target_product,liveon_active,connected,service_map FROM pluguz_liveon WHERE slug=?").bind(slug).first()}catch(e){if(/no such table: pluguz_liveon/i.test(String(e)))return null;throw e}
}
const digest=async s=>Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(s))),x=>x.toString(16).padStart(2,"0")).join("");
export async function effectiveCatalog(env,link,catalog){
 if(!link?.liveon_active||!link.connected||!link.crm_id)return catalog;
 const db=env.CRM_DB,now=Date.now();
 const active=await db.prepare("SELECT e.id FROM establishments e JOIN subscriptions s ON s.establishment_id=e.id WHERE e.id=? AND e.product_type=? AND e.status='active' AND (s.paid_until>? OR s.trial_until>?)").bind(link.crm_id,link.target_product,now,now).first();
 if(!active)return catalog;
 const services=(await db.prepare("SELECT id,price_cents,duration_minutes FROM services WHERE establishment_id=? AND active=1").bind(link.crm_id).all()).results,map=JSON.parse(link.service_map);
 return catalog.map(item=>{const svc=services.find(v=>v.id===map[item.id]&&v.duration_minutes===item.duration);return svc?{...item,price:svc.price_cents}:item});
}
async function setup(env,link,store,items){
 const db=env.CRM_DB;
 const crm=await db.prepare("SELECT e.id,e.status,e.product_type,e.timezone FROM establishments e JOIN subscriptions s ON s.establishment_id=e.id WHERE e.id=? AND e.product_type=? AND e.status='active' AND (s.paid_until>? OR s.trial_until>?)").bind(link.crm_id,link.target_product,Date.now(),Date.now()).first();
 if(!crm)throw Error("Agenda temporariamente indisponível");
 if((store.config.timezone||"Europe/Lisbon")!==(crm.timezone||"Europe/Lisbon"))throw Error("Fuso horário do estabelecimento em atualização");
 const map=JSON.parse(link.service_map),services=(await db.prepare("SELECT id,name,duration_minutes,price_cents FROM services WHERE establishment_id=? AND active=1").bind(crm.id).all()).results;
 const pieces=[];for(const x of items){const p=store.catalog.find(y=>y.id===x.id);if(!p||!(p.duration>0))throw Error("A marcação integrada aceita apenas serviços");const svc=services.find(v=>v.id===map[x.id]);if(!svc||svc.duration_minutes!==p.duration)throw Error("Serviço em atualização. Contacta o estabelecimento.");if(!Number.isInteger(x.quantity)||x.quantity<1||x.quantity>10)throw Error("Quantidade de serviços demasiado elevada");for(let j=0;j<x.quantity;j++)pieces.push(svc)}
 if(!pieces.length||pieces.length>20)throw Error("Seleção inválida");
 const duration=pieces.reduce((n,x)=>n+x.duration_minutes,0);if(duration>720)throw Error("Duração demasiado elevada");
 const zone=crm.timezone||"Europe/Lisbon";
 const cfg=await db.prepare("SELECT opening,closing,days FROM shop_settings WHERE establishment_id=?").bind(crm.id).first()||{opening:"09:00",closing:"19:00",days:"1,2,3,4,5,6"};
 const staff=(await db.prepare("SELECT id,name FROM staff WHERE establishment_id=? AND active=1 ORDER BY name,id").bind(crm.id).all()).results;
 return {db,crm,pieces,duration,zone,cfg,staff};
}
function interval(c,booking){
 const {zone,duration,cfg}=c,start=localInstant(booking.date,booking.time,zone),end=start+duration*60000;
 if(start<=Date.now()||start>Date.now()+90*86400000)throw Error("Data indisponível");
 const p=localParts(start,zone),q=localParts(end,zone);
 if(!cfg.days.split(",").includes(String(["Sun","Mon","Tue","Wed","Thu","Fri","Sat"].indexOf(p.weekday)))||dateKey(p)!==dateKey(q)||timeKey(p)<cfg.opening||timeKey(q)>cfg.closing)throw Error("Fora do horário de funcionamento");
 const pref=String(booking.professional||"").trim().toLowerCase();
 const eligible=(!pref||["sem preferência","sem preferencia","qualquer profissional"].includes(pref))?c.staff:c.staff.filter(s=>s.name.trim().toLowerCase()===pref);
 if(!eligible.length)throw Error("Profissional indisponível. Escolhe sem preferência ou indica o nome correto.");
 return {...c,start,end,eligible};
}
async function context(env,link,store,items,booking){return interval(await setup(env,link,store,items),booking)}
export async function availableTimes(env,link,store,items,date,professional,localSlots){
 if(!link||!link.liveon_active||!link.connected||!link.crm_id)return null;
 if(!Array.isArray(items)||!items.length||items.length>50||new Set(items.map(x=>x?.id)).size!==items.length||items.some(x=>!Number.isInteger(x.quantity)||x.quantity<1||x.quantity>10))throw Error("Seleção inválida");
 const c=await setup(env,link,store,items);
 const candidates=[];
 for(const time of localSlots(store.config,date,c.duration)){try{candidates.push({time,...interval(c,{date,time,professional})})}catch{}}
 if(!candidates.length)return {times:[],professionals:c.staff.map(s=>s.name)};
 const min=Math.min(...candidates.map(x=>x.start)),max=Math.max(...candidates.map(x=>x.end));
 const busy=(await c.db.prepare("SELECT staff_id,start_at,end_at FROM bookings WHERE establishment_id=? AND status IN ('pending','confirmed') AND start_at<? AND end_at>?").bind(c.crm.id,max,min).all()).results;
 return {times:candidates.filter(x=>x.eligible.some(s=>!busy.some(b=>b.staff_id===s.id&&b.start_at<x.end&&b.end_at>x.start))).map(x=>x.time),professionals:[...new Set(c.staff.map(s=>s.name))]};
}
export async function sendBooking(env,link,store,items,booking,requestId){
 if(!link||!link.liveon_active||!link.connected||!link.crm_id)return null;
 if(!/^[a-f0-9-]{36}$/i.test(String(requestId)))throw Error("Pedido inválido. Atualiza a página.");
 const hash=await digest(JSON.stringify({items,booking})),id="liveon:"+link.slug+":"+requestId;
 const db=env.CRM_DB;
 await db.prepare("CREATE TABLE IF NOT EXISTS liveon_booking_requests (id TEXT PRIMARY KEY, establishment_id TEXT NOT NULL, payload_hash TEXT NOT NULL, client_id TEXT NOT NULL, staff_id TEXT NOT NULL, start_at INTEGER NOT NULL, end_at INTEGER NOT NULL, created_at INTEGER NOT NULL)").run();
 const previous=await db.prepare("SELECT payload_hash FROM liveon_booking_requests WHERE id=? AND establishment_id=?").bind(id,link.crm_id).first();
 if(previous){if(previous.payload_hash!==hash)throw Error("Pedido já utilizado. Atualiza a seleção.");return {id,status:"received"}}
 const c=await context(env,link,store,items,booking);
 // Atomic D1 batch: the claim is created only when the complete interval is free and the link remains enabled.
 // Inserts depend on the unique attempt client ID, so concurrent retries cannot duplicate bookings.
 const cid=crypto.randomUUID(),now=Date.now();
 for(const staff of c.eligible){
  let t=c.start;
  const claim=db.prepare("INSERT INTO liveon_booking_requests(id,establishment_id,payload_hash,client_id,staff_id,start_at,end_at,created_at) SELECT ?,?,?,?,?,?,?,? WHERE EXISTS(SELECT 1 FROM pluguz_liveon l JOIN establishments e ON e.id=l.crm_id JOIN subscriptions s ON s.establishment_id=e.id WHERE l.slug=? AND l.crm_id=? AND l.connected=1 AND l.liveon_active=1 AND e.status='active' AND (s.paid_until>? OR s.trial_until>?)) AND EXISTS(SELECT 1 FROM staff WHERE id=? AND establishment_id=? AND active=1) AND NOT EXISTS(SELECT 1 FROM bookings WHERE establishment_id=? AND staff_id=? AND status IN ('pending','confirmed') AND start_at<? AND end_at>?) ON CONFLICT(id) DO NOTHING").bind(id,c.crm.id,hash,cid,staff.id,c.start,c.end,now,link.slug,c.crm.id,now,now,staff.id,c.crm.id,c.crm.id,staff.id,c.end,c.start);
  const client=db.prepare("INSERT INTO clients(id,establishment_id,name,phone) SELECT ?,?,?,? WHERE EXISTS(SELECT 1 FROM liveon_booking_requests WHERE id=? AND client_id=?)").bind(cid,c.crm.id,booking.name.trim(),booking.phone.trim(),id,cid);
  const inserts=c.pieces.map((svc,i)=>{const a=t;t+=svc.duration_minutes*60000;return db.prepare("INSERT INTO bookings(id,establishment_id,staff_id,service_id,client_id,start_at,end_at,status) SELECT ?,?,?,?,?,?,?,'pending' WHERE EXISTS(SELECT 1 FROM liveon_booking_requests WHERE id=? AND client_id=?)").bind(id+":"+i,c.crm.id,staff.id,svc.id,cid,a,t,id,cid)});
  const result=await db.batch([claim,client,...inserts]);
  if(result[0].meta.changes)return {id,status:"received"};
  const existing=await db.prepare("SELECT payload_hash FROM liveon_booking_requests WHERE id=? AND establishment_id=?").bind(id,c.crm.id).first();
  if(existing){if(existing.payload_hash!==hash)throw Error("Pedido já utilizado.");return {id,status:"received"}}
 }
 throw Error("Horário indisponível. Escolhe outro horário.");
}
