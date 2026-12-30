# Continuidade · Beach Pizza Cascais REV02

- Repositório `oracledigitalpt-design/liveon-engine-test.`, branch `refino/beach-pizza-rev02-ementa`, diretório `previews/beach-pizza/refinamento/`.
- Checkpoint anterior `a86b4fd35763b6263fbcddd447b9b1c43d3bc821`. O commit atual completa os quatro lotes de vinhos, bebidas e cafetaria e a associação de imagens a todos os itens.
- O pacote sobrepõe apenas a rota Beach Pizza durante `.github/workflows/pages.yml`. A sobreposição ocorre depois do empacotamento dos outros projetos.
- `site/menu-rev02.js` contém o inventário e a associação de imagens. `originais/` contém as folhas PNG. `split.py` recorta os atlas usando Pillow, NumPy e ImageMagick.
- Para validar, utilizar Chromium com Playwright e executar `node previews/beach-pizza/refinamento/qa.cjs <URL-com-barra-final>`. `BEACH_CHROMIUM` permite indicar o binário de um Chromium já instalado. `BEACH_QA_OUTPUT` é um diretório opcional para capturas. O teste cobre acesso pela abertura cinematográfica e pelo atalho, categorias, pesquisa, gesto horizontal, seleção, totais, simulação e resposta WebP das 101 imagens.
- Endereço público `https://oracledigitalpt-design.github.io/liveon-engine-test./beach-pizza/`. Após a publicação, confirmar `version.json` e repetir o teste de navegação no endereço público.

A revisão `beach-pizza-rev02-zoom-fix` aumenta o campo de pesquisa para o mínimo de 16 px e limpa a escala tátil quando o gesto é interrompido. O zoom manual continua disponível no catálogo.
