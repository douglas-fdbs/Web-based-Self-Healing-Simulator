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

  const noSim = (root) => root.append(el('p', { class: 'muted', text: 'Escolha ou insira uma falta para ver este resultado.' }));

  // ------------------------------------------------------------------ Falta
  function winTempos(app, root) {
    const res = app.result;
    if (!res || res.idle) return noSim(root);
    root.append(timingBlock(app, res, false));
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

  const coordLegend = (ls) => {
    const colors = SH.ui.charts.CURVE_COLORS;
    return el('div', { class: 'row small' }, ls.map((d, i) => el('span', { class: 'chip', style: { color: colors[i % colors.length], borderColor: colors[i % colors.length] }, text: d.label })));
  };
  function coordSegOf(app) {
    if (app.sel && app.sel.type === 'seg') return app.sel.id;
    if (app.coordSeg && app.model.segments[app.coordSeg]) return app.coordSeg;
    const lf = lastFault(app);
    return lf && lf.spec.kind === 'segment' ? lf.spec.seg : null;
  }

  function winCoord(app, root) {
    const model = app.model;
    const chains = model.scn.coordination || [];
    const FIGS = [
      ['path', 'Alimentador do trecho selecionado'],
      ...(chains.length ? [['21I7', 'Alimentador 21I7 (AQ7)'], ['21I6', 'Alimentador 21I6 (AQ6)'], ['21I5', 'Alimentador 21I5 (AQ5)'], ['21I4', 'Alimentador 21I4 (AQ4)'], ['bus', 'Alimentador e proteção geral de barra (21I5 e 01Z2)']] : []),
    ];
    const fig = FIGS.some(([k]) => k === app.coordFig) ? app.coordFig : 'path';
    const figSel = el('select', { id: 'coordFig', 'aria-label': 'Coordenograma' }, FIGS.map(([k, t]) => el('option', { value: k, selected: k === fig ? true : null, text: t })));
    figSel.addEventListener('change', () => { app.coordFig = figSel.value; app.renderPanel(); });
    if (fig === 'path') {
      const seg = coordSegOf(app);
      root.append(el('div', { class: 'stack' }, figSel, seg ? coordFeeder(app, seg, true) : el('p', { class: 'small muted', text: 'Selecione um trecho no diagrama ou simule uma falta.' })));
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
    ])), el('p', { class: 'small muted', text: 'Metodologia e validação detalhadas: pasta documentacao/ do repositório.' }));
  }

  // ------------------------------------------------------------------ Guia


  // ================================================================== Informações técnicas
  // Painel lateral que aparece depois de iniciar uma falta (ou manobra).
  const INFO_TABS = [
    { id: 'passos', label: 'Passo a passo' },
    { id: 'falta', label: 'Informações da falta' },
    { id: 'trecho', label: 'Trecho da rede' },
  ];
  const EL_NAME = { P50: '50 (fase, instantâneo)', N50: '50N (neutro, instantâneo)', P51: '51 (fase, temporizado)', N51: '51N (neutro, temporizado)', B51: '51 de retaguarda', REMTRIP: 'trip remoto por 50BF' };
  const EL_SHORT = { P50: '50', N50: '50N', P51: '51', N51: '51N', B51: '51 ret.', REMTRIP: '50BF' };
  const t0Of = (app) => (app.result.metrics && app.result.metrics.faultAt) || 0;
  const tSince = (app, t) => (t - t0Of(app) < 1 ? fmt.ms((t - t0Of(app)) * 1000, 0) : fmt.sec(t - t0Of(app), 2));
  const cycleText = (cfg, g) => { const c = PR.cycleOf(cfg, g || cfg.groups[0]); return typeof c === 'string' ? c : PR.cycleLabel(c); };
  const deadText = (cfg, g) => { const d = PR.deadOf(cfg, g || cfg.groups[0]); return `${fmt.num(Array.isArray(d) ? d[0] : d, 1)} s`; };
  const reached = (app, t) => t != null && t <= app.pt + 1e-9;

  // ---------- peças visuais comuns
  function icCard(title, ...body) {
    return el('section', { class: 'ic-card' }, el('h4', { class: 'ic-head', text: title }), el('div', { class: 'ic-body' }, ...body));
  }
  function icRows(pairs) {
    return el('dl', { class: 'ic-rows' }, pairs.filter(Boolean).flatMap(([k, v, cls]) => [el('dt', { text: k }), el('dd', { class: cls || '', text: v })]));
  }
  function metric(label, value, cls) {
    return el('div', { class: 'metric' }, el('span', { class: 'm-lab', text: label }), el('span', { class: `m-val ${cls || ''}`, text: value }));
  }
  const pill = (txt, cls) => el('span', { class: `pill ${cls || ''}`, text: txt });

  // ---------- religamento: nós da sequência de um relé
  // Aberturas, religamentos e desfecho viram nós; o tempo morto fica na ligação
  // que chega a cada religamento.
  function relayNodes(app, dev) {
    const log = app.result.log.filter((e) => e.dev === dev && !e.minor);
    const nodes = [];
    let nOpen = 0;
    let dead = null;
    log.forEach((e) => {
      if (e.cat === 'trip') {
        const stuck = log.some((x) => x.cat === 'alerta' && Math.abs(x.t - e.t) < 1e-6 && /não abriu/.test(x.text));
        if (stuck) nodes.push({ kind: 'lock', title: 'Trip sem abertura', sub: `${tSince(app, e.t)} (${EL_SHORT[e.el] || e.el})`, t: e.t });
        else { nOpen++; nodes.push({ kind: 'trip', title: `${nOpen}ª abertura`, sub: `${tSince(app, e.t)} (${EL_SHORT[e.el] || e.el})`, t: e.t }); }
      } else if (e.cat === '79' && /tempo morto de ([\d.]+) s/.test(e.text)) {
        const v = Number(RegExp.$1);
        dead = `${fmt.num(v, v % 1 ? 1 : 0)} s`;
      } else if (e.cat === 'disjuntor' && /fechou \(religamento (\d+)\)/.test(e.text)) {
        nodes.push({ kind: 'close', title: `${RegExp.$1}º religamento`, sub: tSince(app, e.t), t: e.t, edge: dead });
        dead = null;
      } else if (e.cat === 'bloqueio') {
        if (!nodes.some((n) => n.title === 'Bloqueio')) nodes.push({ kind: 'lock', title: 'Bloqueio', sub: 'lockout (79)', t: e.t });
      } else if (e.cat === '79' && /bem-sucedido/.test(e.text)) {
        nodes.push({ kind: 'ok', title: 'Sucesso', sub: 'falta extinta', t: e.t });
      }
    });
    return nodes;
  }

  // Linha do tempo em serpentina: quatro nós por linha; a primeira linha tem
  // rótulos em cima e a segunda embaixo, como um caminho que desce e volta.
  function cycleSnake(app, nodes) {
    const per = 4;
    const W = 340;
    const padX = 40;
    const rows = Math.max(1, Math.ceil(nodes.length / per));
    const rowY = (r) => 44 + r * 74 + (r > 1 ? (r - 1) * 40 : 0);
    const H = rowY(rows - 1) + (rows > 1 ? 50 : 22);
    const step = (W - 2 * padX) / (per - 1);
    const pos = nodes.map((n, i) => {
      const r = Math.floor(i / per);
      const c = i % per;
      const col = r % 2 === 0 ? c : per - 1 - c;
      return { x: padX + col * step, y: rowY(r), r };
    });
    const S = SH.ui.svg;
    const root = S('svg', { viewBox: `0 0 ${W} ${H}`, class: 'snake', role: 'img', 'aria-label': 'Sequência do religamento' });
    const seg = (a, b) => (a.r === b.r ? `M${a.x},${a.y} L${b.x},${b.y}` : `M${a.x},${a.y} C${a.x + (a.x > W / 2 ? 34 : -34)},${a.y} ${b.x + (b.x > W / 2 ? 34 : -34)},${b.y} ${b.x},${b.y}`);
    let last = -1;
    nodes.forEach((n, i) => { if (reached(app, n.t)) last = i; });
    for (let i = 1; i < pos.length; i++) {
      root.append(S('path', { d: seg(pos[i - 1], pos[i]), class: i <= last ? 'snake-done' : 'snake-track' }));
      if (nodes[i].edge) {
        const a = pos[i - 1]; const b = pos[i];
        const mx = a.r === b.r ? (a.x + b.x) / 2 : a.x + (a.x > W / 2 ? 30 : -30);
        const my = a.r === b.r ? a.y : (a.y + b.y) / 2;
        const w = nodes[i].edge.length * 5.6 + 10;
        root.append(S('rect', { x: mx - w / 2, y: my - 7, width: w, height: 13, rx: 6, class: 'snake-edge-bg' }));
        root.append(S('text', { x: mx, y: my + 3, class: 'snake-edge', 'text-anchor': 'middle', text: nodes[i].edge }));
      }
    }
    nodes.forEach((n, i) => {
      const p = pos[i];
      const on = i <= last;
      const below = p.r % 2 === 1;
      const g = S('g', { class: `snode k-${n.kind} ${on ? 'on' : ''} ${i === last ? 'now' : ''}` });
      if (i === last) g.append(S('circle', { cx: p.x, cy: p.y, r: 15, class: 'snode-ring' }));
      g.append(S('circle', { cx: p.x, cy: p.y, r: 11, class: 'snode-dot' }));
      g.append(S('text', { x: p.x, y: p.y + 3.5, class: 'snode-n', 'text-anchor': 'middle', text: String(i + 1) }));
      const ty = below ? p.y + 25 : p.y - 27;
      g.append(S('text', { x: p.x, y: ty, class: 'snode-t', 'text-anchor': 'middle', text: n.title }));
      g.append(S('text', { x: p.x, y: ty + 11, class: 'snode-s', 'text-anchor': 'middle', text: n.sub }));
      root.append(g);
    });
    return root;
  }

  // ---------- Passo a passo
  function infoPassos(app, root) {
    const res = app.result;
    const log = res.log.filter((e) => !e.minor);
    const snap = app.currentSnap();
    const trips = log.filter((e) => e.cat === 'trip');
    const lf = lastFault(app);
    const fi = res.faultInfo;
    const first = trips[0];
    const firstSw = first && app.model.switches[first.dev];
    const firstCfg = firstSw && app.model.relays[firstSw.relay];
    const firstNodes = first ? relayNodes(app, first.dev) : [];
    const dead1 = firstNodes.find((n) => n.edge);
    root.append(el('div', { class: 'metrics' },
      lf && fi ? metric(`Icc (${lf.spec.type})`, fmt.amp(['FT', 'FTm'].includes(lf.spec.type) ? fi.residual : fi.phase)) : metric('Evento', res.test ? 'ensaio' : 'manobra'),
      metric('Relé / ciclo', first ? `${app.swLabel(first.dev)}${firstCfg ? ` (${cycleText(firstCfg)})` : ''}` : 'nenhum'),
      metric('1ª abertura · morto', first ? `${tSince(app, first.t)}${dead1 ? ` · ${dead1.edge}` : ''}` : '-')));
    if (res.test) root.append(el('div', { class: 'callout', text: `Ensaio de laboratório: ${res.test.title}. A comparação com o medido está na janela do ensaio.` }));
    if (app.pt <= 1e-9 && !app.isPlaying()) root.append(el('div', { class: 'callout play-hint', text: 'Pressione ▶ (ou a barra de espaço) para iniciar a simulação. As etapas acendem conforme acontecem.' }));

    const steps = [];
    const ev0 = log[0];
    if (ev0) root.append(el('p', { class: 'small muted pv-event', text: ev0.text }));

    const blocks = log.filter((e) => e.cat === 'goose' && / bloqueia /.test(e.text));
    const alerts = log.filter((e) => e.cat === 'alerta');
    const bf = log.filter((e) => e.cat === '50bf');
    // falha de disjuntor com 50BF: o trip não abre e a retaguarda recebe o trip remoto (como no simulador da Equipe 2)
    const stuckFirst = first && log.some((x) => x.cat === 'alerta' && x.dev === first.dev && Math.abs(x.t - first.t) < 1e-6 && /não abriu/.test(x.text));
    const bfOwn = first && bf.find((e) => e.dev === first.dev);
    const remote0 = trips.find((e) => e.el === 'REMTRIP');
    if (first && stuckFirst && bfOwn && remote0) {
      const gBf = log.find((e) => e.cat === 'goose' && e.dev === first.dev && /50BF/.test(e.text));
      const lockR = log.find((e) => e.cat === 'bloqueio' && e.dev === remote0.dev);
      const bfdMs = (app.options.bfd || 0.2) * 1000;
      const rName = devName(app, first.dev);
      const bName = devName(app, remote0.dev);
      steps.push({
        title: 'Detecção e trip (50/51)', t: first.t, st: [`falha 52 (${tSince(app, first.t)})`, 'crit'],
        body: el('div', { class: 'stack', style: { gap: '4px' } },
          el('p', { class: 'small' }, el('b', { text: rName }), ` deu trip pelo ${EL_SHORT[first.el] || first.el} em ${tSince(app, first.t)}, mas o disjuntor não abriu (52A = 1): falha de disjuntor simulada.`),
          blocks.length ? el('p', { class: 'small' }, el('b', { text: 'Seletividade lógica: ' }), [...new Set(blocks.map((e) => e.text.replace(/^.*: /, '').replace(' (seletividade lógica).', '')))].join('; ')) : null),
      });
      const nodes = [
        { kind: 'lock', title: `Trip ${rName}`, sub: tSince(app, first.t), t: first.t },
        { kind: 'trip', title: 'Temporiz. 50BF', sub: `BFD ${fmt.num(bfdMs, 0)} ms`, t: bfOwn.t },
        { kind: 'trip', title: 'GOOSE BFT', sub: 'REMTRIP', t: gBf ? gBf.t : bfOwn.t },
        { kind: 'lock', title: `Abre ${bName}`, sub: tSince(app, remote0.t), t: lockR ? lockR.t : remote0.t },
      ];
      steps.push({
        title: 'Falha de disjuntor (50BF)', t: bfOwn.t, st: [`BFD ${fmt.num(bfdMs, 0)} ms`, 'crit'],
        body: el('div', { class: 'stack', style: { gap: '6px' } }, cycleSnake(app, nodes),
          el('p', { class: 'small', text: `Com o disjuntor de ${rName} travado (52A = 1), o 50BF espera BFD e o GOOSE BFT manda o trip remoto para ${bName}, que abre e fica bloqueado: o religamento (79) não acontece.` })),
      });
    } else if (first) {
      const firstWave = trips.filter((e) => e.t <= first.t + 0.4 && e.el !== 'REMTRIP');
      const remote = trips.filter((e) => e.el === 'REMTRIP');
      steps.push({
        title: 'Detecção da falta (50/51)', t: first.t, st: [`atuou (${tSince(app, first.t)})`, 'ok'],
        body: el('div', { class: 'stack', style: { gap: '4px' } },
          el('p', { class: 'small' }, el('b', { text: app.swLabel(first.dev) }), ` atuou pelo elemento ${EL_NAME[first.el] || first.el} em ${tSince(app, first.t)}.`),
          firstWave.length > 1 ? el('p', { class: 'small warn-text', text: `Abriram junto: ${firstWave.slice(1).map((e) => `${app.swLabel(e.dev)} (${EL_SHORT[e.el] || e.el})`).join(', ')}. Dois relés em série abrindo juntos indicam falta de seletividade.` }) : null,
          blocks.length ? el('p', { class: 'small' }, el('b', { text: 'Seletividade lógica: ' }), [...new Set(blocks.map((e) => e.text.replace(/^.*: /, '').replace(' (seletividade lógica).', '')))].join('; ')) : null,
          alerts.length ? el('p', { class: 'small warn-text', text: alerts.map((e) => e.text).join(' ') }) : null,
          bf.length ? el('p', { class: 'small', text: bf.map((e) => e.text).join(' ') }) : null,
          remote.length ? el('p', { class: 'small', text: `Trip remoto por 50BF (retaguarda prevista no esquema): ${remote.map((e) => `${app.swLabel(e.dev)} em ${tSince(app, e.t)}`).join('; ')}.` }) : null),
      });
      const devs = [...new Set(trips.map((e) => e.dev))].slice(0, 3);
      const seqs = devs.map((dv) => [dv, relayNodes(app, dv)]);
      const main = seqs[0][1];
      const lock = main.find((n) => n.kind === 'lock' && n.title === 'Bloqueio');
      const ok = main.find((n) => n.kind === 'ok');
      const st = lock ? ['lockout', 'crit'] : ok ? ['sucesso', 'ok'] : main.filter((n) => n.kind === 'trip').length <= 1 ? ['sem religamento', 'warn'] : ['em ciclo', 'info'];
      steps.push({
        title: 'Ciclo de religamento (79)', t: first.t, st,
        body: el('div', { class: 'stack', style: { gap: '6px' } }, seqs.map(([dv, nodes]) => el('div', { class: 'stack', style: { gap: '2px' } },
          seqs.length > 1 ? el('span', { class: 'small muted', text: app.swLabel(dv) }) : null, cycleSnake(app, nodes))),
          el('p', { class: 'small muted', text: 'O valor na ligação é o tempo morto antes de cada religamento.' })),
      });
    } else if (lf) {
      steps.push({ title: 'Detecção da falta (50/51)', t: null, st: ['sem atuação', 'warn'], body: el('p', { class: 'small', text: 'Nenhum relé atuou: a corrente de falta ficou abaixo dos pickups ou o trecho estava sem tensão.' }) });
    }

    const sra = log.filter((e) => e.cat === 'sra');
    const opens = sra.filter((e) => e.dev && /^Abrir/.test(e.text));
    const closes = sra.filter((e) => e.dev && /^(Fechar|Religar)/.test(e.text));
    const loc = sra.find((e) => /localizada|Perda da SE/.test(e.text));
    const notes = sra.filter((e) => !e.dev && !/^SRA (iniciado|concluído)/.test(e.text) && e !== loc);
    const end = res.snaps[res.snaps.length - 1];
    if (!sra.length) {
      if (lf) steps.push({ title: 'Self-healing (FLISR)', t: null, st: [app.options.sra && !res.test ? 'não necessário' : 'desligado', 'warn'], body: el('p', { class: 'small', text: app.options.sra && !res.test ? 'A proteção resolveu sem deixar trecho são desenergizado, ou a falta era temporária.' : 'O self-healing está desligado nesta simulação (Configurações).' }) });
    } else {
      steps.push({
        title: 'Isolamento da falta', t: sra[0].t, st: [opens.length ? 'isolado' : 'sem manobra', opens.length ? 'ok' : 'warn'],
        body: el('div', { class: 'stack', style: { gap: '4px' } },
          loc ? el('p', { class: 'small', text: loc.text }) : null,
          opens.length ? el('p', { class: 'small' }, 'Chaves abertas: ', el('b', { text: opens.map((e) => app.swLabel(e.dev)).join(', ') })) : null,
          notes.length ? el('p', { class: 'small muted', text: notes.map((e) => e.text).join(' ') }) : null),
      });
      steps.push({
        title: 'Recomposição (FLISR)', t: closes.length ? closes[0].t : sra[sra.length - 1].t, st: [closes.length ? 'restaurado' : 'sem manobra', closes.length ? 'ok' : 'warn'],
        body: el('div', { class: 'stack', style: { gap: '4px' } },
          closes.length ? el('div', { class: 'stack', style: { gap: '2px' } }, closes.map((e) => el('p', { class: 'small' }, 'Socorro: ', el('b', { text: app.swLabel(e.dev) }), ` ${e.text.replace(/^(Fechar|Religar) \S+:? ?/, '').replace(/ \(folga mínima [^)]*\)/, '')}`))) : el('p', { class: 'small', text: 'Nenhuma manobra de socorro: não havia trecho são desligado a recompor, ou nenhuma transferência cabia sem violar ampacidade ou pickup.' }),
          el('p', { class: 'small muted', text: `Ao final: ${fmt.amp(end.served)} supridos e ${fmt.amp(end.unserved)} sem suprimento.` })),
      });
    }

    // estado de cada etapa: concluída, atual ou pendente
    let cur = -1;
    steps.forEach((s, i) => { if (s.t == null || reached(app, s.t)) cur = i; });
    root.append(el('div', { class: 'pv-steps' }, steps.map((s, i) => {
      const state = i < cur ? 'done' : i === cur ? 'current' : 'pending';
      return el('section', { class: `pv-step ${state}` },
        el('div', { class: 'pv-step-head' }, el('b', { text: `${i + 1}. ${s.title}` }),
          el('span', { class: `pv-st ${state === 'pending' ? '' : s.st[1]}`, text: state === 'pending' ? 'aguardando' : s.st[0] })),
        s.body);
    })));
    root.append(el('p', { class: 'small muted', text: `Instante exibido: ${fmt.evt(app.pt)} · ${fmt.amp(snap.served)} supridos · ${fmt.amp(snap.unserved)} sem suprimento.` }));

    // ferramentas e registro completo
    const busy = (btn, fn) => async () => { btn.disabled = true; try { await fn(); } catch (e) { console.error(e); } finally { btn.disabled = false; } };
    const csvBtn = el('button', { type: 'button', class: 'btn', title: 'Resumo, correntes no ponto e eventos em uma planilha' }, 'Baixar CSV');
    csvBtn.addEventListener('click', busy(csvBtn, () => exportCsv(app)));
    const zipBtn = el('button', { type: 'button', class: 'btn', title: 'Tabelas, coordenogramas, diagrama de tempos e diagrama unifilar em um .zip' }, 'Resultados (.zip)');
    zipBtn.addEventListener('click', busy(zipBtn, () => exportZip(app)));
    root.append(el('div', { class: 'row' },
      res.goose.length ? el('button', { type: 'button', class: 'btn', 'aria-haspopup': 'dialog', onclick: () => app.openWin('goose') }, `GOOSE (${res.goose.length}) ↗`) : null),
      el('div', { class: 'row export-row', id: 'exportRow' }, el('span', { class: 'small muted', text: 'Exportar:' }), csvBtn, zipBtn));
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

  // ---------- Exportação dos resultados (CSV e .zip)
  // O texto sai no idioma escolhido; o separador de colunas é ";" nos idiomas
  // com vírgula decimal e "," nos demais, para abrir direto em planilhas.
  function csvKit() {
    const dec = SH.i18n ? SH.i18n.decimal : ',';
    const sep = dec === ',' ? ';' : ',';
    const T = (x) => (SH.i18n ? SH.i18n.t(x) : x);
    const num = (v, d = 3) => (v == null || !isFinite(v) ? '' : Number(v).toFixed(d).replace('.', dec));
    const cell = (c) => { const s = c == null ? '' : String(c); return s.includes(sep) || /["\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
    const row = (arr) => arr.map(cell).join(sep);
    const table = (head, rows) => '﻿' + [row(head.map(T)), ...rows.map(row)].join('\r\n') + '\r\n';
    return { T, num, row, table };
  }

  function resultsData(app) {
    const res = app.result;
    const model = app.model;
    const K = csvKit();
    const { T, num } = K;
    const lf = lastFault(app);
    const fi = res.faultInfo;
    const sp = lf && lf.spec;
    const fr = sp ? SC.analyzeFault(model, N.analyze(model, lf.state), sp) : null;
    const ground = sp && ['FT', 'FTm'].includes(sp.type);
    const feeder = sp && sp.kind === 'segment' ? feederOf(app, sp.seg) : null;
    const where = sp ? (sp.kind === 'segment' ? `Trecho ${model.segments[sp.seg].label || sp.seg} (${fmt.num((sp.x || 0) * 100, 0)}% do comprimento)` : `Barramento ${(model.nodes[sp.node] || {}).label || sp.node}`) : 'sem falta';
    const fault0 = res.log.find((e) => e.cat === 'falta');
    const temporary = fault0 ? /temporária/.test(fault0.text) : false;
    const summary = [
      ['Simulador', 'Aquiraz Self-Healing'],
      ['Gerado em', new Date().toLocaleString(SH.i18n ? SH.i18n.LANGS[SH.i18n.lang].html : 'pt-BR')],
      ['Esquema', res.test ? `ensaio: ${res.test.title}` : app.schemeLabel()],
      ['Conjunto de ajustes', app.settingsSet === 'base' ? 'Ajustes do estudo (base)' : (model.scn.settingsSets[app.settingsSet] || {}).name],
      ['Self-healing', app.options.sra ? 'ligado' : 'desligado'],
    ];
    if (sp) {
      summary.push(['Tipo de falta', (SC.FAULT_TYPES[sp.type] || {}).label || sp.type], ['Regime', temporary ? 'temporária' : 'permanente'], ['Local', where]);
      if (feeder) summary.push(['Alimentador', feeder.label]);
      summary.push(['Resistência de falta (Ω)', num(sp.rf || 0, 1)]);
    }
    if (fi) summary.push(['Corrente de fase (A)', num(fi.phase, 1)], ['Corrente residual 3I0 (A)', num(fi.residual || 0, 1)], ['Alimentada por', fi.src && model.sources[fi.src] ? model.sources[fi.src].name : '-']);
    const trips = res.log.filter((e) => e.cat === 'trip');
    const first = trips.find((e) => e.el !== 'REMTRIP') || trips[0];
    if (first) summary.push(['Primeiro trip', `${app.swLabel(first.dev)} (${EL_SHORT[first.el] || first.el})`], ['Tempo do primeiro trip (s)', num(first.t - (fault0 ? fault0.t : 0), 4)]);
    const last = res.snaps[res.snaps.length - 1];
    summary.push(['Carga sem suprimento ao final (A)', num(last.unserved, 1)], ['Carga suprida ao final (A)', num(last.served, 1)]);

    const t0 = fault0 ? fault0.t : 0;
    const events = res.log.filter((e) => !e.minor).map((e) => [num(e.t, 4), num(e.t - t0, 4), T(CAT_LABEL[e.cat] || e.cat), e.dev ? app.swLabel(e.dev) : '', T(e.text)]);
    const icc = fr && fr.energized ? [['3F', fr.std.i3f], ['2F', fr.std.i2f], ['FT', fr.std.ift], ['FTm', fr.std.iftm]].map(([k, v]) => [k, num(v, 1), k === sp.type ? T('sim') : '']) : [];
    const devs = sp ? pathDevices(app) : [];
    const Iph = fi ? fi.phase : 0;
    const Ir = fi ? fi.residual || 0 : 0;
    const relays = devs.map((x) => {
      const ph = x.group.phase || {};
      const gd = x.group.ground || {};
      const tp = PR.staticTime(x.group, Iph, 'phase', { Mmax: app.options.Mmax, inst: x.inst50 });
      const tg = Ir > 0 ? PR.staticTime(x.group, Ir, 'ground', { Mmax: app.options.Mmax, inst: x.inst50 }) : { t: NaN };
      const pick = res.log.find((e) => e.cat === 'partida' && e.dev === x.sw);
      const trip = res.log.find((e) => e.cat === 'trip' && e.dev === x.sw);
      return [x.label, cycleText(x.cfg, x.group), ph.curve || '', num(ph.dial, 2), num(ph.pickup, 1), num(ph.inst, 0), num((ph.instDelay || 0) * 1000, 0), num(gd.pickup, 1), num(gd.inst, 0),
        num(ph.pickup ? Iph / ph.pickup : NaN, 2), num(tp.t * 1000, 1), num(tg.t * 1000, 1), T(pick ? 'sim' : 'não'), trip ? num(trip.t - t0, 4) : '', trip ? EL_SHORT[trip.el] || trip.el : ''];
    });
    const goose = res.goose.map((g) => [num(g.tSend, 4), app.swLabel(g.from), app.swLabel(g.to), g.dataset, g.value ? '1' : '0', T(g.lost ? 'perdida' : 'entregue'), g.lost ? '' : num((g.tRecv - g.tSend) * 1000, 1)]);
    const segs = Object.values(model.segments).map((s) => {
      const st = last.seg[s.id];
      return [s.label || s.id, st ? model.sources[st.src].name : T('sem tensão'), num(st ? st.I : 0, 1), num(s.amp, 0), num(st ? (100 * st.I) / s.amp : 0, 1)];
    });
    const sra = res.log.filter((e) => e.cat === 'sra').map((e) => [num(e.t, 3), T(e.text)]);
    return { K, summary: summary.map(([k, v]) => [T(k), T(v)]), events, icc, relays, goose, segs, sra, sp, fr, devs, ground, fi, last };
  }

  // Desenha um SVG fora da tela (os estilos calculados exigem que ele esteja na página)
  function offscreen(build) {
    const host = el('div', { style: { position: 'fixed', left: '-10000px', top: '0', width: '760px' }, 'aria-hidden': 'true' });
    document.body.append(host);
    try { build(host); const svgEl = host.querySelector('svg'); return svgEl ? { text: SH.ui.svgString(svgEl, getComputedStyle(document.documentElement).getPropertyValue('--panel').trim() || '#fff'), width: svgEl.viewBox.baseVal.width, height: svgEl.viewBox.baseVal.height } : null; } finally { host.remove(); }
  }

  const fileStamp = () => { const d = new Date(); const p = (n) => String(n).padStart(2, '0'); return `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}`; };
  const slug = (s) => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^\w.-]+/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '').toLowerCase();
  function baseName(app) {
    const lf = lastFault(app);
    const sp = lf && lf.spec;
    const what = app.result.test ? `ensaio-${app.result.test.id}` : sp ? `${sp.kind === 'segment' ? app.model.segments[sp.seg].label || sp.seg : sp.node}-${sp.type}` : 'manobra';
    return `aquiraz-${slug(what)}-${fileStamp()}`;
  }

  /** CSV único da falta: resumo, correntes no ponto e eventos. */
  function exportCsv(app) {
    const D = resultsData(app);
    const { T, row } = D.K;
    const lines = ['﻿' + row([T('Resumo da falta')]), ...D.summary.map(row), ''];
    if (D.icc.length) lines.push(row([T('Correntes de curto no ponto (A)')]), row([T('Tipo'), T('Corrente calculada (A)'), T('Simulada')]), ...D.icc.map(row), '');
    lines.push(row([T('Eventos')]), row([T('t (s)'), T('t desde a falta (s)'), T('Categoria'), T('Dispositivo'), T('Descrição')]), ...D.events.map(row));
    SH.ui.download(new Blob([lines.join('\r\n') + '\r\n'], { type: 'text/csv;charset=utf-8' }), `${baseName(app)}.csv`);
  }

  /** Pacote .zip com tabelas CSV, coordenogramas, diagrama de tempos, diagrama unifilar e resumo. */
  async function exportZip(app) {
    const D = resultsData(app);
    const { T, table } = D.K;
    const name = baseName(app);
    const files = [];
    const add = (n, data) => files.push({ name: `${name}/${n}`, data });
    add(`${slug(T('resumo'))}.csv`, table(['Item', 'Valor'], D.summary));
    add(`${slug(T('eventos'))}.csv`, table(['t (s)', 't desde a falta (s)', 'Categoria', 'Dispositivo', 'Descrição'], D.events));
    if (D.icc.length) add(`${slug(T('curtos no ponto'))}.csv`, table(['Tipo', 'Corrente calculada (A)', 'Simulada'], D.icc));
    if (D.relays.length) add(`${slug(T('reles do caminho'))}.csv`, table(['Relé', 'Ciclo', 'Curva', 'Dial', 'Pickup fase (A)', '50 fase (A)', 'Atraso do 50 (ms)', 'Pickup neutro (A)', '50N (A)', 'Múltiplo (fase)', 'Tempo fase (ms)', 'Tempo neutro (ms)', 'Partiu', 'Trip (s)', 'Elemento'], D.relays));
    if (D.goose.length) add(`${slug(T('mensagens GOOSE'))}.csv`, table(['t (s)', 'De', 'Para', 'Dataset', 'Valor', 'Status', 'Latência (ms)'], D.goose));
    if (D.sra.length) add(`${slug(T('recomposicao'))}.csv`, table(['t (s)', 'Descrição'], D.sra));
    add(`${slug(T('trechos ao final'))}.csv`, table(['Trecho', 'Suprimento', 'Corrente (A)', 'Ampacidade (A)', 'Ocupação (%)'], D.segs));
    // figuras
    const svgs = [];
    if (D.devs.length) {
      ['phase', 'ground'].forEach((kind) => {
        const s = offscreen((host) => SH.ui.charts.coordinogram(host, D.devs, { kind, faultI: kind === 'phase' ? D.fi.phase : D.fi.residual, Mmax: app.options.Mmax }));
        if (s) svgs.push([`${slug(T(kind === 'phase' ? 'coordenograma fase' : 'coordenograma neutro'))}`, s]);
      });
    }
    const swOf = {};
    Object.values(app.model.switches).forEach((w) => { if (w.relay) swOf[w.relay] = w.id; });
    const tim = offscreen((host) => SH.ui.charts.timing(host, app.result, { mode: 'transitorio', width: 700, label: (sw) => app.swLabel(sw), relayOfSw: (sw) => app.model.switches[sw] && app.model.switches[sw].relay, swOfRelay: (id) => swOf[id] }));
    if (tim) svgs.push([slug(T('diagrama de tempos')), tim]);
    // diagrama unifilar no fim da simulação
    const prevT = app.pt;
    const endT = D.last.t + 1e-6;
    app.seek(endT);
    const dg = document.getElementById('diagram');
    const dgSvg = { text: SH.ui.svgString(dg), width: dg.viewBox.baseVal.width, height: dg.viewBox.baseVal.height };
    app.seek(prevT);
    svgs.push([slug(T('diagrama final')), dgSvg]);
    for (const [n, s] of svgs) {
      add(`${n}.svg`, s.text);
      try { add(`${n}.png`, new Uint8Array(await (await SH.ui.svgToPng(s, { scale: 2 })).arrayBuffer())); } catch (e) { console.warn('PNG', n, e); }
    }
    add('resumo.json', JSON.stringify({
      fault: D.sp || null, phaseCurrent: D.fi ? D.fi.phase : null, residualCurrent: D.fi ? D.fi.residual : null,
      shortCircuit: D.fr && D.fr.energized ? { z1: D.fr.z1, z0: D.fr.z0, i3f: D.fr.std.i3f, i2f: D.fr.std.i2f, ift: D.fr.std.ift, iftm: D.fr.std.iftm } : null,
      options: app.options, settingsSet: app.settingsSet,
      log: app.result.log.map((e) => ({ t: e.t, cat: e.cat, dev: e.dev || null, text: e.text })),
    }, null, 1));
    const readme = [
      T('Aquiraz Self-Healing: resultados da simulação'), '',
      `${T('Arquivos')}:`,
      ...files.map((f) => `- ${f.name.split('/')[1]}`),
      '', T('Tabelas CSV abrem em planilhas; as figuras estão em SVG (vetorial) e PNG.'),
      T('O diagrama unifilar mostra o fim da simulação. Os tempos são os do estudo (TCC de Rodrigues, 2015).'),
      T('resumo.json traz os mesmos dados em formato para programas, com o texto original dos eventos.'),
    ].join('\r\n');
    files.unshift({ name: `${name}/${slug(T('leiame'))}.txt`, data: '﻿' + readme });
    SH.ui.download(SH.ui.zip(files), `${name}.zip`);
  }

  // ---------- Informações da falta
  // ---------- Curva do relé e coordenograma do alimentador (como no simulador da Equipe 2)
  const brkS = (app) => app.options.breakerTime || 0.05;
  const IEC = ['NI', 'MI', 'VI', 'EI', 'LI'];
  const curveShort = (s) => (!s ? '-' : IEC.includes(s.curve) ? (s.curve === 'VI' ? 'MI' : s.curve) : (PR.CURVES[s.curve] ? PR.CURVES[s.curve].name : s.curve));
  const curveLong = (s) => (!s ? '-' : IEC.includes(s.curve) ? `IEC ${curveShort(s)}` : curveShort(s));
  // nome como no diagrama (01Z1/01Z2 para a proteção geral de barramento)
  function devName(app, sw) {
    const w = app.model.switches[sw];
    const ls = (w.draw || []).map((d) => d.label).filter(Boolean);
    return ls.length > 1 ? ls.slice().sort().join('/') : (ls[0] || w.label || sw);
  }
  function mkDev(app, topo, sw) {
    const w = app.model.switches[sw];
    const cfg = app.model.relays[w.relay];
    return { sw, label: devName(app, sw), cfg, group: PR.selectGroup(cfg, topo.sw[sw].up, app.siapCtx()), inst50: cfg.inst50Scheme ? app.options.busInst50 : true };
  }
  // relés entre a fonte e o trecho, de montante para jusante
  function devicesToSeg(app, segId, state) {
    const topo = N.analyze(app.model, state);
    const info = topo.seg[segId];
    if (!info || !info.energized) return [];
    return N.protectiveDevicesUpstream(app.model, topo, info.up).reverse().map((sw) => mkDev(app, topo, sw));
  }
  function firstTrip(app) {
    const trips = app.result.log.filter((e) => e.cat === 'trip' && e.dev);
    return trips.find((e) => e.el !== 'REMTRIP') || trips[0] || null;
  }
  const tTotal = (app, d, I, kind) => {
    const r = PR.staticTime(d.group, I, kind, { Mmax: app.options.Mmax, inst: d.inst50 });
    return { t: r.t + brkS(app), relay: r.t, el: r.el };
  };
  // faixa dos eixos como no simulador da Equipe 2: tempo de 0,05 a 20 s e corrente até a década acima da referência e dos instantâneos
  function axesFor(devs, kind, I) {
    const ss = devs.map((d) => (kind === 'phase' ? d.group.phase : d.group.ground)).filter((x) => x && x.pickup > 0);
    const inst = Math.max(0, ...ss.map((x) => x.inst || 0));
    const pk = Math.min(...ss.map((x) => x.pickup));
    const hi = Math.max(I || 0, inst, pk * 4) * 1.15;
    return { xmin: Math.pow(10, Math.floor(Math.log10(pk * 0.6))), xmax: Math.pow(10, Math.ceil(Math.log10(hi))), ymin: 0.05, ymax: 20, dashed51: true };
  }
  const expandBtn = (title, onclick) => el('button', { type: 'button', class: 'btn icon tcc-expand', title, 'aria-label': title, 'aria-haspopup': 'dialog', onclick }, '⤢');

  // Proteção e curva TCC: o relé que abriu primeiro, com o ponto de operação
  function protCard(app, big) {
    const lf = lastFault(app);
    const fi = app.result && !app.result.idle ? app.result.faultInfo : null;
    if (!lf || !fi) return el('p', { class: 'small muted', text: 'Simule uma falta para ver a curva do relé.' });
    const ground = ['FT', 'FTm'].includes(lf.spec.type);
    const kind = ground ? 'ground' : 'phase';
    const Iflt = ground ? fi.residual : fi.phase;
    const first = firstTrip(app);
    if (!first || !app.model.switches[first.dev] || !app.model.switches[first.dev].relay) {
      return icCard('Proteção e curva TCC', el('p', { class: 'small muted', text: 'Nenhum relé atuou nesta falta.' }));
    }
    const d = mkDev(app, N.analyze(app.model, lf.state), first.dev);
    const s = ground ? d.group.ground : d.group.phase;
    const tt = tTotal(app, d, Iflt, kind);
    const brk = brkS(app) * 1000;
    const chart = el('div', { class: 'chart' });
    const card = icCard('Proteção e curva TCC',
      icRows([
        ['IED / curva', `SEL-751 (${d.label}) · ${curveLong(s)}${s ? ` (TD = ${fmt.num(s.dial, 2)})` : ''}`, 'val'],
        s ? ['Pickup (Ip)', `${fmt.amp(s.pickup, s.pickup % 1 ? 1 : 0)} (M = ${fmt.num(Iflt / s.pickup, 2)} × Ip)`, 'val'] : null,
        ['Ciclo (79)', `${cycleText(d.cfg, d.group)} (morto: ${deadText(d.cfg, d.group)})`, 'val'],
      ]),
      el('div', { class: 'row tcc-head' }, el('span', { class: 'chip prot-badge', text: ground ? 'Proteção Neutro (50N/51N)' : 'Proteção Fase (50/51)' }),
        big ? null : expandBtn('Ampliar a curva do relé', () => app.openWin('curva'))),
      chart,
      icRows([[`${EL_NAME[first.el] || first.el} · Tempo total`, isFinite(tt.relay) ? `${fmt.ms(tt.t * 1000, 1)} (${fmt.ms(tt.relay * 1000, 1)} relé + ${fmt.ms(brk, 0)} disj.)` : tSince(app, first.t), 'val strong']]));
    SH.ui.charts.coordinogram(chart, [d], Object.assign(axesFor([d], kind, Iflt), { kind, faultI: Iflt, refLabel: `Icc (${lf.spec.type})`, primary: 0, tAdd: brkS(app), Mmax: app.options.Mmax }));
    return card;
  }

  // Coordenograma do alimentador: relés entre a fonte e o trecho, fase ou neutro,
  // com a linha de referência (corrente da falta simulada ou Ref. 3F / Ref. FT no trecho)
  function coordFeeder(app, segId, big) {
    const model = app.model;
    const colors = SH.ui.charts.CURVE_COLORS;
    const lf = lastFault(app);
    const fi = app.result && !app.result.idle ? app.result.faultInfo : null;
    const isFault = !!(lf && fi && lf.spec.kind === 'segment' && lf.spec.seg === segId);
    const fKind = lf && ['FT', 'FTm'].includes(lf.spec.type) ? 'ground' : 'phase';
    const kind = app.coordKind || (isFault ? fKind : 'phase');
    const state = isFault ? lf.state : app.currentState();
    const devs = devicesToSeg(app, segId, state);
    let ref;
    if (isFault && kind === fKind) ref = { I: kind === 'phase' ? fi.phase : fi.residual, label: `Icc (${lf.spec.type})` };
    else {
      const fr = SC.analyzeFault(model, N.analyze(model, state), { kind: 'segment', seg: segId, x: isFault ? (lf.spec.x || 0) : 1, type: kind === 'phase' ? '3F' : 'FT', rf: 0 });
      ref = { I: fr && fr.energized ? (kind === 'phase' ? fr.std.i3f : fr.std.ift) : 0, label: kind === 'phase' ? 'Ref. 3F' : 'Ref. FT' };
    }
    const times = devs.map((d) => (ref.I > 0 ? tTotal(app, d, ref.I, kind) : { t: Infinity }));
    let pi = -1;
    if (isFault && kind === fKind) { const ft = firstTrip(app); pi = ft ? devs.findIndex((d) => d.sw === ft.dev) : -1; }
    if (pi < 0) times.forEach((x, i) => { if (isFinite(x.t) && (pi < 0 || x.t <= times[pi].t + 1e-9)) pi = i; });
    let bi = -1;
    for (let k = pi - 1; k >= 0; k--) if (isFinite(times[k].t)) { bi = k; break; }
    const tog = el('div', { class: 'seg-toggle', role: 'group', 'aria-label': 'Grandeza do coordenograma' },
      el('button', { type: 'button', 'aria-pressed': kind === 'phase' ? 'true' : 'false', onclick: () => { app.coordKind = 'phase'; app.renderPanel(); } }, 'Fase (50/51)'),
      el('button', { type: 'button', 'aria-pressed': kind === 'ground' ? 'true' : 'false', onclick: () => { app.coordKind = 'ground'; app.renderPanel(); } }, 'Neutro (50N/51N)'));
    const chart = el('div', { class: 'chart' });
    const head = el('div', { class: 'row tcc-head' }, tog, big ? null : expandBtn('Ampliar o coordenograma', () => { app.coordFig = 'path'; app.coordSeg = segId; app.openWin('coord'); }));
    if (!devs.length) {
      chart.append(el('p', { class: 'muted small', text: 'Trecho sem tensão: nenhum relé alimenta este ponto.' }));
      return el('div', { class: 'stack' }, head, chart);
    }
    SH.ui.charts.coordinogram(chart, devs, Object.assign(axesFor(devs, kind, ref.I), { kind, faultI: ref.I, refLabel: ref.label, primary: pi >= 0 ? pi : undefined, tAdd: brkS(app), callout: false, pickupLines: false, Mmax: app.options.Mmax }));
    const legend = el('div', { class: 'coord-legend' }, devs.map((d, i) => el('span', { class: i === pi ? 'coord-chip primary' : 'coord-chip' },
      el('span', { class: 'coord-sw', style: { borderTopColor: colors[i % colors.length] } }), el('span', { text: i === pi ? `${d.label} (Atuante)` : d.label }))));
    const gs = (d) => (kind === 'phase' ? d.group.phase : d.group.ground);
    const table = el('table', { class: 'ic-table coord-table' },
      el('thead', {}, el('tr', {}, ['Dispositivo', 'Curva', 'Ip', 'TD', kind === 'phase' ? '50' : '50N', `t (${ref.label})`].map((h, i) => el('th', { class: i ? '' : 'l', text: h })))),
      el('tbody', {}, devs.map((d, i) => {
        const st = gs(d);
        const x = times[i];
        return el('tr', { class: i === pi ? 'hl' : '' },
          el('td', { class: 'l' }, el('span', { class: 'coord-dot', style: { background: colors[i % colors.length] } }), el('span', { text: d.label })),
          el('td', { text: curveShort(st) }),
          el('td', { text: st ? fmt.amp(st.pickup, st.pickup % 1 ? 1 : 0) : '-' }),
          el('td', { text: st ? fmt.num(st.dial, 2) : '-' }),
          el('td', { text: st && st.inst > 0 && d.inst50 ? fmt.amp(st.inst, 0) : 'Bloq.' }),
          el('td', { text: isFinite(x.t) ? fmt.ms(x.t * 1000, 0) : 'Não sensib.' }));
      })));
    const Itx = fmt.amp(ref.I, ref.I < 100 ? 1 : 0);
    let noteTx = `Referência plotada: ${ref.label} = ${Itx}.`;
    if (pi >= 0 && bi >= 0) {
      const dt = (times[bi].t - times[pi].t) * 1000;
      noteTx = `Em ${ref.label} = ${Itx}: retaguarda ${devs[bi].label} apresenta Δt = ${fmt.ms(dt, 0)}${dt <= brkS(app) * 1000 + 15 ? ' (margem estreita sem GOOSE SL).' : ' pelas curvas.'}`;
    }
    return el('div', { class: 'stack' }, head, chart, legend, table, el('p', { class: 'small coord-note', text: noteTx }));
  }


  function feederOf(app, segId) {
    const model = app.model;
    const topoN = N.analyze(model, N.normalState(model));
    const info = topoN.seg[segId];
    if (!info || !info.energized) return null;
    const up = N.protectiveDevicesUpstream(model, topoN, info.up);
    const f = up.find((sw) => model.switches[sw].kind === 'feeder');
    return f ? { sw: f, label: app.swLabel(f), src: model.sources[info.src] } : null;
  }

  function infoFalta(app, root) {
    const res = app.result;
    const model = app.model;
    const lf = lastFault(app);
    const fi = res.faultInfo;
    if (!lf || !fi) {
      root.append(el('p', { class: 'small', text: 'Esta simulação não tem falta (perda de subestação ou manobra). A sequência está em Passo a passo.' }));
      return;
    }
    const sp = lf.spec;
    const fr = SC.analyzeFault(model, N.analyze(model, lf.state), sp);
    const feeder = sp.kind === 'segment' ? feederOf(app, sp.seg) : null;
    // valor do TCC quando a falta fica na barra do fim do trecho (como os casos do estudo)
    const tab = model.scn.validation && model.scn.validation.tab47;
    let tccRow = null;
    if (tab && sp.kind === 'segment' && (sp.x || 0) >= 0.999) tccRow = tab.find((v) => (v.source || 'AQZ') === (fi.src || 'AQZ') && v.path[v.path.length - 1] === sp.seg);
    const fault0 = res.log.find((e) => e.cat === 'falta');
    const regime = fault0 && /temporária/.test(fault0.text) ? 'temporária' : 'permanente';
    const where = sp.kind === 'segment' ? `Trecho ${model.segments[sp.seg].label || sp.seg}${(sp.x || 0) < 0.999 ? ` a ${fmt.num((sp.x || 0) * 100, 0)}% do comprimento` : ''}` : `Barramento ${(model.nodes[sp.node] || {}).label || sp.node}`;
    const types = fr && fr.energized ? [['3F', fr.std.i3f, 0], ['2F', fr.std.i2f, 1], ['FT', fr.std.ift, 2], ['FTm', fr.std.iftm, 3]] : [];
    root.append(icCard('Resumo e impedâncias de Thévenin',
      icRows([
        ['Falta / regime', `${(SC.FAULT_TYPES[sp.type] || {}).label || sp.type} · ${regime}`, 'val'],
        ['Ponto da falta', `${where}${feeder ? ` · alimentador ${feeder.label}` : ''}`, 'val'],
        sp.rf > 0 ? ['Resistência de falta', `${fmt.num(sp.rf, 0)} Ω`, 'val'] : null,
        fr && fr.energized ? ['Thévenin Z1', `${SH.complex.fmt(fr.z1).replace(/\./g, ",")} pu`, 'val'] : null,
        fr && fr.energized ? ['Thévenin Z0', `${SH.complex.fmt(fr.z0).replace(/\./g, ",")} pu`, 'val'] : null,
      ]),
      types.length ? el('table', { class: 'ic-table' },
        el('thead', {}, el('tr', {}, el('th', { class: 'l', text: 'Tipo' }), el('th', { text: 'Calculado' }), el('th', { text: 'TCC Tab. 4.7' }))),
        el('tbody', {}, types.map(([k, v, i]) => el('tr', { class: k === sp.type ? 'hl' : '' }, el('td', { class: 'l', text: k }), el('td', { text: fmt.amp(v, 1) }),
          el('td', { text: tccRow ? fmt.amp(tccRow.tcc[4 + i], 1) : 'n/d' }))))) : null,
      tccRow ? null : el('p', { class: 'small muted', text: 'A Tab. 4.7 do TCC traz as correntes nas barras do fim dos trechos alimentados pela SE Aquiraz; para outros pontos a coluna fica sem valor.' })));
    root.append(protCard(app, false));
  }

  // ---------- Trecho da rede
  // Estruturas padronizadas usadas no TCC para calcular as impedâncias dos cabos:
  // cruzeta normal N1 (cabos nus) e espaçador da rede compacta (cabo protegido).
  const STRUCT = {
    n1: { name: 'Cruzeta normal N1', net: 'Rede aérea com cabos nus', d: [['Dab', 1.20], ['Dbc', 0.60], ['Dac', 1.80]], unit: 'm' },
    compacta: { name: 'Espaçador da rede compacta', net: 'Rede compacta com cabo protegido', d: [['Dab', 0.305], ['Dac', 0.285], ['Dbc', 0.285]], unit: 'm' },
  };
  const dmg = (k) => Math.cbrt(STRUCT[k].d.reduce((a, [, v]) => a * v, 1));
  const structOfCable = (c) => (c === 'SP240' ? 'compacta' : 'n1');

  // Figuras das estruturas: recortes da figura do TCC (adaptada do padrão da
  // Coelce), de onde saem as cotas usadas no cálculo das impedâncias, e o
  // desenho do espaçador da especificação técnica atual da Enel.
  const IMG = {
    n1: 'assets/img/estrutura-n1-coelce.png',
    compacta: 'assets/img/estrutura-espacador-coelce.png',
    et2078: 'assets/img/espacador-losangular-enel-et2078.png',
  };
  const SRC_TCC = 'Fonte: TCC de Rodrigues (2015), adaptado do padrão de estruturas da Coelce (atual Enel CE). Cotas em mm.';
  const ET2078_URL = 'https://www.eneldistribuicao.com.br/rj/documentos/MAT-PMCB-EeA-22-2078-EDBR%20(PM-Br%20530.01.3)%20-%20Espa%C3%A7adores%20para%20Rede%20Compacta.pdf';

  function structureFig(kind, caption) {
    const name = STRUCT[kind] ? STRUCT[kind].name : 'Espaçador losangular (Enel)';
    const img = el('img', { src: IMG[kind], alt: `${name}: desenho com as cotas entre os condutores`, loading: 'lazy', decoding: 'async' });
    return el('figure', { class: `struct-fig struct-${kind}` }, el('div', { class: 'struct-box' }, img),
      el('figcaption', { class: 'small muted' }, caption || SRC_TCC));
  }

  // Pranchas técnicas das estruturas, no estilo de folha CAD (moldura, cotas
  // e selo), como no simulador da Equipe 2. A geometria segue as cotas do TCC:
  // N1 com isoladores a 900 mm à esquerda do poste e a 300 e 900 mm à direita
  // (cruzeta centrada no poste); espaçador com Dab = 305 mm e Dac = Dbc = 285 mm.
  let cadSeq = 0;
  const CAD = { ink: '#1e293b', line: '#64748b', frame: '#94a3b8', concrete: '#d3d9e1', steel: '#64748b', porcelain: '#8a3414', porcelain2: '#a8441c', polymer: '#7a3510', fin: '#d97706', blue: '#0369a1', ph: { a: '#dc2626', b: '#2563eb', c: '#16a34a' } };

  function cadSheet(w, h, title) {
    const S = SH.ui.svg;
    const id = `cad${++cadSeq}`;
    const svg = S('svg', { viewBox: `0 0 ${w} ${h}`, class: 'cad', role: 'img', 'aria-label': title });
    const defs = S('defs', {}, S('marker', { id: `${id}a`, viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: 'auto-start-reverse' },
      S('path', { d: 'M0,1.5 L10,5 L0,8.5 Z', fill: CAD.ink })));
    svg.append(defs,
      S('rect', { x: 3, y: 3, width: w - 6, height: h - 6, fill: '#fff', stroke: CAD.frame, 'stroke-width': 2 }),
      S('rect', { x: 8, y: 8, width: w - 16, height: h - 16, fill: 'none', stroke: CAD.frame, 'stroke-width': 0.7 }));
    const g = (attrs = {}) => { const e = S('g', attrs); svg.append(e); return e; };
    const ext = (x1, y1, x2, y2) => svg.append(S('line', { x1, y1, x2, y2, stroke: CAD.line, 'stroke-width': 0.8, 'stroke-dasharray': '3 2' }));
    // cota com seta nas duas pontas; rótulo em caixa sobre a linha ou texto pequeno acima
    const dim = (x1, y1, x2, y2, label, small) => {
      svg.append(S('line', { x1, y1, x2, y2, stroke: CAD.ink, 'stroke-width': small ? 0.8 : 1, 'marker-start': `url(#${id}a)`, 'marker-end': `url(#${id}a)` }));
      const mx = (x1 + x2) / 2; const my = (y1 + y2) / 2;
      if (small) { svg.append(S('text', { x: mx, y: my - 4, 'text-anchor': 'middle', class: 'cad-sm', text: label })); return; }
      const bw = label.length * 7.3 + 14;
      svg.append(S('rect', { x: mx - bw / 2, y: my - 10, width: bw, height: 20, rx: 2, fill: '#fff', stroke: CAD.frame, 'stroke-width': 0.9 }),
        S('text', { x: mx, y: my + 4.6, 'text-anchor': 'middle', class: 'cad-dim', text: label }));
    };
    const phase = (x, y, ph, covered) => {
      if (covered) svg.append(S('circle', { cx: x, cy: y, r: 14, fill: '#111827' }));
      svg.append(S('circle', { cx: x, cy: y, r: 9.5, fill: '#fff', stroke: CAD.ph[ph], 'stroke-width': 3 }),
        S('text', { x, y: y + 4, 'text-anchor': 'middle', class: 'cad-ph', fill: CAD.ph[ph], text: ph.toUpperCase() }));
    };
    const ground = (x1, x2, y) => {
      svg.append(S('line', { x1, y1: y, x2, y2: y, stroke: CAD.ink, 'stroke-width': 1.2 }));
      for (let x = x1 + 4; x < x1 + 70; x += 11) svg.append(S('line', { x1: x, y1: y + 1, x2: x - 6, y2: y + 8, stroke: CAD.ink, 'stroke-width': 0.8 }));
    };
    // selo: título, subtítulo e DMG
    const selo = (x, y, sw, rows) => {
      const rh = 21;
      svg.append(S('rect', { x, y, width: sw, height: rh * rows.length, fill: '#f8fafc', stroke: CAD.ink, 'stroke-width': 1.1 }));
      rows.forEach(([t, cls], i) => {
        if (i) svg.append(S('line', { x1: x, y1: y + rh * i, x2: x + sw, y2: y + rh * i, stroke: CAD.frame, 'stroke-width': 0.7 }));
        svg.append(S('text', { x: x + sw / 2, y: y + rh * i + 14.5, 'text-anchor': 'middle', class: cls, text: t }));
      });
    };
    return { svg, g, S, dim, ext, phase, ground, selo };
  }

  function cadN1() {
    const c = cadSheet(480, 300, 'Prancha da cruzeta normal N1 com as cotas entre as fases');
    const { S, svg } = c;
    const k = 0.15; const P = 240; const X = (mm) => P + mm * k; // poste no eixo, escala 0,15 px/mm
    const xA = X(-900); const xB = X(300); const xC = X(900);
    const yArm = 150; const yG = 262; const yPh = 103;
    c.ground(16, 272, yG);
    // poste duplo T de concreto, com furação
    svg.append(S('path', { d: `M${P - 10},${yArm - 26} L${P - 7},${yArm - 30} H${P + 7} L${P + 10},${yArm - 26} L${P + 14},${yG} H${P - 14} Z`, fill: CAD.concrete, stroke: CAD.ink, 'stroke-width': 1.3 }));
    svg.append(S('line', { x1: P - 6, y1: yArm - 24, x2: P - 9, y2: yG - 2, stroke: '#aeb7c2', 'stroke-width': 0.8 }), S('line', { x1: P + 6, y1: yArm - 24, x2: P + 9, y2: yG - 2, stroke: '#aeb7c2', 'stroke-width': 0.8 }));
    [yArm - 17, 186, 204, 222, 240].forEach((y) => svg.append(S('circle', { cx: P, cy: y, r: 2.6, fill: '#fff', stroke: CAD.ink, 'stroke-width': 0.9 })));
    // cruzeta de concreto centrada no poste, mais alta junto ao poste
    svg.append(S('path', { d: `M${X(-1200)},${yArm} H${X(1200)} V${yArm + 13} L${P + 22},${yArm + 20} H${P - 22} L${X(-1200)},${yArm + 13} Z`, fill: CAD.concrete, stroke: CAD.ink, 'stroke-width': 1.4 }));
    [-1110, -560, -330, 560, 680, 1110].forEach((mm) => svg.append(S('circle', { cx: X(mm), cy: yArm + 7, r: 2, fill: '#fff', stroke: CAD.ink, 'stroke-width': 0.8 })));
    svg.append(S('rect', { x: P - 5, y: yArm + 3, width: 10, height: 10, transform: `rotate(45 ${P} ${yArm + 8})`, fill: '#94a3b8', stroke: CAD.ink, 'stroke-width': 1 }),
      S('circle', { cx: P, cy: yArm + 8, r: 2, fill: CAD.ink }));
    // isoladores de pino 15 kV (porcelana marrom) com pino e porca sob a cruzeta
    [[xA, 'a'], [xB, 'b'], [xC, 'c']].forEach(([x, ph]) => {
      svg.append(S('rect', { x: x - 2.5, y: yArm - 6, width: 5, height: 28, fill: '#94a3b8', stroke: CAD.ink, 'stroke-width': 0.8 }),
        S('rect', { x: x - 5.5, y: yArm + 21, width: 11, height: 4, fill: '#94a3b8', stroke: CAD.ink, 'stroke-width': 0.8 }));
      [[17, 10, 144, 135], [15, 9, 134, 125], [12, 7, 124, 116]].forEach(([wb, wt, yb, yt], i) =>
        svg.append(S('path', { d: `M${x - wb},${yb} L${x + wb},${yb} L${x + wt},${yt} L${x - wt},${yt} Z`, fill: i % 2 ? CAD.porcelain2 : CAD.porcelain, stroke: '#4a1a08', 'stroke-width': 0.8 })));
      svg.append(S('rect', { x: x - 6, y: 110, width: 12, height: 6, rx: 1.5, fill: CAD.porcelain2, stroke: '#4a1a08', 'stroke-width': 0.8 }));
      c.phase(x, yPh, ph);
    });
    // cotas entre fases (usadas no cálculo) e posição dos isoladores em relação ao poste
    [xA, xB, xC].forEach((x) => c.ext(x, yPh - 10, x, 28));
    c.dim(xA, 34, xC, 34, 'Dac = 1,80 m');
    c.dim(xA, 64, xB, 64, 'Dab = 1,20 m');
    c.dim(xB, 64, xC, 64, 'Dbc = 0,60 m');
    [xA, xB, xC].forEach((x) => c.ext(x, yArm + 26, x, 198));
    c.ext(P, yArm + 21, P, 198);
    c.dim(xA, 194, P, 194, '900 mm', true);
    c.dim(P, 194, xB, 194, '300', true);
    c.dim(xB, 194, xC, 194, '600 mm', true);
    c.selo(276, 218, 190, [['ESTRUTURA N1 · CABOS NUS', 'cad-t1'], ['CRUZETA DE CONCRETO · TANGENTE', 'cad-t2'], [`DMG = ${fmt.num(dmg('n1'), 4)} m`, 'cad-t3']]);
    return svg;
  }

  function cadCompacta() {
    const c = cadSheet(480, 330, 'Prancha do espaçador da rede compacta com as cotas entre as fases');
    const { S, svg } = c;
    const k = 0.5; const xM = 270; const yM = 62; // escala 0,5 px/mm
    const half = (305 / 2) * k; const yAB = yM + 130 * k;
    const dy = Math.sqrt(285 * 285 - (305 / 2) ** 2) * k; // altura de C abaixo de A e B, pelas cotas usadas no cálculo
    const A = [xM - half, yAB]; const B = [xM + half, yAB]; const C = [xM, yAB + dy];
    c.ground(16, 254, 300);
    // poste lateral com cavilhas e braço tipo C de aço
    svg.append(S('path', { d: 'M22,20 L26,14 H46 L50,20 V300 H22 Z', fill: CAD.concrete, stroke: CAD.ink, 'stroke-width': 1.3 }));
    [34, 128, 160, 192, 224, 256].forEach((y) => svg.append(S('circle', { cx: 36, cy: y, r: 2.6, fill: '#fff', stroke: CAD.ink, 'stroke-width': 0.9 })));
    [48, 92].forEach((y) => svg.append(S('rect', { x: 14, y: y - 3, width: 10, height: 6, fill: '#475569', stroke: CAD.ink, 'stroke-width': 0.7 }),
      S('line', { x1: 24, y1: y, x2: 54, y2: y, stroke: CAD.ink, 'stroke-width': 1.2, 'stroke-dasharray': '2 1.5' })));
    svg.append(S('rect', { x: 50, y: 40, width: 7, height: 60, fill: '#475569', stroke: CAD.ink, 'stroke-width': 1 }),
      S('rect', { x: 57, y: 44, width: xM - 64, height: 8, fill: CAD.steel, stroke: CAD.ink, 'stroke-width': 1.1 }),
      S('path', { d: `M57,94 Q140,88 ${xM - 70},52`, fill: 'none', stroke: CAD.steel, 'stroke-width': 6, 'stroke-linecap': 'round' }),
      S('path', { d: `M57,94 Q140,88 ${xM - 70},52`, fill: 'none', stroke: CAD.ink, 'stroke-width': 0.8 }),
      S('line', { x1: 120, y1: 52, x2: 120, y2: 84, stroke: CAD.steel, 'stroke-width': 4 }));
    // grampo do mensageiro na ponta do braço
    svg.append(S('path', { d: `M${xM - 8},44 h10 a10,10 0 0 1 0,20 h-2`, fill: 'none', stroke: CAD.ink, 'stroke-width': 2.2 }));
    // espaçador losangular de polímero, com centro vazado e aletas
    const T = [xM, yM + 14]; const L = [A[0] + 14, yAB]; const R = [B[0] - 14, yAB]; const Bo = [xM, C[1] - 16];
    const cx = xM; const cy = (T[1] + Bo[1]) / 2;
    const shrink = (p, f) => [cx + (p[0] - cx) * f, cy + (p[1] - cy) * f];
    const poly = (pts) => pts.map((p) => p.join(',')).join(' ');
    svg.append(S('polygon', { points: poly([T, R, Bo, L]), fill: CAD.polymer, stroke: '#3b1606', 'stroke-width': 1.2 }),
      S('polygon', { points: poly([T, R, Bo, L].map((p) => shrink(p, 0.5))), fill: '#fff', stroke: '#3b1606', 'stroke-width': 1 }));
    [[T, R], [R, Bo], [Bo, L], [L, T]].forEach(([p, q]) => [0.35, 0.65].forEach((f) => {
      const x = p[0] + (q[0] - p[0]) * f; const y = p[1] + (q[1] - p[1]) * f;
      const nx = -(q[1] - p[1]); const ny = q[0] - p[0]; const n = Math.hypot(nx, ny);
      svg.append(S('line', { x1: x - (nx / n) * 9, y1: y - (ny / n) * 9, x2: x + (nx / n) * 9, y2: y + (ny / n) * 9, stroke: CAD.fin, 'stroke-width': 2 }));
    }));
    // braços até os berços das fases e do mensageiro
    [[T, [xM, yM + 6]], [L, [A[0] + 9, yAB]], [R, [B[0] - 9, yAB]], [Bo, [xM, C[1] - 10]]].forEach(([p, q]) =>
      svg.append(S('line', { x1: p[0], y1: p[1], x2: q[0], y2: q[1], stroke: CAD.polymer, 'stroke-width': 5 })));
    svg.append(S('circle', { cx: xM, cy: yM, r: 7.5, fill: '#334155', stroke: CAD.ink, 'stroke-width': 1 }),
      S('text', { x: xM, y: yM + 3.4, 'text-anchor': 'middle', class: 'cad-ph', fill: '#fff', text: 'M' }));
    c.phase(A[0], A[1], 'a', true); c.phase(B[0], B[1], 'b', true); c.phase(C[0], C[1], 'c', true);
    // cotas: Dab acima; Dac e Dbc paralelas às ligações, afastadas para fora
    c.ext(A[0], A[1] - 12, A[0], 20); c.ext(B[0], B[1] - 12, B[0], 20);
    c.dim(A[0], 26, B[0], 26, 'Dab = 305 mm');
    const off = (p, q, sgn, d) => { const vx = q[0] - p[0]; const vy = q[1] - p[1]; const n = Math.hypot(vx, vy); return [-vy / n * d * sgn, vx / n * d * sgn]; };
    [[A, C, 1, 'Dac = 285 mm'], [B, C, -1, 'Dbc = 285 mm']].forEach(([p, q, sgn, lab]) => {
      const [ox, oy] = off(p, q, sgn, 34);
      c.ext(p[0] + ox * 0.35, p[1] + oy * 0.35, p[0] + ox * 1.1, p[1] + oy * 1.1);
      c.ext(q[0] + ox * 0.35, q[1] + oy * 0.35, q[0] + ox * 1.1, q[1] + oy * 1.1);
      c.dim(p[0] + ox, p[1] + oy, q[0] + ox, q[1] + oy, lab);
    });
    c.selo(294, 248, 172, [['ESPAÇADOR LOSANGULAR', 'cad-t1'], ['REDE COMPACTA 15 kV', 'cad-t2'], [`DMG = ${fmt.num(dmg('compacta'), 4)} m`, 'cad-t3']]);
    return svg;
  }

  function cadLegend(kind) {
    const dot = (color, label, ring) => el('span', { class: 'cad-leg-i' }, el('i', { class: 'cad-leg-dot', style: { borderColor: color, boxShadow: ring ? '0 0 0 3px #111827' : 'none' } }), label);
    const items = [dot(CAD.ph.a, 'Fase A'), dot(CAD.ph.b, 'Fase B'), dot(CAD.ph.c, 'Fase C')];
    if (kind === 'n1') items.push(el('span', { class: 'cad-leg-i' }, el('i', { class: 'cad-leg-sq', style: { background: CAD.porcelain } }), 'Isolador de pino 15 kV'));
    else items.push(el('span', { class: 'cad-leg-i' }, el('i', { class: 'cad-leg-dot', style: { background: '#334155', borderColor: '#334155' } }), 'Mensageiro (M)'),
      el('span', { class: 'cad-leg-i' }, el('i', { class: 'cad-leg-sq', style: { background: CAD.polymer } }), 'Espaçador polimérico'),
      el('span', { class: 'cad-leg-i' }, el('i', { class: 'cad-leg-dot', style: { borderColor: '#9ca3af', boxShadow: '0 0 0 3px #111827' } }), 'Cobertura do cabo'));
    items.push(el('span', { class: 'cad-leg-i muted' }, 'Cotas entre os eixos dos condutores'));
    return el('div', { class: 'cad-leg' }, items);
  }

  function structurePlate(kind) {
    return el('figure', { class: 'cad-fig' }, kind === 'n1' ? cadN1() : cadCompacta(), cadLegend(kind));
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

  function trechoSeg(app, root, s) {
    const model = app.model;
    const scn = model.scn;
    const snap = app.currentSnap();
    const st = snap.seg[s.id];
    const topoN = N.analyze(model, N.normalState(model));
    const infoN = topoN.seg[s.id];
    const feeder = feederOf(app, s.id);
    // socorro: religadores normalmente abertos que ligam este alimentador a outra fonte
    const ties = [];
    if (feeder) {
      Object.values(model.switches).filter((w) => w.normal === 'open').forEach((w) => {
        const inFeeder = (n) => topoN.node[n] && N.protectiveDevicesUpstream(model, topoN, n).includes(feeder.sw);
        const other = inFeeder(w.a) ? w.b : inFeeder(w.b) ? w.a : null;
        if (other && topoN.node[other]) ties.push(`${app.swLabel(w.id)} → ${model.sources[topoN.node[other].src].name}`);
      });
    }
    const zone = model.zones.byId[model.zones.nodeZone[s.a]];
    const bounding = zone ? zone.switches.map((id) => app.swLabel(id)) : [];
    const len = (s.cable || []).reduce((a, [, L]) => a + L, 0);
    const I = st ? st.I : 0;
    const occ = st ? (100 * I) / s.amp : 0;
    root.append(el('div', { class: 'row' }, el('h2', { class: 'ic-title', text: `Trecho ${s.label || s.id}` }),
      st ? el('span', { class: 'chip', style: { color: `var(--src-${model.sources[st.src].color})`, borderColor: 'currentColor' }, text: model.sources[st.src].name }) : el('span', { class: 'chip warn', text: 'sem tensão' })));
    const res0 = app.result;
    const sraDone = res0 && !res0.idle ? res0.log.filter((e) => e.cat === 'sra' && e.dev) : [];
    const cableTxt = (s.cable || []).map(([c, L]) => `${scn.cables[c] ? scn.cables[c].name : c}${s.cable.length > 1 ? ` (${fmt.num(L, 0)} m)` : ''}`).join(' + ') || '-';
    root.append(icCard('Dados elétricos e topologia', icRows([
      ['Trecho / alimentador', `${s.label || s.id} · ${feeder ? feeder.label : '-'}`, 'val'],
      ['Suprimento', `${infoN.energized ? model.sources[infoN.src].name : '-'}${ties.length ? ` · socorro: ${ties.map((t) => t.split(' → ')[1]).join(', ')}` : ''}`, 'val'],
      ['Extensão / cabo', `${len ? `${fmt.num(len, 0)} m` : '-'} · ${cableTxt}`, 'val'],
      ['Carregamento', st ? `${fmt.amp(I)} / ${fmt.amp(s.amp)} (${fmt.num(occ, 1)}% · ${fmt.amp(s.amp - I)} livres)` : `0 A / ${fmt.amp(s.amp)}`, st ? (occ > 100 ? 'val bad' : occ > 80 ? 'val warnv' : 'val okv') : 'val'],
      ['Impedância z1', `${SH.complex.fmt(s.z1).replace(/\./g, ",")} pu`, 'val'],
      ['Impedância z0', `${SH.complex.fmt(s.z0).replace(/\./g, ",")} pu`, 'val'],
    ])));
    // estruturas dos cabos do trecho
    const kinds = [...new Set((s.cable || []).map(([c]) => structOfCable(c)))];
    kinds.forEach((k) => {
      const S = STRUCT[k];
      root.append(icCard('Geometria dos condutores',
        structurePlate(k),
        icRows([
          ['Estrutura', `${S.name} · ${S.net.toLowerCase()}`, 'val'],
          ['Espaçamento entre fases', S.d.map(([n, v]) => `${n} = ${fmt.num(v, k === 'n1' ? 2 : 3)} m`).join(' · '), 'val'],
          ['Distância média geométrica', `DMG = ∛(Dab·Dbc·Dac) = ${fmt.num(dmg(k), 4)} m`, 'val'],
        ]),
        el('details', { class: 'struct-orig' }, el('summary', { class: 'small', text: 'Figura original do TCC' }), structureFig(k)),
        el('p', { class: 'small muted', text: k === 'n1' ? 'O TCC adotou a cruzeta N1 para calcular as impedâncias de todos os cabos nus, por ser a estrutura predominante nessa rede rural. Os isoladores ficam a 900 mm à esquerda do poste e a 300 mm e 900 mm à direita.' : 'Fases nos berços laterais e no inferior; o gancho de cima prende o mensageiro. Dbc igual a Dac pela simetria do espaçador.' })));
    });
    root.append(icCard('Coordenograma do alimentador', coordFeeder(app, s.id, false)));
    root.append(icCard('Automação (SRA)', icRows([
      ['Religador SE', feeder ? `${feeder.label} (${feeder.src.id})` : '-', 'val'],
      ['Isolamento', bounding.join(', ') || '-', 'val'],
      ['Interligação (NA)', ties.length ? ties.map((t) => `${t.split(' → ')[0]} (NA)`).join(', ') : '-', 'val'],
      sraDone.length ? ['Manobras nesta simulação', sraDone.map((e) => `${/^Abrir/.test(e.text) ? 'abre' : 'fecha'} ${app.swLabel(e.dev)}`).join(', '), 'val'] : null,
    ])));
    root.append(el('div', { class: 'row' },
      el('button', { type: 'button', class: 'btn', 'aria-haspopup': 'dialog', onclick: () => app.openWin('carga') }, 'Carregamento de todos os trechos ↗'),
      el('button', { type: 'button', class: 'btn', 'aria-haspopup': 'dialog', onclick: () => { if (!app.coordFig || app.coordFig === 'path') app.coordFig = '21I7'; app.openWin('coord'); } }, 'Coordenogramas do TCC ↗'),
      model.scn.coordination && SH.coordination ? el('button', { type: 'button', class: 'btn', 'aria-haspopup': 'dialog', onclick: () => app.openWin('criterios') }, 'Critérios ↗') : null));
  }

  function trechoSw(app, root, w) {
    const snap = app.currentSnap();
    const s = snap.sw[w.id];
    const cfg = w.relay ? app.model.relays[w.relay] : null;
    const r = w.relay ? snap.relay[w.relay] : null;
    const g = cfg ? (cfg.groups.find((x) => x.id === (r && r.group)) || cfg.groups[0]) : null;
    root.append(el('div', { class: 'row' },
      el('h2', { class: 'ic-title', text: w.label || w.id }),
      el('span', { class: `chip ${s.closed ? 'crit' : 'ok'}`, text: s.closed ? 'fechado' : 'aberto' }),
      s.locked ? el('span', { class: 'chip warn', text: 'bloqueado' }) : null,
      app.stuck.has(w.id) ? el('span', { class: 'chip warn', text: 'disjuntor travado' }) : null));
    root.append(icCard('Equipamento', icRows([
      ['Função', w.desc || KIND_LABEL[w.kind] || '-', 'val'],
      ['Estado', `${s.closed ? 'fechado' : 'aberto'} (normalmente ${w.normal === 'open' ? 'aberto' : 'fechado'})`, 'val'],
      ['Corrente agora', s.carrying ? fmt.amp(s.I) : '-', 'val'],
    ])));
    if (cfg && g) {
      const P = g.phase || {};
      const G = g.ground || {};
      root.append(icCard('Ajustes do relé (SEL-751)', icRows([
        ['RTC', String(cfg.rtc), 'val'],
        ['Grupo ativo', g.name, 'val'],
        ['51 (fase)', `${fmt.amp(P.pickup, P.pickup % 1 ? 1 : 0)} · ${PR.CURVES[P.curve] ? PR.CURVES[P.curve].name : P.curve} · TD ${fmt.num(P.dial, 2)}`, 'val'],
        P.inst ? ['50 (fase)', `${fmt.amp(P.inst, 0)} · ${fmt.ms((P.instDelay || 0) * 1000, 0)}`, 'val'] : null,
        ['51N (neutro)', `${fmt.amp(G.pickup, G.pickup % 1 ? 1 : 0)} · TD ${fmt.num(G.dial, 2)}`, 'val'],
        G.inst ? ['50N (neutro)', `${fmt.amp(G.inst, 0)} · ${fmt.ms((G.instDelay || 0) * 1000, 0)}`, 'val'] : null,
        ['Ciclo de religamento (79)', `${cycleText(cfg, g)} · tempo morto ${deadText(cfg, g)}`, 'val'],
        r ? ['Estado do religamento', r.lockout ? 'bloqueio' : r.shot > 0 || r.reclosingAt ? `ciclo ${r.shot}/${Math.max(0, r.ops - 1)}` : 'repouso', 'val'] : null,
      ]),
      cfg.inst50Scheme ? el('p', { class: 'small muted', text: `Instantâneo ${app.options.busInst50 ? 'habilitado' : 'bloqueado'} (no esquema convencional o 50/50N da proteção de barra fica bloqueado).` }) : null,
      el('button', { type: 'button', class: 'btn', style: { alignSelf: 'flex-start' }, 'aria-haspopup': 'dialog', onclick: () => { app.editRelay = w.relay; app.openWin('ajustes'); } }, 'Editar ajustes ↗')));
    }
    root.append(el('p', { class: 'small muted', text: 'Para abrir, fechar ou travar este disjuntor, use Inserção manual.' }));
  }

  function trechoBus(app, root, n) {
    const src = app.busSource(n.id);
    const snap = app.currentSnap();
    const on = src ? snap.srcOn[src.id] : true;
    root.append(el('div', { class: 'row' }, el('h2', { class: 'ic-title', text: n.label }), el('span', { class: `chip ${on ? 'ok' : 'crit'}`, text: on ? 'em serviço' : 'fora de serviço' })));
    if (src) {
      root.append(icCard('Equivalente da subestação', icRows([
        ['Z1 equivalente', `${SH.complex.fmt(src.z1).replace(/\./g, ",")} pu`, 'val'],
        ['Z0 equivalente', `${SH.complex.fmt(src.z0).replace(/\./g, ",")} pu`, 'val'],
        ['Icc 3F na barra', fmt.amp(SC.currents(app.model, src.z1, src.z0).i3f), 'val strong'],
      ])));
    }
    root.append(el('p', { class: 'small muted', text: 'Para simular a perda desta subestação, use Inserção manual, Manobrar chaves.' }));
  }

  // ================================================================== Páginas: Configurações e Tutoriais
  function pageHead(app, title, sub) {
    return el('div', { class: 'page-head' },
      el('div', {}, el('h2', { text: title }), sub ? el('p', { class: 'small muted', text: sub }) : null),
      el('button', { type: 'button', class: 'btn primary', onclick: () => app.setMode(app.lastMain) }, 'Voltar ao diagrama'));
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
    // idioma, aparência e reprodução
    const seg = (label, key, opts) => el('div', { class: 'stack-s' }, el('span', { class: 'small', text: label }),
      el('div', { class: 'seg-toggle wrap', role: 'group', 'aria-label': label }, opts.map(([v, t, attrs]) => el('button', Object.assign({
        type: 'button', 'aria-pressed': app.prefs[key] === v ? 'true' : 'false', onclick: () => app.setPref(key, v),
      }, attrs || {}), t))));
    card('Idioma e aparência',
      seg('Idioma', 'lang', [['pt', 'Português', { translate: 'no' }], ['en', 'English', { translate: 'no' }], ['es', 'Español', { translate: 'no' }], ['de', 'Deutsch', { translate: 'no' }], ['zh', '中文', { translate: 'no' }]]),
      seg('Unidades de comprimento', 'units', [['auto', 'Automático'], ['m', 'Metros'], ['km', 'Quilômetros'], ['imp', 'Inglesas (ft, mi)']]),
      el('p', { class: 'small muted', text: 'Automático: unidades inglesas em inglês e as do estudo nos demais idiomas.' }),
      seg('Fonte da interface', 'uiFont', [['sm', 'Pequena'], ['md', 'Média'], ['lg', 'Grande']]),
      seg('Fonte dos diagramas e gráficos', 'dgFont', [['sm', 'Pequena'], ['md', 'Média'], ['lg', 'Grande']]));
    card('Reprodução',
      seg('Ritmo da animação', 'timing', [['didactic', 'Didático'], ['real', 'Tempo real']]),
      el('p', { class: 'small muted', text: app.prefs.timing === 'real'
        ? 'Tempo real: a animação corre no tempo do estudo (1x = 1 s por segundo). A proteção atua em milissegundos e os tempos mortos duram os 10 s reais.'
        : 'Didático: câmera lenta nos milissegundos da proteção, avanço rápido nos tempos mortos e pausa curta em cada evento. Os tempos mostrados são sempre os do estudo.' }));
    // IEC 61850
    const iec = card('Funções IEC 61850 (GOOSE)');
    iecControls(app, iec);
    // parâmetros
    const par = card('Parâmetros da simulação');
    winParametros(app, par);
  }

  // Tutoriais: lista de tópicos à esquerda, conteúdo legível à direita e
  // navegação Anterior/Próximo no fim (como um manual).
  function tutBlock(app, name) {
    const model = app.model;
    const box = el('div', { class: 'stack' });
    const G = SH.guide;
    if (name === 'feeders') {
      const topoN = N.analyze(model, N.normalState(model));
      const feeders = Object.values(model.switches).filter((w) => w.kind === 'feeder' && topoN.sw[w.id] && topoN.node[w.b] && model.sources[topoN.node[w.b].src].id === 'AQZ');
      const rows = feeders.map((w) => {
        const segs = Object.values(model.segments).filter((s) => topoN.seg[s.id].energized && N.protectiveDevicesUpstream(model, topoN, topoN.seg[s.id].up).includes(w.id)).map((s) => s.label || s.id);
        const ties = Object.values(model.switches).filter((t) => t.normal === 'open').map((t) => {
          const inF = (n) => topoN.node[n] && N.protectiveDevicesUpstream(model, topoN, n).includes(w.id);
          const other = inF(t.a) ? t.b : inF(t.b) ? t.a : null;
          return other && topoN.node[other] ? `${app.swLabel(t.id)} → ${model.sources[topoN.node[other].src].name.replace('SE ', '')}` : null;
        }).filter(Boolean);
        return [app.swLabel(w.id), segs.join(', '), ties.join('; ') || '-'];
      });
      box.append(el('div', { class: 'table-wrap' }, el('table', { class: 'ic-table' },
        el('thead', {}, el('tr', {}, ['Saída', 'Trechos supridos', 'Socorro (normalmente aberto)'].map((h) => el('th', { class: 'l', text: h })))),
        el('tbody', {}, rows.map((r) => el('tr', {}, r.map((c) => el('td', { class: 'l', style: { whiteSpace: 'normal' }, text: c }))))))),
      el('p', { class: 'small muted', text: 'Trechos supridos na operação normal. T3/T4 são supridos pela SE Eusébio (21S7), T7, T10 e T11 também pela SE Eusébio (21S1) e T15/T16 pela SE Água Fria (21I2).' }));
    } else if (name === 'screen') {
      box.append(el('h4', { class: 'tut-h', text: 'Partes da tela' }), el('ul', { class: 'tut-list' }, G.screen.map(([k, v]) => el('li', {}, el('b', { text: `${k}: ` }), v))));
      box.append(el('h4', { class: 'tut-h', text: 'Como ler os resultados' }), el('ul', { class: 'tut-list' }, G.reading.map((t) => el('li', { text: t }))));
    } else if (name === 'routes') {
      box.append(el('h4', { class: 'tut-h', text: 'Roteiros' }));
      G.routes.forEach((r, i) => box.append(el('div', { class: 'tut-route' },
        el('b', { text: `${i + 1}. ${r.title}` }),
        el('ol', { class: 'tut-list' }, r.steps.map((t) => el('li', { text: t }))),
        el('p', { class: 'small' }, el('b', { text: 'Resultado: ' }), r.result))));
    } else if (name === 'curves') {
      box.append(el('h4', { class: 'tut-h', text: 'Famílias de curvas de tempo inverso' }));
      const wrap = el('div', { class: 'tut-chart' });
      winCurvas(app, wrap);
      box.append(wrap);
    } else if (name === 'cycles') {
      const base = N.buildModel(JSON.parse(JSON.stringify(SH.scenarios[app.scnId])));
      const ws = Object.values(base.switches).filter((w) => w.relay && w.kind !== 'bus');
      box.append(el('h4', { class: 'tut-h', text: 'Ciclos usados na rede (ajustes do estudo)' }),
        el('div', { class: 'table-wrap' }, el('table', { class: 'ic-table' },
          el('thead', {}, el('tr', {}, ['Religador', 'Ciclo', 'Tempo morto'].map((h, i) => el('th', { class: i ? '' : 'l', text: h })))),
          el('tbody', {}, ws.map((w) => { const c = base.relays[w.relay]; return el('tr', {}, el('td', { class: 'l', text: w.label || w.id }), el('td', { text: cycleText(c) }), el('td', { text: deadText(c) })); })))),
        el('p', { class: 'small muted', text: 'RL3 tem dois grupos de ajuste conforme o lado que o alimenta; a tabela mostra o primeiro.' }));
    } else if (name === 'datasets') {
      box.append(el('h4', { class: 'tut-h', text: 'Mensagens GOOSE usadas' }));
      winDatasets(app, box);
    } else if (name === 'ensaios') {
      winEnsaios(app, box);
    } else if (name === 'structures') {
      const grid = el('div', { class: 'tut-structs' });
      ['n1', 'compacta'].forEach((k) => grid.append(el('div', { class: 'tut-fig' },
        el('p', { class: 'small' }, el('b', { text: STRUCT[k].name }), ` · ${STRUCT[k].net.toLowerCase()}`),
        structurePlate(k))));
      const orig = el('div', { class: 'tut-structs' });
      ['n1', 'compacta'].forEach((k) => orig.append(el('div', { class: 'tut-fig' }, structureFig(k))));
      box.append(grid, el('h4', { class: 'tut-h', text: 'Figuras originais do TCC' }), orig,
        el('p', { class: 'small muted', text: 'As pranchas acima redesenham essas figuras com as cotas usadas no cálculo das impedâncias. A figura do espaçador no TCC é esquemática: as cotas de 130 mm e 400 mm até o mensageiro não fecham com 305 mm e 285 mm entre as fases (dariam cerca de 310 mm de A até C). As pranchas posicionam as fases por Dab, Dac e Dbc, que são os valores que entram na DMG.' }));
      box.append(el('h4', { class: 'tut-h', text: 'Espaçador losangular no padrão atual da Enel' }),
        el('div', { class: 'tut-fig tut-fig-wide' }, structureFig('et2078',
          el('span', {}, 'Fonte: Enel, Especificação Técnica nº 2078, Espaçadores para Rede Compacta (PM-Br 530.01.3), versão 3, 2022, figura 1. ',
            el('a', { href: ET2078_URL, target: '_blank', rel: 'noopener', text: 'Documento original' }), '.'))),
        el('p', { class: 'small muted', text: 'A especificação vale para a Enel Ceará, Goiás, Rio de Janeiro e São Paulo. Ela deixa as distâncias entre os berços a cargo do fabricante, respeitadas as distâncias de escoamento, e por isso não substitui as cotas do TCC no cálculo das impedâncias. O desenho oficial da cruzeta N1 (desenho 031.042 do padrão PE-C 031 da Enel CE) não está publicado no site da distribuidora.' }));
      const cabs = model.scn.cables;
      box.append(el('h4', { class: 'tut-h', text: 'Impedâncias dos cabos calculadas no TCC' }), el('div', { class: 'table-wrap' }, el('table', { class: 'ic-table' },
        el('thead', {}, el('tr', {}, ['Cabo (Ω/km)', 'R1', 'X1', 'R0', 'X0', 'Ampacidade'].map((h, i) => el('th', { class: i ? '' : 'l', text: h })))),
        el('tbody', {}, Object.values(cabs).map((c) => el('tr', {}, el('td', { class: 'l', text: c.name }),
          ...[c.r1, c.x1, c.r0, c.x0].map((v) => el('td', { text: fmt.num(v, 4) })), el('td', { text: fmt.amp(c.amp) })))))));
    } else if (name === 'tab47') {
      box.append(el('h4', { class: 'tut-h', text: 'Curtos-circuitos nas barras: simulador x TCC' }));
      winTab47(app, box);
    } else if (name === 'tab48') {
      box.append(el('h4', { class: 'tut-h', text: 'Curto e carga máximos por relé (dimensionamento dos TCs)' }));
      winTab48(app, box);
    } else if (name === 'fontes') {
      winFontes(app, box);
    }
    return box;
  }

  function pageTutorial(app, root) {
    const T = SH.guide.topics;
    let idx = T.findIndex((t) => t.id === app.tutorialTopic);
    if (idx < 0) { idx = 0; app.tutorialTopic = T[0].id; }
    const go = (i) => { app.tutorialTopic = T[i].id; app.renderPanel(); root.scrollTop = 0; };
    const nav = el('nav', { class: 'tut-nav', 'aria-label': 'Tópicos' });
    let group = null;
    T.forEach((t, i) => {
      if (t.group !== group) { group = t.group; nav.append(el('span', { class: 'eyebrow', text: group })); }
      nav.append(el('button', { type: 'button', class: 'tut-link', 'aria-current': i === idx ? 'true' : null, onclick: () => go(i) }, `${i + 1}. ${t.title}`));
    });
    const t = T[idx];
    const art = el('article', { class: 'tut-doc' },
      el('span', { class: 'tut-kicker', text: t.group }),
      el('h2', { class: 'tut-title', text: `${idx + 1}. ${t.title}` }),
      el('p', { class: 'tut-lead', text: t.lead }));
    const sec = (s) => el('section', { class: 'tut-sec' }, el('h3', { text: s.h }),
      ...(s.p || []).map((p) => el('p', { text: p })),
      s.list ? el('ul', { class: 'tut-list' }, s.list.map((x) => el('li', { text: x }))) : null);
    (t.sections || []).forEach((s) => art.append(sec(s)));
    (t.blocks || []).forEach((b) => art.append(tutBlock(app, b)));
    (t.after || []).forEach((s) => art.append(sec(s)));
    art.append(el('div', { class: 'tut-pager' },
      el('button', { type: 'button', class: 'btn', disabled: idx === 0 ? true : null, onclick: () => go(idx - 1) }, '← Tópico anterior'),
      el('button', { type: 'button', class: 'btn primary', disabled: idx === T.length - 1 ? true : null, onclick: () => go(idx + 1) }, 'Próximo tópico →')));
    root.append(el('div', { class: 'page-head' },
      el('div', {}, el('h2', { text: 'Tutoriais' }), el('p', { class: 'small muted', text: 'Como a rede, a proteção e o self-healing funcionam, e como usar o simulador.' })),
      el('button', { type: 'button', class: 'btn primary', onclick: () => app.setMode(app.lastMain) }, 'Voltar ao diagrama')),
    el('div', { class: 'tut' }, nav, art));
  }

  // Janelas: título, subtítulo discreto, conteúdo e se acompanham a animação
  const WINDOWS = {
    fontes: { title: 'Fontes e premissas', sub: 'Dados, modelagem e referências', render: winFontes, width: 640 },
    tempos: { title: 'Diagrama de tempos', sub: 'Partida, bloqueio, trip e religamento de cada relé', render: winTempos, width: 760 },
    carga: { title: 'Carregamento dos trechos', sub: 'Corrente / ampacidade', render: winCarga, live: true, width: 480 },
    tab47: { title: 'Curtos-circuitos nas barras', sub: 'Simulador comparado com o TCC', render: winTab47, width: 800 },
    tab48: { title: 'TCs: curto e carga máximos por relé', sub: 'Simulador comparado com o TCC', render: winTab48, width: 560 },
    coord: { title: 'Coordenogramas', sub: 'Fase e neutro', render: winCoord, width: 820 },
    curva: { title: 'Proteção e curva TCC', sub: 'Curva tempo × corrente', render: (app, root) => root.append(protCard(app, true)), width: 640 },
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
  SH.ui.panels = { WINDOWS, INFO_TABS, INFO, pageConfig, pageTutorial, exportCsv, exportZip };
})(typeof window !== 'undefined' ? window : globalThis);
