// Responde às perguntas de postura pela imagem. Estimativa de TESTE, limites provisórios, NÃO validada.
// Entre "sim" e "não" há uma zona sem resposta: ali a pergunta continua para a pessoa.
// p: pontos na imagem [{x,y,v}] (y para baixo). m3: pontos em 3D [[x,y,z]] em metros. Índices do MediaPipe Pose.
const VE = 0.6, G = 180 / Math.PI;
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], mod = a => Math.hypot(...a) || 1e-9;
const uni = a => { const n = mod(a); return a.map(v => v / n); }, meio = (a, b) => a.map((v, i) => (v + b[i]) / 2), asen = v => Math.asin(Math.max(-1, Math.min(1, v))) * G;
const entre = (a, b) => Math.acos(Math.max(-1, Math.min(1, dot(uni(a), uni(b))))) * G;
const semEixo = (a, e) => { const k = dot(a, e); return a.map((v, i) => v - k * e[i]); };
const faixa = (g, nao, sim) => (g <= nao ? 'nao' : g >= sim ? 'sim' : null);

// Na imagem de frente, contra a vertical: o quadril inclina junto com o corpo e não serve de referência.
const inclinacao = p => Math.abs(Math.atan2(p[11].x + p[12].x - p[23].x - p[24].x, p[23].y + p[24].y - p[11].y - p[12].y)) * G;
function pernas(p) {
  const l = [];
  for (const [q, j, t] of [[23, 25, 27], [24, 26, 28]]) {
    if (Math.min(p[q].v, p[j].v, p[t].v) < VE) continue;
    const inclina = (a, b) => Math.abs(Math.atan2(b.x - a.x, b.y - a.y)) * G, tam = (a, b) => Math.hypot(b.x - a.x, b.y - a.y) || 1;
    l.push({ coxa: inclina(p[q], p[j]), canela: inclina(p[j], p[t]), razao: tam(p[q], p[j]) / tam(p[j], p[t]), pe: p[t].y, tam: tam(p[j], p[t]) });
  }
  return l;
}
function posicao(p) {
  const l = pernas(p); if (!l.length) return null;
  const todas = f => l.every(f);
  if (todas(x => x.canela >= 60 && x.coxa < 50)) return 'ajoelhado';
  // Agachado também deixa a coxa deitada, mas a canela cai para a frente.
  if (todas(x => x.coxa >= 60 && x.coxa <= 115 && x.canela < 20)) return 'sentado';
  const pe = l.filter(x => x.coxa < 40 && x.canela < 40 && x.razao > 0.6 && x.razao < 1.6);
  if (l.length === 2 && pe.length === 1) { const solta = l.find(x => x !== pe[0]); return pe[0].pe - solta.pe > 0.35 * pe[0].tam ? 'uma' : null; }
  if (todas(x => x.coxa < 40 && x.canela < 40 && x.razao > 0.6 && x.razao < 1.6)) return l.length === 2 && Math.abs(l[0].pe - l[1].pe) > 0.35 * Math.max(l[0].tam, l[1].tam) ? 'uma' : 'duas';
  return null;
}
// Pelas pernas em 3D: serve de costas, de frente e agachado, quando a imagem achata a coxa.
function posicao3d(m3, p) {
  const l = [];
  for (const [q, j, t] of [[23, 25, 27], [24, 26, 28]]) if (Math.min(p[q].v, p[j].v, p[t].v) >= VE) l.push({ coxa: entre(sub(m3[j], m3[q]), [0, 1, 0]), canela: entre(sub(m3[t], m3[j]), [0, 1, 0]) });
  if (!l.length) return null; const todas = f => l.every(f);
  if (todas(x => x.canela >= 60 && x.coxa < 50)) return 'ajoelhado';
  if (todas(x => x.coxa >= 50 && x.canela >= 25)) return 'cocoras';
  if (todas(x => x.coxa >= 60 && x.canela < 20)) return 'sentado';
  return todas(x => x.coxa < 40 && x.canela < 40) ? 'duas' : null;
}
// Quadril perto do chão com o joelho dobrado: em pé, a altura do quadril passa de uma vez o tronco. Limites provisórios, vistos em poucas fotos.
function corpoBaixo(m3, p) {
  const t = Math.hypot((p[11].x + p[12].x - p[23].x - p[24].x) / 2, (p[11].y + p[12].y - p[23].y - p[24].y) / 2) || 1;
  const l = [[23, 25, 27], [24, 26, 28]].filter(([q, j, a]) => Math.min(p[q].v, p[j].v, p[a].v) >= 0.4).map(([q, j, a]) => ({ alt: (p[a].y - p[q].y) / t, joelho: 180 - entre(sub(m3[q], m3[j]), sub(m3[a], m3[j])) }));
  return l.length && Math.max(...l.map(x => x.joelho)) >= 40 ? Math.max(...l.map(x => x.alt)) : null;
}
function pernasDaFoto(q) {
  const { p, m3 } = q, ps = posicao(p); if (!m3) return ps;
  const r = !ps || (q.obliqua && ps === 'sentado') ? posicao3d(m3, p) : ps, baixo = corpoBaixo(m3, p);
  return baixo != null && (((r === 'duas' || r === 'uma') && baixo < 1) || (!r && baixo < 0.75)) ? 'cocoras' : r;
}
function alturaBracos(p) {
  const t = Math.hypot((p[11].x + p[12].x - p[23].x - p[24].x) / 2, (p[11].y + p[12].y - p[23].y - p[24].y) / 2) || 1, est = [];
  for (const [o, c] of [[11, 13], [12, 14]]) if (Math.min(p[o].v, p[c].v) >= VE) { const d = (p[c].y - p[o].y) / t; est.push(d <= 0.03 ? 1 : d >= 0.15 ? 0 : null); }
  if (!est.length || est.includes(null)) return null;
  return { n: est.reduce((a, b) => a + b, 0), vistos: est.length };
}
// quadros: [{t, p, m3, angulos, obliqua}] em ordem; i: momento avaliado; lado: 'direito' | 'esquerdo'.
export function olhar(quadros, i, lado) {
  const q = quadros[i], r = []; if (!q?.p) return r;
  const poe = (id, valor, porque) => { if (valor != null) r.push({ id, valor, porque }); }, { p, m3 } = q, ve = (...ns) => ns.every(n => p[n].v >= VE);
  poe('posicao', pernasDaFoto(q), 'Pela posição das pernas');
  const ab = alturaBracos(p);
  if (ab) poe('bracos_altura', ['abaixo', 'um', 'dois'][ab.n], ab.vistos === 2 ? 'Pela altura dos dois cotovelos' : 'Só um braço aparece');
  if (m3) {
    const eixo = uni(sub(meio(m3[11], m3[12]), meio(m3[23], m3[24]))), larg = sub(m3[11], m3[12]), ombros = uni(semEixo(larg, eixo)); // ombros: da direita para a esquerda da pessoa
    if (ve(11, 12, 23, 24)) {
      const qua = sub(m3[23], m3[24]);
      poe('tronco_torcido', faixa(entre(semEixo(larg, eixo), semEixo(qua, eixo)), 12, 22), 'Pelo giro dos ombros em relação ao quadril');
      // De perfil, a inclinação para o lado fica na profundidade, que a imagem não mostra bem: fica como pergunta.
      if (q.obliqua) poe('tronco_inclinado', // Contra a vertical só se a pessoa está mesmo de frente: meio de lado, curvar para a frente pareceria inclinar para o lado.
      faixa(pareceFrente(p) ? inclinacao(p) : Math.abs(asen(dot(eixo, uni(qua)))), 8, 15), 'Pela linha do tronco');
    }
    if (ve(7, 8, 11, 12)) {
      const or = sub(m3[7], m3[8]);
      poe('pescoco_torcido', faixa(entre(semEixo(or, eixo), semEixo(larg, eixo)), 15, 30), 'Pelo giro da cabeça em relação aos ombros');
      if (q.obliqua) poe('pescoco_inclinado', faixa(Math.abs(asen(dot(uni(or), eixo)) - asen(dot(uni(larg), eixo))), 8, 18), 'Pela inclinação da cabeça');
    }
    const [o, c, w, mi, ind] = lado === 'esquerdo' ? [11, 13, 15, 17, 19] : [12, 14, 16, 18, 20], fora = ombros.map(v => v * (lado === 'esquerdo' ? 1 : -1));
    if (ve(11, 12, c)) poe('braco_abduzido', faixa(asen(dot(uni(sub(m3[c], m3[o])), fora)), 20, 35), 'Pela abertura do braço');
    if (ve(11, 12, c, w)) {
      const pos = dot(sub(m3[w], meio(m3[11], m3[12])), fora), meia = mod(larg) / 2;
      poe('antebraco_cruza', pos < -0.05 || pos > meia + 0.25 ? 'sim' : pos > 0.03 && pos < meia + 0.15 ? 'nao' : null, 'Pela posição da mão em relação ao corpo');
      if (ve(mi, ind)) { const g = entre(sub(m3[w], m3[c]), sub(meio(m3[mi], m3[ind]), m3[w])); poe('punho', g <= 12 ? 'neutro' : g >= 28 ? 'mais15' : null, 'Pela direção da mão'); }
    }
  }
  if (quadros.length > 1) {
    const t = ritmo(quadros); if (t) poe('repeticao', t >= 4 ? 'sim' : 'nao', 'O corpo repete o movimento ' + t + ' vezes por minuto');
    const amp = k => { const v = quadros.map(x => x.angulos?.[k]).filter(x => x != null).sort((a, b) => a - b); return v.length < 6 ? 0 : v[Math.floor(v.length * 0.95)] - v[Math.floor(v.length * 0.05)]; };
    if (Math.max(amp('tronco'), amp('braco')) >= 25) poe('estatico', 'nao', 'O corpo se move durante o vídeo');
  }
  return r;
}
// Vezes por minuto, só se o movimento for regular e aparecer 3 vezes (igual ao piloto).
export function ritmo(quadros) {
  let melhor = null;
  for (const k of ['tronco', 'braco']) {
    const pts = quadros.filter(q => q.angulos?.[k] != null).map(q => [q.t, q.angulos[k]]); if (pts.length < 8) continue;
    const vs = pts.map(x => x[1]), mn = Math.min(...vs), f = Math.max(...vs) - mn; if (f < 20) continue;
    const subidas = []; let cima = vs[0] >= mn + 0.65 * f;
    for (const [t, v] of pts) { if (!cima && v >= mn + 0.65 * f) { cima = true; subidas.push(t); } else if (cima && v <= mn + 0.35 * f) cima = false; }
    const vaos = subidas.slice(1).map((t, n) => t - subidas[n]);
    if (vaos.length >= 2 && Math.max(...vaos) <= 1.5 * Math.min(...vaos) && (!melhor || f > melhor[0])) melhor = [f, Math.round(60 * vaos.length / vaos.reduce((a, b) => a + b, 0))];
  }
  return melhor && melhor[1];
}

