/*
 * Coleta os modelos de texto (para tradução) das mensagens do motor e dos
 * arquivos de dados, rodando simulações variadas no Node.js.
 *   node tools/i18n-harvest-node.js > /tmp/i18n-node.json
 */
'use strict';
const path = require('node:path');
const root = path.join(__dirname, '..', 'assets', 'js');
['core/complex', 'core/network', 'core/shortcircuit', 'core/protection', 'core/selfhealing', 'core/simulator', 'core/coordination',
  'data/aquiraz_tcc2015', 'data/lab_tests', 'data/guide', 'ui/i18n'].forEach((f) => require(path.join(root, `${f}.js`)));
const SH = globalThis.SH;
const N = SH.network;
const I = SH.i18n;
const model = N.buildModel(SH.scenarios.tcc2015);
const out = new Map();
const addText = (s, src) => {
  if (typeof s !== 'string') return;
  const core = s.trim();
  if (!core || !/[A-Za-zÀ-ÿ]/.test(core)) return;
  const { tpl } = I.template(core);
  if (!out.has(tpl)) out.set(tpl, { sample: core, src });
};
const base = Object.assign({}, SH.simulator.DEFAULTS, { sl: false, bf: false, busInst50: false, sra: true });
const OPTS = [
  base,
  Object.assign({}, base, { sl: true, bf: true, busInst50: true }),
  Object.assign({}, base, { sl: true, bf: true, busInst50: true, slBlocks51: true }),
  Object.assign({}, base, { sl: true, bf: true, busInst50: true, commFail: 'all' }),
  Object.assign({}, base, { sl: true, bf: true, busInst50: true, commFail: 'SL' }),
  Object.assign({}, base, { sl: true, bf: true, busInst50: true, commFail: 'BF', slQuality: false }),
  Object.assign({}, base, { sra: false }),
  Object.assign({}, base, { checkVoltage: true }),
];
const run = (input) => { try { const r = SH.simulator.run(model, input); r.log.forEach((e) => addText(e.text, 'log')); } catch (e) { /* configuração inválida */ } };
const segs = Object.keys(model.segments);
OPTS.forEach((options, oi) => {
  segs.forEach((seg) => [0.05, 0.5, 0.95].forEach((x) => ['3F', '2F', 'FT', 'FTm'].forEach((type) => {
    if (oi > 2 && (x !== 0.05 || type === '2F')) return;
    run({ options, script: [{ t: 0, type: 'fault', spec: { kind: 'segment', seg, x, type, rf: 0 }, temporary: false }] });
  })));
  segs.forEach((seg) => run({ options, script: [{ t: 0, type: 'fault', spec: { kind: 'segment', seg, x: 0.5, type: '3F', rf: 0 }, temporary: true }] }));
});
// barra, perda de fonte, disjuntor travado
OPTS.slice(0, 3).forEach((options) => {
  Object.values(model.nodes).forEach((n) => run({ options, script: [{ t: 0, type: 'fault', spec: { kind: 'bus', node: n.id, type: '3F', rf: 0 } }] }));
  Object.keys(model.sources).forEach((src) => run({ options, script: [{ t: 0, type: 'sourceLoss', source: src }] }));
  Object.keys(model.switches).forEach((sw) => segs.forEach((seg) => run({ options, stuck: [sw], script: [{ t: 0, type: 'fault', spec: { kind: 'segment', seg, x: 0.1, type: '3F', rf: 0 } }] })));
});
// ensaios
SH.labs.tests.forEach((t) => {
  try { const input = SH.labs.buildInput(model, t); input.options = Object.assign({}, base, t.setup.options || {}); run(input); } catch (e) { /* */ }
});
// dados
const walk = (o, src, depth = 0) => {
  if (depth > 8 || o == null) return;
  if (typeof o === 'string') { if (/\s/.test(o) || /[a-zà-ÿ]{3,}/.test(o)) addText(o, src); return; }
  if (Array.isArray(o)) return o.forEach((v) => walk(v, src, depth + 1));
  if (typeof o === 'object') Object.entries(o).forEach(([k, v]) => { if (!['id', 'a', 'b', 'relay', 'dev', 'seg', 'node', 'curve', 'cycle', 'color'].includes(k)) walk(v, src, depth + 1); });
};
walk(SH.scenarios.tcc2015, 'scenario');
walk(SH.labs.tests, 'labs');
walk(SH.labs.examples, 'examples');
walk([SH.labs.CLEAR_NOTE, SH.labs.OVERCURRENT_NOTE], 'labs');
walk(SH.guide, 'guide');
walk(SH.shortcircuit.FAULT_TYPES, 'sc');
walk(SH.protection.CURVES, 'curves');
process.stdout.write(JSON.stringify([...out.entries()].map(([tpl, v]) => ({ tpl, ...v })), null, 1));
