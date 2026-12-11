// Onde estão os rostos e como borrá-los. Círculo = [x, y, raio].
const VIZINHOS = 1; // aqui os quadros ficam a 0,5 s um do outro

export function doCorpo(p) {
  const tronco = Math.hypot((p[11].x + p[12].x - p[23].x - p[24].x) / 2, (p[11].y + p[12].y - p[23].y - p[24].y) / 2);
  const ombros = Math.hypot(p[11].x - p[12].x, p[11].y - p[12].y);
  const x = (p[0].x + p[7].x + p[8].x) / 3, y = (p[0].y + p[7].y + p[8].y) / 3;
  const ateNariz = Math.max(...p.slice(0, 11).map(q => Math.hypot(q.x - x, q.y - y)));
  return [x, y, Math.max(tronco * 0.33, ombros * 0.35, ateNariz * 1.6, 10)];
}
const coberto = ([x, y, r], lista) => lista.some(([a, b, c]) => Math.hypot(x - a, y - b) <= c * 0.5 && r <= c);

// O detector reduz a imagem; os pedaços ampliados acham os rostos do fundo.
export function pedacos(w, h) {
  const l = [[0, 0, w, h]], a = w * 0.6, b = h * 0.6;
  for (const x of [0, w - a]) for (const y of [0, h - b]) l.push([x, y, a, b]);
  const c = w * 0.36, d = h * 0.36;
  for (const x of [0, (w - c) / 2, w - c]) for (const y of [0, (h - d) / 2, h - d]) l.push([x, y, c, d]);
  return l;
}
export function naImagem(detector, fonte, w, h) {
  const achados = [], c = document.createElement('canvas'), x = c.getContext('2d');
  for (const [px, py, pw, ph] of pedacos(w, h)) {
    const f = Math.min(1, 640 / Math.max(pw, ph)); c.width = Math.max(1, Math.round(pw * f)); c.height = Math.max(1, Math.round(ph * f));
    x.drawImage(fonte, px, py, pw, ph, 0, 0, c.width, c.height);
    for (const { boundingBox: b } of detector.detect(c).detections) {
      const circ = [px + (b.originX + b.width / 2) / f, py + (b.originY + b.height / 2) / f, Math.max(Math.hypot(b.width, b.height) / 2 / f * 1.15, 6)];
      if (!coberto(circ, achados)) achados.push(circ);
    }
  }
  c.width = c.height = 0; return achados;
}
// Se um rosto some por um instante, usa a posição dos quadros próximos, com folga.
export function comVizinhos(porQuadro) {
  return porQuadro.map((atuais, i) => {
    const todos = [...atuais];
    for (let j = Math.max(0, i - VIZINHOS); j <= Math.min(porQuadro.length - 1, i + VIZINHOS); j++) if (j !== i) for (const c of porQuadro[j]) if (!coberto(c, todos)) todos.push([c[0], c[1], c[2] * 1.2]);
    return todos;
  });
}
const tela = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high'; return [c, x]; };
export function borrar(canvas, [cx, cy, r]) {
  r = Math.round(r); const m = Math.round(r * 1.3), x0 = Math.max(0, Math.round(cx) - m), y0 = Math.max(0, Math.round(cy) - m);
  const x1 = Math.min(canvas.width, Math.round(cx) + m + 1), y1 = Math.min(canvas.height, Math.round(cy) + m + 1), w = x1 - x0, h = y1 - y0;
  if (w <= 0 || h <= 0) return;
  // Reduz aos poucos até 7x7 pixels: os traços do rosto são descartados de verdade.
  let fonte = canvas, fx = x0, fy = y0, fw = w, fh = h;
  do {
    const nw = Math.max(7, Math.ceil(fw / 2)), nh = Math.max(7, Math.ceil(fh / 2)), [c, x] = tela(nw, nh);
    x.drawImage(fonte, fx, fy, fw, fh, 0, 0, nw, nh); fonte = c; fx = fy = 0; fw = nw; fh = nh;
  } while (fw > 7 || fh > 7);
  // Amplia em etapas para ficar liso.
  while (fw < w / 2 || fh < h / 2) { const nw = Math.min(w, fw * 2), nh = Math.min(h, fh * 2), [c, x] = tela(nw, nh); x.drawImage(fonte, 0, 0, fw, fh, 0, 0, nw, nh); fonte = c; fw = nw; fh = nh; }
  const [c, x] = tela(w, h); x.drawImage(fonte, 0, 0, fw, fh, 0, 0, w, h);
  const g = x.createRadialGradient(cx - x0, cy - y0, r, cx - x0, cy - y0, m); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  x.globalCompositeOperation = 'destination-in'; x.fillStyle = g; x.fillRect(0, 0, w, h);
  canvas.getContext('2d').drawImage(c, x0, y0);
}
