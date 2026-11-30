# Registro do desenvolvimento assistido por IA (Equipe 3, Claude)

Registro factual do desenvolvimento, escrito para a comparação com o simulador da Equipe 2 (Gemini) no artigo. As seções 1 a 8 resumem o estado em 29/11/2026: fontes, sequência de pedidos, decisões da equipe, erros do agente, divergências do TCC, comparação com a Equipe 2 e estado do repositório. A seção 9 guarda o registro detalhado de cada rodada, feito ao fim dela.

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
| 5 | 30/10 | verificar o critério de religamento do autor; o que o TCC faz e o site não; guia de uso | ciclo corrigido para o critério do autor; coordenogramas por alimentador, gráficos I × t, diagrama de tempos, famílias de curvas; `documentacao/GUIA_DE_USO.md` | 2d9d3c8 |
| 6 | 09/11 | tema claro e escuro; tabelas em janelas; comparar com a Equipe 2; remover a Fig. 4.1; link pelo GitHub | janelas flutuantes, tema, remoção da primeira topologia, GitHub Pages | d041048, d474304 |
| 7 | 28/11 | simplificar a interface comparando com a Equipe 2 (oito itens: menos poluição, sem "Fig./Tab." no site, PNG, sem sequência de eventos, correntes ligadas, velocidade 1x a 5x, manual em tópicos, casos e painel lateral) | versão com casos na barra e manual em tópicos | a9373a0 |
| 8 | 28/11 | versão anterior recusada; interface por modos como a da Equipe 2 ("Faltas base", painel só depois de iniciar a falta) | abas de modo, lobby só com o diagrama, painel *Informações técnicas* | aa70452 |
| 9 | 28/11 | nove correções: tela sem rolagem, chave de correntes, velocidade em opções, início só no play, passo a passo animado, painel com imagens, tutoriais só de ajuda, interruptor de tema, aparência | tela fixa, painel em cartões, religamento em serpentina, tutoriais em nove tópicos | 7734850 |
| 10 | 28/11 | por que as estruturas eram desenhos; buscar as imagens reais; pasta `fontes/` como a da Equipe 2 | recortes da figura do TCC, figura da ET 2078, `fontes/` com o TCC e a tarefa | f34e2c1 |
| 11 | 28/11 | figuras mais vivas, como a prancha da Equipe 2 | pranchas técnicas em SVG com cotas, selo e legenda | 88e39cb |
| 12 | 28/11 | revisar a documentação, confirmar os resultados, listar o que falta do TCC, excluir o que não é usado | conferência das DMGs pela reatância, lista do que fica fora, remoção de código sem uso | aae5061, 0d0dd01 |
| 13 | 29/11 | refazer os documentos com o estado atual | registro, metodologia, guia e README revisados | 4367c8e, 0f446e6 |
| 14 | 30/11 | trazer as novidades da versão de 30/11 da Equipe 2: idiomas, botão do TCC, tutorial guiado com Pular, início em Inserção manual, mudanças no painel e no coordenograma, exportação CSV e .zip, animações e novas configurações | tradução PT/EN/ES (DE e ZH na interface), unidades métricas ou inglesas, tutorial guiado, coordenograma com ponto de operação e leitura com o mouse, pílulas e anel nas mensagens GOOSE, exportação CSV e .zip, ritmo didático ou tempo real, tamanho das fontes | 7fe07ec |
| 15 | 30/11 | idioma no tutorial; tirar o diagrama de tempos do Passo a passo e aproximar o painel do da Equipe 2; repositório no formato da Equipe 2 com README curto e o site; conferir se os critérios das duas simulações batem para o comparativo do artigo; depois, pôr o comparativo no repositório chamando os simuladores de Claude e Gemini | globo de idioma no tutorial (com alemão e chinês), painel em cartões no estilo da Equipe 2, `assets/` e `documentacao/`, faltas base no fim do trecho com tipo e regime, dicionários sob demanda, `documentacao/COMPARATIVO_CLAUDE_GEMINI.md` | c605edf, 7cc59fb e seguinte |
| 16 | 30/11 | refazer Informações da falta e Trecho da rede exatamente como no simulador da Equipe 2: curva do relé em Informações da falta, coordenograma do alimentador (fase e neutro, com Ref. FT) de volta em Trecho da rede | Proteção e curva TCC com um relé só; Coordenograma do alimentador com Ref. 3F e Ref. FT, relé atuante, tabela e margem da retaguarda; cartão Automação (SRA) | ba1e3a1, a22ad16 |
| 17 | 30/11 | menus Proteção e de regime na barra, como no simulador da Equipe 2, com os outros idiomas; com o 50BF ligado, mostrar a falha de disjuntor no lugar do ciclo 79 | menu Proteção (SL, SRA, falha de disjuntor 50BF) e menu do regime (permanente ou temporária no 1º, 2º ou 3º religamento); 50BF do menu trava o disjuntor do relé que atua e o Passo a passo mostra a etapa Falha de disjuntor (50BF) | e843dfd |
| 18 | 30/11 | animações de abertura e fechamento de chaves e do GOOSE como no simulador da Equipe 2 (arcos até 01Z1 e 01Z2, apontando para a chave que abre ou fecha) | arcos com seta até todos os desenhos do destino; comandos do SRA animados; pulso e rótulo na mudança de estado; GOOSE de t = 0 passou a animar | (este) |

Pedidos sem alteração de código (abertura dos PRs, perguntas sobre o andamento) não entram na tabela.

## 4. Decisões da equipe

- **Topologia e ajustes de base:** Fig. 4.2 e Tab. 4.13, que o TCC usa em todos os cálculos e ensaios. Os ajustes de campo do Anexo B ficaram como conjunto extra, e os do laboratório só nos ensaios (rodada 4).
- **Primeira topologia (Fig. 4.1, Nobre, 2013):** implementada na rodada 1 e removida na rodada 6.
- **Interface:** adotar a organização do simulador da Equipe 2 (rodadas 8 e 9) depois de recusar a versão da rodada 7. Os textos do site descrevem o conteúdo sem números de figuras e tabelas do TCC, porque o usuário nem sempre tem o TCC em mãos; a correspondência fica no guia de uso.
- **Estruturas:** mostrar as cotas do TCC em prancha técnica no estilo da Equipe 2, com a figura original do TCC disponível no painel (rodadas 10 e 11).
- **Repositório:** formato do repositório da Equipe 2 (rodadas 10 e 15): `fontes/`, `documentacao/`, `assets/` (css, js e imagens) e README curto com o endereço do site.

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
| 7 | a função `noSim` saiu do código na reorganização da interface, e a janela Diagrama de tempos mostrava "noSim is not defined" quando aberta sem simulação | o agente, ao coletar os textos para a tradução (rodada 14) | rodada 14 |
| 7 a 13 | a janela Resultado do ensaio mostrava a palavra "null" (o append do DOM converte null em texto) | o agente, na mesma coleta | rodada 14: o append passou a ignorar null |
| 13 | ao refazer este registro, o agente cortou o detalhamento das rodadas (de 390 para 109 linhas), perdendo dados úteis ao artigo: validação e métricas da primeira versão, varredura de faltas, mudanças da interface por rodada | a equipe perguntou se os cortes eram necessários | seção 9 restaurada, com as frases desatualizadas reescritas no passado |
| 15 | pedido de deixar o painel igual ao da Equipe 2 atendido só em parte: Informações da falta manteve "Relé que atuou" e "Caminho completo" com o coordenograma do caminho, Trecho da rede ficou sem coordenograma e o modo neutro sem a referência Ref. FT; além disso, os textos novos do painel da rodada 15 ficaram sem tradução | a equipe, comparando com o site da Equipe 2; a falta de tradução, o agente, ao refazer a coleta na rodada 16 | rodada 16 |
| 17 | ao incluir os menus na coleta de textos para tradução, o tutorial deixou o painel fechado antes da etapa que seleciona os elementos, e a coleta descartou 44 textos válidos (e as traduções deles) | o agente, ao comparar as listas de textos antes e depois | mesma rodada: ordem da coleta corrigida e traduções recuperadas do commit anterior |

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

Repositório `pvictor25/self-healing-aquiraz-gemini`, último commit consultado 07ebc17 (30/11/2026). O site publicado é o `index.html` desse commit.

