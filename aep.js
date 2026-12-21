// AEP e AET no modelo da ergonomista, montadas no próprio aparelho. TESTE, sem validade.
// Cópia em JS de servidor-postura/modelo_ergo.py, redacao.py e documentos.py (blocos). O teste aep.test.mjs confere que sai igual ao Python.
import { chamar } from './ia.js';
import { LISTAS } from './listas.js';
import { CARGA_TRAVA, EXPOSICOES, ajustar, nivelExpo, textoPrevisto } from './exposicao.js';
export { EXPOSICOES, SIGNIFICA, funcaoTipica, prever, textoPrevisto } from './exposicao.js';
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
export const AVISO = 'Rascunho gerado pela Análise Biomecânica (teste, sem validade técnica ou legal). Os campos em amarelo foram sugeridos '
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

const SEGMENTOS = { 'coluna lombar': ['tronco', 'extensao', 'rotacao', 'carga'], 'coluna cervical': ['cervical'], ombros: ['ombro', 'alto'], punhos: ['punho', 'pega'], joelhos: ['joelho'] };
const DOS = { 'coluna lombar': 'da coluna lombar', 'coluna cervical': 'da coluna cervical', ombros: 'dos ombros', punhos: 'dos punhos', joelhos: 'dos joelhos' };
export const eLista = l => (l.length > 1 ? l.slice(0, -1).join(', ') + ' e ' + l.at(-1) : String(l[0] ?? ''));
export const opsTxt = r => (r.length === 1 ? 'op. ' + r[0] : 'ops. ' + eLista(r));
const maiusc = t => t[0].toUpperCase() + t.slice(1), minusc = t => t[0].toLowerCase() + t.slice(1), comeca = (t, ...l) => l.some(x => t.startsWith(x));
const unir = (...l) => [...new Set(l.flat())].sort((x, y) => x - y);
// O que pesa nesta operação, em códigos. Base das consequências, das estruturas e das recomendações.
export function fatores(fatos) {
  const f = Object.fromEntries(Object.entries(fatos || {}).filter(([, v]) => v != null)), sim = (...ids) => ids.some(k => f[k] === 'sim'), num = k => (typeof f[k] === 'number' ? f[k] : 0);
  const baixo = ['ajoelhado', 'cocoras'].includes(f.posicao), sentado = f.posicao === 'sentado';
  return [
    ['tronco', num('tronco') >= 20],
    ['extensao', num('tronco') < -5],
    ['baixo', !sentado && (num('tronco') > 60 || baixo || num('joelho') >= 60)],
    ['rotacao', sim('tronco_torcido', 'tronco_inclinado')],
    ['cervical', num('pescoco') > 20 || num('pescoco') < -5 || sim('pescoco_torcido', 'pescoco_inclinado')],
    ['ombro', num('braco') > 45 || sim('braco_abduzido', 'ombro_elevado')],
    ['alto', num('braco') > 90 || ['um', 'dois'].includes(f.bracos_altura)],
    ['punho', f.punho === 'mais15' || sim('punho_desviado', 'punho_torcido')],
    ['joelho', baixo || (!sentado && num('joelho') >= 60)],
    ['carga', num('carga') >= 5],
    ['pega', ['ruim', 'inaceitavel'].includes(f.pega)],
    ['repeticao', sim('repeticao', 'repeticao_curta', 'forca_repetida')],
    ['estatico', sim('estatico')],
    ['instavel', sim('mudanca') || f.posicao === 'uma'],
  ].filter(([, v]) => v).map(([k]) => k);
}
const segmentos = cod => Object.keys(SEGMENTOS).filter(x => SEGMENTOS[x].some(q => cod.includes(q)));
const obsOps = v => v.mov + (v.refs?.length ? ` (${opsTxt(v.refs)})` : '') + '.' + (v.texto ? '' : ' Medir para classificar.');
// Amplitude com desvio leva o movimento, para dizer em que operações acontece. Sem desvio, diz que não há.
function desvio(texto, mov) {
  if (texto && !comeca(texto, 'Atenção', 'Alto Risco', 'Presença')) return sug(texto, 'Sem desvios relevantes.');
  const v = { ...sug(texto, ''), mov }; return { ...v, obs: obsOps(v) };
}
const comMov = (lista, nivel, mov) => { const v = { ...frase(lista, nivel, ''), mov }; return { ...v, obs: obsOps(v) }; };
// RULA ou REBA no formato dela: risco, para quais estruturas e a pontuação. Sem classe definida, fica a preencher.
function linhaFerramenta(nome, m, cod) {
  const seg = segmentos(cod).filter(x => nome !== 'RULA' || x !== 'joelhos'), estr = seg.length ? eLista(seg) : nome === 'RULA' ? 'membros superiores, pescoço e tronco' : 'corpo inteiro';
  const l = { ...sug(nome, ''), estruturas: maiusc(estr), pmin: m.min, pmax: m.max, prob: m.probabilidade, definida: !m.leitura.includes(' até '), leitura: m.leitura };
  return { ...l, ...resultado([[0, l]]) };
}
const porCritica = ms => [...ms].sort((x, y) => y[1].pmin - x[1].pmin || y[1].pmax - x[1].pmax || x[0] - y[0]);
// Uma linha por ferramenta: vale a operação mais crítica. Se outra ainda pode ser pior, o risco fica a confirmar.
function resultado(ms) {
  const [n, m] = porCritica(ms)[0], abertas = ms.filter(([, x]) => !x.definida).map(([i]) => i);
  if (!m.definida) return { resultado: 'A preencher: pontuação ainda não fechada' + (n ? ` (${opsTxt(abertas)})` : '') + '.', risco: 'A confirmar' };
  const risco = { 1: 'Baixo', 2: 'Moderado', 3: 'Alto' }[m.prob];
  let t = `Risco ${risco.toLowerCase()} para ${minusc(m.estruturas)}` + (ms.length > 1 ? ` na operação mais crítica (op. ${n})` : '') + '. ';
  t += m.pmin === m.pmax ? `Pontuação ${m.pmin} (${m.leitura}).` : `Pontuação a fechar, já com ${m.leitura}.`;
  if (abertas.length) t += ` Pontuação ainda não fechada: ${opsTxt(abertas)}.`;
  return { resultado: t, risco: ms.some(([, x]) => x.prob > m.prob) ? 'A confirmar' : risco };
}
// Movimentos em alto risco e as operações em que aparecem. Direito e esquerdo contam uma vez.
function extremosDe(amp) {
  const r = {}; for (const v of Object.values(amp)) if (v.mov && comeca(v.texto, 'Alto Risco', 'Presença')) r[v.mov] = unir(r[v.mov] || [], v.refs || []);
  return r;
}
const extremosTxt = r => maiusc(Object.entries(r).map(([m, refs]) => minusc(m) + (refs.length ? ` (${opsTxt(refs)})` : '')).join('; '));

