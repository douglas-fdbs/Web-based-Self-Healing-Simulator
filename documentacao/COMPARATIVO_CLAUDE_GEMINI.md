# Comparativo técnico: simulador do Gemini × simulador do Claude

Material de apoio ao artigo. Data das medições: 30/11/2026.

- **Gemini** (Equipe 2): <https://pvictor25.github.io/self-healing-aquiraz-gemini/>, commit 07ebc17 (30/11).
- **Claude** (Equipe 3, este repositório): commit 7cc59fb (30/11, rodada 15). As medições do site na seção 6.1 são da versão anterior (1c59c3c, antes das rodadas 14 e 15).
- **Referência sem IA:** valores publicados no TCC de Rodrigues (2015) e na planilha de cálculos do autor.

Organização do texto conforme a estrutura do professor: primeiro o protocolo, depois os indicadores técnicos na ordem dele (principal, carga, manobras, tempo, violações, variabilidade, robustez) e por fim os indicadores de produto (tamanho, carga da página). A seção 9 separa o que foi medido do que é interpretação.

---

## 1. Protocolo

| Item | Valor usado nos dois simuladores |
|---|---|
| Cenários | 16 faltas, uma no fim de cada trecho T1 a T16 (barra da Tab. 4.7) |
| Tipo e regime | trifásica (3F), permanente, Rf = 0 |
| Esquema | seletividade lógica (GOOSE) ligada, 50BF desligado |
| Topologia inicial | rede normal da Fig. 4.2 (RL1 a RL4 abertos) |
| Execução | Playwright + Chromium, mesma máquina; motor do Claude também em Node |
| Coleta no Gemini | `selectFaultTypeAndApply(seg,'3F')`, `startSimulation()`, espera `simState === 'completed'`, leitura de `computeSegmentCurrentFlows().byZone` e do painel |
| Coleta no Claude | `AQZ.reset()` antes de cada caso, aplicação da falta e leitura do resultado do motor |

Antes da varredura, os dados de entrada das duas equipes foram comparados valor a valor (Tab. 4.6, Tab. 4.13, fontes, I_base, tempos mortos, ciclos de religamento, GOOSE 3 ms, BFD 200 ms, disjuntor 50 ms). Há duas diferenças:

| Dado | Gemini | Claude | TCC |
|---|---|---|---|
| Z0 de T2 | 0,9701 | 0,9698 | 0,9698 (Tab. 4.6) |
| RS7 (fase) | 416 A, dial 0,05, 50 em 977 A / 0,02 s, 1I, 13 s | 513 A, 50 em 1.262,1 A / 0,05 s, 3I, 11 s | Tab. 4.13 não traz RS7; o Claude usa a planilha do autor |

O Claude também foi ajustada nesta rodada para usar o mesmo ponto de falta (fim do trecho), o mesmo caso permanente em T2 e a mesma escolha de tipo e regime das faltas base que o Gemini.

---

## 2. Critérios de modelagem: onde batem e onde divergem

| Critério | Gemini | Claude | Quem segue o TCC |
|---|---|---|---|
| Curto-circuito (Thévenin, componentes simétricas) | igual | igual | ambos nos trechos alimentados pela SE AQZ |
| Fonte usada no cálculo do curto | sempre o caminho a partir da SE AQZ, na topologia de alcance máximo | a topologia real no instante da falta (AQZ, ESB ou AGF) | Claude: na rede normal T3, T4, T7, T10, T11, T15 e T16 são alimentados por ESB ou AGF |
| Curvas 51 (IEC) e 50 | iguais | iguais | ambos |
| Processamento do relé | 13 ms somado a todos os elementos | 0 ms na simulação livre; 13 ms nos ensaios do Cap. 5, só nos elementos 50 e no 50BF | Claude: nos relatórios de ensaio os tempos do 51 coincidem com a curva em ±11 ms, sem os 13 ms |
| Abertura do disjuntor | 50 ms | 50 ms | ambos |
| Religamento (ciclos e tempos mortos) | igual | igual | ambos |
| Seletividade lógica e 50BF | SL ligada por padrão, 50BF opcional | ambos opcionais, convencional por padrão | não decide (escolha de interface) |
| Instantâneo da proteção de barramento (01Z1/01Z2, 4.079 A) | sempre habilitado no coordenograma | bloqueado no esquema convencional, habilitado no IEC 61850 | Claude: seção 3.3.2 do TCC (bloqueado no esquema tradicional) |
| Recomposição (SRA) | plano fixo por trecho (chaves de isolamento e de socorro) | busca as manobras e verifica ampacidade e pickup de cada trecho energizado | Claude: a Fig. 4.3 e o critério de carregamento do TCC exigem a verificação |

---

## 3. Resultados por cenário

