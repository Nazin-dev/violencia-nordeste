# Violência letal no Nordeste

Trabalho final de Tópicos Especiais I (IFPI, Campus São Raimundo Nonato, 2026), de Nailton.

**Pergunta:** de 1999 a 2025, a violência letal cresceu mais no Nordeste do que no resto do Brasil?

**Página da história:** https://nazin-dev.github.io/violencia-nordeste/

## Abrir e rodar

[Abrir o notebook no Google Colab](https://colab.research.google.com/github/Nazin-dev/violencia-nordeste/blob/main/trabalho-final-nailton.ipynb) e usar **Ambiente de execução → Executar tudo**. O notebook usa a cópia dos dados deste repositório; não é preciso baixar nada das fontes.

## O que há aqui

- `index.html`: a página que conta a história (publicada pelo GitHub Pages).
- `graficos.js`: desenha os gráficos interativos da página com D3, a partir de `dados/graficos/`.
- `img/`: versão em imagem de cada gráfico, salva pelo notebook.
- `metodologia.md`: fontes, checagem, decisões e uso de IA.
- `trabalho-final-nailton.ipynb`: ficha, obtenção e checagem dos dados, análise, roteiro e os gráficos da página.
- `dados/graficos/`: a tabela de cada gráfico da página, em CSV.
- `dados/brutos/`: os arquivos como vieram das fontes oficiais.
- `dados/proveniencia.json`: para cada arquivo, o endereço (e a consulta, no TabNet e no SIDRA), a data e hora do download, o tamanho e a impressão digital SHA-256.
- `dados/sinesp_cvli_resumo.csv`: resumo do Sinesp por município, evento e ano (refeito pelo notebook a partir dos arquivos brutos).
- `dados/tabela_de_analise.csv`: a tabela de análise, uma linha por município e ano.

## Fontes

- **SIM, mortes por agressão (CID-10 X85–Y09):** Ministério da Saúde, DATASUS (TabNet).
- **População residente por município:** Ministério da Saúde (estimativas da RIPSA a partir do IBGE) e IBGE.
- **REGIC 2018, Regiões de Influência das Cidades:** IBGE.
- **Sinesp VDE:** Ministério da Justiça e Segurança Pública.
- **Malha dos municípios e dos estados (mapa):** IBGE, API de malhas.
- **Anuário Brasileiro de Segurança Pública 2026:** Fórum Brasileiro de Segurança Pública.

Os dados são públicos e pertencem a quem os publica; a cópia está aqui só para que o trabalho possa ser refeito. Endereços completos e datas de acesso estão em `dados/proveniencia.json` e no notebook.