export function sugerir(fatos, extras = {}) {
  const f = Object.fromEntries(Object.entries(fatos || {}).filter(([, v]) => v != null)), amp = {}, sim = k => f[k] === 'sim';
  const lados = (base, v) => { for (const l of ['D', 'E']) amp[base.replace('#', l)] = { ...v }; };
  // A resposta "não" basta para a primeira classe; a resposta "sim" diz que há desvio, sem dizer quanto.
  const simNao = (campo, rotulo, lista, mov) => { if (['sim', 'nao'].includes(f[campo])) lados(rotulo, desvio(sim(campo) ? '' : LISTAS[lista][0], mov)); };
  if ('pescoco' in f) {
    amp['Cervical — Flexão'] = desvio(faixa('L_AMP_CERV_FLEX', Math.max(f.pescoco, 0)) || '', 'Flexão cervical');
    amp['Cervical — Extensão'] = desvio(LISTAS.L_AMP_CERV_EXT[f.pescoco < -5 ? 1 : 0], 'Extensão cervical');
  }
  simNao('pescoco_inclinado', 'Cervical — Inclinação Lateral', 'L_AMP_CERV_INCL', 'Flexão lateral cervical');
  simNao('pescoco_torcido', 'Cervical — Rotação', 'L_AMP_CERV_ROT', 'Rotação cervical');
  if ('tronco' in f) {
    amp['Coluna Lombar/Tronco — Flexão'] = desvio(faixa('L_AMP_LOMB_FLEX', Math.max(f.tronco, 0)) || '', 'Flexão de tronco');
    amp['Coluna Lombar/Tronco — Extensão'] = desvio(LISTAS.L_AMP_LOMB_EXT[f.tronco < -5 ? 1 : 0], 'Extensão de tronco');
  }
  simNao('tronco_inclinado', 'Coluna Lombar/Tronco — Inclinação Lateral', 'L_AMP_LOMB_INCL', 'Flexão lateral de tronco');
  simNao('tronco_torcido', 'Coluna Lombar/Tronco — Rotação', 'L_AMP_LOMB_ROT', 'Rotação de tronco');
  if ('braco' in f && f.braco >= 0) lados('Ombro # — Flexão', desvio(faixa('L_AMP_OMBRO_FLEX', f.braco) || '', 'Flexão de ombro'));
  simNao('braco_abduzido', 'Ombro # — Abdução', 'L_AMP_OMBRO_ABD', 'Abdução ou rotação de ombro');
  if ('antebraco' in f) lados('Cotovelo # — Flexão', desvio(faixa('L_AMP_COTOVELO', f.antebraco) || '', 'Flexão de cotovelo'));
  if (['neutro', 'ate15', 'mais15'].includes(f.punho)) lados('Punho # — Flexão', desvio(f.punho === 'mais15' ? '' : LISTAS.L_AMP_PUNHO_FLEXEXT[0], 'Flexão ou extensão de punho acima de 15°'));
  simNao('punho_desviado', 'Punho # — Desvio Ulnar/Radial', 'L_AMP_PUNHO_DESVIO', 'Desvio radial ou ulnar de punho');
  // Joelho e quadril ficam para a ergonomista: a referência dela é de outra convenção. [a confirmar]

  const fis = {}, carga = f.carga, ritmo = sim('repeticao') || sim('estatico') ? 3 : 2;
  if (carga != null || sim('forca_repetida')) {
    const n = (carga || 0) >= 10 || sim('forca_repetida') ? 3 : (carga || 0) >= 3 ? 2 : 1, mov = [carga ? virgula(`manuseio de carga de ${carga} kg`) : '', sim('forca_repetida') ? 'força mantida ou repetida' : ''].filter(Boolean).join(' e ');
    fis['11.3 Força Aplicada'] = mov ? comMov('L_FIS_1_3', n, maiusc(mov)) : frase('L_FIS_1_3', n, 'Sem carga ou força relevante informada.');
  }
  if ('bracos_altura' in f || 'braco' in f) fis['11.8 Elevação de Membros Superiores'] = fatores(f).includes('alto') ? comMov('L_FIS_1_8', ritmo, 'Membros superiores acima da linha dos ombros') : frase('L_FIS_1_8', 1, 'Sem elevação acima da linha dos ombros.');
  if (Object.keys(amp).length) { const x = extremosDe(amp); fis['11.9 Posturas Extremas'] = Object.keys(x).length ? comMov('L_FIS_1_9', ritmo, extremosTxt(x)) : frase('L_FIS_1_9', 1, 'Nenhuma amplitude em alto risco nas articulações avaliadas.'); }
  const il = extras.niosh_il;
  if (il != null) fis['11.11 Manuseio de Carga'] = comMov('L_FIS_1_11', il <= 1 ? 1 : 3, ilTxt(il).replace(/\.$/, ''));
  if ('repeticao' in f) fis['11.13 Repetitividade'] = sim('repeticao') ? comMov('L_FIS_1_13', 2, 'Ações repetidas, 4 ou mais por minuto') : frase('L_FIS_1_13', 1, 'Menos de 4 ações por minuto.');

  const posturas = Object.fromEntries(POSTURAS.map(p => [p, '']));
  if (['duas', 'uma', 'andando'].includes(f.posicao)) posturas['Em Pé'] = 'Sim';
  else if (f.posicao === 'sentado') posturas.Sentado = 'Sim';
  else if (f.posicao === 'ajoelhado') posturas.Ajoelhado = 'Sim';
  else if (f.posicao === 'cocoras') posturas['Cócoras'] = 'Sim';

  // A ergonomista escolhe as ferramentas (escolhidas); sem escolha, RULA, REBA e o NIOSH calculado.
  const escolhidas = extras.escolhidas ?? null, quer = n => escolhidas == null || escolhidas.includes(n);
  const outras = (extras.outras || []).filter(x => quer(x.texto));
  const ferramentas = Object.entries(calcular(f)).filter(([n]) => n !== 'OWAS' && quer(n)).map(([n, m]) => linhaFerramenta(n, m, fatores(f))); // ela não usa OWAS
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
// Cor da célula "Classificação do Risco Final" no plano, como ela pinta.
export const COR_RISCO = { Baixo: '00B050', Moderado: 'FFFF00', Alto: 'FF0000' };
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
  'KIM MHO': 'BAuA (2019). Key Indicator Method for Manual Handling Operations (KIM-MHO). Bundesanstalt für Arbeitsschutz und Arbeitsmedizin.',
  'Liberty Mutual': 'Snook, S. H.; Ciriello, V. M. (1991). The design of manual handling tasks: revised tables of maximum acceptable weights and forces. Ergonomics, 34(9):1197-1213. ISO 11228-2:2007.',
  'OCRA': 'Colombini, D.; Occhipinti, E. et al. Método OCRA para análise e a prevenção do risco por movimentos repetitivos. São Paulo: LTr, 2008; atualização do Checklist OCRA, EPM, 2013.',
  'ERGOS': 'ENSIDESA (1989). La valoración de la Carga Mental según el método ERGOS. Empresa Nacional de Siderurgia.',
  'NASA TLX': 'Hart, S. G.; Staveland, L. E. (1988). Development of NASA TLX. Advances in Psychology, 52:139-183.',
};
export function numeroAet(rotulo) { const m = rotulo.match(/^(\d+)\./); return m ? (NUM_AET[m[1]] || m[1]) + rotulo.slice(m[1].length) : rotulo; }
export function referencias(nomes, comMobiliario = false) {
  const r = ['NR-17 – Ergonomia (Portaria MTP nº 4.218/2022 e atualizações) e Manual de Aplicação da NR-17.', 'NR-01 – Disposições Gerais e Gerenciamento de Riscos Ocupacionais (GRO/PGR).'];
  for (const [n, t] of Object.entries(REF_FERRAMENTAS)) if (nomes.some(x => (x || '').toLowerCase().includes(n.toLowerCase()) && !(n === 'KIM' && /kim mho/i.test(x)))) r.push(t); // o KIM MHO tem referência própria
  if (comMobiliario) r.push('ABNT NBR 13962 (cadeiras para escritório) e ABNT NBR 13966 (mesas para escritório).');
  return r.map((t, i) => `${i + 1}. ${t}`);
}
export function aetInicial(ident, fatos, nioshIl = null, hoje = '', escuta = {}, escolha = null) {
  const a = aepInicial(ident, fatos, nioshIl, hoje, escolha), g = k => String(ident?.[k] || '').trim(), es = escuta || {};
  a.doc = 'AET'; if (!g('posto') && !g('setor')) a.aba = 'AET';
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
  const ident = Object.fromEntries(a.identificacao || []), ops = Object.fromEntries((a.analise || []).map(x => [String(x.ref), x])), aet = a.doc === 'AET';
  const cl = txt(a.classificacao).toLowerCase().match(/\b(alto|moderado|baixo)\b/)?.[1] || '', risco = cl && maiusc(cl); // vale a primeira classe citada
  return (a.recomendacoes || []).map((r, i) => {
    // Na AEP, como ela faz: descrição e exigências copiadas tal qual da seção 7, e só a referência nas observações.
    const ns = refs(r.ref).filter(n => String(n) in ops), op = campo => (aet ? ns.map(n => `Op. ${n} – ${txt(ops[n][campo])}`).join('; ') : ns.map(n => txt(ops[n][campo])).filter(Boolean).join('\n')), s = !!r.sugerido;
    let obs = r.ref ? (aet ? 'Ref. AET: ' : 'Ref. AEP: ') + r.ref : ''; if (r.tipo && aet) obs += (obs ? ' – ' : '') + r.tipo;
    const campo = k => (r[k] && typeof r[k] === 'object' ? { texto: r[k].texto || '', obs: '', sugerido: !!r[k].sugerido } : { texto: r[k] || '', obs: '', sugerido: s });
    return { Ref: String(i + 1), Setor: txt(ident['Setor:']), 'Posto de Trabalho/Função ou Cargo': txt(ident['Posto de Trabalho/GHE:']),
      'Descrição da Operação': { texto: op('descricao'), sugerido: s }, 'Exigências Importantes': { texto: op('exigencias'), sugerido: s },
      'Recomendação da Melhoria': campo('recomendacao'), 'Justificativa da Melhoria': campo('justificativa'),
      'Classificação do Risco Final': r.risco ? { texto: r.risco, sugerido: false } : { texto: risco, sugerido: !!risco }, ...(r.prazo ? { 'Data Final': r.prazo } : {}), ...(r.responsavel ? { 'Responsável': r.responsavel } : {}), Observações: { texto: obs, sugerido: s } };
  });
}

// ---------- Várias operações no mesmo posto ----------
const LISTA_AMP = Object.fromEntries(AMPLITUDES), LISTA_FIS = Object.fromEntries(FISICOS);
// Fica com a opção pior (as listas vão da melhor para a pior). Em empate, junta as operações do mesmo movimento.
const pior = (atual, novo, l) => {
  const pos = x => (x && l.includes(x.texto) ? l.indexOf(x.texto) : x && !x.texto && x.obs ? 0.5 : -1);
  if (atual && pos(novo) === pos(atual) && atual.refs?.length && novo.refs?.length && atual.mov === novo.mov) { const j = { ...atual, refs: unir(atual.refs, novo.refs) }; return { ...j, obs: obsOps(j) }; }
  return pos(novo) > pos(atual) ? novo : atual;
};
const num = v => typeof v === 'number';
const PERNAS = { duas: 'Postura em pé', uma: 'Postura em pé, em deslocamento ou apoio instável', andando: 'Postura em pé, em deslocamento', sentado: 'Postura sentada', ajoelhado: 'Postura ajoelhada', cocoras: 'Postura em cócoras' };
const semNulos = f => Object.fromEntries(Object.entries(f || {}).filter(([, v]) => v != null));
// "Exigências Importantes" no racional dela: postura, movimentos com desvio (pela faixa, sem o grau medido), carga, ritmo e a consequência.
export function descrever(fatos) {
  const f = semNulos(fatos), tem = k => num(f[k]), sim = k => f[k] === 'sim', m = [];
  const mov = (nome, k, lista) => { const z = tem(k) ? faixa(lista, Math.max(f[k], 0)) || '' : ''; if (comeca(z, 'Atenção', 'Alto Risco')) m.push(nome + ' ' + z.slice(z.indexOf('('))); };
  if (tem('tronco') && f.tronco < -5) m.push('extensão de tronco');
  mov('flexão de tronco', 'tronco', 'L_AMP_LOMB_FLEX');
  for (const [k, t] of [['tronco_torcido', 'rotação de tronco'], ['tronco_inclinado', 'flexão lateral de tronco']]) if (sim(k)) m.push(t);
  if (tem('pescoco') && f.pescoco < -5) m.push('extensão cervical');
  mov('flexão cervical', 'pescoco', 'L_AMP_CERV_FLEX');
  for (const [k, t] of [['pescoco_torcido', 'rotação cervical'], ['pescoco_inclinado', 'flexão lateral cervical']]) if (sim(k)) m.push(t);
  if (['um', 'dois'].includes(f.bracos_altura)) m.push(f.bracos_altura === 'um' ? 'elevação de um membro superior acima do ombro' : 'elevação dos membros superiores acima dos ombros');
  mov('flexão de ombro', 'braco', 'L_AMP_OMBRO_FLEX');
  if (sim('braco_abduzido')) m.push('ombro em abdução ou rotação');
  mov('flexão de cotovelo', 'antebraco', 'L_AMP_COTOVELO');
  if (f.punho === 'mais15') m.push('flexão ou extensão de punho acima de 15°');
  if (sim('punho_desviado')) m.push('desvio radial ou ulnar de punho');
  if (tem('joelho') && f.joelho >= 30 && f.posicao !== 'sentado') m.push(f.joelho >= 60 ? 'flexão acentuada de joelhos' : 'flexão de joelhos');
  const peso = tem('carga') && f.carga > 0 ? virgula(`Manuseio de carga de ${f.carga} kg`) + (['ruim', 'inaceitavel'].includes(f.pega) ? ' com pega ruim' : '') : '';
  for (const [k, t] of [['choque', 'força brusca'], ['repeticao', 'ações repetidas (4 ou mais por minuto)'], ['estatico', 'postura mantida por mais de 1 minuto']]) if (sim(k)) m.push(t);
  if (!Object.keys(f).length) return '';
  const pernas = PERNAS[f.posicao] || '';
  if (!m.length && !peso) { const t = [pernas, ['tronco', 'pescoco', 'braco', 'antebraco', 'joelho'].some(tem) && 'sem desvio relevante nas articulações avaliadas'].filter(Boolean).join(', '); return t ? maiusc(t) + '.' : ''; }
  const cod = fatores(f), seg = segmentos(cod), efeitos = [seg.length && 'sobrecarga ' + eLista(seg.map(x => DOS[x])), (cod.includes('repeticao') || cod.includes('estatico')) && 'fadiga acumulada', cod.includes('instavel') && 'instabilidade postural'].filter(Boolean);
  // Com carga, ela abre pelo esforço; sem carga, pela postura da operação.
  const abre = [peso, peso && pernas ? (pernas.startsWith('Postura em ') ? pernas.slice(8) : 'em ' + minusc(pernas)) : pernas].filter(Boolean).join(', ');
  return (abre ? abre + (m.length ? `, com ${eLista(m)}` : '') : maiusc(eLista(m))) + '.' + (efeitos.length ? ` Favorece ${efeitos.join(', além de ')}.` : '');
}
// RULA e REBA desta postura, só com a classe já definida. O que falta responder aparece na tela, não no documento.
export function escores(fatos, nomes = null) {
  const t = [];
  for (const [nome, m] of Object.entries(calcular(semNulos(fatos)))) {
    if (nome === 'OWAS' || (nomes != null && !nomes.includes(nome)) || m.leitura.includes(' até ')) continue;
    const classe = m.leitura.split(';')[0]; t.push(m.min === m.max ? `${nome} ${m.min} (${classe}).` : `${nome} com ${classe}.`);
  }
  return t.join(' ');
}
// Só para a tela: o que foi medido e o que falta. Nada disto sai no documento.
export function medidasTxt(fatos, nomes = ['REBA']) {
  const f = semNulos(fatos), l = [['tronco', 'tronco'], ['pescoco', 'pescoço'], ['braco', 'ombro'], ['antebraco', 'cotovelo'], ['joelho', 'joelho']], tem = l.filter(([k]) => num(f[k])), sem = l.filter(([k]) => !num(f[k]));
  const p = Object.entries(calcular(f)).filter(([n, m]) => nomes.includes(n) && m.min !== m.max).map(([n, m]) => `${n} entre ${m.min} e ${m.max}; falta: ${m.faltam.slice(0, 5).map(minusc).join(', ')}${m.faltam.length > 5 ? ' e outros' : ''}.`);
  return [tem.length && 'Medido: ' + tem.map(([k, t]) => `${t} ${g0(f[k])}°`).join(', ') + '.', sem.length && 'Não medido: ' + sem.map(([, t]) => t).join(', ') + '.', ...p].filter(Boolean).join(' ');
}
const SEM_PESSOA = 'Foto sem pessoa: registro do posto de trabalho.', NAO_MEDIDA = 'A preencher: há pessoa na foto, mas o app não conseguiu medir a postura.';
const exigencias = (fatos, nomes) => [descrever(fatos), escores(fatos, nomes)].filter(Boolean).join(' ');
const linhaAnalise = (descricao, sugerido, exig, n, foto, fatos) => ({ descricao: { texto: descricao || 'A preencher', obs: '', sugerido }, exigencias: { texto: exig, obs: '', sugerido: true },
  exposicao: { texto: 'A confirmar', obs: '', sugerido: true }, ref: String(n), foto: foto ?? null, fatores: fatos ? fatores(fatos) : [], avaliada: !!fatos && Object.keys(fatos).length > 0 });
