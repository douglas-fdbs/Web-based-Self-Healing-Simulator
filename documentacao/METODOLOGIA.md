# Metodologia do simulador

Este documento descreve os modelos implementados, as equações usadas, as premissas adotadas onde as fontes não trazem o dado e o que do TCC fica fora do simulador. As referências a tabelas e seções sem autor indicado são do TCC de Rodrigues (2015), disponível em `fontes/`. Estado em 29/11/2026.

## 0. Base e extras

A base é a que o TCC documenta como final: topologia da Fig. 4.2 e ajustes da Tab. 4.13. Os relés fora da Tab. 4.13 (21S7, 21S1, 21I2 e RS7) usam os cálculos do autor na planilha do TCC. No esquema convencional, o 50/50N da proteção geral de barra fica bloqueado (seção 3.3.2). Ficam como extras, selecionáveis e identificados na interface: os ajustes de campo do Anexo B e os ajustes do laboratório, estes só nos presets de ensaio. A primeira topologia (Fig. 4.1, dados de Nobre, 2013) existiu nas versões iniciais e foi removida a pedido da equipe (registro, seções 3 e 4).

Cada grupo de ajuste pode ter ciclo e tempo morto próprios. Isso é necessário para o RL3: alimentado por 21I6 ele é o terceiro nível (1I, 13 s) e alimentado por 21I5, o segundo (2I, 12 s).

## 1. Modelo da rede

A rede é um grafo com dois tipos de ramo:

- **trechos**: impedâncias de sequência positiva e zero em pu (base 100 MVA, 13,8 kV), carga pesada concentrada no ponto médio e ampacidade do cabo limitante;
- **chaves**: religadores e disjuntores, com estado aberto ou fechado e relé associado.

As impedâncias vêm da Tab. 4.6. Elas foram conferidas a partir da composição de cabos (Tab. 4.5) e das impedâncias por quilômetro (Tab. 4.4): a diferença máxima é de 0,0006 pu, atribuível a arredondamento.

**Estruturas.** O TCC calculou as impedâncias por quilômetro (Tab. 4.4) com a geometria das estruturas padronizadas da Coelce (Fig. 4.5): cruzeta normal N1 para os cabos nus (Dab = 1,20 m, Dbc = 0,60 m, Dac = 1,80 m, DMG = 1,0903 m) e espaçador da rede compacta (305 mm e 285 mm, DMG = 0,2915 m). O simulador não recalcula as impedâncias; usa as da Tab. 4.6. As DMGs entram só nas pranchas técnicas do painel *Trecho da rede* e do tutorial *Dados da rede e validação* e foram conferidas pela reatância: com X1 = 0,0754 · ln(DMG/RMG) Ω/km, a N1 reproduz a Tab. 4.4 para o CAA 266,8 MCM (RMG de tabela de 6,61 mm: 0,3850 Ω/km) e o cobre 95 mm² (RMG = 0,758 r: 0,4101 Ω/km), e o espaçador reproduz o Spacer 240 mm² (RMG = 0,7788 r: 0,2762 Ω/km). Para o CAA 1/0 a conta dá 0,424 Ω/km contra 0,4374 da tabela; o TCC não informa o RMG usado. A figura do espaçador no TCC é esquemática: as cotas até o mensageiro (130 mm e 400 mm) não fecham com 305 mm e 285 mm entre as fases, e a reatância confirma que o autor usou 305 e 285 mm.

As subestações são fontes ideais atrás de suas impedâncias equivalentes de Thévenin. Para a SE AQZ usa-se o trecho "AQZ" da Tab. 4.6; para as SEs ESB e AGF, o relatório ANAFAS do Anexo A, necessário quando trechos passam a ser alimentados por essas subestações.

**Energização.** A partir de cada fonte em serviço, uma busca em largura percorre trechos e chaves fechadas. Cada nó recebe a fonte que o alimenta, o ramo pai e as impedâncias acumuladas Z1 e Z0. Se uma chave fechada ligar dois nós já energizados, a configuração é marcada como malha ou paralelismo entre fontes; o intertravamento impede esse fechamento e o SRA descarta essas alternativas.

**Zonas.** Removendo todas as chaves, os componentes conexos restantes formam as zonas de proteção. Uma falta numa zona só é isolada abrindo todas as chaves de fronteira da zona. Na Fig. 4.2, os trechos T7, T10 e T11 formam uma única zona, pois não há chave na junção.

