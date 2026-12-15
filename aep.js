// AEP e AET no modelo da ergonomista, montadas no próprio aparelho. TESTE, sem validade.
// Cópia em JS de servidor-postura/modelo_ergo.py, redacao.py e documentos.py (blocos). O teste aep.test.mjs confere que sai igual ao Python.
import { chamar } from './ia.js';
import { LISTAS } from './listas.js';
import { calcular } from './regras.js';

const enumera = (ini, nomes, pref, sep = ' ') => nomes.map((n, i) => [`${ini}.${i + 1}${sep}${n}`, `${pref}_${i + 1}`]);
export const AMPLITUDES = [
  ['Cervical — Flexão', 'L_AMP_CERV_FLEX'], ['Cervical — Extensão', 'L_AMP_CERV_EXT'], ['Cervical — Inclinação Lateral', 'L_AMP_CERV_INCL'], ['Cervical — Rotação', 'L_AMP_CERV_ROT'],
  ['Coluna Torácica — Flexão/Rotação', 'L_AMP_TORACICA'],
  ['Coluna Lombar/Tronco — Flexão', 'L_AMP_LOMB_FLEX'], ['Coluna Lombar/Tronco — Extensão', 'L_AMP_LOMB_EXT'], ['Coluna Lombar/Tronco — Inclinação Lateral', 'L_AMP_LOMB_INCL'], ['Coluna Lombar/Tronco — Rotação', 'L_AMP_LOMB_ROT'],
  ['Ombro D — Flexão', 'L_AMP_OMBRO_FLEX'], ['Ombro D — Abdução', 'L_AMP_OMBRO_ABD'], ['Ombro E — Flexão', 'L_AMP_OMBRO_FLEX'], ['Ombro E — Abdução', 'L_AMP_OMBRO_ABD'],
  ['Cotovelo D — Flexão', 'L_AMP_COTOVELO'], ['Cotovelo E — Flexão', 'L_AMP_COTOVELO'],
  ['Antebraço D — Pronação/Supinação', 'L_AMP_ANTEBRACO'], ['Antebraço E — Pronação/Supinação', 'L_AMP_ANTEBRACO'],
  ['Punho D — Flexão', 'L_AMP_PUNHO_FLEXEXT'], ['Punho D — Extensão', 'L_AMP_PUNHO_FLEXEXT'], ['Punho D — Desvio Ulnar/Radial', 'L_AMP_PUNHO_DESVIO'],
  ['Punho E — Flexão', 'L_AMP_PUNHO_FLEXEXT'], ['Punho E — Extensão', 'L_AMP_PUNHO_FLEXEXT'], ['Punho E — Desvio Ulnar/Radial', 'L_AMP_PUNHO_DESVIO'],
  ['Quadril — Flexão', 'L_AMP_QUADRIL_FLEX'], ['Quadril — Abdução', 'L_AMP_QUADRIL_ABD'],
  ['Joelho D — Flexão', 'L_AMP_JOELHO_FLEX'], ['Joelho E — Flexão', 'L_AMP_JOELHO_FLEX'],
  ['Tornozelo D — Flexão Dorsal', 'L_AMP_TORNOZELO_DORSAL'], ['Tornozelo D — Flexão Plantar', 'L_AMP_TORNOZELO_PLANTAR'],
  ['Tornozelo E — Flexão Dorsal', 'L_AMP_TORNOZELO_DORSAL'], ['Tornozelo E — Flexão Plantar', 'L_AMP_TORNOZELO_PLANTAR'],
];
export const FISICOS = enumera(11, ['Postura Ortostática em Longos Períodos', 'Postura Sentada por Longos Períodos', 'Força Aplicada', 'Altura de Trabalho', 'Deslocamento',
  'Espaços de Trabalho', 'Empurrar e Puxar', 'Elevação de Membros Superiores', 'Posturas Extremas', 'Instabilidade', 'Manuseio de Carga',
  'Mobiliário e Acessórios Inadequados', 'Repetitividade', 'Alcance Horizontal', 'Vibração', 'Outros'], 'L_FIS_1');
export const COGNITIVOS = enumera(12, ['Concentração', 'Memória', 'Tomada de Decisão', 'Resolução de Problemas', 'Processamento de Informações', 'Carga Mental'], 'L_COG_2');
export const ORGANIZACIONAIS = enumera(13, ['Pausas para Descanso', 'Turnos de Trabalho', 'Remuneração por Produção', 'Ritmo de Trabalho', 'Metas de Trabalho', 'Capacitação Técnica'], 'L_ORG_3');
export const PSICOSSOCIAIS = enumera(14, ['Estresse Laboral', 'Relações Hierárquicas', 'Relações em Equipe'], 'L_PSI_4');
export const MESA = ['15.1-Altura do tampo', '15.2-Profundidade do tampo', '15.3-Largura do tampo', '15.4-Espaço livre para as pernas — altura',
  '15.5-Espaço livre para as pernas — largura', '15.6-Espaço livre para as pernas — profundidade', '15.7-Estabilidade e acabamento da estrutura'];
export const CADEIRA = ['16.1-Altura do assento', '16.2-Profundidade do assento', '16.3-Largura do assento', '16.4-Encosto (regulagem e apoio lombar)',
  '16.5-Apoia-braços', '16.6-Base giratória e rodízios', '16.7-Estabilidade geral'];
export const POSTURAS = ['Em Pé', 'Sentado', 'Deitado', 'Ajoelhado', 'Cócoras'];
export const AVISO = 'Rascunho gerado pelo Ergo AI (teste, sem validade técnica ou legal). Os campos em amarelo foram sugeridos '
  + 'a partir das medidas da imagem, das respostas e da IA, e precisam ser conferidos pela ergonomista.';
export const A_PREENCHER = 'A preencher';

// ---------- Sugestões a partir das medidas (só o que a medida sustenta) ----------
function faixas(opcao) {
  const m = opcao.match(/\(([^)]*°[^)]*)\)/); if (!m) return [];
  const saida = [];
  for (const parte of m[1].split(' ou ')) {
    const n = (parte.match(/\d+(?:[.,]\d+)?/g) || []).map(x => parseFloat(x.replace(',', '.')));
    if (parte.includes('>')) saida.push([n[0], Infinity]); else if (parte.includes('<')) saida.push([-Infinity, n[0]]); else if (n.length === 2) saida.push([n[0], n[1]]);
  }
  return saida;
}
export const faixa = (lista, graus) => LISTAS[lista].find(o => faixas(o).some(([a, b]) => a <= graus && graus <= b)) ?? null;
const sug = (texto, obs = '') => ({ texto, obs, sugerido: true });
const frase = (lista, nivel, obs) => sug(LISTAS[lista][nivel - 1], obs);
const g0 = x => x.toFixed(0);
const virgula = s => s.replace('.', ',');

