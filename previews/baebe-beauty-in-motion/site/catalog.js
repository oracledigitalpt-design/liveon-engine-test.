import { combos, extra } from './full-menu.js';

export const booking = 'https://styluson.pt/plataforma/index.php?cod=382';
export const menu = 'https://www.baebemakeup.com/s/BAEBE_Services_Digital.pdf';
export const coverage = 'https://www.timeout.pt/lisboa/pt/noticias/neste-grande-salao-rosa-ha-espaco-para-cabelos-unhas-maquilhagem-e-ate-massagens-121026';
export const packs = 'https://www.baebemakeup.com/packs';

export const worlds = [
  {
    id: 'makeup', title: 'Makeup', headline: 'A cor muda tudo.', art: 'makeup', alt: 'Close-up editorial de olhos com sombra violeta',
    intro: 'Um toque de cor antes de sair. Um look inteiro quando te apetecer.',
    styles: [['Violeta', 'makeup', '#833cea'], ['Coral', 'coral', '#e37760'], ['Ameixa', 'evening', '#763449']],
    services: [
      ['xpress', 'X-Press', 'Maquilhagem express com preparação de pele e acabamento de olhos e lábios.', 20],
      ['offglow', 'Off&Glow', 'Um look completo com espaço para realçar os olhos, a pele e os lábios.', 28],
      ['eyes', 'Olhos', 'Máscara, sombra, lápis ou eyeliner num serviço focado no olhar.', 15],
      ['skin', 'Preparação de pele', 'Limpeza, hidratação, primer e maquilhagem de pele.', 13],
      ['freckles', 'Sardas', 'Aplicação de sardas e fixador.', 5],
      ['glitter', 'Glitter', 'Aplicação de brilho e fixador.', 5],
      ['lashes', 'Pestanas postiças', 'Aplicação de tira de pestanas e máscara.', 5],
      ['brows', 'Sobrancelhas', 'Preenchimento, correção a lápis e gel fixador.']
    ]
  },
  {
    id: 'hair', title: 'Hair', headline: 'Deixa o cabelo falar.', art: 'hair', alt: 'Retrato lateral com cabelo comprido ondulado',
    intro: 'Um Jeitinho para o dia, um brushing ou uma mudança de forma e cor.',
    styles: [['Ondas', 'hair', '#925037'], ['Caracóis', 'curls', '#3c241d'], ['Liso', 'rev02-straight', '#6b3b32']],
    services: [
      ['jeitinho-curto', 'Jeitinho · curto', 'Babyliss rápido. Traz o cabelo lavado e seco.', 12, 10, 'exact', 'jeitinho'],
      ['jeitinho-medio', 'Jeitinho · médio', 'Babyliss rápido. Traz o cabelo lavado e seco.', 13, 15, 'exact', 'jeitinho'],
      ['jeitinho-longo', 'Jeitinho · longo', 'Babyliss rápido. Traz o cabelo lavado e seco.', 15, 20, 'exact', 'jeitinho'],
      ['brushing', 'Brushing curto', 'Secagem e styling para cabelo curto.', 16],
      ['cut', 'Corte mulher', 'Corte e definição da forma do cabelo.', 23],
      ['roots', 'Coloração de raízes', 'Retoque de cor na raiz.', 38],
      ['balayage', 'Balayage', 'Coloração com nuances distribuídas pelo cabelo.', 120]
    ]
  },
  {
    id: 'nails', title: 'Nails', headline: 'Cor até às pontas.', art: 'berry', alt: 'Mão com manicure em tom vinho',
    intro: 'Da manicure clássica ao gel. Explora a cor e escolhe o teu acabamento.',
    styles: [['Vinho', 'berry', '#77182e'], ['Rosa', 'rose', '#e1a3b9'], ['Vermelho', 'red', '#ac202a'], ['Madrepérola', 'rev02-pearl', '#c4a0aa'], ['Lilás', 'rev02-lilac', '#a97ad3']],
    services: [
      ['classic', 'Manicure clássica', 'Cuidado e acabamento clássico das unhas das mãos.', 14],
      ['gelinho', 'Gelinho', 'Acabamento com verniz de gel.', 20],
      ['extensions', 'Extensões de gel longas', 'Alongamento das unhas com gel.', 45],
      ['pedicure', 'Pedicure Express', 'Cuidado express dos pés e das unhas.', 11, null, 'exact', null, 'pedicure']
    ]
  },
  {
    id: 'face', title: 'Face', headline: 'Uma pausa para a pele.', art: 'face', alt: 'Referência ilustrativa de cuidado facial',
    intro: 'Rituais de cuidado que cabem no dia, com tempo para respirar.',
    styles: [],
    services: [
      ['glowboost', 'Glow Boost', 'Um cuidado facial focado na luminosidade.', 28, null, 'exact', null, 'face'],
      ['hydration',  'Hydration Boost', 'Um tratamento dedicado à hidratação da pele.', 40, null, 'exact', null, 'face'],
      ['sculpt', 'Sculpt Boost', 'Tratamento com massagem e drenagem facial.', 50, null, 'exact', null, 'sculpt']
    ]
  },
  {
    id: 'body', title: 'Body', headline: 'Abranda o ritmo.', art: 'body', alt: 'Mãos de terapeuta sobre os ombros durante uma massagem',
    intro: 'Uma massagem express ou um momento mais longo de relaxamento.',
    styles: [],
    services: [
      ['boost20', 'Massagem Boost · 20 min', 'Uma pausa curta para uma massagem.', 22, 20, 'exact', null, 'body'],
      ['boost40', 'Massagem Boost · 40 min', 'Massagem de duas zonas.', 40, 40, 'exact', null, 'body'],
      ['boost60', 'Massagem Boost · 60 min', 'Massagem de corpo completo personalizada.', 52, 60, 'exact', null, 'body'],
      ['relax', 'Massagem de relaxamento', 'Uma massagem de corpo dedicada ao relaxamento.', 55, null, 'exact', null, 'relax']
    ]
  }
].map(world => ({
  ...world,
  featured: world.services.length,
  services: [...world.services, ...(extra[world.id] || []).map(([id,name,euros,minutes,kind,art]) => [id,name,'Consulta os detalhes e a disponibilidade na marcação oficial.',euros,minutes,kind,null,art])].map(([id, name, description, euros = null, minutes = null, kind = 'exact', group, art]) => ({
    id, name, description, cents: euros === null ? null : euros * 100, minutes, kind, group: group || world.id, art
  }))
}));