## 2. Curto-circuito

Método das componentes simétricas (seção 2.5.2), com Z1 = Z2, tensão pré-falta de 1,0 pu e Ibase = 4183,7 A:

| Falta | Corrente |
|---|---|
| Trifásica | I3F = Ibase / \|Z1 + Rf\| |
| Bifásica | I2F = √3 · Ibase / \|2·Z1 + Rf\| |
| Fase-terra | IFT = 3 · Ibase / \|2·Z1 + Z0 + 3·Rf\| |
| Fase-terra mínima | IFT com Rf = Rc = 100 Ω |

Z1 e Z0 são as impedâncias acumuladas da fonte até o ponto da falta, incluindo a fração do trecho em falta. O valor Rc = 100 Ω não está escrito no TCC; ele foi obtido reproduzindo a coluna IccFTm da Tab. 4.7 (79,7 A na barra de AQZ).

Os relés enxergam a corrente de fase (I3F, I2F ou IFT) e a residual 3I0 (igual a IFT nas faltas à terra). A corrente de carga pré-falta não é somada à corrente de falta, como nos cálculos do TCC.

## 3. Fluxo de carga

Rede radial, cargas como correntes constantes iguais à carga pesada de cada trecho (Tab. 4.2), somadas em módulo, como na seção 2.5.3. A metade a montante de cada trecho conduz a própria carga mais a de jusante; essa é a corrente comparada com a ampacidade. A queda de tensão é aproximada por ΔV ≈ I·(R·cos φ + X·sen φ), com fator de potência de 0,92 e o barramento de cada SE fixo em 1,0 pu. Ela é exibida como informação e só entra no critério de recomposição se o usuário ativar essa opção, porque o critério do TCC e de Nobre é a ampacidade.

**Premissa.** A Tab. 4.2 informa 155 A para o conjunto T7, T10 e T11. O simulador rateia esse valor pelo comprimento dos trechos (39,65 A, 86,78 A e 28,57 A).

## 4. Relés

### 4.1 Elementos de sobrecorrente

- **51P e 51N**: curva IEC, t = TD · β / (M^α − 1), com M = I / Ipickup (Eq. 2.2 e Tab. 2.1). O múltiplo é limitado a M ≤ 30. Os coordenogramas do TCC (Figs. 4.9 a 4.13) mostram a curva 51N achatada em cerca de 0,2 s a partir de M ≈ 30, o que indica essa limitação. Sem ela, o 51N dos religadores da SE (pickup de 26 A) atuaria em menos de 100 ms para faltas à terra de 1,6 kA e perderia a coordenação com os religadores de linha.
- **50P e 50N**: tempo definido igual ao atraso da Tab. 4.13.
- **Integração no tempo**: o 51 acumula o progresso ∫dt/t(I) entre eventos (disco de indução) e rearma instantaneamente quando a corrente cai abaixo do pickup.

**Curvas.** Além das quatro curvas IEC, estão disponíveis as três curvas IEEE da Tab. 2.1 do TCC, na forma t = TD · (β / (M^α − 1) + L). Para a curva IEEE moderadamente inversa foram usados os coeficientes da IEEE C37.112 (α = 0,02 e L = 0,114); a Tab. 2.1 imprime α = 2 e L = 0,18.

### 4.2 Religamento (79)

O ciclo segue o critério do autor, que usa duas grafias na Tab. 4.13:

| Relés | Como o TCC conta | Exemplo | Aberturas | Religamentos |
|---|---|---|---|---:|
| Religadores da SE (21In, 21S7, 21S1, 21I2) | religamentos depois da primeira abertura, que é sempre instantânea ("um religamento instantâneo e dois temporizados", Tab. 4.11) | `1I+2T` | 50, 50, 51, 51 | 3 |
| Religadores de linha | aberturas ("3 instantâneos para o primeiro e 1 a menos para os próximos", Tab. 4.12) | `3I`, `2I`, `1I` | 3, 2 e 1 aberturas pelo 50 | 2, 1 e 0 |

