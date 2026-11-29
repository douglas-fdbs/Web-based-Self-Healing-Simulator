# Registro do desenvolvimento assistido por IA (Equipe 3, Claude)

Registro factual do desenvolvimento, escrito para a comparação com o simulador da Equipe 2 (Gemini) no artigo. Reúne as fontes usadas, a sequência de pedidos da equipe e o que cada um produziu, as decisões da equipe, os erros do agente que a equipe ou os testes detectaram, as divergências encontradas no TCC e o estado atual do repositório. Estado em 29/11/2026.

## 1. Ferramenta e forma de trabalho

- **Agente:** Claude (Anthropic), pelo Claude Code em sessões na nuvem, com escrita no repositório `douglas-fdbs/Web-based-Self-Healing-Simulator` e leitura da pasta do projeto no Google Drive por conector.
- **Fluxo:** cada pedido do responsável pela equipe (Douglas) foi escrito em linguagem natural. O agente lia as fontes, escrevia e testava o código, registrava o que fez neste documento e publicava as alterações na branch `claude/sweet-bohr-yii6ud`. A equipe revisava e incorporava à `main` por pull request (PRs #1 a #6). O GitHub Pages publica a `main`.
- **Verificação antes de cada envio:** suíte `npm test` (25 testes), relatório de validação regenerado por script e navegação automatizada da interface (Playwright) nos temas claro e escuro, em 1440×900, 1366×768 e 390 px de largura.

## 2. Fontes usadas

| Fonte | Conteúdo usado |
|---|---|
| RODRIGUES (2015), TCC, versão pós-defesa revisão 3 (`fontes/`) | topologia final (Fig. 4.2), cabos, cargas, impedâncias, curtos, TCs, critérios e ajustes (Tabs. 4.1 a 4.13), estruturas (Fig. 4.5), datasets GOOSE (Tab. 5.1), ensaios (Cap. 5, Apêndices A a C), ANAFAS (Anexo A) e ajustes de campo (Anexo B) |
| Tarefa do Classroom (`fontes/`) | escopo do artigo e divisão das equipes |
| NOBRE (2013), TCC | critério de recomposição pela maior carga restabelecida e grupos de ajuste por contingência, adotados no TCC; dados da primeira topologia (Fig. 4.1), usados nas versões iniciais e removidos depois |
| VIEIRA (2015), TCC | conferência qualitativa da recomposição com falta na barra da SE AQZ |
| Pasta ARTIGO_REI (Drive) | planilha de cálculos do autor (`Planilha dos Calculos.xlsm`), arquivo de ajustes dos quatro SEL-751 do laboratório (`SDMT_Aquiraz Settings.rdb`), 13 relatórios do Sequenc da mala Conprove CE-6006, OAP 165/2013 da SE AQZ, estudos do ProteCAD e rascunho dos critérios de ajuste |
| Enel, ET nº 2078 (2022) e Enel CE, ET nº 135 (2018) | figura oficial do espaçador losangular (tutorial) e nomenclatura das estruturas (N1 = cruzeta normal, tangente) |
| Repositório da Equipe 2 (`pvictor25/self-healing-aquiraz-gemini`) | modelo de organização da interface (modos, painel, tutoriais, prancha das estruturas) e formato da pasta `fontes/` |

Como cada fonte chegou ao agente: na primeira rodada só os PDFs dos TCCs estavam no Drive; a pasta ARTIGO_REI foi enviada na segunda rodada, e a partir dela todos os valores foram conferidos com os arquivos originais do autor. Dois arquivos acima de cerca de 6 MB não puderam ser baixados pelo conector (relatórios de religamento de 7,2 MB e um artigo de 9,6 MB); os tempos de religamento foram conferidos com as tabelas de GOOSEs do Apêndice B do TCC. A ET 2078 está no site da Enel; o desenho oficial da N1 (desenho 031.042 do padrão PE-C 031) não está publicado pela distribuidora, só em cópias de terceiros, que não foram usadas.

## 3. Sequência de pedidos

| Rodada | Data | Pedido da equipe | Resultado | Commit |
|---|---|---|---|---|
| 1 | 29 e 30/10 | replicar em JavaScript, de forma didática, a rede de Aquiraz do TCC, com animação do fluxo e simulação de faltas, mantendo o foco do TCC (funções de proteção IEC 61850) | motor (rede, curto, fluxo, relés 50/51/79, GOOSE, 50BF, SRA), interface com diagrama animado, relatório de validação e testes | 413c2c3, 51fd321 |
| 2 | 30/10 | revisar a pasta ARTIGO_REI e corrigir o que faltasse | ajustes de 21S7, 21S1, 21I2 e RS7 pela planilha; 42 curtos da planilha; valores medidos nos 13 relatórios; tempo de processamento do relé calibrado em 13 ms; cinco ensaios fase-terra | 0926a56 |
| 3 | 30/10 | verificar se o simulador reproduz tudo o que o TCC defende | ensaios de sobrecorrente (Apêndice A) e de religamento (Apêndice B), qualidade da mensagem GOOSE, verificação automática dos critérios de coordenação, curvas IEEE; varredura de 384 faltas | 73e7224 |
| 4 | 30/10 | usar como base o que o TCC documenta como final e conferir tudo com o TCC e a planilha | base = Fig. 4.2 e Tab. 4.13; Anexo B como conjunto extra; RTCs e alcance de 21I4 corrigidos; Tab. 4.8 conferida | 9f77129 |
| 5 | 30/10 | verificar o critério de religamento do autor; o que o TCC faz e o site não; guia de uso | ciclo corrigido para o critério do autor; coordenogramas por alimentador, gráficos I × t, diagrama de tempos, famílias de curvas; `docs/GUIA_DE_USO.md` | 2d9d3c8 |
| 6 | 09/11 | tema claro e escuro; tabelas em janelas; comparar com a Equipe 2; remover a Fig. 4.1; link pelo GitHub | janelas flutuantes, tema, remoção da primeira topologia, GitHub Pages | d041048, d474304 |
| 7 | 28/11 | simplificar a interface comparando com a Equipe 2 (oito itens: menos poluição, sem "Fig./Tab." no site, PNG, sem sequência de eventos, correntes ligadas, velocidade 1x a 5x, manual em tópicos, casos e painel lateral) | versão com casos na barra e manual em tópicos | a9373a0 |
| 8 | 28/11 | versão anterior recusada; interface por modos como a da Equipe 2 ("Faltas base", painel só depois de iniciar a falta) | abas de modo, lobby só com o diagrama, painel *Informações técnicas* | aa70452 |
| 9 | 28/11 | nove correções: tela sem rolagem, chave de correntes, velocidade em opções, início só no play, passo a passo animado, painel com imagens, tutoriais só de ajuda, interruptor de tema, aparência | tela fixa, painel em cartões, religamento em serpentina, tutoriais em nove tópicos | 7734850 |
| 10 | 28/11 | por que as estruturas eram desenhos; buscar as imagens reais; pasta `fontes/` como a da Equipe 2 | recortes da figura do TCC, figura da ET 2078, `fontes/` com o TCC e a tarefa | f34e2c1 |
| 11 | 28/11 | figuras mais vivas, como a prancha da Equipe 2 | pranchas técnicas em SVG com cotas, selo e legenda | 88e39cb |
| 12 | 28/11 | revisar a documentação, confirmar os resultados, listar o que falta do TCC, excluir o que não é usado | conferência das DMGs pela reatância, lista do que fica fora, remoção de código sem uso | aae5061, 0d0dd01 |
| 13 | 29/11 | refazer os documentos com o estado atual | este registro, metodologia, guia, README e relatório de validação revisados | (este) |

Pedidos sem alteração de código (abertura dos PRs, perguntas sobre o andamento) não entram na tabela.

## 4. Decisões da equipe

- **Topologia e ajustes de base:** Fig. 4.2 e Tab. 4.13, que o TCC usa em todos os cálculos e ensaios. Os ajustes de campo do Anexo B ficaram como conjunto extra, e os do laboratório só nos ensaios (rodada 4).
- **Primeira topologia (Fig. 4.1, Nobre, 2013):** implementada na rodada 1 e removida na rodada 6.
- **Interface:** adotar a organização do simulador da Equipe 2 (rodadas 8 e 9) depois de recusar a versão da rodada 7. Os textos do site descrevem o conteúdo sem números de figuras e tabelas do TCC, porque o usuário nem sempre tem o TCC em mãos; a correspondência fica no guia de uso.
- **Estruturas:** mostrar as cotas do TCC em prancha técnica no estilo da Equipe 2, com a figura original do TCC disponível no painel (rodadas 10 e 11).
- **Repositório:** pasta `fontes/` no formato da Equipe 2; a pasta `docs/` manteve o nome para não quebrar links publicados.

## 5. Erros do agente e como foram detectados

| Rodada | Erro | Detecção | Correção |
|---|---|---|---|
| 1 a 4 | ciclo `1I+2T` dos religadores da SE lido como três aberturas, e não como três religamentos | a equipe pediu a verificação do critério do autor | rodada 5: o texto, os ensaios, o arquivo de ajustes do laboratório e a seção 5.8 confirmam quatro aberturas (50, 50, 51, 51) |
| 1 | ajustes de 21S7, 21S1, 21I2 e RS7 copiados de equipamentos equivalentes | o agente, ao receber a planilha do autor | rodada 2: valores da planilha |
| 1 | explicação do ensaio 5.7.3(a) por uma margem de menos de 1 ms | o agente, ao comparar com o relatório da mala | rodada 2: com o ajuste real de RL2 a margem vem do tempo de processamento do relé |
| 1 a 3 | RTCs provisórias de 21S7, 21S1 e 21I2 e alcance máximo de 21I4 até a SE AGF | o agente, na conferência pedida na rodada 4 | rodada 4: RTCs da aba de TCs da planilha e alcance até RS7 aberto, como na Fig. 4.6(d) |
| 7 | interface mais carregada do que a anterior | a equipe recusou ("só poluiu mais") | rodada 8: interface por modos |
| 8 | recursos retirados sem pedido (chave de correntes) e página com rolagem que escondia parte da rede | a equipe | rodada 9 |
| 9 | passo a passo descrevia o trip remoto do 50BF como falta de seletividade e um trip sem abertura (disjuntor travado) como abertura; coordenograma depois de um caso mostrava o caminho da rede já recomposta | o agente, nos testes da interface | rodada 9 |
| 9 | estruturas desenhadas a partir das cotas sem procurar as figuras oficiais | a equipe perguntou por que não havia a imagem do padrão | rodada 10 |
| 10 | afirmação de que commits tinham entrado no PR #5, já mergeado | o agente, ao consultar o PR na rodada 12 | os commits chegaram à `main` pelo PR #6, aberto pela equipe |

## 6. Divergências encontradas no TCC e nos arquivos do autor

| Onde | Divergência | Como o simulador trata |
|---|---|---|
| Fig. 4.2 x Tab. 4.5 | T9 com 3.664 m na figura e 4.114 m na tabela | 4.114 m, coerente com a impedância da Tab. 4.6 |
| Fig. 4.6(c) x Tab. 4.7 | Icc2F de 972,7 A na barra RL2, contra 907,7 A (= √3/2 · Icc3F) | Tab. 4.7 |
| Fig. 4.6(d) x Tab. 4.7 | IccFTm de 75,3 A na barra RS7, contra 75,6 A | Tab. 4.7 |
| Tab. 2.1 | curva IEEE moderadamente inversa com α = 2 e L = 0,18; a IEEE C37.112 dá α = 0,02 e L = 0,114 | coeficientes da norma |
| Tab. 4.13 | RL3 alimentado por 21I5 com `1I`, contra `2I` pelo critério, no Anexo B e no relé ensaiado | `2I`; nenhum resultado do TCC usa `1I` |
| Fig. 4.5 | no espaçador, as cotas de 130 e 400 mm até o mensageiro não fecham com 305 e 285 mm entre as fases | 305 e 285 mm, confirmados pela reatância da Tab. 4.4 |
| Seção 5.5 x Apêndice A | o texto diz que todas as atuações ficaram na margem; as tabelas marcam "Reprov." em pontos de RL1 e RL2 | explicado pelo processamento do relé e pela medição do pickup com rampa |
| Seção 5.6.2 x Apêndice B | o texto diz que AQZ não atuou nas faltas seguintes; a tabela de GOOSEs registra trip de AQZ também na segunda falta | o simulador reproduz a tabela |
| Seção 5.7.3(b) x relatório | 204 ms no texto, 214 ms no relatório (204,8 ms é do ensaio 5.7.3(a)) | comparação com o relatório |
| Seção 5.3.2 x arquivo de ajustes | 52ABF = Y e REMTRIP = VB002 no texto; o arquivo do laboratório tem 52ABF = N e REMTRIP = VB001 AND NOT VB002 | registrado |
| Seção 4.7.1 | RS5 (2,32) e RL4 (2,03) abaixo do múltiplo 2,4 de fase com o curto bifásico na barra remota | registrado na verificação de critérios |
| Tab. 4.8 | Icc/FS = 509 A nos alimentadores da SE AQZ, acima do primário de 500 A escolhido | registrado |
| Planilha, aba "SE AQZ" | 50/50N da barra em 4.707 A e 5.090 A e dial do 51N em 0,356, contra 4.079 A e 0,30 na Tab. 4.13 e no relé ensaiado | Tab. 4.13 |
| Anexo B | a coluna "Ajuste 50/50N (s)" traz correntes; os atrasos não são informados | 0,1 s nos alimentadores (OAP 165/2013) e os da Tab. 4.13 nos religadores de linha |

## 7. Comparação com o simulador da Equipe 2

Repositório `pvictor25/self-healing-aquiraz-gemini`, último commit consultado 1c4addc (11/11/2026). O site publicado é o `index.html` desse commit.

- **Funções IEC 61850.** O `index.html` não tem nenhuma ocorrência de GOOSE, 50BF ou seletividade lógica. Existe um módulo `simulacao/src/core/goose_simulator.js` na pasta de desenvolvimento, mas a página publicada não o usa. Por isso essas funções não podem ser comparadas entre as equipes por enquanto.
- **Independência.** O plano de implementação da Equipe 2 (`documentacao/PLANO_IMPLEMENTACAO_RECURSOS_SIMULADOR.md`, versão de 9/11) declara como objetivo incorporar os recursos do simulador da Equipe 3 e compara item a item as duas versões. A Equipe 3, por sua vez, adotou a organização da interface e o estilo das pranchas da Equipe 2 nas rodadas 8 a 11. O artigo precisa registrar o que cada equipe viu do trabalho da outra e quando.
- **Divergências do tutorial da Equipe 2 com o TCC:** transformadores de 15 MVA no texto e 25 MVA no diagrama; RL3 descrito como ligação com a SE Água Fria (no TCC ele liga T9 a T10, que vai à SE Eusébio); alimentador 3 com cabo CAA 4/0 AWG (o TCC dá CAA 266,8 MCM e CAA 1/0 AWG).
- **Prancha da N1 da Equipe 2:** o poste fica a cerca de 1,0 m da fase A e 0,2 m da fase B, e a cruzeta está deslocada; o TCC dá 900 mm e 300 mm, com a cruzeta centrada no poste. As distâncias entre fases (1,20, 0,60 e 1,80 m) estão certas.
- **Motor da página publicada (verificado em 9/11):** curto calculado só a partir da SE AQZ, curva IEC MI apenas, recomposição com chaves fixas por trecho.

Protocolo sugerido para a comparação, com as mesmas entradas para as duas equipes: erro relativo dos curtos da Tab. 4.7; acerto da recomposição da Fig. 4.3; reprodução dos ensaios do Cap. 5 em comportamento e em tempo (quando as duas tiverem GOOSE e 50BF); lista de funcionalidades; número de pedidos e de correções humanas; erros introduzidos pela IA e detectados pela equipe; separação entre cálculo e interface, testes e rastreabilidade dos dados até as tabelas de origem.

## 8. Estado atual

| Item | Situação |
|---|---|
| Código | 5.655 linhas de JavaScript e 570 de CSS, sem bibliotecas externas; motor independente da interface, executável no Node.js |
| Testes | 25 verificações automáticas (`npm test`), todas passando |
| Validação | `docs/VALIDACAO.md`, gerado do código: curtos da Tab. 4.7 com erro máximo de 0,061%, curtos da planilha com 0,0098%, Tab. 4.8 com 0,01%, ensaios a até 12 ms dos medidos, curvas do Apêndice A a até 1,74% |
| Interface | modos Faltas base, Inserção manual, Configurações e Tutoriais; painel *Informações técnicas* com Passo a passo, Informações da falta e Trecho da rede; janelas para diagrama de tempos, GOOSE, ajustes, coordenogramas, critérios e ensaios; exportação PNG; tema claro e escuro |
| Publicação | <https://douglas-fdbs.github.io/Web-based-Self-Healing-Simulator/> (GitHub Pages, branch `main`) e arquivo único gerado por `npm run build:standalone` |
| Documentos | `README.md`, `docs/GUIA_DE_USO.md`, `docs/METODOLOGIA.md` (modelos, premissas e o que fica fora), `docs/VALIDACAO.md`, este registro e `fontes/README.md` |

O que do TCC não foi implementado está em `docs/METODOLOGIA.md`, seção 9.
