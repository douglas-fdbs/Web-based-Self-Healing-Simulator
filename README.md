# Aquiraz Self-Healing

Simulador web didático da proteção de sobrecorrente, das funções distribuídas da norma IEC 61850 (mensagens GOOSE) e da recomposição automática (self-healing) da rede de distribuição em 13,8 kV de Aquiraz, no Ceará.

O simulador foi desenvolvido com assistência do Claude (Anthropic) pela Equipe 3 (Douglas, Júlio e Kênio) para o artigo *Desenvolvimento de Simuladores Web de Self-Healing Assistido por Inteligência Artificial: Estudo Comparativo entre Gemini e Claude*, da disciplina THP7244 (REI: Proteção, Controle e Otimização), UFC, 2026.2, sob orientação dos professores Raimundo Furtado Sampaio e Lucas Silveira Melo.

A referência principal é o TCC de Mário Sérgio de Lima Rodrigues (UFC, 2015), *Teste e validação das funções de proteção baseadas na norma IEC 61850 propostas para implantação no projeto piloto da rede de distribuição inteligente de Aquiraz*.

**Acesso pela web:** <https://douglas-fdbs.github.io/Web-based-Self-Healing-Simulator/> (GitHub Pages, publicado a partir da branch `main`; veja a seção *Publicação no GitHub Pages*).

**Fontes do trabalho:** a pasta [`fontes/`](fontes/) traz o TCC de Rodrigues (2015) e a tarefa da disciplina no Classroom, como no repositório da Equipe 2.

**Guia de uso passo a passo:** [`docs/GUIA_DE_USO.md`](docs/GUIA_DE_USO.md) (o resumo está na aba *Tutoriais* do site). Ele explica cada parte da tela, traz roteiros com o que se obtém em cada um e indica onde está cada figura e tabela do TCC.

**Documentação:** [`docs/METODOLOGIA.md`](docs/METODOLOGIA.md) (modelos, premissas e o que do TCC fica fora), [`docs/VALIDACAO.md`](docs/VALIDACAO.md) (comparação com o TCC, gerada do código) e [`docs/REGISTRO_DESENVOLVIMENTO.md`](docs/REGISTRO_DESENVOLVIMENTO.md) (pedidos da equipe, decisões, erros do agente e divergências do TCC, para o artigo).

## Como executar

1. Abra o arquivo `index.html` em um navegador (Chrome, Edge ou Firefox). Não há instalação nem servidor: os scripts são carregados direto do disco.
2. Para gerar uma versão em arquivo único (útil para enviar por e-mail), com Node.js 18 ou superior:

   ```bash
   npm run build:standalone
   ```

   O arquivo sai em `dist/aquiraz-self-healing.html`.
3. Para rodar a validação automática contra as tabelas do TCC:

   ```bash
   npm test
   ```

4. Para publicar no GitHub Pages, veja a seção abaixo.

## Publicação no GitHub Pages

O site é estático (HTML, CSS e JavaScript, sem etapa de build), então o GitHub Pages serve o `index.html` da raiz como está. O arquivo `.nojekyll` desliga o processamento Jekyll.

Configuração, feita uma vez por quem administra o repositório:

1. O repositório precisa ser público (já é) ou estar num plano pago do GitHub.
2. *Settings → Pages → Build and deployment → Source: Deploy from a branch*.
3. *Branch: `main`*, pasta */ (root)*, *Save*.
4. Em um a dois minutos o endereço <https://douglas-fdbs.github.io/Web-based-Self-Healing-Simulator/> fica no ar. Cada push ou merge na `main` atualiza o site.

## O que o simulador faz

**Rede.** Topologia da Fig. 4.2 do TCC ("Topologia do sistema de distribuição Aquiraz"), com os dados elétricos das Tabs. 4.1 a 4.13 e dos Anexos A e B de Rodrigues (2015).

