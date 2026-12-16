// Exposição prevista pela função, para a jornada brasileira comum (8 h por dia, 44 h por semana). TESTE, sem validade.
// Não há estatística brasileira publicada com a frequência de cada postura por função: os níveis abaixo são julgamento [a confirmar]
// pela ergonomista, saem sempre como estimativa e o que ela informar vence.
export const EXPOSICOES = ['Ocasional', 'Pontual', 'Intermitente', 'Frequente'];
// Limites provisórios [a confirmar].
export const SIGNIFICA = { Ocasional: 'até cerca de 1 vez por hora', Pontual: 'concentrada em um momento do turno', Intermitente: 'várias vezes por hora', Frequente: '2 ou mais vezes por minuto, ou a maior parte do turno' };
export const nivelExpo = t => (/frequent|cont[ií]nu|constante|habitual|permanente|predominante/i.test(t) ? 3 : /intermitent/i.test(t) ? 2 : /ocasional|pontual|eventual|espor[aá]dic/i.test(t) ? 1 : 0);
export const CARGA_TRAVA = 10; // kg: acima disso (a maior faixa do REBA e do RULA), a frequência baixa não alivia [a confirmar]

// Níveis: 1 ocasional, 2 intermitente, 3 frequente. [geral, carga, alto (acima do ombro), ombro (45° a 90°), baixo, mãos]
const D = ['geral', 'carga', 'alto', 'ombro', 'baixo', 'maos'];
const FUNCOES = [ // a primeira que casar vale: a mais específica antes
  [/operador(a|es)? de caixa|checkout|frente de caixa/, 'Operador de caixa', [3, 2, 1, 2, 1, 3]],
  [/teleatend|telemarketing|call ?center/, 'Operador de teleatendimento', [3, 1, 1, 1, 1, 3]],
  [/repositor|rep[oõ]e|reposi[çc][ãa]o|g[ôo]ndola|promotor/, 'Repositor de mercadorias', [2, 3, 2, 3, 2, 2]],
  [/empilhadeira|tratorista|operador(a)? de m[áa]quinas? (pesad|agr)/, 'Operador de empilhadeira ou máquina móvel', [3, 1, 1, 2, 1, 2]],
  [/carga e descarga|(ajudante|auxiliar) de (carga|entrega|motorista|carregamento)|carregador|movimentador|chapa\b|estivador/, 'Ajudante de carga e descarga', [3, 3, 2, 3, 3, 2]],
  [/almoxarif|estoquista|conferente|separador|separa[çc][ãa]o de (pedido|mercadoria)|expedi[çc][ãa]o/, 'Almoxarife ou separador', [2, 2, 2, 2, 2, 2]],
  [/motorista|entregador|motoboy|taxista/, 'Motorista', [3, 1, 1, 2, 1, 2]],
  [/pedreiro|servente|arm?ador|carpinteir|constru[çc][ãa]o civil/, 'Trabalhador da construção civil', [3, 3, 2, 3, 3, 3]],
  [/pintor|gesseir/, 'Pintor ou gesseiro', [3, 1, 3, 3, 2, 3]],
  [/eletricista/, 'Eletricista', [2, 1, 2, 3, 2, 2]],
  [/soldador|solda\b|serralheir/, 'Soldador ou serralheiro', [3, 2, 1, 2, 2, 3]],
  [/mec[âa]nic[oa]|manuten[çc][ãa]o/, 'Mecânico de manutenção', [2, 2, 2, 2, 2, 2]],
  [/a[çc]ougue|desoss|frigor[íi]fic|abate/, 'Trabalhador de frigorífico ou açougue', [3, 2, 1, 2, 1, 3]],
  [/cozinh|merendeir|copeir|padeir|confeiteir/, 'Cozinheiro ou auxiliar de cozinha', [3, 2, 1, 2, 1, 3]],
  [/costur|confec[çc][ãa]o/, 'Costureiro', [3, 1, 1, 2, 1, 3]],
  [/enferm|cuidador/, 'Técnico de enfermagem ou cuidador', [2, 2, 1, 2, 2, 2]],
  [/\bgari\b|coletor(a)? de (lixo|res[íi]duo)|coleta de (lixo|res[íi]duo)/, 'Coletor de resíduos', [3, 3, 1, 3, 3, 3]],
  [/limpeza|faxin|zelador|camareir|higieniza/, 'Auxiliar de limpeza', [2, 2, 1, 2, 2, 3]],
  [/jardin|rural|colheita|lavoura|agr[íi]cola/, 'Trabalhador rural ou jardineiro', [3, 2, 1, 2, 3, 3]],
  [/montador|montagem|linha de produ[çc][ãa]o|operador(a)? de produ[çc][ãa]o|embala/, 'Montador ou operador de produção', [3, 2, 1, 2, 1, 3]],
  [/recepcion|administrativ|analista|escrit[óo]rio|digitador/, 'Trabalhador administrativo', [3, 1, 1, 1, 1, 3]],
];
const AREA = { escritorio: ['Trabalho de escritório', [3, 1, 1, 1, 1, 3]], tele: ['Operador de teleatendimento', [3, 1, 1, 1, 1, 3]], caixa: ['Operador de caixa', [3, 2, 1, 2, 1, 3]], montagem: ['Montagem e trabalho repetitivo', [3, 2, 1, 2, 1, 3]], cargas: ['Movimentação de cargas', [2, 3, 2, 2, 3, 2]],
  empe: ['Atendimento, cozinha e balcão', [3, 1, 1, 2, 1, 3]], dirigir: ['Condução de veículo ou máquina', [3, 1, 1, 2, 1, 2]], limpeza: ['Limpeza e manutenção', [2, 2, 1, 2, 2, 3]], cuidado: ['Cuidado de pessoas', [2, 2, 1, 2, 2, 2]] };
