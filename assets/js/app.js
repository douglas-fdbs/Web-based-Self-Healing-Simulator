/*
 * Controlador da interface: estado da aplicação, modos (Faltas base,
 * Inserção manual, Configurações e Tutoriais), reprodução animada da
 * simulação e ligação entre diagrama, painel de informações e simulador.
 *
 * O lobby mostra só o diagrama e as faltas para escolher. O painel
 * "Informações técnicas" aparece quando uma simulação é iniciada.
 */
(function () {
  'use strict';
  const SH = window.SH;
  const N = SH.network;
  const SC = SH.shortcircuit;
  const { el, fmt } = SH.ui;
  const $ = (id) => document.getElementById(id);
  const OPT_KEY = 'aqz-sh-options-v1';

  const MODES = [
    { id: 'base', label: 'Faltas base' },
    { id: 'manual', label: 'Inserção manual' },
    { id: 'config', label: 'Configurações' },
    { id: 'tutorial', label: 'Tutoriais' },
  ];

  const app = {
    scnId: null,
    model: null,
    options: null,
    stuck: new Set(),
    sel: null,
    // temporary: 0 = permanente; n = falta temporária que se extingue no n-ésimo tempo morto
    faultCfg: { x: 0.5, type: '3F', rf: 0, temporary: 0 },
    baseCfg: { type: '3F', temporary: 0 }, // faltas base: tipo e regime, como no simulador da Equipe 2
    mode: 'manual',
    lastMain: 'manual',
    tool: 'fault', // inserção manual: fault | switch | stuck
    infoTab: 'passos',
    panelOpen: false,
    panelCollapsed: false,
    tutorialTopic: 'roteiros',
    activeCase: null,
    result: null,
    cause: null,
    edited: {},
    editRelay: null,
    lastTest: null,
    logMinor: false,
    logHidePick: false,
    chartKind: null,
    showCurrents: true,
    pt: 0,
    diagram: null,
  };

  // ------------------------------------------------------------- opções
  function defaultOptions() {
    return Object.assign({}, SH.simulator.DEFAULTS, { sl: false, bf: false, busInst50: false, sra: true });
  }
  function loadOptions() {
    const saved = SH.ui.storeGet(OPT_KEY, null);
    app.options = Object.assign(defaultOptions(), saved || {});
  }
  app.saveOptions = () => {
    const o = app.options;
    SH.ui.storeSet(OPT_KEY, {
      sl: o.sl, bf: o.bf, busInst50: o.busInst50, slBlocks51: o.slBlocks51, slQuality: o.slQuality, commFail: o.commFail, sra: o.sra,
      breakerTime: o.breakerTime, gooseLatency: o.gooseLatency, bfd: o.bfd, backupAdder: o.backupAdder, Mmax: o.Mmax, relayDelay: o.relayDelay,
      sraDelay: o.sraDelay, sraStep: o.sraStep, pf: o.pf, vmin: o.vmin, checkVoltage: o.checkVoltage,
    });
  };
  app.scheme = () => {
    const o = app.options;
    if (o.sl && o.bf && o.busInst50) return 'iec';
    if (!o.sl && !o.bf && !o.busInst50) return 'conv';
    return 'custom';
  };
  app.schemeLabel = () => ({ iec: 'IEC 61850 (seletividade lógica + 50BF)', conv: 'convencional', custom: 'personalizado' }[app.scheme()]);
  app.setScheme = (v) => {
    const o = app.options;
    if (v === 'iec') Object.assign(o, { sl: true, bf: true, busInst50: true });
    else Object.assign(o, { sl: false, bf: false, busInst50: false, slBlocks51: false });
    app.optionsChanged();
  };
  app.optionsChanged = () => {
    app.saveOptions();
    app.renderAll();
  };
  app.setShowCurrents = (v) => {
    app.showCurrents = !!v;
    app.diagram.setShowCurrents(app.showCurrents);
    const c = $('showCur');
    if (c) c.checked = app.showCurrents;
  };

  // ------------------------------------------------------------- cenário
  function deepClone(o) { return JSON.parse(JSON.stringify(o)); }

  function loadScenario(id) {
    app.scnId = id;
    app.scnData = deepClone(SH.scenarios[id]);
    // conjunto de ajustes: base (estudo) ou extra (ajustes de campo)
    const sets = app.scnData.settingsSets || {};
    if (app.settingsSet && app.settingsSet !== 'base' && sets[app.settingsSet]) Object.assign(app.scnData.relays, deepClone(sets[app.settingsSet].relays));
    app.model = N.buildModel(app.scnData);
    app.stuck = new Set();
    app.sel = null;
    app.edited = {};
    app.editRelay = null;
    app.cause = null;
    app.panelOpen = false;
    app.diagram = SH.ui.createDiagram($('diagram'), $('tooltip'), app.model, { onSelect: (s) => onDiagramClick(s) });
    app.diagram.setShowCurrents(app.showCurrents);
    renderLegend();
    setIdle(N.normalState(app.model));
  }

  function rebuildModelKeepState() {
    const st = app.stateFromSnap(app.currentSnap());
    app.model = N.buildModel(app.scnData);
    app.diagram = SH.ui.createDiagram($('diagram'), $('tooltip'), app.model, { onSelect: (s) => onDiagramClick(s) });
    app.diagram.setShowCurrents(app.showCurrents);
    setIdle(st);
    app.diagram.setSelection(app.sel);
  }

  app.updateRelay = (relayId, gi, group, cycle, dead) => {
    const cfg = app.scnData.relays[relayId];
    const old = cfg.groups[gi];
    cfg.groups[gi] = group;
    if (old.cycle || old.deadTime != null) {
      // ciclo e tempo morto definidos no próprio grupo
      if (cycle) group.cycle = cycle;
      if (isFinite(dead) && dead > 0) group.deadTime = dead;
    } else {
      if (cycle) cfg.cycle = cycle;
      if (isFinite(dead) && dead > 0) cfg.deadTime = dead;
    }
    app.edited[relayId] = true;
    rebuildModelKeepState();
    app.renderAll();
  };
  app.resetSettings = () => {
    app.options = defaultOptions();
    app.saveOptions();
    app.settingsSet = 'base';
    SH.ui.storeSet('aqz-sh-set', 'base');
    loadScenario(app.scnId);
    app.renderAll();
  };
  app.setSettingsSet = (v) => {
    app.settingsSet = v;
    SH.ui.storeSet('aqz-sh-set', v);
    loadScenario(app.scnId);
    app.renderAll();
  };
  app.settingsSetLabel = () => {
    const sets = (app.model && app.model.scn.settingsSets) || {};
    return app.settingsSet !== 'base' && sets[app.settingsSet] ? sets[app.settingsSet].name : 'Ajustes do estudo (base)';
  };

  // ------------------------------------------------------------- estado
  app.currentSnap = () => app.result.snaps[player.idx];
  app.stateFromSnap = (snap) => {
    const sw = {};
    Object.entries(snap.sw).forEach(([k, v]) => { sw[k] = { closed: v.closed, stuck: v.stuck, locked: v.locked }; });
    return { sw, srcOn: Object.assign({}, snap.srcOn) };
  };
  app.currentState = () => app.stateFromSnap(app.currentSnap());
  app.siapCtx = () => ({ cause: app.cause });
  app.swLabel = (id) => (app.model.switches[id] ? app.model.switches[id].label || id : id);
  app.hasSim = () => !!(app.result && !app.result.idle);
  app.isPlaying = () => player.playing;

  // barramento da própria SE (alimentado sem passar por trechos)
  app.busSource = (nodeId) => {
    const topoN = N.analyze(app.model, N.normalState(app.model));
    const info = topoN.node[nodeId];
    const direct = info && N.pathToSource(topoN, nodeId).every((e) => e.type === 'sw');
    return direct ? app.model.sources[info.src] : null;
  };
  app.busProtected = (nodeId) => {
    const topo = N.analyze(app.model, app.currentState());
    return N.protectiveDevicesUpstream(app.model, topo, nodeId).length > 0;
  };

  function setIdle(state) {
    const res = SH.simulator.run(app.model, { state, stuck: [...app.stuck], options: app.options, cause: app.cause });
    res.idle = true;
    player.load(res, false);
  }

  function runInput(input, fromState, fromCause) {
    if (!player.atEnd()) player.toEnd();
    const base = fromState || app.currentState();
    const cause0 = fromState ? fromCause : app.cause;
    // Falha de disjuntor pelo menu Proteção (como no simulador da Equipe 2): trava o
    // disjuntor do relé que atuaria (52A = 1); o 50BF manda o trip remoto à retaguarda
    if (app.autoStuck) { app.stuck.delete(app.autoStuck); app.autoStuck = null; }
    if (app.options.bfSim && (input.script || []).some((x) => x.type === 'fault')) {
      const st0 = JSON.parse(JSON.stringify(base));
      Object.entries(st0.sw).forEach(([id, sw]) => { sw.stuck = app.stuck.has(id); });
      const pre = SH.simulator.run(app.model, Object.assign({ state: st0, stuck: [...app.stuck], options: app.options, cause: cause0 }, input));
      const tr = pre.log.find((e) => e.cat === 'trip' && e.dev && e.el !== 'REMTRIP');
      if (tr && !app.stuck.has(tr.dev)) { app.stuck.add(tr.dev); app.autoStuck = tr.dev; }
    }
    // a falha de abertura vem sempre da marcação visível do usuário
    Object.entries(base.sw).forEach(([id, sw]) => { sw.stuck = app.stuck.has(id); });
    const full = Object.assign({ state: base, stuck: [...app.stuck], options: app.options, cause: cause0 }, input);
    app.causeBefore = full.cause;
    const res = SH.simulator.run(app.model, full);
    app.cause = res.siapCause;
    app.panelOpen = true;
    app.panelCollapsed = false;
    app.infoTab = 'passos';
    player.load(res, false, true); // espera o play
    app.renderAll();
    return res;
  }

  app.applyFault = (spec, temporary) => runInput({ script: [{ t: 0, type: 'fault', spec, temporary: spec.kind === 'segment' ? app.tempFor(spec.seg, temporary) : 0 }] });

  /** Ciclo de religamento do relé que atua numa falta no trecho (para o menu do regime). */
  app.faultCaps = (segId) => {
    const model = app.model;
    if (!segId || !model.segments[segId]) return null;
    let sw = null;
    const res = app.result;
    if (res && !res.idle) {
      const i = res.snaps.findIndex((sn) => sn.fault);
      const sp = i >= 0 ? res.snaps[i].fault.spec : null;
      if (sp && sp.kind === 'segment' && sp.seg === segId) {
        const tr = res.log.find((e) => e.cat === 'trip' && e.dev && e.el !== 'REMTRIP');
        if (tr && model.switches[tr.dev] && model.switches[tr.dev].relay) sw = tr.dev;
      }
    }
    const topo = N.analyze(model, app.currentState());
    if (!sw) {
      const info = topo.seg[segId];
      const up = info && info.energized ? N.protectiveDevicesUpstream(model, topo, info.up) : [];
      sw = up[0] || null;
    }
    if (!sw) return { seg: segId, sw: null, recloses: 3, dead: [] };
    const PR = SH.protection;
    const cfg = model.relays[model.switches[sw].relay];
    const up = topo.sw[sw] ? topo.sw[sw].up : null;
    const group = PR.selectGroup(cfg, up, app.siapCtx());
    const ops = PR.opsOf(cfg, group);
    const d = PR.deadOf(cfg, group);
    const dead = Array.isArray(d) ? d : new Array(Math.max(0, ops.length - 1)).fill(d || 10);
    const c = PR.cycleOf(cfg, group);
    return { seg: segId, sw, label: app.swLabel(sw), cycle: typeof c === 'string' ? c : PR.cycleLabel(ops), recloses: Math.max(0, ops.length - 1), dead };
  };
  // regime efetivo: a extinção no n-ésimo religamento só vale se o relé religar n vezes
  app.tempFor = (segId, n) => {
    const v = n === true ? 1 : Number(n) || 0;
    if (!v) return 0;
    const caps = app.faultCaps(segId);
    return caps && v > caps.recloses ? 0 : v;
  };
  /** Refaz a simulação atual com as opções e o regime escolhidos (caso base ou última falta inserida). */
  app.rerun = () => {
    const ex = app.activeCase && SH.labs.examples.find((e) => e.id === app.activeCase);
    if (ex) return app.runExample(ex);
    const res = app.result;
    if (!res || res.idle || res.test) return app.renderAll();
    const i = res.snaps.findIndex((sn) => sn.fault);
    if (i < 0) return app.renderAll();
    const spec = res.snaps[i].fault.spec;
    const st = app.stateFromSnap(res.snaps[Math.max(0, i - 1)]);
    runInput({ script: [{ t: 0, type: 'fault', spec, temporary: spec.kind === 'segment' ? app.tempFor(spec.seg, app.faultCfg.temporary) : 0 }] }, st, app.causeBefore);
  };
  app.manual = (sw, action) => runInput({ script: [{ t: 0, type: action, sw }] });
  app.sourceLoss = (id) => runInput({ script: [{ t: 0, type: 'sourceLoss', source: id }] });
  app.sourceOn = (id) => runInput({ script: [{ t: 0, type: 'sourceOn', source: id }] });
  app.setStuck = (sw, on) => {
    if (on) app.stuck.add(sw); else app.stuck.delete(sw);
    app.result.snaps.forEach((s) => { if (s.sw[sw]) s.sw[sw].stuck = on; });
    if (app.result.finalState.sw[sw]) app.result.finalState.sw[sw].stuck = on;
    app.diagram.render(app.currentSnap());
  };

  // volta à operação normal e ao lobby (fecha o painel)
  app.reset = () => {
    app.cause = null;
    app.activeCase = null;
    app.stuck = new Set();
    app.lastTest = null;
    app.panelOpen = false;
    app.sel = null;
    app.diagram.setSelection(null);
    setIdle(N.normalState(app.model));
    app.renderAll();
  };

  app.runExample = (ex) => {
    app.cause = null;
    app.stuck = new Set();
    app.lastTest = null;
    setIdle(N.normalState(app.model));
    app.activeCase = ex.id;
    if (ex.fault) {
      const f = ex.std ? Object.assign({}, ex.fault, { type: app.baseCfg.type }) : ex.fault;
      const temporary = ex.std ? app.baseCfg.temporary : (ex.temporary ? 1 : 0);
      app.faultCfg.type = f.type || '3F';
      if (ex.fault.kind === 'segment') {
        app.faultCfg.x = ex.fault.x;
        app.sel = { type: 'seg', id: ex.fault.seg, x: ex.fault.x };
      } else app.sel = { type: 'bus', id: ex.fault.node };
      app.diagram.setSelection(app.sel);
      app.applyFault(f, temporary);
    } else if (ex.sourceLoss) {
      app.sel = null;
      app.diagram.setSelection(null);
      app.sourceLoss(ex.sourceLoss);
    }
  };

  app.runTest = (t) => {
    app.activeCase = null;
    // os ensaios partem da base, com os ajustes do relé ensaiado
    if (app.settingsSet !== 'base') { app.settingsSet = 'base'; SH.ui.storeSet('aqz-sh-set', 'base'); loadScenario(app.scnId); }
    app.cause = null;
    app.stuck = new Set(t.setup.stuck || []);
    const input = SH.labs.buildInput(app.model, t);
    input.options = Object.assign({}, defaultOptions(), {
      breakerTime: app.options.breakerTime, gooseLatency: app.options.gooseLatency, Mmax: app.options.Mmax,
    }, t.setup.options || {});
    const res = SH.simulator.run(app.model, input);
    res.test = t;
    app.lastTest = { id: t.id, values: t.measures.map((m) => SH.labs.measure(res, m)) };
    app.sel = t.setup.fault.kind === 'segment' ? { type: 'seg', id: t.setup.fault.seg, x: t.setup.fault.x } : null;
    app.diagram.setSelection(app.sel);
    app.mode = 'base';
    app.panelOpen = true;
    app.panelCollapsed = false;
    app.infoTab = 'passos';
    player.load(res, false, true);
    app.renderAll();
    app.openWin('ensaio');
  };

  // ------------------------------------------------------------- cliques no diagrama
  let toastTimer = null;
  function toast(msg) {
    const t = $('toast');
    t.textContent = msg;
    t.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { t.hidden = true; }, 3200);
  }

  function onDiagramClick(s) {
    if (!s) return app.select(null);
    if (app.mode === 'manual') {
      if (app.tool === 'fault') {
        if (s.type === 'seg') {
          app.select(s, true);
          app.faultCfg.x = s.x != null ? s.x : 0.5;
          return app.applyFault({ kind: 'segment', seg: s.id, x: app.faultCfg.x, type: app.faultCfg.type, rf: app.faultCfg.rf }, app.faultCfg.temporary);
        }
        if (s.type === 'bus') {
          if (!app.busProtected(s.id)) return toast('Este barramento não tem proteção modelada. Use "Manobrar chaves" para simular a perda da subestação.');
          app.select(s, true);
          return app.applyFault({ kind: 'bus', node: s.id, type: app.faultCfg.type, rf: app.faultCfg.rf }, false);
        }
        return toast('Com "Inserir falta", clique em um trecho ou no barramento da SE Aquiraz.');
      }
      if (app.tool === 'switch') {
        if (s.type === 'sw') {
          const st = app.currentSnap().sw[s.id];
          app.select(s, true);
          return app.manual(s.id, st.closed ? 'open' : 'close');
        }
        if (s.type === 'bus') {
          const src = app.busSource(s.id);
          if (!src) return toast('Clique no barramento de uma subestação para tirá-la ou devolvê-la ao serviço.');
          app.select(s, true);
          return app.currentSnap().srcOn[src.id] ? app.sourceLoss(src.id) : app.sourceOn(src.id);
        }
        return toast('Com "Manobrar chaves", clique em um religador ou no barramento de uma subestação.');
      }
      if (app.tool === 'stuck') {
        if (s.type !== 'sw') return toast('Com "Falha de disjuntor", clique em um religador para travá-lo (ou destravá-lo).');
        const on = !app.stuck.has(s.id);
        app.setStuck(s.id, on);
        app.select(s, true);
        toast(on ? `${app.swLabel(s.id)} travado: o relé dá trip, mas o disjuntor não abre. Agora insira uma falta.` : `${app.swLabel(s.id)} destravado.`);
        return app.renderAll();
      }
    }
    // Faltas base: o clique só mostra informações do elemento
    app.select(s);
    if (!app.hasSim()) toast('Escolha uma falta base na barra acima ou use a Inserção manual.');
  }

  app.select = (sel, silent) => {
    app.sel = sel;
    if (sel && sel.type === 'seg') app.faultCfg.x = sel.x != null ? sel.x : 0.5;
    app.diagram.setSelection(sel);
    app.editRelay = sel && sel.type === 'sw' ? app.model.switches[sel.id].relay || null : app.editRelay;
    if (silent) return;
    if (sel && app.hasSim()) app.infoTab = 'trecho';
    app.renderPanel();
  };

  // ------------------------------------------------------------- janelas
  app.openWin = (id) => {
    const W = SH.ui.panels.WINDOWS[id];
    if (!W) return;
    const t = id === 'ensaio' && app.lastTest ? SH.labs.tests.find((x) => x.id === app.lastTest.id) : null;
    SH.ui.windows.open(id, {
      title: t ? `Ensaio: ${t.title}` : W.title, sub: t ? t.group : W.sub, width: W.width, live: W.live,
      render: (body) => W.render(app, body),
    });
  };

  // ------------------------------------------------------------- montagem da tela
  app.setMode = (m) => {
    app.mode = m;
    if (m === 'base' || m === 'manual') app.lastMain = m;
    if (m !== 'manual') app.diagram.setSelection(app.sel);
    app.renderAll();
    window.scrollTo({ top: 0 });
  };
  app.setInfoTab = (t) => { app.infoTab = t; app.renderPanel(); };
  app.setTool = (t) => { app.tool = t; renderToolbar(); };
  app.togglePanel = () => { app.panelCollapsed = !app.panelCollapsed; renderMain(); app.renderPanel(); };

  function renderModeTabs() {
    const nav = $('modeTabs');
    nav.innerHTML = '';
    MODES.forEach((m) => nav.append(el('button', {
      type: 'button', role: 'tab', 'aria-selected': app.mode === m.id ? 'true' : 'false', onclick: () => app.setMode(m.id),
    }, m.label)));
  }

  const ICON = {
    reset: '<svg viewBox="0 0 16 16"><path d="M8 2.5a5.5 5.5 0 1 1-5.2 3.7l1.4.5A4 4 0 1 0 8 4v2L4.5 3.2 8 .5z"/></svg>',
    play: '<svg viewBox="0 0 16 16"><path d="M4 2.5v11l9-5.5z"/></svg>',
    pause: '<svg viewBox="0 0 16 16"><path d="M3.5 2.5h3v11h-3zM9.5 2.5h3v11h-3z"/></svg>',
    end: '<svg viewBox="0 0 16 16"><path d="M2.5 2.5v11l7-5.5zM10 2.5h2.5v11H10z"/></svg>',
  };
  function iconBtn(id, title, svg, onclick) {
    const b = el('button', { type: 'button', class: 'btn icon', id, title, 'aria-label': title, onclick });
    b.innerHTML = svg;
    return b;
  }
  function playerControls() {
    const box = el('div', { class: 'ctrl' });
    if (app.hasSim()) {
      box.append(
        iconBtn('btnReset', 'Voltar à operação normal', ICON.reset, () => app.reset()),
        iconBtn('btnPlay', 'Reproduzir ou pausar (barra de espaço)', player.playing ? ICON.pause : ICON.play, () => togglePlay()),
        iconBtn('btnEnd', 'Ir para o fim da simulação', ICON.end, () => player.toEnd()));
    }
    box.append(speedControl());
    if (app.hasSim()) box.append(el('span', { class: 'clock', id: 'clock', text: clockText() }));
    return box;
  }
  const sep = () => el('span', { class: 'tb-sep', 'aria-hidden': 'true' });

  // Velocidade: botão que abre um controle deslizante de 0,25x a 5x. As marcas
  // ficam igualmente espaçadas e o valor varia continuamente entre elas.
  const SPEED_TICKS = [0.25, 0.5, 1, 2, 3, 5];
  const speedFmt = (v) => `${fmt.num(v, v < 1 || v % 1 ? 2 : 0).replace(/,?0+$/, '')}x`;
  const posOf = (v) => {
    for (let i = 0; i < SPEED_TICKS.length - 1; i++) {
      const a = SPEED_TICKS[i]; const b = SPEED_TICKS[i + 1];
      if (v <= b) return (100 / (SPEED_TICKS.length - 1)) * (i + (v - a) / (b - a));
    }
    return 100;
  };
  const valOf = (pos) => {
    const seg = 100 / (SPEED_TICKS.length - 1);
    const i = Math.min(SPEED_TICKS.length - 2, Math.floor(pos / seg));
    const f = (pos - i * seg) / seg;
    const v = SPEED_TICKS[i] + f * (SPEED_TICKS[i + 1] - SPEED_TICKS[i]);
    return Math.round(v * 20) / 20;
  };
  function setSpeed(v) {
    app.speed = Math.max(0.25, Math.min(5, v));
    SH.ui.storeSet('aqz-sh-speed', app.speed);
    document.querySelectorAll('.speed-val').forEach((n) => { n.textContent = speedFmt(app.speed); });
  }
  function speedControl() {
    const wrap = el('div', { class: 'speed' });
    const btn = el('button', { type: 'button', class: 'btn speed-btn speed-val', 'aria-haspopup': 'true', 'aria-expanded': 'false', title: 'Velocidade da simulação', text: speedFmt(app.speed) });
    const range = el('input', { type: 'range', min: 0, max: 100, step: 1, value: posOf(app.speed), 'aria-label': 'Velocidade da simulação' });
    range.addEventListener('input', () => setSpeed(valOf(Number(range.value))));
    const pop = el('div', { class: 'speed-pop', hidden: true },
      el('div', { class: 'speed-head' }, el('span', { text: 'Velocidade da simulação' }), el('b', { class: 'speed-val', text: speedFmt(app.speed) })),
      range,
      el('div', { class: 'speed-ticks' }, SPEED_TICKS.map((v) => el('button', {
        type: 'button', class: 'speed-tick', onclick: () => { setSpeed(v); range.value = posOf(v); },
      }, speedFmt(v)))));
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      pop.hidden = !pop.hidden;
      btn.setAttribute('aria-expanded', pop.hidden ? 'false' : 'true');
      if (!pop.hidden) range.focus();
    });
    pop.addEventListener('click', (e) => e.stopPropagation());
    wrap.append(btn, pop);
    return wrap;
  }
  document.addEventListener('click', () => document.querySelectorAll('.speed-pop').forEach((p) => { p.hidden = true; }));

  // ---------- menus da barra (como no simulador da Equipe 2): proteção e regime da falta
  const ICON_SHIELD = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>';
  const ICON_CLOCK = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"></circle><polyline points="12 7 12 12 15 14"></polyline></svg>';
  const CARET = '<svg class="tb-caret" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"></polyline></svg>';
  const iconSpan = (html) => { const sp = el('span', { class: 'tb-ico', 'aria-hidden': 'true' }); sp.innerHTML = html; return sp; };
  // menu suspenso; app.openMenu guarda qual fica aberto depois de redesenhar a barra
  function tbMenu(id, icon, label, title, buildItems, extraCls) {
    const wrap = el('div', { class: 'tb-menu' });
    const btn = el('button', { type: 'button', class: `btn tb-menu-btn ${extraCls || ''}`, 'aria-haspopup': 'true', 'aria-expanded': 'false', title },
      iconSpan(icon), el('span', { class: 'tb-menu-lbl', text: label }), iconSpan(CARET));
    const pop = el('div', { class: 'tb-pop', hidden: true, role: 'menu' });
    const open = (on) => {
      document.querySelectorAll('.tb-pop, .speed-pop').forEach((p) => { if (p !== pop) p.hidden = true; });
      document.querySelectorAll('.tb-menu-btn').forEach((b) => { if (b !== btn) { b.classList.remove('open'); b.setAttribute('aria-expanded', 'false'); } });
      pop.hidden = !on;
      btn.classList.toggle('open', on);
      btn.setAttribute('aria-expanded', on ? 'true' : 'false');
      app.openMenu = on ? id : null;
      if (on) {
        pop.innerHTML = '';
        pop.append(...buildItems());
        pop.style.left = '0px';
        const r = pop.getBoundingClientRect();
        if (r.right > window.innerWidth - 8) pop.style.left = `${window.innerWidth - 8 - r.right}px`;
      }
    };
    btn.addEventListener('click', (e) => { e.stopPropagation(); open(pop.hidden); });
    pop.addEventListener('click', (e) => e.stopPropagation());
    wrap.append(btn, pop);
    if (app.openMenu === id) requestAnimationFrame(() => open(true));
    return wrap;
  }
  const menuHead = (text) => el('div', { class: 'tb-pop-head', text });
  const menuSep = () => el('div', { class: 'tb-pop-sep' });
  function menuItem(title, sub, right, active, onclick) {
    return el('button', { type: 'button', role: 'menuitem', class: `tb-pop-item${active ? ' active' : ''}`, onclick },
      el('span', { class: 'tb-pop-row' }, el('span', { class: 'tb-pop-title', text: title }), right),
      el('span', { class: 'tb-pop-sub', text: sub }));
  }
  function protMenu() {
    const o = app.options;
    const pill = (on, warn) => el('span', { class: `tb-pill${on ? (warn ? ' on warn' : ' on') : ''}`, text: on ? 'ON' : 'OFF' });
    const toggle = (fn) => () => { fn(); app.saveOptions(); app.rerun(); };
    return tbMenu('prot', ICON_SHIELD, 'Proteção', 'Ligar e desligar seletividade lógica, self-healing e 50BF', () => [
      menuHead('Proteção e automação (TCC)'),
      menuItem('Seletividade lógica (GOOSE)', 'Bloqueio do instantâneo entre relés em série (50/51); habilita o 50 da proteção de barramento', pill(o.sl), o.sl,
        toggle(() => { o.sl = !o.sl; o.busInst50 = o.sl; if (!o.sl) o.slBlocks51 = false; })),
      menuItem('Self-healing (SRA)', 'Isolamento e recomposição automática pelas chaves NA', pill(o.sra), o.sra, toggle(() => { o.sra = !o.sra; })),
      menuSep(),
      menuItem('Falha de disjuntor (50BF)', 'Trava o disjuntor do relé que atua (52A = 1): GOOSE BFT e trip remoto da retaguarda em BFD = 200 ms', pill(!!o.bfSim, true), !!o.bfSim,
        toggle(() => { o.bfSim = !o.bfSim; if (o.bfSim) o.bf = true; })),
    ], 'prot');
  }
  const ORD = ['', '1º', '2º', '3º'];
  function regimeMenu(cfg, seg, after) {
    const caps = seg ? app.faultCaps(seg) : null;
    const max = caps ? caps.recloses : 3;
    const cur = cfg.temporary > max ? 0 : cfg.temporary || 0;
    const short = cur ? `Temp. (${ORD[cur]} relig.)` : 'Permanente';
    const pick = (n) => () => { cfg.temporary = n; app.openMenu = null; after(); app.renderAll(); };
    const chk = (on) => el('span', { class: 'tb-check', 'aria-hidden': 'true', text: on ? '✓' : '' });
    const d = (n) => (caps && caps.dead[n - 1] != null ? fmt.num(caps.dead[n - 1], 1) : null);
    return tbMenu('regime', ICON_CLOCK, short, 'Falta permanente ou temporária (extinta no ciclo de religamento)', () => {
      const items = [];
      items.push(menuHead(caps && caps.sw ? `${caps.seg} · ${caps.label} (${caps.cycle})` : 'Regime da falta'));
      items.push(max > 0
        ? menuItem('Permanente (até o bloqueio e o SRA)', `Persiste em todas as ${max} tentativas de religamento`, chk(!cur), !cur, pick(0))
        : menuItem('Permanente (disparo único)', 'Abertura direta, sem religamento automático', chk(!cur), !cur, pick(0)));
      for (let n = 1; n <= max; n++) {
        if (n === 2) { items.push(menuSep(), menuHead(caps && caps.sw ? `Religamentos seguintes (${caps.cycle})` : 'Religamentos seguintes')); }
        items.push(menuItem(`Temporária (${ORD[n]} religamento)`, d(n) ? `Extingue no ${ORD[n]} tempo morto (${d(n)} s)` : `Extingue no ${ORD[n]} tempo morto`, chk(cur === n), cur === n, pick(n)));
      }
      if (caps && caps.sw && max === 0) items.push(el('p', { class: 'tb-pop-note', text: `${caps.label} (${caps.cycle}) não tem religamento automático.` }));
      if (!seg) items.push(el('p', { class: 'tb-pop-note', text: 'Vale para a próxima falta inserida; as opções seguem o ciclo do relé que atuar.' }));
      return items;
    }, cur ? 'is-temp' : '');
  }
  document.addEventListener('click', () => {
    document.querySelectorAll('.tb-pop').forEach((p) => { p.hidden = true; });
    document.querySelectorAll('.tb-menu-btn').forEach((b) => { b.classList.remove('open'); b.setAttribute('aria-expanded', 'false'); });
    app.openMenu = null;
  });

  function rerunActive() {
    const ex = app.activeCase && SH.labs.examples.find((e) => e.id === app.activeCase);
    if (ex && ex.std) app.runExample(ex);
  }
  function renderToolbar() {
    const tb = $('toolbar');
    tb.innerHTML = '';
    tb.hidden = app.mode === 'config' || app.mode === 'tutorial';
    if (tb.hidden) return;
    tb.append(playerControls(), sep());
    if (app.mode === 'base') {
      tb.append(el('div', { class: 'case-list', role: 'group', 'aria-label': 'Faltas base' },
        SH.labs.examples.map((ex) => el('button', {
          type: 'button', class: 'case-btn', title: ex.description, 'aria-pressed': app.activeCase === ex.id ? 'true' : 'false',
          onclick: () => app.runExample(ex),
        }, ex.short || ex.title))));
      // tipo e regime das faltas nos trechos (T1, T2, T5, T8, T12, T16)
      const bc = app.baseCfg;
      const typeSel = el('select', { id: 'baseType', 'aria-label': 'Tipo das faltas base', title: 'Tipo das faltas nos trechos' },
        Object.entries(SC.FAULT_TYPES).map(([k, v]) => el('option', { value: k, selected: bc.type === k ? true : null, text: v.label })));
      typeSel.addEventListener('change', () => { bc.type = typeSel.value; rerunActive(); });
      const ex = app.activeCase && SH.labs.examples.find((e) => e.id === app.activeCase);
      const seg = ex && ex.std && ex.fault && ex.fault.kind === 'segment' ? ex.fault.seg : null;
      tb.append(sep(), typeSel, sep(), protMenu(), sep(), regimeMenu(bc, seg, () => rerunActive()));
      return;
    }
    // Inserção manual
    const tools = [['fault', 'Inserir falta'], ['switch', 'Manobrar chaves'], ['stuck', 'Falha de disjuntor']];
    tb.append(el('div', { class: 'seg-toggle', role: 'group', 'aria-label': 'Ferramenta' },
      tools.map(([k, t]) => el('button', { type: 'button', 'aria-pressed': app.tool === k ? 'true' : 'false', onclick: () => app.setTool(k) }, t))));
    if (app.tool === 'fault') {
      const cfg = app.faultCfg;
      const typeSel = el('select', { id: 'faultType', 'aria-label': 'Tipo de falta', title: 'Tipo de falta' },
        Object.entries(SC.FAULT_TYPES).map(([k, v]) => el('option', { value: k, selected: cfg.type === k ? true : null, text: v.label })));
      typeSel.addEventListener('change', () => { cfg.type = typeSel.value; });
      const rf = el('input', { type: 'number', id: 'faultRf', min: 0, step: 1, value: cfg.rf, title: 'Resistência de falta (Ω)', 'aria-label': 'Resistência de falta em ohms', style: { width: '5.5em' } });
      rf.addEventListener('change', () => { cfg.rf = Math.max(0, Number(rf.value) || 0); });
      const lf = app.result && !app.result.idle && !app.result.test ? app.result.snaps.find((sn) => sn.fault) : null;
      const seg = lf && lf.fault.spec.kind === 'segment' ? lf.fault.spec.seg : (app.sel && app.sel.type === 'seg' ? app.sel.id : null);
      tb.append(typeSel, el('label', { class: 'field-inline', for: 'faultRf' }, 'Rf (Ω)', rf), sep(), protMenu(), sep(), regimeMenu(cfg, seg, () => { if (lf) app.rerun(); }));
    } else tb.append(protMenu());
    const hint = { fault: 'Clique no ponto do trecho onde quer a falta.', switch: 'Clique em um religador para abrir ou fechar, ou no barramento de uma SE para tirá-la de serviço.', stuck: 'Clique em um religador para travar o disjuntor e depois insira uma falta.' }[app.tool];
    tb.append(el('span', { class: 'small muted tb-hint', text: hint }));
  }

  const panelVisible = () => (app.mode === 'base' || app.mode === 'manual') && app.panelOpen && app.hasSim();

  function renderMain() {
    const page = app.mode === 'config' || app.mode === 'tutorial';
    $('stage').hidden = page;
    $('page').hidden = !page;
    const side = $('side');
    side.hidden = page || !panelVisible();
    side.classList.toggle('collapsed', app.panelCollapsed);
    $('layout').classList.toggle('with-side', !side.hidden && !app.panelCollapsed);
    $('layout').classList.toggle('with-rail', !side.hidden && app.panelCollapsed);
  }

  let lastInfoTab = null;
  function renderSide() {
    const side = $('side');
    if (side.hidden) return;
    const head = $('sideHead');
    head.innerHTML = '';
    const toggle = el('button', { type: 'button', class: 'btn icon side-toggle', title: app.panelCollapsed ? 'Abrir o painel' : 'Recolher o painel', 'aria-label': app.panelCollapsed ? 'Abrir o painel de informações técnicas' : 'Recolher o painel de informações técnicas', 'aria-expanded': app.panelCollapsed ? 'false' : 'true', onclick: () => app.togglePanel() });
    toggle.innerHTML = app.panelCollapsed ? '<svg viewBox="0 0 16 16"><path d="M10.5 2 4.5 8l6 6 1.4-1.4L7.3 8l4.6-4.6z"/></svg>' : '<svg viewBox="0 0 16 16"><path d="M5.5 2 4.1 3.4 8.7 8l-4.6 4.6L5.5 14l6-6z"/></svg>';
    head.append(el('span', { class: 'side-title', text: 'Informações técnicas' }), toggle);
    const nav = $('infoTabs');
    const box = $('infoPanel');
    nav.innerHTML = '';
    if (app.panelCollapsed) { box.innerHTML = ''; return; }
    SH.ui.panels.INFO_TABS.forEach((t) => nav.append(el('button', {
      type: 'button', role: 'tab', 'aria-selected': app.infoTab === t.id ? 'true' : 'false', onclick: () => app.setInfoTab(t.id),
    }, t.label)));
    const keep = lastInfoTab === app.infoTab ? box.scrollTop : 0;
    box.innerHTML = '';
    try {
      SH.ui.panels.INFO[app.infoTab](app, box);
    } catch (e) {
      box.append(el('p', { class: 'callout warn', text: `Erro ao montar o painel: ${e.message}` }));
      console.error(e);
    }
    box.scrollTop = keep;
    lastInfoTab = app.infoTab;
  }

  function renderPage() {
    const page = $('page');
    if (page.hidden) return;
    const keep = page.dataset.mode === app.mode ? page.scrollTop : 0;
    page.innerHTML = '';
    page.dataset.mode = app.mode;
    try {
      (app.mode === 'config' ? SH.ui.panels.pageConfig : SH.ui.panels.pageTutorial)(app, page);
    } catch (e) {
      page.append(el('p', { class: 'callout warn', text: `Erro ao montar a página: ${e.message}` }));
      console.error(e);
    }
    page.scrollTop = keep;
  }

  app.renderPanel = () => {
    renderSide();
    renderPage();
    SH.ui.windows.refresh();
  };
  app.renderAll = () => {
    renderModeTabs();
    renderToolbar();
    renderMain();
    app.renderPanel();
  };

  app.highlightLog = () => {
    const list = $('eventList');
    if (!list || !app.result) return;
    list.querySelectorAll('li').forEach((li) => {
      const t = Number(li.dataset.t);
      li.classList.toggle('future', t > app.pt + 1e-9);
    });
  };

  // ------------------------------------------------------------- legenda
  function renderLegend() {
    const lg = $('legend');
    lg.innerHTML = '';
    const item = (...c) => el('span', {}, ...c);
    lg.append(
      item(el('span', { class: 'sw-dot', style: { background: 'var(--closed)' } }), 'fechado'),
      item(el('span', { class: 'sw-dot', style: { background: 'var(--open)' } }), 'aberto'),
      ...Object.values(app.model.sources).map((s) => item(el('span', { class: 'ln', style: { background: SH.ui.srcVar(s.color) } }), s.name.replace(/^SE /, ''))),
      item(el('span', { class: 'ln dash' }), 'sem tensão'),
      item(el('span', { class: 'ln', style: { background: 'var(--fault)' } }), 'corrente de falta'),
      item(el('span', { class: 'ln', style: { background: 'var(--goose-sl)' } }), 'GOOSE bloqueio'),
      item(el('span', { class: 'ln', style: { background: 'var(--goose-bf)' } }), 'GOOSE 50BF'),
    );
    const cur = el('input', { type: 'checkbox', id: 'showCur', checked: app.showCurrents ? true : null });
    cur.addEventListener('change', () => app.setShowCurrents(cur.checked));
    lg.append(el('label', { class: 'switch legend-sw', for: 'showCur' }, cur, 'Correntes nos trechos'));
  }

  // ------------------------------------------------------------- reprodução
  const clockText = () => `t = ${app.pt < 10 ? fmt.num(app.pt, 3) : fmt.num(app.pt, 2)} s`;
  function togglePlay() {
    if (!player.res || player.res.idle) return;
    if (player.playing) { player.playing = false; } else {
      if (app.pt >= player.endT()) player.seek(0);
      player.playing = true;
      player.hold = 0.3;
    }
    setPlayIcon();
    renderSide();
  }

  const player = {
    res: null, idx: 0, playing: false, hold: 0, logPtr: 0, goosePtr: 0, lastTs: 0,
    load(res, autoplay, keepStart) {
      app.result = res;
      this.res = res;
      this.idx = 0;
      app.pt = 0;
      this.logPtr = 0;
      this.goosePtr = 0;
      this.hold = autoplay ? 0.6 : 0;
      app.diagram.clearGoose();
      app.diagram.render(res.snaps[0]);
      this.playing = !!autoplay && res.snaps.length > 1;
      if (!this.playing && !res.idle && !keepStart) this.toEnd();
      setPlayIcon();
      this.frame(true);
    },
    endT() { return Math.max(this.res.snaps[this.res.snaps.length - 1].t, this.res.endTime || 0); },
    atEnd() { return this.idx >= this.res.snaps.length - 1; },
    toEnd() {
      this.idx = this.res.snaps.length - 1;
      app.pt = Math.max(app.pt, this.endT());
      this.logPtr = this.res.log.length;
      this.goosePtr = this.res.goose.length;
      this.playing = false;
      setPlayIcon();
      app.diagram.render(this.res.snaps[this.idx]);
      this.frame(true);
      renderSide();
    },
    seek(t) {
      this.playing = false;
      setPlayIcon();
      app.pt = t;
      let i = 0;
      while (i + 1 < this.res.snaps.length && this.res.snaps[i + 1].t <= t + 1e-9) i++;
      this.idx = i;
      // no instante zero os eventos ficam para o play (o GOOSE enviado em t = 0 também anima)
      this.logPtr = t <= 1e-9 ? 0 : this.res.log.findIndex((e) => e.t > t);
      if (this.logPtr < 0) this.logPtr = this.res.log.length;
      this.goosePtr = t <= 1e-9 ? 0 : this.res.goose.findIndex((g) => g.tSend > t);
      if (this.goosePtr < 0) this.goosePtr = this.res.goose.length;
      app.diagram.clearGoose();
      app.diagram.render(this.res.snaps[i]);
      this.frame(true);
      renderSide();
    },
    step(dt) {
      // 1x: câmera lenta nos transitórios de milissegundos (0,25 s simulado por
      // segundo) e avanço rápido nos tempos mortos (6 s por segundo), com uma
      // pausa curta em cada evento. As outras velocidades multiplicam essa base.
      const k = app.speed;
      if (app.prefs.timing === 'real') { app.pt += dt * k; return; }
      if (this.hold > 0) { this.hold -= dt; return; }
      const snaps = this.res.snaps;
      const next = this.idx + 1 < snaps.length ? snaps[this.idx + 1].t : null;
      let rate = k;
      let hold = 0;
      if (next != null) {
        const gap = next - app.pt;
        rate = (gap > 1.2 ? 6 : 0.25) * k;
        hold = 0.45 / k;
      }
      let np = app.pt + dt * rate;
      if (next != null && np >= next) { np = next; this.hold = hold; }
      app.pt = np;
    },
    frame(force) {
      const res = this.res;
      // efeitos dos eventos atravessados (parado em t = 0, ficam para o play)
      const atStart = force && app.pt <= 1e-9 && !this.playing;
      while (!atStart && this.logPtr < res.log.length && res.log[this.logPtr].t <= app.pt + 1e-9) {
        const e = res.log[this.logPtr++];
        if (force || !e.dev) continue;
        if (e.cat === 'trip') app.diagram.flash(e.dev);
        else if (e.cat === 'disjuntor') app.diagram.flash(e.dev, /fechou/.test(e.text) ? 'close' : /abriu/.test(e.text) ? 'open' : null);
        else if (e.cat === 'sra' && /^(Abrir|Fechar|Religar)\b/.test(e.text)) {
          // comando do SRA: parte do relé que detectou a falta (o primeiro a dar trip)
          const src = res.log.find((x) => x.cat === 'trip' && x.dev && x.el !== 'REMTRIP');
          app.diagram.command(e.dev, /^Abrir/.test(e.text) ? 'open' : 'close', src ? src.dev : null, Math.max(250, 900 / app.speed));
        }
      }
      while (!atStart && this.goosePtr < res.goose.length && res.goose[this.goosePtr].tSend <= app.pt + 1e-9) {
        const g = res.goose[this.goosePtr++];
        if (!force) app.diagram.goose(g, Math.max(250, 900 / app.speed));
      }
      let changed = false;
      while (this.idx + 1 < res.snaps.length && res.snaps[this.idx + 1].t <= app.pt + 1e-9) { this.idx++; changed = true; }
      if (changed) app.diagram.render(res.snaps[this.idx]);
      if (this.idx >= res.snaps.length - 1 && app.pt >= this.endT()) { if (this.playing) { this.playing = false; setPlayIcon(); } }
      const clock = $('clock');
      if (clock) clock.textContent = clockText();
      app.diagram.updateCountdowns(res.snaps[this.idx], app.pt);
      if (changed && !force) {
        renderSide();
        SH.ui.windows.refresh(true);
      }
      app.highlightLog();
    },
  };
  app.seek = (t) => player.seek(t);

  function setPlayIcon() {
    const b = $('btnPlay');
    if (!b) return;
    b.innerHTML = player.playing ? ICON.pause : ICON.play;
    // destaca o play enquanto a simulação espera para começar
    b.classList.toggle('attn', !player.playing && app.hasSim() && app.pt <= 1e-9);
  }

  function loop(ts) {
    const dt = player.lastTs ? Math.min(0.1, (ts - player.lastTs) / 1000) : 0;
    player.lastTs = ts;
    if (player.res && player.playing) {
      player.step(dt);
      player.frame(false);
    }
    requestAnimationFrame(loop);
  }

  // ------------------------------------------------------------- exportar PNG
  function exportPng() {
    const css = (n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
    const legend = [
      { kind: 'box', color: css('--closed'), text: 'fechado' },
      { kind: 'box', color: css('--open'), text: 'aberto' },
      ...Object.values(app.model.sources).map((s) => ({ kind: 'line', color: css(`--src-${s.color}`), text: s.name.replace(/^SE /, '') })),
      { kind: 'line', color: css('--fault'), text: 'corrente de falta' },
    ];
    const res = app.result;
    const what = res && !res.idle ? (res.test ? `ensaio: ${res.test.title}` : `esquema ${app.schemeLabel()}`) : 'operação normal';
    const caption = `Aquiraz Self-Healing · t = ${fmt.num(app.pt, 3)} s · ${what}`;
    const stamp = `t${fmt.num(app.pt, 2).replace(',', '_')}s`;
    SH.ui.exportDiagramPng($('diagram'), { filename: `aquiraz-diagrama-${stamp}.png`, legend, caption })
      .catch((e) => console.error('exportar PNG', e));
  }

  // ------------------------------------------------------------- tema
  const THEME_KEY = 'aqz-sh-theme';
  const sysDark = () => !!(window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
  const effTheme = () => document.documentElement.dataset.theme || (sysDark() ? 'dark' : 'light');
  function paintThemeBtn() {
    const b = $('btnTheme');
    const dark = effTheme() === 'dark';
    b.setAttribute('aria-checked', dark ? 'true' : 'false');
    b.title = dark ? 'Tema escuro (clique para o claro)' : 'Tema claro (clique para o escuro)';
  }
  function initTheme() {
    const saved = SH.ui.storeGet(THEME_KEY, null);
    if (saved === 'light' || saved === 'dark') document.documentElement.dataset.theme = saved;
    paintThemeBtn();
    $('btnTheme').addEventListener('click', () => {
      const next = effTheme() === 'dark' ? 'light' : 'dark';
      document.documentElement.dataset.theme = next;
      SH.ui.storeSet(THEME_KEY, next);
      paintThemeBtn();
    });
  }

  // ------------------------------------------------------------- preferências
  // idioma, unidades, tamanho das fontes e ritmo da reprodução
  const PREF_KEY = 'aqz-sh-prefs';
  const PREF_DEFAULTS = { lang: 'pt', units: 'auto', uiFont: 'md', dgFont: 'md', timing: 'didactic' };
  app.prefs = Object.assign({}, PREF_DEFAULTS);
  function applyPrefs() {
    const p = app.prefs;
    const root = document.documentElement;
    root.dataset.uiFont = p.uiFont;
    root.dataset.dgFont = p.dgFont;
    if (SH.i18n) SH.i18n.configure({ lang: p.lang, units: p.units });
    const sel = $('langSel');
    if (sel) sel.value = p.lang;
  }
  app.setPref = (k, v) => {
    app.prefs[k] = v;
    SH.ui.storeSet(PREF_KEY, app.prefs);
    applyPrefs();
    if (k === 'timing') player.hold = 0;
    app.renderAll();
    SH.ui.windows.refresh();
  };
  function tccHref() {
    const rel = 'fontes/' + encodeURIComponent('TCC_MarioSergio_2015_pós defesa (revisão 3).pdf');
    const local = location.protocol === 'file:' || /github\.io$|^localhost$|^127\./.test(location.hostname);
    return local ? rel : `https://douglas-fdbs.github.io/Web-based-Self-Healing-Simulator/${rel}`;
  }

  // ------------------------------------------------------------- inicialização
  function init() {
    loadOptions();
    initTheme();
    Object.assign(app.prefs, SH.ui.storeGet(PREF_KEY, {}) || {});
    applyPrefs();
    $('langSel').addEventListener('change', (e) => app.setPref('lang', e.target.value));
    $('lnkTcc').href = tccHref();
    $('btnHelp').addEventListener('click', () => SH.ui.tour && SH.ui.tour.welcome(app, true));
    app.speed = Number(SH.ui.storeGet('aqz-sh-speed', 1)) || 1;
    if (!(app.speed >= 0.25 && app.speed <= 5)) app.speed = 1;
    $('btnPng').addEventListener('click', () => exportPng());
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && SH.ui.windows.closeTop()) return;
      if (e.target.closest('input, select, textarea, button')) return;
      if (e.code === 'Space') { e.preventDefault(); togglePlay(); }
      if (e.key === 'Escape') {
        if (app.mode === 'config' || app.mode === 'tutorial') app.setMode(app.lastMain);
        else app.select(null);
      }
    });
    app.settingsSet = SH.ui.storeGet('aqz-sh-set', 'base') || 'base';
    loadScenario('tcc2015');
    app.renderAll();
    requestAnimationFrame(loop);
    if (SH.ui.tour) SH.ui.tour.autoStart(app);
    window.AQZ = app; // acesso pelo console do navegador
  }

  init();
})();
