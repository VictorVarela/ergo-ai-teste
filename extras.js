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
  { id: 'cond', rotulo: 'Levantamento em pé, sem deslocamento?', opcoes: [['', 'Não informado'], ['sim', 'Sim'], ['nao', 'Não']] },
  { id: 'h', rotulo: 'H – Distância horizontal entre o objeto e o corpo (cm)', ajuda: 'Fator HM. Distância máxima entre o objeto e o corpo durante o transporte, do meio dos tornozelos ao meio das mãos. Entre 25 e 63 cm' },
  { id: 'v', rotulo: 'V – Distância das mãos ao chão no início do levantamento (cm)', ajuda: 'Fator VM. Até 175 cm' },
  { id: 'vd', rotulo: 'Distância das mãos ao chão no destino (cm)', ajuda: 'Fator DM. D é a distância vertical do objeto entre origem e destino' },
  { id: 'a', rotulo: 'A – Deslocamento angular em relação ao plano sagital (graus)', ajuda: 'Fator AM. Entre 0 e 135 graus', opcoes: [['', 'Não informado'], ['0', '0⁰'], ['30', '30⁰'], ['45', '45⁰'], ['90', '90⁰'], ['135', '135⁰']] },
  { id: 'f', rotulo: 'F – Frequência de levantamento (ações/min)', ajuda: 'Fator FM. Um a cada 5 minutos ou menos: use 0,2' },
  { id: 'dur', rotulo: 'Duração do trabalho', ajuda: 'Fator FM, Tabela 1', opcoes: [['', 'Não informado'], ...op('≤ 1 hora', '> 1 e ≤ 2 horas', '> 2 e ≤ 8 horas')] },
  // Da planilha da ergonomista (ISO 11228-1 e ISO/TR 12295): constante por sexo e idade, uma mão e levantamento em equipe.
  { id: 'lc', rotulo: 'LC – Carga constante', opcional: true, ajuda: 'Limite de peso recomendado em condições ideais. Em branco, usa 23 kg, a constante da equação original do NIOSH.', opcoes: [['', 'Não informado (23 kg)'], ...op('Homens, 18 - 45 anos (25 kg)', 'Mulheres, 18 - 45 anos (20 kg)', 'Homens, < 18 e > 45 anos (20 kg)', 'Mulheres, < 18 e > 45 anos (15 kg)', 'Homens e mulheres, 18 - 45 anos (20 kg)', 'Homens e mulheres, < 18 e > 45 anos (15 kg)')] },
  { id: 'om', rotulo: 'OM – Levantamento realizado com apenas uma das mãos?', opcional: true, opcoes: [['', 'Não informado (conta como Não)'], ['0', 'Não (1)'], ['1', 'Sim (0,6)']] },
  { id: 'pm', rotulo: 'PM – Levantamento realizado por dois ou três trabalhadores?', opcional: true, opcoes: [['', 'Não informado (conta como Não)'], ['0', 'Não (1)'], ['1', 'Dois trabalhadores (0,85)'], ['2', 'Três trabalhadores (0,5)']] },
];
const LC = [25, 20, 20, 15, 20, 15]; // grupo misto: vale a menor constante da faixa de idade
function niosh(v, fatos) {
  if (v.cond === 'nao' || ['sentado', 'ajoelhado', 'cocoras', 'andando'].includes(fatos.posicao)) return { fora: 'O NIOSH só vale para levantar em pé e sem andar. Nesta tarefa ele não se aplica.' };
  const faltam = faltando(NIOSH_CAMPOS, v); if (fatos.carga == null) faltam.unshift('Peso real da carga (em Perguntas)'); if (!fatos.pega) faltam.push('CM – Qualidade da pega (em Perguntas)');
  if (faltam.length) return { faltam };
  const L = fatos.carga, H = num(v.h), V = num(v.v), VD = num(v.vd), A = +v.a, F = num(v.f), d = +v.dur, D = Math.abs(V - VD), i = FREQ.findIndex(x => F <= x);
  const alto = +(V >= 75), q = { boa: 1, razoavel: alto ? 1 : .95, ruim: .9, inaceitavel: .9 }[fatos.pega];
  const m = [
    ['HM – Distância horizontal', H > 63 ? 0 : Math.min(1, 25 / H), `${br(H, 0)} cm do corpo`, 'Aproximar a carga do corpo.'],
    ['VM – Distância das mãos ao chão', V > 175 || VD > 175 ? 0 : 1 - .003 * Math.abs(V - 75), `pega a ${br(V, 0)} cm do chão`, 'Colocar a carga na altura da cintura.'],
    ['DM – Distância vertical entre origem e destino', D > 175 ? 0 : D <= 25 ? 1 : .82 + 4.5 / D, `${br(D, 0)} cm entre pegar e soltar`, 'Aproximar as alturas de pegar e de soltar.'],
    ['AM – Deslocamento angular', 1 - .0032 * A, `${A}⁰`, 'Mudar a posição da carga para não girar.'],
    ['FM – Frequência de levantamento', i < 0 ? 0 : FM[d][alto][i], `${br(F)} por minuto`, 'Reduzir o ritmo, fazer rodízio ou prever pausas.'],
    ['CM – Qualidade da pega', q, { boa: 'boa', razoavel: 'razoável', ruim: 'ruim', inaceitavel: 'inaceitável' }[fatos.pega], 'Usar caixa com alça ou pega melhor.'],
    ...(v.om === '1' ? [['OM – Levantamento com uma das mãos', .6, 'sim', 'Levantar com as duas mãos.']] : []),
    ...(v.pm === '1' || v.pm === '2' ? [['PM – Levantamento por mais de um trabalhador', [1, .85, .5][+v.pm], (+v.pm + 1) + ' trabalhadores', 'Usar auxílio mecânico em vez de levantar em equipe.']] : []),
  ];
  const lc = (v.lc ?? '') === '' ? 23 : LC[+v.lc], limite = m.reduce((t, x) => t * x[1], lc), li = limite > 0 ? L / limite : Infinity, g = li <= 1 ? 1 : li < 3 ? 2 : 3;
  const ordem = m.filter(x => x[1] < .995).sort((a, b) => a[1] - b[1]);
  return {
    valor: li, escore: isFinite(li) ? br(li, 2) : 'acima do limite', prob: g, acao: g === 1 ? '' : ordem.slice(0, 2).map(x => x[3]).join(' ') || 'Reduzir o peso da carga.',
    leitura: !isFinite(li) ? 'muito acima do recomendado; é preciso mudar' : li <= .85 ? 'nenhum risco; dentro do limite recomendado' : li <= 1 ? 'risco muito baixo; dentro do limite recomendado' : li <= 2 ? 'risco baixo; acima do recomendado, estudar e melhorar' : li < 3 ? 'risco significativo; acima do recomendado, é preciso melhorar' : 'risco elevado; muito acima do recomendado, é preciso mudar',
    porque: limite > 0 ? `LPR = LC × HM × VM × DM × AM × FM × CM × OM × PM = ${br(limite, 2)} kg, com LC de ${lc} kg. IL = peso real da carga (${br(L)} kg) ÷ LPR = ${br(li, 2)}.` : 'Um dos fatores passa do limite do método: o LPR é zero, e nenhum peso é recomendado.',
    passos: ordem.map(x => ({ nome: x[0], visto: x[2], efeito: x[1] === 0 ? 'fora do limite' : `tira ${Math.round((1 - x[1]) * 100)}% do limite` })),
    seMudar: isFinite(li) ? ordem.slice(0, 3).map(x => ({ acao: x[3], de: br(li, 2), para: br(li * x[1], 2) })) : [],
    avisos: [...(H > 60 ? ['A carga é pega a mais de 60 cm do corpo. Se não for eventual, a NR-17 (17.5.2.1) proíbe.'] : []), 'O cálculo usa o momento de pegar. Se soltar a carga for mais difícil, o risco pode ser maior.', ...((v.lc ?? '') === '' ? ['Sem a carga constante (LC), o cálculo parte de 23 kg (NIOSH original). A planilha usa 25 ou 20 kg conforme sexo e idade.'] : [])],
  };
}

