# M Café Carcavelos · LIVEON REV03

Repositório `oracledigitalpt-design/liveon-engine-test.`, branch `refino/m-cafe-rev03`, projeto `previews/m-cafe-rev03/`. Base `c9e9655bcf01d5ca82b85031a28430b5d5e383fd`. Endereço público `https://oracledigitalpt-design.github.io/liveon-engine-test./m-cafe-preview/`.

## Fonte e direção artística

Ementa mais recente observada no Linktree do estabelecimento em 30 de dezembro de 2026: `https://linktr.ee/mcafe.carcavelos`. Inclui as três folhas em português de brunch, almoço e bebidas, duas folhas de pequeno-almoço e a folha Kids. O PDF do site comercial apresenta uma revisão antiga e serviu de comparação, junto com a ficha de contactos em `https://mcafecarcavelos.eatbu.com/?lang=pt`. A morada é a Praça do Junqueiro 14A. A ficha Uber Eats indica indisponibilidade nessa plataforma. Identidade de referência obtida do perfil do estabelecimento e da fotografia do espaço no website, em verde-floresta, laranja, creme e rosa. As três referências publicadas foram consultadas em Chromium. O Mâide orientou densidade e leitura da carta, a Brasita orientou a escala de produto e a apresentação por atmosferas.

## Código e acervo

`site/menu.js` é o inventário de produtos. `site/options.js` contém variantes, modificadores e preços em cêntimos. Os produtos sazonais e o prato em rotação estão identificados. `originais/` armazena os atlas PNG, `site/media/` armazena os WebP e `split.py` documenta o recorte, usando NumPy para localizar limites e ImageMagick para processar os ficheiros. As imagens são ilustrativas. O prato da semana aparece sem fotografia por variar. O catálogo reutiliza bebidas compatíveis do acervo LIVEON e utiliza o núcleo sensorial LIVEON existente. O carrinho adapta o fluxo da demonstração Mâide para persistência e simulação com variantes. Os sons são efeitos de interação opcionais.

## Validação e publicação

Executar `python3 -m http.server 8147 --directory previews/m-cafe-rev03/site` para servir o projeto. O workflow `.github/workflows/pages.yml` copia apenas `site/` para `dist/m-cafe-preview/`. Os originais ficam na branch e no repositório, fora do site público. A publicação é validada pelo `version.json`, pelo inventário e pela resposta dos ficheiros binários. A inspeção visual está sujeita à comparação nos tamanhos desktop e mobile durante a validação.
