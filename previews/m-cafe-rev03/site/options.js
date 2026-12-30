const options = (label, values, multiple = false, limits) => ({ label, values, multiple, limits });
const fixed = (label, names) => options(label, names.map(name => [name, 0]));
const add = (label, cents) => options(label, [[label, cents]], true);
const gluten = () => add('Pão sem glúten', 250);
const egg = () => add('Ovo escalfado', 200);
const milk = () => fixed('Leite vegetal', ['Aveia', 'Amêndoa', 'Coco']);
const protein = () => add('Proteína vegan', 200);
const variants = {
  'avo-lover': [gluten(), egg()], 'eggs-tra': [gluten()], 'waffle-salty': [egg()],
  tacos: [fixed('Recheio', ['Ovos mexidos', 'Mexidinho de tofu'])],
  'start-your-way': [options('Base', [['Torrada de fermentação lenta', 0], ['2 panquecas vegan', 0], ['Pão sem glúten', 250], ['Bagel de fermentação lenta', 250], ['Tapioca', 250]]), options('Dois toppings incluídos', ['Ovos mexidos','Ovo escalfado','Abacate','Mexidinho de tofu','Queijo coalho','Queijo creme vegan','Húmus de tremoço','Tomate cherry','Bacon de cenoura','Espinafres','Iogurte vegetal','Iogurte grego','Granola','Creme de chocolate','Compota de mirtilos e amoras','Manteiga de amendoim','Fruta fresca','Agave','Mel'].map(name => [name,0]), true, [2,2])],
  'kick-start': [fixed('Escolhe', ['Ovos mexidos', 'Ovo escalfado', 'Mexidinho de tofu']), gluten()],
  'yo-morning': [add('Iogurte vegetal', 250)], 'almond-oats': [add('Iogurte vegetal', 250)],
  'nuts-smoothie': [fixed('Sabor', ['Frutos vermelhos', 'Frutos tropicais'])],
  'kids-pancakes': [fixed('Molho', ['Chocolate', 'Agave'])], 'kids-waffle': [fixed('Molho', ['Chocolate', 'Agave'])],
  'kids-old-school': [options('Recheio', [['Queiju', 0], ['Ovos mexidos', 0], ['Mexidinho de tofu', 200]])],
  expresso: [options('Tamanho', [['Simples', 0], ['Duplo', 130]])],
  'dirty-latte': [fixed('Versão', ['Dirty Chai', 'Dirty Golden', 'Dirty Matcha'])],
  sunrise: [protein()], 'good-mood': [protein()], 'monkey-business': [protein()],
  'agua-voa': [options('Capacidade', [['375 ml', 0], ['775 ml', 90]])],
  'agua-pedras': [options('Capacidade', [['250 ml', 0], ['750 ml', 120]])],
  'why-not': [fixed('Sabor', ['Cola', 'Limão', 'Romã', 'Pêssego', 'Framboesa e tomilho'])],
  kombucha: [options('Sabor', [['Original', 0], ['Gengibre', 0], ['Hortelã', 0], ['Morango', 0], ['Especial da estação', 40]])],
  musa: [fixed('Estilo', ['Blondie', 'Psycho Pilsner', 'Red Zeppelin'])],
  vinho: [fixed('Tipo', ['Tinto', 'Branco', 'Rosé']), options('Serviço', [['Copo', 0], ['Garrafa', 1100]])],
  extra: [options('Acompanhamento', [['Pão de fermentação lenta', 0], ['Pão sem glúten', 50], ['Queiju', 100], ['Ovos mexidos', 100], ['Ovo escalfado', 50], ['Mexidinho de tofu', 100], ['Abacate', 50], ['Queijo coalho', 100], ['Tempeh', 150], ['Pasta de tremoço', 100], ['Legumes assados', 100], ['Salada', 100], ['Gomos de batata-doce', 50], ['Manteiga de amendoim', 50], ['Iogurte vegetal', 50], ['Iogurte grego', 0], ['Fruta fresca', 50], ['Granola', 100], ['Tahini', 50], ['Molho extra', 50]])],
};
for (const id of ['pingado','macchiato','meia-leite','flat-white','latte','iced-latte','cappuccino','mochaccino','dirty-latte','babyccino','matcha-latte','golden-latte','chai-latte','butterfly-latte','banana-cacao','hot-chocolate']) {
  variants[id] = [...(variants[id] ?? []), milk(), add('Leite extra', 75)];
  if (['latte','dirty-latte','matcha-latte','golden-latte','chai-latte','butterfly-latte'].includes(id)) variants[id].push(add('Com gelo', 100));
}
export default variants;