const VAZIO = [['', 'Não informado']];
const JSI = [
  { id: 'ie', rotulo: 'Intensidade do Esforço', ajuda: 'EB: Escala de Borg', opcoes: op('Leve: tranquilo ou relaxado (EB: 0-2)', 'Médio: percebe-se algum esforço (EB: 3)', 'Pesado: esforço nítido, sem expressão facial (EB: 4-5)', 'Muito pesado: esforço nítido, muda expressão facial (EB: 6-7)', 'Próximo ao máximo: usa tronco e membros (EB: 8-10)'), m: [1, 3, 6, 9, 13], acao: 'Reduzir a força das mãos com outra ferramenta ou apoio.' },
  { id: 'de', rotulo: 'Duração do Esforço (% do ciclo)', opcoes: op('< 10%', '10 - 29%', '30 - 49%', '50 - 79%', '≥ 80%', '100%: esforço contínuo'), m: [.5, 1, 1.5, 2, 3, 3], acao: 'Prever descanso para as mãos dentro da tarefa.' },
  { id: 'em', rotulo: 'Frequência do Esforço (por minuto)', acao: 'Reduzir o ritmo ou fazer rodízio.' },
  { id: 'hwp', rotulo: 'Postura Mão e Punho', opcoes: op('Muito boa: neutro', 'Boa: próximo ao neutro', 'Razoável: não neutro', 'Ruim: desvio nítido', 'Muito ruim: desvio próximo do máximo'), m: [1, 1, 1.5, 2, 3], acao: 'Mudar a ferramenta ou a peça para manter o punho reto.' },
  { id: 'sw', rotulo: 'Ritmo de Trabalho', opcoes: op('Muito lento: ≤ 80%', 'Lento: 81 - 90%', 'Razoável: 91 - 100%', 'Rápido: 101 - 115%', 'Muito rápido: > 115%'), m: [1, 1, 1, 1.5, 2], acao: 'Reduzir a velocidade exigida.' },
  { id: 'dd', rotulo: 'Duração da tarefa por dia (em horas)', opcoes: op('< 1', '1 - 2', '2 - 4', '4 - 8', '≥ 8'), m: [.25, .5, .75, 1, 1.5], acao: 'Dividir a tarefa entre mais pessoas.' },
];
// Como na planilha: cada fator é respondido para o lado esquerdo e para o direito, e cada lado tem seu índice.
const LADOS = [['e', 'esquerdo'], ['d', 'direito']];
const JSI_CAMPOS = JSI.flatMap(c => LADOS.map(([s, lado], i) => ({ id: c.id + '_' + s, rotulo: c.rotulo + ' – ' + lado, ...(i ? {} : { secao: c.rotulo }), ...(c.ajuda ? { ajuda: c.ajuda } : {}), ...(c.opcoes ? { opcoes: [...VAZIO, ...c.opcoes] } : {}) })));
function ladoStrain(v, s, lado) {
  const r = c => v[c.id + '_' + s], vazio = c => (c.opcoes ? (r(c) ?? '') === '' : num(r(c)) === null), n = num(v['em_' + s]);
  const faltam = JSI.filter(vazio).map(c => c.rotulo.replace(/ \(.*/, '') + ' – ' + lado);
  if (faltam.length) return { lado, faltam, nada: faltam.length === JSI.length };
  const m = JSI.map(c => ({ c, visto: c.opcoes ? c.opcoes[+r(c)][1] : br(n, 0) + ' por minuto', x: c.m ? c.m[+r(c)] : v['de_' + s] === '5' ? 3 : n < 4 ? .5 : n <= 8 ? 1 : n <= 14 ? 1.5 : n < 20 ? 2 : 3 }));
  const si = m.reduce((t, k) => t * k.x, 1);
  return { lado, m, si, g: si <= 3 ? 1 : si < 7 ? 2 : 3 };
}
function strain(v) {
  const l = LADOS.map(([s, lado]) => ladoStrain(v, s, lado)), usados = l.filter(x => !x.nada);
  if (!usados.length) return { faltam: ['as respostas do lado esquerdo, do direito ou dos dois'] };
  const faltam = usados.flatMap(x => x.faltam || []); if (faltam.length) return { faltam };
  const p = usados.reduce((a, b) => (b.si > a.si ? b : a)), pior = p.m.filter(k => k.x > 1).sort((a, b) => b.x - a.x), de = ' (lado ' + p.lado + ')';
  const NIVEL = ['trabalho seguro', 'trabalho pode apresentar riscos para membros superiores', 'trabalho perigoso; apresenta riscos'];
  return {
    valor: p.si, lados: Object.fromEntries(usados.map(x => [x.lado, x.si])), prob: p.g, acao: p.g === 1 ? '' : pior.slice(0, 2).map(k => k.c.acao).join(' '),
    escore: usados.map(x => x.lado + ' ' + br(x.si, 2)).join(' e '),
    leitura: usados.length === 2 && usados[0].g === usados[1].g ? 'nos dois lados, ' + NIVEL[p.g - 1] : usados.map(x => 'lado ' + x.lado + ', ' + NIVEL[x.g - 1]).join('; '),
    porque: 'Cada lado tem o seu índice: a multiplicação dos seis fatores. Acima de 1, o fator aumenta o risco; abaixo de 1, diminui. Até 3: trabalho seguro. De 3 a 7: pode apresentar riscos para membros superiores. 7 ou mais: trabalho perigoso. O nível de risco usa o lado com o maior índice.',
    passos: usados.flatMap(x => x.m.map(k => ({ nome: k.c.rotulo + ' – ' + x.lado, visto: k.visto, efeito: 'multiplica por ' + String(k.x).replace('.', ',') }))),
    seMudar: pior.slice(0, 3).map(k => ({ acao: k.c.acao + de, de: br(p.si, 2), para: br(p.si / k.x, 2) })),
    avisos: [...(usados.length === 1 ? ['Só o lado ' + p.lado + ' foi avaliado.'] : []), 'As respostas de força, punho e velocidade são opinião de quem avalia.'],
  };
}

const ESC = [['', 'Não respondido'], ...Array.from({ length: 11 }, (_, i) => [String(i), String(i * 10)])];
const TLX = [
  { id: 'm', rotulo: 'Demanda mental (MD)', ajuda: 'Quanto de atividade mental e de percepção a tarefa exige: pensar, decidir, calcular, lembrar, procurar. 0 Baixa, 100 Alta' },
  { id: 'f', rotulo: 'Demanda física (PD)', ajuda: 'Quanto de atividade física a tarefa exige: empurrar, puxar, girar, controlar. 0 Baixa, 100 Alta' },
  { id: 't', rotulo: 'Demanda temporal (TD)', ajuda: 'Quanto de pressão de tempo o ritmo de trabalho impõe. 0 Baixa, 100 Alta' },
  { id: 'd', rotulo: 'Performance (OP)', ajuda: 'Êxito e satisfação com o próprio desempenho. Atenção ao sentido: 0 Excelente, 100 Ruim' },
  { id: 'e', rotulo: 'Esforço/ Empenho (EF)', ajuda: 'Quanto de esforço, físico ou mental, é necessário para o resultado. 0 Baixo, 100 Alto' },
  { id: 'r', rotulo: 'Frustração (FR)', ajuda: 'Insegurança, desânimo, irritação, estresse ou aborrecimento na jornada. 0 Baixa, 100 Alta' },
].map(c => ({ ...c, opcoes: ESC }));
// Os 15 pares, na ordem da planilha. O peso é quantas vezes a demanda foi escolhida.
const CURTO = { m: 'Demanda mental', f: 'Demanda física', t: 'Demanda temporal', d: 'Performance', e: 'Esforço', r: 'Frustração' };
const PARES = ['mf', 'tf', 'tr', 'tm', 'df', 'te', 'dm', 'rf', 'dr', 'rm', 'ef', 'de', 'em', 'td', 'er'].map((p, i) => ({
  id: 'p' + (i + 1), rotulo: `${i + 1}. ${CURTO[p[0]]} X ${CURTO[p[1]]}`, opcoes: [['', 'Não respondido'], ...[...p].map(x => [x, CURTO[x]])],
  ...(i ? {} : { secao: '1. Comparação de escalas: escolha, entre cada par, a exigência predominante no trabalho' }),
}));
const TLX_CAMPOS = [...PARES, ...TLX.map((c, i) => (i ? c : { ...c, secao: '2. Classificação: escolha a magnitude de cada fator no dia de trabalho' }))];
function tlx(v) {
  const faltam = faltando(TLX_CAMPOS, v); if (faltam.length) return { faltam: faltam.length > 5 ? [faltam.length + ' respostas'] : faltam };
  const n = TLX.map(c => { const peso = PARES.filter(p => v[p.id] === c.id).length, taxa = +v[c.id] * 10; return { c, peso, taxa, x: peso * taxa }; }).sort((a, b) => b.x - a.x), t = n.reduce((s, k) => s + k.x, 0) / 15;
  return {
    valor: t, escore: br(t) + ' de 100', prob: null, acao: '', leitura: t ? 'maior carga em: ' + n.slice(0, 2).filter(k => k.x).map(k => k.c.rotulo).join(' e ') : 'nenhuma carga percebida',
    porque: 'Carga de trabalho percebida – Índice global: a soma de peso × taxa das seis demandas, dividida por 15. O peso é quantas vezes a demanda foi escolhida nos 15 pares; a taxa é a nota de 0 a 100. O método não tem um corte oficial entre baixo e alto, então o app não dá um nível de risco.',
    passos: n.map(k => ({ nome: k.c.rotulo, visto: `peso ${k.peso} × taxa ${k.taxa} = ${k.x}`, efeito: br(k.x / 15) })), seMudar: [], avisos: ['A resposta de uma pessoa não representa o grupo.'],
  };
}

// ---------- ROSA (Sonne, Villalta e Andrews, 2012). Fonte lida: ergonautas.upv.es, secundária ----------
const grade = t => t.trim().split('\n').map(l => [...l].map(Number));
const R_A = grade('22345678\n22345678\n33345678\n44445678\n55556789\n66677889\n77788999'); // altura + profundidade (2 a 8) x braços + encosto (2 a 9)
const R_B = grade('11123456\n11223456\n12233467\n22334568\n33445678\n44556789\n55678899'); // telefone (0 a 6) x tela (0 a 7)
const R_C = grade('11123456\n11234567\n12234567\n23335678\n34455678\n45566789\n56677889\n67788999'); // mouse (0 a 7) x teclado (0 a 7)
const pont = (id, rotulo, l) => ({ id, rotulo, pontos: Object.fromEntries(l.map(([, p], i) => [String(i), p])), opcoes: [...VAZIO, ...l.map(([t], i) => [String(i), t])] });
const marca = (id, rotulo, p = 1) => ({ id, rotulo, marca: true, p });
const tempo = (id, oque) => ({ ...pont(id, 'Duração – ' + oque, [['Menos de 30 minutos continuamente, ou menos de 1 hora por dia [-1]', -1], ['Entre 30 minutos e 1 hora continuamente, ou entre 1 e 4 horas por dia [0]', 0], ['Acima de 1 hora continuamente, ou mais que 4 horas por dia [+1]', 1]]) });
// Nomes e pontos da planilha da ergonomista.
const ROSA = [
  { secao: 'Seção A – Cadeira', ...pont('alt', 'Altura do assento', [['Joelhos a 90⁰ [1]', 1], ['Muito baixa. Ângulo do joelho < 90⁰ [2]', 2], ['Muito alta. Ângulo do joelho > 90⁰ [2]', 2], ['Pés sem contato com o chão [3]', 3]]) },
  marca('alt_esp', 'Espaço insuficiente para encaixar as pernas [+1]'), marca('alt_reg', 'Altura do assento não é ajustável [+1]'),
  pont('prof', 'Profundidade do assento', [['Aproximadamente 3 cm de espaço entre joelhos e borda do assento [1]', 1], ['Elevada. Menos de 3 cm de espaço [2]', 2], ['Baixa. Mais que 3 cm de espaço [2]', 2]]), marca('prof_reg', 'Profundidade do assento não é ajustável [+1]'),
  pont('bra', 'Apoio dos braços', [['Cotovelos apoiados, alinhados com os ombros. Ombros relaxados [1]', 1], ['Muito alto (ombros elevados) [2]', 2], ['Muito baixo (braços sem apoio) [2]', 2]]),
  marca('bra_sep', 'Apoio dos braços muito afastado [+1]'), marca('bra_dur', 'Superfície danificada, ruim, desconfortável [+1]'), marca('bra_reg', 'Apoio dos braços não é ajustável [+1]'),
  pont('enc', 'Apoio das costas', [['Suporte lombar adequado. Cadeira reclinada entre 95 e 110⁰ [1]', 1], ['Sem suporte lombar ou posicionado de forma incorreta [2]', 2], ['Muito inclinado para trás (> 110⁰) ou para frente (< 95⁰) [2]', 2], ['Sem suporte para as costas ou trabalhador flexionado à frente [2]', 2]]),
  marca('enc_mesa', 'Superfície de trabalho muito alta. Ombros elevados [+1]'), marca('enc_reg', 'Apoio das costas não é ajustável [+1]'), tempo('cad_t', 'cadeira'),
  { secao: 'Seção B – Monitor e telefone', ...pont('tela', 'Monitor', [['Distância olho - tela entre 40 e 75 cm [1]', 1], ['Muito baixo, flexão acima de 30⁰ [2]', 2], ['Muito baixo, flexão acima de 30⁰ [2], e muito distante [+1]', 3], ['Muito alto. Pescoço em extensão [3]', 3]]) },
  marca('tela_lado', 'Pescoço em rotação acima de 30⁰ [+1]'), marca('tela_doc', 'Documentos sem suporte [+1]'), marca('tela_ref', 'Reflexo na tela [+1]'), tempo('tela_t', 'monitor'),
  pont('fone', 'Telefone', [['Não utiliza telefone [0]', 0], ['Pescoço neutro. Utiliza headset ou segura o telefone com uma mão [1]', 1], ['Telefone muito distante. Área de alcance acima de 30 cm [2]', 2]]),
  marca('fone_omb', 'Segura o fone com o pescoço e ombro [+2]', 2), marca('fone_viva', 'Não há opção de mãos livres [+1]'), { ...tempo('fone_t', 'telefone'), se: v => v.fone !== '0' },
  { secao: 'Seção C – Mouse e teclado', ...pont('mou', 'Mouse', [['Mouse alinhado com o ombro [1]', 1], ['Mouse distante, fora da área de alcance [2]', 2]]) },
  marca('mou_peq', 'Pega em pinch (pinça). Mouse pequeno [+1]'), marca('mou_alt', 'Mouse e teclado em superfícies diferentes [+2]', 2), marca('mou_dur', 'Apoio de punho inadequado [+1]'), tempo('mou_t', 'mouse'),
  pont('tec', 'Teclado', [['Punho neutro. Ombros relaxados [1]', 1], ['Inclinado. Punho em extensão (> 15⁰) [2]', 2]]),
  marca('tec_lado', 'Desvio radial ou ulnar durante digitação [+1]'), marca('tec_alto', 'Muito alto. Ombros elevados [+1]'), marca('tec_obj', 'Acima da cabeça [+1]'), marca('tec_reg', 'Mesa, bancada não é ajustável [+1]'), tempo('tec_t', 'teclado'),
];
const R_PARTES = [
  ['cadeira', 'Cadeira', ['alt', 'prof', 'bra', 'enc'], 'Ajustar ou trocar a cadeira e o apoio dos pés e dos braços.'],
  ['tela', 'Monitor', ['tela'], 'Ajustar a altura, a distância e a posição da tela.'], ['fone', 'Telefone', ['fone'], 'Usar fone de ouvido e deixar o telefone perto.'],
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
  const r = conta(), n = r.total, g = n <= 3 ? 1 : n <= 6 ? 2 : 3;
  const l = R_PARTES.filter(([id]) => id !== 'fone' || !semFone), muda = l.map(([id, , , acao]) => ({ id, acao, para: conta(id).total })).filter(x => x.para < n).sort((a, b) => a.para - b.para);
  // O resultado é o maior entre cadeira, tela com telefone, e mouse com teclado: quem está no topo é o que precisa mudar.
  const topo = [...(r.p.cadeira === n ? ['cadeira'] : []), ...(r.b === n ? ['tela', ...(semFone ? [] : ['fone'])] : []), ...(r.c === n ? ['mou', 'tec'] : [])];
  const visto = ids => ids.flatMap(id => [ROSA.find(c => c.id === id).rotulo + ': ' + ROSA.find(c => c.id === id).opcoes.find(o => o[0] === v[id])[1], ...ROSA.filter(c => c.marca && c.id.startsWith(id + '_') && v[c.id] === 'sim').map(c => c.rotulo)]).join('; ').toLowerCase();
  return {
    valor: n, escore: n + ' de 10', prob: g, acao: g === 1 ? '' : l.filter(([id]) => topo.includes(id)).slice(0, 3).map(x => x[3]).join(' '),
    leitura: ['nível do risco aceitável; ação não necessária', 'nível do risco moderado; é necessária uma avaliação mais aprofundada, porém não imediatamente', 'nível do risco alto; é necessária uma avaliação mais aprofundada o mais rápido possível'][g - 1],
    porque: `Vale a maior pontuação: Seção A, Cadeira (${r.p.cadeira}); Seção B, Monitor e telefone (${r.b}); Seção C, Mouse e teclado (${r.c}).`,
    passos: l.map(([id, nome, ids]) => ({ nome, visto: visto(ids), efeito: r.p[id] + (r.p[id] === 1 ? ' ponto' : ' pontos') })),
    seMudar: muda.slice(0, 3).map(x => ({ acao: x.acao, de: String(n), para: String(x.para) })),
    avisos: ['Item não marcado conta como sem problema.', 'No teleatendimento, o ROSA não substitui as exigências do Anexo II da NR-17.'],
  };
}

import { NOVAS } from './ferramentas.js';

export const EXTRAS = {
  rosa: { nome: 'ROSA', titulo: 'ROSA (Rapid Office Strain Assessment)', serve: 'Avalia o posto de escritório: cadeira, monitor, telefone, mouse e teclado.', campos: ROSA, calcular: rosa, estruturas: 'Pescoço, ombros, costas, mãos e punhos', rotuloEscore: 'Pontuação ',
    ref: 'Sonne, M.; Villalta, D. L.; Andrews, D. M. (2012). Development and evaluation of an office ergonomic checklist: ROSA – Rapid Office Strain Assessment. Applied Ergonomics, 43(1):98-108.',
    info: 'Seção A: Cadeira. Seção B: Monitor e telefone. Seção C: Mouse e teclado. Vale a maior pontuação, de 1 a 10. 1 a 3: Aceitável. 4 a 6: Moderado. 7 a 10: Alto.' },
  niosh: { nome: 'NIOSH', titulo: 'NIOSH: Limite de Peso Recomendado (LPR) e Índice de Levantamento (IL)', serve: 'Calcula o LPR e o IL do levantamento manual de cargas.', campos: NIOSH_CAMPOS, calcular: niosh, estruturas: 'Coluna lombar', rotuloEscore: 'Índice de levantamento (IL) ',
    ref: 'Waters, T. R.; Putz-Anderson, V.; Garg, A.; Fine, L. J. (1993). Revised NIOSH equation for the design and evaluation of manual lifting tasks. Ergonomics, 36(7):749-776. Applications manual for the revised NIOSH lifting equation, 1994. ISO/TR 12295:2014. ISO 11228-1:2003.',
    info: 'Limite de peso recomendado = constante × fatores de distância, altura, percurso, giro, frequência, pega, uma mão (0,6) e equipe (0,85 para duas pessoas; 0,5 para três). Constante: 25 kg homens e 20 kg mulheres de 18 a 45 anos; 20 e 15 kg fora dessa idade; em grupo com homens e mulheres, vale a menor; 23 kg se não informado. Índice = peso ÷ limite. Até 0,85: nenhum risco. Até 1: muito baixo. Até 2: baixo. Até 3: significativo. 3 ou mais: elevado.' },
  strain: { nome: 'Moore & Garg (Strain Index)', titulo: 'Índice de Moore & Garg - Strain Index', serve: 'Avalia o risco de distúrbios nas extremidades distais dos membros superiores (mão e punho).', campos: JSI_CAMPOS, calcular: strain, estruturas: 'Mãos e punhos', rotuloEscore: 'Strain Index Score (IS) ',
    ref: 'Moore, J. S.; Garg, A. (1995). The Strain Index: a proposed method to analyze jobs for risk of distal upper extremity disorders. American Industrial Hygiene Association Journal, 56(5):443-458.',
    info: 'Calculado para o lado esquerdo e para o direito; dá para preencher só um. IS = Intensidade do Esforço × Duração do Esforço × Frequência do Esforço × Postura Mão e Punho × Ritmo de Trabalho × Duração da tarefa por dia. Até 3: trabalho seguro. De 3 a 7: pode apresentar riscos para membros superiores. 7 ou mais: trabalho perigoso.' },
  tlx: { nome: 'NASA TLX', titulo: 'NASA TLX (Task Load Index): carga de trabalho percebida', serve: 'Quem responde é a pessoa que faz o trabalho, sem dizer o nome.', campos: TLX_CAMPOS, calcular: tlx,
    ref: 'Hart, S. G.; Staveland, L. E. (1988). Development of NASA-TLX (Task Load Index). Advances in Psychology, 52:139-183.',
    info: 'Índice global = soma de (peso × taxa) ÷ 15. O peso vem da escolha entre 15 pares de demandas; a taxa é a nota de 0 a 100. Não tem corte oficial entre baixo e alto: serve para comparar tarefas.' },
  ...NOVAS,
};
// Métodos indicados por tipo de trabalho, do mais para o menos importante. Proposta a conferir pelo ergonomista.
export const INDICADOS = {
  escritorio: { metodos: ['rosa', 'ergos', 'tlx', 'strain'], porque: 'No computador, importam o posto inteiro, a carga mental e o uso das mãos.' },
  tele: { metodos: ['rosa', 'ergos', 'tlx', 'strain'], porque: 'No atendimento, importam o posto, a pressão e a atenção, e o uso das mãos.' },
  caixa: { metodos: ['ocra', 'strain', 'rodgers', 'niosh'], porque: 'No caixa, importam a repetição das mãos, os braços e os produtos pesados.' },
  montagem: { metodos: ['ocra', 'rodgers', 'strain', 'kim_mho'], porque: 'No trabalho repetitivo, importam as mãos, os braços e o pescoço.' },
  cargas: { metodos: ['niosh', 'kim_lhc', 'REBA', 'kim_pp'], porque: 'Com peso, importam o limite da carga e a postura do corpo inteiro.' },
  empe: { metodos: ['REBA', 'rodgers', 'strain'], porque: 'Em pé, importam o corpo inteiro e o esforço das mãos.' },
  dirigir: { metodos: ['rodgers', 'REBA', 'ergos'], porque: 'Ao dirigir, importam o pescoço e os braços, além da atenção constante.' },
  limpeza: { metodos: ['REBA', 'rodgers', 'kim_pp'], porque: 'A postura muda muito e há força das mãos.' },
  cuidado: { metodos: ['REBA', 'kim_pp', 'ergos'], porque: 'O REBA foi criado pensando em trabalhos como o cuidado de pessoas, e a carga mental é alta.' },
};