Evidências: o texto bloqueia o 50 da SE "a partir do segundo religamento" (seções 4.7.1 e 5.3.2, torque control "AND (SH0 OR SH1)"); o ensaio 5.6.1 relata "três religamentos" com as duas últimas aberturas temporizadas; o arquivo de ajustes do laboratório tem E79 = 3 em AQZ, 2 em RL1 e 1 em RL2; e a seção 5.8 conclui pela "diminuição do número de religamentos para religadores em série". Com essa leitura, cada nível tem um religamento a menos que o anterior (SE 3, primeiro religador de linha 2, segundo 1, terceiro 0). A OAP de campo usa a grafia `1I-2T` para três aberturas (tempos mortos 10-10 s), e o Anexo B, que vem dela, é lido assim.

A única exceção na Tab. 4.13 é o RL3 alimentado por 21I5 (grupo 2), impresso como `1I`. Pelo critério ele é o segundo nível depois de 21I5 (RS4 com 3I) e teria `2I`, valor usado no relé ensaiado (Apêndice B: duas aberturas, 12 s) e no Anexo B. Nenhum resultado do TCC usa `1I` para esse grupo, e o simulador usa `2I`.

O tempo morto é o da Tab. 4.11/4.12 (10 s nos religadores da SE, mais 1 s a cada nível a jusante). Depois de um religamento bem-sucedido, o contador rearma após 45 s (79RSD da OAP 165/2013 e do relé AQZ ensaiado; o TCC não informa). Trip remoto por 50BF leva direto ao bloqueio.

### 4.3 Grupos de ajuste (SIAP)

Cada grupo pode ter uma condição de ativação: o terminal pelo qual o relé está sendo alimentado ou a contingência que levou à recomposição, como nos grupos por contingência de Nobre (2013). A base usa só a primeira, no RL3: grupo 1 quando alimentado por 21I6 e grupo 2 quando alimentado por 21I5. A seleção é refeita a cada mudança topológica.

### 4.4 Proteção geral de barramento

Os disjuntores secundários 01Z1 e 01Z2 são modelados como um equivalente único (AQZ_MT) que enxerga toda a corrente de falta da SE AQZ, como nos cálculos do TCC. O 50/50N desse relé fica bloqueado no esquema convencional (seção 3.3.2) e é habilitado no esquema com seletividade lógica (4.079 A e 100 ms na Tab. 4.13).

## 5. Funções IEC 61850

- **Seletividade lógica.** Quando um relé registra partida de qualquer elemento (50P1P, 51P1P, 50N1P, 51N1P), envia GOOSE ao primeiro relé a montante na topologia vigente, que fica com os elementos de tempo definido inibidos enquanto a mensagem estiver ativa (torque control "NOT (VB004 OR VB005)", seção 5.3.2). A opção de estender o bloqueio ao 51 cria uma 51 de retaguarda, idêntica à principal com somador de 0,20 s (51ACT, Fig. 5.6c).
- **Falha de disjuntor (50BF).** No trip, um temporizador BFD de 0,20 s é iniciado (Fig. 5.5). Se, ao final, o disjuntor continua fechado e a corrente supera 50BFP = 0,02 A secundários (multiplicado pela RTC), o relé envia GOOSE de trip ao relé a montante, que abre sem religar.
- **Mensagens.** Latência fixa de 3 ms (classe TT6 da IEC 61850-5 para mensagens de trip). É possível simular perda de todas as mensagens, só das de bloqueio ou só das de 50BF.
- **Supervisão da qualidade da mensagem (Fig. 3.8).** Na lógica de proteção de barramento do TCC, o 50 do relé a montante só atua se o bloqueio estiver ausente e a comunicação estiver boa. Com a opção `slQuality` (padrão), a perda das mensagens de seletividade lógica bloqueia o 50 dos relés que as recebem, e a falta é eliminada pela curva 51. Nos ensaios do Cap. 5 a qualidade não foi verificada ("para simplificar os testes"), por isso a opção pode ser desligada.
- **Processamento do relé.** Parâmetro `relayDelay`, somado ao atraso dos elementos 50/50N e à saída do 50BF. Vale 0 na simulação livre, como nos cálculos do TCC, e 13 ms nos ensaios. O valor foi calibrado nos relatórios da mala CE-6006: o GOOSE de trip sai de 10 a 16 ms depois do atraso ajustado (mediana 13 ms) e o GOOSE de 50BF, de 8 a 13 ms depois do BFD. As curvas 51 não recebem esse atraso, porque os tempos medidos já ficam a até 11 ms da curva teórica, com sinais variados. O trip recebido por GOOSE soma só a latência da mensagem (medido: 4 a 6 ms entre o GOOSE de 50BF e o GOOSE de trip do relé a montante).
- **Assinantes.** Num IED real, as assinaturas GOOSE são configuradas de forma estática no arquivo SCD. No simulador, o relé de destino é o primeiro dispositivo a montante na topologia em vigor, o que equivale a supor assinaturas configuradas para cada topologia prevista.

