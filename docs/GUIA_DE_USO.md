# Guia de uso do simulador Aquiraz Self-Healing

Este guia explica, passo a passo, como usar o site, o que cada parte da tela mostra e onde encontrar cada resultado do TCC de Rodrigues (2015). O mesmo conteúdo, resumido, está na aba **Como usar** do site (botão **Manual** no cabeçalho). No site, os textos descrevem o conteúdo sem citar números de figuras e tabelas do TCC; a correspondência com o TCC está na seção 5 deste guia.

## 1. Como abrir

| Forma | Como fazer |
|---|---|
| Link publicado | Abra <https://douglas-fdbs.github.io/Web-based-Self-Healing-Simulator/> (GitHub Pages). Não precisa instalar nada. |
| Arquivo local | Abra `index.html` (pasta do repositório) no Chrome, Edge ou Firefox. Funciona sem servidor e sem internet (só as fontes tipográficas vêm da internet). |
| Arquivo único | Rode `npm run build:standalone` e envie `dist/aquiraz-self-healing.html`. |

O site guarda no navegador o tema, a velocidade, o conjunto de ajustes e as opções da última visita. O botão **Restaurar ajustes e parâmetros originais** (aba Proteção) volta tudo ao padrão.

## 2. Mapa da tela

```
┌──────────────────────────────────────────────────────────────────────────┐
│ Cabeçalho: nome · Manual · Exportar PNG · tema claro/escuro               │
├──────────────────────────────────────────────────────────────────────────┤
│ Barra de simulação: ⟲ ▶ ⏭ · velocidade 0,25x a 5x · relógio ·             │
│ Casos do TCC (botões) · Esquema (Convencional | IEC 61850) · Self-healing │
├───────────────────────────────────────────────┬──────────────────────────┤
│ Diagrama unifilar animado                     │ Informações técnicas:    │
│  legenda e chave "Correntes nos trechos"      │ Como usar · Seleção ·    │
├───────────────────────────────────────────────┤ Eventos · Proteção ·     │
│ Barra de status (operação normal ou           │ IEC 61850                │
│ reconfigurada, carga suprida e sem suprimento)│                          │
├───────────────────────────────────────────────┘                          │
│ Rodapé: Fontes e premissas                                               │
└──────────────────────────────────────────────────────────────────────────┘
```

**Diagrama.** Cada trecho tem a cor da subestação que o alimenta: azul (Aquiraz), roxo (Eusébio) e laranja (Água Fria); cinza é trecho sem tensão. Quadrado vermelho é chave fechada e verde, aberta. Durante a simulação aparecem o raio no ponto da falta, a corrente de falta em vermelho, os selos **SL** (relé bloqueado por seletividade lógica) e **BLQ** (religamento bloqueado), a contagem regressiva do tempo morto e os arcos das mensagens GOOSE (azul-claro para bloqueio, rosa para 50BF).

**Correntes nos trechos.** Vem ligada ao abrir o site. Mostra a corrente de cada trecho e o fluxo animado (traço pontilhado andando no sentido da potência). Desligada, o diagrama fica estático, só com as cores.

**Reprodução e velocidade.** Em **1x** o tempo corre em câmera lenta nos transitórios de milissegundos e acelera nos tempos mortos de religamento, com uma pausa curta em cada evento. **2x, 3x e 5x** aceleram tudo nessa proporção; **0,5x e 0,25x** desaceleram. Use **⟲** para voltar à operação normal, **▶** para reproduzir ou pausar (ou a barra de espaço) e **⏭** para ir ao estado final. Clique em qualquer evento do registro para ir até aquele instante.

**Exportar PNG.** Baixa o diagrama no instante exibido, com uma faixa de legenda (cores das subestações, chave aberta e fechada, corrente de falta), o instante e o esquema.

**Janelas.** Tabelas, gráficos e textos longos abrem em janelas sobre o diagrama. Os botões que abrem janela têm o sinal ↗ (ou "aberta", se a janela já estiver na tela). Arraste pelo título, redimensione pelo canto inferior direito e feche no X ou com Esc (fecha a da frente). As janelas se atualizam quando a simulação muda. No celular, a janela ocupa a parte de baixo da tela.

**Barra de status.** Indica se a rede está na operação normal ou reconfigurada, se há falta presente, a carga suprida e a sem suprimento (em ampères), o esquema e o self-healing. Quando o conjunto de ajustes não é o da base, aparece o campo **Ajustes**.

## 3. Casos do TCC e abas

**Casos do TCC** (barra de simulação): falta em T1 (exemplo de recomposição do TCC), falta temporária em T2, faltas em T5, T8, T12 (recomposição parcial) e T16, falta fase-terra mínima em T5, perda da SE Eusébio e falta no barramento da SE Aquiraz. Passe o mouse sobre o botão para ver o que acontece em cada caso.

