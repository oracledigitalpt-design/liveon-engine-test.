# Beach Pizza · Marina de Cascais REV04

Refinamento isolado em `previews/beach-pizza/refinamento/`. A publicação continua em `https://oracledigitalpt-design.github.io/liveon-engine-test./beach-pizza/`.

- `site/marina-motion.js` acrescenta iluminação, reflexos e movimento independente ao palco da abertura. O motor LIVEON, os ingredientes recortados e as três pizzas continuam a ser os existentes. O modo de movimento reduzido mantém acesso direto à ementa.
- `make-thumbs.sh` gera apenas as miniaturas WebP a partir dos recursos existentes. O workflow publica-as na pasta da Beach Pizza. A galeria antecipa a carga com IntersectionObserver, enquanto o palco dá prioridade à fotografia atual e aquece até duas ligações vizinhas de cada vez.
- O talão continua a apresentar a seleção e o total da simulação existente. A impressão animada ganha destaque e a pré-visualização da mensagem recolhe-se após a simulação.
- Para QA local, executar `bash make-thumbs.sh site` e servir `site/` por HTTP. `qa.cjs` cobre configuração desktop e iPhone, entrada cinematográfica, catálogo, swipe, pesquisa, Quantidades e talão. `BEACH_CHROMIUM` e `BEACH_QA_OUTPUT` são opcionais.

## REV05 · Catálogo e recolha simulada

- `site/order.js` gere quantidade, linhas com extras independentes, recolha, mensagem e impressão. Os extras são pedidos sob consulta e ficam fora do total. A demonstração guarda os dados na página durante a sessão.
- A carta de sala mantém 101 artigos. A descrição da Quattro formaggi inclui a mozzarella listada no Uber Eats. A carta pública de referência consultada no TheFork não confirma tiramisù. A morada é a publicada pelo restaurante e o horário é atribuído ao Bairro Digital Cascais.
- Os 101 recortes e as respetivas miniaturas foram vistos sobre fundo creme. A REV05 renova as referências de cache das imagens e conserva o carregamento progressivo.
- O teste inclui preço dinâmico, pesquisa sem acentos, folga entre cabeçalho e título ao escolher artigo, extras, dados da recolha e partilha simulada.

## REV05 · Talão LIVEON no carrinho

- A ação principal «Finalizar e imprimir talão» abre em ecrã inteiro o módulo `site/core/receipt.js`, reaproveitado do Lídia. A opção secundária de WhatsApp abre o mesmo talão depois da pré-visualização.
- O talão mantém os artigos, os extras sob consulta, o total estimado e os dados da recolha e respeita a preferência de movimento reduzido. O QA cobre a ementa direta e a entrada cinematográfica que abre a ementa num iframe.