Correntes em A, tempos em ms (primeira abertura), carga em A (total da rede: 1.267 A).

| Trecho | Icc 3F (Claude / Gemini) | Relé que atua (Claude / Gemini) | 1ª abertura (Claude / Gemini) | Manobras do SRA (Claude / Gemini) | Carga sem suprimento (Claude / Gemini) | Violação no Gemini |
|---|---|---|---|---|---|---|
| T1 | 2.622 / 2.622 | 21I7 51 / 21I7 51 | 912 / 925 | RS1 abre, RL1 fecha / igual | 23 / 23 | |
| T2 | 2.231 / 2.231 | RS1 51 / RS1 51 | 252 / 265 | nenhuma / nenhuma | 57 / 57 | |
| T3 | 5.833 (ESB) / 1.816 | RS3 50 / RS3 50 | 60 / 73 | nenhuma / nenhuma | 75 / 75 | curto pela fonte errada |
| T4 | 8.171 (ESB) / 1.658 | 21S7 50 / RS3 50 | 150 / 73 | RS3 abre, RL1 fecha / igual | 105 / 105 | curto e relé pela fonte errada |
| T5 | 2.575 / 2.575 | 21I6 51 / 21I6 51 | 933 / 946 | RS2 abre, RL2 fecha / igual | 21 / 21 | |
| T6 | 2.071 / 2.071 | RS2 51 / RS2 51 | 272 / 285 | nenhuma / nenhuma | 106 / 106 | |
| T7 | 5.451 (ESB) / 1.640 | 21S1 50 / RS4 51 | 150 / 384 | nenhuma / nenhuma | 155 / 155 | painel indica RS4, mas quem fica aberto é 21S1 |
| T8 | 4.715 / 4.715 | 21I5 50 / 21I5 50 | 150 / 163 | RS4 abre, RL3 fecha / igual | 83 / 83 | |
| T9 | 2.146 / 2.146 | RS4 51 / RS4 51 | 282 / 295 | nenhuma / nenhuma | 62 / 62 | |
| T10 | 5.451 (ESB) / 1.209 | 21S1 50 / RS4 51 | 150 / 539 | nenhuma / nenhuma | 155 / 155 | idem T7 |
| T11 | 8.171 (ESB) / 1.123 | 21S1 50 / RS4 51 | 150 / 590 | nenhuma / RL2 fecha | 155 / 0 | **RL2 religa a zona em falta**: 1.123 A em T5, T6, T7, T10 (ampacidade 242 A) e T11 |
| T12 | 1.621 / 1.621 | 21I4 51 / 21I4 51 | 1.734 / 1.747 | RS5 e RS6 abrem, RL4 fecha (só T14) / RS5 abre, RL4 fecha (T13 e T14) | 168 / 126 | **T16 com 454 A, cabo de 438 A** (+3,7%) |
| T13 | 1.375 / 1.375 | RS5 51 / RS5 51 | 452 / 465 | RS6 abre, RL4 fecha / igual | 42 / 42 | |
| T14 | 1.375 / 1.375 | RS6 51 / RS6 51 | 392 / 405 | nenhuma / nenhuma | 77 / 77 | |
| T15 | 1.728 (AGF) / 977 | RS7 50 / RS7 50 | 100 / 83 | nenhuma / nenhuma | 89 / 89 | curto pela fonte errada; ajuste de RS7 diferente |
| T16 | 6.011 (AGF) / 690 | 21I2 50 / RS7 51 | 150 / 1.087 | RS7 abre, RL4 fecha / igual | 246 / 246 | curto e relé pela fonte errada |

Resumo da tabela:

- Nos 9 trechos alimentados pela SE AQZ (T1, T2, T5, T6, T8, T9, T12, T13, T14), Icc, relé, elemento e número de aberturas coincidem; o Gemini fica sempre 13 ms acima (processamento do relé).
- Nos 7 trechos alimentados por ESB ou AGF, o Gemini calcula o curto pelo caminho de AQZ. Em 4 deles (T4, T7, T10, T16) isso muda o relé que atua; em T7, T10 e T11 o painel aponta RS4 e o estado final mostra 21S1 aberto e RS4 fechado.
- O Claude reproduz as 42 barras da planilha do autor com erro máximo de 0,0098% e as 18 barras da Tab. 4.7 com 0,061% (VALIDACAO.md, seções 1 e 2).

---

## 4. Indicadores técnicos (estrutura do professor)

### 4.1 Indicador principal: cenários com plano de restauração viável

Viável = o plano final não energiza a zona em falta e não deixa nenhum trecho acima da ampacidade.

| | Claude | Gemini |
|---|---|---|
| Planos viáveis | **16/16** | **14/16** (falha em T11 e T12) |
| Cenários com curto e relé coerentes com a fonte real | 16/16 | 9/16 em Icc; 12/16 no relé que atua |