| Aba | Conteúdo |
|---|---|
| **Como usar** | Três passos para a primeira simulação e o **Manual**: tópicos que abrem janelas (roteiros, leitura dos resultados, coordenogramas por alimentador, tabela de ajustes, critérios de coordenação, famílias de curvas, curtos-circuitos nas barras, TCs, carregamento, ensaios de laboratório, datasets GOOSE, parâmetros da simulação e fontes). |
| **Seleção** | O que foi clicado no diagrama. Trecho: posição, tipo e resistência da falta, falta temporária e correntes de curto no ponto. Religador: ajustes, comandos de abrir e fechar, disjuntor travado e edição dos ajustes. Barramento de SE: perda e religamento da SE. |
| **Eventos** | Registro de eventos, exportável em CSV. Botões: **Diagrama de tempos** (partida, bloqueio, trip e religamento de cada relé), **Resumo** e **GOOSE** (mensagens trocadas). |
| **Proteção** | Conjunto de ajustes (do estudo ou de campo), coordenograma do caminho da falta com a corrente marcada e botões para a tabela de ajustes, os coordenogramas por alimentador e os critérios. |
| **IEC 61850** | Liga e desliga seletividade lógica, 50BF, instantâneo da barra, bloqueio estendido ao 51 e supervisão da qualidade da mensagem; latência, BFD, somador e perda de mensagens. |

## 4. Roteiros passo a passo

### Roteiro 1. Primeira simulação: falta permanente em T1

1. Na barra de simulação, clique em **Falta em T1**.
2. Acompanhe no diagrama: 21I7 abre pelo instantâneo, religa, abre de novo e, depois de três religamentos, bloqueia.
3. Dois segundos depois do bloqueio, o self-healing (SRA) localiza a falta em T1, abre RS1 e fecha RL1.
4. **O que você obtém:** o trecho T2 volta a ser alimentado pela SE Eusébio (cor roxa), como no exemplo de recomposição do TCC.
5. Na aba **Eventos**, abra **Diagrama de tempos** e use **Ciclo completo (s)** para ver as quatro aberturas de 21I7 (50, 50, 51, 51) e os tempos mortos de 10 s.

### Roteiro 2. Falta manual em qualquer ponto

1. Clique em um trecho do diagrama. O ponto clicado vira a posição da falta (ajuste fino em **Posição ao longo do trecho**, na aba Seleção).
2. Escolha o **Tipo**: trifásica, bifásica, fase-terra franca ou fase-terra mínima (Rc = 100 Ω). Se quiser, informe uma **Resistência de falta**.
3. Marque **Falta temporária** para uma falta que se extingue no tempo morto.
4. Clique em **Aplicar falta**.

### Roteiro 3. Convencional x IEC 61850

1. Clique no início do trecho T9 (logo depois de RS4) e aplique uma falta trifásica com o esquema **Convencional**.
2. RS4 e 21I5 abrem juntos: é um dos pontos críticos de coordenação apontados no TCC.
3. Clique em **⟲**, mude o esquema para **IEC 61850** e repita.
4. **O que você obtém:** RS4 envia GOOSE de bloqueio (arco azul-claro), 21I5 fica com o selo SL e só RS4 abre. Em **Eventos**, o botão **GOOSE** lista as mensagens.

### Roteiro 4. Falha de disjuntor (50BF)

1. Selecione o esquema **IEC 61850**.
2. Clique na chave RS4 e, na aba **Seleção**, marque **Simular falha de abertura (disjuntor travado)**.
3. Aplique uma falta no início de T9.
4. **O que você obtém:** RS4 dá trip, mas a corrente continua; 200 ms depois o 50BF envia GOOSE de trip (arco rosa) e 21I5 abre por trip remoto.

### Roteiro 5. Coordenogramas

1. Depois de um caso ou de uma falta manual, abra a aba **Proteção**: o coordenograma mostra os relés entre a falta e a fonte, com a corrente de falta marcada e o tempo de cada relé.
2. Em **Por alimentador**, escolha 21I7, 21I6, 21I5, 21I4 ou a proteção de barra: são as curvas de fase e de neutro de cada alimentador estendido até o ponto mais distante que ele pode suprir, como no estudo do TCC.

### Roteiro 6. Critérios de coordenação e pontos críticos

1. Na aba **Proteção**, clique em **Critérios**.
2. **Descoordenado** significa que o relé a montante atua antes de o disjuntor a jusante abrir; **abaixo** significa margem menor que a do TCC (0,4 s entre barra e alimentador; 0,3 s ao longo do alimentador).
3. Com a janela aberta, troque o esquema e as opções da aba **IEC 61850**. Com seletividade lógica estendida ao 51 não resta par descoordenado.

### Roteiro 7. Ensaios de laboratório

1. Aba **Como usar**, Manual, **Religamento, seletividade lógica e 50BF**.
2. Clique em **Executar** em um ensaio: o resultado abre em outra janela, com o valor citado no TCC, o medido no relatório da mala CE-6006, o simulado e o diagrama de tempos.
3. **Sobrecorrente: curvas e pontos medidos** mostra os gráficos I × t dos quatro relés ensaiados.

