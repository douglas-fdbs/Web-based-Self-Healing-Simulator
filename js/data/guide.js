/*
 * Conteúdo do Manual (aba "Como usar"): roteiros e leitura dos resultados.
 * Versão resumida de docs/GUIA_DE_USO.md. Os textos descrevem o conteúdo
 * sem citar números de figuras ou tabelas do TCC, porque o usuário nem
 * sempre tem o TCC em mãos.
 */
(function (global) {
  'use strict';
  const SH = global.SH || (global.SH = {});

  const intro = 'O site simula a proteção e a recomposição automática da rede de Aquiraz estudada no TCC de Rodrigues (2015), com a topologia e os ajustes do estudo. Os ajustes de campo e os do laboratório são extras identificados. Tabelas e gráficos abrem em janelas que podem ser arrastadas pelo título, redimensionadas pelo canto e fechadas no X ou com Esc.';

  const screen = [
    ['Cabeçalho', 'Manual (abre esta aba), exportar o diagrama em PNG e tema claro ou escuro.'],
    ['Barra de simulação', 'Voltar à operação normal, reproduzir ou pausar, ir ao fim, velocidade de 0,25x a 5x e relógio da simulação; casos do TCC prontos para executar; esquema de proteção (Convencional ou IEC 61850) e self-healing.'],
    ['Diagrama', 'Cor do trecho = subestação que o alimenta (azul AQZ, roxo ESB, laranja AGF, cinza sem tensão). Vermelho = chave fechada, verde = aberta. Com "Correntes nos trechos" ligado, aparecem a corrente de cada trecho e o fluxo animado. Selos SL (bloqueio por seletividade lógica) e BLQ (religamento bloqueado), contagem do tempo morto e arcos das mensagens GOOSE.'],
    ['Barra de status', 'Operação normal ou rede reconfigurada, falta presente, carga suprida e sem suprimento, esquema e conjunto de ajustes.'],
    ['Informações técnicas', 'Abas Como usar, Seleção (o que foi clicado no diagrama), Eventos, Proteção e IEC 61850.'],
  ];

  const routes = [
    {
      title: '1. Primeiro caso: falta permanente em T1',
      steps: ['Na barra de simulação, clique em "Falta em T1".', 'Acompanhe 21I7 abrir quatro vezes (50, 50, 51, 51) e bloquear.', 'O self-healing abre RS1 e fecha RL1.'],
      result: 'T2 passa a ser suprido pela SE Eusébio, como no exemplo de recomposição do TCC. Em Eventos, "Diagrama de tempos" e depois "Ciclo completo (s)" mostram os religamentos.',
    },
    {
      title: '2. Falta manual em qualquer ponto',
      steps: ['Clique em um trecho do diagrama: o ponto clicado é a posição da falta.', 'Na aba Seleção, escolha o tipo (3F, 2F, FT ou FTm) e, se quiser, a resistência de falta ou "Falta temporária".', 'Clique em "Aplicar falta".'],
      result: 'Correntes de curto no ponto, animação da proteção, registro de eventos e, com falta permanente, a recomposição.',
    },
    {
      title: '3. Convencional x IEC 61850',
      steps: ['Esquema Convencional: falta trifásica no início de T9 (logo depois de RS4).', 'RS4 e 21I5 abrem juntos: é um dos pontos críticos de coordenação apontados no TCC.', 'Volte à operação normal, troque para IEC 61850 e repita.'],
      result: 'RS4 bloqueia 21I5 por GOOSE e só RS4 abre. Em Eventos, o botão GOOSE lista as mensagens.',
    },
    {
      title: '4. Falha de disjuntor (50BF)',
      steps: ['Esquema IEC 61850.', 'Clique em RS4 e marque "Simular falha de abertura (disjuntor travado)".', 'Aplique falta no início de T9.'],
      result: 'RS4 dá trip sem abrir; 200 ms depois o 50BF faz 21I5 abrir por trip remoto (Eventos, Diagrama de tempos).',
    },
    {
      title: '5. Coordenogramas',
      steps: ['Aba Proteção: o coordenograma mostra os relés entre a falta e a fonte, com a corrente de falta marcada.', 'Em "Por alimentador", escolha um dos quatro alimentadores ou a proteção de barra.'],
      result: 'Curvas de fase e de neutro de cada alimentador até o ponto mais distante que ele pode suprir, como no estudo do TCC.',
    },
    {
      title: '6. Critérios e pontos críticos',
      steps: ['Aba Proteção, "Critérios".', 'Com a janela aberta, troque o esquema e as opções da aba IEC 61850.'],
      result: 'Pares descoordenados ou abaixo da margem (0,4 s entre barra e alimentador, 0,3 s ao longo do alimentador), múltiplos de sensibilidade e tempo do 51 na própria barra.',
    },
    {
      title: '7. Ensaios de laboratório',
      steps: ['Aba Como usar, Manual, "Religamento, seletividade lógica e 50BF".', 'Clique em "Executar" em um ensaio.'],
      result: 'Valor citado no TCC, medido na mala de testes e simulado, com o diagrama de tempos do ensaio.',
    },
    {
      title: '8. Ajustes de campo',
      steps: ['Aba Proteção: troque "Ajustes do estudo (base)" por "Ajustes de campo (extra)".', 'Repita os roteiros 3 a 6.'],
      result: 'Comparação entre os ajustes usados em campo e os propostos no TCC. Executar um ensaio volta para a base.',
    },
    {
      title: '9. Editar ajustes, perda de SE e exportar',
      steps: ['Clique em um religador e use "Editar ajustes" (ou abra a Tabela de ajustes no Manual).', 'Clique no barramento de uma SE e use "Simular perda da SE".', 'Exportar PNG (cabeçalho) e Copiar CSV (Eventos).'],
      result: '"Restaurar ajustes e parâmetros originais" (aba Proteção) desfaz as edições e volta para a base.',
    },
  ];

  const reading = [
    'Tempos em ms na eliminação da falta e em s nos religamentos e na recomposição. No diagrama de tempos, o zero é o início da falta.',
    'Correntes em ampères primários; nos ensaios de sobrecorrente, em ampères secundários, como na mala de testes.',
    'Ciclo de religamento: na SE, 1I+2T são três religamentos (aberturas 50, 50, 51, 51); nas linhas, 3I são três aberturas pelo instantâneo.',
    'Velocidade 1x: câmera lenta nos transitórios de milissegundos e avanço rápido nos tempos mortos; 2x a 5x aceleram tudo, 0,25x e 0,5x desaceleram.',
    'Selos na tabela de ajustes: "planilha" = relé sem ajuste na tabela do estudo, ajustado pela planilha do autor; "editado" = alterado pelo usuário.',
  ];

  SH.guide = { intro, screen, routes, reading };
})(typeof window !== 'undefined' ? window : globalThis);
