// Explica o RULA, o REBA e o OWAS: pontos de cada parte, o que aconteceria se algo mudasse e o quanto dá para confiar.
import { POR_ID, calcular, passos } from './regras.js';
export { calcular as calcularMetodos };

const s = (f, ...ids) => +ids.some(i => f[i] === 'sim'), soma = (f, ...ids) => ids.filter(i => f[i] === 'sim').length;
const braco = f => { const g = f.braco; return Math.max(1, Math.min(6, (g > -20 && g < 20 ? 1 : g < 45 ? 2 : g < 90 ? 3 : 4) + soma(f, 'ombro_elevado', 'braco_abduzido') - s(f, 'braco_apoiado'))); };
const ante = f => (f.antebraco > 60 && f.antebraco < 100 ? 1 : 2);
const B = ['braco', 'ombro_elevado', 'braco_abduzido', 'braco_apoiado'], T = ['tronco', 'tronco_torcido', 'tronco_inclinado'], P = ['pescoco', 'pescoco_torcido', 'pescoco_inclinado'];
// Cada parcela: nome, parte do corpo (para o mapa), respostas que usa, menor e maior pontuação, e a conta.
export const PARCELAS = {
  RULA: [
    ['Braço', 'braco', B, 1, 6, braco],
    ['Antebraço', 'antebraco', ['antebraco', 'antebraco_cruza'], 1, 3, f => ante(f) + s(f, 'antebraco_cruza')],
    ['Punho', 'punho', ['punho', 'punho_desviado'], 1, 4, f => ({ neutro: 1, ate15: 2, mais15: 3 })[f.punho] + s(f, 'punho_desviado')],
    ['Giro do punho', 'punho', ['punho_torcido'], 1, 2, f => 1 + s(f, 'punho_torcido')],
    ['Pescoço', 'pescoco', P, 1, 6, f => { const g = f.pescoco; return (g < -5 ? 4 : g < 10 ? 1 : g < 20 ? 2 : 3) + soma(f, 'pescoco_torcido', 'pescoco_inclinado'); }],
    ['Tronco', 'tronco', T, 1, 6, f => { const t = Math.abs(f.tronco); return (t <= 5 ? 1 : t < 20 ? 2 : t < 60 ? 3 : 4) + soma(f, 'tronco_torcido', 'tronco_inclinado'); }],
    ['Pernas', 'pernas', ['posicao'], 1, 2, f => (['duas', 'sentado'].includes(f.posicao) ? 1 : 2)],
    ['Carga/ força', '', ['carga', 'forca_repetida', 'choque'], 0, 3, f => { const k = f.carga, r = s(f, 'forca_repetida'); return s(f, 'choque') ? 3 : k < 2 ? 0 : k < 10 ? 1 + r : 2 + r; }],
    ['Músculos', '', ['estatico', 'repeticao'], 0, 1, f => s(f, 'estatico', 'repeticao')],
  ],
  REBA: [
    ['Tronco', 'tronco', T, 1, 5, f => { const t = f.tronco; return (Math.abs(t) <= 5 ? 1 : Math.abs(t) < 20 ? 2 : t < 60 ? 3 : 4) + s(f, 'tronco_torcido', 'tronco_inclinado'); }],
    ['Pescoço', 'pescoco', P, 1, 3, f => (f.pescoco >= -5 && f.pescoco < 20 ? 1 : 2) + s(f, 'pescoco_torcido', 'pescoco_inclinado')],
    ['Pernas', 'pernas', ['posicao', 'joelho'], 1, 4, f => (['uma', 'ajoelhado', 'cocoras'].includes(f.posicao) ? 2 : 1) + (f.posicao === 'sentado' || f.joelho < 30 ? 0 : f.joelho < 60 ? 1 : 2)],
    ['Carga/ força', '', ['carga', 'choque'], 0, 3, f => (f.carga < 5 ? 0 : f.carga < 10 ? 1 : 2) + s(f, 'choque')],
    ['Ombro', 'braco', B, 1, 6, braco],
    ['Cotovelo', 'antebraco', ['antebraco'], 1, 2, ante],
    ['Punho', 'punho', ['punho', 'punho_desviado', 'punho_torcido'], 1, 3, f => (f.punho === 'mais15' ? 2 : 1) + s(f, 'punho_desviado', 'punho_torcido')],
    ['Pega', '', ['pega'], 0, 3, f => POR_ID.pega.dominio.indexOf(f.pega)],
    ['Atividade', '', ['estatico', 'repeticao_curta', 'mudanca'], 0, 3, f => soma(f, 'estatico', 'repeticao_curta', 'mudanca')],
  ],
  OWAS: [
    ['Costas', 'tronco', T, 1, 4, f => 1 + +(Math.abs(f.tronco) >= 20) + 2 * s(f, 'tronco_torcido', 'tronco_inclinado')],
    ['Braços', 'braco', ['bracos_altura'], 1, 3, f => ({ abaixo: 1, um: 2, dois: 3 })[f.bracos_altura]],
    ['Pernas', 'pernas', ['posicao', 'joelho'], 1, 7, f => { const d = f.joelho >= 30; return { sentado: 1, duas: d ? 4 : 2, uma: d ? 5 : 3, cocoras: 4, ajoelhado: 6, andando: 7 }[f.posicao]; }],
    ['Carga/ força', '', ['carga'], 1, 3, f => (f.carga < 10 ? 1 : f.carga < 20 ? 2 : 3)],
  ],
};
export const COMO = {
  RULA: 'Olha braços, pescoço e tronco. Vai de 1 a 7. Os pontos das partes entram em tabelas do método, por isso não é só somar.',
  REBA: 'Olha o corpo inteiro, a carga e a pega. Vai de 1 a 15. Os pontos das partes entram em tabelas do método, por isso não é só somar.',
  OWAS: 'Dá um código para costas, braços, pernas e peso. O conjunto dos quatro vira uma classe de 1 a 4. O código não é nota: é só o tipo de posição.',
};
const NULO = new Set(['braco_apoiado']);
export function texto(id, v) {
  const c = POR_ID[id]; return c.tipo === 'numero' ? String(v).replace('.', ',') + ' ' + c.unidade : c.opcoes.find(o => o[0] === v)?.[1] || String(v);
}
function faixa(ids, conta, f) {
  let l = [f]; for (const i of ids) if (f[i] == null) l = l.flatMap(x => (NULO.has(i) ? ['nao'] : POR_ID[i].dominio).map(v => ({ ...x, [i]: v })));
  const r = l.map(conta); return [Math.min(...r), Math.max(...r)];
}
export function parcelas(fatos) {
  const f = Object.fromEntries(Object.entries(fatos).filter(([, v]) => v != null));
  return Object.fromEntries(Object.entries(PARCELAS).map(([m, l]) => [m, l.map(([nome, parte, ids, de, ate, conta]) => {
    const [min, max] = faixa(ids, conta, f);
    return { nome, parte, min, max, de, ate, ids: ids.filter(i => f[i] != null), falta: min === max ? [] : ids.filter(i => f[i] == null && !NULO.has(i)),
      visto: ids.filter(i => f[i] != null && f[i] !== 'nao').map(i => (f[i] === 'sim' ? POR_ID[i].rotulo.replace('?', '') : POR_ID[i].rotulo.replace('?', '') + ': ' + texto(i, f[i]).toLowerCase())) };
  })]));
}
// A ficha de cada ferramenta, na ordem da folha: quais itens entram e como a pontuação fecha.
export const FICHAS = {
  REBA: [['Tabela A: tronco, pescoço e pernas', [...T, ...P, 'posicao', 'joelho']], ['Carga/ força', ['carga', 'choque']], ['Tabela B: ombro, cotovelo e punho', [...B, 'antebraco', 'punho', 'punho_desviado', 'punho_torcido']], ['Pega', ['pega']], ['Atividade', ['estatico', 'repeticao_curta', 'mudanca']]],
  RULA: [['Tabela A: ombro, cotovelo e punho', [...B, 'antebraco', 'antebraco_cruza', 'punho', 'punho_desviado', 'punho_torcido']], ['Tabela B: pescoço, tronco e pernas', [...P, ...T, 'posicao']], ['Músculos e força', ['estatico', 'repeticao', 'carga', 'forca_repetida', 'choque']]],
};
const ORDEM = { REBA: ['Tronco', 'Pescoço', 'Pernas', '=Tabela A', 'Carga/ força', '=Escore A', 'Ombro', 'Cotovelo', 'Punho', '=Tabela B', 'Pega', '=Escore B', '=Tabela C', 'Atividade', '=REBA'],
  RULA: ['Braço', 'Antebraço', 'Punho', 'Giro do punho', '=Tabela A', 'Músculos', 'Carga/ força', '=Escore C', 'Pescoço', 'Tronco', 'Pernas', '=Tabela B', '=Escore D', '=RULA'] };
