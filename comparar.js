// Antes e depois do mesmo posto. Só diz que mudou quando a diferença passa do que a medida erra.
import { faixaDoAngulo } from './explicar.js';

const ERRO = 10, PCT_MIN = 10; // graus e pontos percentuais: critérios do app, a conferir com a ergonomista
const ANG = { tronco: 'Tronco', braco: 'Ombro', antebraco: 'Cotovelo', joelho: 'Joelho' };
const faixa = m => (m.min === m.max ? String(m.min) : m.min + ' a ' + m.max), graus = v => { const g = Math.round(v / 5) * 5; return 'cerca de ' + Math.abs(g) + ' graus' + (g < 0 ? ' em extensão' : ''); };
const curta = l => l.split(' até ').map(x => x.split(';')[0]).join(' até ');

// O que fica guardado: números e textos curtos, sem nome de pessoa. respostas: [{id, rotulo, valor}] da tarefa.
export function retrato({ metodos, extras = [], fatos = {}, em3d = false, video = [], respostas = [], area = '', atividade = '' }) {
  return {
    metodos: Object.fromEntries(Object.entries(metodos || {}).map(([n, m]) => [n, { min: m.min, max: m.max, leitura: m.leitura }])),
    extras: Object.fromEntries(extras.map(([k, nome, r]) => [k, { nome, escore: r.escore, valor: Number.isFinite(r.valor) ? r.valor : null, prob: r.prob ?? null, leitura: r.leitura }])),
    angulos: Object.fromEntries(Object.keys(ANG).filter(k => typeof fatos[k] === 'number').map(k => [k, fatos[k]])),
    em3d: !!em3d, video: video.map(v => ({ nome: v.nome, pct: v.pct })), respostas, area, atividade,
  };
}
const sit = d => (d < 0 ? 'melhorou' : d > 0 ? 'piorou' : 'igual');
function metodo(nome, a, d) {
  const l = { grupo: 'Métodos', nome, antes: faixa(a) + ', ' + curta(a.leitura), depois: faixa(d) + ', ' + curta(d.leitura), nota: '' };
  const exatos = a.min === a.max && d.min === d.max;
  if (exatos || d.max < a.min || d.min > a.max) {
    const s = sit(d.min - a.min); if (s !== 'igual' && a.leitura === d.leitura) l.nota = 'A faixa de risco continua a mesma.';
    return { ...l, sit: s };
  }
  return { ...l, sit: 'incerto', nota: 'Faltam respostas: as pontuações possíveis se cruzam.' };
}
function outro(a, d) {
  const t = x => (x ? x.escore + ', ' + x.leitura.split(';')[0] : 'Não preenchido'), l = { grupo: 'Métodos', nome: (a || d).nome, antes: t(a), depois: t(d), nota: '' };
  if (!a || !d) return { ...l, sit: 'incerto', nota: 'Preencha o método nas duas avaliações para comparar.' };
  if (a.prob !== d.prob) return { ...l, sit: sit(d.prob - a.prob) };
  const n = x => x.valor ?? Infinity, s = n(a) === n(d) ? 'igual' : sit(n(d) < n(a) ? -1 : 1);
  return { ...l, sit: s, nota: s !== 'igual' && a.prob != null ? 'A classe de risco continua a mesma.' : '' };
}
function angulo(k, a, d) {
  const l = { grupo: 'Ângulos', nome: ANG[k], antes: graus(a), depois: graus(d), nota: '' }, pa = faixaDoAngulo(k, a), pd = faixaDoAngulo(k, d);
  if (Math.abs(a - d) < ERRO) return { ...l, sit: 'igual', nota: pa.pts !== pd.pts ? 'A diferença é menor que o erro possível da medida (' + ERRO + ' graus).' : '' };
  return { ...l, sit: sit(pd.pts - pa.pts), nota: pa.pts === pd.pts ? 'O ângulo mudou, mas a pontuação da postura é a mesma.' : '' };
}
// a e d: retratos. Devolve as linhas, uma frase de resumo e o que pode atrapalhar a comparação.
export function comparar(a, d) {
  const l = [], avisos = [];
  for (const n of Object.keys(d.metodos)) if (a.metodos[n]) l.push(metodo(n, a.metodos[n], d.metodos[n]));
  for (const k of new Set([...Object.keys(a.extras), ...Object.keys(d.extras)])) l.push(outro(a.extras[k], d.extras[k]));
  for (const k of Object.keys(ANG)) if (a.angulos[k] != null && d.angulos[k] != null) l.push(angulo(k, a.angulos[k], d.angulos[k]));
  for (const v of d.video) {
    const x = a.video.find(y => y.nome === v.nome); if (!x || (!x.pct && !v.pct)) continue; const dif = v.pct - x.pct, pouco = Math.abs(dif) < PCT_MIN;
    l.push({ grupo: 'Tempo do vídeo', nome: v.nome, antes: x.pct + '% do tempo', depois: v.pct + '% do tempo', sit: pouco ? 'igual' : sit(dif), nota: dif && pouco ? 'Diferença pequena demais para um vídeo curto.' : '' });
  }
  const ra = new Map(a.respostas.map(r => [r.id, r])), rd = new Map(d.respostas.map(r => [r.id, r])), SEM = 'Não informado';
  const mudou = [...new Set([...ra.keys(), ...rd.keys()])].map(k => [ra.get(k), rd.get(k)]).filter(([x, y]) => x?.valor !== y?.valor)
    .map(([x, y]) => ({ nome: (x || y).rotulo, antes: x?.valor || SEM, depois: y?.valor || SEM }));
  if (a.area !== d.area) avisos.push('O tipo de trabalho é diferente nas duas avaliações.');
  if (a.atividade && d.atividade && a.atividade !== d.atividade) avisos.push('A descrição do que a pessoa faz é diferente: confira se é a mesma operação.');
  if (!!a.video.length !== !!d.video.length) avisos.push('Uma avaliação usou vídeo e a outra, foto: o tempo em cada postura não dá para comparar.');
  if (a.em3d || d.em3d) avisos.push((a.em3d && d.em3d ? 'Nas duas avaliações' : a.em3d ? 'Na avaliação de antes' : 'Na avaliação de depois') + ' a pessoa não estava de lado: os ângulos são estimados em 3D, com menos precisão.');
  if (mudou.some(m => m.antes === SEM || m.depois === SEM)) avisos.push('Há respostas dadas só em uma das avaliações: parte da diferença pode vir daí, e não do posto.');
  avisos.push('Uma imagem mostra só um instante. Compare o mesmo momento da operação, de preferência com a mesma pessoa e o mesmo lado do corpo.');
  const quais = s => l.filter(x => x.grupo === 'Métodos' && x.sit === s).map(x => x.nome), e = t => (t.length > 1 ? t.slice(0, -1).join(', ') + ' e ' + t.at(-1) : t[0]);
  const partes = [['piorou', 'piorou em '], ['melhorou', 'melhorou em '], ['igual', 'ficou igual em '], ['incerto', 'sem conclusão em ']].map(([s, t]) => [t, quais(s)]).filter(([, q]) => q.length).map(([t, q]) => t + e(q));
  return { linhas: l, mudou, resumo: partes.length ? 'Pela pontuação dos métodos, do antes para o depois: ' + partes.join('; ') + '.' : 'Nenhum método foi calculado nas duas avaliações.', avisos };
}