- **Funções IEC 61850.** Até o commit 1c4addc (11/11) o `index.html` não tinha GOOSE, 50BF nem seletividade lógica; havia só um módulo `simulacao/src/core/goose_simulator.js` fora da página. No commit 07ebc17 (30/11) a página passou a ter seletividade lógica com animação das mensagens GOOSE e a opção de 50BF no menu Proteção. A fidelidade desses modelos ao TCC ainda não foi conferida.
- **Versão de 30/11 (07ebc17).** Interface em português e inglês, tutorial guiado com boas-vindas e partes, botão para o PDF do TCC, configurações com modo didático ou tempo real, tamanho das fontes da interface e dos diagramas, unidade em metros ou quilômetros, e coordenograma filtrado pelo caminho energizado até a falta, com ampliação e leitura ao passar o mouse. Na rodada 14 a Equipe 3 trouxe esses recursos, com espanhol, alemão e chinês, unidades inglesas e exportação CSV e .zip, que a Equipe 2 não tem.
- **Critérios conferidos na rodada 15** (falta trifásica permanente na barra do fim de cada um dos 16 trechos, seletividade lógica ligada e 50BF desligado nos dois). Os dados de entrada são os mesmos (Tab. 4.6, Tab. 4.13, tempos mortos, ciclos, GOOSE de 3 ms, BFD de 200 ms, disjuntor de 50 ms), salvo o Z0 de T2 (0,9701 no código da Equipe 2, 0,9698 no TCC) e os ajustes de RS7, que a Equipe 2 não tirou da planilha do autor. Nos trechos alimentados pela SE AQZ (T1, T2, T5, T6, T8, T9, T12, T13 e T14) as correntes de curto, o relé que atua, o elemento e o número de aberturas coincidem; os tempos da Equipe 2 ficam 13 ms maiores porque ela soma o processamento do relé a todos os elementos, inclusive o 51, enquanto aqui ele vale 0 na simulação livre (13 ms só nos ensaios, nos elementos 50 e no 50BF, como medido nos relatórios). As diferenças de critério que mudam o resultado estão no simulador da Equipe 2: (a) o curto é sempre calculado pelo caminho a partir da SE AQZ, também nos trechos alimentados normalmente pelas SEs ESB e AGF (T3, T4, T7, T10, T11, T15 e T16), o que dá correntes da configuração de alcance máximo e faz atuar relés que, na rede normal, não veem a falta; (b) a recomposição usa um plano fixo por trecho, sem verificar ampacidade: com falta em T12 o fechamento de RL4 deixa T16 com 454 A, acima dos 438 A do cabo; (c) com falta em T11 o fechamento de RL2 religa a própria zona em falta (T7, T10 e T11 não têm chave entre si) e 1.123 A circulam por cinco trechos.
- **Independência.** O plano de implementação da Equipe 2 (`documentacao/PLANO_IMPLEMENTACAO_RECURSOS_SIMULADOR.md`, versão de 9/11) declara como objetivo incorporar os recursos do simulador da Equipe 3 e compara item a item as duas versões. A Equipe 3, por sua vez, adotou a organização da interface e o estilo das pranchas da Equipe 2 nas rodadas 8 a 11. O artigo precisa registrar o que cada equipe viu do trabalho da outra e quando.
- **Divergências do tutorial da Equipe 2 com o TCC:** transformadores de 15 MVA no texto e 25 MVA no diagrama; RL3 descrito como ligação com a SE Água Fria (no TCC ele liga T9 a T10, que vai à SE Eusébio); alimentador 3 com cabo CAA 4/0 AWG (o TCC dá CAA 266,8 MCM e CAA 1/0 AWG).
- **Prancha da N1 da Equipe 2:** o poste fica a cerca de 1,0 m da fase A e 0,2 m da fase B, e a cruzeta está deslocada; o TCC dá 900 mm e 300 mm, com a cruzeta centrada no poste. As distâncias entre fases (1,20, 0,60 e 1,80 m) estão certas.
- **Motor da página publicada (verificado em 9/11):** curto calculado só a partir da SE AQZ, curva IEC MI apenas, recomposição com chaves fixas por trecho.

Protocolo sugerido para a comparação, com as mesmas entradas para as duas equipes: erro relativo dos curtos da Tab. 4.7; acerto da recomposição da Fig. 4.3; reprodução dos ensaios do Cap. 5 em comportamento e em tempo (quando as duas tiverem GOOSE e 50BF); lista de funcionalidades; número de pedidos e de correções humanas; erros introduzidos pela IA e detectados pela equipe; separação entre cálculo e interface, testes e rastreabilidade dos dados até as tabelas de origem.

## 8. Estado atual

| Item | Situação |
|---|---|
| Código | cerca de 6.500 linhas de JavaScript (sem contar os dicionários de tradução) e 640 de CSS, sem bibliotecas externas; motor independente da interface, executável no Node.js |
| Testes | 29 verificações automáticas (`npm test`): 25 de validação do motor e 4 do tradutor, todas passando |
| Validação | `documentacao/VALIDACAO.md`, gerado do código: curtos da Tab. 4.7 com erro máximo de 0,061%, curtos da planilha com 0,0098%, Tab. 4.8 com 0,01%, ensaios a até 12 ms dos medidos, curvas do Apêndice A a até 1,74% |
| Interface | abre em Inserção manual; modos Faltas base, Inserção manual, Configurações e Tutoriais; painel *Informações técnicas* com Passo a passo, Informações da falta e Trecho da rede; janelas para diagrama de tempos, GOOSE, ajustes, coordenogramas, critérios e ensaios; exportação PNG, CSV e .zip; tutorial guiado; cinco idiomas; unidades métricas ou inglesas; tema claro e escuro |
| Publicação | <https://douglas-fdbs.github.io/Web-based-Self-Healing-Simulator/> (GitHub Pages, branch `main`) e arquivo único gerado por `npm run build:standalone` |
| Documentos | `README.md` (curto, com o site), `documentacao/DESCRICAO_DO_SIMULADOR.md`, `documentacao/GUIA_DE_USO.md`, `documentacao/METODOLOGIA.md` (modelos, premissas e o que fica fora), `documentacao/VALIDACAO.md`, este registro e `fontes/README.md` |

O que do TCC não foi implementado está em `documentacao/METODOLOGIA.md`, seção 9.

## 9. Detalhes por rodada

Registro feito ao fim de cada rodada, mantido para documentar o processo. Os valores, as listas e os caminhos de arquivo de cada rodada valiam naquele momento (até a rodada 14 a documentação ficava em `docs/` e o código em `js/` e `css/`); o estado atual está nas seções 1 a 8, em `documentacao/METODOLOGIA.md` e em `documentacao/VALIDACAO.md`.

### 9.1 Rodada 1: primeira versão

**Figura de partida.** O pedido citou a "figura 4.1: Sistema de distribuição Aquiraz". No TCC, a Fig. 4.1 é a primeira topologia, apresentada como histórico e sem dados elétricos; a Fig. 4.2 é a topologia usada em todos os cálculos e ensaios. As duas foram implementadas, com a Fig. 4.2 como padrão, e a equipe confirmou a Fig. 4.2 como base na rodada 4.

**Fontes disponíveis.** Os arquivos indicados no pedido estavam no computador do usuário, fora do alcance da sessão na nuvem. Foram usadas as cópias do Drive: os TCCs de Rodrigues (2015), Nobre (2013) e Vieira (2015). A extração de texto do Drive parou no fim do Cap. 4 do TCC, e o PDF foi baixado e lido por inteiro, com as páginas de figuras e tabelas renderizadas como imagem (as tabelas de Nobre só existem como imagem).

#### Etapas

1. Leitura integral do TCC e extração dos dados (topologia, cabos, impedâncias, cargas, curtos, ajustes, ensaios).
2. Leitura de Nobre (2013) e Vieira (2015).
3. Implementação do núcleo (rede, curto-circuito, fluxo, relés, eventos, SRA) e validação contra as Tabs. 4.7 (TCC) e 3.6 (Nobre) antes de qualquer interface.
4. Reprodução dos ensaios do Cap. 5 e da recomposição da Tab. 4.2 de Nobre.
5. Interface web (diagrama SVG animado, painéis, coordenograma, ensaios) e verificação visual em navegador automatizado, nos temas claro e escuro e em largura de celular.
6. Documentação, relatório de validação gerado por script e testes automatizados.

#### Divergências nas fontes complementares

- Tab. 4.13 de Nobre: os grupos listados sob RS2 para "curto em T7" e "curto na SE AQZ" repetem os valores de RP2.
- Tab. 3.8 de Nobre: ajuste instantâneo de neutro de 21I4 impresso como 12,8 (os demais 2,56), com o mesmo valor primário de 256 A.

#### Achados que surgiram da simulação

- O valor de Rc = 100 Ω da falta fase-terra mínima não está escrito no TCC; foi obtido reproduzindo a coluna IccFTm da Tab. 4.7.
- Os coordenogramas do TCC são coerentes com a limitação do múltiplo da curva em 30. Sem essa limitação, o 51N dos religadores da SE perderia a coordenação com os religadores de linha em faltas à terra de alta corrente.
- No par RL1/RL2 do ensaio 5.7.3, a curva 51 de RS4 vence o trip remoto por 50BF por menos de 1 ms (232,2 ms contra 233 ms) com a falta na barra RL3. Essa explicação foi revista na rodada 2: com o ajuste real do relé ensaiado, a margem vem do tempo de processamento do IED.
- Com os ajustes de Nobre (instantâneos sem atraso), faltas no início de T8 abrem 21I5 e RS3 juntos; o SRA corrige religando 21I5 após isolar a falta.
- Na rede atual, a SE AGF não comporta T13 e T14 juntos (T16 iria a 454 A, acima de 438 A); o SRA recompõe só T14, resultado qualitativamente igual ao de Vieira (2015).

