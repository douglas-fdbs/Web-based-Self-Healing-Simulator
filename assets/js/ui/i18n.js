/*
 * Idiomas e unidades da interface.
 *
 * A interface é escrita em português. Este módulo traduz o texto já
 * renderizado (nós de texto e os atributos title, aria-label, placeholder e
 * alt), observando o DOM. Cada texto vira um modelo em que números,
 * identificadores (21I7, T1, 1I+2T) e listas deles são trocados por {0}, {1}...;
 * o modelo é procurado no dicionário do idioma e os valores voltam no lugar,
 * com o separador decimal do idioma e a unidade de comprimento escolhida.
 * Assim o código continua gerando texto em português e os dicionários
 * (assets/js/i18n/*.js) ficam independentes dos valores da simulação.
 *
 * Funciona também no Node.js (só as funções puras), para gerar a lista de
 * modelos a traduzir.
 */
(function (global) {
  'use strict';
  const SH = global.SH || (global.SH = {});

  const LANGS = {
    pt: { name: 'Português', html: 'pt-BR', dec: ',' },
    en: { name: 'English', html: 'en', dec: '.' },
    es: { name: 'Español', html: 'es', dec: ',' },
    de: { name: 'Deutsch', html: 'de', dec: ',' },
    zh: { name: '中文', html: 'zh-CN', dec: '.' },
  };
  const DICT = { en: {}, es: {}, de: {}, zh: {} };
  const state = { lang: 'pt', units: 'auto', collect: null };

  // ---------------------------------------------------------------- modelos
  // valor = palavra com algum dígito, sem pontuação no fim; pode levar a
  // unidade de comprimento (m, km, mm) e formar lista separada por ", ".
  const C = "(?:[A-Za-z0-9+/×%°'_-]|[.,:](?=[A-Za-z0-9]))";
  const TOK = `${C}*\\d${C}*`;
  const VAL = `${TOK}(?:\\s?(?:km|mm|m)(?![\\wÀ-ÿ²³/]))?`;
  // entidades: nomes que aparecem trocados dentro da mesma frase (subestações,
  // tipos de falta) viram valores e são traduzidos à parte
  const ENTITIES = [
    'SE Aquiraz (AQZ)', 'SE Eusébio (ESB)', 'SE Água Fria (AGF)',
    'Fase-terra mínima (FTm, Rc = 100 Ω)', 'Fase-terra franca (FT)', 'Trifásica (3F)', 'Bifásica (2F)',
  ];
  const ENT_SET = new Set(ENTITIES);
  const esc = (x) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const VAL_RE = new RegExp(`${ENTITIES.map(esc).join('|')}|${VAL}(?:, ${VAL})*`, 'g');

  /** Separa o texto em modelo e valores: "Relé 21I7 abriu em 925 ms" -> "Relé {0} abriu em {1} ms". */
  function template(text) {
    const vals = [];
    const tpl = text.replace(VAL_RE, (m) => `{${vals.push(m) - 1}}`);
    return { tpl, vals };
  }

  // ---------------------------------------------------------------- números e unidades
  const PT_NUM = /(?<![\d.,])(?:\d{1,3}(?:\.\d{3})+(?:,\d+)?|\d+,\d+)(?![\d.,])/g;
  const nfPt = (d) => new Intl.NumberFormat('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d });
  const parsePt = (s) => Number(s.replace(/\./g, '').replace(',', '.'));
  const swapSep = (s) => s.replace(PT_NUM, (n) => n.replace(/[.,]/g, (c) => (c === '.' ? ',' : '.')));

  function effUnits() {
    if (state.units === 'auto') return state.lang === 'en' ? 'imp' : null;
    return state.units;
  }

  /** Converte "5.040 m", "1,19 km" ou "305 mm" para a unidade escolhida (texto em formato pt). */
  function convertLength(v, mode) {
    const m = v.match(/^(\d{1,3}(?:\.\d{3})+(?:,\d+)?|\d+(?:,\d+)?)(\s?)(km|mm|m)$/);
    if (!m || !mode) return v;
    const n = parsePt(m[1]);
    const meters = m[3] === 'km' ? n * 1000 : m[3] === 'mm' ? n / 1000 : n;
    const out = (x, d, u) => `${nfPt(d).format(x)} ${u}`;
    if (mode === 'imp') {
      if (m[3] === 'mm') return out(meters * 39.3701, 1, 'in');
      const ft = meters * 3.28084;
      if (meters >= 1609.344) return out(meters / 1609.344, 2, 'mi');
      return out(ft, ft < 10 ? 2 : ft < 100 ? 1 : 0, 'ft');
    }
    if (mode === 'm' && m[3] === 'km') return out(meters, 0, 'm');
    if (mode === 'km' && m[3] === 'm' && meters >= 100) return out(meters / 1000, meters < 1000 ? 3 : 2, 'km');
    return v;
  }

  function localizeValue(v) {
    if (ENT_SET.has(v)) {
      if (state.lang === 'pt') return v;
      const d = DICT[state.lang];
      return (d && d[v]) || DICT.en[v] || v;
    }
    const mode = effUnits();
    let out = v.split(', ').map((x) => convertLength(x, mode)).join(', ');
    if (LANGS[state.lang].dec === '.') out = swapSep(out);
    return out;
  }

  // frases: separa parágrafos para traduzir uma frase por vez (sem quebrar em "Tab. 4.7" ou "Fig. A1")
  const SENT_RE = /(?<!\b(?:Tab|Tabs|Fig|Figs|Eq|Cap|cap|seç|p|pp|nº|ex|aprox|et al|Sr|Dr|vol|Ref))([.!?])\s+(?=["“(]?[A-ZÀ-Ú¹])/g;
  function sentences(text) {
    return text.replace(SENT_RE, '$1\u0000').split('\u0000').map((x) => x.trim()).filter(Boolean);
  }
  const lookup = (tpl) => {
    const d = DICT[state.lang];
    return (d && d[tpl]) || (state.lang !== 'en' && DICT.en[tpl]) || null;
  };
  function fill(target, vals) {
    return target.replace(/\{(\d+)\}/g, (m0, i) => (vals[i] != null ? localizeValue(vals[i]) : m0));
  }

  /** Traduz um texto em português para o idioma atual (com unidades e decimais). */
  function translate(text) {
    if (text == null) return text;
    const s = String(text);
    const core = s.trim();
    if (!core || !/[A-Za-zÀ-ÿ0-9]/.test(core)) return s;
    const { tpl, vals } = template(core);
    const parts = core.length > 60 ? sentences(core) : [core];
    if (state.collect) {
      state.collect.set(tpl, state.collect.get(tpl) || core);
      if (parts.length > 1) parts.forEach((x) => { const t = template(x).tpl; if (!state.collect.has(t)) state.collect.set(t, x); });
    }
    if (state.lang === 'pt' && !effUnits()) return s;
    let outCore;
    if (state.lang === 'pt') outCore = fill(tpl, vals);
    else {
      const hit = lookup(tpl);
      if (hit || parts.length < 2) outCore = fill(hit || tpl, vals);
      else outCore = parts.map((x) => { const t = template(x); return fill(lookup(t.tpl) || t.tpl, t.vals); }).join(' ');
    }
    if (outCore === core) return s;
    const lead = s.match(/^\s*/)[0];
    const trail = s.match(/\s*$/)[0];
    return lead + outCore + trail;
  }

  // ---------------------------------------------------------------- DOM
  const ATTRS = ['title', 'aria-label', 'placeholder', 'alt'];
  let observer = null;
  const skip = (elNode) => !elNode || !!elNode.closest('script, style, [translate="no"], .notranslate');
  const active = () => state.collect || state.lang !== 'pt' || !!effUnits();

  function doText(node) {
    if (node.data === node.__tr) return;
    node.__pt = node.data;
    if (skip(node.parentElement)) { node.__tr = node.data; return; }
    const out = translate(node.__pt);
    node.__tr = out;
    if (out !== node.data) node.data = out;
  }
  function doAttr(elNode, a) {
    const v = elNode.getAttribute(a);
    if (v == null) return;
    elNode.__trA = elNode.__trA || {};
    elNode.__ptA = elNode.__ptA || {};
    if (v === elNode.__trA[a]) return;
    elNode.__ptA[a] = v;
    if (skip(elNode)) { elNode.__trA[a] = v; return; }
    const out = translate(v);
    elNode.__trA[a] = out;
    if (out !== v) elNode.setAttribute(a, out);
  }
  function walk(root) {
    if (!root) return;
    if (root.nodeType === 3) return doText(root);
    if (root.nodeType !== 1 && root.nodeType !== 11) return;
    if (root.nodeType === 1) ATTRS.forEach((a) => root.hasAttribute(a) && doAttr(root, a));
    const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
    let n = tw.nextNode();
    while (n) {
      if (n.nodeType === 3) doText(n);
      else ATTRS.forEach((a) => n.hasAttribute(a) && doAttr(n, a));
      n = tw.nextNode();
    }
  }
  /** Volta cada nó ao texto original e traduz de novo (troca de idioma ou unidade). */
  function retranslateAll() {
    const tw = document.createTreeWalker(document.documentElement, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
    let n = tw.nextNode();
    while (n) {
      if (n.nodeType === 3) {
        if (n.__pt != null && n.data === n.__tr) { n.__tr = undefined; n.data = n.__pt; }
        doText(n);
      } else {
        ATTRS.forEach((a) => {
          if (!n.hasAttribute(a)) return;
          if (n.__ptA && n.__ptA[a] != null && n.getAttribute(a) === n.__trA[a]) { n.__trA[a] = undefined; n.setAttribute(a, n.__ptA[a]); }
          doAttr(n, a);
        });
      }
      n = tw.nextNode();
    }
  }
  function onMutations(list) {
    if (!active()) return;
    for (const m of list) {
      if (m.type === 'characterData') doText(m.target);
      else if (m.type === 'attributes') doAttr(m.target, m.attributeName);
      else m.addedNodes.forEach((n) => walk(n));
    }
  }
  function start() {
    if (observer || typeof MutationObserver === 'undefined') return;
    observer = new MutationObserver(onMutations);
    observer.observe(document.documentElement, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS });
  }

  // Dicionários carregados sob demanda: o português não precisa deles, e o
  // alemão e o chinês usam o inglês como reserva. No arquivo único eles já vêm
  // embutidos.
  const SCRIPT_BASE = (typeof document !== 'undefined' && document.currentScript && document.currentScript.src)
    ? document.currentScript.src.replace(/ui\/i18n\.js(\?.*)?$/, 'i18n/') : null;
  const loading = {};
  function ensureDict(l, done) {
    const need = l === 'pt' ? [] : l === 'en' ? ['en'] : [l, 'en'];
    const missing = need.filter((x) => !Object.keys(DICT[x] || {}).length);
    if (!missing.length || !SCRIPT_BASE) return done();
    let left = missing.length;
    missing.forEach((x) => {
      if (!loading[x]) {
        loading[x] = new Promise((res) => {
          const sc = document.createElement('script');
          sc.src = `${SCRIPT_BASE}${x}.js`;
          sc.onload = res;
          sc.onerror = res;
          document.head.append(sc);
        });
      }
      loading[x].then(() => { left -= 1; if (!left) done(); });
    });
  }

  let ptTitle = null;
  function configure(opts) {
    const before = `${state.lang}|${effUnits()}`;
    if (opts.lang && LANGS[opts.lang]) state.lang = opts.lang;
    if (opts.units) state.units = opts.units;
    if (typeof document === 'undefined') return;
    document.documentElement.lang = LANGS[state.lang].html;
    if (ptTitle == null) ptTitle = document.title;
    const first = !observer;
    start();
    const changed = before !== `${state.lang}|${effUnits()}` || (first && active());
    const lang = state.lang;
    ensureDict(lang, () => {
      if (lang !== state.lang) return;
      document.title = state.lang === 'pt' ? ptTitle : translate(ptTitle);
      if (changed || state.lang !== 'pt') retranslateAll();
    });
  }

  if (typeof location !== 'undefined' && /[?&]i18n-collect\b/.test(location.search)) state.collect = new Map();

  SH.i18n = {
    LANGS, DICT, ENTITIES, template, sentences, translate, configure, retranslateAll, convertLength,
    t: translate,
    add(lang, entries) { Object.assign(DICT[lang] || (DICT[lang] = {}), entries); },
    get lang() { return state.lang; },
    get units() { return effUnits(); },
    get decimal() { return LANGS[state.lang].dec; },
    collected: () => (state.collect ? [...state.collect.entries()] : []),
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = SH.i18n;
})(typeof window !== 'undefined' ? window : globalThis);
