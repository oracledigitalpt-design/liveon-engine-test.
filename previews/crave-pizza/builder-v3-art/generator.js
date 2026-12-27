function makeKit(){
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),mix=(a,b,t)=>a+(b-a)*t,S=t=>t*t*(3-2*t),bell=x=>Math.exp(-x*x);
function hash(x,y,s){let h=Math.imul(x+131,374761393)^Math.imul(y+719,668265263)^Math.imul(s+19,1274126177);h=Math.imul(h^(h>>>13),1274126177);return ((h^(h>>>16))>>>0)/4294967295}
function noise(x,y,s){const a=Math.floor(x),b=Math.floor(y),u=S(x-a),v=S(y-b);return mix(mix(hash(a,b,s),hash(a+1,b,s),u),mix(hash(a,b+1,s),hash(a+1,b+1,s),u),v)}
function tex(x,y,s){return .48*noise(x*5,y*5,s)+.27*noise(x*19,y*19,s+1)+.16*noise(x*65,y*65,s+2)+.09*noise(x*170,y*170,s+3)}
const shade=(c,k)=>c.map(v=>clamp(v+k,0,255)),color=(a,b,t)=>a.map((v,i)=>mix(v,b[i],clamp(t))),ell=(x,y,rx,ry)=>Math.hypot(x/rx,y/ry)-1,edge=(d,px)=>clamp(.5-d*px);
function raster(n,fn){const data=new Uint8Array(n*n*4);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const q=fn((x+.5)/n*2-1,(y+.5)/n*2-1,n);const i=(y*n+x)*4;for(let j=0;j<4;j++)data[i+j]=Math.round(clamp(q[j],0,255))}return {n,data}}
const assets={};
for(const [id,rim,base,seed] of [['classic',.15,[229,216,190],11],['thin',.09,[223,203,169],21],['thick',.23,[236,221,199],31]]){
assets['base-'+id]=raster(448,(x,y,n)=>{const a=Math.atan2(y,x),r=Math.hypot(x,y),outline=.905+.012*Math.sin(5*a+.7)+.007*Math.sin(13*a)+.008*Math.sin(3*a+1),d=r-outline,inner=outline-rim+.017*Math.sin(9*a+.4),w=r-inner,t=clamp(w/rim),ridge=bell((w-rim*.47)/(rim*.37)),grain=tex(x,y,seed),fold=noise(x*12,y*12,seed+21),fine=noise(x*115,y*115,seed+19);
let c=shade(base,(grain-.5)*36+(fold-.5)*21+(fine-.5)*13);
const light=(-x-y)*.5,depth=bell(w/.022),outer=clamp((r-(outline-.023))/.023);
c=shade(c,ridge*(20+light*25)-depth*(17+Math.max(0,light)*12)-outer*(29-light*13));
const wrinkles=Math.sin(r*115+a*8+noise(x*10,y*10,seed+2)*7);
c=shade(c,wrinkles*4*bell((w-rim*.15)/(.03+rim*.09)));
const flour=noise(x*49,y*49,seed+7);c=color(c,[254,247,233],clamp((flour-.55)*1.6)*.60);
const blister=noise(x*36,y*36,seed+13);if(r>inner-.01&&blister>.73)c=color(c,[187,144,101],clamp((blister-.73)*2.1)*.52);
const pore=noise(x*97,y*97,seed+10);if(pore<.18)c=shade(c,-18*(.18-pore)/.18);
return [...c,255*edge(d,n*.5)]});}
for(const [id,base,hi,seed] of [['tomato',[143,25,11],[247,94,34],40],['white',[218,200,156],[255,245,219],50],['bbq',[96,35,22],[167,83,42],60]]){
assets['sauce-'+id]=raster(352,(x,y,n)=>{const r=Math.hypot(x,y),a=Math.atan2(y,x),outline=.91+.013*Math.sin(9*a)+.009*Math.sin(17*a+2),k=tex(x,y,seed),sp=Math.sin(r*34-a*1.9+(noise(x*5,y*5,seed)-.5)*1.3);let c=color(base,hi,clamp(.24+(k-.5)*1.1+sp*.29));c=shade(c,Math.max(0,sp-.73)*74*clamp(.7-x*.3-y*.25)+(noise(x*75,y*75,seed+9)-.5)*13);if(noise(x*46,y*46,seed+11)<.18)c=shade(c,-23);if(id==='tomato'&&noise(x*42,y*42,seed+12)>.73)c=color(c,[255,149,67],.27);if(id==='tomato'&&hash(Math.floor(x*150),Math.floor(y*150),seed)>.985)c=color(c,[237,181,104],.65);return [...c,255*edge(r-outline,n*.5)]});}
for(const [id,base,seed] of [['mozzarella',[247,239,216],71],['cheddar',[239,156,40],72],['gouda',[244,211,131],73]]){
assets['cheese-'+id]=raster(144,(x,y,n)=>{let best=1,c=[0,0,0];for(let j=0;j<5;j++){const a=[-.48,.45,1.0,-.8,.12][j],cx=[-.27,.24,.14,-.38,.26][j],cy=[-.30,-.20,.31,.25,.02][j],u=(x-cx)*Math.cos(a)+(y-cy)*Math.sin(a),v=-(x-cx)*Math.sin(a)+(y-cy)*Math.cos(a),q=ell(u,v,.46,.085+.014*j)+.045*Math.sin(u*19+j);if(q<best){best=q;c=shade(base,(tex(x*2,y*2,seed+j)-.5)*22+16-39*clamp((v+.075)/.15)+12*bell((v+.04)/.025));}}return [...c,255*edge(best,n*.11)]});}
const toppings=['pepperoni','basil','tomato','onion','mushroom','olive','pepper','chicken','ham','corn'];
for(let index=0;index<toppings.length;index++){const id=toppings[index],seed=91+index*11;assets['topping-'+id]=raster(160,(x,y,n)=>{const r=Math.hypot(x,y),a=Math.atan2(y,x),k=tex(x,y,seed),fine=noise(x*48,y*48,seed+2);let d=1,c=[0,0,0];
if(id==='pepperoni'){d=r-(.78+.018*Math.sin(a*7)+.013*Math.sin(a*13));c=shade([163,38,27],(k-.5)*64+11-30*clamp((r-.62)/.18)+9*(-x-y));const speck=noise(x*27,y*27,seed+7);if(speck>.62)c=color(c,[244,213,167],clamp((speck-.62)*3.9));if(r>.72)c=color(c,[114,27,17],.35);if(fine<.22)c=shade(c,-36);if(r>.72)c=shade(c,-12);}
else if(id==='basil'){d=ell(x,y,.49,.87)+.06*Math.sin(y*18)+.035*Math.sin(a*7);c=shade([42,112,42],(k-.5)*61+21*(1-x-y)+8*Math.cos(x*13));const vein=Math.exp(-Math.abs(x-.035*Math.sin(y*4))*39),branches=Math.exp(-Math.abs(Math.sin((y+Math.abs(x)*.92)*16))*10)*clamp(1-Math.abs(x)*1.7);c=color(c,[166,192,83],clamp(vein*.63+branches*.25));}
else if(id==='tomato'){d=r-.8;c=shade([205,50,24],(k-.5)*50+11*(-x-y));c=color(c,[245,127,72],bell((r-.69)/.055)*.84);c=shade(c,-17*clamp((r-.76)/.04));const seg=Math.abs(Math.sin(a*5+.3));if(r>.18&&r<.64&&seg>.34)c=color(c,[238,145,91],.32+fine*.27);if(r>.22&&r<.65&&seg>.55&&noise(x*27,y*27,seed+9)>.71)c=color(c,[250,214,155],.85);}
else if(id==='onion'){const rr=Math.hypot(x*.94,y*1.06),outer=.78+.018*Math.sin(a*7),inner=.52+.018*Math.cos(a*4);d=Math.max(rr-outer,inner-rr);c=color([130,52,115],[248,223,236],clamp(.29+.55*Math.pow(Math.sin((rr-inner)*67),2)+(k-.5)*.28));c=shade(c,12*(-x-y)-20*bell((rr-inner)/.035));}
else if(id==='mushroom'){const cap=ell(x,y+.21,.76,.53),stem=ell(x,y-.34,.27,.54);d=Math.min(cap,stem);c=cap<stem?shade([179,156,130],(k-.5)*44+18*(-x-y)):shade([237,222,193],(k-.5)*36+12*(-x-y));if(cap<stem&&y>.02)c=color(c,[108,74,56],.20+.35*Math.pow(Math.sin(Math.atan2(y+.21,x)*37),2));}
else if(id==='olive'){const rr=Math.hypot(x*.96,y*1.04);d=Math.max(rr-.72,.29-rr);c=shade([39,43,34],(k-.5)*39+35*Math.max(0,-x-y)-16*bell((rr-.3)/.08));c=color(c,[113,114,86],bell((rr-.60)/.045)*Math.max(0,-x-y)*.7);}
else if(id==='pepper'){const rr=Math.hypot(x*.86,y*1.1);d=Math.max(rr-.77,.51-rr,Math.cos(a-.7)-.72);c=shade([238,154,28],(k-.5)*46+30*Math.max(0,-x-y)-27*clamp((rr-.68)/.1));c=color(c,[255,217,93],bell((rr-.64)/.045)*.55);}
else if(id==='chicken'){d=ell(x,y,.75,.49)+.13*Math.sin(a*5)+.07*Math.sin(a*11);c=shade([196,145,88],(k-.5)*66+18+12*(-x-y)+10*Math.sin(x*49+y*8));if(Math.sin((x+y*.6)*21)>.84)c=shade(c,-55);c=color(c,[238,204,146],clamp((fine-.48)*.8));}
else if(id==='ham'){d=ell(x,y,.76,.63)+.09*Math.sin(a*7);c=shade([216,133,132],(k-.5)*46+16*Math.sin(x*14+y*10+noise(x*4,y*4,seed)*4)+10*(-x-y));if(fine>.7)c=color(c,[245,195,174],.49);}
else if(id==='corn'){d=ell(x,y,.55,.72)+.06*Math.sin(a*5);c=shade([244,180,38],(k-.5)*36+35*Math.max(0,-x-y)-17*clamp(r-.4));c=color(c,[255,223,105],Math.exp(-((x+.2)*(x+.2)+(y+.2)*(y+.2))/.08)*.75);}
return [...c,255*edge(d,n*.35)]});}
return assets}

