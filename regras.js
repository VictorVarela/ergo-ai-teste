// Cópia em JavaScript de metodos.py, perguntas.py e narracao.py (servidor-postura).
// As tabelas vêm de dados.js, gerado do Python. Os testes comparam as duas versões.
import { CAMPOS, PARTES, TABELAS } from './dados.js';

const { RULA_A, RULA_B, RULA_C, REBA_A, REBA_B, REBA_C, OWAS } = TABELAS;
export const POR_ID = Object.fromEntries(CAMPOS.map(c => [c.id, c]));
const REDUTORES = new Set(['braco_apoiado']);
const s = (f, ...ids) => +ids.some(i => f[i] === 'sim');

function braco(f) {
  const g = f.braco, base = g > -20 && g < 20 ? 1 : g < 45 ? 2 : g < 90 ? 3 : 4;
  return Math.max(1, Math.min(6, base + s(f, 'ombro_elevado') + s(f, 'braco_abduzido') - s(f, 'braco_apoiado')));
}
const antebraco = f => (f.antebraco > 60 && f.antebraco < 100 ? 1 : 2);
const CALC = {
  rula_a(f) {
    const punho = { neutro: 1, ate15: 2, mais15: 3 }[f.punho] + s(f, 'punho_desviado');
    return RULA_A[(braco(f) - 1) * 3 + antebraco(f) + s(f, 'antebraco_cruza') - 1][(punho - 1) * 2 + s(f, 'punho_torcido')];
  },
  rula_b(f) {
    const g = f.pescoco, t = Math.abs(f.tronco);
    const pescoco = (g < -5 ? 4 : g < 10 ? 1 : g < 20 ? 2 : 3) + s(f, 'pescoco_torcido') + s(f, 'pescoco_inclinado');
    const tronco = (t <= 5 ? 1 : t < 20 ? 2 : t < 60 ? 3 : 4) + s(f, 'tronco_torcido') + s(f, 'tronco_inclinado');
    return RULA_B[pescoco - 1][(tronco - 1) * 2 + (['duas', 'sentado'].includes(f.posicao) ? 1 : 2) - 1];
  },
  rula_extra(f) {
    const kg = f.carga, r = s(f, 'forca_repetida');
    return (s(f, 'choque') ? 3 : kg < 2 ? 0 : kg < 10 ? 1 + r : 2 + r) + s(f, 'estatico', 'repeticao');
  },
  reba_a(f) {
    const t = f.tronco, g = f.pescoco, k = f.joelho;
    const tronco = (Math.abs(t) <= 5 ? 1 : Math.abs(t) < 20 ? 2 : t < 60 ? 3 : 4) + s(f, 'tronco_torcido', 'tronco_inclinado');
    const pescoco = (g >= -5 && g < 20 ? 1 : 2) + s(f, 'pescoco_torcido', 'pescoco_inclinado');
    const pernas = (['uma', 'ajoelhado', 'cocoras'].includes(f.posicao) ? 2 : 1) + (f.posicao === 'sentado' ? 0 : k < 30 ? 0 : k < 60 ? 1 : 2);
    return REBA_A[(pescoco - 1) * 5 + tronco - 1][pernas - 1];
  },
  reba_carga: f => (f.carga < 5 ? 0 : f.carga < 10 ? 1 : 2) + s(f, 'choque'),
  reba_b: f => REBA_B[braco(f) - 1][(antebraco(f) - 1) * 3 + (f.punho === 'mais15' ? 2 : 1) + s(f, 'punho_desviado', 'punho_torcido') - 1],
  reba_pega: f => POR_ID.pega.dominio.indexOf(f.pega),
  reba_atividade: f => s(f, 'estatico') + s(f, 'repeticao_curta') + s(f, 'mudanca'),
  owas(f) {
    const costas = 1 + +(Math.abs(f.tronco) >= 20) + 2 * s(f, 'tronco_torcido', 'tronco_inclinado');
    const bracos = { abaixo: 1, um: 2, dois: 3 }[f.bracos_altura], fl = f.joelho >= 30;
    const pernas = { sentado: 1, duas: fl ? 4 : 2, uma: fl ? 5 : 3, cocoras: 4, ajoelhado: 6, andando: 7 }[f.posicao];
    return OWAS[(costas - 1) * 3 + bracos - 1][(pernas - 1) * 3 + (f.carga < 10 ? 0 : f.carga < 20 ? 1 : 2)];
  },
};