#### Validação da primeira versão

| Verificação | Resultado |
|---|---|
| Tab. 4.7 do TCC (18 barras × 4 tipos de falta) | maior erro 0,061% |
| Tab. 3.6 de Nobre (12 trechos × 4 tipos) | maior erro 0,0024% |
| Tab. 4.2 de Nobre (12 faltas) | 12 recomposições iguais |
| Fig. 4.3 do TCC | igual |
| Ensaios do Cap. 5 (11 casos) | comportamentos iguais; tempos 0 a 57 ms abaixo dos medidos |

Detalhes em `docs/VALIDACAO.md`; verificação automática com `npm test` (19 testes na primeira rodada, 20 após a segunda).

As linhas de Nobre (2013) saíram da validação junto com a Fig. 4.1, na rodada 6.

#### Métricas da primeira versão

- Aproximadamente 4.500 linhas (JavaScript, CSS e HTML), sem dependências externas além de fontes do Google Fonts (opcionais).
- Motor de cálculo separado da interface e executável no Node.js.
- 19 testes automatizados de validação.

### 9.2 Rodada 2: revisão com a pasta ARTIGO_REI

**Pedido:** revisar a pasta ARTIGO_REI, enviada ao Google Drive porque a sessão na nuvem não lia o disco local do usuário, e verificar o que faltava ou precisava ser modificado.

#### Conteúdo útil encontrado

| Material | Uso |
|---|---|
| Planilha de cálculos do TCC (`Planilha dos Calculos.xlsm`) | ajustes de 21S7, 21S1, 21I2 e RS7; curtos a partir de AQZ, ESB e AGF; confirmação do múltiplo máximo 30 e do comprimento de T9 |
| Arquivo de ajustes do AcSELerator (`SDMT_Aquiraz Settings.rdb`) | ajustes reais dos quatro SEL-751 do laboratório (pickups, curvas, 79, 50BF, torque control) |
| 13 relatórios do Sequenc (mala CE-6006, out/2015) | correntes injetadas e instantes de cada GOOSE nos ensaios |
| OAP 165/2013 da SE AQZ | ciclo de campo de 21I5 (1I-2T, 10-10 s, rearme 45 s) |
| Estudos do ProteCAD (fev/2015) | iteração anterior do estudo, com ajustes de linha diferentes da Tab. 4.13; não usados |
| Documento de critérios (`Critérios de Ajuste de Proteção Rede Smart Grid2.docx`) | rascunho dos critérios; o 51N fixo de 24 A dos alimentadores confere com a planilha |
| 31 artigos em "Projeto Final - Referências" | bibliografia do artigo (Equipe 1); nenhum traz dados da rede |

Arquivos que o conector do Drive não conseguiu baixar (acima de cerca de 6 MB): os relatórios de religamento de 7,2 MB e a versão em PDF de 9,6 MB de um dos artigos. Os tempos de religamento foram conferidos na rodada 3 com as tabelas de GOOSEs do Apêndice B.

#### Achados

- **Ajustes de ESB, AGF e RS7.** Os valores adotados na primeira rodada (cópia de dispositivos equivalentes) foram substituídos pelos da planilha. O 51N de RS7 na planilha (71,1 A) segue um critério anterior e deixaria RS7 menos sensível que 21I2 (24 A); foi usado o critério da Tab. 4.12 (22 A).
- **Ajustes do laboratório diferem da Tab. 4.13 em dois pontos:** ciclo de AQZ (E79 = 3, 50 só em SH0 e SH1, isto é, 2I+2T) e atraso do 50 de RL2 (0,02 s contra 0,03 s). RL2 também tinha E79 = 1 com 12 s, contra "1I" na tabela. (Revisto na rodada 5: o ciclo de AQZ é o 1I+2T do TCC lido como religamentos.)
- **Tempo de processamento do relé.** Nos relatórios, o GOOSE de trip sai de 10 a 16 ms depois do atraso ajustado e o de 50BF, de 8 a 13 ms depois do BFD. Sem esse atraso, o simulador ficava 13 a 14 ms abaixo nos intervalos trip → trip remoto. Com 13 ms (mediana), tempos de trip e intervalos ficam a até 12 ms dos medidos.
- **Ensaio 5.7.3(a).** Com o atraso real de RL2 (0,02 s) e relés ideais, o 50BF chegaria a RS4 antes da curva 51, ao contrário do medido. O resultado do laboratório só é reproduzido com o tempo de processamento: o 50BF sai em 246 ms e a 51 atua em 232 ms (medido: 238 ms).
- **Ensaios fase-terra.** Cinco relatórios monofásicos não descritos no texto do TCC foram reproduzidos. A mala injetou só as fases, e os elementos de neutro do SEL-751 medem o canal IN. Os tempos medidos só são coerentes com os elementos de fase: com o 51N ativo, 21I5 abriria em cerca de 200 ms no ensaio AQZ-RL1 sem 50BF, e não em 654 ms. Esses ensaios não validam a proteção de neutro.
- **Texto do TCC x relatório.** O TCC cita 204 ms no ensaio 5.7.3(b); o relatório registra 214 ms (204,8 ms é o valor do ensaio 5.7.3(a)).
- **Correntes injetadas** (11,77/18,84 A, 9,43/15,72 A, 7,15 A, 12,72/20 A e 6,62/11,03 A secundários) conferem com os pontos de falta escolhidos na primeira rodada (9.419 A, 4.715 A, 2.145 A, 10.176 A e 3.309 A primários).

#### Alterações

1. `js/data/aquiraz_tcc2015.js`: ajustes de 21S7, 21S1, 21I2 e RS7; 42 curtos da planilha para validação; novas notas na aba *Fontes*.
2. `js/core/simulator.js` e `protection.js`: parâmetros `relayDelay`, `groundElements` e `instDelayOverrides`; rearme do 79 em 45 s.
3. `js/data/lab_tests.js`: valores medidos nos relatórios, ajustes do laboratório e cinco ensaios fase-terra (16 ensaios no total).
4. Interface: coluna "Medido" na aba *Ensaios*; campo do tempo de processamento na aba *Proteção*.
5. Testes: 20 verificações automáticas, incluindo os 42 curtos da planilha e a comparação com os 16 ensaios.

| Verificação nova | Resultado |
|---|---|
| Curtos da planilha (42 barras, AQZ, ESB e AGF) | maior erro 0,0098% |
| Tempos de trip e intervalos entre GOOSEs (16 ensaios) | a até 12 ms dos medidos (exceto um trip 50P perto do pickup, 9 ms acima) |
| Eliminação da falta | 6 a 23 ms antes do pós-falta da mala, diferença atribuída à recepção do GOOSE pela mala |

### 9.3 Rodada 3: auditoria de cobertura contra o TCC

**Pedido:** verificar se o simulador reproduz tudo o que o TCC defende, o que falta e se a simulação é satisfatória.

#### Método

1. Leitura do sumário, das listas de figuras e tabelas, dos capítulos 3 a 6 e dos Apêndices A a E e Anexos A e B, item por item contra o simulador.
2. Varredura de faltas: 16 trechos × 3 posições × 4 tipos × 2 esquemas na configuração normal (384 casos), nas quatro configurações de alcance máximo da Fig. 4.6 (3 esquemas) e na topologia de Nobre (360 casos), verificando eliminação da falta, paralelismo entre fontes, sobrecarga e seletividade da primeira atuação.

#### Resultado da varredura

- Nenhum caso terminou com falta alimentada, fontes em paralelo ou trecho sobrecarregado.
- Na configuração normal, só dois pares atuam sem seletividade no esquema convencional: 21I5 com RS4 (faltas no início de T9) e RS5 com RS6 (faltas fase-terra em T14). Nas configurações de alcance máximo aparecem também RS1 com RL1, RL2 com RS2 e RL3 com RS4. São os pontos críticos da seção 4.7.3 do TCC e a "alta sensibilidade das proteções de neutro" da seção 4.8.
- Com o 50 da barra habilitado sem seletividade lógica, AQZ_MT abre junto com o alimentador em faltas próximas da SE (primeiro ponto crítico do TCC).
- Com a solução final do TCC (seletividade lógica no 50 e no 51, retaguarda de 200 ms e 50BF), todas as faltas na configuração normal são eliminadas só pelo relé mais próximo. A única exceção nas configurações de alcance máximo é RS7 alimentado no sentido inverso por 21I4 (faltas em T16), fora do estudo do TCC, porque RS7 só tem ajuste para o sentido AGF → AQZ.

#### Lacunas encontradas e corrigidas

