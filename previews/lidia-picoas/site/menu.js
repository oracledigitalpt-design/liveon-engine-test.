export const venue = {
  reservation:'https://reservation.umai.io/pt/widget/lidia-restaurante',
  menu:'https://umai-production-files.letsumai.com/uploads/venue/menu/2831/menu_lidia.pdf',
  instagram:'https://www.instagram.com/lidiarestaurantebar/',
  map:'https://www.google.com/maps/search/?api=1&query=L%C3%ADdia+Restaurante+%26+Bar%2C+Rua+Martens+Ferr%C3%A3o+32%2C+Lisboa',
  phone:'+351213304946'
};

const catalogue = [
  ['Couvert', [
    ['olives','Azeitonas marinadas',250,'Azeitonas servidas em marinada.'],
    ['bread','Cesto de pão',250,'Pão para acompanhar a mesa.'],
    ['pate','Paté caseiro',250,'Paté preparado na casa.'],
    ['cheese','Queijo seco',450,'Queijo português curado.']
  ]],
  ['Entradas', [
    ['pear','Salada de pera caramelizada',1390,'Roquefort, nozes e mostarda à antiga.',[['pear-vegan','Com feta vegano',100]]],
    ['cod-cakes','Bolinhos de bacalhau',1390,'Cinco bolinhos com aioli de alho negro, azeite de trufa, molho tártaro e iogurte com pimenta.'],
    ['tartlets','Mini tartes de atum',1390,'Três mini tartes com creme de wasabi e atum em teriyaki caseiro.'],
    ['tuna-tartare','Tártaro de atum',1450,'Manga, puré de maracujá, espuma de wasabi, gema curada e molho oriental.'],
    ['sauteed-prawns','Camarões salteados',1490,'Dez camarões salteados com molho sweet chili.'],
    ['foie','Foie gras',2390,'50 g, pão tostado, compota de figo e um copo de Sauternes.'],
    ['board','Tábua de queijos e enchidos',2590,'Seleção de queijos e enchidos para partilhar.']
  ]],
  ['Poke bowls', [
    ['poke-tuna','Poke bowl de atum',1690,'Atum cru.'],
    ['poke-salmon','Poke bowl de salmão',1690,'Salmão cru.'],
    ['poke-duo','Poke bowl de atum e salmão',1790,'Atum e salmão crus.'],
    ['poke-prawn','Poke bowl de camarão',1790,'Camarão.'],
    ['poke-vegan','Poke bowl vegano',1590,'Tiras de gyros de base vegetal.',[['vegan-feta','Adicionar feta vegano',100]]]
  ]],
  ['Massas e risotto', [
    ['linguine','Linguine de cogumelos',1590,'Creme de cogumelos frescos, shiitake e azeite de trufa.'],
    ['spaghetti','Spaghetti com camarão',1790,'Vinho branco e amêijoas.'],
    ['risotto','Risotto de camarão',1790,'Camarão e parmesão.']
  ]],
  ['Vegano', [
    ['beyond','Hambúrguer Beyond vegetal',1690,'Queijo vegano, salada, maionese vegana e batata frita.']
  ]],
  ['Peixe', [
    ['tuna','Bife de atum com soja e mel',2290,'Atum selado em crosta de sésamo, arroz negro e vinagrete de manga.'],
    ['salmon','Salmão fresco',2390,'Alho-francês caramelizado, molho de champanhe e alcaparras, fettuccine al limone e tomate confitado.'],
    ['octopus','Polvo inteiro grelhado',2590,'Batata, azeite de ervas e molho romesco.'],
    ['tiger-prawns','Camarões-tigre gigantes',3900,'Grelhados, com arroz cremoso de frutos do mar.'],
    ['sea-bass','Robalo inteiro',4990,'Para duas pessoas. Folha de bananeira e especiarias, arroz, moqueca de camarão e farofa de banana.']
  ]],
  ['Carne', [
    ['burger','Hambúrguer Lídia Black Angus',1790,'Bacon, queijo, salada, maionese e batata frita.'],
    ['chicken','Frango ao modo rústico',1790,'Molho de mostarda e batata assada.'],
    ['pork','Bochecha de porco',1790,'Molho de vinho do Porto e puré de batata-doce.'],
    ['duck','Arroz de pato cremoso',2390,'Coxa de pato, presunto crocante e redução de laranja.'],
    ['tartare','Tártaro de novilho',2590,'Carne crua, condimentos, osso de tutano e batatas fritas.'],
    ['lamb','Pernil de cordeiro',2790,'Assado lentamente, molho agridoce de passas, mousseline de batata e chalotas glaceadas.'],
    ['steak','Bife Lídia',2990,'Chateaubriand, puré trufado, molho de queijo da ilha e molho de vinho da Madeira.'],
    ['tbone','T-bone maturado',4200,'500–600 g, batata frita e salada.']
  ]],
  ['Sobremesas', [
    ['lime-tart','Tarte de lima',null,'Sobremesa cítrica referida por clientes.'],
    ['tiramisu','Tiramisù de frutos silvestres',null,'Sobremesa identificada no perfil do restaurante na UMAI.'],
    ['panna','Panna cotta',null,'Sobremesa referida por clientes.'],
    ['arroz-doce','Arroz doce',null,'Sobremesa referida por clientes.']
  ]],
  ['Cocktails', [
    ['sangria','Sangria de frutos vermelhos',null,'Bebida referida por clientes.'],
    ['caipirinha','Caipirinha',null,'Cocktail referido por clientes.']
  ]],
  ['Vinhos', [
    ['sauvignon','Sauvignon Blanc do Alentejo',null,'Referência mencionada por clientes. Confirma o produtor e a colheita com a casa.'],
    ['verde','Vinho verde',null,'Referência mencionada por clientes. Confirma a disponibilidade e a referência com a casa.']
  ]],
  ['Bebidas', [
    ['cerveja','Cerveja',null,'Consulta as marcas e formatos disponíveis.'],
    ['limonada','Limonada',null,'Bebida referida por clientes.'],
    ['cappuccino','Cappuccino',null,'Bebida referida por clientes.']
  ]]
];

export const categories = catalogue.map(([label]) => label);
export const items = catalogue.flatMap(([category, entries]) =>
  entries.map(([id,name,cents,description,variants=[]]) => ({
    id, name, cents, category, variants,
    description: category === 'Poke bowls'
      ? description + ' Arroz, edamame, guacamole, manga, cebola crocante, soja e sweet chili.'
      : description
  }))
);
