/*
 * Coleta os modelos de texto da interface no navegador (Playwright), passando
 * por todas as telas, casos, janelas, tutoriais e pelo tutorial guiado.
 *   node tools/i18n-harvest-ui.js > /tmp/i18n-ui.json
 */
'use strict';
const path = require('node:path');
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  const errs = [];
  p.on('pageerror', (e) => errs.push(e.message));
  const url = 'file://' + path.join(__dirname, '..', 'index.html') + '?i18n-collect&notour';
  await p.goto(url);
  const ev = (fn, arg) => p.evaluate(fn, arg);
  const pause = (ms = 60) => p.waitForTimeout(ms);
  // casos, abas e instantes
  const cases = await ev(() => SH.labs.examples.map((e) => e.id));
  for (const id of cases) {
    await ev((cid) => { AQZ.setMode('base'); AQZ.runExample(SH.labs.examples.find((e) => e.id === cid)); }, id);
    const times = await ev(() => [...new Set(AQZ.result.log.map((e) => e.t))]);
    for (const t of times.filter((_, i) => i % 2 === 0).concat([times[times.length - 1] + 1])) {
      await ev((tt) => AQZ.seek(tt), t);
      for (const tab of ['passos', 'falta', 'trecho']) { await ev((tb) => AQZ.setInfoTab(tb), tab); }
    }
    await ev(() => { AQZ.logOpen = true; AQZ.logMinor = true; AQZ.setInfoTab('passos'); AQZ.logMinor = false; AQZ.logHidePick = true; AQZ.renderPanel(); AQZ.logHidePick = false; });
    await ev(() => { AQZ.curveMode = 'path'; AQZ.chartKind = 'ground'; AQZ.setInfoTab('falta'); AQZ.curveMode = 'relay'; AQZ.chartKind = null; });
  }
  // menus da barra (Proteção e regime), falha de disjuntor pelo menu e faltas temporárias
  const openMenus = async () => { for (let k = 0; k < 2; k++) { await p.click(`.tb-menu-btn >> nth=${k}`).catch(() => {}); await pause(40); await p.mouse.click(2, 2); } };
  for (const id of cases) { await ev((cid) => { AQZ.setMode('base'); AQZ.runExample(SH.labs.examples.find((e) => e.id === cid)); }, id); await openMenus(); }
  for (const tmp of [1, 2, 3]) { await ev((n) => { AQZ.baseCfg.temporary = n; AQZ.setMode('base'); AQZ.runExample(SH.labs.examples[0]); AQZ.seek(1e6); AQZ.setInfoTab('passos'); }, tmp); await openMenus(); }
  await ev(() => { AQZ.baseCfg.temporary = 0; AQZ.options.bfSim = true; AQZ.runExample(SH.labs.examples[0]); AQZ.seek(1e6); ['passos', 'falta', 'trecho'].forEach((t) => AQZ.setInfoTab(t)); });
  await openMenus();
  await ev(() => { AQZ.options.bfSim = false; AQZ.runExample(SH.labs.examples[0]); AQZ.seek(1e6); AQZ.coordKind = 'ground'; AQZ.setInfoTab('trecho'); AQZ.coordKind = null; AQZ.openWin('curva'); });
  await ev(() => { AQZ.setMode('manual'); AQZ.reset(); AQZ.setTool('fault'); }); await openMenus();
  await ev((cid) => { AQZ.setMode('base'); AQZ.runExample(SH.labs.examples.find((e) => e.id === cid)); AQZ.seek(1e6); }, cases[cases.length - 1]);
  // seleção de elementos (trecho, religador, barramento)
  const els = await ev(() => ({ segs: Object.keys(AQZ.model.segments), sws: Object.keys(AQZ.model.switches), nodes: Object.keys(AQZ.model.nodes) }));
  for (const id of els.segs) await ev((i) => { AQZ.select({ type: 'seg', id: i, x: 0.5 }); AQZ.setInfoTab('trecho'); }, id);
  for (const id of els.sws) await ev((i) => { AQZ.select({ type: 'sw', id: i }); AQZ.setInfoTab('trecho'); }, id);
  for (const id of els.nodes) await ev((i) => { AQZ.select({ type: 'bus', id: i }); AQZ.setInfoTab('trecho'); }, id);
  // faltas manuais em esquemas diferentes
  for (const scheme of ['conv', 'iec']) {
    await ev((s) => AQZ.setScheme(s), scheme);
    for (const type of ['3F', '2F', 'FT', 'FTm']) {
      for (const seg of ['T1', 'T9', 'T12', 'T16']) {
        await ev(([s, ty]) => { AQZ.setMode('manual'); AQZ.applyFault({ kind: 'segment', seg: s, x: 0.05, type: ty, rf: 0 }, ty === '2F'); AQZ.seek(1e6); ['passos', 'falta', 'trecho'].forEach((t) => AQZ.setInfoTab(t)); }, [seg, type]);
      }
    }
    await ev(() => { AQZ.setStuck && AQZ.setStuck('RS4', true); AQZ.applyFault({ kind: 'segment', seg: 'T9', x: 0.05, type: '3F', rf: 0 }, false); AQZ.seek(1e6); ['passos', 'falta', 'trecho'].forEach((t) => AQZ.setInfoTab(t)); AQZ.setStuck && AQZ.setStuck('RS4', false); });
    await ev(() => { AQZ.sourceLoss && AQZ.sourceLoss('ESB'); AQZ.seek(1e6); ['passos', 'falta', 'trecho'].forEach((t) => AQZ.setInfoTab(t)); });
    await ev(() => { AQZ.applyFault({ kind: 'bus', node: Object.keys(AQZ.model.nodes).find((n) => AQZ.busProtected(n)), type: '3F', rf: 0 }, false); AQZ.seek(1e6); ['passos', 'falta', 'trecho'].forEach((t) => AQZ.setInfoTab(t)); });
  }
  // ferramentas da inserção manual, toasts e dicas do diagrama
  for (const tool of ['fault', 'switch', 'stuck']) await ev((t) => { AQZ.reset(); AQZ.setMode('manual'); AQZ.setTool(t); }, tool);
  const box = await p.locator('#diagram').boundingBox();
  for (let i = 0; i < 46; i++) for (let j = 0; j < 22; j++) { await p.mouse.move(box.x + (box.width * i) / 45, box.y + (box.height * j) / 21); }
  await p.mouse.click(box.x + 5, box.y + 5); await pause();
  await p.click('.speed-btn').catch(() => {}); await pause(); await p.keyboard.press('Escape');
  // janelas
  await ev(() => { AQZ.setMode('base'); AQZ.runExample(SH.labs.examples[0]); AQZ.seek(1e6); });
  for (const w of ['tempos', 'goose', 'ajustes', 'carga', 'criterios', 'oc', 'datasets', 'curvas', 'parametros', 'tab47', 'tab48', 'fontes', 'ensaios']) {
    await ev((id) => AQZ.openWin(id), w);
    await pause(30);
  }
  await ev(() => { AQZ.timingMode = 'completo'; AQZ.openWin('tempos'); AQZ.timingMode = 'transitorio'; });
  for (const r of await ev(() => Object.keys(AQZ.model.relays))) await ev((id) => { AQZ.editRelay = id; AQZ.openWin('ajustes'); AQZ.renderPanel(); }, r);
  await ev(() => { AQZ.critAll = true; AQZ.openWin('criterios'); AQZ.renderPanel(); AQZ.critAll = false; });
  for (const fig of ['path', '21I7', '21I6', '21I5', '21I4', 'bus']) await ev((f) => { AQZ.coordFig = f; AQZ.openWin('coord'); AQZ.renderPanel(); }, fig);
  // ensaios de laboratório
  for (const id of await ev(() => SH.labs.tests.map((t) => t.id))) {
    await ev((tid) => { AQZ.runTest(SH.labs.tests.find((t) => t.id === tid)); AQZ.seek(1e6); AQZ.openWin('ensaio'); ['passos', 'falta', 'trecho'].forEach((t) => AQZ.setInfoTab(t)); }, id);
  }
  // configurações (variações) e tutoriais
  for (const sch of ['conv', 'iec']) await ev((s) => { AQZ.setScheme(s); AQZ.setMode('config'); }, sch);
  await ev(() => { AQZ.options.sl = true; AQZ.options.bf = false; AQZ.optionsChanged(); AQZ.setMode('config'); });
  for (const set of await ev(() => Object.keys(AQZ.model.scn.settingsSets || {}))) await ev((s) => { AQZ.setSettingsSet(s); AQZ.setMode('config'); AQZ.openWin('ajustes'); }, set);
  await ev(() => { AQZ.setSettingsSet('base'); AQZ.setPref('timing', 'real'); AQZ.setMode('config'); AQZ.setPref('timing', 'didactic'); });
  for (const t of await ev(() => SH.guide.topics.map((x) => x.id))) await ev((id) => { AQZ.tutorialTopic = id; AQZ.setMode('tutorial'); }, t);
  // tutorial guiado (todos os passos)
  await ev(() => { AQZ.reset(); AQZ.setMode('manual'); SH.ui.tour.welcome(AQZ); });
  await pause(50);
  await ev(() => SH.ui.tour.start(AQZ));
  for (let i = 0; i < 40; i++) { const n = await p.locator('.tour-pop .btn.primary').count(); if (!n) break; await p.click('.tour-pop .btn.primary'); await pause(40); }
  const out = await ev(() => SH.i18n.collected());
  process.stdout.write(JSON.stringify(out.map(([tpl, sample]) => ({ tpl, sample, src: 'ui' })), null, 1));
  if (errs.length) console.error('ERROS', errs);
  await b.close();
})();