export function sugerir(fatos, extras = {}) {
  const f = Object.fromEntries(Object.entries(fatos || {}).filter(([, v]) => v != null)), amp = {};
  const lados = (base, v) => { for (const l of ['D', 'E']) amp[base.replace('#', l)] = { ...v }; };
  if ('pescoco' in f) {
    const g = f.pescoco;
    amp['Cervical — Flexão'] = sug(faixa('L_AMP_CERV_FLEX', Math.max(g, 0)) || '', `Medido pela imagem: ${g0(g)}° (não desconta a postura neutra).`);
    amp['Cervical — Extensão'] = sug(LISTAS.L_AMP_CERV_EXT[g < -5 ? 1 : 0], 'Pela imagem.');
  }
  if ('tronco' in f) {
    const g = f.tronco;
    amp['Coluna Lombar/Tronco — Flexão'] = sug(faixa('L_AMP_LOMB_FLEX', Math.max(g, 0)) || '', `Medido pela imagem: ${g0(g)}°.`);
    amp['Coluna Lombar/Tronco — Extensão'] = sug(LISTAS.L_AMP_LOMB_EXT[g < -5 ? 1 : 0], 'Pela imagem.');
  }
  if ('braco' in f && f.braco >= 0) lados('Ombro # — Flexão', sug(faixa('L_AMP_OMBRO_FLEX', f.braco) || '', `Medido pela imagem: ${g0(f.braco)}°. Lado não separado.`));
  if ('antebraco' in f) lados('Cotovelo # — Flexão', sug(faixa('L_AMP_COTOVELO', f.antebraco) || '', `Medido pela imagem: ${g0(f.antebraco)}°. Lado não separado.`));
  if (['neutro', 'ate15'].includes(f.punho)) for (const l of ['D', 'E']) amp[`Punho ${l} — Flexão`] = sug(LISTAS.L_AMP_PUNHO_FLEXEXT[0], 'Resposta: punho até 15°.');
  else if (f.punho === 'mais15') for (const l of ['D', 'E']) amp[`Punho ${l} — Flexão`] = sug('', 'Punho acima de 15°, em flexão ou extensão: medir para classificar.');
  // Joelho e quadril ficam para a ergonomista: a referência dela é de outra convenção. [a confirmar]

  const fis = {}, carga = f.carga, sim = k => f[k] === 'sim';
  if (carga != null || 'forca_repetida' in f) {
    const n = (carga || 0) >= 10 || sim('forca_repetida') ? 3 : (carga || 0) >= 3 ? 2 : 1;
    fis['11.3 Força Aplicada'] = frase('L_FIS_1_3', n, carga != null ? `Carga/ força informada: ${carga} kg.` : '');
  }
  const alto = f.bracos_altura === 'dois' || (f.braco ?? 0) > 90;
  if ('bracos_altura' in f || 'braco' in f) {
    const n = !(alto || f.bracos_altura === 'um') ? 1 : sim('repeticao') || sim('estatico') ? 3 : 2;
    fis['11.8 Elevação de Membros Superiores'] = frase('L_FIS_1_8', n, 'Pela imagem e pelas respostas.');
  }
  const extremos = Object.entries(amp).filter(([, v]) => v.texto.startsWith('Alto Risco') || v.texto.startsWith('Presença')).map(([r]) => r);
  if (Object.keys(amp).length) {
    const n = !extremos.length ? 1 : sim('repeticao') || sim('estatico') ? 3 : 2;
    fis['11.9 Posturas Extremas'] = frase('L_FIS_1_9', n, extremos.length ? 'Em alto risco: ' + [...new Set(extremos)].join('; ') + '.' : 'Nenhuma amplitude em alto risco nas medidas.');
  }
  const il = extras.niosh_il;
  if (il != null) fis['11.11 Manuseio de Carga'] = frase('L_FIS_1_11', il <= 1 ? 1 : 3, ilTxt(il));
  if ('repeticao' in f) fis['11.13 Repetitividade'] = frase('L_FIS_1_13', f.repeticao === 'sim' ? 2 : 1, 'Pela resposta sobre repetição (4 ou mais por minuto).');

  const posturas = Object.fromEntries(POSTURAS.map(p => [p, '']));
  if (['duas', 'uma', 'andando'].includes(f.posicao)) posturas['Em Pé'] = 'Sim';
  else if (f.posicao === 'sentado') posturas.Sentado = 'Sim';
  else if (f.posicao === 'ajoelhado') posturas.Ajoelhado = 'Sim';
  else if (f.posicao === 'cocoras') posturas['Cócoras'] = 'Sim';

  // A ergonomista escolhe as ferramentas (escolhidas); sem escolha, RULA, REBA e o NIOSH calculado.
  const escolhidas = extras.escolhidas ?? null, quer = n => escolhidas == null || escolhidas.includes(n);
  const outras = (extras.outras || []).filter(x => quer(x.texto));
  const ferramentas = [];
  for (const [nome, m] of Object.entries(calcular(f))) {
    if (nome === 'OWAS' || !quer(nome)) continue; // ela não usa OWAS
    const esc = m.min === m.max ? String(m.min) : `${m.min} a ${m.max}`;
    ferramentas.push({ ...sug(nome, ''), resultado: `Pontuação ${esc} (máx. ${m.maximo}): ${m.leitura}.`, risco: { 1: 'Baixo', 2: 'Moderado', 3: 'Alto' }[m.probabilidade],
      estruturas: nome === 'RULA' ? 'Membros superiores, pescoço e tronco' : 'Corpo inteiro' });
  }
  if (il != null && quer('NIOSH') && !outras.some(x => x.texto === 'NIOSH')) ferramentas.push({ ...sug('NIOSH', ''), resultado: 'Í' + ilTxt(il).slice('NIOSH: í'.length), risco: il <= 1 ? 'Baixo' : il <= 3 ? 'Moderado' : 'Alto', estruturas: 'Coluna lombar' });
  ferramentas.push(...outras.map(x => ({ ...sug(String(x.texto ?? ''), ''), ...Object.fromEntries(['resultado', 'risco', 'estruturas'].map(k => [k, String(x[k] || '')])) })));
  return { amplitudes: amp, fisicos: fis, posturas, ferramentas };
}

// Índice de levantamento; 100 ou mais quer dizer que uma condição passa do limite do método.
const ilTxt = il => (il >= 100 ? 'NIOSH: índice de levantamento acima do limite (uma condição passa do limite do método).' : virgula(`NIOSH: índice de levantamento ${il.toFixed(2)}.`));
const soEscolha = e => (e && e.escolhidas != null ? { escolhidas: e.escolhidas, outras: e.outras || [] } : {});
export function aepInicial(ident, fatos, nioshIl = null, hoje = '', escolha = null) {
  const g = k => String(ident?.[k] || '').trim(), posto = g('posto') || g('setor') || 'AEP';
  return {
    aba: posto.slice(0, 31),
    identificacao: [['Data da Coleta:', hoje], ['Nome da Empresa:', g('empresa')], ['Unidade:', ''], ['Setor:', g('setor')], ['Posto de Trabalho/GHE:', g('posto')], ['Função ou Cargo:', ''], ['Ergonomista:', g('avaliador')]],
    populacao: ['Número de Funcionários Total Posto:', 'Número de Funcionários Observados:', 'Gênero:', 'Idade:', 'Tempo de Empresa (Números):'].map(r => [r, '']),
    tarefa_rh: '',
    organizacao: ['5.1 -Pausas', '5.2-Treinamentos', '5.3-Rodízio entre postos', '5.4-Horas Extras / Banco de Horas'].map(r => [r, '', '']),
    ambiente: ['Conforto Térmico', 'Conforto Acústico', 'Iluminamento'].map(r => [r, '']),
    ...sugerir(fatos, { ...(nioshIl != null ? { niosh_il: nioshIl } : {}), ...soEscolha(escolha) }),
  };
}

// ---------- AET ----------
const NUM_AET = { 11: '17', 12: '18', 13: '19', 14: '20', 15: '21', 16: '22' };
export const AGENTES = ['Ruído', 'Iluminância', 'Temperatura Efetiva', 'Umidade Relativa do Ar', 'Velocidade do Ar'];
export const PROCESSO = ['Produto / Peça / Serviço / Part Number Observado', 'Processo ou Operação Avaliada', 'Meta de Produção (se existente)',
  'Produção Média Realizada', 'Volume Diário de Produção / Atendimento', 'Ritmo de Produção (Takt Time)', 'Tempo de Ciclo Observado',
  'Existe monitoramento de produtividade?', 'Existe cobrança por metas?', 'Existe indicador individual de desempenho?',
  'Variação da demanda', 'Períodos de pico produtivo', 'Consequência do não atingimento da meta', 'Observações do trabalhador sobre o ritmo de trabalho'];
export const PLANO = ['Ref', 'Setor', 'Posto de Trabalho/Função ou Cargo', 'Descrição da Operação', 'Exigências Importantes', 'Foto',
  'Recomendação da Melhoria', 'Justificativa da Melhoria', 'Classificação do Risco Final', 'Data de Início', 'Data Final', 'Responsável', 'Status', 'Book de Evidências', 'Observações'];