// A foto de frente mostra o que o perfil esconde. Nas torções, se as duas discordam, ninguém responde: vira pergunta.
const SO_FRENTE = ['tronco_inclinado', 'pescoco_inclinado', 'braco_abduzido', 'antebraco_cruza'], AMBAS = ['tronco_torcido', 'pescoco_torcido'];
export const pareceFrente = p => {
  const tronco = Math.hypot((p[11].x + p[12].x - p[23].x - p[24].x) / 2, (p[11].y + p[12].y - p[23].y - p[24].y) / 2) || 1;
  return Math.min(p[11].v, p[12].v, p[23].v, p[24].v) >= VE && Math.abs(p[11].x - p[12].x) / tronco >= 0.5;
};
export function juntar(perfil, frente) {
  const f = new Map(frente.filter(x => [...SO_FRENTE, ...AMBAS].includes(x.id)).map(x => [x.id, x])), r = [];
  for (const x of perfil) {
    const y = f.get(x.id); if (!y) { r.push(x); continue; }
    f.delete(x.id);
    if (SO_FRENTE.includes(x.id) || x.valor === y.valor) r.push({ ...y, porque: y.porque + ', na foto de frente' });
  }
  return [...r, ...[...f.values()].map(y => ({ ...y, porque: y.porque + ', na foto de frente' }))];
}
// Entrada da tela: quadros do perfil, momento, lado e, se houver, a pose da foto de frente {p, m3}.
export function olharTudo(quadros, i, lado, frente) {
  const r = olhar(quadros, i, lado);
  return frente && quadros[i]?.p ? juntar(r, olhar([{ t: 0, p: frente.p, m3: frente.m3, angulos: null, obliqua: true }], 0, lado)) : r;
}
