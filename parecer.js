// Avaliação automática do posto e análise da NR-17. TESTE, sem validade. São regras escritas à mão, não um modelo de linguagem.
// Só cita itens da NR-17 conferidos em docs/ergonomia (revisao-sst.md e requisitos.md).
// Sem dado, a resposta é sempre "Falta verificar": ausência de informação nunca vira "atende".
export const SIT = { nao: 'Não atende', parcial: 'Atende parcialmente', indicio: 'Indício de não atender', falta: 'Falta verificar', sim: 'Atende, segundo quem avaliou', na: 'Não se aplica' };
const NIVEL = ['', 'baixo', 'moderado', 'alto'];
const prob = { RULA: n => (n <= 2 ? 1 : n <= 4 ? 2 : 3), REBA: n => (n <= 3 ? 1 : n <= 7 ? 2 : 3), OWAS: n => (n === 1 ? 1 : n === 2 ? 2 : 3) };
const br = n => String(n).replace('.', ',');
const faixa = m => (m.min === m.max ? String(m.min) : m.min + ' a ' + m.max);
const minus = t => t.replace(/[.?]$/, '').replace(/^./, c => c.toLowerCase());

/* d: { area: {chave, nome, semCarga}, fatos, metodos, extras: {niosh|strain|rosa|tlx: resultado com escore}, nioshH,
        corpo: {parte: nivel}, partes: {parte: nome}, checks: [{id, cap, pergunta, resp: sim|parcial|nao|na, obs, acao, sug, porque}], ouvidos, psico: [], aet,
        melhorias: [{acao}], trocas: texto, video: [{nome, pct}] } */