const REF_FERRAMENTAS = {
  REBA: 'Hignett, S.; McAtamney, L. (2000). Rapid Entire Body Assessment (REBA). Applied Ergonomics, 31:201-205.',
  RULA: 'McAtamney, L.; Corlett, E. N. (1993). RULA: a survey method for the investigation of work-related upper limb disorders. Applied Ergonomics, 24(2):91-99.',
  NIOSH: 'Waters, T. R. et al. (1993). Revised NIOSH equation for the design and evaluation of manual lifting tasks. Ergonomics, 36(7):749-776.',
  ROSA: 'Sonne, M.; Villalta, D. L.; Andrews, D. M. (2012). Development and evaluation of an office ergonomic checklist: ROSA. Applied Ergonomics, 43(1):98-108.',
  'Strain Index': 'Moore, J. S.; Garg, A. (1995). The Strain Index. American Industrial Hygiene Association Journal, 56(5):443-458.',
  'Suzanne Rodgers': 'Rodgers, S. H. (1992). A functional job evaluation technique. Occupational Medicine: State of the Art Reviews, 7(4):679-711.',
  'KIM': 'BAuA; LASI (2001). Key Indicator Method (KIM) para movimentação manual de cargas e para empurrar e puxar. Bundesanstalt für Arbeitsschutz und Arbeitsmedizin.',
  'Liberty Mutual': 'Snook, S. H.; Ciriello, V. M. (1991). The design of manual handling tasks: revised tables of maximum acceptable weights and forces. Ergonomics, 34(9):1197-1213. ISO 11228-2:2007.',
  'OCRA': 'Colombini, D.; Occhipinti, E. et al. Método OCRA para análise e a prevenção do risco por movimentos repetitivos. São Paulo: LTr, 2008; atualização do Checklist OCRA, EPM, 2013.',
  'ERGOS': 'ENSIDESA (1989). La valoración de la Carga Mental según el método ERGOS. Empresa Nacional de Siderurgia.',
  'NASA TLX': 'Hart, S. G.; Staveland, L. E. (1988). Development of NASA TLX. Advances in Psychology, 52:139-183.',
};
export function numeroAet(rotulo) { const m = rotulo.match(/^(\d+)\./); return m ? (NUM_AET[m[1]] || m[1]) + rotulo.slice(m[1].length) : rotulo; }
export function referencias(nomes, comMobiliario = false) {
  const r = ['NR-17 – Ergonomia (Portaria MTP nº 4.218/2022 e atualizações) e Manual de Aplicação da NR-17.', 'NR-01 – Disposições Gerais e Gerenciamento de Riscos Ocupacionais (GRO/PGR).'];
  for (const [n, t] of Object.entries(REF_FERRAMENTAS)) if (nomes.some(x => (x || '').toLowerCase().includes(n.toLowerCase()))) r.push(t);
  if (comMobiliario) r.push('ABNT NBR 13962 (cadeiras para escritório) e ABNT NBR 13966 (mesas para escritório).');
  return r.map((t, i) => `${i + 1}. ${t}`);
}
export function aetInicial(ident, fatos, nioshIl = null, hoje = '', escuta = {}, escolha = null) {
  const a = aepInicial(ident, fatos, nioshIl, hoje, escolha), g = k => String(ident?.[k] || '').trim(), es = escuta || {};
  a.doc = 'AET';
  a.identificacao = [['Revisão / Versão:', 'Rev. 00'], ['Data da Coleta:', hoje], ['Nome da Empresa:', g('empresa')], ['CNPJ:', ''], ['Ramo de Atividade Econômica (CNAE):', ''],
    ['Unidade:', ''], ['Setor:', g('setor')], ['Posto de Trabalho/GHE:', g('posto')], ['Função ou Cargo:', ''], ['CBO(s):', ''], ['Ergonomista:', g('avaliador')], ['Registro Profissional (CREFITO/CRP/CREA):', '']];
  const ouvidos = String(es.ouvidos ?? '').trim();
  a.populacao = a.populacao.map(([r]) => [r, r.startsWith('Número de Funcionários Observados') ? ouvidos : '']);
  a.organizacao = ['Pausas Formalizadas', 'Treinamentos Realizados', 'Rodízio entre postos', 'Horas Extras / Banco de Horas'].map(r => [r, '', '']);
  a.entrevista = String(es.relato || '').trim();
  a.ambientais = AGENTES.map(x => [x, '', '']);
  a.processo = PROCESSO.map(x => [x, '']);
  a.riscos_psicossociais = { texto: 'Vide resultado da Pesquisa de Avaliação de Riscos Psicossociais (NR-01/GRO) aplicada ao ' + (g('posto') || 'posto/GHE') + '.', obs: '', sugerido: true };
  return a;
}
function refs(texto) {
  const saida = [];
  for (const parte of String(texto || '').split(/[,;e]\s*/)) {
    const n = (parte.match(/\d+/g) || []).map(Number);
    if (n.length === 2 && parte.includes(' a ') && n[1] - n[0] < 50) for (let i = n[0]; i <= n[1]; i++) saida.push(i); else saida.push(...n);
  }
  return [...new Set(saida)];
}
const txt = x => (x && typeof x === 'object' ? x.texto || '' : String(x ?? ''));
export function planoDeAcao(a) {
  if (a.plano) return a.plano;
  const ident = Object.fromEntries(a.identificacao || []), ops = Object.fromEntries((a.analise || []).map(x => [String(x.ref), x]));
  const risco = ['Alto', 'Moderado', 'Baixo'].find(r => txt(a.classificacao).toLowerCase().includes(r.toLowerCase())) || '';
  return (a.recomendacoes || []).map((r, i) => {
    const ns = refs(r.ref).filter(n => String(n) in ops), op = campo => ns.map(n => `Op. ${n} – ${txt(ops[n][campo])}`).join('; '), s = !!r.sugerido;
    let obs = r.ref ? 'Ref. AET: ' + r.ref : ''; if (r.tipo) obs += (obs ? ' – ' : '') + r.tipo;
    const campo = k => (r[k] && typeof r[k] === 'object' ? { texto: r[k].texto || '', sugerido: !!r[k].sugerido } : { texto: r[k] || '', sugerido: s });
    return { Ref: String(i + 1), Setor: txt(ident['Setor:']), 'Posto de Trabalho/Função ou Cargo': txt(ident['Posto de Trabalho/GHE:']),
      'Descrição da Operação': { texto: op('descricao'), sugerido: s }, 'Exigências Importantes': { texto: op('exigencias'), sugerido: s },
      'Recomendação da Melhoria': campo('recomendacao'), 'Justificativa da Melhoria': campo('justificativa'),
      'Classificação do Risco Final': r.risco ? { texto: r.risco, sugerido: false } : { texto: risco, sugerido: !!risco }, ...(r.prazo ? { 'Data Final': r.prazo } : {}), ...(r.responsavel ? { 'Responsável': r.responsavel } : {}), Observações: { texto: obs, sugerido: s } };
  });
}