### 5.1 Ensaios de laboratório

Os ensaios de laboratório (tutorial *Ensaios de laboratório*) reproduzem o laboratório e não a Tab. 4.13 quando as duas diferem. Os ajustes vêm do arquivo do AcSELerator (`SDMT_Aquiraz Settings.rdb`, set 1 dos relés AQZ_MT, AQZ, RL1 e RL2): atraso de 0,02 s no 50 de RL2 (0,03 s na Tab. 4.13); os ciclos (E79 = 3, 2 e 1 em AQZ, RL1 e RL2) coincidem com a base lida pelo critério do autor (seção 4.2). Os demais ajustes do arquivo conferem com a Tab. 4.13, salvo o arredondamento dos valores secundários (por exemplo 51N de 21I5 com 0,05 A × 500 = 25 A, contra 26 A).

Nos relatórios fase-terra, a mala injetou só as correntes de fase (I1 a I3 em um relé e I4 a I6 no outro). No SEL-751, os elementos 50N/51N usam o canal IN, que ficou sem corrente. Os tempos medidos só são reproduzidos com os elementos de neutro fora de serviço (opção `groundElements: false`), por isso esses ensaios validam os elementos de fase com corrente monofásica e não a proteção de neutro.

### 5.2 Ensaios de sobrecorrente e de religamento (Apêndices A e B)

Os 40 pontos I × t do Apêndice A são comparados com as equações do motor, usando os ajustes secundários de cada relé ensaiado. Os ensaios de religamento usam a opção `relaysOff` para deixar só o relé ensaiado em serviço, como na mala. No laboratório o 52A não estava ligado e o tempo morto começou a contar no fim do pulso de trip (TDURD = 0,5 s); os presets somam esses 0,5 s ao tempo morto.

### 5.3 Verificação dos critérios de coordenação (seção 4.7.1)

O módulo `assets/js/core/coordination.js` percorre as cadeias de alcance máximo da Fig. 4.6 e, para cada par montante/jusante, calcula os tempos estáticos com falta trifásica e fase-terra em dois pontos: a barra do relé a jusante e o fim da zona dele. O par é classificado como descoordenado quando a margem é menor que a abertura do disjuntor, e como abaixo do critério quando a margem é menor que 0,4 s (barra x alimentador, Tab. 4.9) ou 0,3 s (ao longo do alimentador). A sensibilidade é verificada na primeira barra remota: múltiplo do pickup de fase com o curto bifásico (≥ 2,4) e do pickup de neutro com o curto fase-terra (≥ 4,0). O TCC não informa qual curto usa nesse critério. A verificação respeita o esquema escolhido: com seletividade lógica, o 50 do montante é tratado como bloqueado; com o bloqueio estendido ao 51, vale a 51 de retaguarda.

## 6. Simulador de eventos discretos

O tempo avança de evento em evento. Tipos de evento: falta, trip de relé, chegada de GOOSE, verificação de 50BF, abertura e fechamento de disjuntor, fim de tempo morto, rearme do 79, bloqueio e etapas do SRA. Após cada mudança elétrica, a rede é reanalisada e cada relé reprograma seu próximo trip.

**Desempate.** Eventos no mesmo instante são processados na ordem falta, trip, GOOSE, 50BF, disjuntor, religamento, bloqueio, SRA. Se o temporizador de um relé a montante vencer exatamente quando o disjuntor a jusante interrompe a corrente, o relé a montante também atua: margem nula é tratada como descoordenação. Esse caso aparece no ensaio 5.6.2, em que 21I5 (50 em 100 ms) e RS4 (50 em 50 ms + 50 ms de abertura) atuam juntos na primeira falta, como relatado no TCC.

**Parâmetros padrão** (editáveis em *Configurações*, *Parâmetros*): interrupção do disjuntor 50 ms; GOOSE 3 ms; processamento do relé 0 ms; BFD 200 ms; rearme do 79 em 45 s; decisão do SRA 2 s após o último bloqueio; 1 s entre manobras telecomandadas.

