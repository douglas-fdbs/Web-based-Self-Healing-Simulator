/*
 * Exporta o diagrama unifilar em PNG. As cores do SVG vêm de variáveis CSS,
 * que não existem fora da página; por isso cada elemento recebe os estilos
 * já calculados antes de ser desenhado em um canvas. Uma faixa inferior traz
 * a legenda, o instante e o esquema de proteção.
 */
(function (global) {
  'use strict';
  const SH = global.SH || (global.SH = {});

  const PROPS = ['fill', 'fill-opacity', 'stroke', 'stroke-width', 'stroke-dasharray', 'stroke-dashoffset', 'stroke-linecap',
    'stroke-linejoin', 'stroke-opacity', 'opacity', 'display', 'visibility', 'font-family', 'font-size', 'font-weight',
    'letter-spacing', 'text-anchor', 'dominant-baseline', 'paint-order'];

  function inlineStyles(src, dst) {
    const cs = getComputedStyle(src);
    const st = PROPS.map((p) => `${p}:${cs.getPropertyValue(p)}`).join(';');
    dst.setAttribute('style', st);
    dst.removeAttribute('class');
    for (let i = 0; i < src.children.length; i++) if (dst.children[i]) inlineStyles(src.children[i], dst.children[i]);
  }

  const T = (x) => (SH.i18n ? SH.i18n.t(x) : x);

  /** SVG autônomo (estilos calculados embutidos), como texto. */
  function svgString(svgEl, bg) {
    const vb = svgEl.viewBox.baseVal;
    const clone = svgEl.cloneNode(true);
    inlineStyles(svgEl, clone);
    clone.querySelectorAll('animate, animateMotion, set').forEach((n) => n.remove());
    clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    clone.setAttribute('width', vb.width);
    clone.setAttribute('height', vb.height);
    clone.removeAttribute('style');
    if (bg) {
      const r = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
      Object.entries({ x: vb.x, y: vb.y, width: vb.width, height: vb.height, fill: bg }).forEach(([k, v]) => r.setAttribute(k, v));
      clone.insertBefore(r, clone.firstChild);
    }
    return new XMLSerializer().serializeToString(clone);
  }

  /**
   * Desenha o SVG em PNG. opts: { legend: [{color, text, kind: 'line'|'box'}], caption, scale }
   * Retorna Promise<Blob>.
   */
  function svgToPng(src, opts = {}) {
    // src: elemento SVG da página ou { text, width, height } já serializado
    const isEl = src && src.viewBox;
    const W = isEl ? src.viewBox.baseVal.width : src.width;
    const H = isEl ? src.viewBox.baseVal.height : src.height;
    const hasFoot = (opts.legend && opts.legend.length) || opts.caption;
    const footH = hasFoot ? 54 : 0;
    const scale = opts.scale || 2;
    const root = getComputedStyle(document.documentElement);
    const v = (n) => root.getPropertyValue(n).trim();
    const url = URL.createObjectURL(new Blob([isEl ? svgString(src) : src.text], { type: 'image/svg+xml;charset=utf-8' }));
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        const cv = document.createElement('canvas');
        cv.width = W * scale;
        cv.height = (H + footH) * scale;
        const ctx = cv.getContext('2d');
        ctx.scale(scale, scale);
        ctx.fillStyle = v('--panel') || '#fff';
        ctx.fillRect(0, 0, W, H + footH);
        ctx.drawImage(img, 0, 0, W, H);
        URL.revokeObjectURL(url);
        if (hasFoot) {
          ctx.strokeStyle = v('--line');
          ctx.beginPath(); ctx.moveTo(12, H + 4); ctx.lineTo(W - 12, H + 4); ctx.stroke();
          ctx.font = '600 12px "Inter", system-ui, sans-serif';
          ctx.textBaseline = 'middle';
          let x = 16;
          const y = H + 22;
          (opts.legend || []).forEach((it) => {
            const text = T(it.text);
            ctx.fillStyle = it.color;
            if (it.kind === 'box') { ctx.fillRect(x, y - 6, 12, 12); ctx.strokeStyle = v('--ink'); ctx.lineWidth = 1; ctx.strokeRect(x, y - 6, 12, 12); x += 18; }
            else { ctx.fillRect(x, y - 2, 22, 4); x += 28; }
            ctx.fillStyle = v('--ink');
            ctx.fillText(text, x, y);
            x += ctx.measureText(text).width + 16;
          });
          ctx.fillStyle = v('--muted');
          ctx.font = '11px "JetBrains Mono", ui-monospace, monospace';
          ctx.fillText(T(opts.caption || ''), 16, H + 42);
        }
        cv.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('canvas vazio'))), 'image/png');
      };
      img.onerror = (e) => { URL.revokeObjectURL(url); reject(e); };
      img.src = url;
    });
  }

  /** Dispara o download de um Blob. */
  function download(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.download = filename;
    a.href = url;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  }

  function exportDiagramPng(svgEl, opts = {}) {
    return svgToPng(svgEl, opts).then((blob) => download(blob, opts.filename || 'diagrama.png'));
  }

  Object.assign(SH.ui, { exportDiagramPng, svgToPng, svgString, download });
})(typeof window !== 'undefined' ? window : globalThis);