### 4.2 Fração de carga atendida ao fim de cada cenário

| | Claude | Gemini |
|---|---|---|
| Carga sem suprimento, soma dos 16 cenários | 1.619 A | 1.422 A |
| Fração média atendida | 92,0% | 93,0% |
| Cenários com a mesma carga sem suprimento | 14/16 | 14/16 |

A diferença de 197 A a favor do Gemini vem inteira de T11 (155 A) e T12 (42 A), que são justamente os planos inviáveis. Nos outros 14 cenários a carga sem suprimento é a mesma nos dois.

### 4.3 Número de manobras do SRA

| | Claude | Gemini |
|---|---|---|
| Manobras na soma dos 16 cenários (sem contar as aberturas da proteção) | 15 | 15 |
| Diferenças | T12: 3 (abre RS5 e RS6, fecha RL4); T11: nenhuma | T12: 2 (abre RS5, fecha RL4); T11: 1 (fecha RL2, inválida) |

A manobra extra do Claude em T12 (abrir RS6) é o que mantém T16 dentro da ampacidade. Em T7, T10 e T11 o Gemini termina com 21S1 aberto sem que o painel atribua essa abertura à proteção ou ao SRA; ela não entrou na contagem.

### 4.4 Tempo de cálculo e latência

| Medida | Claude | Gemini |
|---|---|---|
| Cálculo do cenário (motor) | 1,5 a 14,2 ms (mediana 4,1 ms; Node) | 2,2 a 8,1 ms (`startSimulation`, navegador) |
| Aplicação da falta pela interface | 15 a 45 ms | não separável do cálculo |
| Duração da animação a 1x, casos T1, T2, T5, T8, T12, T16 | 51,2; 21,8; 52,0; 42,5; 62,0; 35,5 s | 32,1; 23,1; 32,2; 30,0; 33,4; 10,5 s |
| Duração simulada da sequência (Claude) | 37,6; 22,8; 37,7; 35,3; 41,9; 34,8 s | não exposta |

As animações não medem desempenho: ambas reproduzem tempos mortos de 10 a 13 s. No Gemini a duração a 1x fica perto da soma dos tempos mortos (T1: 3 × 10 s, 32,1 s no total; T16, sem religamento: 10,5 s). No Claude a sequência simulada já é mais longa (inclui as etapas de comunicação e de recomposição) e a reprodução acrescenta pausas didáticas entre as etapas. O tempo de cálculo dos dois está na faixa de milissegundos e não distingue os simuladores.

### 4.5 Violações em propostas brutas × planos aceitos

| | Claude | Gemini |
|---|---|---|
| Propostas brutas com violação | T12 (fechar RL4 com T13 e T14 levaria T16 a 454 A) | não há etapa de verificação |
| Planos aceitos com violação | 0 | 2 (T11, T12) |

O Claude descarta a proposta de T12 e recompõe só T14; o Gemini executa o plano fixo sem conferir.

### 4.6 Variabilidade

Os dois motores são determinísticos: as mesmas entradas dão os mesmos estados e correntes. Nas 5 repetições de carregamento e nas reexecuções da varredura, só os tempos de relógio variaram (alguns milissegundos). A variabilidade relevante para o artigo é a do processo de desenvolvimento assistido por IA, que estes dados não medem.

### 4.7 Robustez

| Teste | Claude | Gemini |
|---|---|---|
| Faltas alimentadas por fontes que não a SE AQZ | coerentes | correntes e relés da configuração de alcance máximo |
| Zona em falta sem chave interna (T7, T10, T11) | não religa | religa em T11 |
| Recomposição perto do limite térmico (T12) | respeita | excede |
| Testes automáticos | 29 (`npm test`): curtos, recomposição, ensaios do Cap. 5, tradução | nenhum caso de teste encontrado em `validation_tests.js` |

---

## 5. Comparação com a referência sem IA (TCC)

| Grandeza | Claude | Gemini |
|---|---|---|
| Tab. 4.7 (18 barras, 4 tipos de falta) | erro máximo 0,061% | coincide nos trechos de AQZ (mesmas impedâncias e mesmo método) |
| Planilha do autor, barras de ESB e AGF | erro máximo 0,0098% (42 barras) | não reproduz (usa o caminho de AQZ) |
| Fig. 4.3 (falta em T1) | reproduz: abre RS1, fecha RL1, 23 A sem suprimento | reproduz |
| Ensaios do Cap. 5 (mala de testes) | pontos de curva com erro máximo de 1,74%; tempo definido até 10 ms | não modelados como ensaio |

---

## 6. Produto: tamanho, carga e recursos

### 6.1 Carregamento da página (média de 5 cargas, Chromium, cache vazio)