// Para a tela: a classe pela postura (RULA e REBA) e a classe considerando a exposição. null: pontuação ainda aberta.
export function riscoExposto(fatos, x, escolhidas = ['RULA', 'REBA']) {
  let nomes = (escolhidas || []).filter(n => ['RULA', 'REBA'].includes(n)); if (!nomes.length) nomes = ['REBA'];
  const ns = Object.entries(calcular(semNulos(fatos))).filter(([n, m]) => nomes.includes(n) && !m.leitura.includes(' até ')).map(([, m]) => m.probabilidade); if (!ns.length) return null;
  const n = Math.max(...ns), r = ajustar(n, x); return { postura: n, final: r.n, motivo: r.motivo };
}
// Diz em que operação acontece. O que não tem desvio não cita operação.
const marcar = (v0, n) => { if (!v0.mov) return v0; const v = { ...v0, refs: [n] }; return { ...v, obs: obsOps(v) }; };
function marcarRef(a0, n) {
  const a = { ...a0 };
  for (const k of ['amplitudes', 'fisicos']) a[k] = Object.fromEntries(Object.entries(a[k] || {}).map(([r, v]) => [r, marcar(v, n)]));
  a.ferramentas = (a.ferramentas || []).map(f => ({ ...f, ref: String(n) })); return fecharExtremas(a);
}
// Posturas extremas: cita os movimentos em alto risco do ciclo inteiro e onde acontecem.
function fecharExtremas(a) {
  const k = '11.9 Posturas Extremas', x = a.fisicos[k], r = extremosDe(a.amplitudes);
  if (x?.mov && Object.keys(r).length) a.fisicos = { ...a.fisicos, [k]: { ...x, refs: unir(...Object.values(r)), mov: extremosTxt(Object.fromEntries(Object.keys(r).map(m => [m, []]))), obs: extremosTxt(r) + '.' } };
  return a;
}
// RULA e REBA de todas as operações saem em uma linha por ferramenta, com as referências.
const ferramentasJuntas = juntas => [...juntas].map(([nome, ms0]) => { const ms = [...ms0].sort((p, q) => p[0] - q[0]), [n, m] = porCritica(ms)[0]; return { ...sug(nome, ''), ref: ms.map(([i]) => i).join(', '), estruturas: m.estruturas, critica: n, partes: ms, ...resultado(ms) }; });
export function linhaDoMomento(a0, x, escolha = {}) {
  const a = marcarRef(a0, 1); a.analise = [linhaAnalise(x.descricao, true, exigencias(x.fatos, escolha?.escolhidas ?? null), 1, x.foto, x.fatos)]; return a;
}
// Uma linha da análise por foto, com o que se viu DAQUELA postura. linhas: { descricao, escrita, fatos (null = sem pessoa), foto }.
// Amplitudes e itens de postura ficam com o pior caso, dizendo em quais operações acontece.
// principal: a foto das perguntas, cujos resultados já estão no documento.
export function aplicarFotos(a0, linhas, escolha = {}) {
  const pr = linhas.findIndex(x => x.principal), a = pr >= 0 ? marcarRef(a0, (a0.analise || []).length + pr + 1) : { ...a0 };
  const analise = [...(a.analise || [])], amp = { ...a.amplitudes }, fis = { ...a.fisicos }, posturas = { ...a.posturas };
  let nomes = (escolha?.escolhidas || []).filter(n => ['RULA', 'REBA'].includes(n)); if (!nomes.length) nomes = ['REBA'];
  const juntas = new Map((a.ferramentas || []).filter(f => nomes.includes(f.texto) && f.ref).map(f => [f.texto, f.partes || [[+f.ref, f]]])), ferramentas = (a.ferramentas || []).filter(f => !juntas.has(f.texto));
  for (const x of linhas) {
    const n = analise.length + 1;
    if (x.fatos) {
      const s = sugerir(x.fatos, { escolhidas: nomes });
      for (const [de, para, l, quais] of [[s.amplitudes, amp, LISTA_AMP, null], [s.fisicos, fis, LISTA_FIS, ['11.8 Elevação de Membros Superiores', '11.9 Posturas Extremas']]])
        for (const [k, v] of Object.entries(de)) if (!quais || quais.includes(k)) para[k] = pior(para[k], marcar(v, n), LISTAS[l[k]]);
      for (const [k, v] of Object.entries(s.posturas)) posturas[k] = posturas[k] || v;
      for (const m of s.ferramentas) if (!(x.principal && juntas.get(m.texto)?.some(([i]) => i === n))) juntas.set(m.texto, [...(juntas.get(m.texto) || []), [n, m]]);
    }
    analise.push(linhaAnalise(String(x.descricao || '').trim(), !x.escrita, x.fatos ? exigencias(x.fatos, nomes) : x.nao_medida ? NAO_MEDIDA : SEM_PESSOA, n, x.foto, x.fatos));
  }
  return fecharExtremas(Object.assign(a, { analise, amplitudes: amp, fisicos: fis, posturas, ferramentas: [...ferramentasJuntas(juntas), ...ferramentas.filter(f => !juntas.has(f.texto))] }));
}
// Texto da postura corrigido por quem avaliou, na ordem das linhas (vazio = fica o do app). Entra depois da IA, porque pode ter nome de pessoa.
export function trocarPosturas(a, textos) {
  if (!a.analise?.length) return a;
  return { ...a, analise: a.analise.map((x, i) => (String(textos[i] || '').trim() ? { ...x, exigencias: { texto: String(textos[i]).trim(), obs: '', sugerido: false } } : x)) };
}
// O mesmo texto de uma linha da análise, para a tela mostrar e deixar corrigir antes do documento.
export function textoDaLinha({ fatos, escolhidas, nao_medida, operacao }) {
  if (!fatos) return nao_medida ? NAO_MEDIDA : SEM_PESSOA;
  let nomes = escolhidas ?? null; if (!operacao && !nomes?.some(n => ['RULA', 'REBA'].includes(n))) nomes = ['REBA'];
  return exigencias(fatos, nomes);
}
// Cada operação (nome, fatos, niosh_il, foto) vira uma linha da análise, com a foto dela.
// Amplitudes e itens físicos ficam com o pior caso do ciclo, dizendo em quais operações acontece.
export function aplicarOperacoes(a0, ops) {
  const a = { ...a0 }, amp = {}, fis = {}, posturas = Object.fromEntries(POSTURAS.map(p => [p, ''])), ferramentas = [], analise = [], juntas = new Map();
  ops.forEach((o, i) => {
    const n = i + 1, fatos = o.fatos || {}, s = sugerir(fatos, { ...(o.niosh_il != null ? { niosh_il: o.niosh_il } : {}), ...soEscolha(o) });
    for (const [k, v] of Object.entries(s.amplitudes)) amp[k] = pior(amp[k], marcar(v, n), LISTAS[LISTA_AMP[k]]);
    for (const [k, v] of Object.entries(s.fisicos)) fis[k] = pior(fis[k], marcar(v, n), LISTAS[LISTA_FIS[k]]);
    for (const [p, v] of Object.entries(s.posturas)) posturas[p] = posturas[p] || v;
    for (const f of s.ferramentas) if (['RULA', 'REBA'].includes(f.texto)) juntas.set(f.texto, [...(juntas.get(f.texto) || []), [n, f]]); else ferramentas.push({ ...f, texto: `${f.texto} – Op. ${n}`, ref: String(n) });
    analise.push(linhaAnalise(String(o.nome || '').trim() || `Operação ${n}`, false, exigencias(fatos, o.escolhidas ?? null), n, o.foto, fatos));
  });
  return fecharExtremas(Object.assign(a, { amplitudes: amp, fisicos: fis, posturas, ferramentas: [...ferramentasJuntas(juntas), ...ferramentas], analise }));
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
  operacoes: { type: 'array', items: obj({ n: { type: 'integer' }, descricao: TXT, exigencias: TXT }) },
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
  AEP: 'O documento já traz o aviso de rascunho: não repita na conclusão. Se algo indica aprofundar em AET, escreva em "limites": a decisão é da ergonomista (NR-17, 17.3.2).',
  AET: 'Feche recomendando a implantação do Plano de Ação, com reavaliação ergonômica após as intervenções. O documento já traz o aviso de rascunho: não repita na conclusão.',
};
const LINHAS = { AEP: '2 a 8', AET: '5 a 13' };
const CLASSIFICACAO = { AEP: "uma frase no modelo dela: \"Predomínio de risco ergonômico [baixo, moderado ou alto] para [segmentos], decorrente de [determinantes], com os demais segmentos em nível de atenção ou dentro da referência.\"",
  AET: "uma frase que começa com \"Risco ergonômico baixo\", \"Risco ergonômico moderado\" ou \"Risco ergonômico alto\", com os determinantes." };