// ---------- Faixa possível ----------
const memoria = new Map();
function valores(parte, f) {
  const ids = PARTES[parte], chave = parte + JSON.stringify(ids.map(i => f[i] ?? null));
  if (memoria.has(chave)) return memoria.get(chave);
  const ops = ids.map(i => (f[i] != null ? [f[i]] : REDUTORES.has(i) ? ['nao'] : POR_ID[i].dominio));
  const saida = new Set(), atual = {};
  (function anda(n) { if (n === ids.length) return void saida.add(CALC[parte](atual)); for (const v of ops[n]) { atual[ids[n]] = v; anda(n + 1); } })(0);
  if (memoria.size > 20000) memoria.clear();
  memoria.set(chave, saida); return saida;
}
function rula(f) {
  const r = new Set();
  for (const e of valores('rula_extra', f)) for (const a of valores('rula_a', f)) for (const b of valores('rula_b', f)) r.add(RULA_C[Math.min(a + e, 8) - 1][Math.min(b + e, 7) - 1]);
  return r;
}
function reba(f) {
  const r = new Set(), A = new Set(), B = new Set();
  for (const a of valores('reba_a', f)) for (const c of valores('reba_carga', f)) A.add(a + c);
  for (const b of valores('reba_b', f)) for (const p of valores('reba_pega', f)) B.add(b + p);
  for (const a of A) for (const b of B) for (const x of valores('reba_atividade', f)) r.add(REBA_C[a - 1][b - 1] + x);
  return r;
}
const METODOS = {
  RULA: { calculo: rula, partes: ['rula_a', 'rula_b', 'rula_extra'], maximo: 7, ler: n => (n <= 2 ? [1, 'nível de ação 1; aceitável se não for mantida ou repetida'] : n <= 4 ? [2, 'nível de ação 2; investigar, pode ser preciso mudar'] : n <= 6 ? [3, 'nível de ação 3; investigar e mudar em breve'] : [4, 'nível de ação 4; investigar e mudar imediatamente']) },
  REBA: { calculo: reba, partes: ['reba_a', 'reba_carga', 'reba_b', 'reba_pega', 'reba_atividade'], maximo: 15, ler: n => (n <= 1 ? [0, 'risco insignificante; ação não necessária'] : n <= 3 ? [1, 'risco baixo; ação pode ser necessária'] : n <= 7 ? [2, 'risco moderado; ação necessária'] : n <= 10 ? [3, 'risco alto; ação necessária em breve'] : [4, 'risco muito alto; ação necessária imediatamente']) },
  OWAS: { calculo: f => valores('owas', f), partes: ['owas'], maximo: 4, ler: n => [n, ['sem ação especial', 'corrigir em breve', 'corrigir o quanto antes', 'corrigir já'][n - 1]] },
};
const limpos = fatos => Object.fromEntries(Object.entries(fatos).filter(([k, v]) => POR_ID[k] && v != null));

export function calcular(fatos) {
  const f = limpos(fatos), saida = {};
  for (const [nome, m] of Object.entries(METODOS)) {
    const vs = [...m.calculo(f)], min = Math.min(...vs), max = Math.max(...vs);
    const ids = new Set(m.partes.flatMap(p => PARTES[p]).filter(i => !REDUTORES.has(i)));
    if (f.posicao === 'sentado' || (nome === 'OWAS' && ['ajoelhado', 'cocoras', 'andando'].includes(f.posicao))) ids.delete('joelho');
    saida[nome] = {
      min, max, maximo: m.maximo,
      faltam: [...ids].filter(i => !(i in f)).map(i => POR_ID[i].rotulo.replace(/\?$/, '')),
      leitura: [...new Set([m.ler(min)[1], m.ler(max)[1]])].join(' até '),
      probabilidade: [1, 1, 2, 3, 3][m.ler(max)[0]],
    };
  }
  return saida;
}

// Escores de cada tabela, na ordem do método, com a menor e a maior possibilidade. O último é o mesmo de calcular().
export function passos(fatos) {
  const f = limpos(fatos), v = p => [...valores(p, f)], mm = l => [Math.min(...l), Math.max(...l)], soma = (a, b) => [...new Set(a.flatMap(x => b.map(y => x + y)))];
  const ra = v('rula_a'), rb = v('rula_b'), rx = v('rula_extra'), A = v('reba_a'), EA = soma(A, v('reba_carga')), Bt = v('reba_b'), EB = soma(Bt, v('reba_pega'));
  return {
    RULA: { 'Tabela A': mm(ra), 'Escore C': mm(soma(ra, rx)), 'Tabela B': mm(rb), 'Escore D': mm(soma(rb, rx)), RULA: mm([...rula(f)]) },
    REBA: { 'Tabela A': mm(A), 'Escore A': mm(EA), 'Tabela B': mm(Bt), 'Escore B': mm(EB), 'Tabela C': mm(EA.flatMap(a => EB.map(b => REBA_C[a - 1][b - 1]))), REBA: mm([...reba(f)]) },
  };
}

