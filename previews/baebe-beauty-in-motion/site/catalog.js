export const booking = 'https://www.styluson.pt/plataforma/index.php?cod=382';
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
      ['eyes', 'Olhos', 'Máscara, sombra, lápis ou eyeliner num serviço focado no olhar.'],
      ['skin', 'Preparação de pele', 'Limpeza, hidratação, primer e maquilhagem de pele.'],
      ['freckles', 'Sardas', 'Aplicação de sardas e fixador.'],
      ['glitter', 'Glitter', 'Aplicação de brilho e fixador.'],
      ['lashes', 'Pestanas postiças', 'Aplicação de tira de pestanas e máscara.'],
      ['brows', 'Sobrancelhas', 'Preenchimento, correção a lápis e gel fixador.']
    ]
  },
  {
    id: 'hair', title: 'Hair', headline: 'Deixa o cabelo falar.', art: 'hair', alt: 'Retrato lateral com cabelo comprido ondulado',
    intro: 'Um Jeitinho para o dia, um brushing ou uma mudança de forma e cor.',
    styles: [['Ondas', 'hair', '#925037'], ['Caracóis', 'curls', '#3c241d']],
    services: [
      ['jeitinho-curto', 'Jeitinho · curto', 'Babyliss rápido. Traz o cabelo lavado e seco.', 12, 10, 'exact', 'jeitinho'],
      ['jeitinho-medio', 'Jeitinho · médio', 'Babyliss rápido. Traz o cabelo lavado e seco.', 13, 15, 'exact', 'jeitinho'],
      ['jeitinho-longo', 'Jeitinho · longo', 'Babyliss rápido. Traz o cabelo lavado e seco.', 15, 20, 'exact', 'jeitinho'],
      ['brushing', 'Brushing', 'Secagem e styling. O valor varia com o comprimento.', 16, null, 'from'],
      ['cut', 'Corte', 'Consulta a opção de corte no espaço.', 15, null, 'from'],
      ['roots', 'Coloração de raízes', 'Retoque de cor na raiz.', 38, null, 'from'],
      ['balayage', 'Balayage', 'Coloração com nuances distribuídas pelo cabelo.', 120, null, 'from']
    ]
  },
  {
    id: 'nails', title: 'Nails', headline: 'Cor até às pontas.', art: 'berry', alt: 'Mão com manicure em tom vinho',
    intro: 'Da manicure clássica ao gel. Explora a cor e escolhe o teu acabamento.',
    styles: [['Vinho', 'berry', '#77182e'], ['Rosa', 'rose', '#e1a3b9'], ['Vermelho', 'red', '#ac202a']],
    services: [
      ['classic', 'Manicure clássica', 'Cuidado e acabamento clássico das unhas das mãos.', 14],
      ['gelinho', 'Gelinho', 'Acabamento com verniz de gel.', 20, null, 'from'],
      ['extensions', 'Extensões de gel longas', 'Alongamento das unhas com gel.', 45],
      ['pedicure', 'Pedicure', 'Cuidado dos pés e das unhas. Consulta o acabamento na reserva.', 11, null, 'from', null, 'pedicure']
    ]
  },
  {
    id: 'face', title: 'Face', headline: 'Uma pausa para a pele.', art: 'face', alt: 'Rosto com máscara facial e toalha lilás',
    intro: 'Rituais de cuidado que cabem no dia, com tempo para respirar.',
    styles: [],
    services: [
      ['glowboost', 'Glow Boost', 'Um cuidado facial focado na luminosidade.', 28, null, 'exact', null, 'face'],
      ['hydration', 'Hidratação profunda', 'Um tratamento dedicado à hidratação da pele.', 40, null, 'exact', null, 'face'],
      ['sculpt', 'Sculpt Boost', 'Tratamento com massagem e drenagem facial.', 50, null, 'exact', null, 'sculpt']
    ]
  },
  {
    id: 'body', title: 'Body', headline: 'Abranda o ritmo.', art: 'body', alt: 'Mãos de terapeuta sobre os ombros durante uma massagem',
    intro: 'Uma massagem express ou um momento mais longo de relaxamento.',
    styles: [],
    services: [
      ['boost20', 'Massagem Boost · 20 min', 'Uma pausa curta para uma massagem.', 22, 20, 'from', null, 'body'],
      ['boost40', 'Massagem Boost · 40 min', 'Um ritual com mais tempo para o cuidado do corpo.', null, 40, null, null, 'body'],
      ['boost60', 'Massagem Boost · 60 min', 'Uma hora dedicada à massagem.', null, 60, null, null, 'body'],
      ['relax', 'Massagem de relaxamento', 'Uma massagem de corpo dedicada ao relaxamento.', 55, null, 'exact', null, 'relax']
    ]
  }
].map(world => ({
  ...world,
  services: world.services.map(([id, name, description, euros = null, minutes = null, kind = 'exact', group, art]) => ({
    id, name, description, cents: euros === null ? null : euros * 100, minutes, kind, group: group || world.id, art
  }))
}));

export const places = [
  {id:'ourique', name:'Campo de Ourique', address:'Rua Francisco Metrass 42B, 1350-169 Lisboa', hours:'Todos os dias · 08h–21h', label:'Makeup, Hair, Nails, Face e Body', groups:['makeup','hair','nails','face','body','jeitinho'], tel:'+351913205117'},
  {id:'amoreiras', name:'Amoreiras Shopping Center', address:'Av. Eng. Duarte Pacheco, 1070-103 Lisboa', hours:'Todos os dias · 10h–22h', label:'Makeup e Jeitinho', groups:['makeup','jeitinho']},
  {id:'bewe', name:'Be We Cascais', address:'Rua Dra. Iracy Doyle 40-B, 2750-377 Cascais', hours:'Todos os dias · 10h–20h', label:'Makeup, Jeitinho e Nails', groups:['makeup','jeitinho','nails']},
  {id:'loft', name:'The Loft Porto', address:'Rua do Ouro 484, 4150-553 Porto', hours:'Quinta a domingo · 10h–19h', label:'Makeup e Jeitinho', groups:['makeup','jeitinho']},
  {id:'zilian', name:'Zilian · El Corte Inglés', address:'Av. António Augusto de Aguiar 29 D, Lisboa', hours:'Sábado · 10h–16h', label:'Makeup', groups:['makeup']},
  {id:'oeiras', name:'Wells Oeiras Parque', address:'Av. António Bernardo Cabral de Macedo, 2770-219 Oeiras', hours:'Sexta e sábado · 10h–19h', label:'Makeup e Jeitinho', groups:['makeup','jeitinho']},
  {id:'saldanha', name:'Wells Saldanha', address:'Saldanha Residence, Av. Fontes Pereira de Melo, 1050-250 Lisboa', hours:'Sexta e sábado · 10h–19h', label:'Makeup e Jeitinho', groups:['makeup','jeitinho']}
];
export const asset = id => 'assets/' + id + '.webp';
export const currency = cents => new Intl.NumberFormat('pt-PT', {style:'currency', currency:'EUR'}).format(cents / 100);
export const servicePrice = service => service.cents === null ? 'Sob consulta' : (service.kind === 'from' ? 'Desde ' : '') + currency(service.cents);