export function avaliar(d) {
  const f = d.fatos, x = d.extras, ms = Object.entries(d.metodos), fotos = d.fotos || [], reba = fotos.filter(t => t.min != null && !t.principal);
  // ---------- Nível indicado ----------
  const certo = Math.max(...ms.map(([n, m]) => prob[n](m.min)), ...Object.values(x).map(r => r.prob || 0), ...reba.map(t => prob.REBA(t.min))), pior = Math.max(certo, ...ms.map(([n, m]) => prob[n](m.max)), ...reba.map(t => prob.REBA(t.max)));
  const aberto = certo !== pior, pesam = Object.keys(d.partes).filter(k => d.corpo[k] > 1).sort((a, b) => d.corpo[b] - d.corpo[a]);

  // ---------- NR-17, capítulo por capítulo ----------
  const linhas = [];
  // provas: o que os dados mostram contra o atendimento; notas: o que vale registrar, sem acusar.
  const cap = (item, titulo, prefixos, { provas = [], notas = [], acoes = [], conferir = '', na = false, nunca = [] } = {}) => {
    const cs = d.checks.filter(c => prefixos.some(p => c.cap.startsWith(p))), nao = cs.filter(c => c.resp === 'nao'), parcial = cs.filter(c => c.resp === 'parcial'), sim = cs.filter(c => c.resp === 'sim' && !nunca.includes(c.id)), vazio = cs.filter(c => !c.resp), sug = vazio.filter(c => c.sug), doc = cs.filter(c => c.resp === 'sim' && nunca.includes(c.id));
    // Sugestão do app que ninguém conferiu: aponta indício, nunca fecha como "não atende" nem como "atende".
    const contra = sug.filter(c => ['nao', 'parcial'].includes(c.sug)), suposto = c => ({ nao: 'não atende', parcial: 'atende parcialmente', sim: 'atende', na: 'não se aplica' })[c.sug];
    const s = nao.length ? 'nao' : parcial.length ? 'parcial' : provas.length || contra.length ? 'indicio' : (na && !sim.length) || (cs.length && cs.every(c => c.resp === 'na')) ? 'na' : vazio.length || doc.length || !sim.length ? 'falta' : 'sim';
    const dito = (t, c) => t + ': ' + minus(c.pergunta) + '.' + (c.obs?.trim() ? ' Visto: ' + c.obs.trim().replace(/\.+$/, '') + '.' : '');
    const achados = [...nao.map(c => dito('Não atende', c)), ...parcial.map(c => dito('Atende parcialmente', c)), ...provas, ...sug.map(c => 'Sugestão do app, a conferir: ' + suposto(c) + '. ' + c.pergunta + ' ' + c.porque), ...notas];
    if (provas.length && parcial.length && !nao.length) achados.push('Os dados apontam problema neste item: conferir no local se ainda é "Atende parcialmente".');
    else if (provas.length && sim.length && !nao.length) achados.push('Quem avaliou respondeu que atende. Os dados apontam outra coisa: conferir no local.');
    if (doc.length) achados.push('Resposta "sim" sem documento: ' + doc.map(c => minus(c.pergunta)).join('; ') + '.');
    const mudo = vazio.filter(c => !c.sug); if (s === 'falta' && mudo.length) achados.push('Sem resposta: ' + mudo.map(c => minus(c.pergunta)).join('; ') + '.');
    if (conferir && s !== 'na') achados.push(conferir);
    linhas.push({ item, titulo, sit: s, situacao: SIT[s], achados: achados.length ? achados : ['Nada encontrado.'], acao: s === 'na' || s === 'sim' ? '' : [...new Set([...nao.map(c => c.acao), ...parcial.map(c => c.acao), ...contra.map(c => c.acao), ...acoes])].join(' ') || 'Verificar no local.' });
  };

  const ouv = d.ouvidos > 0;
  linhas.push({ item: '17.3', titulo: 'Avaliação e escuta', sit: ouv ? 'falta' : 'nao', situacao: ouv ? SIT.falta : SIT.nao, achados: [ouv ? d.ouvidos + (d.ouvidos === 1 ? ' pessoa ouvida.' : ' pessoas ouvidas.') : 'Não há registro de que os trabalhadores foram ouvidos (17.3.8).', 'A avaliação ergonômica preliminar é obrigatória (17.3.1). Esta minuta de teste não a substitui.'], acao: ouv ? 'Guardar o registro da escuta e emitir a avaliação com profissional responsável.' : 'Ouvir quem faz o trabalho e registrar.' });

  { // 17.4 Organização do trabalho
    const provas = [], notas = [], acoes = [];
    if (x.strain?.prob >= 2) { provas.push('Moore & Garg (Strain Index) ' + x.strain.escore + ': ' + x.strain.leitura + '.'); acoes.push(x.strain.acao); }
    if (f.estatico === 'sim') { notas.push('Postura estática, mantida por mais de 1 minuto.'); acoes.push('Prever pausas e mudança de posição.'); }
    if (f.repeticao === 'sim' || f.repeticao_curta === 'sim') { notas.push('Movimento repetido.'); acoes.push('Avaliar rodízio e pausas.'); }
    for (const v of d.video.filter(v => v.pct >= 50)) notas.push(v.nome + ' em ' + v.pct + '% do vídeo.');
    if (x.tlx) notas.push('Carga de trabalho percebida (NASA TLX): ' + x.tlx.escore + '; ' + x.tlx.leitura + '.');
    if (d.psico.length) { notas.push('Fatores psicossociais relatados: ' + d.psico.join('; ') + '.'); acoes.push('Levar os fatores psicossociais ao inventário de riscos (NR-1, 1.5.3.1.4).'); }
    cap('17.4', 'Organização do trabalho', ['17.4'], { provas, notas, acoes, conferir: provas.length || notas.length ? 'Conferir as medidas e pausas previstas em 17.4.3.1 e 17.4.3.2.' : '' });
  }
  { // 17.5 Cargas
    const provas = [], notas = [], acoes = [], leve = f.carga != null && f.carga < 3;
    if (d.nioshH > 60) { provas.push('Carga pega a ' + br(d.nioshH) + ' cm do corpo. Acima de 60 cm, se não for eventual, é proibido (17.5.2.1).'); acoes.push('Aproximar a carga do corpo já.'); }
    if (x.niosh?.prob >= 2) { provas.push('NIOSH ' + x.niosh.escore + ': ' + x.niosh.leitura + '.'); acoes.push(x.niosh.acao); }
    if (f.carga >= 3) { notas.push('Peso informado: ' + br(f.carga) + ' kg.'); if (!x.niosh) acoes.push('Preencher o NIOSH para saber o peso recomendado.'); }
    if (f.carga >= 3 && Math.abs(f.tronco ?? 0) >= 20) notas.push('Há peso com o tronco inclinado ' + Math.round(Math.abs(f.tronco)) + ' graus.');
    if (f.pega === 'ruim' || f.pega === 'inaceitavel') { notas.push('Pega da carga ' + (f.pega === 'ruim' ? 'ruim.' : 'inaceitável.')); acoes.push('Usar caixa com alça ou pega melhor.'); }
    cap('17.5', 'Levantar e carregar peso', ['17.5'], { provas, notas, acoes, na: d.area.semCarga && (f.carga == null || leve) });
  }
  { // 17.6 Mobiliário
    const provas = [], notas = [], acoes = [];
    if (x.rosa?.prob >= 2) { provas.push('ROSA ' + x.rosa.escore + ': ' + x.rosa.leitura + '.'); acoes.push(x.rosa.acao); } else if (x.rosa) notas.push('ROSA ' + x.rosa.escore + ': ' + x.rosa.leitura + '.');
    const forte = ['tronco', 'pescoco', 'braco'].filter(k => d.corpo[k] === 3), pouco = ['tronco', 'pescoco', 'braco'].filter(k => d.corpo[k] === 2);
    if (forte.length) { provas.push('Postura ruim de ' + forte.map(k => d.partes[k].toLowerCase()).join(', ') + '.'); acoes.push('Ajustar a altura e os alcances do posto.'); }
    if (pouco.length) { notas.push('Postura que merece atenção: ' + pouco.map(k => d.partes[k].toLowerCase()).join(', ') + '.'); acoes.push('Ajustar a altura e os alcances do posto.'); }
    cap('17.6', 'Mobiliário e altura do posto', ['17.6'], { provas, notas, acoes, conferir: ['duas', 'uma', 'andando'].includes(f.posicao) ? 'No trabalho em pé, conferir o assento para descanso (17.6.7).' : '' });
  }
  { // 17.7 Máquinas e ferramentas
    const provas = [], notas = [], acoes = [];
    if (d.corpo.punho === 3) { provas.push('Punho em flexão ou extensão acentuada, ou em desvio radial ou ulnar.'); acoes.push('Trocar a ferramenta ou mudar a posição da peça.'); } else if (d.corpo.punho === 2) { notas.push('Punho fora da posição neutra.'); acoes.push('Trocar a ferramenta ou mudar a posição da peça.'); }
    if (f.choque === 'sim') { notas.push('Choque ou força brusca.'); acoes.push('Rever a ferramenta para evitar tranco.'); }
    cap('17.7', 'Máquinas e ferramentas', ['17.7'], { provas, notas, acoes });
  }
  cap('17.8', 'Luz, ruído e temperatura', ['17.8'], { acoes: ['Medir no local.'], conferir: 'A imagem não mede o ambiente. Medir a luz (NHO 11) e, onde o trabalho exige atenção constante, ruído até 65 dB(A) e de 18 a 25 °C.' });
  if (d.area.chave === 'caixa') cap('Anexo I', 'Caixa de mercado', ['Anexo I,']);
  if (d.area.chave === 'tele') cap('Anexo II', 'Teleatendimento', ['Anexo II'], { nunca: ['tel_jornada', 'tel_pausa'], conferir: 'Jornada e pausas só valem com o registro de ponto ou da telefonia.' });

  // ---------- Conclusão ----------
  const conta = s => linhas.filter(l => l.sit === s).length, c = [];
  c.push(aberto ? `Risco indicado: entre ${NIVEL[certo]} e ${NIVEL[pior]}, porque faltam respostas.` : `Risco indicado: ${NIVEL[certo]}.`);
  const todos = [...ms.map(([n, m]) => [n, faixa(m), prob[n](m.max)]), ...Object.entries(x).filter(([, r]) => r.prob).map(([k, r]) => [r.nome || k, r.escore, r.prob]), ...reba.map(t => ['REBA (foto ' + t.n + ')', faixa(t), prob.REBA(t.max)])], maior = todos.filter(t => t[2] === pior);
  c.push((aberto ? 'O pior caso vem de: ' : 'Vem de: ') + maior.map(t => t[0] + ' ' + t[1]).join(', ') + '.' + (pesam.length ? ' Partes do corpo em maior risco: ' + pesam.slice(0, 3).map(k => d.partes[k].toLowerCase()).join(', ') + '.' : ''));
  if (todos.some(t => t[2] < pior)) c.push('Os métodos não concordam entre si, porque olham coisas diferentes. Vale o pior resultado.');
  if (fotos.length) c.push(`Posturas avaliadas em ${fotos.length === 1 ? 'uma foto' : fotos.length + ' fotos'} do posto${fotos.length > 1 ? ', uma a uma' : ''}.`);
  c.push('NR-17: ' + [['nao', 'não atende em'], ['parcial', 'atende parcialmente em'], ['indicio', 'indício de não atender em'], ['falta', 'falta verificar em']].filter(([s]) => conta(s)).map(([s, t]) => t + ' ' + linhas.filter(l => l.sit === s).map(l => l.item).join(', ')).join('; ') + '.');
  c.push(d.aet ? 'Análise ergonômica do trabalho (AET): quem avaliou decidiu "' + d.aet.toLowerCase() + '".' : certo === 3 || conta('nao') + conta('parcial') + conta('indicio') >= 3
    ? 'Há motivo para considerar uma análise ergonômica do trabalho (AET), pelo 17.3.2. A decisão cabe ao profissional.' : 'Por estes dados, não apareceu motivo claro para uma análise ergonômica do trabalho (AET). Conferir também queixas no PCMSO e acidentes (17.3.2, "c" e "d").');

  // ---------- O que fazer, em ordem ----------
  const fazer = [], poe = (quando, oque, porque) => { if (oque && !fazer.some(z => z.oque === oque)) fazer.push({ quando, oque, porque }); };
  if (d.nioshH > 60) poe('Primeiro', 'Aproximar a carga do corpo já.', 'NR-17, 17.5.2.1');
  if (!ouv) poe('Primeiro', 'Ouvir quem faz o trabalho e registrar.', 'NR-17, 17.3.8');
  d.melhorias.forEach((m, i) => poe(pior === 3 ? 'Primeiro' : 'Depois', m.acao, 'É a ' + (i ? 'seguinte' : 'mudança') + ' que mais baixa RULA, REBA e OWAS'));
  for (const r of Object.values(x)) if (r.prob >= 2) poe(r.prob === 3 ? 'Primeiro' : 'Depois', r.acao, r.nome + ' ' + r.escore);
  for (const s of ['nao', 'parcial']) for (const l of linhas) if (l.sit === s && l.item !== '17.3') poe('Depois', l.acao, 'NR-17, ' + l.item + (s === 'parcial' ? ', atende parcialmente' : ''));
  if (d.psico.length) poe('Depois', 'Levar os fatores psicossociais ao inventário de riscos.', 'NR-1, 1.5.3.1.4');
  if (conta('falta')) poe('Para concluir', 'Verificar no local: ' + linhas.filter(l => l.sit === 'falta').map(l => l.titulo.toLowerCase()).join('; ') + '.', 'NR-17');
  if (aberto) poe('Para concluir', 'Responder às perguntas que faltam no app.', 'O resultado ainda está em faixa');
  return { nivel: aberto ? 'entre ' + NIVEL[certo] + ' e ' + NIVEL[pior] : NIVEL[certo], certo, pior, posturas: fotos.map(t => ({ rotulo: 'Foto ' + t.n, valor: t.texto })), conclusao: c, nr17: linhas, fazer: fazer.sort((a, b) => ['Primeiro', 'Depois', 'Para concluir'].indexOf(a.quando) - ['Primeiro', 'Depois', 'Para concluir'].indexOf(b.quando)),
    aviso: 'Avaliação automática, feita por regras do app a partir da imagem e das respostas. Ninguém revisou. Precisa ser conferida por profissional.' };
}