export function conta(metodo, fatos) {
  const p = parcelas(fatos)[metodo], t = passos(fatos)[metodo];
  return ORDEM[metodo].map(n => { if (n[0] === '=') { const [min, max] = t[n.slice(1)]; return { nome: n.slice(1), min, max, total: true }; } const x = p.find(y => y.nome === n); return { nome: n, min: x.min, max: x.max }; });
}
// Peso de cada parte do corpo (RULA e REBA): 3 alto risco, 2 atenção, 1 adequada, 0 sem informação.
export function corpo(fatos) {
  const p = parcelas(fatos), r = {};
  for (const m of ['RULA', 'REBA']) for (const x of p[m]) if (x.parte) {
    const g = (x.min - x.de) / (x.ate - x.de), n = x.min > x.de ? (g > .5 && x.ate - x.de > 1 ? 3 : 2) : x.max > x.min ? 0 : 1, a = r[x.parte];
    if (!a) { r[x.parte] = { nivel: n, visto: x.visto }; continue; }
    a.visto = [...new Set([...a.visto, ...x.visto])];
    a.nivel = Math.max(a.nivel, n) > 1 ? Math.max(a.nivel, n) : Math.min(a.nivel, n);
  }
  return r;
}
// ---------- E se mudasse? ----------
const fora = (a, b) => v => v < a || v > b;
const ALAVANCAS = [
  ['Manter o tronco neutro', 'Elevar ou aproximar o ponto de trabalho, para reduzir a flexão do tronco.', { tronco: [0, fora(-5, 5)] }],
  ['Evitar rotação e flexão lateral do tronco', 'Colocar peças e materiais de frente para a pessoa.', { tronco_torcido: ['nao'], tronco_inclinado: ['nao'] }],
  ['Manter o pescoço neutro', 'Elevar ou inclinar o campo visual da tarefa, para reduzir a flexão do pescoço.', { pescoco: [5, fora(-5, 9.9)], pescoco_torcido: ['nao'], pescoco_inclinado: ['nao'] }],
  ['Reduzir a flexão, a abdução e a elevação dos ombros', 'Baixar ou aproximar a zona de alcance.', { braco: [10, fora(-19.9, 19.9)], ombro_elevado: ['nao'], braco_abduzido: ['nao'], bracos_altura: ['abaixo'] }],
  ['Manter a flexão do cotovelo entre 60 e 100 graus', 'Ajustar a altura da bancada à altura do cotovelo.', { antebraco: [80, fora(60.1, 99.9)], antebraco_cruza: ['nao'] }],
  ['Manter o punho neutro, sem desvio radial ou ulnar', 'Trocar a ferramenta ou mudar a posição da peça.', { punho: ['neutro'], punho_desviado: ['nao'], punho_torcido: ['nao'] }],
  ['Apoio bilateral dos pés, sem flexão dos joelhos', 'Elevar a área de trabalho e dar apoio firme aos pés.', { posicao: ['duas', v => ['uma', 'ajoelhado', 'cocoras'].includes(v)], joelho: [0, v => v >= 30] }],
  ['Reduzir a carga/ força', 'Dividir a carga ou usar carrinho, mesa ou balancim.', { carga: [1, v => v >= 2], forca_repetida: ['nao'], choque: ['nao'] }],
  ['Melhorar a pega', 'Usar caixa com alça ou cabo melhor.', { pega: ['boa'] }],
  ['Reduzir a repetitividade e a postura estática', 'Fazer rodízio, pausas e mudança de posição.', { estatico: ['nao'], repeticao: ['nao'], repeticao_curta: ['nao'], mudanca: ['nao'] }],
];
function aplicar(f, muda) {
  const n = { ...f }; let mudou = false;
  for (const [id, [v, ruim]] of Object.entries(muda)) if (f[id] != null && f[id] !== v && (!ruim || ruim(f[id])) && !(id === 'joelho' && f.posicao === 'sentado')) { n[id] = v; mudou = true; }
  return mudou ? n : null;
}
const peso = r => Object.values(r).reduce((t, m) => t + (m.min + 2 * m.max) / m.maximo, 0);
const trocas = (a, b) => Object.keys(a).filter(m => a[m].min !== b[m].min || a[m].max !== b[m].max).map(m => ({ metodo: m, de: a[m], para: b[m] }));
export function melhorias(f) {
  const base = calcular(f), l = [];
  for (const [nome, acao, muda] of ALAVANCAS) { const n = aplicar(f, muda); if (!n) continue; const r = calcular(n), ganho = peso(base) - peso(r); if (ganho > 1e-9) l.push({ nome, acao, ganho, trocas: trocas(base, r) }); }
  l.sort((a, b) => b.ganho - a.ganho);
  // Junta até três mudanças, sempre a que mais ajuda por cima das anteriores.
  let atual = f, r0 = base; const juntas = [];
  while (juntas.length < 3) {
    let melhor = null;
    for (const [nome, acao, muda] of ALAVANCAS) { if (juntas.some(j => j.nome === nome)) continue; const n = aplicar(atual, muda); if (!n) continue; const r = calcular(n), g = peso(r0) - peso(r); if (g > 1e-9 && (!melhor || g > melhor.g + 1e-9)) melhor = { nome, acao, n, r, g }; }
    if (!melhor) break; juntas.push({ nome: melhor.nome, acao: melhor.acao }); atual = melhor.n; r0 = melhor.r;
  }
  return { lista: l, juntas, trocasJuntas: trocas(base, r0) };
}
// ---------- Dá para confiar? ----------
export function sensibilidade(f, ids, erro = 10) {
  const base = calcular(f), alvo = ids.filter(i => typeof f[i] === 'number'), r = {};
  for (const m of Object.keys(base)) r[m] = { min: base[m].min, max: base[m].max, muda: false, por: [] };
  const prova = (n, id) => { const c = calcular(n); for (const m of Object.keys(c)) { if (c[m].min < r[m].min) r[m].min = c[m].min; if (c[m].max > r[m].max) r[m].max = c[m].max; if (c[m].leitura !== base[m].leitura) { r[m].muda = true; if (id && !r[m].por.includes(id)) r[m].por.push(id); } } };
  for (const i of alvo) for (const d of [-erro, erro]) prova({ ...f, [i]: f[i] + d }, i);
  for (const d of [-erro, erro]) prova(Object.fromEntries(Object.entries(f).map(([k, v]) => [k, alvo.includes(k) ? v + d : v])));
  return { medidas: alvo, metodos: r };
}
// ---------- Exposição por segmento, ao longo do vídeo ----------
// Faixas com os cortes do RULA e do REBA. "pts": pontos da postura no método (no joelho, 1 + o acréscimo do REBA). Não é um método publicado.
const FAIXAS_SEG = {
  tronco: ['Tronco', 3, [['Extensão acima de 20 graus', 3, -20], ['Extensão até 20 graus', 2, -5], ['Neutro', 1, 5], ['Flexão até 20 graus', 2, 20], ['Flexão de 20 a 60 graus', 3, 60], ['Flexão acima de 60 graus', 4, Infinity]]],
  braco: ['Ombro', 2, [['Extensão acima de 20 graus', 2, -20], ['Neutro, até 20 graus', 1, 20], ['Flexão de 20 a 45 graus', 2, 45], ['Flexão de 45 a 90 graus', 3, 90], ['Flexão acima de 90 graus', 4, Infinity]]],
  antebraco: ['Cotovelo', 9, [['Flexão abaixo de 60 graus', 2, 60], ['Flexão de 60 a 100 graus', 1, 100], ['Flexão acima de 100 graus', 2, Infinity]]],
  joelho: ['Joelho', 2, [['Flexão até 30 graus', 1, 30], ['Flexão de 30 a 60 graus', 2, 60], ['Flexão acima de 60 graus', 3, Infinity]]],
};
export function faixaDoAngulo(id, v) { const [rotulo, pts] = FAIXAS_SEG[id][2].find(f => v < f[2]) || FAIXAS_SEG[id][2].at(-1); return { rotulo, pts }; }
const FOLGA = 3; // graus: tremor da medida em cima de um corte não conta como nova entrada na faixa
// amostras: [{ t, angulos: {...} ou null, em3d }], na ordem do vídeo. "i" nos piores momentos é a posição da amostra.
export function porSegmento(amostras) {
  const n = amostras.length; if (n < 5) return [];
  const dt = (amostras[n - 1].t - amostras[0].t) / (n - 1); if (!(dt > 0)) return [];
  return Object.entries(FAIXAS_SEG).map(([id, [nome, minimo, defs]]) => {
    const faixas = defs.map(([rotulo, pts, ate], k) => ({ rotulo, pts, de: k ? defs[k - 1][2] : -Infinity, ate, n: 0, vezes: 0, maior: 0 }));
    const trechos = []; let atual = -1, buraco = 9, medidas = 0, em3d = 0;
    amostras.forEach((a, i) => {
      const v = a.angulos?.[id]; if (v == null) { buraco++; return; }
      let k = faixas.findIndex(f => v < f.ate); if (k < 0) k = faixas.length - 1;
      if (buraco <= 1 && k !== atual && v > faixas[atual].de - FOLGA && v < faixas[atual].ate + FOLGA) k = atual;
      // Uma amostra perdida não encerra o trecho. Falha maior encerra, mas só conta como nova vez se a faixa mudou.
      if (k !== atual) faixas[k].vezes++; else if (buraco > 1) faixas[k].incerto = true;
      if (k !== atual || buraco > 1) trechos.push({ k, n: 0, i, v, solto: buraco > 1 });
      const t = trechos.at(-1); t.n++; if (Math.abs(v) > Math.abs(t.v)) { t.v = v; t.i = i; }
      faixas[k].n++; medidas++; em3d += +!!a.em3d; atual = k; buraco = 0;
    });
    if (medidas < 5) return { id, nome, medido: 0, faixas: [], picos: [] };
    for (const t of trechos) { const f = faixas[t.k]; f.maior = Math.max(f.maior, t.n); }
    // Piores momentos: o maior ângulo de cada trecho em que a postura chegou ao ponto mais alto antes de melhorar, no máximo três.
    const pt = t => (t ? faixas[t.k].pts : 0), saidas = trechos.filter((t, j) => pt(t) >= minimo && (t.solto || pt(trechos[j - 1]) < pt(t)) && (!trechos[j + 1] || trechos[j + 1].solto || pt(trechos[j + 1]) < pt(t)));
    const seg = medidas * dt;
    return { id, nome, medido: Math.round(100 * medidas / n), em3d: Math.round(100 * em3d / medidas),
      faixas: faixas.filter(f => f.n).map(f => ({ rotulo: f.rotulo, pts: f.pts, pct: 100 * f.n / medidas, s: f.n * dt, vezes: f.vezes, incerto: !!f.incerto, porMin: seg >= 30 && medidas >= 0.7 * n && !f.incerto ? f.vezes * 60 / seg : null, maior: f.maior * dt })),
      picos: saidas.sort((a, b) => faixas[b.k].pts - faixas[a.k].pts || Math.abs(b.v) - Math.abs(a.v)).slice(0, 3).map(p => ({ i: p.i, v: p.v, rotulo: faixas[p.k].rotulo, pts: faixas[p.k].pts })) };
  });
}
// Resumo curto, para o parecer: sai da mesma conta, para os números nunca divergirem.
export function exposicao(segs) {
  const soma = (id, re) => { const g = segs.find(x => x.id === id); return g?.medido ? Math.round(g.faixas.filter(f => re.test(f.rotulo)).reduce((t, f) => t + f.pct, 0)) : null; };
  return [['Flexão do tronco de 20 graus ou mais', 'tronco', /^Flexão (de 20|acima)/], ['Flexão do tronco de 60 graus ou mais', 'tronco', /^Flexão acima/], ['Flexão do ombro de 45 graus ou mais', 'braco', /^Flexão (de 45|acima)/], ['Flexão do ombro de 90 graus ou mais', 'braco', /^Flexão acima/], ['Flexão do joelho de 60 graus ou mais', 'joelho', /^Flexão acima/]]
    .map(([nome, id, re]) => ({ nome, pct: soma(id, re) })).filter(x => x.pct != null);
}