// ---------- Várias operações no mesmo posto ----------
const LISTA_AMP = Object.fromEntries(AMPLITUDES), LISTA_FIS = Object.fromEntries(FISICOS);
// Fica com a opção pior (as listas vão da melhor para a pior); em empate, a primeira.
const pior = (atual, novo, l) => { const pos = x => (x && l.includes(x.texto) ? l.indexOf(x.texto) : x && !x.texto && x.obs ? 0.5 : -1); return pos(novo) > pos(atual) ? novo : atual; };
const num = v => typeof v === 'number';
const PERNAS = { duas: 'Postura em pé', uma: 'Postura em pé, em deslocamento ou apoio instável', andando: 'Postura em pé, em deslocamento', sentado: 'Postura sentada', ajoelhado: 'Postura ajoelhada', cocoras: 'Postura em cócoras' };
const semNulos = f => Object.fromEntries(Object.entries(f || {}).filter(([, v]) => v != null));
// Texto corrido da postura para "Exigências Importantes", com os termos e as faixas dela.
export function descrever(fatos) {
  const f = semNulos(fatos), tem = k => num(f[k]), sim = k => f[k] === 'sim', mais0 = g => Math.max(g, 0);
  const com = (nome, g, l) => { const z = (faixa(l, mais0(g)) || '').split(' (')[0]; return `${nome} de ${g0(g)}°` + (z ? ` (${z})` : ''); }, m = [];
  if (tem('tronco')) m.push(f.tronco < -5 ? `extensão de tronco de ${g0(-f.tronco)}°` : com('flexão de tronco', mais0(f.tronco), 'L_AMP_LOMB_FLEX'));
  for (const [k, t] of [['tronco_torcido', 'rotação de tronco'], ['tronco_inclinado', 'flexão lateral de tronco']]) if (sim(k)) m.push(t);
  if (tem('pescoco')) m.push(f.pescoco < -5 ? `extensão cervical de ${g0(-f.pescoco)}°` : com('flexão cervical', mais0(f.pescoco), 'L_AMP_CERV_FLEX'));
  for (const [k, t] of [['pescoco_torcido', 'rotação cervical'], ['pescoco_inclinado', 'flexão lateral cervical']]) if (sim(k)) m.push(t);
  if (tem('braco')) m.push(f.braco < -5 ? `extensão de ombro de ${g0(-f.braco)}°` : com('flexão de ombro', mais0(f.braco), 'L_AMP_OMBRO_FLEX'));
  if (sim('braco_abduzido')) m.push('ombro em abdução ou rotação');
  if (['um', 'dois'].includes(f.bracos_altura)) m.push(f.bracos_altura === 'um' ? 'elevação de um membro superior acima do ombro' : 'elevação dos membros superiores acima dos ombros');
  if (tem('antebraco')) m.push(com('flexão de cotovelo', f.antebraco, 'L_AMP_COTOVELO'));
  if (f.punho === 'mais15') m.push('flexão ou extensão de punho acima de 15°');
  if (tem('joelho')) m.push(`flexão de joelho de ${g0(f.joelho)}°`);
  if (tem('carga')) m.push(`manuseio de carga de ${f.carga} kg`.replace('.', ','));
  const pernas = PERNAS[f.posicao] || ''; if (!m.length) return pernas ? pernas + '.' : '';
  const l = m.length === 1 ? m[0] : m.slice(0, -1).join(', ') + ' e ' + m.at(-1);
  return pernas ? `${pernas}, com ${l}.` : l[0].toUpperCase() + l.slice(1) + '.';
}
// Legenda pronta da foto, sem números: a atividade informada e o que a postura tem de mais importante.
export function legendaPronta(fatos, feita = '') {
  const f = semNulos(fatos), g = k => f[k] ?? 0, m = [];
  if (g('tronco') >= 20 || g('tronco') < -5) m.push((g('tronco') < -5 ? 'extensão' : 'flexão') + (g('tronco') > 60 ? ' acentuada' : '') + ' de tronco');
  if (f.tronco_torcido === 'sim') m.push('rotação de tronco');
  if (g('pescoco') > 20 || g('pescoco') < -5) m.push((g('pescoco') < -5 ? 'extensão' : 'flexão') + ' cervical');
  if (f.bracos_altura === 'dois' || f.bracos_altura === 'um') m.push(f.bracos_altura === 'dois' ? 'membros superiores acima dos ombros' : 'um membro superior acima do ombro'); else if (g('braco') > 45) m.push('elevação de ombro');
  const p = { duas: 'em pé', uma: 'em pé, em deslocamento ou apoio instável', andando: 'em deslocamento', sentado: 'sentado', ajoelhado: 'ajoelhado', cocoras: 'em cócoras' }[f.posicao] || '', l = m.slice(0, 3), com = l.length > 1 ? l.slice(0, -1).join(', ') + ' e ' + l.at(-1) : l[0] || '';
  const t = [p, com && (p ? 'com ' : '') + com].filter(Boolean).join(', ') || 'postura da atividade';
  return (feita ? feita + ' – ' + t : t[0].toUpperCase() + t.slice(1)).slice(0, 150);
}
// RULA e REBA desta postura. Em faixa, não dá a classe de risco: a ponta de baixo tranquilizaria sem base.
export function escores(fatos, nomes = null) {
  const t = [];
  for (const [nome, m] of Object.entries(calcular(semNulos(fatos)))) {
    if (nome === 'OWAS' || (nomes != null && !nomes.includes(nome))) continue;
    const falta = m.faltam.map(x => x[0].toLowerCase() + x.slice(1));
    t.push(m.min === m.max ? `${nome} ${m.min} (${m.leitura.split(';')[0]}).` : `${nome} entre ${m.min} e ${m.max}; para fechar, falta responder: ` + falta.slice(0, 5).join(', ') + (falta.length > 5 ? ' e outros' : '') + '.');
  }
  return t.join(' ');
}
export const naoMedido = f => { const n = [['tronco', 'tronco'], ['pescoco', 'pescoço'], ['braco', 'ombro'], ['antebraco', 'cotovelo'], ['joelho', 'joelho']].filter(([k]) => f[k] == null).map(([, t]) => t); return n.length ? `Não medido nesta foto: ${n.join(', ')}.` : ''; };
const SEM_PESSOA = 'Foto sem pessoa: registro do posto de trabalho.', NAO_MEDIDA = 'A preencher: há pessoa na foto, mas o app não conseguiu medir a postura.', EM_3D = 'Ângulos estimados em 3D pela foto, a conferir.', INSISTIU = 'Pessoa de difícil detecção: conferir se os pontos estão no corpo.';
const linhaAnalise = (descricao, sugerido, partes, n, foto) => ({ descricao: { texto: descricao || 'A preencher', obs: '', sugerido }, exigencias: { texto: partes.filter(Boolean).join(' '), obs: '', sugerido: true },
  exposicao: { texto: 'A confirmar', obs: '', sugerido: true }, ref: String(n), foto: foto ?? null });