// A conclusão da AEP segue os 5 parágrafos do modelo dela.
const ORDEM = { AEP: "5 parágrafos longos, separados por linha em branco, no modelo dela: 1) abertura: \"Esta Avaliação Ergonômica Preliminar foi elaborada a partir da análise das atividades reais desenvolvidas pelo [função] do setor [setor], considerando a avaliação biomecânica das tarefas executadas, as posturas adotadas durante a jornada de trabalho, as exigências físicas, cognitivas e organizacionais identificadas, bem como os resultados obtidos por meio da aplicação das ferramentas ergonômicas [ferramentas].\"; 2) demandas físicas: \"A análise das atividades evidenciou a presença de demandas físicas [...], caracterizadas principalmente por [...]\", com as etapas em que aparecem e, só se informados, os aspectos cognitivos, organizacionais e psicossociais; 3) amplitudes: \"A avaliação das amplitudes articulares demonstrou exposição a movimentos classificados predominantemente nas faixas de [Atenção ou Alto Risco], destacando-se [...]\"; 4) ferramentas: \"Complementarmente, a análise biomecânica realizada por meio das ferramentas [...] identificou predominância de risco ergonômico [nível] para [segmentos], resultado compatível com [...]\", dizendo quais etapas concentram a exposição; 5) síntese: \"Dessa forma, conclui-se que as atividades avaliadas apresentam exposição ergonômica de nível [nível], principalmente em decorrência de [...]. Recomenda-se a continuidade das ações de melhoria ergonômica, priorizando soluções de engenharia e dispositivos auxiliares que reduzam [...], bem como orientações periódicas sobre boas práticas de execução das atividades, visando minimizar a sobrecarga biomecânica e contribuir para a preservação da saúde e segurança dos trabalhadores.\"",
  AET: "5 a 7 parágrafos, separados por linha em branco, nesta ordem: objetivo e método (número de operações e ferramentas); em que consiste a atividade; principais exposições; amplitudes em Alto Risco e Atenção; convergência das ferramentas; aspectos cognitivos, organizacionais e psicossociais, só se informados; classificação com os determinantes e prioridades do plano de ação." };
export function regras(doc = 'AEP') {
  return `Você escreve partes de uma ${NOMES[doc]} no modelo de uma ergonomista brasileira.
Estilo dela: português formal e técnico, terceira pessoa, frases completas e objetivas, sem exageros. O leitor precisa achar que foi ela quem escreveu.

A voz dela, campo a campo (exemplos fictícios: copie o jeito, nunca o conteúdo):
- Descrição da operação: substantivo de ação + objeto + origem, destino ou momento do ciclo. Ex.: "Retirada de sacos do palete para a esteira, a cada troca de lote." Só a atividade, sem análise ergonômica: postura, altura em relação ao corpo, amplitude, esforço, repetição e risco vão nas exigências.
- Exigências, operação com carga ou força: abre pelo esforço, segue com o movimento e a condição, fecha na consequência; as partes vão separadas por ponto e vírgula. Ex.: "Levantamento e deposição manual de sacos de 20 kg; flexão acentuada de tronco (> 60°) associada à rotação, com a carga afastada do corpo; pega sem alças, que exige preensão sustentada. A repetição ao longo do turno caracteriza sobrecarga cumulativa da coluna lombar e dos ombros."
- Exigências, operação leve: diz isso com naturalidade. Ex.: "Registro em prancheta, com leve flexão cervical, sem exigência física significativa."
- Observação de item: a exposição informada primeiro, depois a causa concreta. Ex.: "Frequente. Condução do carrinho carregado entre o estoque e a linha."
- Recomendação: verbo no infinitivo, a medida específica e onde se aplica; a justificativa liga a medida à variável que ela muda. Ex.: "Instalar mesa elevatória na troca de lote, mantendo a pega entre os joelhos e os ombros." / "A altura de pega e a distância da carga pesam no REBA; a medida atua na fonte, sem depender do comportamento individual."
- Conclusão: raciocínio corrido, que liga causa e efeito ("associados a", "em razão de", "entretanto"), reconhece o que é favorável (alternância, pausas, rodízio informados) e termina em "Conclui-se que...". Não é lista.
- Ela nunca fala de foto, imagem, aplicativo, medição automática ou IA.

Racional da especialista (siga nesta ordem):
1. A unidade de análise é a OPERAÇÃO do ciclo real de trabalho, não a foto nem o ângulo. Descreva o que a pessoa faz, com qual objeto ou equipamento e onde; nunca comece pela postura.
2. "Exigências" é leitura biomecânica com consequência: tipo de esforço (levantamento, empurrar, puxar, alcance, preensão), segmento e movimento pela faixa de referência (> 60°, 20° a 60°), carga, ambiente, frequência e o que isso sobrecarrega. Não escreva grau medido, "estimado", "falta responder" nem faixa de pontuação.
3. A exposição (ocasional, pontual, intermitente, frequente) modula o risco. Em "exposicoes", "estimada": true é previsão pela função, não medida: use-a como a exposição da operação, sem escrever "estimada" no texto, e ponha a confirmação em "limites". Se não foi informada nem estimada, não presuma.
4. Nas amplitudes vale o pior caso do ciclo inteiro, dizendo em que operação acontece.
5. Cada ferramenta responde a uma pergunta sobre a operação crítica: REBA, corpo inteiro com carga ou nível baixo; RULA, membros superiores; NIOSH, o pior levantamento; KIM, manuseio, empurrar e puxar; Suzanne Rodgers, fadiga por segmento no ciclo.
6. A classificação final é a convergência entre ferramentas, amplitudes e exposição. Uma pontuação alta isolada, em operação eventual ou curta, não define sozinha o risco do posto: RULA e REBA pontuam a postura e não descontam o que é raro. Operação ocasional ou pontual reduz a classe em um nível, salvo carga acima de 10 kg, força brusca, instabilidade ou postura mantida. A recomendação prioriza a operação mais frequente.
7. As recomendações seguem a hierarquia: primeiro engenharia e fonte (altura, equipamento, mecanização, acesso), depois organização (rodízio, micropausas), por último treinamento prático. Cada uma aponta as operações e diz qual mecanismo de sobrecarga reduz. Nunca recomende ginástica laboral. Cinta lombar não é medida de controle: se aparecer em uso, recomende descontinuar o uso rotineiro e diga por quê.
8. Tudo é coerente entre as seções: a mesma operação, o mesmo risco e a mesma causa na análise, nas ferramentas, na conclusão e nas recomendações.

Regras que não podem ser quebradas:
- Use só os dados recebidos. Não invente medidas, pesos, tempos, quantidades, equipamentos, nomes nem respostas.
- Risco é baixo, moderado ou alto: nunca escreva "médio".
- Itens (aspectos físicos, cognitivos, organizacionais e psicossociais): escolha o nível 1, 2 ou 3 só quando os dados sustentam; senão, "sem_dado". Em "obs", a causa concreta e as operações. Organizacionais e psicossociais só com resposta ou escuta informada; nunca pela imagem.
- Itens já sugeridos pelo cálculo (em "ja_sugerido") não devem ser repetidos.
- A imagem não mede luz, ruído nem temperatura.
- "analise": de ${LINHAS[doc]} linhas com as operações do ciclo, em ordem; "exposicao" só se foi informada, senão "A confirmar". Se os dados trazem "operacoes" ou "fotos", a análise já tem uma linha por operação, com aqueles números: devolva "analise" vazia, escreva em "operacoes" e use só aqueles números em "referencias".
- "operacoes": uma entrada por número recebido que tenha exigências avaliadas. "exigencias" reescreve o texto recebido no racional acima, sem perder nem acrescentar achado. "descricao" só quando a tarefa informada ou a perícia deixa claro o que se faz naquela operação; senão, "". Sem "operacoes" nem "fotos" nos dados, devolva a lista vazia.
- "atividade_real": como o trabalho acontece de fato, em relação ao prescrito, com a variabilidade informada e o que não aparece nas fotos. É relato do trabalho, sem análise ergonômica: nada de postura, amplitude, esforço nem risco.
- "posturas_obs": até 200 caracteres, com a postura que predomina e a alternância.
- "recomendacoes": concretas e viáveis no posto, na ordem da hierarquia; "justificativa" com o mecanismo reduzido e a ferramenta ou o achado que a sustenta; "referencias" com os números das operações (ex.: "1, 3"); "tipo" conforme a natureza da medida.
- "classificacao": ${CLASSIFICACAO[doc]} Se as ferramentas ainda estão a preencher, diga que a classificação depende delas.
- "conclusao": ${ORDEM[doc]} ${CONCLUSAO[doc]}
- "limites": aqui, e só aqui, vão as dúvidas, o que falta levantar e o que os dados não sustentam.

Frases de cada item (o nível escolhido vira exatamente esta frase no documento):
${FRASES}`;
}
export const REVISAO = `

Agora você é o revisor crítico, com o racional da especialista. Recebe os dados e o rascunho de outro redator. Confira cada afirmação contra os dados.
Corrija: o que não tem base; nível de item sem dado que o sustente; texto que descreve só postura e não diz a operação; exigência sem consequência; grau medido ou faixa de pontuação no texto; classificação por pontuação isolada, sem convergência nem exposição; recomendação inviável, fora da hierarquia ou sem mecanismo; contradição entre as seções.
Corrija também todo texto que ela não escreveria: lista no lugar de raciocínio, frase genérica que serviria para qualquer posto, menção a foto, imagem ou aplicativo. Se vier uma "Conferência automática", resolva cada ponto dela.
Devolva o rascunho final completo e, em "correcoes", uma frase por correção (lista vazia se nada mudou).`;

