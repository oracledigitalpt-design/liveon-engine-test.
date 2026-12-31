# Beach Pizza · Marina de Cascais REV04

Refinamento isolado em `previews/beach-pizza/refinamento/`. A publicação continua em `https://oracledigitalpt-design.github.io/liveon-engine-test./beach-pizza/`.

- `site/marina-motion.js` acrescenta iluminação, reflexos e movimento independente ao palco da abertura. O motor LIVEON, os ingredientes recortados e as três pizzas continuam a ser os existentes. O modo de movimento reduzido mantém acesso direto à ementa.
- `make-thumbs.sh` gera apenas as miniaturas WebP a partir dos recursos existentes. O workflow publica-as na pasta da Beach Pizza. A galeria antecipa a carga com IntersectionObserver, enquanto o palco dá prioridade à fotografia atual e aquece até duas ligações vizinhas de cada vez.
- O talão continua a apresentar a seleção e o total da simulação existente. A impressão animada ganha destaque e a pré-visualização da mensagem recolhe-se após a simulação.
- Para QA local, executar `bash make-thumbs.sh site` e servir `site/` por HTTP. `qa.cjs` cobre configuração desktop e iPhone, entrada cinematográfica, catálogo, swipe, pesquisa, Quantidades e talão. `BEACH_CHROMIUM` e `BEACH_QA_OUTPUT` são opcionais.
