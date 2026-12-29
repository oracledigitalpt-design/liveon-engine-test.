# Mâide Cascais | LIVEON REV02

- Publicação e local de apresentação: https://maide-cascais-pluguz.nerylord13.chatgpt.site
- GitHub `oracledigitalpt-design/liveon-engine-test.`, ramo `demo/maide-cascais-rev02`, pasta `maide-cascais/`. A REV01 está no commit `e68332cfab587efc366c2730eadc99923ed29eb4`. Publicar apenas a partir de uma versão completa.
- `dist/` é o site estático. `dist/menu.js` é o catálogo, `dist/app.js` contém a apresentação e reutiliza `dist/liveon-sensory.js`. Não há dependências, credenciais, pagamentos ou API de encomendas.
- `photo-originals/` tem os recortes PNG originais por artigo e ingredientes. `dist/assets/catalog/` tem os WebP de publicação com alpha. O nome de ficheiro corresponde ao ID em `dist/menu.js`. `SOURCES.md` indica a origem dos dados e a natureza ilustrativa dos recortes.
- A abertura usa três cenas de ecrã inteiro. Mantém a rotação do núcleo LIVEON, com cinco camadas por cena em percurso coordenado pela Web Animations API. O som exige gesto do visitante. O carrinho local e a simulação são independentes da animação.
- Controlo de integridade: `node qa/verify-catalog.mjs`, em Node 24. Opcionalmente, passar como argumento absoluto uma cópia .mjs de `dist/menu.js` da REV01 para confirmar que os 80 artigos originais preservam os dados.
- Para testar no browser, servir `dist/`. A aplicação está ligada ao projeto Sites `appgprj_6b33ff16401c819193940f4aab7005d5`. A publicação preserva o endereço e a audiência existentes.
- Chromium já testado em desktop e largura útil de 375 px para abertura, gestos, navegação por teclado, ligação da ementa, controlo de som, quantidades, adição direta, detalhe, edição e resumo de simulação. Verificação de pré-publicação concluída: 98 WebP distintos com alpha, 98 PNG correspondentes, inspeção dos recortes em terracota e preservação dos 80 artigos da REV01. A validação no endereço público é feita após a atualização. Som e vibração em iPhone físico por validar.

## Revisão pronta para publicação

Versão Sites 2, commit de alojamento `5fdad93a08b66361cd32bb44f9fef9668cd281a3`. O PNG e o WebP finais do ramen vegetariano têm tofu, verduras e ovo. Para confirmar o conteúdo servido, abrir o endereço acima e verificar se a abertura ocupa toda a largura e se a ementa inclui Sobremesas.
