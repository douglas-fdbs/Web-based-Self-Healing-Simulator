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

  /**
   * opts: { filename, legend: [{color, text, kind: 'line'|'box'}], caption }
   * Retorna uma Promise que resolve quando o download é disparado.
   */
  function exportDiagramPng(svgEl, opts = {}) {
    const vb = svgEl.viewBox.baseVal;
    const W = vb.width;
    const H = vb.height;
    const footH = 54;
    const scale = 2;
    const root = getComputedStyle(document.documentElement);
    const v = (n) => root.getPropertyValue(n).trim();
    const clone = svgEl.cloneNode(true);
    inlineStyles(svgEl, clone);
    clone.querySelectorAll('animate, animateMotion, set').forEach((n) => n.remove());
    clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    clone.setAttribute('width', W);
    clone.setAttribute('height', H);
    clone.removeAttribute('style');
    const xml = new XMLSerializer().serializeToString(clone);
    const url = URL.createObjectURL(new Blob([xml], { type: 'image/svg+xml;charset=utf-8' }));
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
        // faixa de legenda
        ctx.strokeStyle = v('--line');
        ctx.beginPath(); ctx.moveTo(12, H + 4); ctx.lineTo(W - 12, H + 4); ctx.stroke();
        ctx.font = '600 12px "Barlow Semi Condensed", "Arial Narrow", sans-serif';
        ctx.textBaseline = 'middle';
        let x = 16;
        const y = H + 22;
        (opts.legend || []).forEach((it) => {
          ctx.fillStyle = it.color;
          if (it.kind === 'box') { ctx.fillRect(x, y - 6, 12, 12); ctx.strokeStyle = v('--ink'); ctx.lineWidth = 1; ctx.strokeRect(x, y - 6, 12, 12); x += 18; }
          else { ctx.fillRect(x, y - 2, 22, 4); x += 28; }
          ctx.fillStyle = v('--ink');
          ctx.fillText(it.text, x, y);
          x += ctx.measureText(it.text).width + 16;
        });
        ctx.fillStyle = v('--muted');
        ctx.font = '11px "JetBrains Mono", ui-monospace, monospace';
        ctx.fillText(opts.caption || '', 16, H + 42);
        const a = document.createElement('a');
        a.download = opts.filename || 'diagrama.png';
        a.href = cv.toDataURL('image/png');
        document.body.append(a);
        a.click();
        a.remove();
        resolve(a.href);
      };
      img.onerror = (e) => { URL.revokeObjectURL(url); reject(e); };
      img.src = url;
    });
  }

  SH.ui.exportDiagramPng = exportDiagramPng;
})(typeof window !== 'undefined' ? window : globalThis);
