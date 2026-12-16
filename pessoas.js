// Quem é quem: dá o mesmo número à mesma pessoa ao longo do vídeo. Espelho de servidor-postura/pessoas.py.
const CORPO = [0, 11, 12, 13, 14, 15, 16, 23, 24, 25, 26, 27, 28];
const PERDIDA_S = 3; // depois disso, quem volta ganha outro número: o app não adivinha
export function caixa(p) { const xs = CORPO.map(i => p[i].x), ys = CORPO.map(i => p[i].y); return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]; }
const tamanho = p => { const [x0, y0, x1, y1] = caixa(p); return Math.max(1, 0.35 * Math.hypot(x1 - x0, y1 - y0)); };
// O detector às vezes acha a mesma pessoa duas vezes. Devolve as posições que ficam (a primeira vale).
export function unicas(poses) {
  const ficam = [];
  poses.forEach((p, i) => { if (ficam.every(j => CORPO.reduce((t, k) => t + Math.hypot(p[k].x - poses[j][k].x, p[k].y - poses[j][k].y), 0) / CORPO.length > 0.3 * tamanho(poses[j]))) ficam.push(i); });
  return ficam;
}
// quadros: [{ t, poses }]. Número de cada pose, por quadro. A 1 é quem mais aparece, somando tempo e tamanho na imagem.
export function seguir(quadros) {
  if (quadros.every(q => q.poses.length <= 1)) return quadros.map(q => q.poses.map(() => 1));
  const trilhas = [], ids = [];
  for (const { t, poses } of quadros) {
    const vistas = poses.map(p => [(p[11].x + p[12].x + p[23].x + p[24].x) / 4, (p[11].y + p[12].y + p[23].y + p[24].y) / 4, tamanho(p)]), pares = [];
    trilhas.forEach((tr, k) => {
      const dt = t - tr.t; if (dt > PERDIDA_S) return;
      vistas.forEach(([x, y, s], j) => { const longe = Math.hypot(x - tr.x, y - tr.y) / Math.max(s, tr.s), dif = Math.abs(Math.log(s / tr.s)); if (longe <= 0.8 + 1.6 * Math.min(dt, 1.5) && dif <= 0.7) pares.push([longe + 0.5 * dif + 0.3 * dt, k, j]); });
    });
    const linha = poses.map(() => -1), usadas = new Set();
    for (const [, k, j] of pares.sort((a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2])) if (!usadas.has(k) && linha[j] < 0) { linha[j] = k; usadas.add(k); }
    vistas.forEach(([x, y, s], j) => {
      if (linha[j] < 0) { linha[j] = trilhas.length; trilhas.push({ peso: 0 }); }
      const [x0, y0, x1, y1] = caixa(poses[j]), tr = trilhas[linha[j]]; Object.assign(tr, { x, y, s, t, peso: tr.peso + (x1 - x0) * (y1 - y0) });
    });
    ids.push(linha);
  }
  const novo = new Map(trilhas.map((tr, k) => [k, tr.peso]).sort((a, b) => b[1] - a[1] || a[0] - b[0]).map(([k], n) => [k, n + 1]));
  return ids.map(l => l.map(k => novo.get(k)));
}
