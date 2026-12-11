// Ângulos 2D em vista lateral (docs/ergonomia/spec.md, §4.5). Estimativa NÃO validada.
// Pontos do MediaPipe Pose em pixels da imagem (y cresce para baixo).
export const LIMIAR = 0.6;
const LADO = {
  esquerdo: { orelha: 7, ombro: 11, cotovelo: 13, punho: 15, quadril: 23, joelho: 25, tornozelo: 27 },
  direito: { orelha: 8, ombro: 12, cotovelo: 14, punho: 16, quadril: 24, joelho: 26, tornozelo: 28 },
};
const vet = (a, b) => ({ x: b.x - a.x, y: b.y - a.y });
const norma = v => Math.hypot(v.x, v.y);
const interno = (a, b, c) => {
  const u = vet(b, a), v = vet(b, c);
  return Math.acos(Math.max(-1, Math.min(1, (u.x * v.x + u.y * v.y) / (norma(u) * norma(v))))) * 180 / Math.PI;
};
// Ângulo de v em relação a ref; positivo quando v está à frente (frente = +1 se o rosto aponta para a direita).
const desvio = (ref, v, frente) =>
  Math.atan2(ref.x * v.y - ref.y * v.x, ref.x * v.x + ref.y * v.y) * 180 / Math.PI * frente;

export function medir(p, ladoPedido = 'auto') {
  const visivel = i => p[i].v >= LIMIAR;
  // Quem olha para a direita da imagem mostra o lado DIREITO do corpo à câmera.
  const orelhas = (p[7].x + p[8].x) / 2, dir = p[0].x - orelhas;
  const frente = dir >= 0 ? 1 : -1;
  const lado = ladoPedido === 'auto' ? (frente > 0 ? 'direito' : 'esquerdo') : ladoPedido;
  const k = LADO[lado], P = n => p[k[n]], ok = (...ns) => ns.every(n => visivel(k[n]));
  const meio = (a, b) => ({ x: (p[a].x + p[b].x) / 2, y: (p[a].y + p[b].y) / 2 });
  const tronco = vet(meio(23, 24), meio(11, 12)), compr = norma(tronco) || 1;
  const temTronco = ok('ombro', 'quadril');
  // De perfil os dois ombros quase coincidem e o rosto aponta claramente para um lado.
  const obliqua = Math.abs(p[11].x - p[12].x) / compr > 0.45 || Math.abs(dir) / compr < 0.08;
  const r = (cond, f) => (cond ? f() : null);
  return {
    lado, frente, obliqua,
    angulos: {
      tronco: r(temTronco, () => desvio({ x: 0, y: -1 }, tronco, frente)),
      pescoco: r(temTronco && ok('orelha'), () => desvio(tronco, vet(P('ombro'), P('orelha')), frente)),
      braco: r(temTronco && ok('cotovelo'), () => -desvio({ x: -tronco.x, y: -tronco.y }, vet(P('ombro'), P('cotovelo')), frente)),
      antebraco: r(ok('ombro', 'cotovelo', 'punho'), () => 180 - interno(P('ombro'), P('cotovelo'), P('punho'))),
      joelho: r(ok('quadril', 'joelho', 'tornozelo'), () => 180 - interno(P('quadril'), P('joelho'), P('tornozelo'))),
    },
  };
}