**Interface.** Segue a organização do simulador da Equipe 2: cabeçalho (Exportar PNG, botão do TCC, idioma, tema claro ou escuro e ? para o tutorial guiado), abas de modo (Faltas base, Inserção manual, Configurações e Tutoriais), barra de controles do modo e o diagrama. O site abre em *Inserção manual*. Ao escolher ou inserir uma falta aparecem a reprodução (velocidade de 0,25x a 5x; a simulação começa no play) e o painel recolhível *Informações técnicas*, com as abas Passo a passo (etapas animadas, religamento em serpentina e exportação), Informações da falta (impedância no ponto, relé que atuou, coordenograma com ponto de operação, leitura ao passar o mouse e ampliação) e Trecho da rede (condutor, carregamento, prancha da estrutura e chaves). No computador a tela é fixa: a rede aparece inteira e só o painel rola. Configurações e Tutoriais abrem em página própria. Os textos do site descrevem o conteúdo sem citar números de figuras e tabelas do TCC.

**Idiomas e unidades.** Português, inglês e espanhol completos; alemão e chinês na interface (menus, botões, títulos e tabelas), com o inglês nos textos longos. As unidades de comprimento podem ser automáticas (inglesas em inglês), metros, quilômetros ou inglesas (pés e milhas), em qualquer idioma. Os números seguem o separador decimal do idioma. A tradução é feita sobre o texto já renderizado (`js/ui/i18n.js`), com dicionários em `js/i18n/`; o roteiro para atualizá-los está na seção *Traduções*.

**Tutorial guiado.** Na primeira visita abre uma janela de boas-vindas com o tutorial completo, as partes avulsas (visão geral, inserção manual, informações técnicas, faltas base, configurações) e a opção de pular. O botão ? reabre a qualquer momento. Cada passo destaca um elemento da tela, com Anterior, Avançar e Pular.

**Exportação.** No *Passo a passo*: *Baixar CSV* (resumo da falta, correntes de curto no ponto e eventos, no idioma escolhido) e *Resultados (.zip)*, com tabelas CSV (resumo, eventos, curtos no ponto, relés do caminho, mensagens GOOSE, recomposição, trechos ao final), coordenogramas de fase e neutro, diagrama de tempos e diagrama unifilar no fim da simulação em SVG e PNG, além de `resumo.json`.

**Reprodução.** Ritmo *didático* (câmera lenta nos milissegundos da proteção e avanço rápido nos tempos mortos) ou *tempo real* (1x = 1 s por segundo), escolhido em Configurações, onde também ficam o tamanho da fonte da interface e dos diagramas.

**Contingências.** Falta em qualquer ponto de qualquer trecho (clique no diagrama): trifásica, bifásica, fase-terra franca, fase-terra mínima (Rc = 100 Ω) ou com resistência definida pelo usuário; permanente ou temporária. Também perda de subestação, falta no barramento de 13,8 kV da SE AQZ, falha de abertura de disjuntor e comandos manuais de abrir/fechar com intertravamento contra paralelismo.

**Proteção.** Relés SEL-751 modelados com elementos 50P/51P/50N/51N (curvas IEC e IEEE), ciclo de religamento pelo critério do autor (na SE, `1I+2T` = um religamento instantâneo e dois temporizados, isto é, aberturas 50, 50, 51, 51; nos religadores de linha, `3I` = três aberturas), bloqueio, rearme e grupos de ajuste selecionados automaticamente conforme o sentido de alimentação, como no RL3 (função SIAP do projeto Aquiraz).

**IEC 61850.** Seletividade lógica (bloqueio do instantâneo a montante por GOOSE) e falha de disjuntor (50BF) com trip remoto, latência configurável, perda seletiva de mensagens e a solução do TCC com bloqueio do 51 e 51 de retaguarda com somador de 200 ms. Os datasets e nós lógicos seguem a Tabela 5.1 do TCC.

**Self-healing (SRA).** Localização da falta pelos indicadores de partida dos relés, isolamento da zona e restauração pela alternativa que recompõe mais carga sem ultrapassar a ampacidade dos cabos nem o pickup de fase dos relés, inclusive dividindo ilhas quando a transferência completa não cabe.

