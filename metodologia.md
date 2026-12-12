# Metodologia

**Trabalho:** A violência letal no Nordeste foi para o interior: +176% nas cidades pequenas, +11% nas capitais
**Autor:** Nailton · Tópicos Especiais I, IFPI/SRN, 2026.2
**Página:** https://nazin-dev.github.io/violencia-nordeste/

## Pergunta e hipóteses
- **Pergunta:** de 1999 a 2025, a violência letal cresceu mais no Nordeste do que no resto do Brasil?
- **Hipótese 1:** de 2018 a 2025, a taxa de mortes por agressão, na média móvel de 3 anos, cresceu mais, em porcentagem, no Nordeste do que no resto do Brasil. *A contrariaria:* o Nordeste crescer, em porcentagem, igual ou menos que o resto do Brasil.
- **Hipótese 2:** dentro do Nordeste, do primeiro (1999–2001) para o último valor da média móvel de 3 anos (2023–2025), a taxa cresceu mais, em porcentagem, nas metrópoles e capitais regionais do que nos outros dois grupos de cidades da REGIC 2018. *A contrariaria:* algum dos outros dois grupos crescer, em porcentagem, igual ou mais.

## Fontes
| Base | Órgão | Endereço do arquivo | Baixada em |
|---|---|---|---|
| SIM, mortes por agressão (CID-10 X85–Y09), por município de ocorrência, 1999 a 2025 | Ministério da Saúde (DATASUS) | http://tabnet.datasus.gov.br/cgi/tabcgi.exe?sim/cnv/ext10br.def (Linha = Município; Conteúdo = Óbitos p/Ocorrência; Grupo CID-10 = Agressões; um arquivo por ano) | 06/12/2026 |
| População residente por município, 2000 a 2025 (estimativas da RIPSA) | Ministério da Saúde | http://tabnet.datasus.gov.br/cgi/tabcgi.exe?ibge/cnv/popsvs2024br.def | 06/12/2026 |
| População residente por município, 1999 (estimativa do IBGE) | Ministério da Saúde (TabNet) | http://tabnet.datasus.gov.br/cgi/tabcgi.exe?ibge/cnv/popbr.def | 06/12/2026 |
| REGIC 2018, hierarquia de cada município | IBGE | https://geoftp.ibge.gov.br/organizacao_do_territorio/divisao_regional/regioes_de_influencia_das_cidades/Regioes_de_influencia_das_cidades_2018_Resultados_definitivos/base_tabular/REGIC2018_Municipios_Hierarquia_e_regiao.xlsx | 06/12/2026 |
| Sinesp VDE, vítimas de CVLI por município, 2015 a 2025 (só conferência) | Ministério da Justiça e Segurança Pública | https://www.gov.br/mj/pt-br/assuntos/sua-seguranca/seguranca-publica/estatistica/download/dnsp-base-de-dados/bancovde-2015.xlsx/@@download/file (troque o ano) | 06/12/2026 |
| Anuário Brasileiro de Segurança Pública 2026, Tabela 01 (conferência do Sinesp) | Fórum Brasileiro de Segurança Pública | https://forumseguranca.org.br/wp-content/uploads/2026/07/anuario-2026.xlsx | 07/12/2026 |
| Malha dos municípios e dos estados do Nordeste (mapa) | IBGE | https://servicodados.ibge.gov.br/api/v3/malhas/regioes/2?formato=application/vnd.geo%2Bjson&qualidade=intermediaria&intrarregiao=municipio (e `intrarregiao=UF`) | 12/12/2026 |

A consulta exata de cada arquivo, com o tamanho e a impressão digital SHA-256, está em [`dados/proveniencia.json`](dados/proveniencia.json). Os arquivos brutos estão em [`dados/brutos/`](dados/brutos/).

## Checagem
- **O que é uma linha:** na tabela de análise, um município num ano (150.327 linhas). No SIM, um município de ocorrência num ano com pelo menos uma morte; na população, um município num ano.
- **Cobertura (anos, lugares):** 1999 a 2025, todos os municípios do Brasil; 1.794 no Nordeste. SIM com dados finais até 2024 e 2025 preliminar (extração de 28/07/2026).
- **Ausentes:** nenhuma célula vazia. Municípios sem morte no ano não aparecem no SIM e entram com zero. Mortes em "município ignorado": de 0 a 38 por ano (no máximo 0,08% do total), fora da análise por não terem município.
- **Um total conferido com a fonte:** no SIM, a soma dos municípios mais "município ignorado" é igual ao total publicado pelo TabNet nos 27 anos. Na população, a soma do Brasil em 2024 e 2025 é igual à estimativa publicada pelo IBGE. O Sinesp fica 0,5% acima do Anuário 2026 no Brasil, e nenhum estado do Nordeste difere mais de 0,6%.
- **Problema encontrado nos dados e o que fiz com ele:** a população do IBGE tem um degrau em 2022 (a estimativa de 2021, de 213,3 milhões, partia do Censo 2010; o Censo 2022 contou 203,1 milhões), o que mudaria a taxa sem mudança nas mortes; e o IBGE não publica população municipal de 1999 nem de 2023. Usei a série do Ministério da Saúde (RIPSA), refeita de 2000 a 2025 com o mesmo método, e a estimativa do IBGE no TabNet para 1999. O portal de dados abertos do Ministério da Justiça (dados.mj.gov.br) não carregou em 03/12 e 06/12/2026 e depois deixou de existir; o Sinesp veio da página do Ministério no gov.br.

