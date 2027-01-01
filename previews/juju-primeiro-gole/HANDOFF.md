# JUJU Juice Bar · Primeiro Gole

Demonstração pública sem indexação para a unidade do Saldanha. A pasta `site/` é estática e pode ser servida diretamente. A versão publicada usa um site independente em Cloudflare. O código de catálogo e os padrões sensoriais partiram do LIVEON X, no commit `ff902fb5caac9bc72fb66dfa69532e4feb2f1fc5`. O fluxo atual abre o WhatsApp da JUJU no contacto público do Saldanha (+351 911 810 973), com os artigos, quantidades e tamanhos preenchidos para revisão e envio pelo cliente. Também inclui direções para visita ao balcão.

## Fontes e cobertura

Consulta de 31 dezembro 2026. A morada é Av. Duque de Ávila 40A, 1050-083 Lisboa, confirmada no sítio oficial e no Uber Eats da unidade. O telefone +351 911 810 973 consta dos dados estruturados do Uber Eats. A captura do perfil indica segunda a sábado, 08h00–19h30, com destaque sazonal separado. O site oficial imprime a morada mas não tem um horário publicado nos dados da unidade. O horário de entrega do Uber Eats diverge. O site encaminha ao perfil para o horário do balcão.

- [Site da JUJU](https://jujuthejuicebar.com/)
- [Instagram oficial](https://www.instagram.com/jujuthejuicebar/)
- [Linktree oficial](https://linktr.ee/jujuthejuicebar)
- [Menu de balcão DoleyApp](https://doleyapp.com/entity/647be2dd-3624-426d-9985-596018fddc2f/juju-juice-bar/menu/4)
- [Glovo](https://glovoapp.com/pt/pt/lisboa/stores/juju-juice-bar-lis)
- [Uber Eats da unidade de Saldanha](https://www.ubereats.com/pt/store/juju-juice-bar-saldanha/9X2qoHgpQHqJS5edGOMztQ)

A edição cobre 88 artigos e 16 categorias. Inclui os 70 artigos alimentares/de bebidas listados na Glovo e 18 artigos adicionais publicados no Uber Eats. Os valores ficam identificados pelo canal. Três sumos têm também dados de balcão confirmados. O JUJU The Juice aparece no DoleyApp a 5,10 € / 350 ml e 6,50 € / 450 ml. Para Daily Dose e Summer Glow o valor visível confirmado é 4,70 € / 350 ml. Os restantes preços de balcão e tamanhos requerem validação. A categoria Sodas aparece na DoleyApp, mas fica fora da contagem até haver verificação dos produtos e preços. A embalagem de transporte da Glovo fica excluída.

## Imagem e interação

O logótipo e a fonte vêm do website JUJU. O acervo gastronómico genérico LIVEON e o atlas de bebidas foram consultados. As fotografias publicadas no menu associado à marca correspondem mais diretamente aos artigos e estão atribuídas via `photoSource` no catálogo. As imagens do copo de abertura e dos três croissants são ilustrações geradas e identificadas. Os artigos com imagem não confirmada usam tratamento tipográfico próprio. Os WebP são servidos localmente. Os originais ficam arquivados em separado.

A abertura é controlada pelo scroll nativo. A ementa está acessível no primeiro ecrã e a transição respeita a redução de movimento. A interface funciona sem áudio. O preço mostrado é a referência do canal indicado. A operação de pedido decorre no canal oficial.

## Execução local e validação

- Abrir a pasta `site/` através de um servidor estático, por exemplo `python3 -m http.server 8080 --directory site`.
- Instalar Playwright e WebKit no ambiente local para correr `node qa.cjs`. Definir `JUJU_TEST_URL` permite repetir o teste no endereço publicado.
- O teste verifica abertura, acesso imediato, categorias, pesquisa, ficha, variantes de balcão, retorno do foco, recuperação de scroll, movimento reduzido e destinos de conversão.

## REV03 · Experiência de marca

`index.html` abre com uma macrofotografia ilustrativa de gelo, romã, laranja e hortelã. O movimento nativo de scroll passa da macro à fotografia ilustrativa do copo. Seguem cenas de Pink Therapy e Chicken Teriyaki, com acesso direto à ficha, e uma secção de visita com enquadramentos fornecidos do Instagram da JUJU. O letreiro «Good food. Good mood.» vem da linguagem oficial. A ementa completa abre em `ementa.html` e aceita ligações por categoria. «Pedir» abre o seletor de delivery, e «Visitar» inclui o acesso direto às direções. Os 88 artigos e respetivas fontes mantêm-se disponíveis na ementa.

## REV04 · Produtos em camadas

A abertura e a escolha dos destaques partilham a mesma cena. O deslizar vertical abre o enquadramento do copo. O gesto horizontal na fotografia ou a navegação por texto muda o destaque. O produto e os ingredientes são ficheiros independentes com canal alfa, colocados sobre luz desenhada no navegador. A ementa mantém os 88 artigos e abre as 16 categorias com protagonistas recortados. A atribuição «Imagem ilustrativa» distingue os recortes gerados das fotografias dos canais de pedido. O conjunto contém 16 produtos e 9 ingredientes, com WebP alfa para o sítio e PNG para o acervo. As restantes fichas usam as imagens documentadas no catálogo ou tipografia.

## REV05 · Balcão interativo

`index.html` passa da macro de gelo a uma composição do copo em camadas. `ementa.html` entra diretamente no balcão. A carta é uma galeria pesquisável com representação individual dos 88 produtos. Selecionar um resultado posiciona o produto na cena. O gesto lateral muda de produto. A versão foi feita a partir do motor aprovado em `previews/liveon-x/index.html`, blob `86c01510ddcb6525090ae5de5242b1971a75f5d8`. A implementação usa LiveonSensory para os gestos e motion, o filtro LIVEON X e o componente LiveonReceipt com envio de demonstração oculto e áudio desativado. A seleção é local à sessão. Os links abrem os canais oficiais. Os recortes gerados estão identificados como ilustrativos na ficha.

Os 88 produtos têm representação individual sem fundo. A Galeria e o balcão usam a mesma versão WebP alfa de cada artigo. Os recortes feitos sobre fotografias do canal de pedido conservam a proveniência em `catalogue.js`. As imagens geradas para lacunas ou para substituir enquadramentos demasiado fechados estão marcadas como ilustrativas na ficha.

## Montra imersiva e percursos de pedido

A composição de oito bebidas parte da abertura JUJU mais recente em `910dd797a1a39ce757831ff76211ced8ce8d3431`. `site/montra.js` gere o gesto, os botões e as teclas da abertura. `site/montra.css` controla a luz e composição. `site/bar.js` integra a carta, as combinações e o talão com os componentes LIVEON. A carta usa os mesmos 88 artigos e 16 categorias de `catalogue.js`.

`ementa.html` aceita `?categoria=` e `?produto=`. A seleção fica na sessão e pode ser copiada. Os botões de pedido abrem os canais da unidade. Os produtos da seleção são escolhidos de novo no serviço de entrega. Os horários e preços de balcão indicados como pendentes acima continuam a precisar de confirmação.

## Pedido direto

O contacto +351 911 810 973 corresponde ao número público da unidade do Saldanha. A ligação click-to-chat foi verificada no endereço público do WhatsApp, sem envio de mensagens. A mensagem leva os artigos, quantidades e tamanhos. A loja confirma disponibilidade, preço e condições de recolha ou entrega. A montra e o talão apresentam valores de balcão apenas quando confirmados. Os dados das plataformas acima documentam a origem histórica do catálogo.

## Preços e extras de balcão

Consulta de 1 de janeiro de 2027 à carta oficial do Saldanha no DoleyApp. 81 dos 88 artigos têm correspondência de preço com a carta de balcão e guardam a ligação individual em `counterUrl`. O pão de queijo de três unidades, dois cookies e quatro chocolates quentes ficam a confirmar. Seis fichas de salada aceitam até três extras publicados. A Thai não tem extras confirmados. Os tamanhos maiores são vendidos apenas quando o respetivo preço foi confirmado. A seleção, o talão e o WhatsApp distinguem total estimado de subtotal confirmado quando há valores pendentes.

Horário habitual de segunda a sábado, 08h00–19h30, conforme o perfil público da unidade no Google Maps e a captura do Instagram da JUJU. O horário de feriados pode variar.

## Atualização de padaria e doces

A ementa passa a apresentar 84 dos 88 artigos com preço de balcão. Os dois cookies custam 2,50 € cada, conforme os valores fornecidos na captura. O pão de queijo substitui a referência de três unidades pela venda à unidade por 1,80 €, conforme a carta oficial do balcão. Seleções antigas da embalagem anterior não são convertidas automaticamente. Pistachio, White Mocha Salted Caramel, Purple Pumpkin Spice e Classic continuam na categoria Chocolate quente com preço de balcão a confirmar.