// textos: posto, atividade e setor, nesta ordem. Sem função reconhecida, vale o tipo de trabalho.
export function funcaoTipica(textos, area = '') {
  for (const t of textos) { const f = String(t || '').trim() && FUNCOES.find(([re]) => re.test(String(t).toLowerCase())); if (f) return { nome: f[1], niveis: f[2] }; }
  return AREA[area] ? { nome: AREA[area][0], niveis: AREA[area][1] } : null;
}
// O que pode lesionar mesmo sendo raro: aí a frequência baixa não reduz a classe.
export function travas(fatos) {
  const f = fatos || {};
  return [typeof f.carga === 'number' && f.carga > CARGA_TRAVA && `carga acima de ${CARGA_TRAVA} kg`, f.choque === 'sim' && 'força brusca', (f.mudanca === 'sim' || f.posicao === 'uma') && 'instabilidade postural', f.estatico === 'sim' && 'postura mantida'].filter(Boolean);
}
// A exigência que define a operação: a mais específica que a postura mostra.
const demanda = c => (c.includes('carga') ? 'carga' : c.includes('alto') ? 'alto' : c.includes('baixo') ? 'baixo' : c.includes('ombro') ? 'ombro' : c.includes('punho') && !c.includes('tronco') ? 'maos' : 'geral');
// { cat, media, base, fonte, travas, semCarga } ou cat '' quando não há base para prever.
export function prever({ fatos, fatores = [], textos = [], area = '', pericia = null }) {
  const f = fatos || {}, fixo = { travas: travas(f), semCarga: typeof f.carga !== 'number' }, fn = funcaoTipica(textos, area);
  if (EXPOSICOES.includes(pericia?.exposicao)) return { cat: pericia.exposicao, media: String(pericia.exposicao_media || '').trim().replace(/\.+$/, '').slice(0, 80), base: String(pericia.exposicao_base || '').trim(), fonte: 'ia', ...fixo };
  if (['repeticao', 'repeticao_curta', 'forca_repetida'].some(k => f[k] === 'sim')) return { cat: 'Frequente', media: '', base: 'Você respondeu que a ação se repete.', fonte: 'ficha', ...fixo };
  if (!fn) return { cat: '', media: '', base: '', fonte: '', ...fixo };
  const d = demanda(fatores); return { cat: EXPOSICOES[[0, 0, 2, 3][fn.niveis[D.indexOf(d)]]], media: '', base: fn.nome, fonte: 'funcao', ...fixo };
}
export const textoPrevisto = p => (p?.cat ? p.cat + (p.media ? ', ' + p.media : '') + (p.fonte === 'ficha' ? ' (conforme a ficha, a confirmar)' : ' (estimativa pela função, a confirmar)') : 'A confirmar');
// REBA, RULA e OWAS pontuam a postura e não descontam o que é raro. n: 1 a 3. Baixa no máximo um nível.
// Estimativa sem a carga informada não reduz: seriam duas incógnitas a favor do risco menor.
export function ajustar(n, { e = 0, estimada = false, travas: t = [], semCarga = false } = {}) {
  if (n < 2 || e !== 1) return { n, motivo: '' };
  if (t.length) return { n, motivo: 'trava' };
  if (estimada && semCarga) return { n, motivo: 'carga' };
  return { n: n - 1, motivo: 'reduz' };
}