// ---------- Próxima pergunta ----------
function situacao(f) {
  let definidos = 0, incerteza = 0;
  for (const m of Object.values(METODOS)) {
    const vs = [...m.calculo(f)], n = new Set(vs.map(v => m.ler(v)[0])).size;
    if (n === 1) definidos++; else incerteza += n - 1 + 0.2 * (Math.max(...vs) - Math.min(...vs)) / m.maximo;
  }
  return [definidos, incerteza];
}
export function proxima(fatos, pular) {
  const f = limpos(fatos), [definidos, incerteza] = situacao(f), uteis = new Set();
  for (const m of Object.values(METODOS)) if (new Set([...m.calculo(f)].map(v => m.ler(v)[0])).size > 1) for (const p of m.partes) for (const i of PARTES[p]) if (!REDUTORES.has(i) && !(i in f)) uteis.add(i);
  let melhor = null, ganhoMelhor = 0;
  for (const i of uteis) {
    if (pular.includes(i)) continue;
    const c = POR_ID[i], dom = c.faixas.length ? c.faixas.map(x => x[0]) : c.dominio;
    const ganho = incerteza - dom.reduce((t, v) => t + situacao({ ...f, [i]: v })[1], 0) / dom.length;
    if (melhor === null || ganho > ganhoMelhor + 1e-9) { melhor = i; ganhoMelhor = ganho; }
  }
  return { pergunta: melhor, definidos, total: 3 };
}

// ---------- Respostas tiradas da descrição ----------
const UNID = { uma: 1, duas: 2, catorze: 14 };
'um dois tres quatro cinco seis sete oito nove dez onze doze treze quatorze quinze dezesseis dezessete dezoito dezenove'.split(' ').forEach((p, i) => { UNID[p] = i + 1; });
const DEZ = { vinte: 20, trinta: 30, quarenta: 40, cinquenta: 50, sessenta: 60, setenta: 70, oitenta: 80, noventa: 90 };
const N = '(\\d+(?:[.,]\\d+)?)';
const reDez = new RegExp(`\\b(${Object.keys(DEZ).join('|')})(?: e (${Object.keys(UNID).filter(k => UNID[k] < 10).join('|')}))?\\b`, 'g');
const reUnid = new RegExp(`\\b(${Object.keys(UNID).join('|')})\\b`, 'g');
const semAcento = t => t.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(reDez, (_, d, u) => DEZ[d] + (UNID[u] || 0)).replace(reUnid, (_, u) => UNID[u]).replace(/\bcem\b/g, '100');
// Termos técnicos viram as frases que as regras abaixo já entendem (igual ao narracao.py).
const TECNICOS = [[/\bsem rotacao\b/g, 'sem torcer'], [/\bsem flexao lateral\b/g, 'sem inclinar para o lado'], [/\bsem torcer (e|nem|ou) (?:sem )?flexao lateral\b/g, 'sem torcer $1 inclinar para o lado'], [/\b(?:em |com )?flexao lateral\b/g, 'inclinado para o lado'], [/\b(?:em|com) rotacao\b/g, 'torcido'], [/\bpunhos? neutros?\b/g, 'punho reto'], [/\bpunhos? (?:em|com) (?:flexao|extensao) (?:de )?(?:mais de|acima de) 15 graus\b/g, 'punho dobrado mais de 15 graus'], [/\bpunhos? (?:em|com) (?:flexao|extensao) (?:de )?ate 15 graus\b/g, 'punho dobrado ate 15 graus']];
const normal = t => TECNICOS.reduce((x, [a, b]) => x.replace(a, b), semAcento(t));

const num = t => parseFloat(t.replace(',', '.'));
function porMinuto(c) {
  let m = new RegExp(`(?:${N}\\s+\\w+\\s+)?a cada\\s+${N}\\s*(segundo|minuto|hora)`).exec(c);
  if (m) return num(m[2]) ? num(m[1] || '1') * { segundo: 60, minuto: 1, hora: 1 / 60 }[m[3]] / num(m[2]) : null;
  m = new RegExp(`${N}\\s+\\w+\\s+(?:por|ao|a cada|no)\\s+(minuto|hora)`).exec(c);
  return m ? num(m[1]) / (m[2] === 'hora' ? 60 : 1) : null;
}
const POSICOES = [['sentado', /\bsentad[oa]/], ['ajoelhado', /\bajoelhad[oa]/], ['cocoras', /\b(agachad[oa]|agacha|cocoras)\b/], ['duas', /\bem pe\b|\bde pe\b/], ['andando', /\b(andando|anda|caminha|caminhando)\b/], ['uma', /\b(numa|em 1|em so 1) perna\b/]];