| Item do TCC | Antes | Agora |
|---|---|---|
| Seção 5.5 e Apêndice A (ensaios de sobrecorrente) | não reproduzidos | 40 pontos I × t: curvas a até 1,7%, tempo definido a até 10 ms |
| Apêndice B (religamentos) | só comparação qualitativa; RL1 e RL2 isolados ausentes | AQZ, RL1, RL2 e AQZ + RL1 com número e tipo de aberturas e intervalo trip → religamento iguais aos medidos |
| Fig. 3.8 (qualidade da mensagem) | perda do GOOSE de bloqueio fazia o 50 a montante atuar | opção `slQuality`: o 50 a montante fica bloqueado, como na lógica do TCC |
| Seções 4.7.1 e 4.7.3 (critérios e pontos críticos) | só o coordenograma visual | verificação automática de margens e sensibilidade nas cadeias da Fig. 4.6 |
| Tab. 2.1 (curvas IEEE) | só curvas IEC | curvas IEEE MI, VI e EI |

#### Divergências do próprio TCC encontradas nesta rodada

- **Seção 5.6.2 x Apêndice B.** O texto diz que AQZ "não mais atuou durante as faltas subsequentes"; a tabela de GOOSEs registra trip de AQZ também na segunda falta (12,28 s), coerente com o 50 habilitado em SH0 e SH1.
- **Seção 5.5 x Apêndice A.** O texto diz que todas as atuações ficaram dentro da margem; as tabelas marcam "Reprov." em quatro pontos de tempo definido de RL1, cinco de RL2 e no pickup do 51 de RL1 e RL2. Nos pontos de tempo definido, a causa é o processamento do relé (13 a 20 ms), que a janela de ±10% da mala não comporta. No pickup do 51, a rampa registra o instante do trip temporizado em vez da partida.
- **Tab. 2.1.** A curva IEEE moderadamente inversa aparece com α = 2 e L = 0,18; a IEEE C37.112 dá α = 0,02 e L = 0,114.
- **Sensibilidade.** Pelo critério da seção 4.7.1(a), RS5 (2,32) e RL4 (2,03) ficam abaixo do múltiplo 2,4 de fase com o curto bifásico na barra remota.
- **Texto x arquivo de ajustes.** A seção 5.3.2 cita 52ABF = Y e REMTRIP = VB002; o arquivo `SDMT_Aquiraz Settings.rdb` (salvo em 27/09/2015, antes dos ensaios) tem 52ABF = N e REMTRIP = VB001 AND NOT VB002.

A lista do que ficava fora nessa rodada foi superada: o Anexo B e a Tab. 4.8 foram implementados depois, e a lista atual está em `docs/METODOLOGIA.md`, seção 9.

### 9.4 Rodada 4: base do simulador

**Pedido:** usar como base o que o TCC documenta (Fig. 4.2 e seus ajustes), deixando o restante como extra; conferir os resultados com o TCC e os arquivos do autor; verificar o ciclo de religamento dos alimentadores de ESB e AGF.

#### Conferência da base

- Os 15 relés do simulador foram comparados valor a valor com a Tab. 4.13 (RTC, pickups, dials, 50/50N, atrasos, curvas e ciclos): todos iguais. A base já era a Tab. 4.13; o Anexo B não estava implementado.
- O bloqueio do 50/50N da proteção de barra no esquema convencional tinha como referência o Anexo B. A referência passou a ser a seção 3.3.2 do TCC, que descreve esse bloqueio no esquema tradicional; na Tab. 4.13 o 50 aparece com 4.079 A e 100 ms, valor usado com seletividade lógica.
- A Tab. 4.13 não lista tempos mortos. Os valores vêm do critério das Tabs. 4.11 e 4.12 (10 s na SE e +1 s por nível). O RL3 passou a ter 13 s no grupo 1 e 12 s no grupo 2, como o relé ensaiado.

#### Alterações

| Item | Antes | Agora |
|---|---|---|
| Anexo B | não implementado | conjunto extra selecionável na aba *Proteção*, com aviso; atrasos do 50/50N: 0,1 s nos alimentadores (OAP) e os da Tab. 4.13 nos religadores de linha |
| Ciclo e tempo morto | por relé | por relé ou por grupo de ajuste |
| RTC de 21S7, 21S1 e 21I2 | 120, 100 e 160 (valores provisórios das abas por alimentador) | 500, 500 e 300 (aba "Dimensionamento TC e TP") |
| Ciclo de ESB e AGF | marcado como adotado | documentado: critério da Tab. 4.11 e abas "SE ESB" e "SE AGF" da planilha (1I+2T, 10 s) |
| Alcance máximo de 21I4 | até a SE AGF (RS7 fechado, 21I2 aberto) | até RS7 aberto, como na Fig. 4.6(d); com T16 a corrente iria a 580 A, acima dos 438 A do cabo |
| Rótulos | "Rede atual" e "Primeira topologia" | "Fig. 4.2: rede do TCC (base)" e "Fig. 4.1: primeira topologia (extra)" |

A correção do alcance de 21I4 elimina a exceção relatada na rodada 3: com a solução do TCC, todas as faltas das configurações de alcance máximo passam a ser seletivas.

#### Novas conferências com o TCC e a planilha

| Verificação | Resultado |
|---|---|
| Tab. 4.8: curto e carga máximos de 18 relés (14 da tabela e 4 da aba de TCs) | carga igual em todos; curto com erro máximo de 0,01% |
| Impedâncias dos 16 trechos contra a aba "Impedâncias dos Trechos" | diferença máxima de 0,5 × 10⁻⁴ pu |
| Sete configurações de alcance máximo | sem paralelismo e sem sobrecarga |
| Tempo do 51 na própria barra (Tabs. 4.11 e 4.12) | 200 ms nos quatro religadores da SE e 97 ms em RS4; demais religadores de linha no dial mínimo (0,05) |

#### Divergências registradas nesta rodada

- RL3 alimentado por 21I5: "1I" na Tab. 4.13, contra "2I" pelo critério da Tab. 4.12, no Anexo B e no relé ensaiado.
- Aba "SE AQZ" da planilha: 50/50N da barra em 4.707 A e 5.090 A e dial do 51N em 0,356, contra 4.079 A e 0,30 na Tab. 4.13 e no relé ensaiado.
- Fig. 4.6(d): IccFTm de 75,3 A na barra RS7, contra 75,6 A na Tab. 4.7.
- Anexo B: a coluna "Ajuste 50/50N (s)" traz correntes, e os atrasos não são informados.
- Tab. 4.8: Icc/FS = 509 A nos alimentadores da SE AQZ, acima do primário de 500 A escolhido.

### 9.5 Rodada 5: critério de religamento, gráficos do TCC e guia de uso

**Pedido:** verificar o critério do autor para o ciclo do RL3 e se o "1I" foi usado nos resultados; verificar o que o TCC faz e o site não; verificar se há guia de uso passo a passo.

#### Critério de religamento do autor

| Fonte | O que diz |
|---|---|
| Tab. 4.11 e seção 4.7.1(d) (religadores da SE) | "um religamento instantâneo e dois temporizados", 50/50N "bloqueadas a partir do segundo religamento", tempo morto de 10 s |
| Seção 5.3.2 | "AND (SH0 OR SH1)" no religador da SE, para bloquear o instantâneo "no segundo religamento" |
| Tab. 4.12 e seção 4.7.1(e) (religadores de linha) | "3 instantâneos para o primeiro e 1 a menos para os próximos"; "uma atuação a menos que o religador protegido"; +1 s no tempo morto |
| Seção 5.6.1 e Apêndice B | AQZ com "três religamentos", aberturas de 0,18, 0,17, 0,27 e 0,27 s (50, 50, 51, 51); RL1 com três aberturas e 11,5 s; RL2 com duas aberturas e 12,5 s |
| Arquivo de ajustes do laboratório | E79 = 3 (AQZ), 2 (RL1), 1 (RL2) |
| Seção 5.8 | "diminuição do número de religamentos para religadores em série" |
| Planilha de cálculos | a coluna "Ciclo de Religamento" da tabela de ajustes está vazia; as abas "SE ESB" e "SE AGF" repetem 1I+2T e 10 s |
| OAP 165/2013 e Anexo B (campo) | "1I-2T" com tempos mortos 10-10 s (três aberturas); RL3 grupo 2 com 2I |

Conclusão: na Tab. 4.13 o ciclo dos religadores da SE conta religamentos (1I+2T = quatro aberturas, 50, 50, 51, 51) e o dos religadores de linha conta aberturas (3I = três aberturas). Com essa leitura, cada nível tem um religamento a menos que o anterior, como pedem o texto e a seção 5.8, e todos os ensaios conferem. A primeira versão do simulador lia 1I+2T como três aberturas; isso foi corrigido. O "1I" do RL3 alimentado por 21I5 é a única entrada que contraria o critério; nenhum resultado do TCC o usa (o ensaio de RL2 tem duas aberturas), e o simulador passou a usar 2I.

#### Gráficos e funções do TCC que faltavam no site

