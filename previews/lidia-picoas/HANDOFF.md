# Lídia Restaurante & Bar · Picoas

Branch de trabalho: `demo/lidia-picoas`. Projeto independente em `previews/lidia-picoas/`. A publicação prevista é `https://oracledigitalpt-design.github.io/liveon-engine-test./lidia-picoas/`.

## Fontes e âmbito

- Carta permanente ligada pelo [perfil UMAI](https://restaurants.umai.io/restaurants/lidia-restaurante), [PDF de duas páginas](https://umai-production-files.letsumai.com/uploads/venue/menu/2831/menu_lidia.pdf), edição de junho de 2026. A página portuguesa foi conferida visualmente para resolver conflitos com a página inglesa. Exemplo: tábua 25,90 € na página portuguesa.
- [Widget oficial](https://reservation.umai.io/en/widget/lidia-restaurante) validado por abertura, sem enviar reserva. O antigo Eatbu ligado no Linktree devolve 404.
- Instagram fornecido e identidade pública orientam o azul-petróleo, a luz de vela, os dourados e o jardim floral. Morada: Rua Martens Ferrão 32, Picoas, Lisboa. Telefone confirmado pelo Instagram e Restaurant Guru: +351 21 012 7524. Horários públicos divergem, pelo que a experiência encaminha para a confirmação no widget.
- Sobremesas e bebidas fora do PDF são apresentadas como referências públicas, sem preço e com disponibilidade a confirmar. Fontes: perfil UMAI, [Restaurant Guru](https://pt.restaurantguru.com/Lidia-Lisbon), [Tripadvisor](https://www.tripadvisor.pt/Restaurant_Review-g189158-d17711895-Reviews-Lidia_Restaurante_Bar-Lisbon_Lisbon_District_Central_Portugal.html) e [Wanderlog](https://wanderlog.com/place/details/748184). Sem preços estimados para estes itens. Os menus festivos não entram no catálogo.
- Fotografias ilustrativas e ambiente interpretado. O motor sensorial portátil é o do M Café, e o talão base é o módulo LIVEON Receipt do Take a Break adaptado ao fluxo estritamente demonstrativo.

## Estado funcional

- 33 artigos com preços transcritos da página PT do PDF, mais 11 referências de sobremesas e bar com preço sob consulta. Duas variantes de feta de +1,00 € integradas.
- `site/core/reservation.js` prepara data, hora preferida e dimensão do grupo na sessão, sem contactos pessoais. Encaminha `date` e `party_size`, parâmetros identificados no widget público. O link de teste abriu em português. A hora fica no resumo, que pode ser copiado, e é escolhida na UMAI conforme disponibilidade. A apresentação da disponibilidade e a conclusão são responsabilidade do widget.
- `site/core/film.js` liga três espaços fotografados e recortes culinários com o scroll. A sala e jardim vêm do perfil UMAI (imagens 33886 e 2831); a esplanada vem da [página Tripadvisor do Lídia](https://dynamic-media-cdn.tripadvisor.com/media/photo-o/33/a4/2b/44/lidia-restaurante-bar.jpg). O logótipo vem da configuração pública da UMAI.
- `originals/` guarda as cinco folhas dos pratos e do bar e o PNG do polvo da abertura. `assets.txt` identifica as células; `split-assets.sh` gera WebP com ImageMagick. Foram reaproveitados rúcula, cítrico, cappuccino e caipirinha do acervo LIVEON.
- Servir localmente com `python3 -m http.server 8170 -d site`. Endereço público independente `/liveon-engine-test./lidia-picoas/`. Sem integração de comanda ou envio de pedidos.

## REV02.1 — 1 janeiro 2027
- Telefone harmonizado com UMAI e Tripadvisor: +351 21 330 4946; morada postal 1050-160 conforme Tripadvisor e Waze (UMAI lista 1050-227, divergência a confirmar pela casa). Horário normal 12h–23h todos os dias conforme UMAI; horários especiais sujeitos a confirmação.
- Reserva: a hora é escolhida exclusivamente na UMAI; dia e número de pessoas são encaminhados. Não se promete pré-preenchimento da hora nem disponibilidade. Carrinho demonstrativo começa vazio em cada carregamento, mantendo seleção durante a visita. Cabeçalho sem duplicação e categorias fixas.
- 11 referências sem preços confirmados permanecem identificadas como complementares; nenhuma estimativa inventada. Acabamento dos pratos: contenção visual no catálogo, recortes originais ainda requerem revisão visual individual.