### Roteiro 8. Conferir os números do TCC

No Manual: **Curtos-circuitos nas barras** compara os curtos de cada barra com o TCC; **TCs: curto e carga máximos por relé** compara o dimensionamento dos TCs. O relatório completo está em `docs/VALIDACAO.md`.

### Roteiro 9. Ajustes de campo

1. Na aba **Proteção**, troque **Ajustes do estudo (base)** por **Ajustes de campo (extra)**.
2. Um aviso explica os valores adotados onde os ajustes de campo são omissos, e a barra de status passa a mostrar **Ajustes: Ajustes de campo**.
3. Repita os roteiros 3 a 6 para comparar. Executar um ensaio volta para a base.

### Roteiro 10. Editar o ajuste de um relé

1. Clique no religador e use **Editar ajustes** (ou abra **Tabela de ajustes** na aba Proteção e clique na linha do relé).
2. Altere pickup, dial, curva, instantâneo, atraso, ciclo ou tempo morto e clique em **Aplicar ajustes**.
3. O relé recebe o selo **editado**. **Restaurar ajustes e parâmetros originais** desfaz.

### Roteiro 11. Perda de subestação e falta no barramento

Use os casos **Perda da SE ESB** e **Falta na barra AQZ**, ou clique no barramento de uma SE e use **Simular perda da SE**. O SRA isola o barramento sem fonte e transfere os trechos para outras SEs até onde a ampacidade permite. **Religar SE** devolve a fonte.

### Roteiro 12. Exportar resultados

**Exportar PNG** (cabeçalho) baixa o diagrama no instante exibido. **Copiar CSV** (aba Eventos) copia o registro (tempo em s, categoria, dispositivo e descrição) para colar numa planilha.

## 5. Onde está cada item do TCC

| Item do TCC | Onde ver no site |
|---|---|
| Fig. 4.2 (topologia) e Fig. 4.3 (recomposição) | diagrama; caso **Falta em T1** |
| Tabs. 4.1, 4.2, 4.4 a 4.6 (cabos, cargas, impedâncias) | clique em um trecho (aba Seleção e dica do diagrama); Manual, Carregamento dos trechos |
| Tab. 4.7 e Fig. 4.6 (curtos) | Manual, Curtos-circuitos nas barras; aba Seleção para qualquer ponto |
| Tab. 4.8 (TCs) | Manual, TCs: curto e carga máximos por relé |
| Tabs. 4.9 a 4.12 e seção 4.7.3 (critérios e pontos críticos) | Proteção, Critérios; roteiro 3 |
| Tab. 4.13 (ajustes) | Proteção, Tabela de ajustes (base) |
| Figs. 4.9 a 4.13 (coordenogramas) | Proteção, Por alimentador |
| Fig. 2.3 e Tab. 2.1 (curvas) | Manual, Famílias de curvas de tempo inverso |
| Cap. 3 (50BF, seletividade lógica, religamento) | aba IEC 61850; roteiros 3 e 4; coluna 79 da tabela de ajustes |
| Tab. 5.1 (datasets GOOSE) | Manual, Datasets GOOSE |
| Seção 5.5 e Apêndice A | Manual, Sobrecorrente: curvas e pontos medidos |
| Seções 5.6 e 5.7, Apêndices B e C | Manual, Religamento, seletividade lógica e 50BF; Eventos, Diagrama de tempos |
| Anexo A (ANAFAS) | impedâncias das SEs ESB e AGF (Fontes e premissas) |
| Anexo B (ajustes de campo) | Proteção, Ajustes de campo (extra) |

## 6. Como ler os resultados

- **Tempos:** "ms" para a eliminação da falta, "s" para religamentos e recomposição. No diagrama de tempos, o zero é o início da falta.
- **Correntes:** ampères primários, salvo os ensaios de sobrecorrente (ampères secundários, como na mala).
- **Ciclo de religamento:** nos religadores da SE, `1I+2T` são três religamentos (aberturas 50, 50, 51, 51); nos de linha, `3I` são três aberturas pelo instantâneo. A coluna **79** da tabela de ajustes mostra o estado: repouso, ciclo ou bloqueio.
- **Selos:** **planilha** marca relé sem ajuste na tabela do estudo, ajustado pela planilha do autor; **editado**, relé alterado pelo usuário.
- **Base e extras:** a base é a topologia e os ajustes do estudo do TCC. Os ajustes de campo e os do laboratório são extras e aparecem identificados.

## 7. Limitações

Fluxo de carga simplificado, relés não direcionais, sem saturação de TC nem transitórios eletromagnéticos, tempos fixos de abertura do disjuntor (50 ms) e de GOOSE (3 ms), sem modelar a rede Ethernet. A lista completa está em `docs/METODOLOGIA.md` e na janela Fontes e premissas.