## Decisões
- **Unidade de análise e recorte:** o município, em cada ano, de 1999 a 2025. Os municípios são somados no Nordeste, no resto do Brasil (Brasil menos Nordeste) e nos três grupos da REGIC 2018 dentro do Nordeste: metrópoles e capitais regionais (95), centros sub-regionais e de zona (237) e centros locais (1.462). A chave entre as bases é o código do município (6 dígitos) e o ano; o Sinesp, sem código, foi cruzado pelo nome e pela UF, com cinco nomes corrigidos à mão.
- **Indicador:** mortes por agressão (SIM, por local de ocorrência) ÷ população × 100 mil; unidade: mortes por 100 mil habitantes. A taxa de um grupo é a soma das mortes ÷ a soma das populações (cada pessoa pesa igual). Ano a ano, com média móvel de 3 anos: a taxa de cada ano é a soma das mortes dos 3 anos que terminam nele ÷ a soma das populações desses 3 anos (2001 = 1999–2001; 2025 = 2023–2025), para tirar a oscilação de um ano para o outro, como orientou o professor.
- **Medida de localização e de dispersão, e por quê:** para descrever os municípios, mediana (19,3) e intervalo interquartil (9,7 a 32,8), na taxa de 2023–2025, porque a distribuição tem cauda à direita (assimetria 1,3) e a média (23,1) é puxada por ela. As hipóteses usam a taxa agregada.
- **Valores atípicos:** 50 municípios (2,8%) passam de 67,5 por 100 mil (Q3 + 1,5 × IQR) em 2023–2025. São cidades muito pequenas, onde poucas mortes fazem a taxa subir (o maior é Monte das Gameleiras, RN, com 2,3 mil habitantes e 9 mortes em três anos), e cidades médias com violência alta (Itarema e Amontada, CE). Ficaram na tabela; sem eles, a média cairia de 23,1 para 21,4 e a mediana de 19,3 para 18,6.
- **Mapa:** cada município com a taxa dos 3 anos somados, em faixas fixas iguais nos dois mapas (zero, até 10, 10 a 20, 20 a 40, 40 a 60, 60 ou mais). Fernando de Noronha fica fora do quadro.

## Resultado
- **Hipótese 1: contrariada.** Média móvel de 2016–2018 a 2023–2025: Nordeste 44,9 → 31,1 (−30,8%); resto do Brasil 23,6 → 14,0 (−40,5%). A taxa caiu nos dois; o Nordeste caiu mais devagar.
- **Hipótese 2: contrariada.** De 1999–2001 a 2023–2025: metrópoles e capitais regionais 33,1 → 36,8 (+11%); centros sub-regionais e de zona 13,1 → 30,0 (+129%); centros locais 9,2 → 25,3 (+176%).
- **O que os dados não permitem concluir:** por que o interior cresceu mais (relação não é causa); se o crime aconteceu na cidade da morte (o SIM conta pelo local da morte); se as cidades tinham em 1999 o papel que a REGIC lhes dá em 2018; se a queda recente vai continuar. 2025 é preliminar.

## Como refazer
1. Abra [`trabalho-final-nailton.ipynb`](trabalho-final-nailton.ipynb) no Colab ([link direto](https://colab.research.google.com/github/Nazin-dev/violencia-nordeste/blob/main/trabalho-final-nailton.ipynb)) e use **Ambiente de execução → Executar tudo**.
2. O notebook usa a cópia das bases deste repositório e confere a impressão digital de cada arquivo; se a cópia não estiver disponível, baixa das fontes oficiais nos endereços acima. Ele refaz a tabela de análise, todos os números e as tabelas de cada gráfico (`dados/graficos/`). A página desenha os gráficos a partir dessas tabelas com a biblioteca D3 (`graficos.js`); o notebook também salva uma versão em imagem de cada gráfico (`img/`).

## Uso de IA
**São meus:** a motivação, o tema, a pergunta, o público e o recorte; a ideia de comparar o Nordeste com o resto do Brasil e de olhar a diferença entre capitais e interior; e todas as escolhas entre as opções apresentadas: a comparação ano a ano, o indicador, grupos de cidades, gráficos, achados e a ideia central do roteiro.

**Do Claude (Anthropic):** pesquisou as bases de dados (DATASUS, IBGE, Sinesp) e as regras de cada etapa; apresentou opções, com uma recomendação, para eu decidir; escreveu e conferiu o código do notebook e dos gráficos; e redigiu os registros e os textos da página a partir das minhas respostas e decisões.

A responsabilidade pelo conteúdo é minha.