// Primeira linha da análise: o momento avaliado, já calculado no documento. Marca como Ref. 1 o que veio dele.
function marcarRef(a0, n, em3d) {
  const a = { ...a0 }, troca = t => (em3d ? t.replace('Medido pela imagem', 'Estimado em 3D') : t);
  for (const k of ['amplitudes', 'fisicos']) a[k] = Object.fromEntries(Object.entries(a[k] || {}).map(([r, v]) => [r, { ...v, obs: v.obs ? `Ref. ${n}: ` + troca(v.obs) : `Ref. ${n}.` }]));
  a.ferramentas = (a.ferramentas || []).map(f => ({ ...f, ref: String(n) })); return a;
}
// Ferramentas além de RULA e REBA. As incompletas ficam só na seção de ferramentas.
const outrasProntas = a => (a.ferramentas || []).filter(f => !['RULA', 'REBA'].includes(f.texto) && !f.resultado.startsWith('Incompleto')).map(f => `${f.texto}: ${f.resultado}`);
export function linhaDoMomento(a0, x, escolha = {}) {
  const a = marcarRef(a0, 1, x.em3d), outras = outrasProntas(a);
  a.analise = [linhaAnalise(x.descricao, true, [descrever(x.fatos), naoMedido(x.fatos), escores(x.fatos, escolha?.escolhidas ?? null), ...outras, x.em3d && EM_3D, x.insistiu && INSISTIU], 1, x.foto)];
  return a;
}
// Uma linha da análise por foto, com o que se viu DAQUELA postura. linhas: { descricao, escrita, fatos (null = sem pessoa), em3d, insistiu, foto }.
// Amplitudes e itens de postura ficam com o pior caso, dizendo de qual linha (Ref.) veio.
// principal: a foto das perguntas, cujos resultados já estão no documento.
export function aplicarFotos(a0, linhas, escolha = {}) {
  const pr = linhas.findIndex(x => x.principal), a = pr >= 0 ? marcarRef(a0, (a0.analise || []).length + pr + 1, linhas[pr].em3d) : { ...a0 }, outras = pr >= 0 ? outrasProntas(a) : [];
  const analise = [...(a.analise || [])], amp = { ...a.amplitudes }, fis = { ...a.fisicos }, posturas = { ...a.posturas };
  let nomes = (escolha?.escolhidas || []).filter(n => ['RULA', 'REBA'].includes(n)); if (!nomes.length) nomes = ['REBA'];
  // RULA e REBA de todas as posturas saem em uma linha só, com as referências.
  const juntas = new Map((a.ferramentas || []).filter(f => nomes.includes(f.texto) && f.ref).map(f => [f.texto, [[+f.ref, f]]])), ferramentas = (a.ferramentas || []).filter(f => !juntas.has(f.texto));
  for (const x of linhas) {
    const n = analise.length + 1; let partes = [x.nao_medida ? NAO_MEDIDA : SEM_PESSOA];
    if (x.fatos) {
      partes = [descrever(x.fatos), naoMedido(x.fatos), escores(x.fatos, nomes), ...(x.principal ? outras : []), x.em3d && EM_3D, x.insistiu && INSISTIU];
      const s = sugerir(x.fatos, { escolhidas: nomes });
      for (const [de, para, l, quais] of [[s.amplitudes, amp, LISTA_AMP, null], [s.fisicos, fis, LISTA_FIS, ['11.8 Elevação de Membros Superiores', '11.9 Posturas Extremas']]])
        for (const [k, v] of Object.entries(de)) if (!quais || quais.includes(k)) para[k] = pior(para[k], { ...v, obs: `Ref. ${n}: ` + (x.em3d ? v.obs.replace('Medido pela imagem', 'Estimado em 3D') : v.obs) }, LISTAS[l[k]]);
      for (const [k, v] of Object.entries(s.posturas)) posturas[k] = posturas[k] || v;
      for (const m of s.ferramentas) if (!(x.principal && juntas.get(m.texto)?.some(([i]) => i === n))) juntas.set(m.texto, [...(juntas.get(m.texto) || []), [n, m]]);
    }
    analise.push(linhaAnalise(String(x.descricao || '').trim(), !x.escrita, partes, n, x.foto));
  }
  const ordem = ['Baixo', 'Moderado', 'Alto'];
  for (const [nome, ms0] of juntas) { const ms = [...ms0].sort((p, q) => p[0] - q[0]); ferramentas.push({ ...sug(nome, ''), ref: ms.map(([n]) => n).join(', '), estruturas: ms[0][1].estruturas, risco: ms.some(([, m]) => m.resultado.split('(')[0].includes(' a ')) ? 'A confirmar' : ordem[Math.max(...ms.map(([, m]) => ordem.indexOf(m.risco)))] || '',
    resultado: ms.length > 1 ? ms.map(([n, m]) => `Ref. ${n}: ${m.resultado}`).join('\n') : ms[0][1].resultado }); }
  return Object.assign(a, { analise, amplitudes: amp, fisicos: fis, posturas, ferramentas });
}
// Cada operação (nome, fatos, niosh_il, foto) vira uma linha da análise, com a foto e as ferramentas dela.
// Amplitudes e itens físicos ficam com o pior caso entre as operações, dizendo de qual operação veio.
// Texto da postura corrigido por quem avaliou, na ordem das linhas (vazio = fica o do app). Entra depois da IA, porque pode ter nome de pessoa.
export function trocarPosturas(a, textos) {
  if (!a.analise?.length) return a;
  return { ...a, analise: a.analise.map((x, i) => (String(textos[i] || '').trim() ? { ...x, exigencias: { texto: String(textos[i]).trim(), obs: '', sugerido: false } } : x)) };
}
// O texto do app para uma linha, igual ao do documento. Para a tela de resultados.
export function textoDaLinha({ fatos, escolhidas, outras = [], em3d, insistiu, nao_medida, operacao }) {
  if (!fatos) return nao_medida ? NAO_MEDIDA : SEM_PESSOA;
  let nomes = escolhidas ?? null; if (!operacao && !nomes?.some(n => ['RULA', 'REBA'].includes(n))) nomes = ['REBA'];
  return [descrever(fatos), !operacao && naoMedido(fatos), escores(fatos, nomes), ...outras.filter(f => !f.resultado.startsWith('Incompleto')).map(f => `${f.texto}: ${f.resultado}`), em3d && EM_3D, insistiu && !operacao && INSISTIU].filter(Boolean).join(' ');
}
export function aplicarOperacoes(a0, ops) {
  const a = { ...a0 }, amp = {}, fis = {}, posturas = Object.fromEntries(POSTURAS.map(p => [p, ''])), ferramentas = [], analise = [];
  ops.forEach((o, i) => {
    const n = i + 1, s = sugerir(o.fatos || {}, { ...(o.niosh_il != null ? { niosh_il: o.niosh_il } : {}), ...soEscolha(o) }), marca = x => ({ ...x, obs: x.obs ? `Op. ${n}: ${x.obs}` : `Op. ${n}.` });
    for (const [k, v] of Object.entries(s.amplitudes)) amp[k] = pior(amp[k], marca(v), LISTAS[LISTA_AMP[k]]);
    for (const [k, v] of Object.entries(s.fisicos)) fis[k] = pior(fis[k], marca(v), LISTAS[LISTA_FIS[k]]);
    for (const [p, v] of Object.entries(s.posturas)) posturas[p] = posturas[p] || v;
    ferramentas.push(...s.ferramentas.map(f => ({ ...f, texto: `${f.texto} – Op. ${n}` })));
    const exig = [descrever(o.fatos), escores(o.fatos, o.escolhidas ?? null), ...s.ferramentas.filter(f => !['RULA', 'REBA'].includes(f.texto) && !f.resultado.startsWith('Incompleto')).map(f => `${f.texto}: ${f.resultado}`), o.em3d && EM_3D].filter(Boolean).join(' ');
    analise.push({ descricao: { texto: String(o.nome || '').trim() || `Operação ${n}`, obs: '', sugerido: false }, exigencias: { texto: exig, obs: '', sugerido: true },
      exposicao: { texto: 'A confirmar', obs: '', sugerido: true }, ref: String(n), foto: o.foto ?? null });
  });
  return Object.assign(a, { amplitudes: amp, fisicos: fis, posturas, ferramentas, analise });
}

// ---------- Blocos neutros (os mesmos do Python), usados pelo Excel e pelo Word ----------
export const c = x => (x && typeof x === 'object' ? { texto: x.texto || '', obs: x.obs || '', sugerido: !!x.sugerido } : { texto: x == null ? '' : String(x), obs: '', sugerido: false });
const lista = (itens, a, g, num = r => r) => itens.map(([r, nome]) => [num(r), ch(c(a[g]?.[r]), g + '|' + r), nome]);
// Cada campo leva a chave (k) com que a tela o edita. Não é enumerável: os blocos continuam iguais aos do Python.
const ch = (campo, k) => Object.defineProperty(campo, 'k', { value: k });
const ck = (a, k) => ch(c(a[k]), k);
const pares = (a, g) => (a[g] || []).map(([r, x]) => [r, ch(c(x), g + '|' + r)]);
const linhas3 = (a, g) => (a[g] || []).map(l => l.map((x, i) => (i ? ch(c(x), `${g}|${c(l[0]).texto}|${i}`) : c(x))));
// Campo de uma linha sugerida. Depois de editado, ele tem marca própria.
const suj = (x, campo) => ({ ...c(x[campo]), sugerido: x[campo] && typeof x[campo] === 'object' ? !!x[campo].sugerido : !!x.sugerido });
const comId = (g, id, cs) => cs.map(([campo, v]) => ch(v, `${g}|${id}|${campo}`));
const linhaDaAnalise = (a, x, i) => [foto(a, i, x), ...comId('analise', x.id ?? 'n' + (i + 1), [['descricao', c(x.descricao)], ['exigencias', c(x.exigencias)], ['exposicao', c(x.exposicao)], ['ref', c(x.ref)]])];
const linhaPosturas = a => [...POSTURAS.map(p => ch(c(a.posturas?.[p]), 'posturas|' + p)), ck(a, 'posturas_obs')];
const capturas = a => (a.capturas?.length ? [['fotos', a.capturas]] : [['nota', 'Inserir a captura da ferramenta.']]);
const notas = a => (a.notas_ia?.length ? [['titulo', 'Notas da IA para a ergonomista (apagar antes de entregar)'], ['pares', a.notas_ia.map((t, i) => [String(i + 1), { texto: t, obs: '', sugerido: true }])]] : []);
// Fotos: a foto i vai na linha i da análise (a ordem segue a das operações; ela confere). As que sobram vão para o registro.
// Com várias operações, cada linha da análise diz a sua foto.
const foto = (a, i, x = {}) => { const k = 'foto' in x ? x.foto : i; return k != null && k < (a.fotos || []).length ? { ...c(''), foto: k } : c(''); };
const registro = (a, usadas) => { const r = (a.fotos || []).map((t, i) => [i, `Foto ${i + 1} – ${t}`]).filter(([i]) => !usadas.has(i)); return r.length ? [['titulo', 'Registro Fotográfico'], ['fotos', r]] : []; };
const ferr = x => comId('ferramentas', x.id ?? c(x).texto, [['texto', { ...c(x), sugerido: !!x.sugerido && !x.texto_ok }], ['ref', c(x.ref)], ['estruturas', suj(x, 'estruturas')], ['resultado', suj(x, 'resultado')], ['risco', suj(x, 'risco')]]);
const rec = (x, i, comFoto) => comId('recomendacoes', x.id ?? 'i' + i, [['recomendacao', suj(x, 'recomendacao')], ['justificativa', suj(x, 'justificativa')], ...(comFoto ? [['foto', c(x.foto)]] : []), ['ref', c(x.ref)]]);

