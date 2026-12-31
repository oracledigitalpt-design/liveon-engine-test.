# JUJU Juice Bar · Primeiro Gole

Demonstração pública sem indexação para a unidade do Saldanha. A pasta `site/` é estática e pode ser servida diretamente. A versão publicada usa um site independente em Cloudflare. O código de catálogo e os padrões sensoriais partiram do LIVEON X, no commit `ff902fb5caac9bc72fb66dfa69532e4feb2f1fc5`. O fluxo comercial encaminha para a Glovo, Uber Eats ou visita ao balcão.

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
