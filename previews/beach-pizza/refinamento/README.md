# Beach Pizza Cascais · Ementa REV02

A ementa da demonstração inclui 101 itens em 10 categorias. A fonte principal é a [carta de sala no TheFork](https://www.thefork.pt/restaurante/beach-pizza-cascais-r825031/menu), cruzada com a [carta de bebidas](https://cdn.website.dish.co/media/37/26/8357097/Menu-1.pdf) e o [menu de entrega](https://www.ubereats.com/pt/store/beach-pizza-cascais/85_Nl9wCQMacZxg4QJPKPQ). Nomes, ingredientes e valores mostrados seguem a carta de sala onde esses dados estão publicados. Os preços são indicativos.

Cada item aponta para uma imagem em `site/menu-rev02.js`. Os 11 atlas em `originais/` contêm nove imagens ilustrativas cada, exportadas para WebP com transparência em `site/menu-media/`. A experiência reaproveita o Pepperoni do projeto, o Espresso do lote genérico de Cafetaria e três ingredientes da abertura. As bebidas de marca são representadas pelo serviço e tipo de bebida, com embalagens ilustrativas. `split.py` permite repetir os recortes a partir dos originais.

O GitHub Pages aplica `site/` apenas a `dist/beach-pizza/`, após a cópia que produz o Maré Pizza. A base histórica fica em `previews/beach-pizza/`.