| Item do TCC | Antes | Agora |
|---|---|---|
| Figs. 4.9 a 4.13 (coordenogramas por alimentador) | só o caminho selecionado, uma grandeza por vez | seletor com as cinco figuras, fase e neutro juntos, nas cadeias da Fig. 4.6 |
| Figs. A1 a A4 (resultado gráfico do ensaio de sobrecorrente) | só tabelas | gráfico I × t com a curva simulada e os pontos medidos |
| Figs. 5.12 a 5.22 e 3.12 (telas do Sequenc e sequência de religamento) | registro de eventos e linha do tempo sem escala | diagrama de tempos em ms (eliminação) ou em s (ciclo completo), na aba Eventos e em cada ensaio |
| Fig. 2.3 e Tab. 2.1 (famílias de curvas) | não havia | curvas IEC e IEEE com dial ajustável |
| Fig. 3.13 (estados do religamento) | só os selos no diagrama | coluna 79 na tabela de ajustes (repouso, ciclo, bloqueio) |

Itens do TCC que ficaram fora nessa rodada (lista atual em `docs/METODOLOGIA.md`, seção 9): diagramas de lógica copiados do manual do SEL-751 (Figs. 3.5 e 3.8 a 3.11), cuja lógica o simulador executa sem desenhá-la; telas de configuração dos relés e da mala (Figs. 5.3 a 5.10, Apêndices D e E); formas de onda das correntes da mala; dimensionamento dos TCs como cálculo de projeto (a Tab. 4.8 é conferida, mas o tipo de TC não é escolhido pelo simulador).

#### Guia de uso

Não havia guia passo a passo: o README explicava como executar e o que o site faz, e a aba Falta tinha um parágrafo de instruções. Foram criados `docs/GUIA_DE_USO.md` (mapa da tela, função de cada aba, doze roteiros com o resultado esperado, mapa item do TCC → local no site e leitura dos resultados) e a aba **Guia** no site, com o mesmo conteúdo resumido.

### 9.6 Rodada 6: interface em janelas, tema, remoção da Fig. 4.1 e GitHub Pages

**Pedido:** (1) tema claro/escuro; (2) tabelas, valores e gráficos em janelas que se fecham, para despoluir o painel; (3) comparar com o repositório da Equipe 2 (Gemini); (4) remover a primeira topologia (Fig. 4.1, Nobre, 2013) e o seletor de topologia; (5) guia no lugar do seletor, aberto em janela, e fontes em local discreto; (6) link web pelo GitHub para a equipe.

#### Alterações

| Item | Antes | Agora |
|---|---|---|
| Painel lateral | oito abas, com tabelas e gráficos empilhados na própria aba | seis abas (Falta, Eventos, Análises, Proteção, IEC 61850, Ensaios) só com controles e botões ↗ |
| Tabelas e gráficos | dentro das abas | 16 janelas (`js/ui/windows.js`): arrastáveis pelo título, redimensionáveis, fecham no X ou com Esc, várias ao mesmo tempo; no celular, ocupam a parte de baixo da tela |
| Atualização | painel redesenhado a cada mudança | janelas abertas são redesenhadas quando a simulação muda; Carregamento e Tabela de ajustes acompanham a animação |
| Resultado de ensaio | tabela dentro do cartão do ensaio | janela aberta ao executar; o cartão ganha o botão "Resultado ↗" |
| Guia | aba | botão na barra superior, no lugar do seletor de topologia |
| Fontes | aba | link "Fontes e premissas" no rodapé |
| Tema | só automático (sistema) | botão claro/escuro na barra superior, salvo no navegador |
| Fig. 4.1 (Nobre, 2013) | topologia extra selecionável | removida: dados, cenário pronto, três testes, seções 3 e 4 do relatório de validação e referências na interface |
| Publicação | artefato do Claude | GitHub Pages a partir da `main` (arquivo `.nojekyll`; passos no README) |

Os valores, modelos e resultados não mudaram: a suíte passou de 28 para 25 testes só pela retirada dos testes da Fig. 4.1, e `docs/VALIDACAO.md` foi regenerado com as seções renumeradas. Nobre (2013) continua citado como origem do critério de recomposição pela maior carga restabelecida e dos grupos de ajuste por contingência, que o TCC adota.

#### Comparação com o repositório da Equipe 2 (Gemini)

Repositório `pvictor25/self-healing-aquiraz-gemini`, commit 98d4382 (9 nov. 2026).

- **Dependência do simulador da Equipe 3.** `documentacao/PLANO_IMPLEMENTACAO_RECURSOS_SIMULADOR.md` declara como objetivo incorporar "o conjunto completo de recursos [...] identificados no simulador de referência desenvolvido pela Equipe Claude" e aponta para este repositório; a tabela do plano compara item a item "Versão Claude (Equipe 3)" e "Versão Gemini Atual (Equipe 2)". Os dados em `simulacao/src/data` e os módulos de `simulacao/src/core` seguem a estrutura daqui. Para o artigo, isso é uma ameaça à independência da comparação e precisa constar no método (o que cada equipe viu, quando, e com quais prompts).
- **Motor efetivamente usado pelo `index.html` deles:** curto calculado só a partir da SE AQZ (sem as fontes ESB e AGF após a recomposição); curva só IEC MI; 13 ms de processamento somados também ao 51; recomposição com chaves de isolamento e de encontro fixas por trecho; nenhuma ocorrência de GOOSE, 50BF ou seletividade lógica no código.
- **Recursos de interface que eles têm e este simulador não tinha:** tema claro/escuro (incorporado nesta rodada), desfazer/refazer, exportar o diagrama em PNG, modos de inserir e remover falta e de manobra, mostrar ou ocultar comprimentos e grade, várias faltas simultâneas, cartão didático passo a passo e publicação no GitHub Pages (incorporada nesta rodada).

### 9.7 Rodada 7: interface simplificada a partir da comparação com o Gemini

**Pedido:** comparar de novo com o simulador da Equipe 2 e simplificar o nosso. Itens: (1) menos informação visível; (2) não citar "Fig. x" ou "Tab. x" do TCC no site, só dizer o que é; (3) exportar o diagrama em PNG; (4) remover a sequência de eventos; (5) "Correntes nos trechos" ligado ao abrir e fluxo animado só com essa opção; (6) velocidade de 1x a 5x; (7) tabelas e figuras levadas para o manual, em tópicos que abrem janelas; (8) casos do TCC, falta manual e coordenogramas como estrutura principal, com painel lateral de informações técnicas.

#### Simulador da Equipe 2 (commit 1c4addc, 11/11/2026)

O site publicado é igual ao `index.html` desse commit. Estrutura: cabeçalho com desfazer/refazer, Exportar PNG e tema; abas de modo (Faltas do TCC, Inserção Manual, Configurações, Tutoriais); barra com play, parar, reiniciar, velocidade (0,25x, 0,5x, 1x, 2x, 3x e 5x) e seis faltas prontas (T1, T2, T5, T8, T12 e T16); diagrama com comprimentos dos trechos; painel recolhível "Informações técnicas"; tutorial em seis páginas com anterior e próximo.

A página não tinha nenhuma ocorrência de GOOSE, 50BF ou seletividade lógica. O tutorial tem divergências com os dados do TCC: os transformadores aparecem com 15 MVA no texto e com 25 MVA no diagrama ("TR1 (25 MVA)"); RL3 é descrito como ligação com a SE Água Fria, mas no TCC ele liga T9 a T10, que vai à SE Eusébio por 21S1; o alimentador 3 é descrito com cabo CAA 4/0 AWG, mas o TCC dá CAA 266,8 MCM e CAA 1/0 AWG.

#### Alterações

| Item | Antes | Agora |
|---|---|---|
| Organização | barra superior com esquema e reprodução; seis abas laterais | cabeçalho (Manual, Exportar PNG, tema); barra de simulação (reprodução, velocidade, casos do TCC, esquema, self-healing); painel "Informações técnicas" com as abas Como usar, Seleção, Eventos, Proteção e IEC 61850 |
| Casos do TCC | lista na aba Falta | nove botões na barra de simulação: T1, temporária em T2, T5, T8, T12, T16, fase-terra mínima em T5, perda da SE ESB e falta na barra AQZ (T5, T8 e T16 acrescentados, como no simulador da Equipe 2; descrições conferidas por simulação) |
| Manual | guia em uma janela | aba Como usar com três passos e 15 tópicos agrupados (primeiros passos, proteção, rede e cálculos, ensaios, IEC 61850 e simulação, referências), cada um abrindo uma janela |
| Abas Análises e Ensaios | abas do painel | removidas; o conteúdo virou tópicos do Manual |
| Proteção | lista de botões | conjunto de ajustes, coordenograma do caminho da falta (com a rede no instante da falta e a corrente marcada) e botões para tabela de ajustes, coordenogramas por alimentador e critérios |
| Sequência de eventos | linha do tempo abaixo do diagrama | removida; o registro em Eventos e o diagrama de tempos cobrem o mesmo conteúdo |
| Correntes nos trechos | desligado ao abrir; fluxo animado sempre | ligado ao abrir; o fluxo animado só aparece com a opção ligada |
| Velocidade | Automática, câmera lenta, tempo real | 0,25x, 0,5x, 1x, 2x, 3x e 5x; 1x mantém a câmera lenta nos transitórios e o avanço rápido nos tempos mortos, e as outras velocidades multiplicam essa base |
| Exportar PNG | não havia | diagrama no instante exibido, com faixa de legenda, instante e esquema (`js/ui/export.js`) |
| Referências ao TCC | "Fig. 4.3", "Tab. 4.13", "seção 5.7.3" nos textos | removidas da interface; os textos dizem o que é ("tabela de ajustes do TCC", "exemplo de recomposição do TCC"). A correspondência com o TCC ficou no `docs/GUIA_DE_USO.md` e no relatório de validação |

