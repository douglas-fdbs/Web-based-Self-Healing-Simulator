/*
 * Monta assets/js/i18n/<idioma>.js a partir de tools/i18n/keys.json (modelos em
 * português, numerados a partir de 0) e de tools/i18n/<idioma>.txt (uma linha
 * por tradução: "número<TAB>texto"). Confere se cada tradução tem os mesmos
 * marcadores {n} do original.
 *   node tools/i18n-build.js en es de zh
 */
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const dir = path.join(__dirname, 'i18n');
const keys = JSON.parse(fs.readFileSync(path.join(dir, 'keys.json'), 'utf8'));
const ph = (s) => (s.match(/\{\d+\}/g) || []).sort().join(',');
let bad = 0;
for (const lang of process.argv.slice(2)) {
  const file = path.join(dir, `${lang}.txt`);
  const dict = {};
  fs.readFileSync(file, 'utf8').split(/\r?\n/).forEach((line, ln) => {
    if (!line.trim() || line.startsWith('#')) return;
    const e = line.match(/^E\t([^\t]+)\t(.*)$/);
    if (e) { dict[e[1]] = e[2]; return; }
    const m = line.match(/^(\d+)\t(.*)$/);
    if (!m) { console.error(`${lang}.txt:${ln + 1}: linha sem número`); bad++; return; }
    const k = keys[Number(m[1])];
    if (k == null) { console.error(`${lang}.txt:${ln + 1}: número ${m[1]} fora da lista`); bad++; return; }
    const v = m[2].replace(/\\n/g, '\n');
    if (ph(k) !== ph(v)) { console.error(`${lang}.txt:${ln + 1}: marcadores diferentes\n  pt: ${k}\n  ${lang}: ${v}`); bad++; return; }
    dict[k] = v;
  });
  const body = Object.entries(dict).map(([k, v]) => `  ${JSON.stringify(k)}: ${JSON.stringify(v)},`).join('\n');
  const js = `/* Dicionário ${lang}: modelo em português -> tradução. Gerado por tools/i18n-build.js; edite tools/i18n/${lang}.txt. */\n(function (g) {\n  const SH = g.SH || (g.SH = {});\n  if (!SH.i18n) return;\n  SH.i18n.add('${lang}', {\n${body}\n  });\n})(typeof window !== 'undefined' ? window : globalThis);\n`;
  fs.writeFileSync(path.join(__dirname, '..', 'assets', 'js', 'i18n', `${lang}.js`), js);
  console.log(`${lang}: ${Object.keys(dict).length} de ${keys.length} modelos`);
}
process.exitCode = bad ? 1 : 0;
