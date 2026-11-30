# Guia de uso do simulador Aquiraz Self-Healing

Este guia explica, passo a passo, como usar o site, o que cada parte da tela mostra e onde encontrar cada resultado do TCC de Rodrigues (2015). O mesmo conteúdo, resumido, está na aba **Tutoriais** do site. Estado da interface em 29/11/2026. No site, os textos descrevem o conteúdo sem citar números de figuras e tabelas do TCC; a correspondência com o TCC está na seção 5 deste guia.

## 1. Como abrir

| Forma | Como fazer |
|---|---|
| Link publicado | Abra <https://douglas-fdbs.github.io/Web-based-Self-Healing-Simulator/> (GitHub Pages). Não precisa instalar nada. |
| Arquivo local | Abra `index.html` (pasta do repositório) no Chrome, Edge ou Firefox. Funciona sem servidor e sem internet (só as fontes tipográficas vêm da internet). |
| Arquivo único | Rode `npm run build:standalone` e envie `dist/aquiraz-self-healing.html`. |

O site guarda no navegador o tema, o idioma, as unidades, o tamanho das fontes, o ritmo, a velocidade, o conjunto de ajustes e as opções da última visita. O botão **Restaurar ajustes e parâmetros originais** (Configurações) volta tudo ao padrão.

## 2. Mapa da tela

```
┌──────────────────────────────────────────────────────────────────────────┐
│ Cabeçalho: nome · Exportar PNG · TCC · idioma · tema · ? (tutorial)       │
├──────────────────────────────────────────────────────────────────────────┤
│ Abas de modo: Faltas base · Inserção manual · Configurações · Tutoriais   │
├──────────────────────────────────────────────────────────────────────────┤
│ Barra de controles: velocidade · faltas base (ou ferramentas manuais)     │
│ depois de iniciar uma falta: ⟲ ▶ ⏭ e relógio                              │
├───────────────────────────────────────────────┬──────────────────────────┤
│ Diagrama unifilar animado e legenda           │ Informações técnicas     │
│                                               │ (só depois de iniciar    │
│                                               │ uma falta; recolhível):  │
│                                               │ Passo a passo ·          │
│                                               │ Informações da falta ·   │
│                                               │ Trecho da rede           │
└───────────────────────────────────────────────┴──────────────────────────┘
```

O site abre em **Inserção manual**, só com o diagrama e as ferramentas. Ao escolher uma falta, aparecem a reprodução e o painel de informações, e a simulação fica parada em t = 0 até você pressionar **▶** (ou a barra de espaço). **⟲** volta à operação normal e fecha o painel. No computador a tela é fixa: o diagrama se ajusta à altura da janela e só o painel rola por dentro. Configurações e Tutoriais abrem em página própria, com o botão **Voltar ao diagrama**.

**Diagrama.** Cada trecho tem a cor da subestação que o alimenta: azul (Aquiraz), roxo (Eusébio) e laranja (Água Fria); cinza tracejado é trecho sem tensão. Quadrado vermelho é chave fechada e verde, aberta. Durante a simulação aparecem o raio no ponto da falta, a corrente de falta em vermelho, os selos **SL** (bloqueio por seletividade lógica) e **BLQ** (religamento bloqueado), a contagem do tempo morto e as mensagens em arco com uma seta apontando para a chave de destino: GOOSE de bloqueio (SL) e trip remoto do 50BF, que chegam aos dois disjuntores da barra (01Z1 e 01Z2), e os comandos do SRA ("SRA: abrir" em verde e "SRA: fechar" em vermelho, as cores dos estados), que partem do relé que detectou a falta. Quando um disjuntor muda de estado, ele pulsa na cor nova com o rótulo "abriu" ou "fechou". As correntes dos trechos e o fluxo animado vêm ligados; a chave **Correntes nos trechos** fica na legenda (e em Configurações).

**Velocidade.** O botão de velocidade abre um controle deslizante de 0,25x a 5x, com marcas em 0,25x, 0,5x, 1x, 2x, 3x e 5x e valores intermediários. No ritmo **didático** (padrão), em **1x** o tempo corre em câmera lenta nos transitórios de milissegundos e acelera nos tempos mortos, com uma pausa curta em cada evento. No ritmo **tempo real** (Configurações), 1x é 1 s simulado por segundo. **2x, 3x e 5x** aceleram tudo nessa proporção; **0,5x e 0,25x** desaceleram.

**Exportar PNG.** Baixa o diagrama no instante exibido, com legenda, instante e esquema.

**TCC.** Abre o PDF do TCC de Mário Sérgio (pasta `fontes/` do repositório).

