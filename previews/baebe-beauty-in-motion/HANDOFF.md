# BÆBE | Beauty in Motion

Demonstração conceptual independente da PLUGUZ. Fonte na branch `demo/baebe-beauty-in-motion`, pasta `previews/baebe-beauty-in-motion` do repositório `oracledigitalpt-design/liveon-engine-test.`. Produção no GitHub Pages em `/liveon-engine-test./baebe-beauty-in-motion/`. O pipeline copia apenas `site/` para este endereço e escreve `version.json`.

## Executar e validar

Na pasta deste projeto executar `python3 -m http.server 8137 -d site` e abrir `http://127.0.0.1:8137/`. Não há etapa de build. O teste `qa.cjs` usa Playwright e o Chromium do ambiente de execução, com uma configuração iPhone 13, desktop e uma viewport de 320 px em movimento reduzido. A variável `BAEBE_WEBKIT=1` seleciona WebKit quando instalado. O teste recebe o endereço base opcional na linha de comandos e guarda as capturas na pasta indicada por `BAEBE_QA_OUT`.

## Conteúdo e reservas

- [BÆBE Beauty Express](https://www.baebemakeup.com/) para universos, sete espaços, horários e contactos. [Packs](https://www.baebemakeup.com/packs) confirma valores e duração por comprimento no Jeitinho. [Serviços](https://www.baebemakeup.com/servicos) confirma as extensões At Home, eventos e workshops.
- [Time Out](https://www.timeout.pt/lisboa/pt/noticias/neste-grande-salao-rosa-ha-espaco-para-cabelos-unhas-maquilhagem-e-ate-massagens-121026) e [NiT](https://www.nit.pt/compras/beleza/baebe-abre-primeira-loja-em-campo-de-ourique-e-um-salao-para-os-dias-sem-tempo) cruzados para serviços e preços de referência em Campo de Ourique. Valores noutros espaços são consultados na reserva. Serviços sem duração confirmada não somam uma duração fictícia.
- A [Styluson](https://www.styluson.pt/plataforma/index.php?cod=382) recebe o utilizador no fluxo oficial. A bag não envia a seleção, não consulta inventário, não tem campos pessoais e não cria marcações. Algumas localizações aparecem apenas no portal de reservas. O site mostra as localizações com dados completos na página oficial.
- Referências de marca em [Pais da França](https://www.paisdafranca.com/work/baebe), no [Instagram BÆBE](https://www.instagram.com/baebe_beautyexpress/) e nas capturas fornecidas. A insígnia original da demo interpreta a construção circular. O layout e a fotografia são originais para esta experiência. A arte é ilustrativa e os modelos gerados não representam a equipa ou clientes da BÆBE.

## Componentes e imagens

- `site/core/liveon-sensory.js` é o motor portátil usado no M Café. A integração aplica profundidade no retrato, pigmento e gloss. Um observador mantém o movimento de scroll restrito aos capítulos visíveis e respeita a preferência de movimento reduzido.
- `site/core/bag.js` adapta a lógica de persistência do MUSE a IDs de serviço e de estilo. O resumo visual usa o padrão de impressão do LIVEON Receipt. O som de interação é reutilizado do SoundMotion do MUSE e só é ativado por escolha do utilizador.
- Cabelo ondulado e encaracolado, maquilhagem ameixa, pedicure, rosto e massagem reutilizam fotografia ilustrativa do MUSE. As três mãos com manicure reutilizam o acervo LIVEON Generic Base Master V1.
- `originals/` guarda o PNG alpha do retrato e a folha editorial 3 × 2. `site/assets/` contém um retrato WebP alpha para cada tamanho e seis WebP recortados da folha. O passo de publicação não envia os PNG originais para o site.
- GSAP, Lenis e 3D foram considerados. O movimento usa scroll nativo, CSS e a função aprovada do LIVEON para manter carregamento e memória baixos. O Beauty Lab usa duas imagens editoriais alinhadas para comparar cores sem introduzir captura pessoal ou um motor de prova facial.

## REV02

A experiência tem um palco contínuo com três momentos, orquestrado por `site/core/film.js`. O scroll liga os enquadramentos; os botões 01–03 também permitem a navegação no modo de movimento reduzido. O palco atualiza as camadas em transformações CSS e as partículas num canvas limitado à zona visível. O gesto horizontal desloca o pincel, sem bloquear o scroll vertical.

`site/core/worlds.js` permite alternar vistas em cada universo por botão ou gesto horizontal. O Beauty Lab mantém a imagem, a comparação de pigmentos e as opções visuais à frente, com a carta pesquisável num diálogo. A Beauty Bag reutiliza as regras e a persistência da REV01. Os preços e o encaminhamento para o portal oficial foram preservados.

Os originais `rev02-cosmetics.png` e `rev02-muse.png` guardam os nove recortes cosméticos e o novo retrato. Os WebP independentes foram recortados por célula, sem usar opacidade simulada. Quatro recortes para cabelo e unhas foram selecionados do LIVEON Generic. A direção visual partiu da revisão da gravação completa da REV01, das referências PLUGUZ e da exploração interativa de cosméticos de *DG Beauty – My Lip Stylo* (CSS Design Awards).

A QA da REV02 usa `qa-rev02.cjs`. Pode correr no Chromium ou em WebKit com `BAEBE_WEBKIT=1`. O pacote de publicação e a rota continuam os mesmos da REV01.