**Animação e análises.** Com *Correntes nos trechos* ligado (padrão), corrente de cada trecho e fluxo animado com a cor da subestação que alimenta o trecho. Câmera lenta automática nos transitórios de milissegundos e avanço rápido nos tempos mortos, multiplicados pela velocidade escolhida; arcos das mensagens GOOSE, contagem regressiva do religamento e registro de eventos exportável em CSV. Diagrama exportável em PNG com legenda. Coordenograma do caminho da falta, curtos-circuitos comparados ao TCC, carregamento por trecho e edição dos ajustes.

**Critérios de coordenação.** O botão *Critérios*, no painel *Informações da falta*, abre a janela que verifica as margens de coordenação e a sensibilidade das cadeias de alcance máximo (seção 4.7.1 do TCC) no esquema escolhido e mostra os pares fora do critério.

**Gráficos do TCC.** Coordenogramas de fase e neutro das Figs. 4.9 a 4.13 (cadeias de alcance máximo da Fig. 4.6), famílias de curvas IEC e IEEE (Fig. 2.3 e Tab. 2.1), gráficos I × t dos ensaios de sobrecorrente (Figs. A1 a A4) e diagrama de tempos no estilo do Sequenc (Figs. 5.12 a 5.22), com partida, bloqueio recebido, estado do disjuntor, trip, 50BF e religamento de cada relé. A tabela de ajustes mostra o estado do religamento (repouso, ciclo ou bloqueio, Fig. 3.13).

**Ensaios do Capítulo 5.** Os ensaios de laboratório descritos no TCC, os religamentos isolados do Apêndice B, os pontos de sobrecorrente do Apêndice A e cinco ensaios fase-terra que só aparecem nos relatórios da mala de testes (religamento, seletividade lógica e 50BF nos pares AQZ_MT/AQZ, AQZ/RL1 e RL1/RL2) podem ser executados em *Tutoriais*, *Ensaios de laboratório*, com o valor citado no TCC, o valor medido no relatório da mala CE-6006 e o valor simulado.

## Validação

Resumo (detalhes em [`docs/VALIDACAO.md`](docs/VALIDACAO.md), gerado por `node tools/validation-report.js`):

| Verificação | Resultado |
|---|---|
| Curtos 3F, 2F, FT e FTm nas 18 barras da Tab. 4.7 do TCC | maior erro de 0,061% |
| Curtos da planilha de cálculos do TCC (42 barras, fontes AQZ, ESB e AGF) | maior erro de 0,0098% |
| Impedâncias dos trechos a partir dos cabos (Tabs. 4.4 e 4.5 contra Tab. 4.6) | diferença máxima de 0,0006 pu |
| Recomposição da Fig. 4.3 do TCC (falta em T1) | abre RS1 e fecha RL1, como no TCC |
| Ensaios do Cap. 5 contra os relatórios da mala (18 ensaios) | mesmos comportamentos; tempos de trip e intervalos entre GOOSEs a até 12 ms dos medidos, com o processamento do relé calibrado em 13 ms |
| Ensaios de sobrecorrente do Apêndice A (40 pontos I × t, 4 relés) | curvas a até 1,7% e tempo definido a até 10 ms dos medidos |
| Religamentos do Apêndice B (AQZ, RL1, RL2 e AQZ + RL1) | mesmo número e tipo de aberturas e mesmo intervalo trip → religamento |
| Tab. 4.8 (curto e carga máximos de 18 relés, incluindo ESB, AGF e RS7 pela planilha) | iguais; carga com diferença nula e curto com erro máximo de 0,01% |
| Impedâncias dos 16 trechos contra a planilha do autor | diferença máxima de 0,5 × 10⁻⁴ pu |
| Pontos críticos de coordenação da seção 4.7.3 | os três reproduzidos pela verificação de critérios e pela simulação; nenhum par descoordenado com a solução proposta no TCC |