export function extrair(texto) {
  const achados = new Map();
  const junta = (id, v, t) => { if (!achados.has(id)) achados.set(id, new Map()); if (!achados.get(id).has(v)) achados.get(id).set(v, t); };
  for (const f of texto.split(/[.;!?\n]+(?=\s|$)/)) { const m = /\bpunhos? dobrados?,? (mais de|ate) 15 graus\b/.exec(normal(f)); if (m) junta('punho', m[1] === 'mais de' ? 'mais15' : 'ate15', f.trim()); }
  for (let t of texto.split(/[.;!?\n]+(?=\s|$)|,(?!\d)/)) {
    t = t.trim(); const c = normal(t); if (!c) continue;
    if (/\bsem alcas?\b/.test(c)) junta('pega', 'ruim', t);
    for (const [p, re] of [['tronco', /\b(tronco|coluna|corpo)\b/], ['pescoco', /\b(pescoco|cabeca)\b/]]) if (re.test(c)) {
      if (/\bsem torcer\b/.test(c)) junta(p + '_torcido', 'nao', t);
      if (/\bsem (torcer (e|nem|ou) )?inclinar para o lado\b/.test(c)) junta(p + '_inclinado', 'nao', t);
    }
    if (/\bsem trancos?\b/.test(c)) junta('choque', 'nao', t);
    if (/\b(nao|sem|nunca|nem)\b/.test(c)) continue;
    for (const m of c.matchAll(new RegExp(`${N}\\s*(kg|quilos?|kilos?|quilogramas?|gramas?)\\b`, 'g'))) { const kg = num(m[1]) / (m[2].startsWith('grama') ? 1000 : 1); if (kg <= 1000) junta('carga', kg, t); }
    const taxa = porMinuto(c); if (taxa !== null) junta('repeticao', taxa >= 4 ? 'sim' : 'nao', t);
    for (const [v, re] of POSICOES) if (re.test(c)) junta('posicao', v, t);
    if (/\b(torc\w+|gir\w+|vir(a|ando|ado|ada))\b/.test(c)) {
      if (/\b(tronco|coluna|corpo)\b/.test(c)) junta('tronco_torcido', 'sim', t);
      if (/\b(pescoco|cabeca)\b/.test(c)) junta('pescoco_torcido', 'sim', t);
      if (/\b(punhos?)\b/.test(c)) junta('punho_torcido', 'sim', t);
    }
    if (/\b(acima d[oa]s? (ombros?|cabeca)|ao alto|bracos levantados)\b/.test(c) && /\b(bracos?|maos?)\b/.test(c)) junta('bracos_altura', /\b(bracos|maos)\b/.test(c) ? 'dois' : 'um', t);
    if (/\bbracos abaixo d[oa]s? ombros?\b/.test(c)) junta('bracos_altura', 'abaixo', t);
    if (/\binclinad[oa]s? para o lado\b/.test(c)) { if (/\b(tronco|coluna|corpo)\b/.test(c)) junta('tronco_inclinado', 'sim', t); if (/\b(pescoco|cabeca)\b/.test(c)) junta('pescoco_inclinado', 'sim', t); }
    if (/\bpunhos? retos?\b/.test(c)) junta('punho', 'neutro', t);
    { const m = /\bombros? (baixos?|elevados?)\b/.exec(c); if (m) junta('ombro_elevado', m[1].startsWith('baixo') ? 'nao' : 'sim', t); }
    { const m = /\bpega (boa|razoavel|ruim)$/.exec(c); if (m) junta('pega', m[1], t); }
    if (/\b(agachad[oa]|agacha|de cocoras)\b/.test(c)) junta('joelho', 70, t);
    if (/\b(impactos?|pancadas?|golpes?|martel\w+|trancos?)\b/.test(c)) junta('choque', 'sim', t);
    if (/\bcom alcas?\b/.test(c)) junta('pega', 'boa', t);
    if (/\b(parad[oa]|mesma posicao|mesma postura)\b/.test(c) && new RegExp(`${N}\\s*(minutos?|horas?)|tempo todo|muito tempo`).test(c)) { const m = new RegExp(`${N}\\s*(minuto|hora)`).exec(c); if (!m || m[2] === 'hora' || num(m[1]) > 1) junta('estatico', 'sim', t); }
  }
  const saida = [];
  for (const [id, vs] of achados) {
    let valor;
    if (id === 'carga' || id === 'joelho') valor = Math.max(...vs.keys()); else if (vs.size === 1) valor = [...vs.keys()][0]; else if (id === 'repeticao') valor = 'sim'; else continue;
    const c = POR_ID[id], legivel = c.tipo === 'numero' ? String(valor).replace('.', ',') + ' ' + c.unidade : c.opcoes.find(o => o[0] === valor)[1];
    saida.push({ id, valor, rotulo: c.rotulo.replace(/\?$/, ''), legivel, trecho: vs.get(valor).slice(0, 200) });
  }
  return saida;
}