**Idioma.** Português, inglês e espanhol em todo o site; alemão e chinês nos menus, botões, títulos e tabelas, com o inglês nos textos longos. Os números seguem o separador decimal do idioma.

**Tutorial guiado (?).** Abre sozinho na primeira visita: tutorial completo, uma parte avulsa ou Pular tutorial. O globo no canto superior direito do tutorial troca o idioma. Cada passo destaca um elemento da tela; as setas do teclado avançam e voltam e Esc fecha.

**Janelas.** Diagrama de tempos, mensagens GOOSE, tabela de ajustes, coordenogramas por alimentador, critérios e resultado de ensaio abrem em janelas que podem ser arrastadas, redimensionadas e fechadas no X ou com Esc.

## 3. Modos e painel de informações

| Modo | O que faz |
|---|---|
| **Faltas base** | Faltas prontas na barra, como no simulador da Equipe 2: T1 (exemplo de recomposição do estudo), T2, T5, T8, T12 (recomposição parcial) e T16, todas na barra do fim do trecho (os pontos da tabela de curtos do TCC), com o tipo escolhido ao lado. Também fase-terra mínima em T5, perda da SE ESB e falta na barra AQZ. Passe o mouse sobre o botão para ver o que acontece. Depois do tipo vêm dois menus, como no simulador da Equipe 2. **Proteção** liga e desliga a seletividade lógica (GOOSE, que também habilita o 50 da proteção de barramento), o self-healing (SRA) e a falha de disjuntor (50BF), que trava o disjuntor do relé que atua e mostra o trip remoto da retaguarda no lugar do ciclo de religamento. O menu do regime (**Permanente**) oferece a falta permanente ou temporária extinta no 1º, 2º ou 3º tempo morto, conforme o ciclo do relé que atua. Mudar uma opção refaz a simulação. |
| **Inserção manual** | Três ferramentas. **Inserir falta**: escolha tipo e resistência, os menus **Proteção** e de regime (os mesmos das faltas base) e clique no ponto do trecho (ou no barramento da SE Aquiraz); a simulação começa na hora. **Manobrar chaves**: clique em um religador para abrir ou fechar, ou no barramento de uma SE para tirá-la ou devolvê-la ao serviço. **Falha de disjuntor**: clique em um religador para travar o disjuntor (o relé dá trip, mas ele não abre) e depois insira uma falta. |
| **Configurações** | Esquema de proteção (Convencional ou IEC 61850), self-healing, camadas visuais, idioma, unidades de comprimento (automático, metros, quilômetros ou inglesas), fonte da interface e dos diagramas, ritmo da animação (didático ou tempo real), conjunto de ajustes (do estudo ou de campo), funções IEC 61850 (seletividade lógica, 50BF, instantâneo da barra, bloqueio estendido ao 51, qualidade da mensagem, latência, BFD, somador, perda de mensagens) e parâmetros da simulação. |
| **Tutoriais** | Só informação de ajuda, em nove tópicos com Anterior e Próximo: visão geral da rede, como usar, proteção de sobrecorrente, religamento, IEC 61850, self-healing, ensaios de laboratório, dados da rede e validação (estruturas, cabos, curtos, TCs) e fontes. O que é configurável fica em Configurações. |

| Aba do painel | Conteúdo |
|---|---|
| **Passo a passo** | Três cartões de resumo (corrente de falta, relé e ciclo, primeira abertura e tempo morto), a frase da falta aplicada e quatro cartões numerados, como no simulador da Equipe 2, com o estado à direita: detecção (elemento e tempo, seletividade lógica, 50BF), ciclo de religamento em serpentina, isolamento e recomposição. O cartão da etapa atual fica destacado. Embaixo: GOOSE, **Baixar CSV**, **Resultados (.zip)** e o registro completo de eventos. |
| **Informações da falta** | **Resumo e impedâncias de Thévenin**: falta e regime, ponto da falta, Z1 e Z0 e as correntes 3F, 2F, FT e FTm ao lado dos valores da Tab. 4.7 do TCC (n/d quando o ponto não está na tabela). **Proteção e curva TCC**: IED e curva, pickup com o múltiplo, ciclo de religamento, o tipo de proteção (fase ou neutro) e a curva tempo × corrente do relé que abriu primeiro, com as linhas do pickup e do instantâneo, o ponto de operação e o tempo total (relé mais abertura do disjuntor); ⤢ amplia. |
| **Trecho da rede** | **Dados elétricos e topologia** (trecho e alimentador, suprimento e socorro, extensão e cabo, carregamento, z1 e z0), **Geometria dos condutores** (prancha técnica, espaçamentos, DMG e a figura original do TCC), **Coordenograma do alimentador** e **Automação (SRA)** (religador da SE, chaves de isolamento, interligação normalmente aberta e manobras da simulação). O coordenograma mostra os relés entre a fonte e o trecho, em **Fase (50/51)** ou **Neutro (50N/51N)**, com a linha de referência: a corrente da falta simulada no trecho em falta, ou **Ref. 3F** e **Ref. FT** (curto na barra do fim do trecho) nos demais casos e na outra grandeza. O relé atuante aparece destacado; a tabela traz curva, pickup, dial, instantâneo e tempo na referência, e a frase de baixo dá a margem Δt da retaguarda. No esquema convencional o instantâneo da proteção de barramento (01Z1/01Z2) fica bloqueado, como na seção 3.3.2 do TCC, e a curva dela não tem o degrau do 50; com seletividade lógica e 50BF (IEC 61850) o degrau aparece em 4.079 A. O tracejado mostra o 51 depois do instantâneo. Para um religador: estado e ajustes, com Editar ajustes. Para o barramento de uma SE: equivalente e curto na barra. |

