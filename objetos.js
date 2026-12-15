// O que aparece na foto sem corpo medido. Cópia em JS de servidor-postura/objetos.py; o teste igual-ao-python confere.
import { OBJETOS } from './dados.js';
const FOLGA = 0.15, OMBROS_ATE = 0.45;
export const MINIMO = 0.5;
// achados: [classe, [x, y, largura, altura]], do mais certo para o menos.
export function ler(achados, w, h) {
  const nomes = [...new Set(achados.filter(([c]) => c in OBJETOS).map(([c]) => OBJETOS[c]))];
  const caixas = achados.filter(([c]) => c === 'person').map(([, b]) => b).sort((a, b) => b[2] * b[3] - a[2] * a[3])
    .map(([x, y, l, a]) => [Math.max(0, Math.trunc(x - FOLGA * l)), Math.max(0, Math.trunc(y - FOLGA * a)), Math.min(w, Math.trunc(x + l * (1 + FOLGA))), Math.min(h, Math.trunc(y + a * (1 + FOLGA)))]);
  return { nomes, caixas };
}
export function ver(detector, c) {
  const r = detector.detect(c).detections.map(d => [d.categories[0].score, d.categories[0].categoryName, d.boundingBox]).sort((a, b) => b[0] - a[0]);
  return ler(r.map(([, n, b]) => [n, [b.originX, b.originY, b.width, b.height]]), c.width, c.height);
}
// O tronco cai dentro de uma das pessoas vistas e os ombros ficam no alto dela.
export function coerente(p, caixas) {
  const m = k => (p[11][k] + p[12][k] + p[23][k] + p[24][k]) / 4, x = m('x'), y = m('y'), ombros = (p[11].y + p[12].y) / 2;
  return caixas.some(([x0, y0, x1, y1]) => x0 <= x && x <= x1 && y0 <= y && y <= y1 && ombros <= y0 + OMBROS_ATE * (y1 - y0));
}