Os modelos e os números não mudaram: os 25 testes passam e, em `docs/VALIDACAO.md`, só mudou a redação de uma nota.

#### O que não foi copiado e por quê

- **Desfazer/refazer:** "Voltar à operação normal" e o clique em qualquer evento do registro já cobrem o uso, porque a simulação é determinística.
- **Abas de modo separando falta do TCC e falta manual:** aqui as duas convivem. Os casos ficam na barra e a falta manual é um clique no diagrama, sem trocar de modo.
- **Tutorial paginado:** o pedido foi manter tópicos clicáveis em vez de páginas.

### 9.8 Rodada 8: interface por modos, no modelo do simulador da Equipe 2

**Pedido:** a versão da rodada 7 foi recusada ("só poluiu mais"). Trocar "Faltas do TCC" por "Faltas base"; lobby como o da Equipe 2, em que a execução só aparece depois de escolher a falta e o painel lateral só abre depois de iniciá-la; as demais informações de cada falta, coordenograma incluído, ficam nas informações técnicas.

#### Estrutura nova

| Parte | Conteúdo |
|---|---|
| Cabeçalho | nome, Exportar PNG, tema |
| Abas de modo | Faltas base, Inserção manual, Configurações, Tutoriais |
| Barra de controles | velocidade e, depois de iniciar uma falta, voltar à operação normal, play/pausa, ir ao fim e relógio; em Faltas base, as nove faltas; em Inserção manual, as ferramentas Inserir falta (tipo, Rf, temporária), Manobrar chaves e Falha de disjuntor |
| Lobby | só o diagrama com legenda e a barra; o painel e os controles de reprodução ficam ocultos |
| Informações técnicas | aparece ao iniciar uma falta, recolhível; abas Passo a passo (cartões: falta aplicada, detecção e abertura, ciclo de religamento de cada relé, isolamento, recomposição; registro completo no fim), Informações da falta (local, tipo, correntes no ponto, relés no caminho, coordenograma) e Trecho da rede (dados do trecho, religador ou barramento) |
| Configurações | página com esquema, self-healing, camadas visuais, conjunto de ajustes, funções IEC 61850 e parâmetros |
| Tutoriais | página com lista de tópicos à esquerda e o conteúdo à direita (roteiros, leitura, coordenogramas por alimentador, ajustes, critérios, curvas, curtos, TCs, carregamento, ensaios, sobrecorrente, datasets, parâmetros, fontes) |

Saíram da tela principal a barra de status, as abas Como usar, Seleção, Eventos, Proteção e IEC 61850 e o rodapé de fontes. O conteúdo foi redistribuído entre o painel, Configurações e Tutoriais. Clicar em um elemento no modo Faltas base só mostra os dados dele; aplicar falta, manobrar ou travar disjuntor passa a ser feito em Inserção manual, como no simulador da Equipe 2.

Os modelos e os resultados não mudaram (25 testes).

### 9.9 Rodada 9: tela fixa, painel no estilo da Equipe 2 e tutoriais de ajuda

**Pedido (nove itens):** painel sem rolagem da página, com a rede inteira à vista; chave de correntes de volta; velocidade em controle deslizante; falta escolhida só começa com o play; passo a passo mais animado e didático; informações da falta e trecho da rede no estilo do simulador da Equipe 2, com imagens; tutoriais só com ajuda, sem itens configuráveis nem imagens desproporcionais; interruptor animado de tema; deixar o sistema mais bonito.

| Item | Agora |
|---|---|
| Tela | no computador a página não rola: cabeçalho, abas e barra fixos, diagrama ajustado à altura da janela, painel com rolagem interna (testado em 1440×900 e 1366×768) |
| Correntes | chave "Correntes nos trechos" de volta na legenda, sincronizada com Configurações |
| Velocidade | botão que abre um controle deslizante de 0,25x a 5x, com marcas em 0,25x, 0,5x, 1x, 2x, 3x e 5x e valores intermediários |
| Início | escolher uma falta prepara a simulação em t = 0; o play pisca até ser pressionado |
| Passo a passo | resumo em três cartões e linha de etapas que acende com a animação; o ciclo de religamento é uma serpentina de nós (aberturas, religamentos, bloqueio), com o tempo morto nas ligações; etapas futuras mostram só o título |
| Informações da falta | cartões com cabeçalho: localização e tipo, impedância de Thévenin no ponto e correntes calculadas, atuação e ajustes do relé que abriu, curva tempo × corrente (relé que atuou ou caminho completo), relés do caminho |
| Trecho da rede | identificação e topologia (alimentador, suprimento, socorro), condutor e carregamento, desenho da estrutura com cotas e DMG, impedâncias do trecho e por km, chaves de isolamento e socorro |
| Tutoriais | nove tópicos de ajuda com Anterior e Próximo; tabela de ajustes, parâmetros, critérios e coordenogramas por alimentador saíram dos tutoriais (ficam em Configurações e no painel); gráfico de curvas limitado a 460 px |
| Tema | interruptor com sol e lua e animação do botão |
| Aparência | fonte Inter no texto e JetBrains Mono nos números; valores em destaque de cor; pílulas de estado |

#### Geometria das estruturas

O TCC calculou as impedâncias dos cabos com o arranjo das cruzetas padronizadas da Coelce (cruzeta normal N1 para cabos nus; espaçador da rede compacta para cabo protegido) e mostra as duas com cotas. Na N1, os isoladores ficam a 900 mm à esquerda do poste e a 300 mm e 900 mm à direita: Dab = 1,20 m, Dbc = 0,60 m, Dac = 1,80 m e DMG = 1,090 m. No espaçador, Dab = 305 mm e Dac = 285 mm (Dbc igual por simetria), DMG ≈ 0,292 m. O simulador da Equipe 2 usa os mesmos valores. O desenho é atribuído pelo cabo de cada trecho: Spacer 240 mm² no espaçador e os demais na N1.

### 9.10 Rodadas 10 e 11: figuras das estruturas, pasta de fontes e pranchas técnicas

**Pedido:** explicar por que as estruturas tinham sido desenhadas em vez de usar a imagem do padrão da Coelce/Enel, procurar as imagens reais da cruzeta N1 e do espaçador e adotar no repositório o formato do repositório da Equipe 2, com a pasta `fontes/` (TCC e tarefa do Classroom).

**Por que eram desenhos.** O agente desenhou as estruturas em SVG a partir das cotas do TCC sem procurar as figuras oficiais. O desenho garantia as cotas usadas no cálculo e se adaptava ao tema escuro, mas tinha um ponto fraco: o espaçador era um esquema fora de escala, sem a forma real da peça. Faltou verificar que a própria figura do TCC (adaptada da Coelce) já era a fonte das cotas e podia ser usada com a citação.

**Busca das imagens oficiais.**

| Estrutura | Documento | Situação |
|---|---|---|
| Cruzeta N1 (tangente, normal) | desenho 031.042 do padrão PE-C 031 (Coelce/Enel CE, rev. 4, 2016), citado na ET nº 135 da Enel CE (2018) | a ET 135 está no site da Enel, mas o desenho não vem anexado; o PE-C 031 só aparece em cópias de terceiros (Scribd, PDFCoffee), que bloqueiam acesso automatizado e não foram usadas |
| Espaçador losangular 15 kV | Enel, ET nº 2078 (PM-Br 530.01.3), versão 3, 2022, figura 1; vale para Enel CE, GO, RJ e SP | publicado no site da Enel; a figura foi recortada e entra no tutorial com a fonte e o link |

A ET 2078 deixa as distâncias entre os berços a cargo do fabricante (nota 2 da figura), então ela não traz Dab e Dac e não substitui as cotas do TCC no cálculo das impedâncias.

**O que mudou.**

