/*
 * Tutorial guiado: janela de boas-vindas (tutorial completo, partes avulsas
 * ou pular) e passos que destacam um elemento da tela com uma explicação
 * curta. Abre sozinho na primeira visita e depois pelo botão "?".
 * Os textos ficam em português; a tradução é feita pelo módulo i18n.
 */
(function (global) {
  'use strict';
  const SH = global.SH;
  const { el } = SH.ui;
  const SEEN_KEY = 'aqz-sh-tour-seen';

  const $ = (s) => document.querySelector(s);
  const cardBy = (title) => () => [...document.querySelectorAll('.cfg-card')].find((c) => {
    const h = c.querySelector('h3');
    return h && (h.textContent === title || h.textContent === (SH.i18n ? SH.i18n.t(title) : title));
  });
  const ensureSim = (app) => {
    if (!app.hasSim()) app.applyFault({ kind: 'segment', seg: 'T5', x: 0.3, type: '3F', rf: 0 }, false);
  };

  // Partes do tutorial. before(app) prepara a tela; sel devolve o elemento destacado.
  const PARTS = [
    {
      id: 'visao', name: 'Visão geral',
      steps: [
        { sel: () => $('#diagram'), before: (app) => { app.setMode('manual'); }, title: 'Diagrama unifilar da rede de Aquiraz', text: 'A SE Aquiraz (69/13,8 kV) tem quatro alimentadores com 16 trechos. A cor do trecho mostra a subestação que o alimenta: azul (Aquiraz), roxo (Eusébio) e laranja (Água Fria). Quadrado vermelho é chave fechada e verde, aberta.' },
        { sel: () => $('.topbar .ctrl'), title: 'Ferramentas do cabeçalho', text: 'Exportar o diagrama em PNG, abrir o TCC de Mário Sérgio, trocar o idioma, alternar o tema claro ou escuro e reabrir este tutorial pelo botão ?.' },
        { sel: () => $('#modeTabs'), title: 'Modos', text: 'Inserção manual (início) para criar qualquer falta, Faltas base com casos prontos, Configurações e Tutoriais com a teoria e os dados do estudo.' },
      ],
    },
    {
      id: 'manual', name: 'Inserção manual',
      steps: [
        { sel: () => $('#toolbar .seg-toggle'), before: (app) => { app.setMode('manual'); app.setTool('fault'); }, title: 'Ferramentas da inserção manual', text: 'Inserir falta, Manobrar chaves (abrir e fechar religadores ou tirar uma subestação de serviço) e Falha de disjuntor (trava um religador antes da falta, para testar o 50BF).' },
        { sel: () => $('#faultType'), title: 'Tipo da falta', text: 'Escolha trifásica, bifásica, fase-terra ou fase-terra mínima, a resistência de falta e se ela é temporária.' },
        { sel: () => $('#diagram'), title: 'Clique no trecho', text: 'Clique em qualquer ponto de um trecho (ou no barramento da SE Aquiraz) para aplicar a falta. Para este tutorial, uma falta trifásica foi colocada em T5.', before: (app) => { app.setMode('manual'); ensureSim(app); } },
        { sel: () => $('#btnPlay'), before: (app) => ensureSim(app), title: 'Iniciar a simulação', text: 'A simulação fica parada em t = 0 até você pressionar play (ou a barra de espaço). O botão ao lado vai direto ao fim e a seta circular volta à operação normal.' },
        { sel: () => $('.speed-btn'), title: 'Velocidade', text: 'De 0,25x a 5x. O ritmo didático deixa a proteção em câmera lenta e acelera os tempos mortos; em Configurações há também o modo tempo real.' },
      ],
    },
    {
      id: 'painel', name: 'Informações técnicas',
      steps: [
        { sel: () => $('#side'), before: (app) => { if (app.mode !== 'base' && app.mode !== 'manual') app.setMode('manual'); ensureSim(app); if (app.panelCollapsed) app.togglePanel(); }, title: 'Painel de informações técnicas', text: 'Abre quando uma falta é escolhida e pode ser recolhido pela seta. Tem três abas.' },
        { sel: () => $('#infoPanel .pv-steps') || $('#infoPanel'), before: (app) => app.setInfoTab('passos'), title: 'Passo a passo', text: 'Cada etapa acende conforme a animação: detecção, ciclo de religamento (em serpentina, com os tempos mortos), isolamento e recomposição.' },
        { sel: () => $('#exportRow'), before: (app) => app.setInfoTab('passos'), title: 'Exportar os resultados', text: 'Baixar CSV gera uma planilha com o resumo, as correntes no ponto e os eventos. Resultados (.zip) junta tabelas, coordenogramas, diagrama de tempos e diagrama unifilar.' },
        { sel: () => $('#infoPanel .chart'), before: (app) => app.setInfoTab('falta'), title: 'Informações da falta', text: 'Correntes no ponto comparadas com a Tab. 4.7 do TCC, ajustes do relé e a curva tempo × corrente com o ponto de operação. Passe o mouse para ler os tempos e use ⤢ para ampliar.' },
        { sel: () => $('#infoPanel .cad-fig') || $('#infoPanel'), before: (app) => app.setInfoTab('trecho'), title: 'Trecho da rede', text: 'Dados elétricos, a prancha da estrutura com as cotas do TCC, o coordenograma do alimentador em fase e neutro, com a corrente de referência e a margem da retaguarda, e as chaves do SRA.' },
      ],
    },
    {
      id: 'base', name: 'Faltas base',
      steps: [
        { sel: () => $('.case-list'), before: (app) => app.setMode('base'), title: 'Faltas base', text: 'Faltas no fim dos trechos T1, T2, T5, T8, T12 e T16, com o tipo e o regime (permanente ou temporária) escolhidos ao lado, além de fase-terra mínima em T5, perda da SE Eusébio e falta na barra. Passe o mouse para ver o que acontece em cada uma.' },
      ],
    },
    {
      id: 'config', name: 'Configurações e tutoriais',
      steps: [
        { sel: cardBy('Esquema de proteção'), before: (app) => app.setMode('config'), title: 'Esquema de proteção', text: 'Convencional (só tempo) ou IEC 61850 (seletividade lógica, 50BF e instantâneo da barra por GOOSE). Compare os dois na mesma falta.' },
        { sel: cardBy('Idioma e aparência'), title: 'Idioma e aparência', text: 'Idioma, unidades de comprimento (métricas ou inglesas), tamanho da fonte da interface e dos diagramas.' },
        { sel: cardBy('Reprodução'), title: 'Ritmo da animação', text: 'Didático ou tempo real. Os tempos mostrados nos painéis são sempre os do estudo.' },
        { sel: () => $('.tut-nav'), before: (app) => app.setMode('tutorial'), title: 'Tutoriais', text: 'A teoria fica aqui: rede, proteção 50/51, religamento, IEC 61850, self-healing, ensaios de laboratório, dados e fontes.' },
        { sel: () => $('#btnHelp'), before: (app) => app.setMode(app.lastMain || 'manual'), title: 'Pronto', text: 'Reabra este tutorial a qualquer momento pelo botão ?.' },
      ],
    },
  ];

  // seletor de idioma com globo, no canto superior direito do tutorial
  const GLOBE = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 1a7 7 0 1 0 0 14A7 7 0 0 0 8 1zm4.9 6.3h-2.1a11 11 0 0 0-.9-4 5.6 5.6 0 0 1 3 4zM8 2.5c.6.8 1.2 2.5 1.4 4.8H6.6C6.8 5 7.4 3.3 8 2.5zM6.1 3.3a11 11 0 0 0-.9 4H3.1a5.6 5.6 0 0 1 3-4zM3.1 8.7h2.1a11 11 0 0 0 .9 4 5.6 5.6 0 0 1-3-4zM8 13.5c-.6-.8-1.2-2.5-1.4-4.8h2.8c-.2 2.3-.8 4-1.4 4.8zm1.9-.8a11 11 0 0 0 .9-4h2.1a5.6 5.6 0 0 1-3 4z"/></svg>';
  function langPicker(app) {
    const sel = el('select', { class: 'tour-lang-sel', 'aria-label': 'Idioma', translate: 'no' },
      Object.entries(SH.i18n.LANGS).map(([k, v]) => el('option', { value: k, selected: app.prefs.lang === k ? true : null, text: v.name })));
    sel.addEventListener('change', () => {
      app.setPref('lang', sel.value);
      if (cur) { const st = cur.steps[cur.i]; if (st.before) st.before(cur.app); requestAnimationFrame(place); }
    });
    const ic = el('span', { class: 'tour-globe', 'aria-hidden': 'true' });
    ic.innerHTML = GLOBE;
    return el('label', { class: 'tour-lang', title: 'Idioma' }, ic, sel);
  }

  let cur = null; // { steps, i, app, nodes }
  const markSeen = () => { try { SH.ui.storeSet(SEEN_KEY, true); } catch (e) { /* sem armazenamento */ } };

  function close() {
    if (!cur) return;
    cur.nodes.forEach((n) => n.remove());
    window.removeEventListener('resize', place);
    document.removeEventListener('keydown', onKey, true);
    cur = null;
    markSeen();
  }
  function onKey(e) {
    if (!cur) return;
    if (e.key === 'Escape') { e.stopPropagation(); close(); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); go(1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
  }

  function place() {
    if (!cur) return;
    const st = cur.steps[cur.i];
    const target = st.sel && st.sel();
    const [blocker, hl, pop] = cur.nodes;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    if (target) {
      const r = target.getBoundingClientRect();
      const pad = 6;
      Object.assign(hl.style, { display: 'block', left: `${r.left - pad}px`, top: `${r.top - pad}px`, width: `${r.width + 2 * pad}px`, height: `${r.height + 2 * pad}px` });
      const pw = Math.min(360, vw - 24);
      pop.style.width = `${pw}px`;
      const ph = pop.offsetHeight;
      let left;
      let top;
      if (r.right + 16 + pw < vw) { left = r.right + 16; top = r.top; }
      else if (r.left - 16 - pw > 0) { left = r.left - 16 - pw; top = r.top; }
      else if (r.bottom + 12 + ph < vh) { left = r.left; top = r.bottom + 12; }
      else { left = r.left; top = r.top - 12 - ph; }
      left = Math.max(12, Math.min(vw - pw - 12, left));
      top = Math.max(12, Math.min(vh - ph - 12, top));
      Object.assign(pop.style, { left: `${left}px`, top: `${top}px` });
      blocker.classList.remove('dim');
    } else {
      hl.style.display = 'none';
      blocker.classList.add('dim');
      Object.assign(pop.style, { left: `${(vw - pop.offsetWidth) / 2}px`, top: `${(vh - pop.offsetHeight) / 2}px` });
    }
  }

  function render() {
    const st = cur.steps[cur.i];
    if (st.before) st.before(cur.app);
    const pop = cur.nodes[2];
    pop.innerHTML = '';
    const n = cur.steps.length;
    pop.append(
      el('div', { class: 'tour-top' }, el('span', { class: 'tour-part', text: st.part }), el('span', { class: 'small muted', text: `Passo ${cur.i + 1} de ${n}` }),
        el('span', { class: 'grow' }), langPicker(cur.app),
        el('button', { type: 'button', class: 'tour-x', 'aria-label': 'Fechar o tutorial', onclick: close }, '×')),
      el('div', { class: 'tour-bar' }, el('span', { style: { width: `${((cur.i + 1) / n) * 100}%` } })),
      el('h3', { class: 'tour-title', text: st.title }),
      el('p', { class: 'tour-text', text: st.text }),
      el('div', { class: 'tour-btns' },
        el('button', { type: 'button', class: 'btn', onclick: close }, 'Pular tutorial'),
        el('span', { class: 'grow' }),
        cur.i > 0 ? el('button', { type: 'button', class: 'btn', onclick: () => go(-1) }, 'Anterior') : null,
        el('button', { type: 'button', class: 'btn primary', onclick: () => go(1) }, cur.i === n - 1 ? 'Concluir' : 'Avançar')));
    const target = st.sel && st.sel();
    if (target && target.scrollIntoView) target.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    requestAnimationFrame(place);
    setTimeout(place, 120);
    const next = pop.querySelector('.btn.primary');
    if (next) next.focus({ preventScroll: true });
  }

  function go(d) {
    if (!cur) return;
    const i = cur.i + d;
    if (i < 0) return;
    if (i >= cur.steps.length) return close();
    cur.i = i;
    render();
  }

  function start(app, partIds) {
    closeWelcome();
    close();
    const steps = [];
    PARTS.filter((p) => !partIds || partIds.includes(p.id)).forEach((p) => p.steps.forEach((s) => steps.push(Object.assign({ part: p.name }, s))));
    if (!steps.length) return;
    const blocker = el('div', { class: 'tour-blocker' });
    const hl = el('div', { class: 'tour-hl', 'aria-hidden': 'true' });
    const pop = el('div', { class: 'tour-pop', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Tutorial guiado' });
    document.body.append(blocker, hl, pop);
    cur = { steps, i: 0, app, nodes: [blocker, hl, pop] };
    window.addEventListener('resize', place);
    document.addEventListener('keydown', onKey, true);
    render();
  }

  let welcomeNode = null;
  function closeWelcome() { if (welcomeNode) { welcomeNode.remove(); welcomeNode = null; } }
  function welcome(app) {
    close();
    closeWelcome();
    const skip = () => { closeWelcome(); markSeen(); };
    const box = el('div', { class: 'tour-welcome', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'tourWTitle' },
      el('div', { class: 'tour-top' }, el('span', { class: 'tour-part', text: 'Tutorial guiado' }), el('span', { class: 'grow' }), langPicker(app),
        el('button', { type: 'button', class: 'tour-x', 'aria-label': 'Fechar', onclick: skip }, '×')),
      el('h2', { id: 'tourWTitle', text: 'Bem-vindo ao simulador de self-healing de Aquiraz' }),
      el('p', { text: 'Veja onde clicar para inserir faltas, acompanhar a proteção e o religamento, comparar o esquema convencional com o IEC 61850 e exportar os resultados.' }),
      el('div', { class: 'tour-btns' },
        el('button', { type: 'button', class: 'btn primary', onclick: () => start(app) }, 'Fazer o tutorial completo'),
        el('button', { type: 'button', class: 'btn', onclick: skip }, 'Pular tutorial')),
      el('p', { class: 'small muted', text: 'Ou escolha uma parte:' }),
      el('div', { class: 'tour-parts' }, PARTS.map((p) => el('button', { type: 'button', class: 'btn', onclick: () => start(app, [p.id]) }, p.name))));
    welcomeNode = el('div', { class: 'tour-backdrop', onclick: (e) => { if (e.target === welcomeNode) skip(); } }, box);
    document.body.append(welcomeNode);
    const first = box.querySelector('.btn.primary');
    if (first) first.focus();
    const esc = (e) => { if (e.key === 'Escape' && welcomeNode) { e.stopPropagation(); skip(); document.removeEventListener('keydown', esc, true); } };
    document.addEventListener('keydown', esc, true);
  }

  function autoStart(app) {
    let seen = false;
    try { seen = !!SH.ui.storeGet(SEEN_KEY, false); } catch (e) { seen = true; }
    if (!seen && !/[?&](notour|i18n-collect)\b/.test(location.search) && !navigator.webdriver) welcome(app);
  }

  SH.ui.tour = { welcome, start, autoStart, close, PARTS };
})(typeof window !== 'undefined' ? window : globalThis);