export const LEITURA = `

Em "contexto.leitura_do_posto" está a leitura do posto inteiro, feita com todas as fotos juntas: a atividade, cada etapa pelo número da foto em "n" (o que se faz e o contexto que a foto mostra), as etapas críticas, as ferramentas escolhidas para o posto e os segmentos de foco. Com ela:
- A análise é do posto, não de posturas isoladas: as fotos são etapas do mesmo trabalho. A descrição de cada linha parte da "etapa"; as exigências juntam a medida ao "contexto" daquela foto (objeto, carga e pega, equipamento, espaço, piso, pessoas ao redor).
- "atividade_real", amplitudes, classificação e conclusão olham o ciclo inteiro: dizem em que etapas a exigência se concentra ("critica") e o que é favorável nas demais.
- A conclusão cita as ferramentas do posto pelo nome, ligadas às etapas críticas e aos "segmentos_foco".
- O que está em "perguntas_de_campo" não foi respondido: não presuma. Em "limites", diga o que faria a classificação subir ou descer.`;
export const CORRECOES = `

Em "contexto.da_ergonomista" está o que a ergonomista deixou no documento, na tela. Em "correcoes": a seção, o campo, o que estava ("antes") e o que ela deixou ("valor"). Em "recomendacoes_removidas": as recomendações que ela tirou.
- O que ela deixou vale mais que a medida, a estimativa e a perícia. Escreva a partir disso e deixe todas as seções coerentes com isso: análise, itens, classificação, conclusão e recomendações.
- Não contradiga nem repita o que ela escreveu: esses campos ficam como ela deixou. As recomendações dela já estão no documento: as suas completam as dela.
- Não proponha de novo uma recomendação que ela tirou.`;
export const PERICIA = `

Há uma perícia visual em "contexto.pericia": uma leitura independente de cada operação, com o número dela em "n". Com ela:
- A descrição e as exigências dizem o objeto, a pega, o segmento e o lado que a perícia viu. O que ela viu é achado: pode entrar no texto.
- Todo item de "epi_e_controles", "riscos_no_entorno" e "outras_pessoas" precisa ter destino: exigências, conclusão, recomendação ou, se não couber, uma frase em "limites" dizendo por quê. O revisor confere um por um.
- Onde houver "divergencias", a medida está em dúvida: não a use para atenuar o risco. A dúvida vai em "limites", nunca no texto da análise.
- O que está em "perguntas_de_campo" não foi respondido: não presuma. Em "limites", diga o que faria a classificação subir ou descer.
- "exposicao", "exposicao_media" e "exposicao_base" são estimativa pela função e valem no lugar de "exposicoes" estimada. Se a pessoa informou a exposição daquela operação, vale a da pessoa. Número de vezes estimado não entra no texto.`;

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
  if (!a.analise?.length) a.analise = (ia.analise || []).filter(x => s(x.descricao)).map((x, i) => ({ descricao: sug(soAtividade(s(x.descricao).replace(/^\d+[.)]\s*/, ''))), exigencias: sug(s(x.exigencias)), exposicao: sug(s(x.exposicao) || 'A confirmar'), ref: String(i + 1) }));
  // As operações que já existem: a IA melhora só o que o app sugeriu. O que a pessoa escreveu fica.
  const textos = new Map((ia.operacoes || []).map(x => [x.n, x]));
  a.analise = a.analise.map(x => { const novo = x.avaliada && textos.get(+x.ref); return novo ? { ...x, ...Object.fromEntries(['descricao', 'exigencias'].filter(k => s(novo[k]) && x[k].sugerido).map(k => [k, sug(k === 'descricao' ? soAtividade(s(novo[k])) : s(novo[k]))])) } : x; });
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
// Conferência automática: o que ela não escreveria e o número que não está nos dados. Espelho de estilo() em redacao.py.
const FAIXAS_GRAUS = new Set(Object.values(LISTAS).flat().flatMap(t => [...String(t).matchAll(/(\d+)°/g)].map(m => +m[1])));
// A descrição diz só a atividade. Postura, altura em relação ao corpo e esforço são análise e ficam em exigências. Espelho de so_atividade() em redacao.py.
const ANALISE = /(?:\s*[,;])?\s+(?:em\s+nível\s+(?:muito\s+)?(?:baixo|alto|elevado|médio|do\s+(?:piso|solo|chão))|(?:(?:em\s+altura\s+)?(?:acima|abaixo)|(?:na|à)\s+(?:altura|linha)|(?:ao|no)\s+nível)\s+d[aeo]s?\s+(?:(?:linha|altura|nível)\s+d[aeo]s?\s+)?(?:ombros?|cintura|cabeça|joelhos?|peito|cotovelos?|quadril)|(?:(?:em|na|com)\s+)?(?:postura|posição)\s+(?:em\s+pé|sentada|ortostática|agachada|ajoelhada|de\s+cócoras|estática|forçada|inadequada|desfavorável)|em\s+pé|sentad[oa]s?|agachad[oa]s?|ajoelhad[oa]s?|(?:em|de)\s+cócoras|com\s+(?:(?:leve|acentuada|intensa)\s+)?(?:(?:os?|as?)\s+)?(?:tronco|braços?|ombros?|joelhos?|punhos?|pescoço|coluna|flexão|extensão|rotação|torção|inclinação|abdução|elevação\s+d[eo]s?\s+(?:braços|ombros|membros)|desvio|postura|esforço|sobrecarga|risco)[^,;.]*)(?![\p{L}\p{N}_])/giu;
export function soAtividade(t) { const r = String(t || '').replace(ANALISE, '').replace(/\s+([,;.])/g, '$1').trim(); return r || String(t || '').trim(); }
const FIM = '(?![\\p{L}\\d_])', COMECA_POSTURA = /^(postura|flex[ãa]o|extens[ãa]o|rota[çc][ãa]o|inclina[çc][ãa]o|tronco|ombros?|bra[çc]os?|em p[ée]|sentad|agachad|ajoelhad|o trabalhador|trabalhador|a pessoa|pessoa)/i;
const CONSEQUENCIA = /sobrecarg|fadiga|impacto|desequil|instabilidade|compress|tens[ãa]o|desgaste|risco de|picos? de for|esfor[çc]o|solicita|sem exig[êe]ncia|sem desvio|exposi[çc]/i;
const BASTIDOR = new RegExp('(^|[^\\p{L}\\d_])(fotos?|fotografias?|imagem|imagens|aplicativo|app|IA|rascunho)' + FIM + '|per[íi]cia visual|medi[çc][ãa]o autom', 'iu');
const UNIDADE = new RegExp('(\\d+(?:[.,]\\d+)?)\\s*(kg|cm|mm|km|m|min|minutos?|h|horas?|segundos?|dias?|vezes|%|°C|lux|dB)' + FIM, 'gu');
export function estilo(ia, dados = '') {
  const n0 = t => +t.replace(',', '.'), nums = new Set((dados.match(/\d+(?:[.,]\d+)?/g) || []).map(n0)), saida = [], recs = ia.recomendacoes || [];
  const ops = [...(ia.operacoes || []).map(x => [`Op. ${x.n}`, x]), ...(ia.analise || []).map((x, i) => [`Análise, linha ${i + 1}`, x])];
  const textos = [...ops.flatMap(([k, x]) => [[k, s(x.descricao)], [k, s(x.exigencias)]]), ...(ia.itens || []).filter(x => x.nivel !== 'sem_dado').map(x => [`Item ${x.item}`, s(x.obs)]),
    ...[['Atividade real', 'atividade_real'], ['Posturas', 'posturas_obs'], ['Classificação', 'classificacao'], ['Conclusão', 'conclusao']].map(([n, k]) => [n, s(ia[k])]),
    ...recs.flatMap((x, i) => [[`Recomendação ${i + 1}`, s(x.recomendacao)], [`Recomendação ${i + 1}`, s(x.justificativa)]])];
  for (const [onde, x] of ops) {
    if (COMECA_POSTURA.test(s(x.descricao))) saida.push(`${onde}: a descrição começa pela postura ou pela pessoa; comece pela operação.`);
    if (s(x.exigencias) && !CONSEQUENCIA.test(s(x.exigencias))) saida.push(`${onde}: exigência sem a consequência (o que sobrecarrega).`);
  }
  for (const [onde, t] of textos) {
    if (BASTIDOR.test(t)) saida.push(`${onde}: fala de foto, imagem, aplicativo, IA ou rascunho.`);
    for (const [, g] of t.matchAll(/(\d+(?:[.,]\d+)?)\s*°(?!C)/g)) if (!FAIXAS_GRAUS.has(n0(g))) saida.push(`${onde}: ${g}° não é limite de faixa; use a faixa de referência.`);
    for (const [, n, u] of t.matchAll(UNIDADE)) if (dados && !nums.has(n0(n))) saida.push(`${onde}: "${n} ${u}" não está nos dados.`);
    if (/pontua[çc][ãa]o (entre|de) \d+ (e|a) \d+/i.test(t)) saida.push(`${onde}: faixa de pontuação no texto.`);
  }
  const ordem = recs.map(x => TIPOS.indexOf(x.tipo)).filter(i => i >= 0), i3 = ordem.indexOf(3);
  if (i3 >= 0 && ordem.slice(i3).some(o => o !== 3)) saida.push('Recomendações: treinamento antes de engenharia ou organização; siga a hierarquia.');
  recs.forEach((x, i) => {
    const r = s(x.recomendacao); if (!r) return;
    if (!/^([\p{L}\d_]+[aeio]r(-se)?|sugere-se|recomenda-se|se poss[íi]vel)(?![\p{L}\d_])/iu.test(r)) saida.push(`Recomendação ${i + 1}: comece pelo verbo no infinitivo.`);
    if (!s(x.justificativa)) saida.push(`Recomendação ${i + 1}: sem justificativa.`);
    if (/cinta|faixa lombar/i.test(r) && !/descontinu|suspend|substitu|elimin|retirar|n[ãa]o /i.test(r)) saida.push(`Recomendação ${i + 1}: cinta lombar não é medida de controle.`);
  });
  if (s(ia.classificacao) && !/^(predom[íi]nio de )?risco ergon[ôo]mico (baixo|moderado|alto)/i.test(s(ia.classificacao))) saida.push('Classificação: comece por "Predomínio de risco ergonômico" (AEP) ou "Risco ergonômico" (AET), seguido de baixo, moderado ou alto.');
  return [...new Set(saida)];
}
export async function escrever(aval, contexto, chave, { doc = 'AEP', fetch = globalThis.fetch, aoAvancar = () => {}, tempo = 180000 } = {}) {
  if (!chave?.trim()) throw new Error('falta a chave da IA.');
  const ja = Object.fromEntries(Object.keys(GRUPOS).map(g => [g, Object.keys(aval[g] || {}).sort()]));
  const dados = JSON.stringify({ contexto, amplitudes_medidas: Object.fromEntries(Object.entries(aval.amplitudes || {}).map(([k, v]) => [k, (v.texto || 'A classificar') + (v.refs?.length ? ` (${opsTxt(v.refs)})` : '')])),
    ferramentas: (aval.ferramentas || []).map(f => ({ nome: f.texto, resultado: f.resultado, risco: f.risco })), ja_sugerido: ja }, null, 1);
  const dela = contexto?.da_ergonomista || {};
  const leitura = contexto?.leitura_do_posto || {};
  const base = regras(doc) + (contexto?.pericia?.length ? PERICIA : '') + (leitura.etapas?.length || leitura.atividade ? LEITURA : '') + (dela.correcoes?.length || dela.recomendacoes_removidas?.length ? CORRECOES : ''), k = chave.trim();
  aoAvancar(`A IA está escrevendo a ${doc} (redator)…`);
  const r = await chamar({ chave: k, sistema: base, conteudo: 'Dados (JSON):\n' + dados, esquema: ESQUEMA_AEP, fetch, tempo });
  aoAvancar(`O revisor está conferindo a ${doc}…`);
  const pontos = estilo(r.dados, dados);
  const f = await chamar({ chave: k, sistema: base + REVISAO, conteudo: 'Dados (JSON):\n' + dados + '\n\nRascunho (JSON):\n' + JSON.stringify(r.dados) + (pontos.length ? '\n\nConferência automática (corrija cada ponto):\n- ' + pontos.join('\n- ') : ''), esquema: ESQUEMA_REVISOR, fetch, tempo });
  // O que sobrou depois do revisor vira nota para a ergonomista.
  const final = { ...f.dados, limites: [...(f.dados.limites || []), ...estilo(f.dados, dados).map(t => 'Conferir. ' + t)] };
  return { ...juntar(aval, final), ia: final };
}

