// Adapted from MUSE Beauty Bag (studios/bag.js). Persist identifiers only;
// the isolated catalogue remains authoritative for all prices and descriptions.
export function createBeautyBag(worlds) {
  const key = 'baebe-beauty-in-motion-v2';
  const worldById = new Map(worlds.map(world => [world.id, world]));
  const valid = item => {
    const world = worldById.get(item?.worldId);
    return world?.services.some(service => service.id === item.serviceId) &&
      (item.styleId === null || world.styles.some(style => style[1] === item.styleId));
  };
  let saved = [];
  try {
    const data = JSON.parse(localStorage.getItem(key));
    if (Array.isArray(data)) saved = data.filter(valid);
  } catch {}
  const save = () => { try { localStorage.setItem(key, JSON.stringify(saved)); } catch {} };
  return {
    items: () => saved.map(item => {
      const world = worldById.get(item.worldId);
      return { ...item, world, service: world.services.find(service => service.id === item.serviceId) };
    }),
    add(item) {
      if (!valid(item)) return false;
      const index = saved.findIndex(row => row.serviceId === item.serviceId);
      if (index >= 0) saved[index] = item;
      else saved.push(item);
      save();
      return index < 0;
    },
    remove(serviceId) {
      saved = saved.filter(item => item.serviceId !== serviceId);
      save();
    }
  };
}