## 7. Recomposição automática (SRA)

1. **Localização.** Entre os relés no caminho da corrente de falta, o mais a jusante que registrou partida indica a zona sob falta (a zona imediatamente a jusante dele). Se a corrente de falta não sensibilizar esse relé, a localização fica mais a montante, como aconteceria em campo.
2. **Isolamento.** Abrem-se as chaves de fronteira da zona sob falta. Se uma delas estiver travada (falha de disjuntor), a zona vizinha passa a fazer parte da área isolada. Barramentos de subestação sem fonte são isolados e nunca reenergizados pela rede.
3. **Restauração.** Para cada ilha sã desenergizada, testam-se as chaves de encontro que a ligam a uma parte energizada, combinadas com a abertura de chaves internas da ilha (divisão da ilha). Cada alternativa passa por fluxo de carga e é aceita se nenhum trecho ultrapassar a ampacidade e nenhum relé ficar com corrente de carga acima do seu pickup de fase (o grupo de ajuste ativo é recalculado para a nova topologia). Escolhe-se a alternativa que restabelece mais carga, critério de Nobre (2013); empates favorecem menos manobras e depois maior folga de ampacidade. O processo se repete até não haver ganho.
4. **Religamento de atuações não seletivas.** Um disjuntor bloqueado pela proteção pode ser religado pelo SRA quando não faz fronteira com a área sob falta, o que corrige atuações sem seletividade depois que a falta foi isolada.

## 8. Premissas consolidadas

| Item | Premissa | Motivo |
|---|---|---|
| Carga de T7, T10 e T11 | rateio de 155 A pelo comprimento | a Tab. 4.2 só dá o total; a carga máxima por relé da Tab. 4.8 sai igual com qualquer rateio, porque os três trechos formam uma zona |
| Tempos mortos dos religadores de linha | 10 s na SE e +1 s por nível, por cadeia (RL3: 13 s no grupo 1 e 12 s no grupo 2) | a Tab. 4.13 não lista tempos mortos; critério das Tabs. 4.11 e 4.12 |
| Tempo de rearme do 79 | 45 s | o TCC não informa; valor da OAP 165/2013 e do relé AQZ ensaiado |
| Ajustes de 21S7, 21S1 e 21I2 | planilha de cálculos do autor (abas "SE ESB", "SE AGF" e "Dimensionamento TC e TP"); ciclo 1I+2T e tempo morto de 10 s | fora da Tab. 4.13; ciclo pelo critério da Tab. 4.11, repetido nas abas da planilha |
| Ajustes de RS7 | fase pela planilha; neutro e 79 pelos critérios da Tab. 4.12 (22 A, 3I, 11 s) | fora da Tab. 4.13; o 51N da planilha (71,1 A) segue critério antigo |
| Rc da falta fase-terra mínima | 100 Ω | reproduz a Tab. 4.7 |
| Múltiplo máximo das curvas | 30 | coerente com os coordenogramas do TCC e usado na planilha de cálculos do autor ("ajustado devido ao múltiplo") |
| Interrupção do disjuntor | 50 ms | valor típico de 3 ciclos; é também o atraso programado na mala nos ensaios |
| Processamento do relé | 0 ms (livre) e 13 ms (ensaios) | calibrado nos relatórios da mala |
| Latência GOOSE | 3 ms | classe TT6 da IEC 61850-5 |
| Fator de potência | 0,92 | só para a queda de tensão informativa |

## 9. O que fica fora do simulador

Itens do TCC que não foram implementados e o motivo. A lista foi feita conferindo o sumário, as listas de figuras e tabelas e os capítulos 2 a 6 do TCC.