export const comboWorld = {
  id:'combos', title:'Combos', art:'hair', styles:[], featured:6,
  services:combos.map(([id,name,description,euros]) => ({id,name,description,cents:euros*100,minutes:null,kind:'exact',group:'combos'}))
};
export const labWorlds = [...worlds, comboWorld];

export const places = [
  {id:'ourique', name:'Campo de Ourique', address:'Rua Francisco Metrass 42B, 1350-169 Lisboa', hours:'Todos os dias · 08h–21h', label:'Makeup, Hair, Nails, Face e Body', groups:['makeup','hair','nails','face','body','jeitinho','combos'], tel:'+351913205117'},
  {id:'amoreiras', name:'Amoreiras Shopping Center', address:'Av. Eng. Duarte Pacheco, 1070-103 Lisboa', hours:'Todos os dias · 10h–22h', label:'Makeup e Jeitinho', groups:['makeup','jeitinho']},
  {id:'bewe', name:'Be We Cascais', address:'Rua Dra. Iracy Doyle 40-B, 2750-377 Cascais', hours:'Todos os dias · 10h–20h', label:'Makeup, Jeitinho e Nails', groups:['makeup','jeitinho','nails']},
  {id:'loft', name:'The Loft Porto', address:'Rua do Ouro 484, 4150-553 Porto', hours:'Quinta a domingo · 10h–19h', label:'Makeup e Jeitinho', groups:['makeup','jeitinho']},
  {id:'zilian', name:'Zilian · El Corte Inglés', address:'Av. António Augusto de Aguiar 29 D, 1500-251 Lisboa', hours:'Sábado · 10h–16h', label:'Makeup', groups:['makeup']},
  {id:'oeiras', name:'Wells Oeiras Parque', address:'Av. António Bernardo Cabral de Macedo, 2770-219 Oeiras', hours:'Sexta e sábado · 10h–19h', label:'Makeup e Jeitinho', groups:['makeup','jeitinho']},
  {id:'saldanha', name:'Wells Saldanha', address:'Saldanha Residence, Av. Fontes Pereira de Melo 42E, 1050-250 Lisboa', hours:'Sexta e sábado · 10h–19h', label:'Makeup e Jeitinho', groups:['makeup','jeitinho']}
];
export const asset = id => new URL('assets/' + (id === 'face' ? 'sculpt' : id) + '.webp', import.meta.url).href;
export const currency = cents => new Intl.NumberFormat('pt-PT', {style:'currency', currency:'EUR'}).format(cents / 100);
export const servicePrice = service => service.cents === null ? 'Sob consulta' : (service.kind === 'from' ? 'Desde ' : '') + currency(service.cents);
