/*
 * Tradutor da interface: modelos, números, unidades e dicionários.
 *   node --test tests/
 */
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
require(path.join(root, 'assets', 'js', 'ui', 'i18n.js'));
['en', 'es', 'de', 'zh'].forEach((l) => require(path.join(root, 'assets', 'js', 'i18n', `${l}.js`)));
const I = globalThis.SH.i18n;

test('modelo separa números, identificadores, listas e entidades', () => {
  const t = I.template('Falta permanente Trifásica (3F) no trecho T1 (50% do comprimento): I = 4153 A, alimentada pela SE Aquiraz (AQZ).');
  assert.equal(t.tpl, 'Falta permanente {0} no trecho {1} ({2} do comprimento): I = {3} A, alimentada pela {4}.');
  assert.deepEqual(t.vals, ['Trifásica (3F)', 'T1', '50%', '4153', 'SE Aquiraz (AQZ)']);
  assert.equal(I.template('Chaves: 21I7, RS1').tpl, 'Chaves: {0}');
  assert.equal(I.template('Tab. 4.7').tpl, 'Tab. {0}');
});

test('inglês: tradução, separador decimal e unidades inglesas automáticas', () => {
  I.configure({ lang: 'en', units: 'auto' });
  assert.equal(I.t('Extensão do trecho'), 'Section length');
  assert.equal(I.t('0,3253 + j0,9534 pu'), '0.3253 + j0.9534 pu');
  assert.equal(I.t('4.153 A'), '4,153 A');
  assert.equal(I.t('5.040 m'), '3.13 mi');
  assert.equal(I.t('Dab = 1,20 m'), 'Dab = 3.94 ft');
  assert.equal(I.t('seção 5.7.3'), 'seção 5.7.3');
  I.configure({ lang: 'en', units: 'm' });
  assert.equal(I.t('1,19 km'), '1,190 m');
});

test('português com quilômetros e alemão com recurso ao inglês', () => {
  I.configure({ lang: 'pt', units: 'km' });
  assert.equal(I.t('5.040 m'), '5,04 km');
  assert.equal(I.t('3 m'), '3 m');
  I.configure({ lang: 'de', units: 'auto' });
  assert.equal(I.t('Faltas base'), 'Basisfehler');
  assert.equal(I.t('Extensão do trecho'), 'Abschnittslänge');
  assert.equal(I.t('Clique no ponto do trecho onde quer a falta.'), 'Click the point of the section where you want the fault.');
  I.configure({ lang: 'pt', units: 'auto' });
});

test('dicionários mantêm os marcadores de cada modelo', () => {
  const ph = (s) => (s.match(/\{\d+\}/g) || []).sort().join(',');
  for (const l of ['en', 'es', 'de', 'zh']) {
    Object.entries(I.DICT[l]).forEach(([k, v]) => assert.equal(ph(k), ph(v), `${l}: ${k}`));
  }
  const keys = JSON.parse(fs.readFileSync(path.join(root, 'tools', 'i18n', 'keys.json'), 'utf8'));
  assert.ok(Object.keys(I.DICT.en).length > keys.length * 0.9, 'inglês cobre mais de 90% dos modelos');
  assert.ok(Object.keys(I.DICT.es).length > keys.length * 0.9, 'espanhol cobre mais de 90% dos modelos');
});