| Item do TCC | Motivo |
|---|---|
| Proteções diferencial (R3), de sobrecorrente do lado de 69 kV (R4) e de saída de linha (R5) da SE AQZ (Fig. 4.4), e as funções 51NS, 46 e de condutor partido citadas nos ajustes de campo | não constam da Tab. 4.13 nem dos ensaios do Cap. 5 |
| Cálculo dos ajustes a partir dos critérios (Tabs. 4.9 a 4.12, feito no TCC em planilha Excel) | o simulador usa os ajustes prontos da Tab. 4.13 e só verifica os critérios (VALIDACAO, seções 5 e 6.2); não há uma ferramenta que gere os ajustes |
| Lógicas internas do SEL-751 descritas nas seções 3.3.3 e 3.3.4: tempo mínimo de trip (TDURD), falha de fechamento (CFD), supervisão de religamento (79CLS e 79CLSD), coordenação de sequência (79SEQ) e rearme após bloqueio (79RSLD) | não foram usadas nos ensaios; trip e fechamento são instantâneos e o bloqueio só termina por comando ou pelo SRA |
| Configuração de engenharia do Cap. 5 (arquivos SCL/CID, mapeamento de virtual bits no AcSELerator e da mala) | o simulador usa diretamente os datasets da Tab. 5.1, sem gerar arquivos de configuração |
| Transformadores de instrumento além do dimensionamento (saturação de TC, seção 2.6) | o TCC só dimensiona os TCs (Tab. 4.8), o que o simulador reproduz |
| Rede Ethernet redundante da arquitetura proposta | a perda de mensagens GOOSE é simulada como total ou nula, sem switches, VLAN ou prioridade |
| Capacidade dos transformadores na recomposição | o TCC usa só a ampacidade dos cabos e faltam dados das SEs ESB e AGF |
| Primeira topologia (Fig. 4.1, Nobre, 2013) | implementada nas versões iniciais e removida a pedido da equipe |
| Fluxo de carga iterativo e queda de tensão exata | o TCC também soma as correntes em módulo (seção 2.5.3) |

O que o simulador reproduz do TCC: topologia final e recomposição da Fig. 4.3; Tabs. 4.1 a 4.8 e 4.13; critérios das Tabs. 4.9 a 4.12 como verificação; coordenogramas das Figs. 4.9 a 4.13; pontos críticos da seção 4.7.3; curvas da Tab. 2.1; lógicas de seletividade lógica, 50BF e qualidade da mensagem (Cap. 3); estados do religamento (Fig. 3.13); datasets da Tab. 5.1; todos os ensaios do Cap. 5 e dos Apêndices A a C; Anexos A e B.

## 10. Interface: idiomas, unidades e exportação

Estes recursos não mudam nenhum cálculo.

- **Faltas base.** T1, T2, T5, T8, T12 e T16 ficam na barra do fim do trecho, que é o ponto da tabela de curtos do TCC e o mesmo usado pelo simulador da Equipe 2; o tipo e o regime são escolhidos na barra de controles.

- **Tradução.** O código gera o texto em português. O módulo `assets/js/ui/i18n.js` observa o DOM e troca cada texto pela tradução: números, identificadores (21I7, T1, 1I+2T) e listas viram marcadores {0}, {1}; nomes que variam dentro da mesma frase (subestações e tipos de falta) são tratados como valores com tradução própria; parágrafos sem tradução inteira são traduzidos frase a frase. Os dicionários (`assets/js/i18n/*.js`) são gerados a partir de `tools/i18n/`, com a lista de modelos coletada nas telas do site e nas mensagens do motor. Português, inglês e espanhol cobrem todos os textos; alemão e chinês, os rótulos da interface e o tutorial guiado, com o inglês como reserva. Os dicionários só são baixados quando outro idioma é escolhido (no arquivo único eles vêm embutidos).
- **Números e unidades.** O separador decimal segue o idioma (vírgula em português, espanhol e alemão; ponto em inglês e chinês). Comprimentos em m ou km podem ser mostrados em metros, quilômetros ou unidades inglesas (pés abaixo de 1 milha, milhas acima; polegadas nas cotas em mm). No modo automático, as unidades inglesas valem para o inglês. Impedâncias por quilômetro continuam em Ω/km, como nas tabelas do TCC.
- **Ritmo da reprodução.** Didático: 0,25 s simulado por segundo nos transitórios, 6 s por segundo nos intervalos acima de 1,2 s e pausa de 0,45 s em cada evento, tudo multiplicado pela velocidade. Tempo real: 1 s simulado por segundo vezes a velocidade, sem pausas.
- **Exportação.** CSV com separador ";" nos idiomas de vírgula decimal e "," nos demais, com BOM UTF-8 para abrir direto em planilhas. O .zip é gerado no navegador sem compressão (`assets/js/ui/zip.js`); as figuras saem em SVG com os estilos embutidos e em PNG com escala 2.
