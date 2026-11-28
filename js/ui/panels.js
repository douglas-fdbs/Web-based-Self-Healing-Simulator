/*
 * Conteúdo das abas do painel lateral. Cada função recebe o objeto da
 * aplicação (estado + ações, definido em app.js) e o contêiner da aba.
 */
(function (global) {
  'use strict';
  const SH = global.SH || (global.SH = {});
  const { el, fmt } = SH.ui;
  const N = SH.network;
  const SC = SH.shortcircuit;
  const PR = SH.protection;

  const CAT_LABEL = {
    falta: 'falta', partida: 'partida', trip: 'trip', disjuntor: 'disj.', goose: 'goose', '50bf': '50BF',
    79: '79', bloqueio: 'bloq.', sra: 'SRA', siap: 'SIAP', alerta: 'alerta', info: 'info',
  };

  const KIND_LABEL = { feeder: 'Saída de alimentador', recloser: 'Religador de linha (normalmente fechado)', tie: 'Religador de interligação (normalmente aberto)', bus: 'Proteção geral de barramento' };

  function relayLine(s, label) {
    if (!s) return null;
    return el('div', { class: 'small' },
      el('b', { text: `${label}: ` }),
      `51 ${fmt.amp(s.pickup, s.pickup % 1 ? 1 : 0)} · dial ${fmt.num(s.dial, 2)} · ${s.curve}`,
      s.inst > 0 ? ` · 50 ${fmt.amp(s.inst, s.inst % 1 ? 1 : 0)} em ${fmt.ms((s.instDelay || 0) * 1000)}` : '');
  }

  // Diagrama de tempos (estilo Sequenc) da última simulação
  function timingBlock(app, res, compact) {
    const model = app.model;
    const swOf = {};
    Object.values(model.switches).forEach((w) => { if (w.relay) swOf[w.relay] = w.id; });
    const mode = compact ? 'transitorio' : (app.timingMode || 'transitorio');
    const box = el('div', { class: 'chart' });
    SH.ui.charts.timing(box, res, {
      mode, width: 700, label: (sw) => app.swLabel(sw), relayOfSw: (sw) => model.switches[sw] && model.switches[sw].relay, swOfRelay: (id) => swOf[id],
    });
    const chip = (c, t) => el('span', { class: 'small', style: { display: 'inline-flex', alignItems: 'center', gap: '4px', marginRight: '10px' } },
      el('span', { style: { display: 'inline-block', width: '10px', height: '8px', borderRadius: '2px', background: c } }), t);
    const legend = el('div', { class: 'small muted' }, chip('var(--fault)', 'corrente de falta'), chip('var(--muted)', 'partida'), chip('var(--goose-sl)', 'bloqueio recebido (GOOSE)'),
      chip('var(--ink)', 'disjuntor fechado'), chip('var(--crit)', 'trip (ms)'), chip('var(--goose-bf)', '50BF'), chip('var(--ok)', 'fechamento'));
    const toggle = compact ? null : el('div', { class: 'seg-toggle', role: 'group', 'aria-label': 'Janela do diagrama de tempos' },
      el('button', { type: 'button', 'aria-pressed': mode === 'transitorio' ? 'true' : 'false', onclick: () => { app.timingMode = 'transitorio'; app.renderPanel(); } }, 'Eliminação (ms)'),
      el('button', { type: 'button', 'aria-pressed': mode === 'completo' ? 'true' : 'false', onclick: () => { app.timingMode = 'completo'; app.renderPanel(); } }, 'Ciclo completo (s)'));
    return el('div', { class: 'stack' },
      compact ? el('span', { class: 'eyebrow', text: 'Diagrama de tempos' }) : null,
      toggle, box, legend);
  }

  // ------------------------------------------------------------------ Falta
  // ------------------------------------------------------------------ Tópicos dos Tutoriais
  const MANUAL = [
    ['Primeiros passos', [
      ['roteiros', 'Roteiros passo a passo', 'Do primeiro caso do TCC à comparação entre esquemas de proteção.'],
      ['leitura', 'Como ler o diagrama e os resultados', 'Cores, selos, unidades e contagem do ciclo de religamento.'],
    ]],
    ['Proteção', [
      ['coordAlim', 'Coordenogramas por alimentador', 'Fase e neutro dos relés de cada alimentador, como no estudo do TCC.'],
      ['ajustes', 'Tabela de ajustes dos relés', 'Pickups, curvas, atrasos e ciclo de religamento; edição por relé.'],
      ['criterios', 'Critérios de coordenação e sensibilidade', 'Margens entre relés vizinhos e múltiplos mínimos de pickup.'],
      ['curvas', 'Famílias de curvas de tempo inverso', 'Curvas IEC e IEEE com dial ajustável.'],
    ]],
    ['Rede e cálculos', [
      ['tab47', 'Curtos-circuitos nas barras', 'Correntes do simulador comparadas com as do TCC.'],
      ['tab48', 'TCs: curto e carga máximos por relé', 'Corrente máxima de curto e de carga vista por cada relé, com a RTC.'],
      ['carga', 'Carregamento dos trechos', 'Corrente e ampacidade de cada trecho no instante exibido.'],
    ]],
    ['Ensaios de laboratório', [
      ['ensaios', 'Religamento, seletividade lógica e 50BF', 'Reproduz cada ensaio e compara com o medido na mala de testes.'],
      ['oc', 'Sobrecorrente: curvas e pontos medidos', 'Curvas dos quatro relés ensaiados contra os pontos da mala.'],
    ]],
    ['IEC 61850 e simulação', [
      ['datasets', 'Datasets GOOSE', 'Mensagens, nós lógicos e bits usados na troca entre relés.'],
      ['parametros', 'Parâmetros da simulação', 'Abertura do disjuntor, processamento do relé, SRA e carga.'],
    ]],
    ['Referências', [
      ['fontes', 'Fontes e premissas', 'Origem dos dados, premissas adotadas, divergências e referências.'],
    ]],
  ];





  // ------------------------------------------------------------------ Seleção


  // ------------------------------------------------------------------ Eventos
  // ------------------------------------------------------------------ Eventos


  function winTempos(app, root) {
    const res = app.result;
    if (!res || res.idle) return noSim(root);
    root.append(timingBlock(app, res, false));
  }

  function winResumo(app, root) {
    const res = app.result;
    if (!res || res.idle) return noSim(root);
    const m = res.metrics;
    const t0 = m.faultAt != null ? m.faultAt : 0;
    root.append(el('dl', { class: 'kvlist' },
      el('dt', { text: 'Primeiro trip' }), el('dd', { text: m.firstTrip != null ? fmt.ms((m.firstTrip - t0) * 1000) : '-' }),
      el('dt', { text: 'Primeira eliminação' }), el('dd', { text: m.firstClear != null ? fmt.ms((m.firstClear - t0) * 1000) : '-' }),
      el('dt', { text: 'Eliminação definitiva' }), el('dd', { text: m.clearedAt != null ? fmt.sec(m.clearedAt - t0) : '-' }),
      el('dt', { text: 'Carga interrompida (pico)' }), el('dd', { text: fmt.amp(m.unservedPeak) }),
      el('dt', { text: 'Carga sem suprimento ao final' }), el('dd', { text: fmt.amp(res.snaps[res.snaps.length - 1].unserved) }),
      el('dt', { text: 'SRA' }), el('dd', { text: m.sraStart != null ? `de ${fmt.sec(m.sraStart, 2)} a ${fmt.sec(m.sraEnd, 2)}` : 'não atuou' }),
      el('dt', { text: 'Esquema' }), el('dd', { text: res.test ? `ensaio: ${res.test.title}` : app.schemeLabel() }),
      el('dt', { text: 'Ajustes' }), el('dd', { text: app.settingsSetLabel() })));
  }

  // ------------------------------------------------------------------ Análises


  function winCarga(app, root) {
    const model = app.model;
    const snap = app.currentSnap();
    const st = app.stateFromSnap(snap);
    const topo = N.analyze(model, st);
    const flows = N.computeFlows(model, topo, app.options);
    const bars = el('div', { class: 'bars' });
    Object.values(model.segments).forEach((s) => {
      const f = flows.segFlow[s.id];
      const I = f ? f.upper : 0;
      const p = s.amp ? I / s.amp : 0;
      const cls = !f ? 'dead' : p > 1 ? 'crit' : p > 0.8 ? 'warn' : '';
      bars.append(el('div', { class: 'bar-row' },
        el('span', { class: 'mono', text: s.id }),
        el('div', { class: 'track', title: `${fmt.amp(I)} de ${fmt.amp(s.amp)}` }, el('div', { class: `fill ${cls}`, style: { width: `${Math.min(100, p * 100)}%` } })),
        el('span', { class: 'v', text: f ? `${fmt.num(I, 0)}/${s.amp}` : 'sem tensão' })));
    });
    const vmin = Object.entries(flows.volt).reduce((a, b) => (b[1] < a[1] ? b : a), ['', 1]);
    root.append(
      el('p', { class: 'small muted', text: `Instante ${fmt.evt(app.pt)} · carga suprida ${fmt.amp(flows.served)} · sem suprimento ${fmt.amp(flows.unserved)}.` }),
      bars,
      el('p', { class: 'small muted', text: `Tensão mínima estimada: ${fmt.num(vmin[1], 3)} pu (FP ${fmt.num(app.options.pf, 2)}; barra das SEs em 1,0 pu). Informativa: o critério de recomposição do TCC é a ampacidade.` }));
  }

  function winTab47(app, root) {
    const model = app.model;
    const scn = model.scn;
    const tab = scn.validation && scn.validation.tab47;
    if (!tab) return;
    const tbl = el('table', {},
      el('thead', {}, el('tr', {}, el('th', { class: 'l', text: 'Alim. / barra' }), el('th', { text: 'Icc3F' }), el('th', { text: 'Icc2F' }), el('th', { text: 'IccFT' }), el('th', { text: 'IccFTm' }))),
      el('tbody', {}, tab.map((v) => {
        const r = SC.pathFault(model, v.source || 'AQZ', v.path);
        const cells = [r.i3f, r.i2f, r.ift, r.iftm].map((x, i) => {
          const ref = v.tcc[4 + i];
          const e = (100 * (x - ref)) / ref;
          return el('td', {}, fmt.num(x, 1), el('span', { class: `ref ${Math.abs(e) < 0.1 ? 'err-ok' : 'err-bad'}`, text: `TCC ${fmt.num(ref, 1)} · ${e >= 0 ? '+' : ''}${fmt.num(e, 2)}%` }));
        });
        return el('tr', {}, el('td', { class: 'l', text: `${v.feeder} · ${v.bus}` }), cells);
      })));
    root.append(el('p', { class: 'small muted', text: 'Correntes em A. Curtos nas barras de cada alimentador na configuração de alcance máximo (cada alimentador estendido até o ponto mais distante que pode suprir), calculados pelo simulador. Abaixo de cada valor, o do TCC e o erro.' }),
      el('div', { class: 'table-wrap' }, tbl));
  }

  function winTab48(app, root) {
    if (app.settingsSet !== 'base') root.append(el('div', { class: 'callout warn', text: 'Conjunto extra ativo: a RTC e as correntes de referência são as da base.' }));
    const rows = SH.coordination.ctCheck(app.model);
    root.append(
      el('p', { class: 'small muted', text: 'Curto máximo: maior entre 3F e FT na barra do relé, entre todas as fontes que podem alimentá-la. Carga máxima: maior corrente pelo relé nas configurações de alcance máximo. ESB, AGF e RS7 conferidos com a planilha de cálculos do autor.' }),
      el('div', { class: 'table-wrap' }, el('table', {},
        el('thead', {}, el('tr', {}, ['Relé', 'Icc sim.', 'Icc TCC', 'Carga sim.', 'Carga TCC', 'RTC'].map((h, i) => el('th', { class: i ? '' : 'l', text: h })))),
        el('tbody', {}, rows.map((r) => el('tr', {},
          el('td', { class: 'l', text: app.swLabel(r.dev) }),
          el('td', { text: fmt.num(r.icc, 0) }), el('td', { text: fmt.num(r.iccRef, 0) }),
          el('td', { text: fmt.num(r.ic, 0) }), el('td', { text: fmt.num(r.icRef, 0) }),
          el('td', { text: String(r.rtc) })))))));
  }

  // ------------------------------------------------------------------ Proteção
  // Falta da última simulação: segmento e estado da rede logo antes dela
  function lastFault(app) {
    const res = app.result;
    if (!res || res.idle) return null;
    const i = res.snaps.findIndex((sn) => sn.fault);
    if (i < 0) return null;
    const spec = res.snaps[i].fault.spec;
    return { spec, state: app.stateFromSnap(res.snaps[Math.max(0, i - 1)]) };
  }
  // A seleção é a falta simulada? (então o coordenograma usa a rede no instante da falta)
  function selIsLastFault(app) {
    const lf = lastFault(app);
    const sel = app.sel;
    if (!lf) return null;
    if (!sel) return lf;
    if (sel.type === 'seg' && lf.spec.kind === 'segment' && lf.spec.seg === sel.id) return lf;
    if (sel.type === 'bus' && lf.spec.kind === 'bus' && lf.spec.node === sel.id) return lf;
    return null;
  }

  function pathDevices(app) {
    const model = app.model;
    const lf = selIsLastFault(app);
    const st = lf ? lf.state : app.currentState();
    const topo = N.analyze(model, st);
    let node = null;
    let first = null;
    const sel = lf && !app.sel ? (lf.spec.kind === 'segment' ? { type: 'seg', id: lf.spec.seg } : { type: 'bus', id: lf.spec.node }) : app.sel;
    if (sel && sel.type === 'seg' && topo.seg[sel.id].energized) node = topo.seg[sel.id].up;
    else if (sel && sel.type === 'sw') {
      const info = topo.sw[sel.id];
      if (info.carrying) node = info.up;
      first = model.switches[sel.id].relay ? sel.id : null;
    } else if (sel && sel.type === 'bus' && topo.node[sel.id]) node = sel.id;
    if (!node && !first) {
      // padrão: caminho mais longo da rede
      let best = null;
      Object.values(model.segments).forEach((s) => {
        const i = topo.seg[s.id];
        if (!i.energized) return;
        const n = N.protectiveDevicesUpstream(model, topo, i.up).length;
        if (!best || n > best.n) best = { n, node: i.up };
      });
      node = best ? best.node : null;
    }
    let list = node ? N.protectiveDevicesUpstream(model, topo, node) : [];
    if (first && !list.includes(first)) list = [first].concat(list);
    return list.reverse().map((sw) => {
      const w = model.switches[sw];
      const cfg = model.relays[w.relay];
      return { sw, label: w.label || sw, cfg, group: PR.selectGroup(cfg, topo.sw[sw].up, app.siapCtx()), inst50: cfg.inst50Scheme ? app.options.busInst50 : true };
    });
  }

  // corrente de falta para o marcador do coordenograma
  function faultMarker(app, kind) {
    const model = app.model;
    if (selIsLastFault(app) && app.result.faultInfo) {
      return kind === 'phase' ? app.result.faultInfo.phase : app.result.faultInfo.residual;
    }
    if (app.sel && app.sel.type === 'seg') {
      const topo = N.analyze(model, app.currentState());
      const fr = SC.analyzeFault(model, topo, { kind: 'segment', seg: app.sel.id, x: app.faultCfg.x, type: app.faultCfg.type, rf: app.faultCfg.rf });
      if (fr.energized) return kind === 'phase' ? fr.phase : fr.residual;
    } else if (app.result && app.result.faultInfo) {
      return kind === 'phase' ? app.result.faultInfo.phase : app.result.faultInfo.residual;
    }
    return 0;
  }
  const coordLegend = (ls) => {
    const colors = SH.ui.charts.CURVE_COLORS;
    return el('div', { class: 'row small' }, ls.map((d, i) => el('span', { class: 'chip', style: { color: colors[i % colors.length], borderColor: colors[i % colors.length] }, text: d.label })));
  };
  // coordenograma dos relés entre a falta (ou o elemento selecionado) e a fonte
  function coordPath(app) {
    const devs = pathDevices(app);
    const kind = app.chartKind || (['FT', 'FTm'].includes(app.faultCfg.type) ? 'ground' : 'phase');
    const faultI = faultMarker(app, kind);
    const kindToggle = el('div', { class: 'seg-toggle', role: 'group', 'aria-label': 'Grandeza do coordenograma' },
      el('button', { type: 'button', 'aria-pressed': kind === 'phase' ? 'true' : 'false', onclick: () => { app.chartKind = 'phase'; app.renderPanel(); } }, 'Fase'),
      el('button', { type: 'button', 'aria-pressed': kind === 'ground' ? 'true' : 'false', onclick: () => { app.chartKind = 'ground'; app.renderPanel(); } }, 'Neutro'));
    const chart = el('div', { class: 'chart' });
    const box = el('div', { class: 'stack' },
      el('div', { class: 'row' }, kindToggle,
        el('span', { class: 'small muted', text: faultI > 0 ? `marcador: falta de ${fmt.amp(faultI)}` : 'selecione um trecho para marcar a corrente de falta' })),
      chart, devs.length ? coordLegend(devs) : null);
    if (devs.length) SH.ui.charts.coordinogram(chart, devs, { kind, faultI, Mmax: app.options.Mmax });
    else chart.append(el('p', { class: 'muted small', text: 'Nenhum dispositivo de proteção energizado no caminho.' }));
    return box;
  }



  function winCoord(app, root) {
    const model = app.model;
    const chains = model.scn.coordination || [];
    const FIGS = [
      ['path', 'Caminho da falta (estado atual da rede)'],
      ...(chains.length ? [['21I7', 'Alimentador 21I7 (AQ7)'], ['21I6', 'Alimentador 21I6 (AQ6)'], ['21I5', 'Alimentador 21I5 (AQ5)'], ['21I4', 'Alimentador 21I4 (AQ4)'], ['bus', 'Alimentador e proteção geral de barra (21I5 e 01Z2)']] : []),
    ];
    const fig = FIGS.some(([k]) => k === app.coordFig) ? app.coordFig : 'path';
    const figSel = el('select', { id: 'coordFig', 'aria-label': 'Coordenograma' }, FIGS.map(([k, t]) => el('option', { value: k, selected: k === fig ? true : null, text: t })));
    figSel.addEventListener('change', () => { app.coordFig = figSel.value; app.renderPanel(); });
    if (fig === 'path') {
      root.append(el('div', { class: 'stack' }, figSel, coordPath(app)));
      return;
    }
    // cadeia de alcance máximo do alimentador, com o grupo de ajuste correspondente
    const ch = chains.find((c) => c.id === (fig === 'bus' ? '21I5' : fig));
    const stF = N.normalState(model);
    Object.entries(ch.state || {}).forEach(([k, v]) => { stF.sw[k].closed = v; });
    const topoF = N.analyze(model, stF);
    const mk = (sw) => { const w = model.switches[sw]; const cfg = model.relays[w.relay]; return { sw, label: w.label || sw, cfg, group: PR.selectGroup(cfg, topoF.sw[sw].up, null), inst50: true }; };
    const ls = fig === 'bus' ? [mk('01Z2'), mk('21I5')] : ch.devices.map((d) => mk(d.dev));
    const cP = el('div', { class: 'chart' });
    const cN = el('div', { class: 'chart' });
    root.append(el('div', { class: 'stack' }, figSel,
      el('p', { class: 'small muted', text: fig === 'bus'
        ? 'Saída de alimentador (21I5) e proteção geral de barra (01Z2). No esquema convencional o instantâneo da proteção de barra fica bloqueado.'
        : 'Relés do alimentador até o ponto mais distante que ele pode alimentar (configuração de alcance máximo), com os ajustes do conjunto ativo e o grupo correspondente ao sentido de alimentação.' }),
      el('div', { class: 'grid2 charts2' },
        el('div', { class: 'stack' }, el('span', { class: 'small', text: 'Fase' }), cP),
        el('div', { class: 'stack' }, el('span', { class: 'small', text: 'Neutro' }), cN)),
      coordLegend(ls)));
    SH.ui.charts.coordinogram(cP, ls, { kind: 'phase', Mmax: app.options.Mmax });
    SH.ui.charts.coordinogram(cN, ls, { kind: 'ground', Mmax: app.options.Mmax });
  }

  function winAjustes(app, root) {
    const model = app.model;
    const snap = app.currentSnap();
    const rows = Object.values(model.switches).filter((w) => w.relay).map((w) => {
      const cfg = model.relays[w.relay];
      const r = snap.relay[w.relay];
      const g = cfg.groups.find((x) => x.id === (r && r.group)) || cfg.groups[0];
      const P = g.phase || {};
      const Ng = g.ground || {};
      return el('tr', { class: `clickable ${app.editRelay === w.relay ? 'active' : ''}`, onclick: () => { app.editRelay = app.editRelay === w.relay ? null : w.relay; app.renderPanel(); } },
        el('td', { class: 'l' }, w.label || w.id, cfg.assumed ? el('span', { class: 'ref', text: 'assumido' }) : null,
          cfg.origin === 'planilha' ? el('span', { class: 'ref', title: 'Relé sem ajuste na tabela do estudo; valores da planilha de cálculos do autor', text: 'planilha' }) : null,
          app.edited[w.relay] ? el('span', { class: 'ref', text: 'editado' }) : null),
        el('td', { text: String(cfg.rtc) }),
        el('td', { text: ((c) => (typeof c === 'string' ? c : PR.cycleLabel(c)))(PR.cycleOf(cfg, g)) }),
        el('td', { text: `${fmt.num(P.pickup, P.pickup % 1 ? 1 : 0)} / ${fmt.num(P.dial, 2)} ${P.curve || ''}` }),
        el('td', { text: P.inst ? `${fmt.num(P.inst, 0)} / ${fmt.num((P.instDelay || 0) * 1000, 0)}` : '-' }),
        el('td', { text: `${fmt.num(Ng.pickup, Ng.pickup % 1 ? 1 : 0)} / ${fmt.num(Ng.dial, 2)}` }),
        el('td', { text: Ng.inst ? `${fmt.num(Ng.inst, 0)} / ${fmt.num((Ng.instDelay || 0) * 1000, 0)}` : '-' }),
        el('td', { text: cfg.groups.length > 1 ? g.id : '' }),
        el('td', { text: !r ? '' : r.lockout ? 'bloqueio' : r.shot > 0 || r.reclosingAt ? `ciclo ${r.shot}/${Math.max(0, r.ops - 1)}` : 'repouso' }));
    });
    root.append(el('div', { class: 'stack' },
      el('p', { class: 'small' }, el('strong', { text: `Conjunto: ${app.settingsSetLabel()}.` }), ' Clique em uma linha para editar o grupo ativo.'),
      el('div', { class: 'table-wrap' }, el('table', {},
        el('thead', {}, el('tr', {}, ['Relé', 'RTC', 'Ciclo', '51P', '50P', '51N', '50N', 'Grupo', '79'].map((h, i) => el('th', { class: i === 0 ? 'l' : '', text: h })))),
        el('tbody', {}, rows))),
      el('p', { class: 'small muted', text: '51: pickup (A) / dial e curva; 50: pickup (A) / atraso (ms). "planilha": relé sem ajuste na tabela do estudo, ajustado pela planilha de cálculos do autor. Ciclo: nos religadores da SE conta religamentos (1I+2T = aberturas 50, 50, 51, 51); nos de linha, aberturas (3I = três aberturas).' })));
    if (app.editRelay && model.relays[app.editRelay]) root.append(editForm(app, app.editRelay));
  }

  function winParametros(app, root) {
    const o = app.options;
    const num = (id, label, val, step, onv) => {
      const inp = el('input', { type: 'number', id, step, value: val, style: { width: '100%' } });
      inp.addEventListener('change', () => { const v = Number(inp.value); if (isFinite(v)) onv(v); });
      return el('label', { class: 'field', for: id }, el('span', { text: label }), inp);
    };
    const chkV = el('input', { type: 'checkbox', id: 'optVolt', checked: o.checkVoltage ? true : null });
    chkV.addEventListener('change', () => { o.checkVoltage = chkV.checked; app.saveOptions(); });
    root.append(el('div', { class: 'stack' },
      el('div', { class: 'grid2' },
        num('optBrk', 'Abertura do disjuntor (ms)', o.breakerTime * 1000, 1, (v) => { o.breakerTime = v / 1000; app.saveOptions(); }),
        num('optProc', 'Processamento do relé, 50 e 50BF (ms)', (o.relayDelay || 0) * 1000, 1, (v) => { o.relayDelay = Math.max(0, v) / 1000; app.saveOptions(); }),
        num('optMmax', 'Múltiplo máximo da curva', o.Mmax, 1, (v) => { o.Mmax = v; app.saveOptions(); app.renderPanel(); }),
        num('optSraD', 'Decisão do SRA (s)', o.sraDelay, 0.5, (v) => { o.sraDelay = v; app.saveOptions(); }),
        num('optSraS', 'Intervalo entre manobras (s)', o.sraStep, 0.5, (v) => { o.sraStep = v; app.saveOptions(); }),
        num('optPf', 'Fator de potência da carga', o.pf, 0.01, (v) => { o.pf = v; app.saveOptions(); }),
        num('optVmin', 'Tensão mínima (pu)', o.vmin, 0.01, (v) => { o.vmin = v; app.saveOptions(); })),
      el('label', { class: 'switch', for: 'optVolt' }, chkV, 'Exigir tensão mínima na recomposição'),
      el('p', { class: 'small muted', text: 'Os valores valem para a próxima simulação.' }),
      el('button', { type: 'button', class: 'btn', style: { alignSelf: 'flex-start' }, onclick: () => app.resetSettings() }, 'Restaurar ajustes e parâmetros originais')));
  }

  // Famílias de curvas de tempo inverso
  function winCurvas(app, root) {
    const box = el('div', { class: 'stack' });
    root.append(box);
    const dial = app.famDial || 1;
    const inp = el('input', { type: 'number', id: 'famDial', step: 0.05, min: 0.05, value: dial, style: { width: '100%' } });
    inp.addEventListener('change', () => { const v = Number(inp.value); if (v > 0) { app.famDial = v; app.renderPanel(); } });
    const list = Object.entries(PR.CURVES).filter(([k]) => k !== 'VI').map(([k, c]) => ({ label: c.name, group: { phase: { pickup: 1, dial, curve: k } } }));
    const chart = el('div', { class: 'chart' });
    const colors = SH.ui.charts.CURVE_COLORS;
    box.append(el('label', { class: 'field', for: 'famDial' }, el('span', { text: 'Dial (TD)' }), inp), chart,
      el('div', { class: 'row small' }, list.map((d, i) => el('span', { class: 'chip', style: { color: colors[i % colors.length], borderColor: colors[i % colors.length] }, text: d.label }))),
      el('p', { class: 'small muted', text: 't = TD · (β / (M^α − 1) + L), com M limitado a 30 como no restante do simulador. IEEE moderadamente inversa com os coeficientes da IEEE C37.112 (o TCC imprime α = 2 e L = 0,18).' }));
    SH.ui.charts.coordinogram(chart, list, { kind: 'phase', Mmax: app.options.Mmax, xmin: 1, xmax: 100, xLabel: 'Múltiplo do pickup (M = I / Ipickup)' });
  }

  // Verificação dos critérios de coordenação e sensibilidade do TCC
  function winCriterios(app, root) {
    const o = app.options;
    const res = SH.coordination.check(app.model, { sl: o.sl, slBlocks51: o.sl && o.slBlocks51, backupAdder: o.backupAdder, busInst50: o.busInst50, breakerTime: o.breakerTime, Mmax: o.Mmax });
    const bad = res.pairs.filter((p) => p.status !== 'ok');
    const nDes = bad.filter((p) => p.status === 'descoordenado').length;
    const sensBad = res.sensitivity.filter((x) => !x.okPhase || !x.okGround);
    const showAll = !!app.critAll;
    const list = showAll ? res.pairs : bad;
    const lbl = (d) => app.swLabel(d);
    const elName = (e) => ({ P50: '50P', P51: '51P', N50: '50N', N51: '51N', B51: '51 ret.' }[e] || e);
    root.append(el('div', { class: 'stack' },
      el('p', { class: 'small' }, `Alimentadores na configuração de alcance máximo, esquema ${app.schemeLabel()}. `,
        el('strong', { text: `${nDes} par(es) descoordenado(s)` }), `, ${bad.length - nDes} abaixo do critério de margem e ${sensBad.length} relé(s) abaixo do múltiplo mínimo.`),
      el('p', { class: 'small muted', text: 'Margem = tempo do montante − tempo do jusante, com a falta na barra do relé a jusante e no fim da zona dele. Descoordenado: margem menor que a abertura do disjuntor. Critério do TCC: 0,4 s entre a proteção geral de barra e os alimentadores e 0,3 s ao longo dos alimentadores. Com seletividade lógica, o 50 do montante é considerado bloqueado pelo GOOSE.' }),
      el('div', { class: 'table-wrap' }, el('table', {},
        el('thead', {}, el('tr', {}, ['Par e falta', 'Jus.', 'Mont.', 'Margem'].map((h, i) => el('th', { class: i === 0 ? 'l' : '', text: h })))),
        el('tbody', {}, list.map((p) => el('tr', {},
          el('td', { class: 'l', style: { whiteSpace: 'normal' } }, `${lbl(p.up)} → ${lbl(p.down)}`, el('br'),
            el('span', { class: 'small muted', text: `${p.where}, ${p.fault} ${fmt.num(p.I, 0)} A` })),
          el('td', { style: { whiteSpace: 'normal' }, text: `${fmt.num(p.tDown * 1000, 0)} ${elName(p.elDown)}` }),
          el('td', { style: { whiteSpace: 'normal' }, text: isFinite(p.tUp) ? `${fmt.num(p.tUp * 1000, 0)} ${elName(p.elUp)}` : 'não atua' }),
          el('td', { style: { whiteSpace: 'normal', color: p.status === 'descoordenado' ? 'var(--crit)' : p.status === 'ok' ? 'var(--ok)' : 'var(--warn)' } },
            isFinite(p.margin) ? fmt.num(p.margin * 1000, 0) : '-', el('br'), el('span', { class: 'small', text: { descoordenado: 'descoord.', 'abaixo do critério': 'abaixo', ok: 'ok' }[p.status] }))))))),
      el('p', { class: 'small muted', text: 'Tempos e margens em ms.' }),
      el('button', { type: 'button', class: 'btn', onclick: () => { app.critAll = !showAll; app.renderPanel(); } }, showAll ? 'Mostrar só os pares fora do critério' : 'Mostrar todos os pares'),
      el('div', { class: 'table-wrap' }, el('table', {},
        el('thead', {}, el('tr', {}, ['Relé e barra remota', 'M fase', 'M neutro', '51P na barra'].map((h, i) => el('th', { class: i < 1 ? 'l' : '', text: h })))),
        el('tbody', {}, res.sensitivity.map((x) => el('tr', {},
          el('td', { class: 'l', style: { whiteSpace: 'normal' } }, lbl(x.dev), el('br'), el('span', { class: 'small muted', text: x.remote })),
          el('td', { style: { color: x.okPhase ? null : 'var(--crit)' }, text: x.mPhase != null ? fmt.num(x.mPhase, 2) : '-' }),
          el('td', { style: { color: x.okGround ? null : 'var(--crit)' }, text: x.mGround != null ? fmt.num(x.mGround, 1) : '-' }),
          el('td', { style: { whiteSpace: 'normal' }, text: x.t51P != null ? `${fmt.num(x.t51P * 1000, 0)} (alvo ${fmt.num(x.t51Target * 1000, 0)})` : '-' })))))),
      el('p', { class: 'small muted', text: 'Múltiplo mínimo: 2,4 na fase (curto bifásico) e 4,0 no neutro (curto fase-terra) na primeira barra remota. 51P na barra: tempo da curva com falta trifásica na barra do próprio relé, em ms; o alvo é 200 ms nos religadores da SE e 100 ms ao longo do alimentador. Os religadores de linha com dial 0,05 já estão no mínimo do relé.' })));
  }

  function editForm(app, relayId) {
    const cfg = app.model.relays[relayId];
    const snap = app.currentSnap();
    const r = snap.relay[relayId];
    const gi = Math.max(0, cfg.groups.findIndex((x) => x.id === (r && r.group)));
    const g = cfg.groups[gi];
    const fields = [];
    const mk = (part, key, label, step) => {
      const id = `ed_${part}_${key}`;
      const s = g[part] || {};
      let input;
      if (key === 'curve') {
        input = el('select', { id }, Object.keys(PR.CURVES).filter((k) => k !== 'VI').map((k) => el('option', { value: k, selected: (s.curve === 'VI' ? 'MI' : s.curve) === k ? true : null, text: k.replace('_', ' ') })));
      } else {
        const v = key === 'instDelay' ? (s[key] || 0) * 1000 : s[key];
        input = el('input', { type: 'number', id, step, value: v == null ? '' : v, style: { width: '100%' } });
      }
      fields.push({ part, key, input });
      return el('label', { class: 'field', for: id }, el('span', { text: label }), input);
    };
    const cycV = PR.cycleOf(cfg, g);
    const deadV = PR.deadOf(cfg, g);
    const cyc = el('input', { type: 'text', id: 'ed_cycle', value: typeof cycV === 'string' ? cycV : PR.cycleLabel(cycV), style: { width: '100%' } });
    const dead = el('input', { type: 'number', id: 'ed_dead', step: 0.5, value: Array.isArray(deadV) ? deadV[0] : deadV, style: { width: '100%' } });
    const box = el('div', { class: 'stack card', style: { padding: '10px' } },
      el('h3', { text: `Editar ${app.model.switches[relayId] ? (app.model.switches[relayId].label || relayId) : relayId} · ${g.name}` }),
      el('div', { class: 'grid2' },
        mk('phase', 'pickup', '51P pickup (A)', 1), mk('phase', 'dial', '51P dial', 0.01),
        mk('phase', 'curve', '51P curva'), mk('phase', 'inst', '50P pickup (A)', 1),
        mk('phase', 'instDelay', '50P atraso (ms)', 1), el('span'),
        mk('ground', 'pickup', '51N pickup (A)', 1), mk('ground', 'dial', '51N dial', 0.01),
        mk('ground', 'curve', '51N curva'), mk('ground', 'inst', '50N pickup (A)', 1),
        mk('ground', 'instDelay', '50N atraso (ms)', 1), el('span'),
        el('label', { class: 'field', for: 'ed_cycle' }, el('span', { text: 'Ciclo (ex.: 1I+2T)' }), cyc),
        el('label', { class: 'field', for: 'ed_dead' }, el('span', { text: 'Tempo morto (s)' }), dead)),
      el('div', { class: 'row' },
        el('button', {
          type: 'button', class: 'btn primary', onclick: () => {
            const ng = JSON.parse(JSON.stringify(g));
            fields.forEach(({ part, key, input }) => {
              ng[part] = ng[part] || {};
              if (key === 'curve') ng[part].curve = input.value;
              else if (input.value !== '') ng[part][key] = key === 'instDelay' ? Number(input.value) / 1000 : Number(input.value);
            });
            app.updateRelay(relayId, gi, ng, cyc.value.trim(), Number(dead.value));
          },
        }, 'Aplicar ajustes'),
        el('button', { type: 'button', class: 'btn', onclick: () => { app.editRelay = null; app.renderPanel(); } }, 'Fechar')));
    return box;
  }

  // ------------------------------------------------------------------ IEC 61850
  // controles das funções IEC 61850 (página Configurações)
  function iecControls(app, root) {
    const o = app.options;
    const sw = (id, label, key, desc) => {
      const inp = el('input', { type: 'checkbox', id, checked: o[key] ? true : null });
      inp.addEventListener('change', () => { o[key] = inp.checked; app.optionsChanged(); });
      return el('div', { class: 'stack', style: { gap: '2px' } }, el('label', { class: 'switch', for: id }, inp, label), desc ? el('p', { class: 'small muted', text: desc }) : null);
    };
    const loss = el('select', { id: 'gooseLoss' },
      [['', 'nenhuma'], ['all', 'todas as mensagens'], ['SL', 'só bloqueio (SL)'], ['BF', 'só trip por 50BF']].map(([v, t]) => el('option', { value: v, selected: (o.commFail || '') === v ? true : null, text: t })));
    loss.addEventListener('change', () => { o.commFail = loss.value || false; app.optionsChanged(); });
    const numIn = (id, label, val, step, onv) => {
      const inp = el('input', { type: 'number', id, step, value: val, style: { width: '100%' } });
      inp.addEventListener('change', () => { const v = Number(inp.value); if (isFinite(v)) { onv(v); app.optionsChanged(); } });
      return el('label', { class: 'field', for: id }, el('span', { text: label }), inp);
    };
    root.append(el('div', { class: 'stack' },
      sw('iecSL', 'Seletividade lógica', 'sl', 'O relé sensibilizado envia GOOSE de pick-up e bloqueia o instantâneo do relé a montante.'),
      sw('iecBF', 'Falha de disjuntor (50BF) com trip remoto', 'bf', 'Se a corrente persiste por BFD após o trip, o relé envia GOOSE de trip ao relé a montante.'),
      sw('iecBus', 'Instantâneo da proteção de barramento habilitado', 'busInst50', 'No esquema convencional o 50/50N da proteção geral de barra (01Z2) fica bloqueado.'),
      sw('iec51', 'Estender o bloqueio ao 51 com 51 de retaguarda', 'slBlocks51', 'Solução proposta no TCC: o 51 também é bloqueado e uma 51 de retaguarda com somador cobre a falha do 50BF.'),
      sw('iecQual', 'Supervisão da qualidade da mensagem', 'slQuality', 'Com perda das mensagens de bloqueio, o relé inibe o próprio 50 e atua pela curva 51.'),
      el('div', { class: 'grid2' },
        numIn('iecBfd', 'BFD (ms)', o.bfd * 1000, 10, (v) => { o.bfd = v / 1000; }),
        numIn('iecLat', 'Latência GOOSE (ms)', o.gooseLatency * 1000, 1, (v) => { o.gooseLatency = v / 1000; }),
        numIn('iecAdd', 'Somador da retaguarda (ms)', o.backupAdder * 1000, 10, (v) => { o.backupAdder = v / 1000; }),
        el('label', { class: 'field', for: 'gooseLoss' }, el('span', { text: 'Perda de mensagens' }), loss))));
    root.append(el('p', { class: 'small muted', text: 'As mensagens trocadas aparecem em Informações técnicas, botão GOOSE; os datasets estão em Tutoriais.' }));
  }

  function winDatasets(app, root) {
    const ds = [
      ['SL_<relé>', 'PRO.P1TPIOC1 / P1TPTOC13', 'Str.general', '50P1P / 51P1P', 'pick-up de fase'],
      ['SL_<relé>', 'PRO.N1TPIOC5 / N1TPTOC15', 'Str.general', '50N1P / 51N1P', 'pick-up de neutro'],
      ['Trip_50BF_<relé>', 'PRO.BFR1RBRF1', 'OpEx.general', 'BFT', 'trip por falha de disjuntor'],
      ['Trip_<relé>', 'PRO.TRIPPTRC1', 'Tr.general', 'TRIP', 'trip do próprio IED'],
      ['Close_<relé>', 'ANN.LTGGIO5', 'Ind05.stVal', 'CLOSE', 'comando de fechamento'],
    ];
    root.append(el('div', { class: 'table-wrap' }, el('table', {},
      el('thead', {}, el('tr', {}, ['Dataset (CFG.LLN0)', 'Nó lógico', 'Atributo', 'Relay Word Bit', 'Uso'].map((h) => el('th', { class: 'l', text: h })))),
      el('tbody', {}, ds.map((r) => el('tr', {}, r.map((c) => el('td', { class: 'l', text: c }))))))),
    el('p', { class: 'small muted', text: 'Nós lógicos: PIOC (sobrecorrente instantânea), PTOC (temporizada), RBRF (falha de disjuntor), PTRC (condicionamento do trip), GGIO (E/S genérica). Max. Time das mensagens no ensaio: 1000 ms.' }));
  }

  function winGoose(app, root) {
    const res = app.result;
    if (!res || res.idle || !res.goose.length) return root.append(el('p', { class: 'muted', text: 'A última simulação não trocou mensagens GOOSE.' }));
    root.append(el('p', { class: 'small muted', text: 'Clique em uma linha para levar a animação ao instante do envio.' }),
      el('div', { class: 'table-wrap' }, el('table', {},
        el('thead', {}, el('tr', {}, ['t', 'De → para', 'Dataset', 'Valor', 'Status'].map((h, i) => el('th', { class: i ? 'l' : '', text: h })))),
        el('tbody', {}, res.goose.map((g) => el('tr', { class: 'clickable', onclick: () => app.seek(g.tSend) },
          el('td', { text: fmt.evt(g.tSend) }),
          el('td', { class: 'l', text: `${app.swLabel(g.from)} → ${app.swLabel(g.to)}` }),
          el('td', { class: 'l', text: g.dataset }),
          el('td', { class: 'l', text: g.value ? '1' : '0' }),
          el('td', { class: 'l', text: g.lost ? 'perdida' : `entregue em ${fmt.ms((g.tRecv - g.tSend) * 1000)}` })))))));
  }

  // ------------------------------------------------------------------ Ensaios
  // ------------------------------------------------------------------ Ensaios (janela do manual)
  const groupName = (g) => g.replace(/^[\d.]+\s*/, '');
  function winEnsaios(app, root) {
    root.append(el('p', { class: 'small muted', text: 'Ensaios feitos no laboratório com quatro relés SEL-751 e a mala de testes Conprove CE-6006, usando os ajustes do alimentador 21I5. Nomes usados no TCC: AQZ_MT = 01Z2, AQZ = 21I5, RL1 = RS4, RL2 = RL3. Cada ensaio usa a própria configuração, sem alterar o que foi escolhido em Configurações. Ao executar, o site volta ao diagrama e abre o resultado.' }),
      el('button', { type: 'button', class: 'btn', style: { alignSelf: 'flex-start' }, 'aria-haspopup': 'dialog', onclick: () => app.openWin('oc') }, 'Ensaios de sobrecorrente: curvas e pontos medidos ↗'));
    let group = null;
    SH.labs.tests.forEach((t) => {
      if (t.group !== group) { group = t.group; root.append(el('span', { class: 'eyebrow', text: groupName(group) })); }
      const ran = app.lastTest && app.lastTest.id === t.id;
      root.append(el('div', { class: `test-card ${ran ? 'ran' : ''}`, id: `test-${t.id}` },
        el('header', {}, el('div', {}, el('h3', { text: t.title })),
          el('div', { class: 'row', style: { flex: 'none' } },
            ran ? el('button', { type: 'button', class: 'btn', 'aria-haspopup': 'dialog', onclick: () => app.openWin('ensaio') }, 'Resultado ↗') : null,
            el('button', { type: 'button', class: 'btn primary', onclick: () => app.runTest(t) }, ran ? 'Repetir' : 'Executar'))),
        el('p', { class: 'small', text: t.description })));
    });
  }

  function winOc(app, root) {
    root.append(el('p', { class: 'small muted', text: 'Tempos em ms. Falta trifásica injetada com o programa Manual da mala. O simulado usa as equações do motor (curva IEC e tempo definido com o processamento de 13 ms) e os ajustes secundários do relé ensaiado. Curva simulada em azul, pickups do 51 e do 50 em verde tracejado; pontos medidos em verde (aprovado) ou vermelho (reprovado).' }));
    SH.labs.overcurrent.forEach((r) => {
      const st = r.set;
      const sec = el('div', { class: 'stack' },
        el('h3', { text: `${r.id} (${app.swLabel(r.dev)})` }),
        el('p', { class: 'small muted', text: `${st.curve === 'NI' ? 'IEC NI' : 'IEC MI'}, dial ${fmt.num(st.dial, 2)}, pickup ${fmt.num(st.pickup, 2)} A; 50 em ${fmt.num(st.inst, 2)} A com ${fmt.ms(st.instDelay * 1000, 0)}` }));
      const itBox = el('div', { class: 'chart' });
      SH.ui.charts.itChart(itBox, { time: (I) => SH.labs.overcurrentTime(st, I), pickup: st.pickup, inst: st.inst, points: r.points });
      sec.append(el('div', { class: 'grid2 charts2' }, itBox, el('div', { class: 'table-wrap' }, el('table', {},
        el('thead', {}, el('tr', {}, ['I (A)', 'El.', 'Medido', 'Simul.', 'Dif.', 'Mala'].map((h) => el('th', { text: h })))),
        el('tbody', {}, r.points.map(([I, t, status]) => {
          const sim = SH.labs.overcurrentTime(st, I);
          return el('tr', {}, el('td', { text: fmt.num(I, 1) }), el('td', { text: sim.el }), el('td', { text: fmt.num(t * 1000, 1) }),
            el('td', { text: fmt.num(sim.t * 1000, 1) }), el('td', { text: `${sim.t - t >= 0 ? '+' : ''}${fmt.num((sim.t - t) * 1000, 1)}` }), el('td', { text: status }));
        }))))));
      root.append(sec);
    });
    root.append(el('p', { class: 'small muted', text: SH.labs.OVERCURRENT_NOTE }));
  }

  function winEnsaio(app, root) {
    const t = app.lastTest && SH.labs.tests.find((x) => x.id === app.lastTest.id);
    if (!t) return root.append(el('p', { class: 'muted', text: 'Execute um ensaio em Tutoriais, Ensaios de laboratório.' }));
    const ran = app.lastTest;
    root.append(el('p', { class: 'small', text: t.description }),
      t.note ? el('p', { class: 'small muted', text: t.note }) : null,
      el('div', { class: 'table-wrap' }, el('table', {},
        el('thead', {}, el('tr', {}, el('th', { class: 'l', text: 'Medida' }), el('th', { class: 'l', text: 'TCC' }), el('th', { text: 'Medido' }), el('th', { text: 'Simulado' }))),
        el('tbody', {}, t.measures.map((m, i) => {
          const v = ran.values[i];
          const fv = (x) => (m.unit === 'ms' ? fmt.ms(x, 1) : m.unit === 's' ? fmt.sec(x, 2) : fmt.num(x, 0));
          const txt = typeof v === 'number' ? fv(v) : (v == null ? '-' : String(v));
          const meas = typeof m.lab === 'number' ? fv(m.lab) : (m.labText || '-');
          return el('tr', {}, el('td', { class: 'l', style: { whiteSpace: 'normal' }, text: m.label }), el('td', { class: 'l', text: m.tcc }), el('td', { style: typeof m.lab === 'number' ? null : { whiteSpace: 'normal' }, text: meas }), el('td', { text: txt }));
        })))));
    if (app.result && app.result.test && app.result.test.id === t.id) root.append(timingBlock(app, app.result, true));
    root.append(el('p', { class: 'small muted', text: `"Medido" vem dos relatórios da mala CE-6006 (instantes dos GOOSEs). Os ensaios usam os ajustes do relé ensaiado quando diferem dos do estudo e um tempo de processamento de ${fmt.num(SH.labs.LAB_DELAY * 1000, 0)} ms nos elementos 50 e no 50BF, calibrado nesses relatórios. ${SH.labs.CLEAR_NOTE}` }));
  }

  // ------------------------------------------------------------------ Fontes
  function winFontes(app, root) {
    const scn = app.model.scn;
    const ul = (items) => el('ul', { class: 'small', style: { margin: 0, paddingLeft: '18px' } }, items.map((t) => el('li', { text: t })));
    root.append(el('div', { class: 'stack' },
      el('h3', { text: scn.longName }),
      el('p', { class: 'small', text: `Dados: ${scn.reference}.` })));
    root.append(el('div', { class: 'stack' }, el('span', { class: 'eyebrow', text: 'Premissas do simulador' }), ul(scn.notes.filter((n) => n.kind === 'premissa').map((n) => n.text))));
    root.append(el('div', { class: 'stack' }, el('span', { class: 'eyebrow', text: 'Divergências encontradas nas fontes' }), ul(scn.notes.filter((n) => n.kind === 'divergencia').map((n) => n.text))));
    root.append(el('div', { class: 'stack' }, el('span', { class: 'eyebrow', text: 'Modelagem' }), ul([
      'Curto-circuito por componentes simétricas com impedâncias série acumuladas (rede radial), base 100 MVA / 13,8 kV, tensão pré-falta 1,0 pu.',
      'Curvas IEC (NI, MI, EI) com múltiplo limitado a 30; elementos 50 de tempo definido; 51 integrado no tempo (disco de indução) com rearme instantâneo.',
      'Religamento por tentativa: "I" habilita o 50/50N na operação; nos religadores da SE o ciclo conta religamentos, nos de linha conta aberturas.',
      'GOOSE com latência fixa (3 ms, classe TT6 da IEC 61850-5); disjuntores com tempo de interrupção fixo (50 ms).',
      'SRA: localização pelo relé mais a jusante que partiu, isolamento da zona e restauração pela alternativa que recompõe mais carga sem violar ampacidade nem o pickup de fase.',
    ])));
    root.append(el('div', { class: 'stack' }, el('span', { class: 'eyebrow', text: 'Referências' }), ul([
      'RODRIGUES, M. S. de L. Teste e validação das funções de proteção baseadas na norma IEC 61850 propostas para implantação no projeto piloto da rede de distribuição inteligente de Aquiraz. TCC (Eng. Elétrica), UFC, 2015.',
      'NOBRE, F. W. de M. Estudo para a definição dos grupos de ajuste da proteção da rede de distribuição Aquiraz. TCC (Eng. Elétrica), UFC, 2013 (critério de recomposição pela maior carga restabelecida e grupos de ajuste por contingência, adotados no TCC).',
      'VIEIRA, R. B. Estudo das proteções para implantação no projeto piloto de redes inteligentes da Companhia Energética do Ceará em Aquiraz. TCC (Eng. Elétrica), UFC, 2015 (citado no TCC; confirmação qualitativa da recomposição).',
      'IEC 61850-5 e IEC 61850-8-1 (GOOSE); IEC 60255-151 (curvas de tempo inverso).',
    ])), el('p', { class: 'small muted', text: 'Metodologia e validação detalhadas: pasta docs/ do repositório.' }));
  }

  // ------------------------------------------------------------------ Guia
  // ------------------------------------------------------------------ Tutoriais: roteiros e leitura
  function winRoteiros(app, root) {
    const G = SH.guide;
    if (!G) return;
    root.append(el('p', { class: 'small', text: G.intro }));
    G.routes.forEach((r) => {
      root.append(el('div', { class: 'test-card' },
        el('h3', { text: r.title }),
        el('ol', { class: 'small', style: { margin: '4px 0', paddingLeft: '18px' } }, r.steps.map((t) => el('li', { text: t }))),
        el('p', { class: 'small' }, el('strong', { text: 'Resultado: ' }), r.result)));
    });
    root.append(el('p', { class: 'small muted', text: 'Versão completa: docs/GUIA_DE_USO.md no repositório.' }));
  }

  function winLeitura(app, root) {
    const G = SH.guide;
    if (!G) return;
    root.append(el('div', { class: 'stack' },
      el('span', { class: 'eyebrow', text: 'Partes da tela' }),
      el('ul', { class: 'small', style: { margin: 0, paddingLeft: '18px' } }, G.screen.map(([k, v]) => el('li', {}, el('strong', { text: `${k}: ` }), v)))));
    root.append(el('div', { class: 'stack' },
      el('span', { class: 'eyebrow', text: 'Como ler os resultados' }),
      el('ul', { class: 'small', style: { margin: 0, paddingLeft: '18px' } }, G.reading.map((t) => el('li', { text: t })))));
  }

  // ================================================================== Informações técnicas
  // Painel lateral que aparece depois de iniciar uma falta (ou manobra).
  const INFO_TABS = [
    { id: 'passos', label: 'Passo a passo' },
    { id: 'falta', label: 'Informações da falta' },
    { id: 'trecho', label: 'Trecho da rede' },
  ];
  const EL_NAME = { P50: '50 (fase, instantâneo)', N50: '50N (neutro, instantâneo)', P51: '51 (fase, temporizado)', N51: '51N (neutro, temporizado)', B51: '51 de retaguarda', REMTRIP: 'trip remoto por 50BF' };
  const EL_SHORT = { P50: '50', N50: '50N', P51: '51', N51: '51N', B51: '51 ret.', REMTRIP: '50BF' };
  const ms0 = (app, t) => (t - ((app.result.metrics && app.result.metrics.faultAt) || 0)) * 1000;
  const tSince = (app, t) => (t - ((app.result.metrics && app.result.metrics.faultAt) || 0) < 1 ? fmt.ms(ms0(app, t), 0) : fmt.sec(t - ((app.result.metrics && app.result.metrics.faultAt) || 0), 2));
  const cycleText = (cfg) => { const g = cfg.groups[0]; const c = PR.cycleOf(cfg, g); return typeof c === 'string' ? c : PR.cycleLabel(c); };

  function metric(label, value, cls) {
    return el('div', { class: 'metric' }, el('span', { class: 'm-lab', text: label }), el('span', { class: `m-val ${cls || ''}`, text: value }));
  }
  function stepCard(app, n, title, t, status, statusCls, body) {
    const pending = t != null && t > app.pt + 1e-9;
    return el('div', { class: `step ${pending ? 'pending' : ''}` },
      el('div', { class: 'step-head' },
        el('b', { text: `${n}. ${title}` }),
        el('span', { class: `step-st ${pending ? '' : statusCls || ''}`, text: pending ? 'aguardando' : status })),
      body);
  }
  const chipRow = (items) => el('div', { class: 'seq' }, items.map(([txt, cls, t]) => el('span', { class: `seq-chip ${cls || ''}`, title: t || '' }, txt)));

  // Sequência de um religador: aberturas, tempos mortos, religamentos e desfecho
  function relaySequence(app, dev) {
    const log = app.result.log.filter((e) => e.dev === dev && !e.minor);
    const out = [];
    let nOpen = 0;
    let end = null;
    log.forEach((e) => {
      const fut = e.t > app.pt + 1e-9 ? 'fut' : '';
      if (e.cat === 'trip') {
        const stuck = log.some((x) => x.cat === 'alerta' && Math.abs(x.t - e.t) < 1e-6 && /não abriu/.test(x.text));
        if (stuck) out.push([`trip sem abertura · ${tSince(app, e.t)} (${EL_SHORT[e.el] || e.el})`, `lock ${fut}`]);
        else { nOpen++; out.push([`${nOpen}ª abertura · ${tSince(app, e.t)} (${EL_SHORT[e.el] || e.el})`, `open ${fut}`]); }
      }
      else if (e.cat === '79' && /tempo morto de ([\d.]+) s/.test(e.text)) out.push([`tempo morto ${fmt.num(Number(RegExp.$1), 1)} s`, `dead ${fut}`]);
      else if (e.cat === 'disjuntor' && /fechou \(religamento (\d+)\)/.test(e.text)) out.push([`${RegExp.$1}º religamento`, `close ${fut}`]);
      else if (e.cat === 'bloqueio') { end = end || ['lockout', e.t]; out.push(['bloqueio', `lock ${fut}`, e.text]); }
      else if (e.cat === '79' && /bem-sucedido/.test(e.text)) { end = end || ['ok', e.t]; out.push(['religamento bem-sucedido', `ok ${fut}`]); }
    });
    return { items: out, end, nOpen };
  }

  function infoPassos(app, root) {
    const res = app.result;
    const log = res.log.filter((e) => !e.minor);
    const snap = app.currentSnap();
    const trips = log.filter((e) => e.cat === 'trip');
    const lf = lastFault(app);
    const fi = res.faultInfo;
    const first = trips[0];
    const firstCfg = first && app.model.switches[first.dev] && app.model.relays[app.model.switches[first.dev].relay];
    root.append(el('div', { class: 'metrics' },
      lf && fi ? metric(`Falta ${lf.spec.type}`, fmt.amp(lf.spec.type === 'FT' || lf.spec.type === 'FTm' ? fi.residual : fi.phase)) : metric('Evento', res.test ? 'ensaio' : (log[0] ? log[0].text.split(':')[0].slice(0, 22) : '-')),
      metric('Primeiro relé', first ? `${app.swLabel(first.dev)}${firstCfg ? ` (${cycleText(firstCfg)})` : ''}` : 'nenhum'),
      metric('Sem suprimento', fmt.amp(snap.unserved), snap.unserved > 0 ? 'err-bad' : 'err-ok')));
    if (res.test) root.append(el('div', { class: 'callout', text: `Ensaio de laboratório: ${res.test.title}. A comparação com o medido está na janela do ensaio.` }));

    let n = 0;
    // 1. o que aconteceu
    const ev0 = log[0];
    if (ev0) root.append(stepCard(app, ++n, lf ? 'Falta aplicada' : 'Evento', ev0.t, 'ocorreu', 'st-info', el('p', { class: 'small', text: ev0.text })));

    // 2. detecção e trip
    const blocks = log.filter((e) => e.cat === 'goose' && / bloqueia /.test(e.text));
    const alerts = log.filter((e) => e.cat === 'alerta');
    const bf = log.filter((e) => e.cat === '50bf');
    if (first) {
      const firstWave = trips.filter((e) => e.t <= first.t + 0.4 && e.el !== 'REMTRIP');
      const remote = trips.filter((e) => e.el === 'REMTRIP');
      root.append(stepCard(app, ++n, 'Detecção e abertura (50/51)', first.t, `atuou em ${tSince(app, first.t)}`, 'st-ok',
        el('div', { class: 'stack', style: { gap: '4px' } },
          el('p', { class: 'small', text: `${app.swLabel(first.dev)} atuou pelo elemento ${EL_NAME[first.el] || first.el} em ${tSince(app, first.t)} após o início da falta.` }),
          firstWave.length > 1 ? el('p', { class: 'small', text: `Também atuaram junto: ${firstWave.slice(1).map((e) => `${app.swLabel(e.dev)} (${EL_SHORT[e.el] || e.el}, ${tSince(app, e.t)})`).join('; ')}. Quando dois relés em série abrem juntos, falta seletividade.` }) : null,
          blocks.length ? el('p', { class: 'small', text: `Seletividade lógica: ${[...new Set(blocks.map((e) => e.text.replace(/^.*: /, '').replace(' (seletividade lógica).', '')))].join('; ')}.` }) : null,
          alerts.length ? el('p', { class: 'small', text: alerts.map((e) => e.text).join(' ') }) : null,
          bf.length ? el('p', { class: 'small', text: bf.map((e) => e.text).join(' ') }) : null,
          remote.length ? el('p', { class: 'small', text: `Trip remoto por 50BF (retaguarda prevista no esquema): ${remote.map((e) => `${app.swLabel(e.dev)} em ${tSince(app, e.t)}`).join('; ')}.` }) : null)));
    } else if (lf) {
      root.append(stepCard(app, ++n, 'Detecção e abertura (50/51)', null, 'sem atuação', 'st-warn', el('p', { class: 'small', text: 'Nenhum relé atuou: a corrente de falta ficou abaixo dos pickups ou o trecho estava sem tensão.' })));
    }

    // 3. religamento
    const devs = [...new Set(trips.map((e) => e.dev))].slice(0, 3);
    if (devs.length) {
      const seqs = devs.map((d) => [d, relaySequence(app, d)]);
      const main = seqs[0][1];
      const st = main.end ? (main.end[0] === 'lockout' ? ['bloqueio', 'st-crit'] : ['bem-sucedido', 'st-ok']) : (main.nOpen <= 1 ? ['sem religamento', 'st-warn'] : ['em ciclo', 'st-info']);
      root.append(stepCard(app, ++n, 'Ciclo de religamento (79)', first ? first.t : null, st[0], st[1],
        el('div', { class: 'stack', style: { gap: '6px' } }, seqs.map(([d, s]) => el('div', { class: 'stack', style: { gap: '3px' } },
          el('span', { class: 'small muted', text: app.swLabel(d) }), chipRow(s.items))))));
    }

    // 4. isolamento e 5. recomposição (SRA)
    const sra = log.filter((e) => e.cat === 'sra');
    const opens = sra.filter((e) => e.dev && /^Abrir/.test(e.text));
    const closes = sra.filter((e) => e.dev && /^(Fechar|Religar)/.test(e.text));
    const loc = sra.find((e) => /localizada|Perda da SE/.test(e.text));
    const notes = sra.filter((e) => !e.dev && !/^SRA (iniciado|concluído)/.test(e.text) && e !== loc);
    if (!sra.length) {
      if (lf || log.some((e) => e.cat === 'falta')) root.append(stepCard(app, ++n, 'Isolamento e recomposição (self-healing)', null, app.options.sra && !res.test ? 'não necessário' : 'desligado', 'st-warn',
        el('p', { class: 'small', text: app.options.sra && !res.test ? 'A proteção resolveu sem deixar trecho são desenergizado, ou a falta era temporária.' : 'O self-healing está desligado nesta simulação (Configurações).' })));
    } else {
      root.append(stepCard(app, ++n, 'Isolamento da falta', sra[0].t, opens.length ? 'isolado' : 'sem manobra', opens.length ? 'st-ok' : 'st-warn',
        el('div', { class: 'stack', style: { gap: '4px' } },
          loc ? el('p', { class: 'small', text: loc.text }) : null,
          opens.length ? el('p', { class: 'small' }, 'Chaves abertas: ', el('b', { text: opens.map((e) => app.swLabel(e.dev)).join(', ') })) : null,
          notes.length ? el('p', { class: 'small muted', text: notes.map((e) => e.text).join(' ') }) : null)));
      const end = res.snaps[res.snaps.length - 1];
      root.append(stepCard(app, ++n, 'Recomposição (self-healing)', closes.length ? closes[0].t : sra[sra.length - 1].t, closes.length ? 'restaurado' : 'sem manobra', closes.length ? 'st-ok' : 'st-warn',
        el('div', { class: 'stack', style: { gap: '4px' } },
          closes.length ? el('ul', { class: 'small', style: { margin: 0, paddingLeft: '18px' } }, closes.map((e) => el('li', { text: e.text.replace(/ \(folga mínima [^)]*\)/, '') }))) : el('p', { class: 'small', text: 'Nenhuma manobra de socorro: não havia trecho são desligado a recompor, ou nenhuma transferência cabia sem violar ampacidade ou pickup.' }),
          el('p', { class: 'small muted', text: `Ao final: ${fmt.amp(end.served)} supridos e ${fmt.amp(end.unserved)} sem suprimento (a zona isolada e o que não coube nos alimentadores vizinhos).` }))));
    }

    // registro completo
    const ta = el('textarea', { hidden: true, rows: 4, style: { width: '100%' }, 'aria-label': 'CSV dos eventos' });
    const copyBtn = el('button', { type: 'button', class: 'btn' }, 'Copiar CSV');
    copyBtn.addEventListener('click', async () => {
      const csv = ['t_s;categoria;dispositivo;descricao'].concat(res.log.map((e) => `${e.t.toFixed(6).replace('.', ',')};${e.cat};${e.dev || ''};"${e.text.replace(/"/g, "'")}"`)).join('\n');
      const ok = await SH.ui.copyText(csv, ta);
      copyBtn.textContent = ok ? 'CSV copiado' : 'Selecione e copie abaixo';
    });
    root.append(el('div', { class: 'row' },
      el('button', { type: 'button', class: 'btn', 'aria-haspopup': 'dialog', onclick: () => app.openWin('tempos') }, 'Diagrama de tempos ↗'),
      res.goose.length ? el('button', { type: 'button', class: 'btn', 'aria-haspopup': 'dialog', onclick: () => app.openWin('goose') }, `GOOSE (${res.goose.length}) ↗`) : null,
      copyBtn), ta);
    const det = el('details', { class: 'log-box', open: app.logOpen ? true : null });
    det.addEventListener('toggle', () => { app.logOpen = det.open; });
    const list = el('ol', { class: 'log', id: 'eventList' });
    res.log.forEach((e) => {
      if (e.minor && !app.logMinor) return;
      if (app.logHidePick && e.cat === 'partida') return;
      list.append(el('li', { 'data-t': e.t, class: `${e.minor ? 'minor' : ''} ${e.t > app.pt + 1e-9 ? 'future' : ''}`, onclick: () => app.seek(e.t) },
        el('span', { class: 't', text: fmt.evt(e.t) }),
        el('span', { class: `cat cat-${e.cat}`, text: CAT_LABEL[e.cat] || e.cat }),
        el('span', { text: e.text })));
    });
    const showMinor = el('input', { type: 'checkbox', id: 'logMinor', checked: app.logMinor ? true : null });
    showMinor.addEventListener('change', () => { app.logMinor = showMinor.checked; app.logOpen = true; app.renderPanel(); });
    const hidePickup = el('input', { type: 'checkbox', id: 'logPick', checked: app.logHidePick ? true : null });
    hidePickup.addEventListener('change', () => { app.logHidePick = hidePickup.checked; app.logOpen = true; app.renderPanel(); });
    det.append(el('summary', { text: `Registro completo de eventos (${res.log.filter((e) => !e.minor).length})` }),
      el('div', { class: 'row', style: { margin: '6px 0' } },
        el('label', { class: 'switch', for: 'logMinor' }, showMinor, 'Análise do SRA'),
        el('label', { class: 'switch', for: 'logPick' }, hidePickup, 'Ocultar partidas')),
      list);
    root.append(det);
  }

  function infoFalta(app, root) {
    const res = app.result;
    const lf = lastFault(app);
    const fi = res.faultInfo;
    if (!lf || !fi) {
      root.append(el('p', { class: 'small', text: 'Esta simulação não tem falta (perda de subestação ou manobra). A sequência está em Passo a passo.' }));
      return;
    }
    const sp = lf.spec;
    const where = sp.kind === 'segment' ? `Trecho ${app.model.segments[sp.seg].label || sp.seg}, a ${fmt.num((sp.x || 0) * 100, 0)}% do comprimento` : `Barramento ${(app.model.nodes[sp.node] || {}).label || sp.node}`;
    root.append(el('div', { class: 'stack' },
      el('span', { class: 'eyebrow', text: 'Falta' }),
      el('dl', { class: 'kvlist' },
        el('dt', { text: 'Local' }), el('dd', { text: where }),
        el('dt', { text: 'Tipo' }), el('dd', { text: (SC.FAULT_TYPES[sp.type] || {}).label || sp.type }),
        sp.rf > 0 ? el('dt', { text: 'Resistência' }) : null, sp.rf > 0 ? el('dd', { text: `${fmt.num(sp.rf, 0)} Ω` }) : null,
        el('dt', { text: 'Alimentada por' }), el('dd', { text: fi.src && app.model.sources[fi.src] ? app.model.sources[fi.src].name : '-' }),
        el('dt', { text: 'Esquema' }), el('dd', { text: res.test ? 'configuração do ensaio' : app.schemeLabel() }),
        el('dt', { text: 'Ajustes' }), el('dd', { text: app.settingsSetLabel() }))));
    if (fi.std) {
      const ro = el('div', { class: 'current-readout' });
      [['3F', fi.std.i3f], ['2F', fi.std.i2f], ['FT', fi.std.ift], ['FTm', fi.std.iftm]].forEach(([k, v]) => {
        ro.append(el('div', { class: k === sp.type ? 'sel' : '' }, el('div', { class: 'lab', text: `Icc ${k}` }), el('div', { class: 'val', text: fmt.amp(v) })));
      });
      root.append(el('div', { class: 'stack' }, el('span', { class: 'eyebrow', text: 'Correntes de curto no ponto' }), ro));
    }
    // relés no caminho da falta e o que cada um fez
    const devs = pathDevices(app);
    const log = res.log;
    if (devs.length) {
      root.append(el('div', { class: 'stack' },
        el('span', { class: 'eyebrow', text: 'Relés entre a fonte e a falta' }),
        el('div', { class: 'table-wrap' }, el('table', {},
          el('thead', {}, el('tr', {}, ['Relé', 'Ciclo', 'Partiu', '1º trip'].map((h, i) => el('th', { class: i ? '' : 'l', text: h })))),
          el('tbody', {}, devs.map((d) => {
            const pick = log.find((e) => e.cat === 'partida' && e.dev === d.sw);
            const trip = log.find((e) => e.cat === 'trip' && e.dev === d.sw);
            return el('tr', {},
              el('td', { class: 'l', text: d.label }),
              el('td', { text: cycleText(d.cfg) }),
              el('td', { text: pick ? 'sim' : 'não' }),
              el('td', { text: trip ? `${tSince(app, trip.t)} (${EL_SHORT[trip.el] || trip.el})` : '-' }));
          }))))));
    }
    root.append(el('div', { class: 'stack' },
      el('span', { class: 'eyebrow', text: 'Coordenograma do caminho da falta' }),
      coordPath(app),
      el('div', { class: 'row' },
        el('button', { type: 'button', class: 'btn', 'aria-haspopup': 'dialog', onclick: () => app.openWin('ajustes') }, 'Tabela de ajustes ↗'),
        el('button', { type: 'button', class: 'btn', 'aria-haspopup': 'dialog', onclick: () => { if (!app.coordFig || app.coordFig === 'path') app.coordFig = '21I7'; app.openWin('coord'); } }, 'Por alimentador ↗'),
        app.model.scn.coordination && SH.coordination ? el('button', { type: 'button', class: 'btn', 'aria-haspopup': 'dialog', onclick: () => app.openWin('criterios') }, 'Critérios ↗') : null)));
  }

  function infoTrecho(app, root) {
    const lf = lastFault(app);
    let sel = app.sel;
    if (!sel && lf) sel = lf.spec.kind === 'segment' ? { type: 'seg', id: lf.spec.seg } : { type: 'bus', id: lf.spec.node };
    if (!sel) {
      root.append(el('p', { class: 'small', text: 'Clique em um trecho, religador ou barramento do diagrama para ver os dados dele.' }));
      return;
    }
    root.append(el('p', { class: 'small muted', text: 'Clique em outro elemento do diagrama para ver os dados dele.' }));
    if (sel.type === 'seg') return trechoSeg(app, root, app.model.segments[sel.id]);
    if (sel.type === 'sw') return trechoSw(app, root, app.model.switches[sel.id]);
    if (sel.type === 'bus') return trechoBus(app, root, app.model.nodes[sel.id]);
  }

  const kv = (pairs) => el('dl', { class: 'kvlist' }, pairs.filter(Boolean).flatMap(([k, v]) => [el('dt', { text: k }), el('dd', { text: v })]));
  const section = (title, ...c) => el('div', { class: 'stack' }, el('span', { class: 'eyebrow', text: title }), ...c);

  function trechoSeg(app, root, s) {
    const model = app.model;
    const scn = model.scn;
    const snap = app.currentSnap();
    const st = snap.seg[s.id];
    const topoN = N.analyze(model, N.normalState(model));
    const infoN = topoN.seg[s.id];
    const up = infoN.energized ? N.protectiveDevicesUpstream(model, topoN, infoN.up) : [];
    const feeder = up.find((sw) => model.switches[sw].kind === 'feeder') || null;
    const len = (s.cable || []).reduce((a, [, L]) => a + L, 0);
    const cables = (s.cable || []).map(([c, L]) => `${scn.cables[c] ? scn.cables[c].name : c} (${fmt.num(L, 0)} m)`).join(' + ');
    const res = app.result;
    const sra = res && !res.idle ? res.log.filter((e) => e.cat === 'sra' && e.dev) : [];
    const opens = sra.filter((e) => /^Abrir/.test(e.text)).map((e) => app.swLabel(e.dev));
    const closes = sra.filter((e) => /^(Fechar|Religar)/.test(e.text)).map((e) => app.swLabel(e.dev));
    const I = st ? st.I : 0;
    root.append(el('div', { class: 'row' }, el('h2', { text: `Trecho ${s.label || s.id}` }),
      st ? el('span', { class: 'chip', style: { color: `var(--src-${model.sources[st.src].color})` }, text: model.sources[st.src].name }) : el('span', { class: 'chip warn', text: 'sem tensão' })));
    root.append(section('Suprimento',
      kv([['Suprimento normal', infoN.energized ? model.sources[infoN.src].name : '-'],
        ['Suprimento agora', st ? model.sources[st.src].name : 'sem tensão'],
        ['Disjuntor de saída', feeder ? app.swLabel(feeder) : '-']])));
    root.append(section('Condutor e carregamento',
      kv([['Extensão', len ? `${fmt.num(len, 0)} m` : 'não informada'],
        ['Condutor', cables || 'composição não informada'],
        ['Capacidade (ampacidade)', fmt.amp(s.amp)],
        ['Carga pesada', `${fmt.amp(s.load, s.load % 1 ? 1 : 0)}${s.loadNote ? ` (${s.loadNote})` : ''}`],
        ['Corrente agora', st ? `${fmt.amp(I)} (${fmt.pct((100 * I) / s.amp, 1)} da ampacidade)` : '-'],
        ['Margem', st ? `${fmt.amp(s.amp - I)} livres` : '-']])));
    root.append(section('Impedâncias do trecho',
      kv([['Sequência positiva (Z1)', `${SH.complex.fmt(s.z1)} pu`], ['Sequência zero (Z0)', `${SH.complex.fmt(s.z0)} pu`]]),
      el('p', { class: 'small muted', text: 'Base 100 MVA, 13,8 kV.' })));
    if (sra.length) root.append(section('Manobras do self-healing nesta simulação',
      kv([['Chaves de isolamento', opens.join(', ') || '-'], ['Chaves de socorro', closes.join(', ') || '-']])));
  }

  function trechoSw(app, root, w) {
    const snap = app.currentSnap();
    const s = snap.sw[w.id];
    const cfg = w.relay ? app.model.relays[w.relay] : null;
    const r = w.relay ? snap.relay[w.relay] : null;
    const g = cfg ? (cfg.groups.find((x) => x.id === (r && r.group)) || cfg.groups[0]) : null;
    root.append(el('div', { class: 'row' },
      el('h2', { text: w.label || w.id }),
      el('span', { class: `chip ${s.closed ? 'crit' : 'ok'}`, text: s.closed ? 'fechado' : 'aberto' }),
      s.locked ? el('span', { class: 'chip warn', text: 'bloqueado' }) : null,
      app.stuck.has(w.id) ? el('span', { class: 'chip warn', text: 'disjuntor travado' }) : null));
    root.append(el('p', { class: 'small muted', text: w.desc || KIND_LABEL[w.kind] || '' }));
    if (cfg) {
      root.append(section('Relé',
        kv([['Corrente agora', s.carrying ? fmt.amp(s.I) : '-'],
          ['RTC', String(cfg.rtc)],
          ['Ciclo de religamento', `${cycleText(cfg)} · tempo morto ${fmt.num(Array.isArray(cfg.deadTime) ? cfg.deadTime[0] : cfg.deadTime, 0)} s`],
          g ? ['Grupo ativo', g.name] : null,
          r ? ['Estado do religamento', r.lockout ? 'bloqueio' : r.shot > 0 || r.reclosingAt ? `ciclo ${r.shot}/${Math.max(0, r.ops - 1)}` : 'repouso'] : null]),
        g ? relayLine(g.phase, 'Fase') : null,
        g ? relayLine(g.ground, 'Neutro') : null,
        cfg.inst50Scheme ? el('p', { class: 'small muted', text: `Instantâneo ${app.options.busInst50 ? 'habilitado' : 'bloqueado'} (no esquema convencional o 50/50N da proteção de barra fica bloqueado).` }) : null,
        el('div', { class: 'row' },
          el('button', { type: 'button', class: 'btn', 'aria-haspopup': 'dialog', onclick: () => { app.editRelay = w.relay; app.openWin('ajustes'); } }, 'Editar ajustes ↗'))));
    }
    root.append(el('p', { class: 'small muted', text: 'Para abrir, fechar ou travar este disjuntor, use Inserção manual.' }));
  }

  function trechoBus(app, root, n) {
    const src = app.busSource(n.id);
    const snap = app.currentSnap();
    const on = src ? snap.srcOn[src.id] : true;
    root.append(el('div', { class: 'row' }, el('h2', { text: n.label }), el('span', { class: `chip ${on ? 'ok' : 'crit'}`, text: on ? 'em serviço' : 'fora de serviço' })));
    if (src) {
      root.append(section('Equivalente da subestação',
        kv([['Z1 equivalente', `${SH.complex.fmt(src.z1)} pu`], ['Z0 equivalente', `${SH.complex.fmt(src.z0)} pu`], ['Icc 3F na barra', fmt.amp(SC.currents(app.model, src.z1, src.z0).i3f)]])));
    }
    root.append(el('p', { class: 'small muted', text: 'Para simular a perda desta subestação, use Inserção manual, Manobrar chaves.' }));
  }

  // ================================================================== Páginas: Configurações e Tutoriais
  function pageHead(app, title, sub) {
    return el('div', { class: 'page-head' },
      el('div', {}, el('h2', { text: title }), sub ? el('p', { class: 'small muted', text: sub }) : null),
      el('button', { type: 'button', class: 'btn primary', onclick: () => app.setMode('base') }, 'Voltar ao diagrama'));
  }

  function pageConfig(app, root) {
    root.append(pageHead(app, 'Configurações da simulação', 'Valem para as próximas simulações. A escolha fica salva neste navegador.'));
    const grid = el('div', { class: 'page-grid' });
    root.append(grid);
    const card = (title, ...c) => { const b = el('div', { class: 'cfg-card stack' }, el('h3', { text: title }), ...c); grid.append(b); return b; };
    // esquema e self-healing
    const sra = el('input', { type: 'checkbox', id: 'cfgSra', checked: app.options.sra ? true : null });
    sra.addEventListener('change', () => { app.options.sra = sra.checked; app.optionsChanged(); });
    const sch = app.scheme();
    card('Esquema de proteção',
      el('div', { class: 'seg-toggle', role: 'group', 'aria-label': 'Esquema de proteção' },
        el('button', { type: 'button', 'aria-pressed': sch === 'conv' ? 'true' : 'false', onclick: () => app.setScheme('conv') }, 'Convencional'),
        el('button', { type: 'button', 'aria-pressed': sch === 'iec' ? 'true' : 'false', onclick: () => app.setScheme('iec') }, 'IEC 61850')),
      el('p', { class: 'small muted', text: sch === 'custom' ? 'Combinação personalizada das funções abaixo.' : sch === 'iec' ? 'Seletividade lógica, 50BF e instantâneo da barra por mensagens GOOSE.' : 'Coordenação só por tempo; instantâneo da proteção de barra bloqueado.' }),
      el('label', { class: 'switch', for: 'cfgSra' }, sra, 'Self-healing (recomposição automática)'));
    // camadas visuais
    const cur = el('input', { type: 'checkbox', id: 'cfgCur', checked: app.showCurrents ? true : null });
    cur.addEventListener('change', () => app.setShowCurrents(cur.checked));
    card('Camadas visuais do diagrama',
      el('label', { class: 'switch', for: 'cfgCur' }, cur, 'Correntes nos trechos e fluxo animado'),
      el('p', { class: 'small muted', text: 'Desligado, o diagrama mostra só as cores das subestações, sem números nem animação.' }));
    // conjunto de ajustes
    const sets = app.model.scn.settingsSets || {};
    const setIds = Object.keys(sets);
    if (setIds.length) {
      card('Conjunto de ajustes',
        el('div', { class: 'seg-toggle', role: 'group', 'aria-label': 'Conjunto de ajustes' },
          el('button', { type: 'button', 'aria-pressed': app.settingsSet === 'base' ? 'true' : 'false', onclick: () => app.setSettingsSet('base') }, 'Ajustes do estudo (base)'),
          ...setIds.map((k) => el('button', { type: 'button', 'aria-pressed': app.settingsSet === k ? 'true' : 'false', onclick: () => app.setSettingsSet(k) }, `${sets[k].name} (extra)`))),
        app.settingsSet !== 'base' && sets[app.settingsSet] ? el('div', { class: 'callout warn', text: sets[app.settingsSet].note } ) : null,
        el('button', { type: 'button', class: 'btn', style: { alignSelf: 'flex-start' }, 'aria-haspopup': 'dialog', onclick: () => app.openWin('ajustes') }, 'Tabela de ajustes ↗'));
    }
    // IEC 61850
    const iec = card('Funções IEC 61850 (GOOSE)');
    iecControls(app, iec);
    // parâmetros
    const par = card('Parâmetros da simulação');
    winParametros(app, par);
  }

  function pageTutorial(app, root) {
    root.append(pageHead(app, 'Tutoriais e documentação', 'Escolha um tópico. As tabelas e gráficos usam os dados e os ajustes da simulação.'));
    const valid = MANUAL.some(([, items]) => items.some(([id]) => id === app.tutorialTopic));
    if (!valid) app.tutorialTopic = 'roteiros';
    const nav = el('nav', { class: 'tut-nav', 'aria-label': 'Tópicos' });
    MANUAL.forEach(([group, items]) => {
      nav.append(el('span', { class: 'eyebrow', text: group }));
      items.forEach(([id, title]) => nav.append(el('button', {
        type: 'button', class: 'tut-link', 'aria-current': app.tutorialTopic === id ? 'true' : null,
        onclick: () => { app.tutorialTopic = id; app.renderPanel(); },
      }, title)));
    });
    const [, , desc] = MANUAL.flatMap(([, items]) => items).find(([id]) => id === app.tutorialTopic);
    const title = MANUAL.flatMap(([, items]) => items).find(([id]) => id === app.tutorialTopic)[1];
    const body = el('div', { class: 'tut-body stack' }, el('h3', { class: 'tut-title', text: title }), el('p', { class: 'small muted', text: desc }));
    const id = app.tutorialTopic === 'coordAlim' ? 'coord' : app.tutorialTopic;
    if (id === 'coord' && (!app.coordFig || app.coordFig === 'path')) app.coordFig = '21I7';
    WINDOWS[id].render(app, body);
    root.append(el('div', { class: 'tut' }, nav, body));
  }

  // Janelas: título, subtítulo discreto, conteúdo e se acompanham a animação
  const WINDOWS = {
    roteiros: { title: 'Roteiros passo a passo', render: winRoteiros, width: 640 },
    leitura: { title: 'Como ler o diagrama e os resultados', render: winLeitura, width: 600 },
    fontes: { title: 'Fontes e premissas', sub: 'Dados, modelagem e referências', render: winFontes, width: 640 },
    tempos: { title: 'Diagrama de tempos', sub: 'Partida, bloqueio, trip e religamento de cada relé', render: winTempos, width: 760 },
    resumo: { title: 'Resumo da simulação', render: winResumo, width: 420 },
    carga: { title: 'Carregamento dos trechos', sub: 'Corrente / ampacidade', render: winCarga, live: true, width: 480 },
    tab47: { title: 'Curtos-circuitos nas barras', sub: 'Simulador comparado com o TCC', render: winTab47, width: 800 },
    tab48: { title: 'TCs: curto e carga máximos por relé', sub: 'Simulador comparado com o TCC', render: winTab48, width: 560 },
    coord: { title: 'Coordenogramas', sub: 'Fase e neutro', render: winCoord, width: 820 },
    ajustes: { title: 'Tabela de ajustes dos relés', sub: 'Conjunto ativo', render: winAjustes, live: true, width: 760 },
    criterios: { title: 'Critérios de coordenação e sensibilidade', render: winCriterios, width: 680 },
    curvas: { title: 'Famílias de curvas de tempo inverso', sub: 'IEC e IEEE', render: winCurvas, width: 540 },
    parametros: { title: 'Parâmetros da simulação', render: winParametros, width: 520 },
    datasets: { title: 'Datasets GOOSE', render: winDatasets, width: 680 },
    goose: { title: 'Mensagens GOOSE', sub: 'Última simulação', render: winGoose, width: 620 },
    ensaios: { title: 'Ensaios de laboratório', sub: 'Religamento, seletividade lógica e 50BF', render: winEnsaios, width: 640 },
    oc: { title: 'Ensaios de sobrecorrente', sub: 'Curvas dos relés e pontos medidos', render: winOc, width: 860 },
    ensaio: { title: 'Resultado do ensaio', render: winEnsaio, width: 760 },
  };

  const INFO = { passos: infoPassos, falta: infoFalta, trecho: infoTrecho };
  SH.ui.panels = { WINDOWS, INFO_TABS, INFO, pageConfig, pageTutorial, pathDevices };
})(typeof window !== 'undefined' ? window : globalThis);
