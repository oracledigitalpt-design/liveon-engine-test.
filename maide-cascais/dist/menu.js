export const groups = [
  { id: 'brunch', name: 'Brunch', sections: [
    ['À mesa', [
      ['Menu Brunch', 1500, 'Menu por pessoa.', '', 'TheFork'],
    ]],
    ['Panquecas', [
      ['Panqueca Salty', 900, 'Abacate, bacon, ovo estrelado e maple syrup.'],
      ['Panqueca Avena', 850, 'Panqueca de aveia com banana e mel.'],
      ['Panqueca Avelana Bosque', 850, 'Creme de avelã, Nutella, granola da casa e frutos do bosque.'],
      ['Panqueca Al Latte', 850, 'Doce de leite, creme al latte, granola da casa, coco e canela.'],
      ['Panqueca Sweet & Salty', 850, 'Banana, creme al latte, doce de leite, granola, coco e flor de sal.'],
      ['Mini Panquecas', 750, 'Topping à escolha: Nutella, al latte, maple syrup ou mel.'],
    ], 'Uber Eats'],
    ['Ovos', [
      ['Ovos Mâide', 900],
      ['Ovos Moa', 1150, 'Ovos mexidos em pão de tosta com cebolinho, abacate e salmão.'],
      ['Ovos Florentine', 900, 'Pão de fermentação lenta ou croissant folhado, cogumelos, espinafres, ovo escalfado e molho holandês.'],
      ['Ovos Benedict', 850, 'Pão de fermentação lenta ou croissant folhado, fiambre de peru, ovo escalfado, cebolinho e molho holandês.'],
      ['Ovos Benedict Bacon', 900, 'Pão de fermentação lenta ou croissant folhado, bacon, ovo escalfado, cebolinho e molho holandês.'],
      ['Ovos Benedict Salmão', 1000, 'Pão de fermentação lenta ou croissant folhado, salmão fumado, ovo escalfado, cebolinho e molho holandês.'],
      ['Shakshuka', 1000, 'Caldo de tomate, pimentão, cebola e ovo, acompanhado de pão.'],
    ], 'Uber Eats'],
    ['Tostas e bagels', [
      ['Avo on Toast', 900, 'Abacate, ovo escalfado, feta, tomate cherry e microvegetais.'],
      ['Bagel de salmão', 950, 'Queijo creme, salmão fumado e cebolinho.'],
      ['Bagel Benedict', 1150, 'Salmão fumado, ovo escalfado, cebolinho e molho holandês.'],
      ['Bagel de ovo e bacon', 900, 'Bacon, ovo, rúcula, paprica e maionese japonesa.'],
      ['Breakfast Burger', 1000, 'Ovo, bacon, abacate, espinafres e maple syrup em brioche.'],
    ], 'Uber Eats'],
  ]},
  { id: 'all-day', name: 'Almoço e jantar', sections: [
    ['Couvert', [
      ['Edamame', 175, 'Feijões de soja com flor de sal. Dose individual.'],
      ['Guacamole', 400, 'Nachos de milho e molho picante.'],
    ]],
    ['Entradas', [
      ['Sopa do dia', 350],
      ['Sopa de peixe e camarão', 590],
      ['Gyozas', 590, 'Gyozas de vegetais com molho tonkatsu.', 'gyozas'],
      ['Frango teriaki', 800, 'Asa de frango, molho teriaki, amendoim, soja e pimenta.'],
      ['Tártaro de salmão', 850, 'Alho-francês, kimuchi e molho ponzu em cesta primavera. Picante.'],
      ['Tempura de camarão', 1050, 'Com molho agridoce. Picante.', 'tempura'],
      ['Ceviche oriental', 1200, 'Salmão, atum e peixe branco marinados com cebola roxa, coentros, pimentos, laranja, soja e molho ceviche. Picante.'],
    ]],
    ['Baos', [
      ['Bao de porco', 700, 'Porco glaceado, couves chinesa e roxa, cenoura, coentros, sriracha e amendoim.'],
      ['Bao de camarão', 600, 'Camarão tempura, couves chinesa e roxa, cenoura, coentros, amendoim e maionese japonesa.'],
    ]],
    ['Bowls e saladas', [
      ['Bowl de frango', 1050, 'Couscous, folhas verdes, frango, abóbora assada, espinafres, cebolo roxo e ovo cozido.'],
      ['Bowl de falafel', 1100, 'Couscous, folhas verdes, falafel, tomate cherry, cebola roxa, abacate e hummus.'],
      ['Bowl de salmão', 1150, 'Arroz, tataki de salmão, edamame, abacate, cebolinho e teriaki.'],
      ['Salada de atum tataki', 1200, 'Atum, parmesão, abóbora, crocante, abacate e tomate cherry em folhas verdes com ponzu.'],
    ]],
    ['Tacos e dips', [
      ['Hummus de beterraba', 490, 'Com palitos de cenoura e pepino.'],
      ['Taco de salmão', 650, 'Salmão, cebolinho, soja, ponzu e kimuchi em taco de milho.'],
      ['Taco de camarão e guacamole', 650, 'Camarão, guacamole, cebolinho, alho-francês, coentros, tobiko, soja e kimuchi.'],
      ['Taco de ceviche', 650, 'Salmão, atum, peixe branco, cebola roxa, pimentos, coentros, guacamole e sriracha.'],
    ], 'TheFork'],
    ['Ramen', [
      ['Ramen vegetariano', 1250, 'Caldo de shiitake com tofu, noodles de trigo, pak choi, brócolos, rebentos de soja, cebolo, nori e ovo cozido.'],
      ['Ramen de porco', 1250, 'Barriga de porco, noodles de trigo, pak choi, rebentos de soja, cebolo, nori e ovo cozido.', 'ramen'],
      ['Ramen de vaca', 1300, 'Carne de vaca, noodles de trigo, pak choi, rebentos de soja, cebolo, alga nori e ovo cozido.'],
    ], 'TheFork'],
    ['Risottos', [
      ['Risotto vegetariano', 1200, 'Cogumelos, espargos, cebolo e parmesão.'],
      ['Risotto de abóbora e camarão', 1250, 'Abóbora, camarão, gengibre e parmesão.'],
    ], 'TheFork'],
    ['Hambúrgueres', [
      ['Florentine', 1200, 'Ovo escalfado, espinafres, cogumelos e molho holandês em pão brioche.'],
      ['Rio', 1250, 'Cheddar, bacon, tomate e alface em pão brioche.'],
      ['Beyond Meat', 1350, 'Cebola caramelizada, queijo São Jorge, alface e tomate em pão brioche.'],
      ['Hambúrguer Mâide', 1390, 'Carne barrosã DOP, bacon, cebola caramelizada, queijo São Jorge, alface e tomate em pão brioche.'],
    ], 'TheFork'],
    ['Do wok', [
      ['Nasi goreng de frango', 1100, 'Arroz no wok com legumes, ovo estrelado, rebentos e soja.'],
      ['Yakisoba de camarão', 1200, 'Noodles de trigo no wok com vegetais e molho de soja.'],
      ['Pad thai de camarão', 1290, 'Noodles de arroz, camarão, ovo, amendoins e rebentos de soja.'],
    ], 'TheFork'],
  ]},
  { id: 'desserts', name: 'Sobremesas', sections: [
    ['Sobremesas', [
      ['Mousse de chocolate', 500, 'Com granola crocante.'],
      ['Mousse al latte', 500, 'Com coulis de frutos silvestres e granola crocante.'],
      ['Brownie de chocolate', 550, 'Com crumble de avelã e gelado de baunilha.'],
      ['Tarte de lima', 600],
      ['Gelado de sésamo', 350],
    ], 'TheFork'],
  ]},
  { id: 'drinks', name: 'Bebidas', sections: [
    ['Café de especialidade', [
      ['Espresso', 150, '', 'espresso'], ['Descafeinado', 150], ['Espresso duplo', 220],
      ['Americano', 300], ['Cappuccino', 300, '', 'cappuccino'], ['Latte', 300], ['Flat white', 300],
      ['Macchiato', 200], ['Chocolate quente', 400], ['Mocha', 350], ['Matcha latte', 400],
      ['Affogato', 400, '', 'affogato'],
    ]],
    ['Iced coffee', [
      ['Iced latte', 350, '', 'iced-latte'], ['Iced latte vanilla', 350], ['Iced latte caramel', 350], ['Iced mocha', 350],
    ]],
    ['Chá e sumos naturais', [
      ['O nosso iced tea', 300], ['Chá 0,5 L', 400, 'Companhia Portuguesa do Chá.'],
      ['Chai latte', 400], ['Limonada', 350], ['Sumo de laranja', 350], ['Sumo do dia', 350],
    ]],
    ['Smoothies', [
      ['Energia', 500, 'Cacau, banana, manteiga de amendoim e leite.'],
      ['Detox', 500, 'Abacate, abacaxi, espinafres, maçã verde e gengibre.'],
      ['Mango', 500, 'Manga, iogurte grego, banana e leite.'],
      ['Berry', 590, 'Morango, frutos vermelhos, chia e leite de amêndoa.'],
    ]],
    ['Águas e refrigerantes', [
      ['Água purificada 0,7 L', 250], ['Água Vitalis 37,5 cl', 160], ['Pedras', 220],
      ['Refrigerantes', 250], ['Kombucha', 400],
    ]],
    ['Sangrias', [
      ['Sangria de espumante 1 L', 1500], ['Sangria de espumante 2 L', 2500],
      ['Sangria Mâide 1 L', 1600], ['Sangria Mâide 2 L', 2700],
    ]],
    ['Cocktails', [
      ['Mimosa', 450], ['Bloody Mary', 850], ['Mojito', 800], ['Caipirinha', 800],
      ['Caipiroska', 800], ['Espresso Martini', 900], ['Morangoska', 850], ['Mojito de espumante', 1000],
    ], 'TheFork'],
  ]},
];

export const products = Object.fromEntries(groups.flatMap(group => group.sections.flatMap(
  ([section, rows, sectionSource]) => rows.map(([name, price, description, photo, source]) => {
    const id = name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-');
    return [id, { id, name, price, description, photo, source: source ?? sectionSource, section, group: group.id }];
  }),
)));
