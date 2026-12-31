/* LIVEON portable sensory core v1 */
(function(g){const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));const profiles={heavy:{weight:.78,tilt:.055},liquid:{weight:.88,tilt:.035},flat:{weight:.82,tilt:.07},light:{weight:1,tilt:.085}};function motion(dx,dy,width,profile='light'){const p=profiles[profile]||profiles.light;return [clamp(dx*p.weight,-width*.55,width*.55),clamp(dy*.22,-32,32),clamp(-dy*.055,-6,6),clamp(dx*p.tilt,-14,14)]}function neighbor(items,index,delta){return items.length?items[((index+delta)%items.length+items.length)%items.length]:null}function light(x){return clamp(50+x*.22,12,88)}g.LiveonSensory=Object.freeze({motion,neighbor,light,profiles,version:'1.0.0'})})(window);

/* LIVEON X: pesquisa e filtragem, adaptadas à ementa da unidade. */
function norm(s){return s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()}
function filterList(products, category, query) {
  const q = norm(query.trim());
  return products.filter(p => (category === 'Todos' || p.category === category)
    && (!q || norm(p.name + ' ' + p.desc + ' ' + p.category).includes(q)));
}
window.LiveonCatalogue = { filterList };
