// Ângulos 2D em vista lateral (docs/ergonomia/spec.md, §4.5). Estimativa NÃO validada.
// Pontos do MediaPipe Pose em pixels da imagem (y cresce para baixo).
export const LIMIAR = 0.6;
const LIMIAR_COTOVELO_3D = 0.7, LIMIAR_COTOVELO_SEM_PUNHO = 0.9; // braço meio escondido sai muito errado em 3D (ex.: braços para cima vistos por trás)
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

// Ângulos pelos pontos em 3D do detector: servem quando a pessoa não está de perfil. Estimativa mais grosseira que a de perfil.
// Com lado 'auto', o braço e a perna saem do lado visível em maior flexão. Espelho de servidor-postura/angulos.py.
const menos = (a, b) => a.map((v, i) => v - b[i]), esc = (a, b) => a.reduce((t, v, i) => t + v * b[i], 0), uni = a => { const n = Math.sqrt(esc(a, a)) || 1e-9; return a.map(v => v / n); };
const vetorial = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], G = 180 / Math.PI, acos = v => Math.acos(Math.max(-1, Math.min(1, v))) * G;
export function medir3d(m3, p, ladoPedido = 'auto') {
  const ve = (...ns) => ns.every(n => p[n].v >= LIMIAR), meio = (a, b) => m3[a].map((v, i) => (v + m3[b][i]) / 2);
  const graus = (v, frente, cima) => Math.atan2(esc(v, frente), esc(v, cima)) * G, dobra = (a, b, c) => 180 - acos(esc(uni(menos(m3[a], m3[b])), uni(menos(m3[c], m3[b]))));
  const cima = [0, -1, 0], q = menos(m3[23], m3[24]); let esquerda = menos(m3[11], m3[12]).map((v, i) => v + q[i]); esquerda[1] = 0; esquerda = uni(esquerda);
  const tronco = menos(meio(11, 12), meio(23, 24)), eixo = uni(tronco), r = { tronco: null, pescoco: null, braco: null, antebraco: null, joelho: null }, temTronco = ve(11, 12, 23, 24);
  if (temTronco) {
    r.tronco = graus(tronco, vetorial(esquerda, cima), cima);
    if (ve(7) || ve(8)) r.pescoco = graus(menos(meio(7, 8), meio(11, 12)), vetorial(esquerda, cima), cima) - r.tronco;
  }
  let lado = ladoPedido, braco = null; const joelhos = [];
  for (const nome of ladoPedido === 'auto' ? Object.keys(LADO) : [ladoPedido]) {
    const k = LADO[nome];
    if (temTronco && p[k.cotovelo].v >= (p[k.punho].v >= LIMIAR ? LIMIAR_COTOVELO_3D : LIMIAR_COTOVELO_SEM_PUNHO)) {
      const b = uni(menos(m3[k.cotovelo], m3[k.ombro])), x = esc(b, vetorial(esquerda, eixo)), y = -esc(b, eixo);
      // Braço quase todo para o lado: vale o quanto ele se afasta do tronco.
      const g = Math.hypot(x, y) >= 0.5 ? Math.atan2(x, y) * G : acos(y);
      if (!braco || g > braco.g) braco = { g, cot: ve(k.punho) ? dobra(k.ombro, k.cotovelo, k.punho) : null, nome };
    }
    if (ve(k.quadril, k.joelho, k.tornozelo)) joelhos.push(dobra(k.quadril, k.joelho, k.tornozelo));
  }
  if (braco) { r.braco = braco.g; r.antebraco = braco.cot; lado = braco.nome; }
  if (joelhos.length) r.joelho = Math.max(...joelhos);
  return { lado, angulos: r };
}
