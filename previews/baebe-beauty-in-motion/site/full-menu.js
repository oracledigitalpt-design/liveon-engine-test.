// Service names and EUR prices from the official BAEBE_Services_Digital.pdf.
// Scope displayed by the lab is Campo de Ourique, with pack availability on booking.
export const extra = {
  makeup: [
    ['welcome3','Welcome Pack · 3 X-Press',36],['xp5','Pack · 5 X-Press',90],['xp10','Pack · 10 X-Press',160],['xp20','Pack · 20 X-Press',240],
    ['og5','Pack · 5 Off&Glow',130],['og10','Pack · 10 Off&Glow',240],['og20','Pack · 20 Off&Glow',400],
    ['art','I am Art',45],['art5','Pack · 5 I am Art',215],['art10','Pack · 10 I am Art',410],
    ['sunkissed','Makeup Sunkissed',5],['kids','Makeup Kids',10],
    ['workshop','Workshop individual',55],['workshop-group','Workshop de grupo',35]
  ],
  hair: [
    ['up-s','Penteado curto',28],['up-m','Penteado médio',30],['up-l','Penteado longo',32],
    ['global','Coloração global',58],['protein-gloss','Gloss / tonalização',24],['protein-boost','Protein Gloss Boost',53],['protein-plus','Protein Gloss Plus',65],
    ['contouring','Contouring',46],['highlights','Madeixas clássicas',76],['babylights','Babylights',112],['colour-change','Transformação de cor',36,null,'from'],
    ['fringe','Franja',9],['cut-men','Corte homem',15],['cut-kids','Corte criança',15],['brush-m','Brushing médio',20],['brush-l','Brushing longo',24],
    ['repair','Repair',16],['hydrate','Hydrate',25],['shine','Shine',27],['scalp','Scalp',22],['curls','Curls',25],['density','Density',15],
    ['rebuild','Reconstrução intensa',60],['wash','Lavagem e secagem do excesso',12]
  ],
  nails: [
    ['nails-express','Nails Express',9],['gelinho-art','Gelinho + Nail Art',27],['gel','Gel sem extensões',35],
    ['gel-short','Extensões de gel curtas',35],['gel-mid','Extensões de gel médias',40],['gel-care','Manutenção sem extensões',28],
    ['gel-care-ext','Manutenção com extensões',30],['pedi-classic','Pedicure clássica',25,null,'exact','pedicure'],
    ['pedi-express-gel','Pedicure gelinho express',22,null,'exact','pedicure'],['pedi-gel','Pedicure gelinho',34,null,'exact','pedicure'],
    ['nail-art','Nail Art extra',5],['remove-gelinho','Remoção de gelinho',5],['remove-gel','Remoção de gel',10],['nail-jeitinho','Jeitinho de unhas',4]
  ],
  face: [['lift','Lift Boost',30,null,'exact','sculpt'],['eye','Eye Boost',12,null,'exact','face']],
  body: [
    ['boost20x5','Pack · 5 massagens Boost 20 min',82],['boost20x10','Pack · 10 massagens Boost 20 min',154],
    ['boost40x5','Pack · 5 massagens Boost 40 min',150],['boost40x10','Pack · 10 massagens Boost 40 min',280],
    ['boost60x5','Pack · 5 massagens Boost 60 min',195],['boost60x10','Pack · 10 massagens Boost 60 min',364],
    ['relax5','Pack · 5 massagens de relaxamento',207,null,'exact','relax'],['relax10','Pack · 10 massagens de relaxamento',385,null,'exact','relax']
  ]
};

export const combos = [
  ['weekend','BÆBE Weekend','Brushing médio e manicure gelinho.',34],
  ['ready','BÆBE Ready','Brushing médio e Makeup X-Press.',35],
  ['date','BÆBE Date','Makeup X-Press e manicure gelinho.',36],
  ['hair-love','BÆBE Hair Love','Hydrate e brushing médio.',37],
  ['hands-feet','BÆBE Hands & Feet','Manicure e pedicure gelinho.',49],
  ['full-look','BÆBE Full Look','Brushing médio, Makeup X-Press e manicure gelinho.',52],
  ['x-jeitinho','X-Press + Jeitinho','Maquilhagem X-Press e styling express.',35],
  ['glow-jeitinho','Off&Glow + Jeitinho','Maquilhagem Off&Glow e styling express.',43],
  ['x-penteado','X-Press + Penteado','Maquilhagem X-Press e penteado.',50],
  ['glow-penteado','Off&Glow + Penteado','Maquilhagem Off&Glow e penteado.',58],
  ['color-glow','Color Glow','Corte, coloração global, brushing e gloss de cor.',79],
  ['color-glow-premium','Color Glow Premium','Corte, coloração global, brushing, gloss de cor e tratamento capilar.',129]
];
