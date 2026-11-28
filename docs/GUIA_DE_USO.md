# Guia de uso do simulador Aquiraz Self-Healing

Este guia explica, passo a passo, como usar o site, o que cada parte da tela mostra e onde encontrar cada resultado do TCC de Rodrigues (2015). O mesmo conteúdo, resumido, está na aba **Tutoriais** do site. No site, os textos descrevem o conteúdo sem citar números de figuras e tabelas do TCC; a correspondência com o TCC está na seção 5 deste guia.

## 1. Como abrir

| Forma | Como fazer |
|---|---|
| Link publicado | Abra <https://douglas-fdbs.github.io/Web-based-Self-Healing-Simulator/> (GitHub Pages). Não precisa instalar nada. |
| Arquivo local | Abra `index.html` (pasta do repositório) no Chrome, Edge ou Firefox. Funciona sem servidor e sem internet (só as fontes tipográficas vêm da internet). |
| Arquivo único | Rode `npm run build:standalone` e envie `dist/aquiraz-self-healing.html`. |

O site guarda no navegador o tema, a velocidade, o conjunto de ajustes e as opções da última visita. O botão **Restaurar ajustes e parâmetros originais** (Configurações) volta tudo ao padrão.

## 2. Mapa da tela

```
┌──────────────────────────────────────────────────────────────────────────┐
│ Cabeçalho: nome · Exportar PNG · tema claro/escuro                        │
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

Ao abrir, o site mostra só o diagrama e as faltas para escolher. A reprodução e o painel de informações aparecem quando uma falta é iniciada; **⟲** volta à operação normal e fecha o painel. Configurações e Tutoriais abrem em página própria, com o botão **Voltar ao diagrama**.

**Diagrama.** Cada trecho tem a cor da subestação que o alimenta: azul (Aquiraz), roxo (Eusébio) e laranja (Água Fria); cinza tracejado é trecho sem tensão. Quadrado vermelho é chave fechada e verde, aberta. Durante a simulação aparecem o raio no ponto da falta, a corrente de falta em vermelho, os selos **SL** (bloqueio por seletividade lógica) e **BLQ** (religamento bloqueado), a contagem do tempo morto e os arcos das mensagens GOOSE. As correntes dos trechos e o fluxo animado vêm ligados; dá para desligar em Configurações, Camadas visuais.

**Velocidade.** Em **1x** o tempo corre em câmera lenta nos transitórios de milissegundos e acelera nos tempos mortos, com uma pausa curta em cada evento. **2x, 3x e 5x** aceleram tudo nessa proporção; **0,5x e 0,25x** desaceleram.

**Exportar PNG.** Baixa o diagrama no instante exibido, com legenda, instante e esquema.

**Janelas.** Diagrama de tempos, mensagens GOOSE, tabela de ajustes, coordenogramas por alimentador, critérios e resultado de ensaio abrem em janelas que podem ser arrastadas, redimensionadas e fechadas no X ou com Esc.

## 3. Modos e painel de informações

| Modo | O que faz |
|---|---|
| **Faltas base** | Faltas prontas na barra: T1 (exemplo de recomposição do estudo), temporária em T2, T5, T8, T12 (recomposição parcial), T16, fase-terra mínima em T5, perda da SE ESB e falta na barra AQZ. Passe o mouse sobre o botão para ver o que acontece. |
| **Inserção manual** | Três ferramentas. **Inserir falta**: escolha tipo, resistência e se é temporária, e clique no ponto do trecho (ou no barramento da SE Aquiraz); a simulação começa na hora. **Manobrar chaves**: clique em um religador para abrir ou fechar, ou no barramento de uma SE para tirá-la ou devolvê-la ao serviço. **Falha de disjuntor**: clique em um religador para travar o disjuntor (o relé dá trip, mas ele não abre) e depois insira uma falta. |
| **Configurações** | Esquema de proteção (Convencional ou IEC 61850), self-healing, camadas visuais, conjunto de ajustes (do estudo ou de campo), funções IEC 61850 (seletividade lógica, 50BF, instantâneo da barra, bloqueio estendido ao 51, qualidade da mensagem, latência, BFD, somador, perda de mensagens) e parâmetros da simulação. |
| **Tutoriais** | Tópicos clicáveis: roteiros, leitura dos resultados, coordenogramas por alimentador, tabela de ajustes, critérios de coordenação, famílias de curvas, curtos-circuitos nas barras, TCs, carregamento, ensaios de laboratório, sobrecorrente, datasets GOOSE, parâmetros e fontes. |

| Aba do painel | Conteúdo |
|---|---|
| **Passo a passo** | Falta aplicada, primeiro relé e carga sem suprimento; depois, em cartões: detecção e abertura (elemento e tempo, seletividade lógica, 50BF), ciclo de religamento de cada relé que abriu (aberturas, tempos mortos, religamentos, bloqueio ou sucesso), isolamento e recomposição pelo self-healing. Os cartões ainda não alcançados pela animação ficam apagados. Embaixo: Diagrama de tempos, GOOSE, Copiar CSV e o registro completo de eventos. |
| **Informações da falta** | Local, tipo, fonte, esquema e ajustes; correntes de curto no ponto (3F, 2F, FT, FTm); relés entre a fonte e a falta, com quem partiu e o primeiro trip; coordenograma do caminho com a corrente marcada; botões para tabela de ajustes, coordenogramas por alimentador e critérios. |
| **Trecho da rede** | Dados do trecho com falta ou do elemento clicado: suprimento normal e atual, disjuntor de saída, condutor, ampacidade, carga, corrente e margem, impedâncias e manobras do self-healing. Para um religador: estado, RTC, ciclo, grupo ativo, ajustes e o botão Editar ajustes. Para o barramento de uma SE: equivalente e curto na barra. |

## 4. Roteiros passo a passo

### Roteiro 1. Primeira simulação: falta permanente em T1

1. Em **Faltas base**, clique em **Falta em T1**.
2. 21I7 abre pelo instantâneo, religa, abre de novo e, depois de três religamentos, bloqueia. O self-healing abre RS1 e fecha RL1.
3. **O que você obtém:** T2 passa a ser alimentado pela SE Eusébio (cor roxa), como no exemplo de recomposição do TCC. O **Passo a passo** mostra as quatro aberturas (50, 50, 51, 51) e os tempos mortos de 10 s.

### Roteiro 2. Falta em qualquer ponto

1. Abra **Inserção manual** e mantenha **Inserir falta**.
2. Escolha o tipo (trifásica, bifásica, fase-terra ou fase-terra mínima com Rc = 100 Ω), a resistência e, se quiser, **Temporária**.
3. Clique no ponto do trecho. **Informações da falta** mostra as correntes de curto no ponto e o coordenograma.

### Roteiro 3. Convencional x IEC 61850

1. Em **Configurações**, esquema **Convencional**.
2. Em **Inserção manual**, falta trifásica no início de T9 (logo depois de RS4): RS4 e 21I5 abrem juntos, um dos pontos críticos de coordenação apontados no TCC.
3. **⟲**, troque o esquema para **IEC 61850** e repita: RS4 bloqueia 21I5 por GOOSE e só RS4 abre. O botão **GOOSE** lista as mensagens.

### Roteiro 4. Falha de disjuntor (50BF)

1. Em **Configurações**, esquema **IEC 61850**.
2. **Inserção manual**, **Falha de disjuntor**: clique em RS4.
3. **Inserir falta**: clique no início de T9. RS4 dá trip sem abrir; 200 ms depois o 50BF faz 21I5 abrir por trip remoto.

### Roteiro 5. Coordenogramas e critérios

Depois de uma falta, **Informações da falta** mostra o coordenograma do caminho. **Por alimentador** mostra 21I7, 21I6, 21I5, 21I4 ou a proteção de barra inteiros, como no estudo do TCC. **Critérios** lista os pares descoordenados ou abaixo da margem (0,4 s entre barra e alimentador; 0,3 s ao longo do alimentador); com a janela aberta, troque as opções em Configurações e veja a contagem mudar.

### Roteiro 6. Manobras e perda de subestação

**Inserção manual**, **Manobrar chaves**: clique em um religador para abrir ou fechar (o fechamento é recusado se colocar fontes em paralelo) ou no barramento de uma SE para tirá-la de serviço. Na perda de SE, o self-healing transfere os trechos para outras SEs até onde a ampacidade permite.

### Roteiro 7. Ensaios de laboratório

**Tutoriais**, **Religamento, seletividade lógica e 50BF**: clique em **Executar**. O site volta ao diagrama, anima o ensaio e abre o resultado (valor citado no TCC, medido na mala CE-6006 e simulado, com o diagrama de tempos). **Sobrecorrente: curvas e pontos medidos** mostra os gráficos I × t dos quatro relés.

### Roteiro 8. Ajustes de campo e edição de ajustes

Em **Configurações**, troque para **Ajustes de campo (extra)** e repita os roteiros 3 a 5. Para editar um relé, clique nele, abra **Trecho da rede** e use **Editar ajustes**; o relé recebe o selo **editado**. **Restaurar ajustes e parâmetros originais** (Configurações) desfaz tudo.

### Roteiro 9. Exportar resultados

**Exportar PNG** (cabeçalho) baixa o diagrama no instante exibido. **Copiar CSV** (Passo a passo) copia o registro de eventos para uma planilha.

## 5. Onde está cada item do TCC

| Item do TCC | Onde ver no site |
|---|---|
| Fig. 4.2 (topologia) e Fig. 4.3 (recomposição) | diagrama; Faltas base, **Falta em T1** |
| Tabs. 4.1, 4.2, 4.4 a 4.6 (cabos, cargas, impedâncias) | painel, Trecho da rede; dica do diagrama; Tutoriais, Carregamento dos trechos |
| Tab. 4.7 e Fig. 4.6 (curtos) | Tutoriais, Curtos-circuitos nas barras; painel, Informações da falta, para qualquer ponto |
| Tab. 4.8 (TCs) | Tutoriais, TCs: curto e carga máximos por relé |
| Tabs. 4.9 a 4.12 e seção 4.7.3 (critérios e pontos críticos) | Tutoriais, Critérios; roteiro 3 |
| Tab. 4.13 (ajustes) | Tutoriais, Tabela de ajustes dos relés (base) |
| Figs. 4.9 a 4.13 (coordenogramas) | Tutoriais, Coordenogramas por alimentador |
| Fig. 2.3 e Tab. 2.1 (curvas) | Tutoriais, Famílias de curvas de tempo inverso |
| Cap. 3 (50BF, seletividade lógica, religamento) | Configurações, Funções IEC 61850; roteiros 3 e 4; Passo a passo |
| Tab. 5.1 (datasets GOOSE) | Tutoriais, Datasets GOOSE |
| Seção 5.5 e Apêndice A | Tutoriais, Sobrecorrente: curvas e pontos medidos |
| Seções 5.6 e 5.7, Apêndices B e C | Tutoriais, Religamento, seletividade lógica e 50BF; Diagrama de tempos |
| Anexo A (ANAFAS) | impedâncias das SEs ESB e AGF (Fontes e premissas) |
| Anexo B (ajustes de campo) | Configurações, Ajustes de campo (extra) |

## 6. Como ler os resultados

- **Tempos:** "ms" para a eliminação da falta, "s" para religamentos e recomposição. No diagrama de tempos, o zero é o início da falta.
- **Correntes:** ampères primários, salvo os ensaios de sobrecorrente (ampères secundários, como na mala).
- **Ciclo de religamento:** nos religadores da SE, `1I+2T` são três religamentos (aberturas 50, 50, 51, 51); nos de linha, `3I` são três aberturas pelo instantâneo. A coluna **79** da tabela de ajustes mostra o estado: repouso, ciclo ou bloqueio.
- **Selos:** **planilha** marca relé sem ajuste na tabela do estudo, ajustado pela planilha do autor; **editado**, relé alterado pelo usuário.
- **Base e extras:** a base é a topologia e os ajustes do estudo do TCC. Os ajustes de campo e os do laboratório são extras e aparecem identificados.

## 7. Limitações

Fluxo de carga simplificado, relés não direcionais, sem saturação de TC nem transitórios eletromagnéticos, tempos fixos de abertura do disjuntor (50 ms) e de GOOSE (3 ms), sem modelar a rede Ethernet. A lista completa está em `docs/METODOLOGIA.md` e na janela Fontes e premissas.