// ---------- Revisão do documento: tudo o que sai no Excel e no Word pode ser editado na tela ----------
// Estas chaves valem só para um documento (AEP ou AET); as outras, como Unidade ou Turnos, valem para os dois.
export const soDoDocumento = k => /^(conclusao|classificacao|psicossocial_final|riscos_psicossociais|referencias|notas_ia|plano\||recomendacoes\|i\d+\|)/.test(k);
const PARES = ['identificacao', 'populacao', 'ambiente', 'processo'], TRIOS = ['organizacao', 'ambientais'], ITENS_LISTA = ['amplitudes', 'fisicos', 'cognitivos', 'organizacionais', 'psicossociais'], COM_LINHA = ['analise', 'ferramentas', 'recomendacoes'];
const partir = k => { const i = k.indexOf('|'); if (i < 0) return [k]; const r = k.slice(i + 1), j = r.lastIndexOf('|'); return [k.slice(0, i), r, j < 0 ? r : r.slice(0, j), j < 0 ? '' : r.slice(j + 1)]; };
// ---------- Racional da especialista: classificação, conclusão e recomendações a partir do que já está no documento ----------
// Roda na tela, depois das correções dela, e só preenche o que está em branco. Tudo sai como sugestão (amarelo).
const FALA = { tronco: 'flexão de tronco', extensao: 'extensão de tronco', rotacao: 'rotação ou flexão lateral de tronco', cervical: 'desvio cervical', ombro: 'flexão ou abdução de ombro', alto: 'trabalho acima da linha dos ombros', punho: 'desvio de punho', joelho: 'flexão acentuada de joelhos', carga: 'manuseio manual de carga', pega: 'pega ruim', repeticao: 'ações repetidas', estatico: 'postura estática', instavel: 'instabilidade postural' };
const ENG = 'Medida de engenharia', ORG = 'Medida organizacional', TREINO = 'Treinamento';
// Na ordem da hierarquia: fonte e engenharia, depois organização, depois treinamento. [quando, texto, mecanismo que reduz, tipo]
const MEDIDAS = [
  ['baixo_carga', c => c.includes('baixo') && c.includes('carga'), 'Elevar os pontos de pega e de depósito das cargas para a faixa entre os joelhos e os ombros, com base elevada, mesa elevatória ou prateleira regulável.', 'a flexão de tronco e de joelhos no levantamento e a sobrecarga da coluna lombar', ENG],
  ['carga', c => c.includes('carga'), 'Disponibilizar meio mecânico adequado ao percurso e ao piso (carrinho, paleteira ou equipamento equivalente) e fracionar a carga por movimentação.', 'a força aplicada e a compressão da coluna lombar no manuseio', ENG],
  ['baixo', c => (c.includes('baixo') || c.includes('tronco')) && !(c.includes('baixo') && c.includes('carga')), 'Elevar ou aproximar o plano de trabalho, ou usar ferramenta de cabo longo, para executar a operação com o tronco próximo do neutro.', 'a flexão de tronco e a sobrecarga da coluna lombar', ENG],
  ['extensao', c => c.includes('extensao'), 'Ajustar a altura e a distância do ponto de trabalho, para executar a operação sem inclinar o tronco para trás.', 'a extensão de tronco e a sobrecarga da coluna lombar', ENG],
  ['alto', c => c.includes('alto') || c.includes('ombro'), 'Reposicionar os itens de uso frequente abaixo da linha dos ombros e, no que permanecer alto, disponibilizar plataforma ou escada com patamar estável.', 'a elevação dos membros superiores e a sobrecarga dos ombros', ENG],
  ['rotacao', c => c.includes('rotacao'), 'Reorganizar origem e destino dos materiais de frente para o trabalhador, para girar o corpo com os pés.', 'a rotação e a flexão lateral de tronco', ENG],
  ['cervical', c => c.includes('cervical'), 'Ajustar a altura e a inclinação do ponto de visão da tarefa.', 'a sobrecarga da coluna cervical', ENG],
  ['punho', c => c.includes('punho') || c.includes('pega'), 'Adequar empunhaduras, alças ou ferramentas para manter o punho neutro e a pega firme.', 'o desvio de punho e a força de preensão', ENG],
  ['rodizio', c => c.includes('repeticao') || c.includes('estatico') || c.includes('carga'), 'Organizar rodízio entre operações com exigências diferentes e micropausas de recuperação ao longo do turno, com duração e intervalo definidos pela ergonomista.', 'a fadiga acumulada nos mesmos segmentos corporais', ORG],
  ['treino', c => c.length > 0, 'Realizar treinamento prático no próprio posto, com as operações reais: ajuste da altura, uso dos meios mecânicos e técnica de movimentação.', 'a exposição residual depois das medidas de engenharia e de organização', TREINO],
];
const semPonto = t => t.trim().replace(/\.+$/, ''), baixa = t => (/^\p{Lu}\p{Ll}/u.test(t) ? minusc(t) : t);
const aO = t => (/^ações/.test(t) ? 'às ' : /^(manuseio|desvio|trabalho)/.test(t) ? 'ao ' : 'à ') + t, daO = t => (/^ações/.test(t) ? 'das ' : /^(manuseio|desvio|trabalho)/.test(t) ? 'do ' : 'da ') + t;
const PRONTA = /^(A preencher|Atividade no posto de trabalho|Manuseio de carga( |$))/;
function racional(a, { refDe, temRec }) {
  const linhas = a.analise.filter(x => x.avaliada || x.nova), info = new Map(linhas.map(x => { const p = x.previsao, estimada = !!p?.cat && !!x.exposicao?.sugerido; return [x.n0, { e: nivelExpo(estimada ? p.cat : txt(x.exposicao)), estimada, travas: p?.travas || [['instavel', 'instabilidade postural'], ['estatico', 'postura mantida']].filter(([k]) => x.fatores?.includes(k)).map(([, t]) => t), semCarga: p ? p.semCarga : !x.fatores?.includes('carga') }]; })), doc = a.doc === 'AET' ? 'AET' : 'AEP';
  const maiorExpo = ns => Math.max(0, ...ns.map(n => info.get(n)?.e || 0)), ops = ns => opsTxt(ns.map(refDe)), nomeDe = x => semPonto(txt(x.descricao));
  const nomes = new Map(linhas.filter(x => !PRONTA.test(txt(x.descricao))).map(x => [x.n0, nomeDe(x)]));
  // Amplitudes: diz em que operação o pior caso acontece.
  for (const v of Object.values(a.amplitudes || {})) if (v.mov && v.refs?.length && !v.obs_dela) {
    const onde = [...new Set(v.refs.map(n => nomes.get(n)).filter(Boolean))].map(t => t.slice(0, 80));
    v.obs = v.mov + (onde.length && onde.length <= 3 ? ': ' + eLista(onde.map(baixa)) : '') + ` (${ops(v.refs)}).` + (v.texto ? '' : ' Medir para classificar.');
  }
  // Itens físicos: a exposição informada diz se é pontual ou frequente.
  for (const [k, l, muda] of [['11.3 Força Aplicada', 'L_FIS_1_3', 0], ['11.8 Elevação de Membros Superiores', 'L_FIS_1_8', 1], ['11.9 Posturas Extremas', 'L_FIS_1_9', 1]]) {
    const v = a.fisicos?.[k], e = v?.mov && v.refs?.length && v.sugerido ? maiorExpo(v.refs) : 0; if (!e) continue;
    if (muda) v.texto = LISTAS[l][e === 3 ? 2 : 1];
    v.obs = ['', 'Pontual', 'Intermitente', 'Frequente'][e] + (v.refs.some(n => info.get(n)?.estimada && info.get(n).e === e) ? ' (estimativa). ' : '. ') + v.obs;
  }
  // Classificação: convergência das ferramentas, modulada pela exposição da operação crítica.
  const tipos = ['Baixo', 'Moderado', 'Alto'], fs = (a.ferramentas || []).map(f => ({ nome: c(f).texto.trim(), n: tipos.indexOf(txt(f.risco)) + 1, refs: f.critica ? [f.critica] : refs(txt(f.ref)), modula: /^(REBA|RULA|OWAS)\b/.test(c(f).texto), partes: f.risco && typeof f.risco === 'object' ? null : f.partes })).filter(f => f.nome)
    .map(f => ({ ...f, itens: f.partes?.length ? f.partes.map(([op, m]) => ({ op, nivel: m.definida ? m.prob : 0 })) : (f.refs.length ? f.refs : [0]).map(op => ({ op, nivel: f.n })) }));
  const prontas = fs.filter(f => f.n), abertas = fs.filter(f => !f.n), topo = Math.max(0, ...prontas.map(f => f.n)), quem = prontas.filter(f => f.n === topo), cita = f => f.nome + (f.refs.length && !/Op\. \d+$/.test(f.nome) ? ` (${ops(f.refs)})` : '');
  const ext = extremosDe(a.amplitudes || {}), aten = {}; for (const v of Object.values(a.amplitudes || {})) if (v.mov && v.texto.startsWith('Atenção')) aten[v.mov] = unir(aten[v.mov] || [], v.refs || []);
  const lista = r => eLista(Object.entries(r).map(([m, ns]) => minusc(m) + (ns.length ? ` (${ops(ns)})` : '')));
  let det = '';
  if (topo && !txt(a.classificacao)) {
    // REBA, RULA e OWAS não descontam o que é raro: a exposição de cada operação ajusta a classe dela, e vale a pior. NIOSH, OCRA e outras já contam a frequência.
    const itens = prontas.flatMap(f => f.itens.map(x => ({ ...x, f, a: f.modula ? ajustar(x.nivel, info.get(x.op)) : { n: x.nivel, motivo: '' } }))), fim0 = Math.max(...itens.map(x => x.a.n)), altos = itens.filter(x => x.nivel === topo && (fim0 < topo || x.a.n === topo)), criticas = unir(...altos.map(x => [x.op].filter(Boolean))), e = maiorExpo(criticas), estim = criticas.filter(n0 => info.get(n0)?.estimada);
    let n = fim0, porque = e ? `, com exposição ${estim.length ? 'estimada como ' : ''}${e === 1 ? 'ocasional' : EXPOSICOES[e].toLowerCase()} na operação crítica` : '', faltaCarga = [];
    const com = m => unir(...altos.filter(x => x.a.motivo === m).map(x => [x.op])), suf = estim.length ? ' estimada' : '';
    if (n < topo) { porque = `. A exposição ocasional${suf} (${ops(criticas)}), sem esforço que lesione mesmo sendo raro, reduz a classe indicada pela pontuação da postura`; faltaCarga = criticas.filter(x => info.get(x)?.semCarga); }
    else if (e === 1 && com('trava').length) porque = `. A exposição é ocasional${suf}, mas não reduz a classe, por ${eLista([...new Set(com('trava').flatMap(x => info.get(x).travas))])} (${ops(com('trava'))})`;
    else if (e === 1 && com('carga').length) faltaCarga = com('carga');
    if (topo === 1 && Object.keys(ext).length && maiorExpo(unir(...Object.values(ext))) === 3) { n = 2; porque = `. A classe sobe pela exposição frequente${unir(...Object.values(ext)).some(x => info.get(x)?.estimada) ? ' estimada' : ''} a ${lista(ext)}`; }
    const falta = [!e && criticas.length && `a exposição da ${ops(criticas)}`.replace('da ops.', 'das ops.'), estim.length && `a exposição da ${ops(estim)}, estimada pela função`.replace('da ops.', 'das ops.'), faltaCarga.length && `a carga da ${ops(faltaCarga)}, que não pode passar de ${CARGA_TRAVA} kg para reduzir a classe`.replace('da ops.', 'das ops.'), abertas.length && `a pontuação de ${eLista(abertas.map(f => f.nome))}`].filter(Boolean);
    det = eLista(quem.filter(f => altos.some(x => x.f === f)).map(f => cita({ ...f, refs: unir(altos.filter(x => x.f === f && x.op).map(x => [x.op])) })));
    const nivel = tipos[n - 1].toLowerCase(), conf = falta.length ? ` A confirmar: ${eLista(falta)}.` : '';
    if (doc === 'AEP') {
      // A frase dela: "Predomínio de risco ergonômico [nível] para [segmentos], decorrente de [...], com os demais segmentos em nível de atenção ou dentro da referência."
      const l0 = linhas.filter(x => criticas.includes(x.n0)), base = l0.length ? l0 : linhas, segs = [...new Set(base.flatMap(x => segmentos(x.fatores || [])))], causas = [...new Set(base.flatMap(x => x.fatores || []))].map(k => FALA[k]).filter(Boolean);
      const extra = porque.startsWith(', com exposição ') ? 'Exposição ' + porque.slice(', com exposição '.length) + '.' : porque ? porque.replace(/^\.\s*/, '') + '.' : '';
      a.classificacao = sug(`Predomínio de risco ergonômico ${nivel} para ${segs.length ? eLista(segs) : 'os segmentos avaliados'}, decorrente ${causas.length ? eLista(causas.map(daO)) + ', conforme ' + det : 'do resultado de ' + det}, com os demais segmentos em nível de atenção ou dentro da referência.` + (extra ? ' ' + extra : '') + conf);
    } else a.classificacao = sug(`Risco ergonômico ${nivel}, determinado por ${det}${porque}.` + conf);
  }
  // Recomendações na hierarquia, cada uma com as operações, o mecanismo e a ferramenta que a sustenta.
  if (!temRec) for (const [k, quando, texto, mecanismo, tipo] of MEDIDAS) {
    const ns = linhas.filter(x => quando(x.fatores || [])).map(x => x.n0); if (!ns.length) continue;
    const f = prontas.filter(y => y.n > 1 && y.refs.some(n => ns.includes(n)));
    const freq = ns.filter(n => info.get(n)?.e === 3), raras = ns.every(n => info.get(n)?.e === 1);
    a.recomendacoes.push({ peso: freq.length ? 3 : raras ? 1 : 2, id: 'n:' + k, recomendacao: sug(texto), justificativa: sug(`Reduz ${mecanismo} (${ops(ns)}).` + (tipo === ENG && freq.length && freq.length < linhas.length ? ` Prioridade pela exposição frequente (${ops(freq)}).` : '') + (f.length && tipo === ENG ? ` Atua na operação crítica do ${eLista(f.map(y => y.nome))}.` : '')), ref: ns.map(refDe).join(', '), tipo, risco: '', sugerido: true });
  }
  // Dentro de cada degrau da hierarquia, primeiro o que atinge a operação mais frequente.
  if (!temRec) { const tipo = r => [ENG, ORG, TREINO].indexOf(r.tipo); a.recomendacoes.sort((x, y) => tipo(x) - tipo(y) || y.peso - x.peso); for (const r of a.recomendacoes) delete r.peso; }
  // Conclusão, um parágrafo por assunto, na ordem dela.
  a.concluir = () => {
    if (txt(a.conclusao) || !linhas.length) return;
    const id0 = Object.fromEntries(a.identificacao || []), posto = txt(id0['Posto de Trabalho/GHE:']), p = [], P = {}, um = linhas.length === 1, cod = k => linhas.filter(x => x.fatores?.includes(k)).map(x => x.n0);
    const CONTA = ['', 'uma', 'duas', 'três', 'quatro', 'cinco', 'seis', 'sete', 'oito', 'nove', 'dez', 'onze', 'doze', 'treze'], usadas = [...new Set(fs.map(f => f.nome.replace(/ – Op\. \d+$/, '')))];
    (P.abre = `Esta ${doc === 'AET' ? 'Análise Ergonômica do Trabalho (AET)' : 'Avaliação Ergonômica Preliminar (AEP)'} foi elaborada a partir da análise da atividade real do posto ${posto || 'avaliado'}, conforme a NR-17, por meio do desdobramento da atividade em ${CONTA[linhas.length] || linhas.length} ${um ? 'operação' : 'operações'}` + (usadas.length ? `, da análise das amplitudes articulares por segmento corporal e da aplicação ${usadas.length === 1 ? 'da ferramenta' : 'das ferramentas'} ${eLista(usadas)}.` : ' e da análise das amplitudes articulares por segmento corporal.'));
    const ciclo = [...new Set(nomes.values())].map(baixa); if (ciclo.length) (P.ciclo = ciclo.length === 1 ? `A atividade compreende ${ciclo[0]}.` : `O ciclo de trabalho compreende ${ciclo.slice(0, -1).join('; ')}; e ${ciclo.at(-1)}.`);
    const seg = Object.keys(SEGMENTOS).map(s0 => [s0, linhas.filter(x => segmentos(x.fatores || []).includes(s0)).map(x => x.n0)]).filter(([, l]) => l.length), outros = ['carga', 'repeticao', 'estatico', 'instavel'].map(k => [FALA[k], cod(k)]).filter(([, l]) => l.length);
    if (seg.length) (P.sobre = `A análise evidenciou sobrecarga ${eLista(seg.map(([s0, l]) => `${DOS[s0]} (${ops(l)})`))}` + (outros.length ? `, associada ${eLista(outros.map(([t, l]) => `${aO(t)} (${ops(l)})`))}.` : ', decorrente das posturas adotadas na operação.'));
    if (Object.keys(ext).length || Object.keys(aten).length) (P.amp = 'A avaliação das amplitudes articulares evidenciou classificação ' + [Object.keys(ext).length && `de Alto Risco para ${lista(ext)}`, Object.keys(aten).length && `de Atenção para ${lista(aten)}`].filter(Boolean).join(' e ') + '.');
    if (prontas.length) {
      const iguais = prontas.length > 1 && quem.length === prontas.length, nivelDe = f => `risco ${tipos[f.n - 1].toLowerCase()}`;
      (P.ferr = (iguais ? `Os resultados das ferramentas aplicadas demonstraram convergência: ${eLista(prontas.map(cita))} classificaram a atividade como de ${nivelDe(prontas[0])}.`
        : prontas.length === 1 ? `A ferramenta ${cita(prontas[0])} indicou ${nivelDe(prontas[0])}.` : `As ferramentas aplicadas indicaram ${eLista(prontas.map(f => `${nivelDe(f)} pelo ${cita(f)}`))}.`) + (abertas.length ? ` Permanece a fechar a pontuação de ${eLista(abertas.map(f => f.nome))}.` : ''));
    }
    const org = ['cognitivos', 'organizacionais', 'psicossociais'].flatMap(g => Object.entries(a[g] || {}).filter(([, v]) => !(v.previsto && v.sugerido)).map(([r, v]) => [r.replace(/^[\d.]+\s*/, ''), LISTAS[({ cognitivos: COGNITIVOS, organizacionais: ORGANIZACIONAIS, psicossociais: PSICOSSOCIAIS })[g].find(([x]) => x === r)?.[1]]?.indexOf(txt(v)) ?? -1])).filter(([, i]) => i >= 0 && i < 3);
    if (org.length) (P.org = org.some(([, i]) => i) ? `Quanto aos aspectos cognitivos, organizacionais e psicossociais, merecem atenção: ${eLista(org.filter(([, i]) => i).map(([r]) => r))}.` : 'Os aspectos cognitivos, organizacionais e psicossociais avaliados apresentaram-se compatíveis com as características da função, sem inadequações identificadas.');
    const pri = a.recomendacoes.filter(r => txt(r.recomendacao).trim()).slice(0, 3).map(r => baixa(semPonto(txt(r.recomendacao)).split(', com ')[0])), causas = [...Object.keys(ext).map(minusc), ...outros.map(([t]) => t)], cl = semPonto(txt(a.classificacao).split(' A confirmar:')[0]).replace('determinado por ' + (det || eLista(quem.map(cita))), x => (causas.length ? 'associado principalmente ' + eLista(causas.map(aO)) : x)), classe = cl.match(/^risco ergon[ôo]mico (baixo|moderado|alto)/i);
    if (cl) (P.fim = (classe ? `Conclui-se que o posto de trabalho apresenta ${classe[0].toUpperCase()}${cl.slice(classe[0].length)}.` : `${cl}.`) + (pri.length ? ` ${doc === 'AET' ? 'Recomenda-se a implantação do Plano de Ação, com prioridade para' : 'Recomenda-se priorizar'}: ${pri.join('; ')}.` + (doc === 'AET' ? ' Após as intervenções, recomenda-se a reavaliação ergonômica do posto.' : '') : ''));
    if (doc === 'AET') p.push(...[P.abre, P.ciclo, P.sobre, P.amp, P.ferr, P.org, P.fim].filter(Boolean));
    else {
      // Os 5 parágrafos do modelo dela: abertura, demandas físicas, amplitudes, ferramentas e síntese.
      const setor = txt(id0['Setor:']), nivel = cl.match(/\b(baixo|moderado|alto)\b/i)?.[1].toLowerCase();
      const abre = `Esta Avaliação Ergonômica Preliminar foi elaborada a partir da análise das atividades reais desenvolvidas no posto ${posto || 'avaliado'}${setor ? ' do setor ' + setor : ''}, conforme a NR-17, considerando a avaliação biomecânica ${um ? 'da operação executada' : `das ${CONTA[linhas.length] || linhas.length} operações executadas`}, as posturas adotadas durante a jornada de trabalho e as exigências físicas, cognitivas e organizacionais identificadas` + (usadas.length ? `, bem como os resultados obtidos por meio da aplicação ${usadas.length === 1 ? 'da ferramenta ergonômica' : 'das ferramentas ergonômicas'} ${eLista(usadas)}.` : '.');
      const sintese = nivel ? `Dessa forma, conclui-se que as atividades avaliadas apresentam exposição ergonômica de nível ${nivel}` + (causas.length ? `, principalmente em decorrência ${eLista(causas.map(daO))}` : '') + '.' : cl ? cl + '.' : '';
      const recom = pri.length ? `Recomenda-se a continuidade das ações de melhoria ergonômica, priorizando ${eLista(pri)}, bem como orientações periódicas sobre boas práticas de execução das atividades, visando minimizar a sobrecarga biomecânica.` : '';
      p.push(...[abre, [P.ciclo, P.sobre, P.org].filter(Boolean).join(' '), P.amp, P.ferr && 'Complementarmente, ' + P.ferr.replace(/^\p{Lu}(?=[\p{Ll}\s])/u, m => m.toLowerCase()), [sintese, recom].filter(Boolean).join(' ')].filter(Boolean));
    }
    a.conclusao = sug(p.join('\n\n'));
  };
}