export function blocos(a) {
  if (a.doc === 'AET') return blocosAet(a);
  const mob = a.mobiliario || {};
  const b = [['capa', 'Avaliação Ergonômica Preliminar - AEP'],
    ['titulo', '1-Identificação'], ['pares', pares(a, 'identificacao')], ['titulo', '2-Dados Populacionais Predominantes'], ['pares', pares(a, 'populacao')],
    ['titulo', 'Turnos'], ['texto', ck(a, 'turnos')], ['titulo', '3-Descrição Tarefa (RH)'], ['texto', ck(a, 'tarefa_rh')], ['titulo', '4-Descrição da Atividade Real'], ['texto', ck(a, 'atividade_real')],
    ['titulo', '5-Dados Organizacionais'], ['tabela', ['Item', 'Sim/Não', 'Descrição'], linhas3(a, 'organizacao'), [null, 'L_SIMNAO', null]],
    ['titulo', '6-Aspectos Ambientais (Conforto)'], ['pares', pares(a, 'ambiente')],
    ['titulo', '7-Análise da Atividade'], ['tabela', ['Foto', 'Descrição da Atividade', 'Exigências Importantes', 'Exposição', 'Referência'], (a.analise || []).map((x, i) => linhaDaAnalise(a, x, i)), null],
    ...registro(a, new Set((a.analise || []).map((x, i) => foto(a, i, x).foto))),
    ['titulo', 'Dados Biomecânicos'], ['tabela', [...POSTURAS, 'Obs'], [linhaPosturas(a)], null],
    ['titulo', '8-Amplitudes Articulares Importantes'], ['lista', 'Articulação / Movimento', lista(AMPLITUDES, a, 'amplitudes')],
    ['nota', 'Faixas conforme a referência técnica da ergonomista (Ideal/Aceitável/Atenção/Alto Risco por articulação). Extensão cervical e lombar não têm tolerância de ângulo.'],
    ['titulo', '9-Ferramentas Aplicadas'], ['tabela', ['Ferramenta', 'Referência', 'Estruturas Corporais', 'Resultados', 'Risco'], (a.ferramentas || []).map(ferr), null],
    ['titulo', '10-Captura da(s) Ferramenta(s)'], ...capturas(a)];
  for (const [t, itens, k] of [['11-ASPECTOS FÍSICOS', FISICOS, 'fisicos'], ['12-ASPECTOS COGNITIVOS', COGNITIVOS, 'cognitivos'], ['13-ASPECTOS ORGANIZACIONAIS', ORGANIZACIONAIS, 'organizacionais'], ['14-ASPECTOS PSICOSSOCIAIS', PSICOSSOCIAIS, 'psicossociais']])
    b.push(['titulo', t], ['lista', 'Item Avaliado', lista(itens, a, k)]);
  b.push(['titulo', '15-MOBILIÁRIO E POSTO DE TRABALHO ADMINISTRATIVO (ABNT NBR 13966 – Mesas e NBR 13962 – Cadeiras)'],
    ['tabela', ['Item', 'Requisito conforme ABNT', 'Atende?', 'Observação'], [...MESA, ...CADEIRA].map(r => [c(r), ...comId('mobiliario', r, ['texto', 'atende', 'obs'].map(x => [x, c(mob[r]?.[x])]))]), [null, null, 'L_MOBIL_ATENDE', null]],
    ['titulo', '17-Risco Final Psicossocial'], ['texto', ck(a, 'psicossocial_final')], ['titulo', '18-Classificação Geral do Posto de Trabalho'], ['texto', ck(a, 'classificacao')],
    ['titulo', '19-Conclusão'], ['texto', ck(a, 'conclusao')],
    ['tabela', ['Recomendação', 'Justificativa', 'Referência'], (a.recomendacoes || []).map((x, i) => rec(x, i)), null]);
  return [...b, ...notas(a)];
}

export function blocosAet(a) {
  const mob = a.mobiliario || {}, cab = ['Item', 'Requisito conforme ABNT', 'Atende?', 'Observação'];
  const linhaMob = r => [c(numeroAet(r)), ...comId('mobiliario', r, ['texto', 'atende', 'obs'].map(x => [x, c(mob[r]?.[x])]))];
  const b = [['capa', 'Análise Ergonômica do Trabalho – AET'],
    ['titulo', '1-Identificação'], ['pares', pares(a, 'identificacao')], ['titulo', '2-Dados Populacionais Predominantes'], ['pares', pares(a, 'populacao')],
    ['titulo', '3-Turnos'], ['texto', ck(a, 'turnos')], ['titulo', '4-Infraestrutura'], ['texto', ck(a, 'infraestrutura')], ['titulo', '5-Equipamentos e Mobiliários'], ['texto', ck(a, 'equipamentos')],
    ['titulo', '6-Descrição Tarefa (RH)'], ['texto', ck(a, 'tarefa_rh')], ['titulo', '7-Descrição Real da Atividade'], ['texto', ck(a, 'atividade_real')],
    ['titulo', '8-Dados Organizacionais/Demandas'], ['tabela', ['Item', 'Sim/Não', 'Descrição'], linhas3(a, 'organizacao'), [null, 'L_SIMNAO', null]],
    ['titulo', '9-Entrevista com os funcionários'], ['texto', ck(a, 'entrevista')],
    ['titulo', '10-Dados Ambientais - Conforto'], ['tabela', ['Agente', 'Conformidade / Resultado', 'Observação'], linhas3(a, 'ambientais'), null],
    ['nota', 'A imagem não mede ruído, luz, temperatura, umidade nem velocidade do ar: valores medidos em campo.'],
    ['titulo', '11-Processo de Trabalho, Produção e Metas'], ['pares', pares(a, 'processo')],
    ['titulo', '12-Análise da Atividade'], ['tabela', ['Foto', 'Descrição da Operação', 'Exigências Importantes', 'Exposição', 'Referência'], (a.analise || []).map((x, i) => linhaDaAnalise(a, x, i)), null],
    ...registro(a, new Set((a.analise || []).map((x, i) => foto(a, i, x).foto))),
    ['titulo', '13-Dados Biomecânicos'], ['tabela', [...POSTURAS, 'Observação'], [linhaPosturas(a)], null],
    ['titulo', '14-Amplitudes Articulares Importantes'], ['lista', 'Articulação / Movimento', lista(AMPLITUDES, a, 'amplitudes', numeroAet)],
    ['titulo', '15-Ferramentas Aplicadas'], ['tabela', ['Ferramenta', 'Referência', 'Estruturas Corporais', 'Resultados', 'Risco'], (a.ferramentas || []).map(ferr), null],
    ['titulo', '16-Captura da(s) Ferramenta(s)'], ...capturas(a)];
  for (const [t, itens, k] of [['17-Aspectos Físicos', FISICOS, 'fisicos'], ['18-Aspectos Cognitivos', COGNITIVOS, 'cognitivos'], ['19-Aspectos Organizacionais', ORGANIZACIONAIS, 'organizacionais'], ['20-Aspectos Psicossociais', PSICOSSOCIAIS, 'psicossociais']])
    b.push(['titulo', t], ['lista', 'Item Avaliado', lista(itens, a, k, numeroAet)]);
  const nomes = (a.ferramentas || []).map(x => c(x).texto);
  b.push(['titulo', '21-Mobiliário e Posto de Trabalho Administrativo (Referência: ABNT NBR 13966 – Mesas e ABNT NBR 13962 – Cadeiras)'], ['tabela', cab, MESA.map(linhaMob), [null, null, 'L_MOBIL_ATENDE', null]],
    ['titulo', '22-Cadeira (NBR 13962)'], ['tabela', cab, CADEIRA.map(linhaMob), [null, null, 'L_MOBIL_ATENDE', null]],
    ['titulo', '23-Riscos Psicossociais'], ['texto', ck(a, 'riscos_psicossociais')], ['titulo', '24-Classificação Geral do Posto de Trabalho'], ['texto', ck(a, 'classificacao')],
    ['titulo', '25-Conclusão'], ['texto', ck(a, 'conclusao')],
    ['tabela', ['Recomendação', 'Justificativa', 'Foto', 'Referência'], (a.recomendacoes || []).map((x, i) => rec(x, i, true)), null],
    ['titulo', '26-Referências Técnicas e Normativas'], ['texto', ch(a.referencias ? c(a.referencias) : { texto: referencias(nomes, Object.keys(mob).length > 0).join('\n'), obs: '', sugerido: true }, 'referencias')]);
  return [...b, ...notas(a)];
}

