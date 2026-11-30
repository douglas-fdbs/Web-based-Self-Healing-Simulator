/*
 * Junta as coletas (UI e Node) e os textos usados só na exportação em
 * tools/i18n/keys.json, a lista numerada de modelos a traduzir.
 *   node tools/i18n-keys.js coleta-ui.json coleta-node.json
 */
'use strict';
const fs = require('node:fs');
const path = require('node:path');
require(path.join(__dirname, '..', 'assets', 'js', 'ui', 'i18n.js'));
const I = globalThis.SH.i18n;
const EXTRA = [
  'REDE COMPACTA 15 kV', 'SRA', 'Resumo da falta', 'Correntes de curto no ponto (A)', 'Tipo', 'Corrente calculada (A)', 'Simulada', 'Eventos', 't (s)', 't desde a falta (s)',
  'Categoria', 'Dispositivo', 'Descrição', 'resumo', 'eventos', 'curtos no ponto', 'reles do caminho', 'mensagens GOOSE', 'recomposicao', 'trechos ao final', 'coordenograma fase',
  'coordenograma neutro', 'diagrama de tempos', 'diagrama final', 'leiame', 'Item', 'Valor', 'Relé', 'Ciclo', 'Curva', 'Dial', 'Pickup fase (A)', '50 fase (A)', 'Atraso do 50 (ms)',
  'Pickup neutro (A)', '50N (A)', 'Múltiplo (fase)', 'Tempo fase (ms)', 'Tempo neutro (ms)', 'Partiu', 'Trip (s)', 'Elemento', 'De', 'Para', 'Dataset', 'Status', 'Latência (ms)',
  'Trecho', 'Suprimento', 'Corrente (A)', 'Ampacidade (A)', 'Ocupação (%)', 'Aquiraz Self-Healing: resultados da simulação', 'Arquivos',
  'Tabelas CSV abrem em planilhas; as figuras estão em SVG (vetorial) e PNG.', 'O diagrama unifilar mostra o fim da simulação. Os tempos são os do estudo (TCC de Rodrigues, 2015).',
  'resumo.json traz os mesmos dados em formato para programas, com o texto original dos eventos.', 'Simulador', 'Gerado em', 'Esquema', 'Conjunto de ajustes', 'Self-healing', 'ligado',
  'desligado', 'Tipo de falta', 'Regime', 'temporária', 'permanente', 'Local', 'Alimentador', 'Resistência de falta (Ω)', 'Corrente de fase (A)', 'Corrente residual 3I0 (A)', 'Alimentada por',
  'Primeiro trip', 'Tempo do primeiro trip (s)', 'Carga sem suprimento ao final (A)', 'Carga suprida ao final (A)', 'sim', 'não', 'perdida', 'entregue', 'sem tensão', 'sem falta',
  'Tema escuro (clique para o claro)', 'ensaio: {0}', 'fechado', 'aberto', 'corrente de falta', 'operação normal', 'esquema {0}', 'Aquiraz Self-Healing · t = {0} s · {1}', 'Ajustes do estudo (base)', 'Aquiraz Self-Healing',
  // coordenograma do alimentador: variantes que só aparecem no modo neutro ou em faltas fase-terra
  'Ref. FT', 't (Ref. FT)', 'Referência plotada: Ref. FT = {0} A.', 'Ref. {0}', 't (Ref. {0})', 'Referência plotada: Ref. {0} = {1} A.',
  'Em Ref. FT = {0} A: retaguarda {1} apresenta Δt = {2} ms pelas curvas.', 'Em Ref. FT = {0} A: retaguarda {1} apresenta Δt = {2} ms (margem estreita sem GOOSE SL).',
  'Em Ref. {0} = {1} A: retaguarda {2} apresenta Δt = {3} ms pelas curvas.', 'Em Ref. {0} = {1} A: retaguarda {2} apresenta Δt = {3} ms (margem estreita sem GOOSE SL).',
  'Em Icc (FT) = {0} A: retaguarda {1} apresenta Δt = {2} ms pelas curvas.', 'Em Icc (FTm) = {0} A: retaguarda {1} apresenta Δt = {2} ms pelas curvas.',
  'Em Icc (FTm) = {0} A: retaguarda {1} apresenta Δt = {2} ms (margem estreita sem GOOSE SL).', 'Atuação: {0} ({1} s)', '{0} (NA)', '{0} (NA), {1} (NA)',
  // falha de disjuntor pelo menu Proteção: variantes com tempo em segundos
  'Trip remoto por {0} (retaguarda prevista no esquema): {1} em {2} ms.', 'Trip remoto por {0} (retaguarda prevista no esquema): {1} em {2} s.',
  'falha {0} ({1} s)',
  // rótulos das animações do diagrama (GOOSE, comandos do SRA, mudança de estado)
  'SL = {0} (bloqueio) · {1} ms', 'SL = {0} · {1} ms', '{0}: trip remoto · {1} ms', 'SL = {0} (bloqueio) · perdida', 'SL = {0} · perdida', '{0}: trip remoto · perdida', 'SRA: abrir', 'SRA: fechar', 'abriu', 'fechou', 'deu trip pelo {0} em {1} s, mas o disjuntor não abriu ({2} = {3}): falha de disjuntor simulada.',
];
const UNIT = '(?:A|ms|s|pu|Ω|kV|MVA|km|m|mm|%|x|kA|Hz|V|°)';
function trivial(t) {
  let s = t.replace(/\{\d+\}/g, '').replace(new RegExp(`\\b${UNIT}\\b`, 'g'), '').replace(/[\s\W_]+/g, '');
  if (!s) return true;
  return !/[a-zà-ÿ]/.test(s) && s.length <= 12;
}
const seen = new Map();
const addSample = (sample) => {
  const parts = sample.length > 60 ? I.sentences(sample) : [sample];
  const list = parts.length > 1 ? parts : [sample];
  list.forEach((x) => { const t = I.template(x).tpl; if (!seen.has(t)) seen.set(t, x); });
};
process.argv.slice(2).filter((f) => !f.startsWith('--')).forEach((f) => JSON.parse(fs.readFileSync(f, 'utf8')).filter((x) => !x.src || x.src === 'ui' || x.src === 'log').forEach((x) => addSample(x.sample)));
const keys = [...seen.keys()].filter((k) => !trivial(k));
EXTRA.forEach((e) => { const t = e.includes('{') ? e : I.template(e).tpl; if (!keys.includes(t)) keys.push(t); });
keys.sort((a, b) => a.length - b.length || a.localeCompare(b, 'pt'));
// Sem --keep, os modelos que não aparecem mais são removidos e os arquivos
// de tradução (tools/i18n/*.txt) são renumerados pelo texto do modelo.
const out = path.join(__dirname, 'i18n', 'keys.json');
let old = [];
try { old = JSON.parse(fs.readFileSync(out, 'utf8')); } catch (e) { /* primeira vez */ }
const keep = process.argv.includes('--keep');
const live = new Set(keys);
const merged = (keep ? old : old.filter((k) => live.has(k))).concat(keys.filter((k) => !old.includes(k)));
const idx = new Map(merged.map((k, i) => [k, i]));
fs.readdirSync(path.join(__dirname, 'i18n')).filter((f) => f.endsWith('.txt')).forEach((f) => {
  const file = path.join(__dirname, 'i18n', f);
  const lines = fs.readFileSync(file, 'utf8').split(/\r?\n/).map((line) => {
    const m = line.match(/^(\d+)\t(.*)$/);
    if (!m) return line;
    const k = old[Number(m[1])];
    return k != null && idx.has(k) ? `${idx.get(k)}\t${m[2]}` : null;
  }).filter((l) => l != null);
  fs.writeFileSync(file, lines.join('\n'));
});
fs.writeFileSync(out, JSON.stringify(merged, null, 0).replace(/","/g, '",\n"'));
console.log(`${merged.length} modelos (${merged.length - old.filter((k) => idx.has(k)).length} novos, ${old.length - old.filter((k) => idx.has(k)).length} removidos)`);
