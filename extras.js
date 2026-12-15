// NIOSH, Strain Index e NASA-TLX. TESTE: tabelas NÃO conferidas por ergonomista.
// Fontes lidas em 11/12/2026: ergonautas.upv.es (NIOSH e JSI, secundária) e nasa.gov (TLX). Os originais não abriram.
// A conferir: no Strain Index, esforço em 100% do tempo com EM = 3; no TLX, "desempenho" invertido.
const br = (n, c = 1) => n.toFixed(c).replace('.', ','), op = (...l) => l.map((t, i) => [String(i), t]);
const num = v => { const t = String(v ?? '').trim().replace(',', '.'); return t && isFinite(t) && +t >= 0 ? +t : null; };

const FREQ = [0.2, 0.5, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15];
// por duração (1, 2 e 8 horas) e altura da pega (abaixo de 75 cm; 75 cm ou mais)
const FM = [
  [[1, .97, .94, .91, .88, .84, .8, .75, .7, .6, .52, .45, .41, .37, 0, 0, 0], [1, .97, .94, .91, .88, .84, .8, .75, .7, .6, .52, .45, .41, .37, .34, .31, .28]],
  [[.95, .92, .88, .84, .79, .72, .6, .5, .42, .35, .3, .26, 0, 0, 0, 0, 0], [.95, .92, .88, .84, .79, .72, .6, .5, .42, .35, .3, .26, .23, .21, 0, 0, 0]],
  [[.85, .81, .75, .65, .55, .45, .35, .27, .22, .18, 0, 0, 0, 0, 0, 0, 0], [.85, .81, .75, .65, .55, .45, .35, .27, .22, .18, .15, .13, 0, 0, 0, 0, 0]],
];
const faltando = (campos, v) => campos.filter(c => !c.opcional && (c.opcoes ? (v[c.id] ?? '') === '' : num(v[c.id]) === null)).map(c => c.rotulo.replace(/ \(.*|\?$/g, ''));

const NIOSH_CAMPOS = [
  { id: 'cond', rotulo: 'Levanta em pé e parada, sem andar e sem carrinho?', opcoes: [['', 'Não informado'], ['sim', 'Sim'], ['nao', 'Não']] },
  { id: 'h', rotulo: 'Distância da carga até os tornozelos (cm)', ajuda: 'Na horizontal, do meio dos tornozelos até o meio das mãos' },
  { id: 'v', rotulo: 'Altura das mãos ao pegar (cm)', ajuda: 'Do chão até as mãos. Chão é 0, cintura é cerca de 100' },
  { id: 'vd', rotulo: 'Altura das mãos ao soltar (cm)' },
  { id: 'a', rotulo: 'Giro do corpo', opcoes: [['', 'Não informado'], ['0', 'Não gira'], ['30', 'Um pouco, 30 graus'], ['45', 'Na diagonal, 45 graus'], ['90', 'Para o lado, 90 graus'], ['135', 'Quase para trás, 135 graus']] },
  { id: 'f', rotulo: 'Levantamentos por minuto', ajuda: 'Um a cada 5 minutos ou menos: use 0,2' },
  { id: 'dur', rotulo: 'Por quanto tempo seguido', opcoes: [['', 'Não informado'], ...op('Até 1 hora, e depois um descanso maior que isso', 'Até 2 horas, e depois descanso de pelo menos um terço', 'Mais tempo, ou com pouco descanso')] },
  // Da planilha da ergonomista (ISO 11228-1 e ISO/TR 12295): constante por sexo e idade, uma mão e levantamento em equipe.
  { id: 'lc', rotulo: 'Quem levanta', opcional: true, ajuda: 'Em branco, usa 23 kg, a constante da equação original do NIOSH.', opcoes: [['', 'Não informado (23 kg)'], ...op('Homens de 18 a 45 anos (25 kg)', 'Mulheres de 18 a 45 anos (20 kg)', 'Homens com menos de 18 ou mais de 45 anos (20 kg)', 'Mulheres com menos de 18 ou mais de 45 anos (15 kg)')] },
  { id: 'om', rotulo: 'Levanta com uma mão só?', opcional: true, opcoes: [['', 'Não informado (duas mãos)'], ['0', 'Não, com as duas mãos'], ['1', 'Sim, uma mão (× 0,6)']] },
  { id: 'pm', rotulo: 'Quantas pessoas levantam juntas', opcional: true, opcoes: [['', 'Não informado (uma)'], ['0', 'Uma'], ['1', 'Duas (× 0,85)'], ['2', 'Três (× 0,5)']] },
];
const LC = [25, 20, 20, 15];
function niosh(v, fatos) {
  if (v.cond === 'nao' || ['sentado', 'ajoelhado', 'andando'].includes(fatos.posicao)) return { fora: 'O NIOSH só vale para levantar em pé e sem andar. Nesta tarefa ele não se aplica.' };
  const faltam = faltando(NIOSH_CAMPOS, v); if (fatos.carga == null) faltam.unshift('Peso (em Perguntas)'); if (!fatos.pega) faltam.push('Pega da carga (em Perguntas)');
  if (faltam.length) return { faltam };
  const L = fatos.carga, H = num(v.h), V = num(v.v), VD = num(v.vd), A = +v.a, F = num(v.f), d = +v.dur, D = Math.abs(V - VD), i = FREQ.findIndex(x => F <= x);
  const alto = +(V >= 75), q = { boa: 1, razoavel: alto ? 1 : .95, ruim: .9, inaceitavel: .9 }[fatos.pega];
  const m = [
    ['Distância da carga', H > 63 ? 0 : Math.min(1, 25 / H), `${br(H, 0)} cm do corpo`, 'Aproximar a carga do corpo.'],
    ['Altura da pega', V > 175 || VD > 175 ? 0 : 1 - .003 * Math.abs(V - 75), `pega a ${br(V, 0)} cm do chão`, 'Colocar a carga na altura da cintura.'],
    ['Percurso na vertical', D > 175 ? 0 : D <= 25 ? 1 : .82 + 4.5 / D, `${br(D, 0)} cm entre pegar e soltar`, 'Aproximar as alturas de pegar e de soltar.'],
    ['Giro do corpo', 1 - .0032 * A, A ? `gira ${A} graus` : 'não gira', 'Mudar a posição da carga para não girar.'],
    ['Ritmo e duração', i < 0 ? 0 : FM[d][alto][i], `${br(F)} por minuto`, 'Reduzir o ritmo, fazer rodízio ou prever pausas.'],
    ['Pega', q, { boa: 'boa', razoavel: 'razoável', ruim: 'ruim', inaceitavel: 'inaceitável' }[fatos.pega], 'Usar caixa com alça ou pega melhor.'],
    ...(v.om === '1' ? [['Uma mão só', .6, 'levanta com uma mão', 'Levantar com as duas mãos.']] : []),
    ...(v.pm === '1' || v.pm === '2' ? [['Levantamento em equipe', [1, .85, .5][+v.pm], (+v.pm + 1) + ' pessoas juntas', 'Usar auxílio mecânico em vez de levantar em equipe.']] : []),
  ];
  const lc = (v.lc ?? '') === '' ? 23 : LC[+v.lc], limite = m.reduce((t, x) => t * x[1], lc), li = limite > 0 ? L / limite : Infinity, g = li <= 1 ? 1 : li < 3 ? 2 : 3;
  const ordem = m.filter(x => x[1] < .995).sort((a, b) => a[1] - b[1]);
  return {
    valor: li, escore: isFinite(li) ? br(li, 2) : 'acima do limite', prob: g, acao: g === 1 ? '' : ordem.slice(0, 2).map(x => x[3]).join(' ') || 'Reduzir o peso da carga.',
    leitura: !isFinite(li) ? 'muito acima do recomendado; é preciso mudar' : li <= .85 ? 'nenhum risco; dentro do limite recomendado' : li <= 1 ? 'risco muito baixo; dentro do limite recomendado' : li <= 2 ? 'risco baixo; acima do recomendado, estudar e melhorar' : li < 3 ? 'risco significativo; acima do recomendado, é preciso melhorar' : 'risco elevado; muito acima do recomendado, é preciso mudar',
    porque: limite > 0 ? `A carga pesa ${br(L)} kg. Nestas condições, o recomendado é até ${br(limite)} kg (partindo de ${lc} kg). O índice é um dividido pelo outro.` : 'Uma das condições passa do limite do método, então nenhum peso é recomendado.',
    passos: ordem.map(x => ({ nome: x[0], visto: x[2], efeito: x[1] === 0 ? 'fora do limite' : `tira ${Math.round((1 - x[1]) * 100)}% do limite` })),
    seMudar: isFinite(li) ? ordem.slice(0, 3).map(x => ({ acao: x[3], de: br(li, 2), para: br(li * x[1], 2) })) : [],
    avisos: [...(H > 60 ? ['A carga é pega a mais de 60 cm do corpo. Se não for eventual, a NR-17 (17.5.2.1) proíbe.'] : []), 'O cálculo usa o momento de pegar. Se soltar a carga for mais difícil, o risco pode ser maior.', ...((v.lc ?? '') === '' ? ['Sem dizer quem levanta, o cálculo parte de 23 kg (NIOSH original). A planilha usa 25 ou 20 kg conforme sexo e idade.'] : [])],
  };
}

const VAZIO = [['', 'Não informado']];
const JSI = [
  { id: 'ie', rotulo: 'Força das mãos', opcoes: op('Leve, quase não se percebe', 'Dá para perceber', 'Claramente forte', 'Muito forte, muda a expressão do rosto', 'Quase o máximo, usa o ombro ou o tronco'), m: [1, 3, 6, 9, 13], acao: 'Reduzir a força das mãos com outra ferramenta ou apoio.' },
  { id: 'de', rotulo: 'Parte do tempo fazendo força', opcoes: op('Menos de 10%', 'De 10 a 29%', 'De 30 a 49%', 'De 50 a 79%', '80% ou mais', 'O tempo todo, sem soltar'), m: [.5, 1, 1.5, 2, 3, 3], acao: 'Prever descanso para as mãos dentro da tarefa.' },
  { id: 'em', rotulo: 'Esforços das mãos por minuto', acao: 'Reduzir o ritmo ou fazer rodízio.' },
  { id: 'hwp', rotulo: 'Posição do punho', opcoes: op('Reta', 'Quase reta', 'Um pouco dobrada', 'Bem dobrada', 'Dobrada ao máximo'), m: [1, 1, 1.5, 2, 3], acao: 'Mudar a ferramenta ou a peça para manter o punho reto.' },
  { id: 'sw', rotulo: 'Velocidade das mãos', opcoes: op('Muito devagar', 'Devagar', 'Normal', 'Rápida, mas dá para manter', 'Tão rápida que não dá para manter'), m: [1, 1, 1, 1.5, 2], acao: 'Reduzir a velocidade exigida.' },
  { id: 'dd', rotulo: 'Horas por dia nessa tarefa', opcoes: op('Menos de 1', 'De 1 a 2', 'De 2 a 4', 'De 4 a 8', '8 ou mais'), m: [.25, .5, .75, 1, 1.5], acao: 'Dividir a tarefa entre mais pessoas.' },
].map(c => (c.opcoes ? { ...c, opcoes: [...VAZIO, ...c.opcoes] } : c));
function strain(v) {
  const faltam = faltando(JSI, v); if (faltam.length) return { faltam };
  const n = num(v.em);
  const m = JSI.map(c => ({ c, x: c.m ? c.m[+v[c.id]] : v.de === '5' ? 3 : n < 4 ? .5 : n <= 8 ? 1 : n <= 14 ? 1.5 : n < 20 ? 2 : 3 }));
  const si = m.reduce((t, k) => t * k.x, 1), g = si <= 3 ? 1 : si < 7 ? 2 : 3, pior = m.filter(k => k.x > 1).sort((a, b) => b.x - a.x);
  return {
    valor: si, escore: br(si), prob: g, acao: g === 1 ? '' : pior.slice(0, 2).map(k => k.c.acao).join(' '),
    leitura: ['provavelmente seguro para mãos e punhos', 'risco aumentado para mãos e punhos', 'provavelmente perigoso para mãos e punhos'][g - 1],
    porque: 'O índice multiplica seis fatores. Acima de 1, o fator aumenta o risco; abaixo de 1, diminui. Até 3 é provavelmente seguro; 7 ou mais, provavelmente perigoso.',
    passos: [...m].sort((a, b) => b.x - a.x).map(k => ({ nome: k.c.rotulo, visto: k.c.opcoes ? k.c.opcoes.find(o => o[0] === v[k.c.id])[1] : br(n, 0) + ' por minuto', efeito: 'multiplica por ' + String(k.x).replace('.', ',') })),
    seMudar: pior.slice(0, 3).map(k => ({ acao: k.c.acao, de: br(si), para: br(si / k.x) })),
    avisos: ['As respostas de força, punho e velocidade são opinião de quem avalia.'],
  };
}

const ESC = [['', 'Não respondido'], ...Array.from({ length: 11 }, (_, i) => [String(i), String(i)])];
const TLX = [
  { id: 'm', rotulo: 'Exigência mental', ajuda: 'Pensar, decidir, lembrar, prestar atenção. 0 é muito baixa, 10 é muito alta' },
  { id: 'f', rotulo: 'Exigência física', ajuda: '0 é muito baixa, 10 é muito alta' },
  { id: 't', rotulo: 'Pressa', ajuda: 'O quanto o ritmo é corrido. 0 é calmo, 10 é muito corrido' },
  { id: 'd', rotulo: 'Dificuldade de fazer bem o trabalho', ajuda: '0 é "consigo fazer muito bem", 10 é "não consigo"' },
  { id: 'e', rotulo: 'Esforço para dar conta', ajuda: '0 é muito baixo, 10 é muito alto' },
  { id: 'r', rotulo: 'Irritação e estresse', ajuda: '0 é tranquilo, 10 é muito estressado' },
].map(c => ({ ...c, opcoes: ESC }));
function tlx(v) {
  const faltam = faltando(TLX, v); if (faltam.length) return { faltam };
  const n = TLX.map(c => ({ c, x: +v[c.id] * 10 })).sort((a, b) => b.x - a.x), t = n.reduce((s, k) => s + k.x, 0) / 6;
  return {
    valor: t, escore: br(t, 0) + ' de 100', prob: null, acao: '', leitura: 'maior carga em: ' + n.slice(0, 2).map(k => k.c.rotulo.toLowerCase()).join(' e '),
    porque: 'É a média das seis respostas, de 0 a 100. O método não tem um corte oficial entre baixo e alto, então o app não dá um nível de risco. Use para comparar tarefas e conversar com a equipe.',
    passos: n.map(k => ({ nome: k.c.rotulo, visto: k.x + ' de 100', efeito: '' })), seMudar: [], avisos: ['A resposta de uma pessoa não representa o grupo.'],
  };
}

// ---------- ROSA (Sonne, Villalta e Andrews, 2012). Fonte lida: ergonautas.upv.es, secundária ----------
const grade = t => t.trim().split('\n').map(l => [...l].map(Number));
const R_A = grade('22345678\n22345678\n33345678\n44445678\n55556789\n66677889\n77788999'); // altura + profundidade (2 a 8) x braços + encosto (2 a 9)
const R_B = grade('11123456\n11223456\n12233467\n22334568\n33445678\n44556789\n55678899'); // telefone (0 a 6) x tela (0 a 7)
const R_C = grade('11123456\n11234567\n12234567\n23335678\n34455678\n45566789\n56677889\n67788999'); // mouse (0 a 7) x teclado (0 a 7)
const pont = (id, rotulo, l) => ({ id, rotulo, pontos: Object.fromEntries(l.map(([, p], i) => [String(i), p])), opcoes: [...VAZIO, ...l.map(([t], i) => [String(i), t])] });
const marca = (id, rotulo, p = 1) => ({ id, rotulo, marca: true, p });
const tempo = (id, oque) => ({ ...pont(id, 'Tempo de uso ' + oque + ' por dia', [['Menos de 1 hora', -1], ['De 1 a 4 horas, ou até 1 hora sem parar', 0], ['Mais de 4 horas, ou mais de 1 hora sem parar', 1]]) });
const ROSA = [
  { secao: 'Cadeira', ...pont('alt', 'Altura do assento', [['Joelho dobrado perto de 90 graus', 1], ['Baixa demais', 2], ['Alta demais', 2], ['Os pés não alcançam o chão', 3]]) },
  marca('alt_esp', 'Falta espaço para as pernas'), marca('alt_reg', 'A altura não tem regulagem'),
  pont('prof', 'Fundo do assento', [['Sobram uns 8 cm atrás do joelho', 1], ['Comprido demais', 2], ['Curto demais', 2]]), marca('prof_reg', 'O fundo não tem regulagem'),
  pont('bra', 'Apoio dos braços', [['Cotovelo apoiado e ombro relaxado', 1], ['Alto demais', 2], ['Baixo demais, ou sem apoio', 2]]),
  marca('bra_sep', 'Apoios muito separados'), marca('bra_dur', 'Apoio duro ou estragado'), marca('bra_reg', 'Apoio sem regulagem'),
  pont('enc', 'Encosto', [['Apoia a lombar, um pouco reclinado', 1], ['Não apoia a lombar', 2], ['Muito reto ou muito reclinado', 2], ['Sem encosto, ou não usa', 2]]),
  marca('enc_mesa', 'Mesa alta, levanta os ombros'), marca('enc_reg', 'Encosto sem regulagem'), tempo('cad_t', 'da cadeira'),
  { secao: 'Tela', ...pont('tela', 'Posição da tela', [['De 45 a 75 cm dos olhos, com o alto na altura dos olhos', 1], ['Baixa demais', 2], ['Baixa demais e também longe, a mais de 75 cm', 3], ['Alta demais', 3]]) },
  marca('tela_lado', 'A tela fica para o lado'), marca('tela_doc', 'Usa papéis sem suporte'), marca('tela_ref', 'Tem reflexo na tela'), tempo('tela_t', 'da tela'),
  { secao: 'Telefone', ...pont('fone', 'Como usa o telefone', [['Não usa telefone', 0], ['Com fone de ouvido, ou na mão e perto', 1], ['Longe, a mais de 30 cm', 2]]) },
  marca('fone_omb', 'Segura entre o ombro e o pescoço', 2), marca('fone_viva', 'Não tem viva-voz nem fone'), { ...tempo('fone_t', 'do telefone'), se: v => v.fone !== '0' },
  { secao: 'Mouse', ...pont('mou', 'Posição do mouse', [['Na linha do ombro', 1], ['Longe, ou fora da linha do ombro', 2]]) },
  marca('mou_peq', 'Mouse muito pequeno'), marca('mou_alt', 'Mouse e teclado em alturas diferentes', 2), marca('mou_dur', 'Apoio duro no punho ou na mão'), tempo('mou_t', 'do mouse'),
  { secao: 'Teclado', ...pont('tec', 'Posição no teclado', [['Punho reto e ombro relaxado', 1], ['Punho dobrado para cima, mais de 15 graus', 2]]) },
  marca('tec_lado', 'Punho virado para o lado'), marca('tec_alto', 'Teclado alto, levanta os ombros'), marca('tec_obj', 'Alcança objetos longe ou acima da cabeça'), marca('tec_reg', 'Teclado ou apoio sem regulagem'), tempo('tec_t', 'do teclado'),
];
const R_PARTES = [
  ['cadeira', 'Cadeira', ['alt', 'prof', 'bra', 'enc'], 'Ajustar ou trocar a cadeira e o apoio dos pés e dos braços.'],
  ['tela', 'Tela', ['tela'], 'Ajustar a altura, a distância e a posição da tela.'], ['fone', 'Telefone', ['fone'], 'Usar fone de ouvido e deixar o telefone perto.'],
  ['mou', 'Mouse', ['mou'], 'Deixar o mouse na linha do ombro e na altura do teclado.'], ['tec', 'Teclado', ['tec'], 'Ajustar o teclado para manter o punho reto e o ombro relaxado.'],
];
function rosa(v) {
  const faltam = faltando(ROSA.filter(c => !c.marca && (!c.se || c.se(v))), v); if (faltam.length) return { faltam };
  const semFone = v.fone === '0', item = id => ROSA.find(c => c.id === id).pontos[v[id]] + ROSA.filter(c => c.marca && c.id.startsWith(id + '_') && v[c.id] === 'sim').reduce((t, c) => t + c.p, 0);
  const t = id => ROSA.find(c => c.id === id).pontos[v[id]];
  const conta = ideal => {
    const i = id => (ideal && R_PARTES.find(p => p[0] === ideal)[2].includes(id) ? 1 : item(id));
    const p = { cadeira: R_A[i('alt') + i('prof') - 2][i('bra') + i('enc') - 2] + t('cad_t'), tela: i('tela') + t('tela_t'), fone: semFone ? 0 : i('fone') + t('fone_t'), mou: i('mou') + t('mou_t'), tec: i('tec') + t('tec_t') };
    const b = R_B[p.fone][p.tela], c = R_C[p.mou][p.tec]; return { p, b, c, total: Math.max(p.cadeira, b, c) };
  };
  const r = conta(), n = r.total, g = n <= 4 ? 1 : n === 5 ? 2 : 3;
  const l = R_PARTES.filter(([id]) => id !== 'fone' || !semFone), muda = l.map(([id, , , acao]) => ({ id, acao, para: conta(id).total })).filter(x => x.para < n).sort((a, b) => a.para - b.para);
  // O resultado é o maior entre cadeira, tela com telefone, e mouse com teclado: quem está no topo é o que precisa mudar.
  const topo = [...(r.p.cadeira === n ? ['cadeira'] : []), ...(r.b === n ? ['tela', ...(semFone ? [] : ['fone'])] : []), ...(r.c === n ? ['mou', 'tec'] : [])];
  const visto = ids => ids.flatMap(id => [ROSA.find(c => c.id === id).rotulo + ': ' + ROSA.find(c => c.id === id).opcoes.find(o => o[0] === v[id])[1], ...ROSA.filter(c => c.marca && c.id.startsWith(id + '_') && v[c.id] === 'sim').map(c => c.rotulo)]).join('; ').toLowerCase();
  return {
    valor: n, escore: n + ' de 10', prob: g, acao: n === 1 ? '' : l.filter(([id]) => topo.includes(id)).slice(0, 3).map(x => x[3]).join(' '),
    leitura: n === 1 ? 'risco muito pequeno' : n <= 4 ? 'risco baixo; dá para melhorar' : n === 5 ? 'risco alto; é preciso agir' : n <= 8 ? 'risco muito alto; agir o quanto antes' : 'risco extremo; agir já',
    porque: `Vale o maior entre três notas: cadeira (${r.p.cadeira}), tela e telefone (${r.b}) e mouse e teclado (${r.c}).`,
    passos: l.map(([id, nome, ids]) => ({ nome, visto: visto(ids), efeito: r.p[id] + (r.p[id] === 1 ? ' ponto' : ' pontos') })),
    seMudar: muda.slice(0, 3).map(x => ({ acao: x.acao, de: String(n), para: String(x.para) })),
    avisos: ['Item não marcado conta como sem problema.', 'No teleatendimento, o ROSA não substitui as exigências do Anexo II da NR-17.'],
  };
}

import { NOVAS } from './ferramentas.js';

export const EXTRAS = {
  rosa: { nome: 'ROSA', titulo: 'ROSA: posto com computador', serve: 'Avalia a cadeira, a tela, o telefone, o mouse e o teclado.', campos: ROSA, calcular: rosa, estruturas: 'Pescoço, ombros, costas, mãos e punhos', rotuloEscore: 'Pontuação ',
    ref: 'Sonne, M.; Villalta, D. L.; Andrews, D. M. (2012). Development and evaluation of an office ergonomic checklist: ROSA – Rapid Office Strain Assessment. Applied Ergonomics, 43(1):98-108.',
    info: 'Três notas: cadeira; tela e telefone; mouse e teclado. Vale a maior, de 1 a 10. Até 4: risco baixo. 5 ou mais: é preciso agir.' },
  niosh: { nome: 'NIOSH', titulo: 'NIOSH: levantar peso', serve: 'Diz qual peso é recomendado nas condições da tarefa.', campos: NIOSH_CAMPOS, calcular: niosh, estruturas: 'Coluna lombar', rotuloEscore: 'Índice de levantamento ',
    ref: 'Waters, T. R.; Putz-Anderson, V.; Garg, A.; Fine, L. J. (1993). Revised NIOSH equation for the design and evaluation of manual lifting tasks. Ergonomics, 36(7):749-776. Applications manual for the revised NIOSH lifting equation, 1994. ISO/TR 12295:2014. ISO 11228-1:2003.',
    info: 'Limite de peso recomendado = constante × fatores de distância, altura, percurso, giro, frequência, pega, uma mão (0,6) e equipe (0,85 para duas pessoas; 0,5 para três). Constante: 25 kg homens e 20 kg mulheres de 18 a 45 anos; 20 e 15 kg fora dessa idade; 23 kg se não informado. Índice = peso ÷ limite. Até 0,85: nenhum risco. Até 1: muito baixo. Até 2: baixo. Até 3: significativo. 3 ou mais: elevado.' },
  strain: { nome: 'Moore & Garg (Strain Index)', titulo: 'Moore & Garg (Strain Index): mãos e punhos', serve: 'Mede o risco de lesão por força e repetição das mãos.', campos: JSI, calcular: strain, estruturas: 'Mãos e punhos', rotuloEscore: 'Índice ',
    ref: 'Moore, J. S.; Garg, A. (1995). The Strain Index: a proposed method to analyze jobs for risk of distal upper extremity disorders. American Industrial Hygiene Association Journal, 56(5):443-458.',
    info: 'Multiplica seis fatores: força, tempo de esforço, esforços por minuto, postura do punho, velocidade e horas por dia. Até 3: provavelmente seguro. De 3 a 7: risco aumentado. 7 ou mais: provavelmente perigoso.' },
  tlx: { nome: 'NASA-TLX', titulo: 'NASA-TLX: carga mental', serve: 'Quem responde é a pessoa que faz o trabalho, sem dizer o nome.', campos: TLX, calcular: tlx,
    ref: 'Hart, S. G.; Staveland, L. E. (1988). Development of NASA-TLX (Task Load Index). Advances in Psychology, 52:139-183.',
    info: 'Média de seis notas de 0 a 100. Não tem corte oficial entre baixo e alto: serve para comparar tarefas.' },
  ...NOVAS,
};
// Métodos indicados por tipo de trabalho, do mais para o menos importante. Proposta a conferir pelo ergonomista.
export const INDICADOS = {
  escritorio: { metodos: ['rosa', 'ergos', 'tlx', 'strain'], porque: 'No computador, importam o posto inteiro, a carga mental e o uso das mãos.' },
  tele: { metodos: ['rosa', 'ergos', 'tlx', 'strain'], porque: 'No atendimento, importam o posto, a pressão e a atenção, e o uso das mãos.' },
  caixa: { metodos: ['ocra', 'strain', 'rodgers', 'niosh'], porque: 'No caixa, importam a repetição das mãos, os braços e os produtos pesados.' },
  montagem: { metodos: ['ocra', 'rodgers', 'strain'], porque: 'No trabalho repetitivo, importam as mãos, os braços e o pescoço.' },
  cargas: { metodos: ['niosh', 'kim_lhc', 'REBA', 'kim_pp'], porque: 'Com peso, importam o limite da carga e a postura do corpo inteiro.' },
  empe: { metodos: ['REBA', 'rodgers', 'strain'], porque: 'Em pé, importam o corpo inteiro e o esforço das mãos.' },
  dirigir: { metodos: ['rodgers', 'REBA', 'ergos'], porque: 'Ao dirigir, importam o pescoço e os braços, além da atenção constante.' },
  limpeza: { metodos: ['REBA', 'rodgers', 'kim_pp'], porque: 'A postura muda muito e há força das mãos.' },
  cuidado: { metodos: ['REBA', 'kim_pp', 'ergos'], porque: 'O REBA foi criado pensando em trabalhos como o cuidado de pessoas, e a carga mental é alta.' },
};