// ---------- A Claude escreve os textos (redator e revisor). Nada de foto, empresa, posto nem relato. ----------
const ITENS = Object.fromEntries([...FISICOS, ...COGNITIVOS, ...ORGANIZACIONAIS, ...PSICOSSOCIAIS]);
const TXT = { type: 'string' }, TIPOS = ['Medida de engenharia', 'Medida administrativa', 'Medida organizacional', 'Treinamento'];
const obj = props => ({ type: 'object', additionalProperties: false, required: Object.keys(props), properties: props });
const CORPO = {
  atividade_real: TXT,
  analise: { type: 'array', items: obj({ descricao: TXT, exigencias: TXT, exposicao: TXT }) },
  posturas_obs: TXT,
  itens: { type: 'array', items: obj({ item: { type: 'string', enum: Object.keys(ITENS) }, nivel: { type: 'string', enum: ['1', '2', '3', 'sem_dado'] }, obs: TXT }) },
  classificacao: TXT,
  conclusao: TXT,
  recomendacoes: { type: 'array', items: obj({ recomendacao: TXT, justificativa: TXT, referencias: TXT, tipo: { type: 'string', enum: TIPOS } }) },
  limites: { type: 'array', items: TXT },
};
export const ESQUEMA_AEP = obj(CORPO), ESQUEMA_REVISOR = obj({ ...CORPO, correcoes: { type: 'array', items: TXT } });
const FRASES = Object.entries(ITENS).map(([item, l]) => `- ${item}: 1 = ${LISTAS[l][0]} | 2 = ${LISTAS[l][1]} | 3 = ${LISTAS[l][2]}`).join('\n');
const NOMES = { AEP: 'Avaliação Ergonômica Preliminar (AEP, NR-17)', AET: 'Análise Ergonômica do Trabalho (AET, NR-17)' };
const CONCLUSAO = {
  AEP: 'Diga que é rascunho a ser conferido pela ergonomista e que a AET é decisão dela (NR-17, 17.3.2).',
  AET: 'Diga que é rascunho a ser conferido pela ergonomista e que as recomendações compõem o plano de ação, com prazos e responsáveis definidos pela empresa.',
};
const LINHAS = { AEP: '2 a 6', AET: '3 a 10' };
export function regras(doc = 'AEP') {
  return `Você escreve partes de uma ${NOMES[doc]} no modelo de uma ergonomista brasileira.
Estilo dela: português formal e técnico, terceira pessoa, frases completas e objetivas, sem exageros. Ex.: "Atividades realizadas em pé, com manuseio manual de cargas e flexão de tronco na retirada de volumes do piso."

Regras que não podem ser quebradas:
- Use só os dados recebidos. Não invente medidas, pesos, tempos, quantidades, nomes nem respostas.
- Itens (aspectos físicos, cognitivos, organizacionais e psicossociais): escolha o nível 1, 2 ou 3 só quando os dados sustentam; senão, "sem_dado". Organizacionais e psicossociais só com resposta ou escuta informada; nunca pela imagem.
- Itens já sugeridos pelo cálculo (em "ja_sugerido") não devem ser repetidos.
- Não comente ângulos além dos que vieram medidos. A imagem não mede luz, ruído nem temperatura.
- "analise": de ${LINHAS[doc]} linhas com as operações ou exigências principais; "exposicao" só se a duração foi informada, senão "A confirmar". Se os dados trazem "operacoes", a análise já tem uma linha por operação, na mesma ordem: devolva "analise" vazia e use os números das operações em "referencias". Se trazem "fotos" (e não "operacoes"), a análise já tem uma linha por foto, com aqueles números: devolva "analise" vazia, conte em "atividade_real" o que a pessoa faz e não aparece nas fotos, e use só os números das fotos em "referencias".
- "posturas_obs": até 200 caracteres, com a postura que predomina. Não repita os ângulos de cada foto.
- "recomendacoes": concretas, viáveis no posto, cada uma com a justificativa ligada aos dados; "referencias" com os números das linhas de "analise" (ex.: "1, 3"); "tipo" conforme a natureza da medida.
- "classificacao": uma frase com o risco ergonômico predominante (baixo, moderado ou alto) e o motivo, coerente com as ferramentas.
- "conclusao": 3 a 6 frases. ${CONCLUSAO[doc]}
- Escores não foram conferidos por ergonomista: é um teste sem validade técnica ou legal.

Frases de cada item (o nível escolhido vira exatamente esta frase no documento):
${FRASES}`;
}
export const REVISAO = `

Agora você é o revisor crítico. Recebe os dados e o rascunho de outro redator. Confira cada afirmação contra os dados.
Corrija: o que não tem base; nível de item sem dado que o sustente; texto vago; recomendação inviável; contradição com as ferramentas.
Devolva o rascunho final completo e, em "correcoes", uma frase por correção (lista vazia se nada mudou).`;

const s = v => (typeof v === 'string' ? v.trim() : '');
const GRUPOS = { fisicos: FISICOS, cognitivos: COGNITIVOS, organizacionais: ORGANIZACIONAIS, psicossociais: PSICOSSOCIAIS };
// Coloca o texto da IA nos campos vazios. Medidas e escolhas já feitas nunca são trocadas.
// Com fotos, a referência só cita linha que existe.
const refsDaIA = (t, n0) => { const l = t.match(/\d+/g) || []; if (!n0 || l.every(n => +n <= n0)) return t;
  return /\d\s*(a|-|–)\s*\d/.test(t) ? t.replace(/\d+/g, n => String(Math.min(+n, n0))) : l.filter(n => +n <= n0).join(', '); };
export function juntar(aval, ia) {
  const a = { ...aval };
  for (const k of ['atividade_real', 'posturas_obs', 'classificacao', 'conclusao']) if (!a[k] && s(ia[k])) a[k] = sug(s(ia[k]));
  const n0 = a.linhas_de_fotos || 0;
  // Com fotos, a tabela tem só as fotos: a IA não acrescenta linha.
  if (!a.analise?.length) a.analise = (ia.analise || []).filter(x => s(x.descricao)).map((x, i) => ({ descricao: sug(s(x.descricao).replace(/^\d+[.)]\s*/, '')), exigencias: sug(s(x.exigencias)), exposicao: sug(s(x.exposicao) || 'A confirmar'), ref: String(i + 1) }));
  for (const x of ia.itens || []) {
    if (!(x.item in ITENS) || !['1', '2', '3'].includes(x.nivel)) continue;
    const grupo = Object.keys(GRUPOS).find(g => GRUPOS[g].some(([r]) => r === x.item)), atual = { ...(a[grupo] || {}) };
    if (!(x.item in atual)) { atual[x.item] = sug(LISTAS[ITENS[x.item]][+x.nivel - 1], s(x.obs)); a[grupo] = atual; }
  }
  if (!a.recomendacoes?.length) a.recomendacoes = (ia.recomendacoes || []).filter(x => s(x.recomendacao)).map(x => ({ recomendacao: s(x.recomendacao), justificativa: s(x.justificativa), ref: refsDaIA(s(x.referencias), n0), tipo: s(x.tipo), sugerido: true }));
  const n = [...(ia.correcoes || []), ...(ia.limites || [])].map(s).filter(Boolean);
  if (n.length) a.notas_ia = n;
  return a;
}
export async function escrever(aval, contexto, chave, { doc = 'AEP', fetch = globalThis.fetch, aoAvancar = () => {}, tempo = 180000 } = {}) {
  if (!chave?.trim()) throw new Error('falta a chave da IA.');
  const ja = Object.fromEntries(Object.keys(GRUPOS).map(g => [g, Object.keys(aval[g] || {}).sort()]));
  const dados = JSON.stringify({ contexto, amplitudes_medidas: Object.fromEntries(Object.entries(aval.amplitudes || {}).map(([k, v]) => [k, v.texto])),
    ferramentas: (aval.ferramentas || []).map(f => ({ nome: f.texto, resultado: f.resultado, risco: f.risco })), ja_sugerido: ja }, null, 1);
  const base = regras(doc), k = chave.trim();
  aoAvancar(`A IA está escrevendo a ${doc} (redator)…`);
  const r = await chamar({ chave: k, sistema: base, conteudo: 'Dados (JSON):\n' + dados, esquema: ESQUEMA_AEP, fetch, tempo });
  aoAvancar(`O revisor está conferindo a ${doc}…`);
  const f = await chamar({ chave: k, sistema: base + REVISAO, conteudo: 'Dados (JSON):\n' + dados + '\n\nRascunho (JSON):\n' + JSON.stringify(r.dados), esquema: ESQUEMA_REVISOR, fetch, tempo });
  return { ...juntar(aval, f.dados), ia: f.dados };
}