function png({n,data}){
 const histogram=new Map();const key=(r,g,b,a)=>((r>>3)<<15)|((g>>3)<<10)|((b>>3)<<5)|(a>>3);
 for(let i=0;i<data.length;i+=4){if(data[i+3]<8)continue;const k=key(data[i],data[i+1],data[i+2],data[i+3]);let p=histogram.get(k);if(!p){p=[0,0,0,0,0,k];histogram.set(k,p)}for(let j=0;j<4;j++)p[j]+=data[i+j];p[4]++}
 const points=[...histogram.values()].map(p=>[p[0]/p[4],p[1]/p[4],p[2]/p[4],p[3]/p[4],p[4],p[5]]);
 function box(a){let lo=[255,255,255,255],hi=[0,0,0,0],weight=0;for(let p of a){for(let j=0;j<4;j++){lo[j]=Math.min(lo[j],p[j]);hi[j]=Math.max(hi[j],p[j])}weight+=p[4]}let axis=0;for(let j=1;j<4;j++)if((hi[j]-lo[j])*(j===3?1.5:1)>(hi[axis]-lo[axis])*(axis===3?1.5:1))axis=j;return {a,axis,weight,score:(hi[axis]-lo[axis])*(axis===3?1.5:1)*Math.sqrt(weight)}}
 let boxes=[box(points)];while(boxes.length<255){let ix=-1,score=-1;for(let i=0;i<boxes.length;i++)if(boxes[i].a.length>1&&boxes[i].score>score){ix=i;score=boxes[i].score}if(ix<0)break;const x=boxes[ix];x.a.sort((a,b)=>a[x.axis]-b[x.axis]);let acc=0,j=0;while(j<x.a.length-1&&acc<x.weight/2){acc+=x.a[j++][4]}j=Math.max(1,j);boxes.splice(ix,1,box(x.a.slice(0,j)),box(x.a.slice(j)))}
 const palette=[[0,0,0,0]],lookup=new Map();for(let x of boxes){let c=[0,0,0,0];for(let p of x.a){for(let j=0;j<4;j++)c[j]+=p[j]*p[4];lookup.set(p[5],palette.length)}palette.push(c.map(v=>Math.round(v/x.weight)))}
 const raw=new Uint8Array(n*(n+1));for(let y=0;y<n;y++)for(let x=0;x<n;x++){const i=(y*n+x)*4;raw[y*(n+1)+x+1]=data[i+3]<8?0:lookup.get(key(data[i],data[i+1],data[i+2],data[i+3]))}
 let a=1,b=0;for(const x of raw){a=(a+x)%65521;b=(b+a)%65521}const z=[0x78,0x01];for(let i=0;i<raw.length;i+=65535){const len=Math.min(65535,raw.length-i);z.push(i+len===raw.length?1:0,len&255,len>>8,(~len)&255,((~len)>>8)&255);for(let j=i;j<i+len;j++)z.push(raw[j])}z.push(b>>8,b&255,a>>8,a&255);
 const u32=v=>[(v>>>24)&255,(v>>>16)&255,(v>>>8)&255,v&255],out=[137,80,78,71,13,10,26,10];function chunk(name,p){const bytes=[...name].map(x=>x.charCodeAt(0));let crc=0xffffffff;for(const x of bytes.concat(p)){crc^=x;for(let k=0;k<8;k++)crc=(crc>>>1)^((crc&1)?0xedb88320:0)}out.push(...u32(p.length),...bytes);for(const x of p)out.push(x);out.push(...u32((crc^0xffffffff)>>>0))}chunk("IHDR",[...u32(n),...u32(n),8,3,0,0,0]);chunk("PLTE",palette.flatMap(p=>p.slice(0,3)));chunk("tRNS",palette.map(p=>p[3]));chunk("IDAT",z);chunk("IEND",[]);return Uint8Array.from(out)}
function b64(a){const s="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";let out="";for(let i=0;i<a.length;i+=3){const v=(a[i]<<16)|((a[i+1]||0)<<8)|(a[i+2]||0);out+=s[(v>>18)&63]+s[(v>>12)&63]+(i+1<a.length?s[(v>>6)&63]:"=")+(i+2<a.length?s[v&63]:"=")}return out}