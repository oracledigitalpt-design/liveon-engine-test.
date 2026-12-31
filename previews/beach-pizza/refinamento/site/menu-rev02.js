const items = [
  [
    "Margherita gourmet",
    "Pizzas",
    "Parmesão, manjericão e tomate-cereja.",
    1600,
    "margherita-gourmet",
    "Pizzas"
  ],
  [
    "Apple crisp",
    "Pizzas",
    "Presunto de parma, creme de mascarpone e maçã desidratada.",
    1900,
    "apple-crisp",
    "Pizzas"
  ],
  [
    "Calabresa",
    "Pizzas",
    "",
    1600,
    "calabresa",
    "Pizzas"
  ],
  [
    "Camarão",
    "Pizzas",
    "Camarões e creme de queijo.",
    2300,
    "pizza-camarao",
    "Pizzas"
  ],
  [
    "Festival",
    "Pizzas",
    "Burrata, ragù de Parma e pesto.",
    2000,
    "pizza-festival",
    "Pizzas"
  ],
  [
    "Franck",
    "Pizzas",
    "Burrata, nozes, pesto e tomate-cereja.",
    1900,
    "franck",
    "Pizzas"
  ],
  [
    "Funghi ao vinho",
    "Pizzas",
    "Funghi hidratado ao vinho e parmesão.",
    1600,
    "funghi-ao-vinho",
    "Pizzas"
  ],
  [
    "Lumberjack",
    "Pizzas",
    "Funghi, shitaki, cogumelos paris, Grana Padano e azeite trufado.",
    1900,
    "lumberjack",
    "Pizzas"
  ],
  [
    "Marinara especial",
    "Pizzas",
    "Alho, presunto de Parma e burrata.",
    2200,
    "marinara-especial",
    "Pizzas"
  ],
  [
    "Maçarico",
    "Pizzas",
    "Calabresa, gorgonzola, azeite de alho e parmesão.",
    1700,
    "macarico",
    "Pizzas"
  ],
  [
    "Mozzarella",
    "Pizzas",
    "",
    1600,
    "mozzarella",
    "Pizzas"
  ],
  [
    "Mozzarella dois pestos",
    "Pizzas",
    "Pesto de manjericão e pesto de pistácio.",
    1500,
    "mozzarella-dois-pestos",
    "Pizzas"
  ],
  [
    "Pepperoni",
    "Pizzas",
    "",
    1600,
    "@pepperoni",
    "Pizzas"
  ],
  [
    "Quattro formaggi",
    "Pizzas",
    "Mozzarella, creme de queijo, gorgonzola e parmesão.",
    1800,
    "quattro-formaggi",
    "Pizzas"
  ],
  [
    "Smoked",
    "Pizzas",
    "Bacon, provolone e azeite fumado.",
    1700,
    "smoked",
    "Pizzas"
  ],
  [
    "Speck italiano",
    "Pizzas",
    "Speck italiano, pesto de pistácio.",
    1900,
    "speck-italiano",
    "Pizzas"
  ],
  [
    "Tre formaggi",
    "Pizzas",
    "Burrata, creme de parmesão e mascarpone.",
    1800,
    "tre-formaggi",
    "Pizzas"
  ],
  [
    "Veggie",
    "Pizzas",
    "Cenoura e curgete picados finos, creme de ricota e cogumelos.",
    2000,
    "veggie",
    "Pizzas"
  ],
  [
    "À la frontin",
    "Pizzas",
    "Creme de queijo, peras desidratadas, mel trufado e gorgonzola salpicado.",
    2200,
    "la-frontin",
    "Pizzas"
  ],
  [
    "Camembert",
    "Entradas",
    "Com peras, nozes, mel e pão.",
    1100,
    "camembert",
    "Entradas"
  ],
  [
    "Couvert",
    "Entradas",
    "Pão artesanal, dois patês e azeitonas.",
    800,
    "couvert",
    "Entradas"
  ],
  [
    "Focaccia margherita",
    "Entradas",
    "",
    800,
    "focaccia-margherita",
    "Entradas"
  ],
  [
    "Panzanella",
    "Entradas",
    "Legumes salteados com pão.",
    800,
    "panzanella",
    "Entradas"
  ],
  [
    "Pãozinho",
    "Entradas",
    "Massa de pizza, parmesão e manjericão.",
    600,
    "paozinho",
    "Entradas"
  ],
  [
    "Zucchini assada",
    "Entradas",
    "Pão, ragù de Parma ou ragù vegano.",
    1000,
    "zucchini",
    "Entradas"
  ],
  [
    "Bolognese",
    "Massas",
    "",
    1400,
    "bolognese",
    "Massas"
  ],
  [
    "Camarão",
    "Massas",
    "Camarão médio, alho, molho branco e tomates confitados.",
    1900,
    "massa-camarao",
    "Massas"
  ],
  [
    "Dois cogumelos em molho branco",
    "Massas",
    "",
    1500,
    "dois-funghi",
    "Massas"
  ],
  [
    "Festival",
    "Massas",
    "Creme burrata, pesto e ragù de Parma.",
    1500,
    "massa-festival",
    "Massas"
  ],
  [
    "Gnocchi à Puttanesca",
    "Massas",
    "",
    1500,
    "gnocchi",
    "Massas"
  ],
  [
    "Grana Padano e limão",
    "Massas",
    "",
    1500,
    "grana-limao",
    "Massas"
  ],
  [
    "Molho branco",
    "Massas",
    "",
    1300,
    "molho-branco",
    "Massas"
  ],
  [
    "Puttanesca",
    "Massas",
    "Molho sugo, azeitonas pretas, alho, alcaparras e manjericão.",
    1500,
    "putanesca",
    "Massas"
  ],
  [
    "Sombrero de lagosta",
    "Massas recheadas",
    "Molho sauvignon blanc.",
    1900,
    "lagosta",
    "Massas"
  ],
  [
    "Tortelloni de cogumelos",
    "Massas recheadas",
    "Molho Grana Padano e limão.",
    1700,
    "tortelloni",
    "Massas"
  ],
  [
    "Tricolore",
    "Massas",
    "Tiras de lombo, molho sugo e molho pesto finalizado com molho branco.",
    1700,
    "tricolore",
    "Massas"
  ],
  [
    "Caprese de burrata",
    "Saladas",
    "Burrata, tomate confitado, cebola julienne e mix de folhas e croutons.",
    1200,
    "salada-caprese",
    "Saladas"
  ],
  [
    "César Beach",
    "Saladas",
    "Camarões frios, folhas, tomates confitados, croutons, limão e ricota.",
    1400,
    "salada-cesar",
    "Saladas"
  ],
  [
    "Salada apple crisp",
    "Saladas",
    "Folhas variadas, maçã desidratada, creme de mascarpone, nozes e tomate-cereja.",
    1000,
    "salada-apple",
    "Saladas"
  ],
  [
    "Salada beach pizza",
    "Saladas",
    "Folhas variadas, presunto de Parma, tomate-cereja, parmesão e azeite fumado.",
    1200,
    "salada-beach",
    "Saladas"
  ],
  [
    "Salada de salmão fumado",
    "Saladas",
    "Folhas variadas, tomate, mozarela de búfala e salmão fumado.",
    1400,
    "salada-salmao",
    "Saladas"
  ],
  [
    "Focaccia de Parma",
    "Focaccias",
    "Presunto de parma, rúcula, pesto, creme de queijo e tomate-cereja.",
    1000,
    "focaccia-parma",
    "Focaccias"
  ],
  [
    "Focaccia de ragù vegetal",
    "Focaccias",
    "Ragú vegano, pesto de pistácio, folhas e mozarela de búfala.",
    1000,
    "focaccia-vegana",
    "Focaccias"
  ],
  [
    "Focaccia de speck",
    "Focaccias",
    "Speck italiano, creme de Grana Padano e tomate confitado.",
    1000,
    "focaccia-speck",
    "Focaccias"
  ],
  [
    "Focaccia Festival",
    "Focaccias",
    "Festival - ragù de Parma, burrata e pesto.",
    1000,
    "focaccia-festival",
    "Focaccias"
  ],
  [
    "Gelato de chocolate",
    "Sobremesas",
    "Com doce de frutos vermelhos.",
    900,
    "gelato-chocolate",
    "Sobremesas"
  ],
  [
    "Gelato de limão",
    "Sobremesas",
    "Com doce de frutos vermelhos.",
    900,
    "gelato-limao",
    "Sobremesas"
  ],
  [
    "Pizza de banana e canela",
    "Sobremesas",
    "",
    1200,
    "banana-canela",
    "Sobremesas"
  ],
  [
    "Pizza de nutella",
    "Sobremesas",
    "Com amêndoas e nozes.",
    1400,
    "nutella",
    "Sobremesas"
  ],
  [
    "Torta de Limão",
    "Sobremesas",
    "",
    400,
    "torta-limao",
    "Sobremesas"
  ],
  [
    "Altitude · Branco",
    "Vinhos",
    "",
    2000,
    "altitude-branco",
    "Vinhos"
  ],
  [
    "Altitude · Tinto",
    "Vinhos",
    "",
    2000,
    "altitude-tinto",
    "Vinhos"
  ],
  [
    "Caranto pinot noir · Tinto",
    "Vinhos",
    "",
    2600,
    "caranto-pinot-noir",
    "Vinhos"
  ],
  [
    "Pacheca superior · Tinto",
    "Vinhos",
    "",
    2200,
    "pacheca-tinto",
    "Vinhos"
  ],
  [
    "Pacheca Superior · Branco",
    "Vinhos",
    "",
    2200,
    "pacheca-branco",
    "Vinhos"
  ],
  [
    "Papa figos · Branco",
    "Vinhos",
    "",
    2000,
    "papa-figos-branco",
    "Vinhos"
  ],
  [
    "Papa figos · Copo",
    "Vinhos",
    "Tinto/branco/rose.",
    450,
    "papa-figos-copo",
    "Vinhos"
  ],
  [
    "Papa figos · Rosé",
    "Vinhos",
    "",
    2000,
    "papa-figos-rose",
    "Vinhos"
  ],
  [
    "Papa figos · Tinto",
    "Vinhos",
    "",
    2000,
    "papa-figos-tinto",
    "Vinhos"
  ],
  [
    "Pouca roupa · Branco",
    "Vinhos",
    "",
    1800,
    "pouca-roupa-branco",
    "Vinhos"
  ],
  [
    "Pouca roupa · Copo",
    "Vinhos",
    "Tinto/branco/rose.",
    500,
    "pouca-roupa-copo",
    "Vinhos"
  ],
  [
    "Pouca roupa · Rosé",
    "Vinhos",
    "",
    1800,
    "pouca-roupa-rose",
    "Vinhos"
  ],
  [
    "Pouca roupa · Tinto",
    "Vinhos",
    "",
    1800,
    "pouca-roupa-tinto",
    "Vinhos"
  ],
  [
    "Primitivo capoforte · Tinto",
    "Vinhos",
    "",
    3600,
    "primitivo-capoforte",
    "Vinhos"
  ],
  [
    "7 up",
    "Bebidas",
    "",
    250,
    "seven-up",
    "Bebidas"
  ],
  [
    "Amarguinha",
    "Bebidas",
    "",
    400,
    "amarguinha",
    "Bebidas"
  ],
  [
    "Birra italiana",
    "Bebidas",
    "",
    500,
    "birra-italiana",
    "Bebidas"
  ],
  [
    "Campari",
    "Bebidas",
    "",
    500,
    "campari",
    "Bebidas"
  ],
  [
    "Coca-cola",
    "Bebidas",
    "",
    250,
    "coca-cola",
    "Bebidas"
  ],
  [
    "Coca-cola zero",
    "Bebidas",
    "",
    250,
    "coca-cola-zero",
    "Bebidas"
  ],
  [
    "Ginginha",
    "Bebidas",
    "",
    500,
    "ginginha",
    "Bebidas"
  ],
  [
    "Guaraná antártica",
    "Bebidas",
    "",
    250,
    "guarana",
    "Bebidas"
  ],
  [
    "Ice tea",
    "Bebidas",
    "",
    250,
    "ice-tea",
    "Bebidas"
  ],
  [
    "Licor beirão",
    "Bebidas",
    "",
    300,
    "licor-beirao",
    "Bebidas"
  ],
  [
    "Limonada",
    "Bebidas",
    "",
    400,
    "limonada",
    "Bebidas"
  ],
  [
    "Limoncello",
    "Bebidas",
    "",
    500,
    "limoncello",
    "Bebidas"
  ],
  [
    "Moscatel",
    "Bebidas",
    "",
    500,
    "moscatel",
    "Bebidas"
  ],
  [
    "Pellegrino",
    "Bebidas",
    "",
    500,
    "pellegrino",
    "Bebidas"
  ],
  [
    "Porto ruby",
    "Bebidas",
    "",
    500,
    "porto-ruby",
    "Bebidas"
  ],
  [
    "Porto tawny",
    "Bebidas",
    "",
    500,
    "porto-tawny",
    "Bebidas"
  ],
  [
    "Sangria espumante",
    "Bebidas",
    "",
    2300,
    "sangria-espumante",
    "Bebidas"
  ],
  [
    "Sangria grande",
    "Bebidas",
    "",
    1700,
    "sangria-grande",
    "Bebidas"
  ],
  [
    "Sangria pequena",
    "Bebidas",
    "",
    1300,
    "sangria-pequena",
    "Bebidas"
  ],
  [
    "Sangria taça",
    "Bebidas",
    "",
    500,
    "sangria-taca",
    "Bebidas"
  ],
  [
    "Somersby sidra",
    "Bebidas",
    "",
    260,
    "somersby",
    "Bebidas"
  ],
  [
    "Sumo de laranja",
    "Bebidas",
    "",
    400,
    "sumo-laranja",
    "Bebidas"
  ],
  [
    "Super Bock · 20 cl",
    "Bebidas",
    "",
    200,
    "super-bock-20",
    "Bebidas"
  ],
  [
    "Super Bock · 50 cl",
    "Bebidas",
    "",
    400,
    "super-bock-50",
    "Bebidas"
  ],
  [
    "Água",
    "Bebidas",
    "",
    200,
    "agua",
    "Bebidas"
  ],
  [
    "Água das Pedras",
    "Bebidas",
    "",
    250,
    "agua-pedras",
    "Bebidas"
  ],
  [
    "Aperol spritz",
    "Cocktails",
    "",
    1000,
    "aperol-spritz",
    "Cocktails"
  ],
  [
    "Caipirinha",
    "Cocktails",
    "",
    900,
    "caipirinha",
    "Cocktails"
  ],
  [
    "Caipiroska",
    "Cocktails",
    "",
    900,
    "caipiroska",
    "Cocktails"
  ],
  [
    "Gin tónico · Hendricks / bulldog",
    "Cocktails",
    "Hendricks / bulldog.",
    1300,
    "gin-hendricks",
    "Cocktails"
  ],
  [
    "Gin tónico · Tanqueray",
    "Cocktails",
    "Tanqueray.",
    1100,
    "gin-tanqueray",
    "Cocktails"
  ],
  [
    "Limoncello spritz",
    "Cocktails",
    "",
    1000,
    "limoncello-spritz",
    "Cocktails"
  ],
  [
    "Mojito",
    "Cocktails",
    "",
    900,
    "mojito",
    "Cocktails"
  ],
  [
    "Negroni",
    "Cocktails",
    "",
    900,
    "negroni",
    "Cocktails"
  ],
  [
    "Abatanado",
    "Cafetaria",
    "",
    150,
    "abatanado",
    "Cafetaria"
  ],
  [
    "Descafeinado",
    "Cafetaria",
    "",
    150,
    "descafeinado",
    "Cafetaria"
  ],
  [
    "Espresso",
    "Cafetaria",
    "",
    150,
    "@espresso",
    "Cafetaria"
  ]
];