## 4. Roteiros passo a passo

### Roteiro 1. Primeira simulação: falta permanente em T1

1. Em **Faltas base**, clique em **Falta em T1** e pressione **▶**.
2. 21I7 abre pelo instantâneo, religa, abre de novo e, depois de três religamentos, bloqueia. O self-healing abre RS1 e fecha RL1.
3. **O que você obtém:** T2 passa a ser alimentado pela SE Eusébio (cor roxa), como no exemplo de recomposição do TCC. O **Passo a passo** mostra as quatro aberturas (50, 50, 51, 51) e os tempos mortos de 10 s.

### Roteiro 2. Falta em qualquer ponto

1. Abra **Inserção manual** e mantenha **Inserir falta**.
2. Escolha o tipo (trifásica, bifásica, fase-terra ou fase-terra mínima com Rc = 100 Ω), a resistência e, se quiser, a falta temporária no menu do regime.
3. Clique no ponto do trecho. **Informações da falta** mostra as correntes de curto no ponto e a curva do relé; **Trecho da rede**, o coordenograma do alimentador.

### Roteiro 3. Convencional x IEC 61850

1. Em **Configurações**, esquema **Convencional**.
2. Em **Inserção manual**, falta trifásica no início de T9 (logo depois de RS4): RS4 e 21I5 abrem juntos, um dos pontos críticos de coordenação apontados no TCC.
3. **⟲**, troque o esquema para **IEC 61850** e repita: RS4 bloqueia 21I5 por GOOSE e só RS4 abre. O botão **GOOSE** lista as mensagens.

### Roteiro 4. Falha de disjuntor (50BF)

Pelo menu: em **Faltas base**, **Proteção**, ligue **Falha de disjuntor (50BF)** e escolha **Falta em T1**. O disjuntor de 21I7 trava, o 50BF manda o trip remoto à proteção de barramento 01Z1/01Z2 e o Passo a passo mostra a etapa Falha de disjuntor (50BF) no lugar do religamento. Para escolher o religador que falha:

1. Em **Configurações**, esquema **IEC 61850**.
2. **Inserção manual**, **Falha de disjuntor**: clique em RS4.
3. **Inserir falta**: clique no início de T9. RS4 dá trip sem abrir; 200 ms depois o 50BF faz 21I5 abrir por trip remoto.

### Roteiro 5. Coordenogramas e critérios

Depois de uma falta, **Trecho da rede** mostra o coordenograma do alimentador até o trecho, em fase e neutro. **Coordenogramas do TCC** mostra 21I7, 21I6, 21I5, 21I4 ou a proteção de barra inteiros, como no estudo do TCC. **Critérios** lista os pares descoordenados ou abaixo da margem (0,4 s entre barra e alimentador; 0,3 s ao longo do alimentador); com a janela aberta, troque as opções em Configurações e veja a contagem mudar.

### Roteiro 6. Manobras e perda de subestação

**Inserção manual**, **Manobrar chaves**: clique em um religador para abrir ou fechar (o fechamento é recusado se colocar fontes em paralelo) ou no barramento de uma SE para tirá-la de serviço. Na perda de SE, o self-healing transfere os trechos para outras SEs até onde a ampacidade permite.

### Roteiro 7. Ensaios de laboratório