## Base: Fig. 4.2 e Tab. 4.13; extras

A base do simulador é a que o TCC documenta como final:

- **Topologia:** Fig. 4.2: SE Aquiraz (69/13,8 kV, alimentada pela Regional Aquiraz II) com quatro alimentadores e interligações normalmente abertas com as SEs Eusébio e Água Fria. Todos os cálculos, ajustes e ensaios do TCC usam essa rede.
- **Ajustes:** Tab. 4.13. Os relés que ficam fora dela (21S7 e 21S1 da SE ESB, 21I2 da SE AGF e RS7) usam os cálculos do autor na planilha do TCC, com o ciclo 1I+2T e tempo morto de 10 s da Tab. 4.11 e das abas "SE ESB" e "SE AGF".
- **Esquema convencional:** 50/50N da proteção geral de barra bloqueado, como descreve a seção 3.3.2.

Extras, para comparação, sem substituir a base:

- **Anexo B** (ajustes de campo), em *Configurações*, *Conjunto de ajustes*. O Anexo B não informa os atrasos do 50/50N: usam-se 0,1 s nos alimentadores (OAP 165/2013) e os atrasos da Tab. 4.13 nos religadores de linha;
- **ajustes do laboratório** (arquivo do SEL-751), só nos ensaios de laboratório.

## Estrutura do repositório

```text
Web-based-Self-Healing-Simulator/
├── index.html                 interface (abre direto no navegador; publicada no GitHub Pages)
├── css/style.css              estilos com tema claro e escuro
├── assets/img/                figuras das estruturas (recortes do TCC e da ET 2078 da Enel)
├── js/
│   ├── core/                  motor de cálculo, sem dependência de interface
│   │   ├── complex.js         aritmética complexa
│   │   ├── network.js         grafo da rede, energização, zonas, fluxo de carga
│   │   ├── shortcircuit.js    curto-circuito por componentes simétricas
│   │   ├── protection.js      curvas IEC, elementos 50/51, ciclo 79, grupos de ajuste
│   │   ├── coordination.js    verificação dos critérios de coordenação
│   │   ├── simulator.js       simulador de eventos discretos (proteção, GOOSE, 50BF, 79, SRA)
│   │   └── selfhealing.js     localização, isolamento e restauração
│   ├── data/                  dados da rede, ensaios e tutoriais, com a origem de cada valor
│   ├── ui/                    diagrama SVG, gráficos, painéis, janelas, exportação (PNG, CSV, .zip), tutorial guiado e tradutor
│   ├── i18n/                  dicionários en, es, de e zh (gerados por tools/i18n-build.js)
│   └── app.js                 controlador da interface e reprodução animada
├── tests/validation.test.js   validação automática (node --test)
├── tools/                     relatório de validação, gerador de arquivo único e ferramentas de tradução
│   └── i18n/                  modelos em português (keys.json) e traduções numeradas (en, es, de, zh)
├── docs/                      guia de uso, metodologia, validação e registro do desenvolvimento
├── fontes/                    documentos de base do trabalho
│   ├── README.md              o que é cada arquivo e normas da Enel referenciadas
│   ├── Tarefa Classroom.pdf   tarefa da disciplina, com o artigo alvo e a divisão das equipes
│   └── TCC_MarioSergio_2015_pós defesa (revisão 3).pdf   monografia de base (SE Aquiraz)
└── README.md
```

Os arquivos de `js/core` e `js/data` funcionam tanto no navegador quanto no Node.js, o que permite testar o motor sem a interface.

## Traduções

A interface é escrita em português. Para incluir ou corrigir traduções:

