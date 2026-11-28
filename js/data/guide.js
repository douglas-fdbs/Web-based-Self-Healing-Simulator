/*
 * Conteúdo dos Tutoriais: roteiros e leitura dos resultados.
 * Versão resumida de docs/GUIA_DE_USO.md. Os textos descrevem o conteúdo
 * sem citar números de figuras ou tabelas do TCC, porque o usuário nem
 * sempre tem o TCC em mãos.
 */
(function (global) {
  'use strict';
  const SH = global.SH || (global.SH = {});

  const intro = 'O site simula a proteção e a recomposição automática da rede de Aquiraz estudada no TCC de Rodrigues (2015), com a topologia e os ajustes do estudo. Os ajustes de campo e os do laboratório são extras identificados.';

  const screen = [
    ['Cabeçalho', 'Exportar o diagrama em PNG e tema claro ou escuro.'],
    ['Abas de modo', 'Faltas base (faltas prontas), Inserção manual (falta em qualquer ponto, manobras e falha de disjuntor), Configurações e Tutoriais.'],
    ['Barra de controles', 'Velocidade de 0,25x a 5x. Depois de iniciar uma falta aparecem voltar à operação normal, reproduzir ou pausar, ir ao fim e o relógio da simulação.'],
    ['Diagrama', 'Cor do trecho = subestação que o alimenta (azul AQZ, roxo ESB, laranja AGF, cinza sem tensão). Vermelho = chave fechada, verde = aberta. Com as correntes ligadas (padrão), aparecem a corrente de cada trecho e o fluxo animado. Selos SL (bloqueio por seletividade lógica) e BLQ (religamento bloqueado), contagem do tempo morto e arcos das mensagens GOOSE.'],
    ['Informações técnicas', 'Painel que abre depois de iniciar uma falta: Passo a passo (o que a proteção e o self-healing fizeram), Informações da falta (correntes, relés e coordenograma) e Trecho da rede (dados do trecho ou do equipamento clicado). A seta recolhe o painel.'],
  ];

  const routes = [
    {
      title: '1. Primeiro caso: falta permanente em T1',
      steps: ['Em Faltas base, clique em "Falta em T1".', 'Acompanhe 21I7 abrir quatro vezes (50, 50, 51, 51) e bloquear.', 'O self-healing abre RS1 e fecha RL1.'],
      result: 'T2 passa a ser suprido pela SE Eusébio. O Passo a passo resume cada etapa; "Diagrama de tempos" mostra os religamentos.',
    },
    {
      title: '2. Falta em qualquer ponto',
      steps: ['Abra Inserção manual e mantenha "Inserir falta".', 'Escolha o tipo (3F, 2F, FT ou FTm), a resistência e, se quiser, "Temporária".', 'Clique no ponto do trecho onde quer a falta.'],
      result: 'A simulação começa na hora e o painel de informações técnicas abre.',
    },
    {
      title: '3. Convencional x IEC 61850',
      steps: ['Em Configurações, esquema Convencional.', 'Inserção manual: falta trifásica no início de T9 (logo depois de RS4).', 'RS4 e 21I5 abrem juntos. Volte, troque para IEC 61850 e repita.'],
      result: 'No esquema IEC 61850, RS4 bloqueia 21I5 por GOOSE e só RS4 abre. O botão GOOSE lista as mensagens.',
    },
    {
      title: '4. Falha de disjuntor (50BF)',
      steps: ['Em Configurações, esquema IEC 61850.', 'Inserção manual, "Falha de disjuntor": clique em RS4.', '"Inserir falta": clique no início de T9.'],
      result: 'RS4 dá trip sem abrir; 200 ms depois o 50BF faz 21I5 abrir por trip remoto.',
    },
    {
      title: '5. Coordenogramas',
      steps: ['Depois de uma falta, abra Informações da falta.', 'O coordenograma mostra os relés entre a fonte e a falta, com a corrente marcada.', '"Por alimentador" mostra cada alimentador inteiro.'],
      result: 'Curvas de fase e de neutro com os ajustes do conjunto ativo.',
    },
    {
      title: '6. Manobras e perda de subestação',
      steps: ['Inserção manual, "Manobrar chaves".', 'Clique em um religador para abrir ou fechar; clique no barramento de uma SE para tirá-la de serviço.'],
      result: 'O fechamento é recusado se colocar fontes em paralelo. Na perda de SE, o self-healing transfere a carga até onde a ampacidade permite.',
    },
    {
      title: '7. Ensaios de laboratório',
      steps: ['Tutoriais, "Religamento, seletividade lógica e 50BF".', 'Clique em "Executar" em um ensaio.'],
      result: 'O site volta ao diagrama, anima o ensaio e abre o resultado: valor citado no TCC, medido na mala e simulado.',
    },
    {
      title: '8. Ajustes de campo e edição de ajustes',
      steps: ['Configurações: troque para "Ajustes de campo (extra)" e repita os roteiros 3 a 5.', 'Para editar um relé: clique nele, aba Trecho da rede, "Editar ajustes".'],
      result: '"Restaurar ajustes e parâmetros originais" (Configurações) volta tudo para a base.',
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