**Tutoriais**, **Ensaios de laboratório**: clique em **Executar** e depois em **▶**. O site volta ao diagrama, anima o ensaio e abre o resultado (valor citado no TCC, medido na mala CE-6006 e simulado, com o diagrama de tempos). **Ensaios de sobrecorrente: curvas e pontos medidos** mostra os gráficos I × t dos quatro relés.

### Roteiro 8. Ajustes de campo e edição de ajustes

Em **Configurações**, troque para **Ajustes de campo (extra)** e repita os roteiros 3 a 5. Para editar um relé, clique nele, abra **Trecho da rede** e use **Editar ajustes**; o relé recebe o selo **editado**. **Restaurar ajustes e parâmetros originais** (Configurações) desfaz tudo.

### Roteiro 9. Exportar resultados

**Exportar PNG** (cabeçalho) baixa o diagrama no instante exibido. No Passo a passo, **Baixar CSV** gera uma planilha com o resumo da falta, as correntes de curto no ponto e os eventos, e **Resultados (.zip)** junta as tabelas (resumo, eventos, curtos, relés do caminho, GOOSE, recomposição, trechos), os coordenogramas de fase e neutro, o diagrama de tempos e o diagrama unifilar ao fim da simulação, em SVG e PNG. O texto sai no idioma escolhido; o separador de colunas é ponto e vírgula nos idiomas com vírgula decimal.

## 5. Onde está cada item do TCC

| Item do TCC | Onde ver no site |
|---|---|
| Fig. 4.2 (topologia) e Fig. 4.3 (recomposição) | diagrama; Faltas base, **Falta em T1** |
| Tabs. 4.1, 4.2, 4.4 a 4.6 e Fig. 4.5 (cabos, cargas, impedâncias, estruturas) | painel, Trecho da rede (prancha técnica e figura original do TCC); Tutoriais, Dados da rede e validação (também a figura do espaçador da Enel) |
| Tab. 4.7 e Fig. 4.6 (curtos) | Tutoriais, Dados da rede e validação; painel, Informações da falta, para qualquer ponto |
| Tab. 4.8 (TCs) | Tutoriais, Dados da rede e validação |
| Tabs. 4.9 a 4.12 e seção 4.7.3 (critérios e pontos críticos) | Tutoriais, Proteção de sobrecorrente; painel, Trecho da rede, Critérios; roteiro 3 |
| Tab. 4.13 (ajustes) | Configurações, Tabela de ajustes (base) |
| Figs. 4.9 a 4.13 (coordenogramas) | painel, Trecho da rede, Coordenograma do alimentador e Coordenogramas do TCC |
| Fig. 2.3 e Tab. 2.1 (curvas) | Tutoriais, Proteção de sobrecorrente |
| Cap. 3 (50BF, seletividade lógica, religamento) | Configurações, Funções IEC 61850; roteiros 3 e 4; Passo a passo |
| Tab. 5.1 (datasets GOOSE) | Tutoriais, IEC 61850 |
| Seção 5.5 e Apêndice A | Tutoriais, Ensaios de laboratório (sobrecorrente) |
| Seções 5.6 e 5.7, Apêndices B e C | Tutoriais, Ensaios de laboratório; Diagrama de tempos |
| Anexo A (ANAFAS) | impedâncias das SEs ESB e AGF (Tutoriais, Fontes e premissas) |
| Anexo B (ajustes de campo) | Configurações, Ajustes de campo (extra) |

## 6. Como ler os resultados

- **Tempos:** "ms" para a eliminação da falta, "s" para religamentos e recomposição. No diagrama de tempos, o zero é o início da falta.
- **Correntes:** ampères primários, salvo os ensaios de sobrecorrente (ampères secundários, como na mala).
- **Ciclo de religamento:** nos religadores da SE, `1I+2T` são três religamentos (aberturas 50, 50, 51, 51); nos de linha, `3I` são três aberturas pelo instantâneo. A coluna **79** da tabela de ajustes mostra o estado: repouso, ciclo ou bloqueio.
- **Selos:** **planilha** marca relé sem ajuste na tabela do estudo, ajustado pela planilha do autor; **editado**, relé alterado pelo usuário.
- **Base e extras:** a base é a topologia e os ajustes do estudo do TCC. Os ajustes de campo e os do laboratório são extras e aparecem identificados.

## 7. Limitações

Fluxo de carga simplificado, relés não direcionais, sem saturação de TC nem transitórios eletromagnéticos, tempos fixos de abertura do disjuntor (50 ms) e de GOOSE (3 ms), sem modelar a rede Ethernet. A lista completa está em `documentacao/METODOLOGIA.md` (seções 8 e 9) e no tutorial Fontes e premissas.
