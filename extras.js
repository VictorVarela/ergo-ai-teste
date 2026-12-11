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
const faltando = (campos, v) => campos.filter(c => (c.opcoes ? (v[c.id] ?? '') === '' : num(v[c.id]) === null)).map(c => c.rotulo.replace(/ \(.*|\?$/g, ''));

const NIOSH_CAMPOS = [
  { id: 'cond', rotulo: 'Levanta com as duas mãos, em pé e parada, sem carrinho?', opcoes: [['', 'Não informado'], ['sim', 'Sim'], ['nao', 'Não']] },
  { id: 'h', rotulo: 'Distância da carga até os tornozelos (cm)', ajuda: 'Na horizontal, do meio dos tornozelos até o meio das mãos' },
  { id: 'v', rotulo: 'Altura das mãos ao pegar (cm)', ajuda: 'Do chão até as mãos. Chão é 0, cintura é cerca de 100' },
  { id: 'vd', rotulo: 'Altura das mãos ao soltar (cm)' },
  { id: 'a', rotulo: 'Giro do corpo', opcoes: [['', 'Não informado'], ['0', 'Não gira'], ['30', 'Um pouco, 30 graus'], ['45', 'Na diagonal, 45 graus'], ['90', 'Para o lado, 90 graus'], ['135', 'Quase para trás, 135 graus']] },
  { id: 'f', rotulo: 'Levantamentos por minuto', ajuda: 'Um a cada 5 minutos ou menos: use 0,2' },
  { id: 'dur', rotulo: 'Por quanto tempo seguido', opcoes: [['', 'Não informado'], ...op('Até 1 hora, e depois um descanso maior que isso', 'Até 2 horas, e depois descanso de pelo menos um terço', 'Mais tempo, ou com pouco descanso')] },
];
function niosh(v, fatos) {
  if (v.cond === 'nao' || ['sentado', 'ajoelhado', 'andando'].includes(fatos.posicao)) return { fora: 'O NIOSH só vale para levantar com as duas mãos, em pé e sem andar. Nesta tarefa ele não se aplica.' };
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
  ];
  const limite = m.reduce((t, x) => t * x[1], 23), li = limite > 0 ? L / limite : Infinity, g = li <= 1 ? 1 : li < 3 ? 2 : 3;
  const ordem = m.filter(x => x[1] < .995).sort((a, b) => a[1] - b[1]);
  return {
    valor: li, escore: isFinite(li) ? br(li, 2) : 'acima do limite', prob: g, acao: g === 1 ? '' : ordem.slice(0, 2).map(x => x[3]).join(' ') || 'Reduzir o peso da carga.',
    leitura: ['dentro do limite recomendado', 'acima do recomendado; estudar e melhorar', 'muito acima do recomendado; é preciso mudar'][g - 1],
    porque: limite > 0 ? `A carga pesa ${br(L)} kg. Nestas condições, o recomendado é até ${br(limite)} kg. O índice é um dividido pelo outro.` : 'Uma das condições passa do limite do método, então nenhum peso é recomendado.',
    passos: ordem.map(x => ({ nome: x[0], visto: x[2], efeito: x[1] === 0 ? 'fora do limite' : `tira ${Math.round((1 - x[1]) * 100)}% do limite` })),
    seMudar: isFinite(li) ? ordem.slice(0, 3).map(x => ({ acao: x[3], de: br(li, 2), para: br(li * x[1], 2) })) : [],
    avisos: [...(H > 60 ? ['A carga é pega a mais de 60 cm do corpo. Se não for eventual, a NR-17 (17.5.2.1) proíbe.'] : []), 'O cálculo usa o momento de pegar. Se soltar a carga for mais difícil, o risco pode ser maior.', 'O limite de 23 kg não muda por sexo ou idade neste teste.'],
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
    valor: t, escore: br(t, 0) + ' de 100', prob: null, acao: '', leitura: 'o que mais pesa: ' + n.slice(0, 2).map(k => k.c.rotulo.toLowerCase()).join(' e '),
    porque: 'É a média das seis respostas, de 0 a 100. O método não tem um corte oficial entre baixo e alto, então o app não dá um nível de risco. Use para comparar tarefas e conversar com a equipe.',
    passos: n.map(k => ({ nome: k.c.rotulo, visto: k.x + ' de 100', efeito: '' })), seMudar: [], avisos: ['A resposta de uma pessoa não representa o grupo.'],
  };
}

export const EXTRAS = {
  niosh: { nome: 'NIOSH', titulo: 'NIOSH: levantar peso', serve: 'Diz qual peso é recomendado nas condições da tarefa.', campos: NIOSH_CAMPOS, calcular: niosh },
  strain: { nome: 'Strain Index', titulo: 'Strain Index: mãos e punhos', serve: 'Mede o risco de lesão por força e repetição das mãos.', campos: JSI, calcular: strain },
  tlx: { nome: 'NASA-TLX', titulo: 'NASA-TLX: carga mental', serve: 'Quem responde é a pessoa que faz o trabalho, sem dizer o nome.', campos: TLX, calcular: tlx },
};
// Métodos indicados por tipo de trabalho, do mais para o menos importante. Proposta a conferir pelo ergonomista.
export const INDICADOS = {
  escritorio: { metodos: ['tlx', 'RULA', 'strain'], porque: 'Sentado no computador, pesam a carga mental, o pescoço e os braços, e o uso das mãos.' },
  tele: { metodos: ['tlx', 'RULA', 'strain'], porque: 'No atendimento, pesam a pressão e a atenção, além de pescoço, braços e mãos.' },
  caixa: { metodos: ['strain', 'RULA', 'niosh'], porque: 'No caixa, pesam a repetição das mãos, os braços e os produtos pesados.' },
  montagem: { metodos: ['strain', 'RULA'], porque: 'No trabalho repetitivo, pesam as mãos, os braços e o pescoço.' },
  cargas: { metodos: ['niosh', 'REBA', 'OWAS'], porque: 'Com peso, importam o limite da carga e a postura do corpo inteiro.' },
  empe: { metodos: ['REBA', 'strain'], porque: 'Em pé, importam o corpo inteiro e o esforço das mãos.' },
  dirigir: { metodos: ['RULA', 'tlx'], porque: 'Ao dirigir, pesam pescoço e braços, além da atenção constante.' },
  limpeza: { metodos: ['REBA', 'OWAS', 'strain'], porque: 'A postura muda muito e há força das mãos.' },
  cuidado: { metodos: ['REBA', 'tlx'], porque: 'O REBA foi criado pensando em trabalhos como o cuidado de pessoas, e a carga mental é alta.' },
};
