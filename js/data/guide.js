/*
 * Conteúdo dos Tutoriais: só informação de ajuda (o que não é configurável).
 * Cada tópico tem seções de texto e, opcionalmente, blocos montados com os
 * dados da simulação (tabelas, gráficos, estruturas), indicados por "blocks".
 * Os textos descrevem o conteúdo sem citar números de figuras ou tabelas do
 * TCC, porque o usuário nem sempre tem o TCC em mãos.
 */
(function (global) {
  'use strict';
  const SH = global.SH || (global.SH = {});

  const screen = [
    ['Faltas base', 'faltas prontas na barra de controles. Escolha uma e pressione ▶ para iniciar.'],
    ['Inserção manual', 'Inserir falta (clique no ponto do trecho), Manobrar chaves (religadores e perda de subestação) e Falha de disjuntor (trava um religador antes da falta).'],
    ['Configurações', 'esquema de proteção, self-healing, correntes nos trechos, conjunto de ajustes, funções IEC 61850 e parâmetros.'],
    ['Informações técnicas', 'painel que abre ao escolher uma falta: Passo a passo, Informações da falta e Trecho da rede. A seta recolhe o painel.'],
    ['Reprodução', 'velocidade de 0,25x a 5x. Em 1x a animação fica lenta nos milissegundos da proteção e rápida nos tempos mortos do religamento.'],
  ];

  const routes = [
    { title: 'Primeiro caso: falta permanente em T1', steps: ['Em Faltas base, clique em "Falta em T1" e pressione ▶.', '21I7 abre quatro vezes (50, 50, 51, 51) e bloqueia.', 'O self-healing abre RS1 e fecha RL1.'], result: 'T2 passa a ser suprido pela SE Eusébio. O Passo a passo mostra cada etapa.' },
    { title: 'Convencional x IEC 61850', steps: ['Configurações: esquema Convencional.', 'Inserção manual: falta trifásica no início de T9 (logo depois de RS4) e ▶.', 'RS4 e 21I5 abrem juntos. Volte, troque para IEC 61850 e repita.'], result: 'Com IEC 61850, RS4 bloqueia 21I5 por GOOSE e só RS4 abre.' },
    { title: 'Falha de disjuntor (50BF)', steps: ['Configurações: esquema IEC 61850.', 'Inserção manual, "Falha de disjuntor": clique em RS4.', '"Inserir falta": clique no início de T9 e pressione ▶.'], result: 'RS4 dá trip sem abrir; 200 ms depois o 50BF abre 21I5 por trip remoto.' },
    { title: 'Perda de subestação', steps: ['Faltas base: "Perda da SE ESB" (ou Inserção manual, Manobrar chaves, clique na barra da SE).'], result: 'O self-healing transfere os trechos para a SE Aquiraz até onde a ampacidade permite.' },
  ];

  const reading = [
    'Tempos em ms na eliminação da falta e em s nos religamentos e na recomposição; o zero é o início da falta.',
    'Correntes em ampères primários; nos ensaios de sobrecorrente, em ampères secundários, como na mala de testes.',
    'Na tabela de ajustes, "planilha" marca relé ajustado pela planilha de cálculos do autor e "editado", relé alterado pelo usuário.',
  ];

  // Tópicos: group (rótulo na lista), title, lead, sections [{ h, p: [], list: [] }], blocks
  const topics = [
    {
      id: 'visao', group: 'Fundamentos', title: 'Visão geral da rede de Aquiraz',
      lead: 'Subestação Aquiraz (AQZ, 69/13,8 kV), quatro alimentadores radiais com 16 trechos e interligações normalmente abertas com as subestações Eusébio (ESB) e Água Fria (AGF).',
      sections: [
        { h: 'A rede', p: ['A SE AQZ recebe 69 kV da Regional Aquiraz II (CHESF) e tem dois transformadores de 15 MVA que alimentam a barra de 13,8 kV, protegida pelo relé geral de barramento (01Z2). Da barra saem quatro alimentadores, cada um com um religador na saída. Ao longo das linhas, religadores normalmente fechados (RS) dividem o alimentador em trechos, e religadores normalmente abertos (RL) ligam o alimentador a outra subestação para socorro.'] },
      ],
      blocks: ['feeders'],
      after: [
        { h: 'Como ler o diagrama', list: ['Cor do trecho: subestação que o alimenta (azul AQZ, roxo ESB, laranja AGF). Cinza tracejado: sem tensão.', 'Quadrado vermelho: chave fechada. Verde: aberta.', 'Linha vermelha: caminho da corrente de falta. Raio: ponto da falta.', 'Selo BLQ: religamento bloqueado. Selo SL: relé bloqueado por seletividade lógica. Número azul: contagem do tempo morto.', 'Arcos tracejados: mensagens GOOSE (azul-claro para bloqueio, rosa para 50BF).', 'Números sob o trecho: comprimento e, com as correntes ligadas, a corrente; o traço pontilhado andando mostra o sentido do fluxo.'] },
      ],
    },
    {
      id: 'uso', group: 'Fundamentos', title: 'Como usar o simulador',
      lead: 'Escolha uma falta, inicie a simulação e acompanhe a proteção e o self-healing no diagrama e no painel de informações técnicas.',
      sections: [],
      blocks: ['screen', 'routes'],
    },
    {
      id: 'protecao', group: 'Proteção', title: 'Proteção de sobrecorrente (50/51)',
      lead: 'Cada religador tem um relé SEL-751 com elementos instantâneos (50) e temporizados (51), de fase e de neutro.',
      sections: [
        { h: 'Elementos 50 e 51', list: ['51 (temporizado): atua com tempo inverso à corrente, t = TD · (β / (M^α − 1) + L), em que M = I / Ipickup é o múltiplo do pickup, limitado a 30.', '50 (instantâneo): atua em tempo definido (com um pequeno atraso ajustável) quando a corrente passa do ajuste.', '51N e 50N: os mesmos elementos aplicados à corrente residual (3I0), que só aparece em faltas à terra.'] },
        { h: 'Coordenação e sensibilidade', p: ['Relés em série precisam atuar em ordem: o mais próximo da falta abre primeiro e o de montante só atua se ele falhar. O critério do estudo exige 0,3 s de margem entre relés ao longo do alimentador e 0,4 s entre a proteção de barra e os alimentadores. Para sensibilidade, o pickup de fase deve ser enxergado com múltiplo de pelo menos 2,4 no curto bifásico da barra remota, e o de neutro com 4,0 no curto fase-terra.'] },
      ],
      blocks: ['curves'],
    },
    {
      id: 'religamento', group: 'Proteção', title: 'Religamento automático (79)',
      lead: 'A maior parte das faltas em rede aérea é transitória. O religador abre, espera o tempo morto e fecha de novo; se a falta continuar, repete até bloquear.',
      sections: [
        { h: 'Como ler o ciclo', list: ['Nos religadores da subestação, "1I+2T" são três religamentos: um com o instantâneo habilitado e dois temporizados. São quatro aberturas: 50, 50, 51 e 51.', 'Nos religadores de linha a notação conta aberturas: "3I" são três aberturas pelo instantâneo.', 'Cada nível tem um religamento a menos que o anterior, e o tempo morto cresce 1 s por nível (10 s na subestação).', 'Esgotadas as tentativas, o religador bloqueia (lockout) e só fecha por comando ou pelo self-healing.'] },
      ],
      blocks: ['cycles'],
    },
    {
      id: 'iec', group: 'Proteção', title: 'IEC 61850: GOOSE, seletividade lógica e 50BF',
      lead: 'Os relés trocam mensagens GOOSE pela rede Ethernet em poucos milissegundos, o que permite funções de proteção distribuídas.',
      sections: [
        { h: 'Seletividade lógica', p: ['O relé que enxerga a falta envia uma mensagem de bloqueio ao relé de montante, que segura o próprio instantâneo. Assim o instantâneo pode ficar habilitado em todos os níveis sem que dois relés abram juntos.'] },
        { h: 'Falha de disjuntor (50BF)', p: ['Se a corrente continua 200 ms depois do trip (disjuntor travado), o relé envia um trip remoto ao relé de montante, que abre no lugar dele.'] },
        { h: 'Qualidade da mensagem', p: ['Se as mensagens de bloqueio deixam de chegar, o relé que as recebe inibe o próprio instantâneo e passa a atuar pela curva 51. A solução proposta no TCC estende o bloqueio ao 51 e acrescenta uma 51 de retaguarda com 200 ms a mais.'] },
      ],
      blocks: ['datasets'],
    },
    {
      id: 'flisr', group: 'Self-healing', title: 'Self-healing: localizar, isolar e recompor',
      lead: 'Depois que a proteção bloqueia, o sistema de recomposição automática (SRA) religa o máximo de carga sem a parte defeituosa.',
      sections: [
        { h: 'As três etapas', list: ['Localização: a falta está entre o último relé que partiu e o próximo religador a jusante.', 'Isolamento: o SRA abre as chaves que delimitam essa zona.', 'Recomposição: fecha os religadores normalmente abertos que devolvem mais carga sem passar da ampacidade dos cabos nem do pickup dos relés. Se a transferência completa não cabe, divide a área desligada.'] },
        { h: 'Tempos', p: ['O SRA decide 2 s depois do bloqueio e faz uma manobra por segundo (valores ajustáveis em Configurações).'] },
        { h: 'Exemplo de limite', p: ['Com falta em T12, a SE Água Fria não comporta T13 e T14 juntos: T16 iria a 454 A, acima dos 438 A do cabo. O SRA abre RS6 e recompõe só T14.'] },
      ],
      blocks: [],
    },
    {
      id: 'ensaios', group: 'Ensaios', title: 'Ensaios de laboratório',
      lead: 'O TCC testou quatro relés SEL-751 com a mala Conprove CE-6006. Cada ensaio pode ser reproduzido aqui e comparado com o que foi medido.',
      sections: [],
      blocks: ['ensaios'],
    },
    {
      id: 'dados', group: 'Dados', title: 'Dados da rede e validação',
      lead: 'Valores de referência do estudo, comparados com o que o simulador calcula.',
      sections: [
        { h: 'Estruturas e cabos', p: ['As impedâncias dos cabos foram calculadas com o arranjo das estruturas padronizadas da Coelce: cruzeta normal N1 para cabos nus e espaçador para a rede compacta.'] },
      ],
      blocks: ['structures', 'tab47', 'tab48'],
    },
    {
      id: 'fontes', group: 'Dados', title: 'Fontes e premissas',
      lead: 'Origem dos dados, premissas adotadas onde as fontes não trazem o valor e divergências encontradas.',
      sections: [],
      blocks: ['fontes'],
    },
  ];

  SH.guide = { screen, routes, reading, topics };
})(typeof window !== 'undefined' ? window : globalThis);