- Painel *Trecho da rede* e tutorial *Dados da rede e validação*: os desenhos em SVG saíram e entraram os recortes da figura do TCC (cruzeta N1 e espaçador, extraídos do PDF a 300 dpi), com a legenda "Fonte: TCC de Rodrigues (2015), adaptado do padrão de estruturas da Coelce (atual Enel CE)". As figuras ficam sobre fundo branco nos dois temas.
- Tutorial: figura do espaçador losangular da ET 2078 da Enel, com a fonte e o link do documento, e nota sobre a N1 oficial não publicada.
- `assets/img/`: as três figuras em PNG de 16 tons de cinza (10 a 54 KiB). O gerador de arquivo único passou a embutir essas imagens como data URI.
- `fontes/`: TCC (versão pós-defesa, revisão 3) e tarefa do Classroom, os mesmos arquivos do repositório da Equipe 2, com um `README.md` que descreve cada um e lista as normas da Enel só por link.
- `README.md`: árvore da estrutura do repositório no formato da Equipe 2, referência às normas da Enel e nota de que `fontes/` e `assets/img/` não estão sob a licença MIT.

A pasta `docs/` manteve o nome (a Equipe 2 usa `documentacao/`) para não quebrar os links já publicados.

#### Pranchas técnicas no estilo da Equipe 2

**Pedido:** deixar as figuras das estruturas mais vivas, como a prancha do simulador da Equipe 2 (folha com moldura, cores, cotas definidas e legenda), chegando o mais perto possível dela.

As figuras em preto e branco do TCC deram lugar a pranchas em SVG no mesmo estilo: folha branca com moldura dupla, cotas com setas e rótulo em caixa, fases A, B e C em vermelho, azul e verde, isoladores de pino em porcelana marrom, poste e cruzeta de concreto, linha de terra hachurada e selo com o nome da estrutura e a DMG. Na rede compacta: poste lateral, braço tipo C de aço, mensageiro (M), espaçador de polímero marrom com centro vazado e aletas, e cabos com cobertura. Abaixo de cada prancha há uma legenda. A figura original do TCC continua no painel, recolhida em "Figura original do TCC", e aparece aberta no tutorial.

Duas diferenças em relação à prancha da Equipe 2, porque ela diverge do TCC:

- Na N1 da Equipe 2 o poste fica a cerca de 1,0 m da fase A e 0,2 m da fase B, com a cruzeta deslocada. O TCC dá 900 mm e 300 mm; aqui o poste fica nessas posições e a cruzeta é centrada nele, com as fases externas simétricas (900 mm para cada lado).
- No espaçador, a figura do TCC é esquemática: as cotas de 130 mm e 400 mm até o mensageiro não fecham com 305 mm entre A e B e 285 mm até C (dariam cerca de 310 mm de A até C, e 200 mm em vez de 260 mm do mensageiro até B). A prancha posiciona as fases por Dab, Dac e Dbc, que são os valores que entram na DMG, e não mostra as cotas até o mensageiro.

### 9.11 Rodada 12: revisão da documentação e limpeza

**Pedido:** revisar a documentação, confirmar se os resultados batem com o TCC, listar o que do TCC não foi implementado, avaliar se o objetivo do artigo foi atingido e excluir arquivos sem uso.

- Resultados: `node tools/validation-report.js` regenerou `docs/VALIDACAO.md` sem nenhuma diferença; os 25 testes passam.
- Nova conferência: as DMGs da N1 e do espaçador reproduzem a reatância X1 da Tab. 4.4 para três dos quatro cabos (METODOLOGIA, seção 1).
- METODOLOGIA ganhou a seção 9, com a lista atualizada do que fica fora do simulador; a lista antiga deste registro ficou marcada como histórica.
- Código sem uso removido: gráfico de linha do tempo (`charts.timeline` e as cores por categoria), da antiga aba de sequência de eventos; janela "Resumo da simulação" e a função `relayLine`; exportação `pathDevices`; 38 linhas de CSS de componentes que saíram da interface (barra de estado, etapas e cadeias antigas, linha do tempo, exemplos, leitura de correntes, lançadores e rodapé). Nenhum arquivo inteiro estava sem uso.
- README e guia: referências a "janela" corrigidas para os lugares atuais (painel e tutorial).

### 9.12 Rodada 13: documentos com o estado atual

**Pedido:** refazer os documentos da pasta `docs` com o estado atual, porque o registro ainda tinha frases da fase inicial, como a falta de acesso à pasta ARTIGO_REI.

- Registro reorganizado: seções 1 a 8 com o estado atual e esta seção 9 com o detalhamento por rodada. A primeira versão da reorganização cortou o detalhamento; ele foi restaurado depois que a equipe questionou os cortes (seção 5).
- METODOLOGIA, guia e README: referências a abas e seções antigas corrigidas; METODOLOGIA, seção 9, passou a listar também o que o simulador reproduz do TCC.

### 9.13 Rodada 14: novidades da versão de 30/11 da Equipe 2

**Pedido:** verificar a versão atualizada do simulador da Equipe 2 e trazer: (1) idiomas, com prioridade para inglês, espanhol e português, e alemão e chinês se possível; (2) botão pequeno para o TCC; (3) tutorial completo no botão ?, com vários passos e a opção de pular; (4) abrir em Inserção manual; (5) mudanças nas informações técnicas, como no coordenograma; (6) exportação CSV da falta e um .zip com coordenograma, curtos e demais resultados; (7) animações novas; (8) configurações novas (fonte da interface e dos diagramas, metros, quilômetros ou unidades inglesas, automáticas no inglês mas sempre alteráveis, e simulação didática ou em tempo real), mantendo a tela limpa e o texto nos tutoriais.

**Como foi feito.**

- **Idiomas.** Em vez de reescrever cada texto do código com chaves de tradução, um tradutor observa o DOM e troca o texto renderizado por modelos (números, identificadores e listas viram marcadores). Os modelos foram coletados automaticamente: 1.135 textos, navegando por todas as telas, casos, janelas, ensaios e tutoriais com o Playwright e rodando simulações variadas no Node para as mensagens do motor. Inglês e espanhol cobrem 1.097 modelos (os demais são códigos e títulos bibliográficos, mantidos no original); alemão e chinês, 567, com o inglês nos textos longos. Ao voltar ao português o texto fica idêntico ao original, e a animação continua a 60 quadros por segundo com a tradução ativa.
- **Unidades.** Automático (inglesas no inglês), metros, quilômetros ou inglesas, em qualquer idioma.
- **TCC.** Botão no cabeçalho que abre o PDF de `fontes/`.
- **Tutorial guiado.** Boas-vindas na primeira visita com tutorial completo (19 passos), cinco partes avulsas e Pular; destaque do elemento, Anterior, Avançar, teclado e Esc.
- **Início em Inserção manual**, sem mudar a ordem das abas.
- **Coordenograma.** Ponto de operação com linha até o eixo do tempo, etiqueta da corrente de falta e quadro com o relé e o elemento que atuou; com um relé só, linhas do pickup e do instantâneo; leitura do tempo de cada curva ao passar o mouse; botão ⤢ para ampliar. A Equipe 2 filtra as curvas pelo caminho energizado até a falta; aqui isso já era feito desde a rodada 9 (rede no instante da falta).
- **Animações.** Mensagens GOOSE com etiqueta em pílula e a latência ("SL = 1 (bloqueio) · 3 ms"), anel no relé que recebe e anel pulsante no ponto de operação do coordenograma.
- **Exportação.** *Baixar CSV* e *Resultados (.zip)* no Passo a passo, no idioma escolhido.
- **Configurações.** Fonte da interface e dos diagramas (pequena, média, grande) e ritmo didático ou tempo real.

**Erros antigos encontrados pela coleta de textos.** A janela Diagrama de tempos quebrava quando aberta sem simulação (função `noSim` removida na rodada 7) e a janela Resultado do ensaio mostrava a palavra "null". Os dois foram corrigidos. A coleta também mostrou que algumas mensagens do motor usavam ponto decimal no português ("10.0 s"), agora com vírgula.

### 9.14 Rodada 15: painel, idioma no tutorial, repositório e critérios do comparativo

**Pedido:** (1) seletor de idioma com globo no tutorial e o tutorial nos idiomas do site; (2) tirar o diagrama de tempos do Passo a passo e aproximar o painel do da Equipe 2, mantendo o que for importante; (3) repositório no formato do da Equipe 2, com README curto e a menção ao site; (4) conferir se os critérios das duas simulações batem, para o comparativo do artigo. O comparativo ficou primeiro fora do repositório e, a pedido da equipe, entrou em `documentacao/COMPARATIVO_CLAUDE_GEMINI.md`, com os simuladores chamados de Claude e Gemini.