1. `node tools/i18n-harvest-node.js > coleta-node.json` e `node tools/i18n-harvest-ui.js > coleta-ui.json` coletam os modelos de texto (mensagens do motor e todas as telas do site).
2. `node tools/i18n-keys.js coleta-ui.json coleta-node.json` atualiza `tools/i18n/keys.json` e renumera os arquivos de tradução.
3. Traduza em `tools/i18n/<idioma>.txt` (uma linha por modelo: número, tabulação, texto; os marcadores `{0}`, `{1}` precisam ser mantidos).
4. `node tools/i18n-build.js en es de zh` gera `js/i18n/*.js` e confere os marcadores; `npm test` roda os testes do tradutor.

## Premissas e limitações

As premissas adotadas onde as fontes não informam o dado aparecem em *Tutoriais*, *Fontes e premissas* e em [`docs/METODOLOGIA.md`](docs/METODOLOGIA.md). As principais:

- carga dos trechos T7, T10 e T11 (a Tab. 4.2 informa só o total de 155 A) rateada pelo comprimento;
- ajustes dos alimentadores das SEs ESB e AGF e do religador RS7 (fora da Tab. 4.13) tirados da planilha de cálculos do autor e dos critérios das Tabs. 4.11 e 4.12;
- rede radial, correntes de carga somadas em módulo e queda de tensão aproximada (informativa);
- tempos fixos de interrupção do disjuntor (50 ms) e de transferência GOOSE (3 ms); processamento do relé de 0 ms na simulação livre (cálculo ideal, como no TCC) e de 13 ms nos ensaios, ajustável em *Configurações*;
- relés não direcionais, como o SEL-751 nos ensaios do TCC.

Divergências encontradas nas próprias fontes (por exemplo, o comprimento de T9 na Fig. 4.2 e na Tab. 4.5) também estão listadas nesse tópico. O que do TCC ficou fora do simulador está em [`docs/METODOLOGIA.md`](docs/METODOLOGIA.md), seção 9.

## Referências

- RODRIGUES, M. S. de L. *Teste e validação das funções de proteção baseadas na norma IEC 61850 propostas para implantação no projeto piloto da rede de distribuição inteligente de Aquiraz*. Monografia (Graduação em Engenharia Elétrica), Universidade Federal do Ceará, Fortaleza, 2015.
- NOBRE, F. W. de M. *Estudo para a definição dos grupos de ajuste da proteção da rede de distribuição Aquiraz*. Monografia (Graduação em Engenharia Elétrica), Universidade Federal do Ceará, Fortaleza, 2013. (Critério de recomposição pela maior carga restabelecida e grupos de ajuste por contingência, adotados no TCC. A primeira topologia, Fig. 4.1, foi implementada nas versões iniciais e removida a pedido da equipe.)
- VIEIRA, R. B. *Estudo das proteções para implantação no projeto piloto de redes inteligentes da Companhia Energética do Ceará em Aquiraz*. Monografia (Graduação em Engenharia Elétrica), Universidade Federal do Ceará, Fortaleza, 2015. (Citado no TCC como Vieira, 2015.)
- Pasta ARTIGO_REI (Google Drive da equipe): planilha de cálculos do TCC, arquivo de ajustes dos relés SEL-751 dos ensaios, relatórios da mala Conprove CE-6006, OAP 165/2013 da SE AQZ e estudos do ProteCAD.
- ENEL. Especificação Técnica nº 2078: *Espaçadores para Rede Compacta (PM-Br 530.01.3)*. Versão 3, 2022. (Figura do espaçador losangular no tutorial de dados.)
- ENEL DISTRIBUIÇÃO CEARÁ. Especificação Técnica nº 135: *Rede de Distribuição Aérea de Média Tensão*. Versão 1, 2018. (Nomenclatura das estruturas; N1 = cruzeta normal, tangente.)
- IEC 61850-5 e IEC 61850-8-1 (requisitos de comunicação e mapeamento GOOSE); IEC 60255-151 (curvas de tempo inverso).

## Licença

Código sob a licença MIT. Os documentos da pasta `fontes/` e as figuras de `assets/img/` (recortes do TCC e da especificação da Enel) pertencem aos seus autores e aparecem aqui como citação, com a fonte indicada.