// ---------- Revisão do documento: tudo o que sai no Excel e no Word pode ser editado na tela ----------
// Estas chaves valem só para um documento (AEP ou AET); as outras, como Unidade ou Turnos, valem para os dois.
export const soDoDocumento = k => /^(conclusao|classificacao|psicossocial_final|riscos_psicossociais|referencias|notas_ia|plano\||recomendacoes\|i\d+\|)/.test(k);
const PARES = ['identificacao', 'populacao', 'ambiente', 'processo'], TRIOS = ['organizacao', 'ambientais'], ITENS_LISTA = ['amplitudes', 'fisicos', 'cognitivos', 'organizacionais', 'psicossociais'], COM_LINHA = ['analise', 'ferramentas', 'recomendacoes'];
const partir = k => { const i = k.indexOf('|'); if (i < 0) return [k]; const r = k.slice(i + 1), j = r.lastIndexOf('|'); return [k.slice(0, i), r, j < 0 ? r : r.slice(0, j), j < 0 ? '' : r.slice(j + 1)]; };
// a0: o documento como o app e a IA deixaram. ids: quem é cada linha da análise (a foto), para a edição seguir a foto certa.
// riscos: linhas de "Riscos e ações". ed: { chave: texto }. O que a pessoa escreveu vence e sai sem amarelo.
export function finalizar(a0, { ids = [], riscos = [], ed = {}, limpar = false } = {}) {
  const a = JSON.parse(JSON.stringify(a0)), plano = {}, fora = new Set(), novas = new Set();
  a.analise = (a.analise || []).map((x, i) => ({ ...x, id: a.analise.length === ids.length ? ids[i] : 'n' + (i + 1) }));
  a.ferramentas = (a.ferramentas || []).map(x => ({ ...x, id: x.texto }));
  a.recomendacoes = (a.recomendacoes || []).map((x, i) => ({ ...x, id: 'i' + i }));
  const daIA = a.recomendacoes.length > 0;
  // Com os textos da IA, o risco em que ninguém mexeu não entra: a IA já recomendou sobre ele.
  for (const r of riscos) if (String(r.acao || '').trim() && (!daIA || r.mexido)) a.recomendacoes.push({ id: 'r:' + r.id, recomendacao: { texto: r.acao, sugerido: !r.acao_dela }, justificativa: { texto: [r.fator, r.origem && '(' + r.origem + ')'].filter(Boolean).join(' '), sugerido: !r.extra }, ref: '', tipo: '', risco: r.nivel || '', responsavel: r.responsavel || '', prazo: r.prazo || '', sugerido: true });
  for (const [k, v0] of Object.entries(ed)) {
    const [g, resto, nome, campo] = partir(k), v = String(v0 ?? '');
    if (resto === undefined) { a[g] = { texto: v, obs: '', sugerido: false }; continue; }
    if (g === 'notas_ia') { delete a.notas_ia; continue; }
    if (g === 'plano') { (plano[nome] ||= {})[campo] = v; continue; }
    if (PARES.includes(g)) { const l = (a[g] || []).find(x => x[0] === resto); if (l) l[1] = v; continue; }
    if (TRIOS.includes(g)) { const l = (a[g] || []).find(x => x[0] === nome); if (l) l[+campo] = v; continue; }
    if (g === 'posturas') { (a.posturas ||= {})[resto] = v; continue; }
    if (g === 'mobiliario') { ((a.mobiliario ||= {})[nome] ||= {})[campo] = v; continue; }
    if (ITENS_LISTA.includes(g)) { const x = (a[g] ||= {})[nome] ||= { texto: '', obs: '' }; x[campo] = v; x.sugerido = false; continue; }
    if (!COM_LINHA.includes(g)) continue;
    let x = a[g].find(y => y.id === nome);
    if (!x && nome.startsWith('+') && g !== 'analise') { x = { id: nome, sugerido: false, ...(g === 'ferramentas' ? { texto: '' } : {}) }; a[g].push(x); novas.add(x); }
    if (!x) continue;
    if (campo === 'apagar') fora.add(x);
    else if (campo === 'texto') { x.texto = v; x.texto_ok = true; } else if (campo === 'ref') x.ref = v;
    else if (campo !== 'novo') x[campo] = { texto: v, obs: '', sugerido: false };
  }
  const vazia = x => ['texto', 'estruturas', 'resultado', 'recomendacao', 'justificativa'].every(q => !c(typeof x[q] === 'object' ? x[q] : String(x[q] || '')).texto.trim());
  for (const g of ['ferramentas', 'recomendacoes']) a[g] = a[g].filter(x => !fora.has(x) && !(limpar && novas.has(x) && vazia(x)));
  for (const [k, x] of Object.entries(a.mobiliario || {})) if (!Object.values(x).some(Boolean)) delete a.mobiliario[k];
  if (a.doc === 'AET') a.plano = planoDeAcao({ ...a, plano: null }).map((ln, i) => { const id = a.recomendacoes[i].id; return { ...ln, ...(plano[id] || {}), id }; });
  return a;
}
// As seções do documento, na ordem e com os nomes do Excel, com os campos que a tela edita.
export function secoes(a) {
  const l = []; let s = null;
  const campo = (rot, x, nomeLista, k = x.k, v = x) => ({ k, rot, texto: v.texto, sugerido: v.sugerido, opcoes: k.startsWith('posturas|') ? LISTAS.L_SIMNAO : nomeLista ? LISTAS[nomeLista] : null });
  for (const [tipo, ...r] of blocos(a)) {
    if (tipo === 'titulo') { l.push(s = { titulo: r[0], itens: [], notas: [], ia: r[0].startsWith('Notas da IA') }); continue; }
    if (!s) continue;
    if (tipo === 'nota') s.notas.push(r[0]);
    else if (tipo === 'texto') s.itens.push({ campos: [campo('Texto', r[0])] });
    else if (tipo === 'pares') for (const [rot, x] of r[0]) if (x.k) s.itens.push({ campos: [campo(rot, x)] }); else s.notas.push(rot + '. ' + x.texto);
    if (tipo === 'lista') for (const [rot, x, nome] of r[1]) s.itens.push({ titulo: rot, campos: [campo('Situação', x, nome, x.k + '|texto'), campo('Observação', x, null, x.k + '|obs', { texto: x.obs, sugerido: x.sugerido && !!x.obs })] });
    if (tipo === 'tabela') {
      const [nomes, linhas, cols] = r;
      if (nomes[0] === 'Ferramenta') s.nova = 'ferramentas'; if (nomes[0] === 'Recomendação') s.nova = 'recomendacoes';
      for (const ln of linhas) {
        const [g, , id] = partir(ln.find(x => x.k).k);
        s.itens.push({ titulo: ln[0].k ? '' : ln[0].texto, ...(COM_LINHA.includes(g) ? { grupo: g, id } : {}), campos: ln.map((x, i) => x.k && campo(nomes[i], x, cols?.[i])).filter(Boolean) });
      }
    }
  }
  if (a.doc === 'AET') l.push({ titulo: 'Plano de Ação', notas: ['Uma linha por recomendação da Conclusão.'], itens: planoDeAcao(a).map((ln, i) => ({ titulo: 'Linha ' + (i + 1), campos: PLANO.map(n => campo(n, c(ln[n]), null, `plano|${ln.id ?? 'i' + i}|${n}`)) })) });
  return l;
}