- **Tutorial.** Globo no canto superior direito das boas-vindas e de cada passo; os textos do tutorial foram traduzidos também para alemão e chinês.
- **Painel.** Passo a passo em quatro cartões numerados com o estado à direita (a frase da falta fica acima); o diagrama de tempos saiu do Passo a passo e continua nos resultados de ensaio e no .zip. Informações da falta em dois cartões (resumo e Thévenin; proteção e curva) mais os relés do caminho. Trecho da rede em dois cartões (dados elétricos e topologia; geometria).
- **Repositório.** `css/` e `js/` passaram para `assets/`, `docs/` virou `documentacao/` e o README ficou curto (identificação, site, estrutura, execução e links); o conteúdo longo foi para `documentacao/DESCRICAO_DO_SIMULADOR.md`.
- **Critérios.** Para comparar nas mesmas condições, as faltas base passaram para a barra do fim do trecho (o ponto da tabela de curtos do TCC, que a Equipe 2 usa), "Temporária T2" deu lugar a "Falta em T2" permanente, e o tipo e o regime das faltas base passaram a ser escolhidos na barra, como na Equipe 2. Os dados de entrada das duas equipes foram comparados valor a valor e os 16 trechos simulados nos dois simuladores; as diferenças restantes estão na seção 7.
- **Desempenho.** Os dicionários de tradução (287 KB) passaram a ser baixados só quando outro idioma é escolhido.

### 9.15 Rodada 16: Informações da falta e Trecho da rede como no simulador da Equipe 2

**Pedido:** a etapa Informações da falta tinha virado "relé que atuou" e "caminho completo" (fase e neutro), o coordenograma tinha saído de Trecho da rede e o modo neutro não indicava a Ref. FT. A equipe pediu as duas abas exatamente como no simulador da Equipe 2.

- **Referência.** Estrutura lida no código da Equipe 2 (commit 07ebc17): `index.html` (abas) e `assets/js/charts_svg.js` (`renderRelayTccCurve`, `getCoordinogramDeviceSeries`, `getCoordinogramRefCurrent`, `buildCoordinogramSummaryTableHtml`).
- **Informações da falta.** Dois cartões: Resumo e impedâncias de Thévenin (falta e regime, ponto da falta, Z1, Z0 e a tabela Tipo, Calculado e TCC Tab. 4.7) e Proteção e curva TCC (IED e curva, pickup com M, ciclo com o tempo morto, selo Proteção Fase ou Neutro, curva tempo × corrente do relé que abriu primeiro com Ip, 50 e o ponto de operação, e o tempo total). Saíram os botões Relé que atuou e Caminho completo e o cartão dos relés do caminho.
- **Trecho da rede.** Dados elétricos e topologia, Geometria dos condutores, Coordenograma do alimentador e Automação (SRA), nessa ordem. O coordenograma traz os relés entre a fonte e o trecho (com 01Z1/01Z2 quando a fonte é a SE AQZ, como na Equipe 2), botões Fase (50/51) e Neutro (50N/51N), linha de referência rotulada (Icc da falta simulada quando o trecho e a grandeza coincidem com os da falta; senão Ref. 3F ou Ref. FT, curto na barra do fim do trecho), relé atuante destacado, legenda, tabela (dispositivo, curva, Ip, TD, 50 ou 50N, tempo na referência) e a frase da margem da retaguarda. Os botões Coordenogramas do TCC e Critérios passaram para o fim desta aba.
- **Tempos.** As curvas e a tabela somam a abertura do disjuntor (50 ms), como o tempo total do Passo a passo. Para a falta em T1, Δt da retaguarda 01Z1/01Z2: 490 ms em fase e 754 ms em neutro (Ref. FT = 1.620 A), os mesmos valores do simulador da Equipe 2; os tempos absolutos ficam 13 ms abaixo dos dela pela diferença no processamento do relé (seção 7).
- **Diferença mantida.** Nos trechos alimentados pelas SEs ESB e AGF o coordenograma usa a fonte real nos dois simuladores para escolher os relés; a corrente da falta simulada, que vira a referência, a Equipe 2 calcula pelo caminho de AQZ (seção 7).
- **Curva da proteção de barramento.** A equipe estranhou a curva de 01Z1/01Z2 diferente da do simulador da Equipe 2 no mesmo caso. A causa é o instantâneo de 4.079 A: aqui ele segue o esquema de proteção (bloqueado no convencional, como diz a seção 3.3.2 do TCC, e habilitado com seletividade lógica e 50BF), e a Equipe 2 o desenha sempre habilitado. Com o esquema IEC 61850 as duas curvas coincidem. Para aproximar o desenho, o gráfico passou a usar a faixa de 0,05 a 20 s e a corrente até a década acima da referência, com rótulos 1-2-5, o prolongamento tracejado do 51 depois do instantâneo e as curvas cortadas na área do gráfico.
- **Tradução.** 78 textos novos ou que estavam sem tradução desde a rodada 15 (Resumo, Proteção e curva TCC, Dados elétricos, Automação), em inglês, espanhol, alemão e chinês, incluindo as variantes do modo neutro (Ref. FT).

### 9.16 Rodada 17: menus Proteção e de regime, falha de disjuntor pelo menu

**Pedido:** colocar na barra o menu Proteção do simulador da Equipe 2 (seletividade lógica, self-healing e 50BF) e mais opções de falta permanente ou temporária, nos idiomas do site. Durante a rodada, a equipe apontou que, com o 50BF ligado, o Passo a passo ainda mostrava o ciclo 79, enquanto na Equipe 2 o fluxo já mudava.

- **Referência.** `index.html` e `assets/js/ui_controls.js` da Equipe 2 (commit 07ebc17): `renderProtectionMenuContent`, `toggleFaultPermMenu` e `getCurrentFaultCycleCapabilities`.
- **Menu Proteção.** Nas duas barras (faltas base e inserção manual). Seletividade lógica liga também o 50 da proteção de barramento, que no esquema convencional fica bloqueado (seção 3.3.2 do TCC); self-healing liga o SRA; falha de disjuntor (50BF) liga a função 50BF e trava o disjuntor do relé que atuaria. A simulação é refeita a cada mudança. As opções detalhadas continuam em Configurações.
- **Causa da diferença no 50BF.** Aqui o 50BF ligado só habilitava a função, e o disjuntor só falhava se fosse travado à mão (Inserção manual, Falha de disjuntor). Na Equipe 2 o botão do 50BF já simula a falha (52A = 1). Agora o menu faz o mesmo: uma simulação prévia identifica o relé que atua e o disjuntor dele é travado (aparece marcado no diagrama).
- **Passo a passo com falha de disjuntor.** Quando o relé que atua tem o disjuntor travado e o 50BF manda o trip remoto, a etapa 2 vira Falha de disjuntor (50BF), com a sequência trip, temporização BFD, GOOSE BFT e abertura da retaguarda; a etapa 1 passa a Detecção e trip, com o estado "falha 52". Na falta em T1: 21I7 dá trip em 862 ms, o 50BF atua 200 ms depois, 01Z1/01Z2 recebe o trip remoto em 1,07 s e o SRA abre RS1, 21I6, 21I5 e 21I4 e recompõe por RL3, RL2, RL4 (depois de abrir RS6) e RL1, deixando 191 A sem suprimento.
- **Menu do regime.** Permanente, ou temporária extinta no 1º, 2º ou 3º tempo morto; as opções seguem o ciclo do relé que atua (21I7, 1I+2T: três; RS1, 3I: duas; um relé sem religamento: só permanente), com o tempo morto de cada religamento. O motor passou a aceitar o número do tempo morto em que a falta se extingue (`temporary: n`), com teste automático.
- **Tradução.** Textos dos menus e da etapa 50BF em inglês, espanhol, alemão e chinês. "Ref." entrou na lista de abreviações do tradutor, que partia a frase da margem da retaguarda em "Ref. FT".

### 9.17 Rodada 18: animações das chaves e das mensagens

**Pedido:** a Equipe 2 anima o GOOSE até 01Z1 e 01Z2 e sempre aponta para a chave que vai abrir ou fechar; fazer algo semelhante.

- **Referência.** `emitGooseSignal` e `renderGooseOverlay` em `assets/js/diagram_svg.js` da Equipe 2 (commit 07ebc17): arcos tracejados com pacote, seta no destino e rótulo, nas cores SL, TRIP, ISOL e RESTORE; os comandos de isolamento e recomposição partem do relé que atuou.
- **O que faltava aqui.** O arco ia só até o primeiro desenho do destino: a proteção de barramento é um equivalente (01Z2) desenhado duas vezes (01Z1 e 01Z2), e só 01Z2 recebia a seta. Os comandos do SRA não tinham arco; a chave só piscava. O GOOSE enviado em t = 0 (bloqueio da seletividade lógica na partida) era consumido ao carregar a simulação e nunca aparecia.
- **Agora.** Cada mensagem vai para todos os desenhos do destino, com seta na chegada, pacote animado, rótulo e anel. Os comandos do SRA saem do relé que detectou a falta, com "SRA: abrir" em verde e "SRA: fechar" em vermelho, as cores dos estados das chaves na convenção do TCC. Quando um disjuntor abre ou fecha, ele pulsa na cor do novo estado com o rótulo "abriu" ou "fechou". Os eventos de t = 0 ficam para o play.
- **Tradução.** Rótulos do GOOSE (que antes não eram traduzidos), dos comandos e da mudança de estado em inglês, espanhol, alemão e chinês.