| Medida | Claude (local, 7cc59fb) | Gemini (local) | Claude (site, 1c59c3c) | Gemini (site) |
|---|---|---|---|---|
| DOMContentLoaded | 287 ms | 84 ms | 730 ms | 617 ms |
| load | 459 ms | 93 ms | 824 ms | 625 ms |
| Requisições | 26 | 14 | 22 | 14 |
| Peso transferido | 533 KiB | 656 KiB | 449 KiB | 656 KiB |
| JavaScript | 372 KiB | 489 KiB | 322 KiB | 489 KiB |
| Heap JS após carregar | 1,9 MiB | 1,9 MiB | 1,9 MiB | 1,9 MiB |

- Os dicionários de tradução (287 KB) passaram a ser baixados só ao trocar de idioma. Antes disso a página local pesava 813 KiB com 30 requisições.
- O Claude transfere menos bytes e ainda assim termina o carregamento depois: são 26 scripts separados, e a interface é montada no DOMContentLoaded. É uma hipótese plausível, não medida em separado.
- As medidas do site dependem da rede no momento e servem só como ordem de grandeza.

### 6.2 Código e repositório

| Medida | Claude | Gemini |
|---|---|---|
| Arquivos versionados | 54 | 42 |
| JavaScript | 10.670 linhas (3.286 são dicionários) | 12.209 linhas em 22 arquivos (inclui `simulacao/src`, que a página não usa) |
| CSS | 653 linhas | 4.369 linhas em 3 arquivos |
| HTML | 76 linhas | 1.360 linhas |
| Markdown | 1.316 linhas | 547 linhas |
| Commits | 29 (29/10 a 30/11) | 7 (04/11 a 30/11) |
| Testes automáticos | 29 | nenhum caso de teste encontrado em `validation_tests.js` |
| Idiomas | 5 (PT, EN e ES completos; DE e ZH na interface e no tutorial) | 2 (PT, EN) |

Contagens do Claude no commit 7cc59fb, antes da inclusão deste documento.

### 6.3 Recursos

Recursos comuns: inserção manual de faltas, tipos 3F/2F/FT/FTm, permanente ou temporária, seletividade lógica, 50BF, tutorial com Pular, idiomas, exportação CSV e .zip, coordenograma, painel de informações técnicas em três abas.

Conferidos só no Claude: ensaios do Cap. 5 com comparação aos relatórios, perda de subestação e falta na barra como casos prontos, verificação de ampacidade no SRA, arquivo único para envio, relatório de validação gerado a partir do código.

No Gemini: folha de estilos bem maior (4.369 linhas) e menos requisições na carga. Os recursos do Gemini não foram inventariados por completo; a lista acima cobre só o que foi conferido.

---

## 7. Sugestão de tabelas e figuras para o artigo

- **Tabela 2 (cenários e métricas):** seção 3 resumida (trecho, Icc, relé, manobras, carga sem suprimento), com a referência do TCC numa coluna.
- **Tabela 3 (falhas e rejeições):** seção 4.5 mais as linhas com violação da seção 3 (T11, T12 e as 7 faltas com curto pela fonte errada).
- **Figura de resultados técnicos:** barras da carga atendida por cenário nos dois simuladores, marcando os planos inviáveis.
- **Indicador principal no resumo:** 16/16 contra 14/16 planos viáveis.

---

## 8. Limitações

- Comparação só em simulação; nenhum resultado foi conferido em campo ou em hardware além dos relatórios de ensaio do TCC.
- Apenas faltas 3F permanentes no fim do trecho. FT, FTm e faltas temporárias foram verificadas pontualmente, não varridas.
- O simulador do Gemini ainda está em desenvolvimento (7 commits; o último em 30/11). Os números valem para o commit 07ebc17.
- Não há avaliação educacional: a estrutura do professor pede participantes, pré e pós-teste e rubrica, que não existem.
- Os dois simuladores foram feitos por equipes diferentes com prompts diferentes. As diferenças não podem ser atribuídas só ao modelo (Gemini ou Claude).

---

## 9. Evidência × interpretação

**Medido:** todas as correntes, relés, tempos, manobras, cargas, violações, tempos de cálculo, durações de animação, pesos de página, contagens de linhas e de commits deste documento.

**Interpretação (marcar como tal no artigo):**

- As violações do Gemini vêm de duas escolhas de modelagem (curto sempre por AQZ; plano fixo sem verificar ampacidade). Com os mesmos dados de entrada, os cálculos coincidem com os do Claude onde essas escolhas não pesam.
- A verificação de restrições antes de executar um plano ("proposta bruta × plano aceito") foi o que separou 16/16 de 14/16. Isso apoia o argumento do artigo de que a IA precisa de uma camada de validação determinística.
- O tempo de cálculo não diferencia os simuladores; o carregamento da página é pior no Claude apesar do peso menor.