// a0: o documento como o app e a IA deixaram. ids: quem é cada linha da análise (a foto), para a edição seguir a foto certa.
// riscos: linhas de "Riscos e ações". ed: { chave: texto }. O que a pessoa escreveu vence e sai sem amarelo.
export function finalizar(a0, { ids = [], riscos = [], ed = {}, limpar = false, previsao = [], estimados = {}, ferramentasFotos = [] } = {}) {
  const a = JSON.parse(JSON.stringify(a0)), plano = {}, fora = new Set(), novas = new Set();
  a.analise = (a.analise || []).map((x, i) => ({ ...x, id: a.analise.length === ids.length ? ids[i] : 'n' + (i + 1), n0: i + 1 }));
  // Exposição prevista, uma por linha: entra como sugestão onde ninguém informou.
  if (previsao.length === a.analise.length) a.analise.forEach((x, i) => { const p = previsao[i]; if (!p) return; x.previsao = p; if (p.cat && x.exposicao?.sugerido && txt(x.exposicao) === 'A confirmar') x.exposicao = sug(textoPrevisto(p)); else if (p.cat) x.previsao = { ...p, cat: '' }; });
  // Pré-análise da tela: só preenche o que está em branco, sempre em amarelo. Chave: 'fisicos|11.1': [nível, motivo]; nível 0 é não se aplica.
  for (const [k, [n, obs]] of Object.entries(estimados)) {
    const [g, item] = k.split('|'); if (g === 'ambiente') { const l = (a.ambiente || []).find(x => x[0] === item); if (l && !txt(l[1])) l[1] = sug(semPonto(n) + '.'); continue; }
    if (g === 'mobiliario') {
      for (const r of [...MESA, ...CADEIRA]) { const m = a.mobiliario?.[r] || {}; if (!['texto', 'atende', 'obs'].some(q => txt(m[q]))) (a.mobiliario ||= {})[r] = { texto: sug('Não aplicável – sem posto administrativo de trabalho'), atende: sug('Não se Aplica (N/A)'), obs: sug(obs) }; }
      continue;
    }
    const [r, lista] = ({ fisicos: FISICOS, cognitivos: COGNITIVOS, organizacionais: ORGANIZACIONAIS, psicossociais: PSICOSSOCIAIS })[g]?.find(([x]) => x.split(' ')[0] === item) || []; if (!r || txt(a[g]?.[r]) || a[g]?.[r]?.obs) continue;
    (a[g] ||= {})[r] = { ...sug(n ? LISTAS[lista][n - 1] : 'Não se Aplica (N/A)', obs), previsto: true };
  }
  // Linha em branco não existe no documento dela: o que nenhuma foto mostrou sai como não observado.
  if (Object.keys(estimados).length && a.analise.some(x => x.avaliada)) for (const [r, lista] of AMPLITUDES) if (!txt(a.amplitudes?.[r]) && !a.amplitudes?.[r]?.obs && LISTAS[lista].includes('Não Observado')) (a.amplitudes ||= {})[r] = sug('Não Observado', 'As fotos não mostram este movimento.');
  // Ferramentas preenchidas nas outras fotos: uma linha cada, com a referência da foto. A mesma ferramenta em duas fotos vira duas linhas.
  for (const x of ferramentasFotos) {
    const dup = (a.ferramentas || []).some(y => (y.id ?? y.texto) === x.nome);
    (a.ferramentas ||= []).push({ ...sug(String(x.nome || ''), ''), ref: String(x.ref ?? ''), ...Object.fromEntries(['resultado', 'risco', 'estruturas'].map(k => [k, String(x[k] || '')])), ...(dup ? { id: x.nome + ' · Ref. ' + x.ref } : {}) });
  }
  a.ferramentas = (a.ferramentas || []).map(x => ({ ...x, id: x.id ?? x.texto }));
  a.recomendacoes = (a.recomendacoes || []).map((x, i) => ({ ...x, id: 'i' + i }));
  const daIA = a.recomendacoes.length > 0;
  // Primeiro o que ela corrigiu nas operações, amplitudes e ferramentas; depois o racional sobre isso; por fim as outras correções, que vencem.
  const vazia = x => ['texto', 'estruturas', 'resultado', 'recomendacao', 'justificativa', 'descricao', 'exigencias'].every(q => !c(typeof x[q] === 'object' ? x[q] : String(x[q] || '')).texto.trim());
  const antes = new Set(['analise', 'amplitudes', 'ferramentas']), entradas = Object.entries(ed), aplicar = l => {
  for (const [k, v0] of l) {
    const [g, resto, nome, campo] = partir(k), v = String(v0 ?? '');
    if (resto === undefined) { a[g] = { texto: v, obs: '', sugerido: false }; continue; }
    if (g === 'notas_ia') { delete a.notas_ia; continue; }
    if (g === 'plano') { (plano[nome] ||= {})[campo] = v; continue; }
    if (PARES.includes(g)) { const l = (a[g] || []).find(x => x[0] === resto); if (l) l[1] = v; continue; }
    if (TRIOS.includes(g)) { const l = (a[g] || []).find(x => x[0] === nome); if (l) l[+campo] = v; continue; }
    if (g === 'posturas') { (a.posturas ||= {})[resto] = v; continue; }
    if (g === 'mobiliario') { ((a.mobiliario ||= {})[nome] ||= {})[campo] = v; continue; }
    if (ITENS_LISTA.includes(g)) { const x = (a[g] ||= {})[nome] ||= { texto: '', obs: '' }; x[campo] = v; x.sugerido = false; if (campo === 'obs') x.obs_dela = true; continue; }
    if (!COM_LINHA.includes(g)) continue;
    let x = a[g].find(y => y.id === nome);
    if (!x && nome.startsWith('+')) { const n = a.analise.length + 1; x = { id: nome, sugerido: false, ...(g === 'ferramentas' ? { texto: '' } : g === 'analise' ? { descricao: '', exigencias: '', exposicao: '', ref: String(n), foto: null, fatores: [], nova: true, n0: n } : {}) }; a[g].push(x); novas.add(x); }
    if (!x) continue;
    if (campo === 'apagar') fora.add(x);
    else if (campo === 'texto') { x.texto = v; x.texto_ok = true; } else if (campo === 'ref') x.ref = v;
    else if (campo !== 'novo') x[campo] = { texto: v, obs: '', sugerido: false };
  }
  };
  const tirar = () => { for (const g of COM_LINHA) a[g] = a[g].filter(x => !fora.has(x) && !(limpar && novas.has(x) && vazia(x))); };
  aplicar(entradas.filter(([k]) => antes.has(partir(k)[0]))); tirar();
  const porN = new Map(a.analise.map(x => [x.n0, txt(x.ref).trim() || String(x.n0)]));
  racional(a, { refDe: n => porN.get(n) ?? n, temRec: daIA });
  const temRegra = a.recomendacoes.some(x => x.id.startsWith('n:'));
  // Com os textos da IA, o risco em que ninguém mexeu não entra: a IA já recomendou sobre ele.
  for (const r of riscos) if (String(r.acao || '').trim() && (!daIA || r.mexido) && (r.id !== 'postura' || r.mexido || !temRegra)) a.recomendacoes.push({ id: 'r:' + r.id, recomendacao: { texto: r.acao, sugerido: !r.acao_dela }, justificativa: { texto: [r.fator, r.origem && '(' + r.origem + ')'].filter(Boolean).join(' '), sugerido: !r.extra }, ref: '', tipo: '', risco: r.nivel || '', responsavel: r.responsavel || '', prazo: r.prazo || '', sugerido: true });
  aplicar(entradas.filter(([k]) => !antes.has(partir(k)[0]))); tirar();
  if (!('conclusao' in ed)) a.concluir(); // apagada de propósito, fica em branco
  delete a.concluir; for (const x of a.analise) delete x.previsao; for (const g of ['fisicos', 'cognitivos', 'organizacionais', 'psicossociais']) for (const v of Object.values(a[g] || {})) delete v.previsto;
  for (const [k, x] of Object.entries(a.mobiliario || {})) if (!Object.values(x).some(Boolean)) delete a.mobiliario[k];
  a.plano = planoDeAcao({ ...a, plano: null }).map((ln, i) => { const id = a.recomendacoes[i].id; return { ...ln, ...(plano[id] || {}), id }; });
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
      if (/^Descrição da (Atividade|Operação)$/.test(nomes[1])) s.nova = 'analise'; if (nomes[0] === 'Ferramenta') s.nova = 'ferramentas'; if (nomes[0] === 'Recomendação') s.nova = 'recomendacoes';
      for (const ln of linhas) {
        const [g, , id] = partir(ln.find(x => x.k).k);
        s.itens.push({ titulo: ln[0].k ? '' : ln[0].texto, ...(COM_LINHA.includes(g) ? { grupo: g, id } : {}), campos: ln.map((x, i) => x.k && campo(nomes[i], x, cols?.[i])).filter(Boolean) });
      }
    }
  }
  l.push({ titulo: 'Plano de Ação', notas: [a.doc === 'AET' ? 'Uma linha por recomendação da Conclusão.' : 'Uma linha por recomendação. Descrição e exigências vêm iguais às da Análise da Atividade.'], itens: planoDeAcao(a).map((ln, i) => ({ titulo: 'Linha ' + (i + 1), campos: PLANO.map(n => campo(n, c(ln[n]), null, `plano|${ln.id ?? 'i' + i}|${n}`)) })) });
  return l;
}
