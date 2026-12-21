// Pré-análise: o que o app sugere antes de a ergonomista conferir. TESTE, sem validade.
// Tudo aqui é sugestão com o motivo ao lado. Só vira resposta quando ela confirma, e nunca entra no documento como conferido.
// Os limites, os valores típicos e os níveis por função são julgamento [a confirmar] pela ergonomista.
import { soAtividade } from './aep.js';
import { funcaoTipica } from './exposicao.js';

const eLista = l => (l.length > 1 ? l.slice(0, -1).join(', ') + ' e ' + l.at(-1) : String(l[0] ?? ''));
const num = v => typeof v === 'number', ACIMA = ['um', 'dois'], BAIXO = ['cocoras', 'ajoelhado'];
const ORDEM = ['sim', 'parcial', 'nao'], pior = (a, b) => (ORDEM.indexOf(b) > ORDEM.indexOf(a) ? b : a);
const deProb = p => ({ 1: 'sim', 2: 'parcial', 3: 'nao' })[p] || '';

// ---------- NR-17 ----------
// Cada desvio: [texto, quando é leve, quando é grave]
const alto = f => f.braco > 90 || ACIMA.includes(f.bracos_altura);
const DESVIOS = {
  tronco: [['flexão de tronco entre 20° e 60°', f => f.tronco >= 20 && f.tronco <= 60], ['flexão de tronco acima de 60°', f => f.tronco > 60, 1]],
  ombro: [['ombro entre 45° e 90°', f => f.braco >= 45 && !alto(f)], ['braço acima da linha do ombro', alto, 1]],
  pernas: [['postura em cócoras ou ajoelhada', f => BAIXO.includes(f.posicao), 1]],
  rotacao: [['rotação ou flexão lateral de tronco', f => f.tronco_torcido === 'sim' || f.tronco_inclinado === 'sim']],
  pescoco: [['flexão cervical acima de 20°', f => f.pescoco > 20], ['pescoço em rotação ou flexão lateral', f => f.pescoco_torcido === 'sim' || f.pescoco_inclinado === 'sim']],
  punho: [['punho acima de 15°', f => f.punho === 'mais15'], ['desvio radial ou ulnar de punho', f => f.punho_desviado === 'sim']],
  pega: [['pega ruim', f => ['ruim', 'inaceitavel'].includes(f.pega)]],
  choque: [['choque ou força brusca', f => f.choque === 'sim']],
};
const MEDIDO = { tronco: f => num(f.tronco), ombro: f => num(f.braco) || f.bracos_altura === 'abaixo', pernas: f => !!f.posicao, rotacao: f => !!f.tronco_torcido, pescoco: f => num(f.pescoco), punho: f => !!f.punho, pega: f => !!f.pega, choque: f => !!f.choque };
// ps: [{ rotulo: 'Foto 1', fatos, e: exposição 1 a 3 ou 0 }]
function pelaPostura(ps, quais) {
  const onde = new Map(), grave = new Set(), leve = new Set();
  for (const p of ps) for (const q of quais) for (const [t, acha, g] of DESVIOS[q]) if (acha(p.fatos)) { onde.set(t, [...(onde.get(t) || []), p.rotulo]); (g ? grave : leve).add(p); }
  if (onde.size) {
    // Desvio grave na maior parte das posturas, e não raro: não atende. O resto, parcialmente.
    const resp = grave.size * 2 >= ps.length && [...grave].some(p => p.e !== 1) ? 'nao' : 'parcial';
    return { resp, porque: 'Aparece ' + eLista([...onde].map(([t, l]) => t + ' (' + eLista(l) + ')')) + '.' };
  }
  if (ps.length && ps.every(p => quais.every(q => MEDIDO[q](p.fatos)))) return { resp: 'sim', porque: (ps.length === 1 ? 'Na única postura avaliada' : 'Nas ' + ps.length + ' posturas avaliadas') + ', sem desvio relevante ligado a este item.' };
  return null;
}
const POSTO = ['tronco', 'ombro', 'pernas'], MAOS = ['punho', 'pega', 'choque'], MEIO = /\b(carrinhos?|paleteiras?|empilhadeiras?|transpaleteiras?|mesas? elevat[óo]rias?|esteiras?|talhas?|guinchos?)\b/i;
const porMetodo = r => (r?.prob ? { resp: deProb(r.prob), porque: r.nome + ' ' + r.escore + ': ' + r.leitura + '.' } : null);
const junta = (a, b) => (!a ? b : !b ? a : { resp: a.resp === 'na' ? b.resp : b.resp === 'na' ? a.resp : pior(a.resp, b.resp), porque: a.porque + ' ' + b.porque });
const REGRAS = {
  cargas: d => {
    if (d.semCarga && !d.ps.some(p => p.fatos.carga >= 3)) return { resp: 'na', porque: 'Trabalho sem movimentação de carga.' };
    const c = d.ps.filter(p => p.fatos.carga > 0), l = d.area === 'cargas' ? d.ps : c, peso = Math.max(0, ...c.map(p => p.fatos.carga)), x = l.length ? pelaPostura(l, ['tronco', 'ombro', 'rotacao', 'pega']) : null, m = porMetodo(d.x.niosh) || porMetodo(d.x.kim_lhc);
    if (x?.resp === 'sim' && !m) return null; // sem o peso conferido por um método, postura boa não basta
    const r = junta(m, x); return r && { ...r, porque: r.porque + (peso ? ' Peso informado: ' + String(peso).replace('.', ',') + ' kg.' : ' Peso não informado.') };
  },
  mobiliario: d => junta(porMetodo(d.x.rosa), pelaPostura(d.ps, POSTO)),
  assento: d => (d.ps.length && d.ps.every(p => p.fatos.posicao === 'sentado') ? { resp: 'na', porque: 'O trabalho é sentado em todas as posturas avaliadas.' } : null),
  ferramentas: d => pelaPostura(d.ps, MAOS),
  car_altura: d => pelaPostura(d.ps, ['tronco', 'rotacao', 'pernas']),
  car_longe: d => (d.nioshH > 60 ? { resp: 'nao', porque: 'No NIOSH, a carga está a ' + d.nioshH + ' cm do corpo.' } : d.nioshH > 0 ? { resp: 'sim', porque: 'No NIOSH, a carga está a ' + d.nioshH + ' cm do corpo.' } : null),
  car_meio: d => { const m = d.texto.match(MEIO); if (!m) return null; const r = d.ps.filter(p => p.fatos.tronco > 60 || BAIXO.includes(p.fatos.posicao)); return { resp: r.length ? 'parcial' : 'sim', porque: 'A descrição da tarefa cita ' + m[0].toLowerCase() + '.' + (r.length ? ' Ainda há manuseio em nível baixo (' + eLista(r.map(p => p.rotulo)) + ').' : '') }; },
  car_empurra: d => porMetodo(d.x.liberty) || porMetodo(d.x.kim_pp),
  esc_mouse: d => pelaPostura(d.ps, ['ombro', 'punho']), esc_tela: d => pelaPostura(d.ps, ['pescoco']),
  esc_pausa: d => parado(d), tel_mesa: d => junta(porMetodo(d.x.rosa), pelaPostura(d.ps, ['tronco', 'ombro'])),
  mon_altura: d => pelaPostura(d.ps, ['tronco', 'pescoco']), mon_alcance: d => pelaPostura(d.ps, ['ombro']), mon_ferramenta: d => pelaPostura(d.ps, MAOS),
  emp_altura: d => pelaPostura(d.ps, ['tronco', 'ombro']), emp_alterna: d => parado(d), emp_utensilio: d => pelaPostura(d.ps, MAOS),
  dir_banco: d => pelaPostura(d.ps, ['tronco']), dir_comando: d => pelaPostura(d.ps, ['ombro']), dir_visao: d => pelaPostura(d.ps, ['rotacao', 'pescoco']),
  lim_cabo: d => pelaPostura(d.ps, ['tronco']), lim_alto: d => pelaPostura(d.ps, POSTO), lim_carro: d => REGRAS.car_meio(d), lim_forca: d => pelaPostura(d.ps, MAOS),
  cui_cama: d => pelaPostura(d.ps, ['tronco']), cui_espaco: d => pelaPostura(d.ps, ['rotacao']),
};
function parado(d) { const l = d.ps.filter(p => p.fatos.estatico === 'sim'); return l.length ? { resp: 'parcial', porque: 'Há postura mantida por mais de 1 minuto (' + eLista(l.map(p => p.rotulo)) + ').' } : null; }
// O que a foto não mostra: em vez de palpite, o que perguntar ou medir.
const VERIFICAR = {
  pausas: 'Perguntar aos trabalhadores quantas pausas fazem, por quanto tempo e se conseguem sair do posto.', cargas: 'Pesar a carga e preencher o NIOSH.', assento: 'Conferir se há assento perto do posto e se é usado nas pausas (17.6.7).',
  ferramentas: 'Pegar a ferramenta em uso e ver peso, pega, vibração e posição do punho.', amb_luz: 'Medir a iluminância no ponto da tarefa (NHO 11) e ver sombra e reflexo.', amb_ruido: 'Medir o ruído. Onde o trabalho exige atenção constante, a referência é até 65 dB(A).', amb_temp: 'Medir a temperatura. Onde o trabalho exige atenção constante, a referência é de 18 a 25 °C.', car_longe: 'Medir a distância entre as mãos e o corpo ao pegar a carga.',
  car_meio: 'Ver se há carrinho ou mesa elevatória, em bom estado e de uso fácil.', car_empurra: 'Medir a força para empurrar com dinamômetro e olhar rodas e piso.', car_caminho: 'Percorrer o caminho e anotar distância, degraus e obstáculos.',
};
const PELO_CAPITULO = [['17.4', 'Depende da escuta dos trabalhadores.'], ['17.8', 'Medir ou observar no local.'], ['Anexo', 'Conferir no local ou no documento.'], ['', 'Conferir no local.']];
const atencao = (d, id, cap) => { if (!cap.startsWith('17.4')) return ''; const l = [['repeticao', 'ação repetida'], ['repeticao_curta', 'ação repetida'], ['estatico', 'postura mantida']].flatMap(([k, t]) => d.ps.filter(p => p.fatos[k] === 'sim').map(p => [t, p.rotulo])); const m = new Map(); for (const [t, r] of l) m.set(t, [...new Set([...(m.get(t) || []), r])]); return m.size ? ' Atenção: há ' + eLista([...m].map(([t, r]) => t + ' (' + eLista(r) + ')')) + '.' : ''; };
// O que a IA viu nas fotos autorizadas. Só responde ao que é parecido com o item.
const DA_IA = { assento: ['assento'], car_meio: ['meio_mecanico'], lim_carro: ['meio_mecanico'], cui_equipa: ['meio_mecanico'], mobiliario: ['mobiliario'], mon_altura: ['mobiliario'], emp_altura: ['mobiliario'], esc_cadeira: ['assento'], dir_banco: ['assento'], ferramentas: ['ferramentas'], mon_ferramenta: ['ferramentas'], emp_utensilio: ['ferramentas'], car_caminho: ['piso_e_caminho'], emp_piso: ['piso_e_caminho'], cui_espaco: ['piso_e_caminho'] };
function pelaIA(d, id) {
  const l = (DA_IA[id] || []).flatMap(k => d.ps.flatMap(p => (p.pericia?.nr17 || []).filter(x => x.item === k && ['atende', 'parcial', 'nao_atende'].includes(x.resposta) && String(x.visto || '').trim()).map(x => ({ resp: { atende: 'sim', parcial: 'parcial', nao_atende: 'nao' }[x.resposta], t: String(x.visto).trim().replace(/\.+$/, '') + ' (' + p.rotulo + ')' }))));
  return l.length ? { resp: l.map(x => x.resp).reduce(pior), porque: 'A IA viu: ' + [...new Set(l.map(x => x.t))].join('; ') + '.' } : null;
}
// Devolve { id: { resp: sim | parcial | nao | na | '', porque } }. Sem resposta, "porque" diz o que verificar.
export function sugerirNR17({ itens, area = '', semCarga = false, posturas = [], extras = {}, nioshH = null, texto = '' }) {
  const d = { area, semCarga, ps: posturas.filter(p => p.fatos), x: extras, nioshH, texto: String(texto || '') };
  return Object.fromEntries(itens.map(([id, cap]) => {
    const r = junta(REGRAS[id]?.(d) || null, pelaIA(d, id));
    return [id, r?.resp ? { resp: r.resp, porque: r.porque.slice(0, 600) } : { resp: '', porque: (VERIFICAR[id] || PELO_CAPITULO.find(([c]) => cap.startsWith(c))[1]) + atencao(d, id, cap) }];
  }));
}

// ---------- Itens do REBA e do RULA que faltam ----------
// Valor mais provável de cada item, para ela conferir. Ângulo e peso nunca são estimados aqui.
const PARADO = ['escritorio', 'tele', 'caixa', 'dirigir'];
export function estimarItens(fatos, { area = '', semCarga = false, textos = [], exposicao = '' } = {}) {
  const f = fatos || {}, r = {}, fn = funcaoTipica(textos, area), poe = (id, valor, porque) => { if (f[id] == null) r[id] = { valor, porque }; };
  const NADA = 'O app não viu sinal claro de desvio.';
  for (const id of ['tronco_torcido', 'tronco_inclinado']) if (num(f.tronco)) poe(id, 'nao', NADA);
  for (const id of ['pescoco_torcido', 'pescoco_inclinado']) if (num(f.pescoco)) poe(id, 'nao', NADA);
  if (num(f.braco) || f.bracos_altura) { poe('ombro_elevado', alto(f) ? 'sim' : 'nao', alto(f) ? 'O braço está acima da linha do ombro.' : NADA); poe('braco_abduzido', 'nao', NADA); poe('antebraco_cruza', 'nao', NADA); poe('punho', 'ate15', 'Posição mais comum quando a foto não mostra o punho.'); poe('punho_desviado', 'nao', NADA); poe('punho_torcido', 'nao', NADA); }
  if (!Object.keys(f).length) return {};
  poe('choque', 'nao', 'A imagem não mostra tranco.'); poe('mudanca', f.posicao === 'uma' ? 'sim' : 'nao', f.posicao === 'uma' ? 'Apoio instável das pernas.' : 'Sem apoio instável na imagem.');
  poe('pega', semCarga && !(f.carga > 2) ? 'boa' : 'razoavel', semCarga && !(f.carga > 2) ? 'Trabalho sem carga conta como pega boa.' : 'Valor intermediário, por não dar para ver a pega.');
  if (fn) {
    const q = ' (' + fn.nome + ').', freq = exposicao === 'Frequente';
    poe('estatico', PARADO.includes(area) ? 'sim' : 'nao', (PARADO.includes(area) ? 'Comum manter a postura nesta função' : 'Função com mudança de posição') + q);
    poe('repeticao', freq ? 'sim' : 'nao', 'Pela exposição ' + (freq ? 'frequente' : 'prevista') + ' da operação' + q);
    poe('repeticao_curta', freq && fn.niveis[5] === 3 ? 'sim' : 'nao', (freq && fn.niveis[5] === 3 ? 'Uso frequente das mãos' : 'Sem ciclo curto típico das mãos') + q);
    poe('forca_repetida', freq && f.carga >= 2 ? 'sim' : 'nao', 'Pela carga e pela exposição prevista' + q);
  }
  return r;
}

// ---------- Fatores físicos e cognitivos do documento ----------
// [concentração, memória, decisão, resolução de problemas, informações, carga mental], de 1 a 3.
const COG = { 'Operador de caixa': [2, 1, 1, 1, 2, 2], 'Operador de teleatendimento': [2, 2, 2, 2, 3, 2], 'Operador de empilhadeira ou máquina móvel': [3, 1, 2, 1, 2, 2], 'Almoxarife ou separador': [2, 2, 1, 1, 2, 1], Motorista: [3, 1, 2, 1, 2, 2], 'Trabalhador da construção civil': [2, 1, 1, 1, 1, 1], Eletricista: [3, 2, 2, 2, 2, 2],
  'Soldador ou serralheiro': [3, 1, 1, 1, 1, 2], 'Mecânico de manutenção': [2, 2, 2, 2, 2, 2], 'Trabalhador de frigorífico ou açougue': [2, 1, 1, 1, 1, 2], 'Cozinheiro ou auxiliar de cozinha': [2, 1, 1, 1, 1, 1], Costureiro: [2, 1, 1, 1, 1, 1], 'Técnico de enfermagem ou cuidador': [3, 2, 3, 2, 2, 3], 'Coletor de resíduos': [2, 1, 1, 1, 1, 1],
  'Montador ou operador de produção': [2, 1, 1, 1, 1, 1], 'Trabalhador administrativo': [2, 2, 2, 2, 2, 2], 'Trabalho de escritório': [2, 2, 2, 2, 2, 2], 'Montagem e trabalho repetitivo': [2, 1, 1, 1, 1, 1], 'Condução de veículo ou máquina': [3, 1, 2, 1, 2, 2], 'Cuidado de pessoas': [3, 2, 3, 2, 2, 3] };
const COMUM = [1, 1, 1, 1, 1, 1];
// [pausas, turnos, remuneração por produção, ritmo, metas, capacitação], de 1 a 3. Típico da função no Brasil [a confirmar].
const ORG = { 'Operador de caixa': [2, 1, 1, 2, 2, 1], 'Operador de teleatendimento': [2, 1, 1, 2, 2, 1], 'Montador ou operador de produção': [2, 1, 1, 2, 2, 1],
  'Montagem e trabalho repetitivo': [2, 1, 1, 2, 2, 1], 'Trabalhador de frigorífico ou açougue': [2, 2, 1, 2, 2, 1], Costureiro: [2, 1, 2, 2, 2, 1], Motorista: [2, 2, 1, 2, 2, 1],
  'Condução de veículo ou máquina': [2, 2, 1, 2, 2, 1], 'Ajudante de carga e descarga': [1, 1, 1, 2, 2, 1], 'Movimentação de cargas': [1, 1, 1, 2, 2, 1], 'Repositor de mercadorias': [1, 1, 1, 2, 1, 1],
  'Almoxarife ou separador': [1, 1, 1, 2, 2, 1], 'Operador de empilhadeira ou máquina móvel': [1, 2, 1, 2, 2, 1], 'Técnico de enfermagem ou cuidador': [2, 2, 1, 2, 1, 1], 'Cuidado de pessoas': [2, 2, 1, 2, 1, 1],
  'Coletor de resíduos': [1, 1, 1, 2, 2, 1] };
// { 'fisicos|11.1': [nível, motivo], 'cognitivos|12.1': [...] }. Nível 0: não se aplica. O documento casa pelo número do item.
export function estimarFatores({ posturas = [], area = '', semCarga = false, textos = [], extras = {}, relatos = 0 }) {
  const ps = posturas.filter(p => p.fatos), r = {}, fn = funcaoTipica(textos, area), txt = textos.join(' '), pos = ps.map(p => p.fatos.posicao).filter(Boolean), em = a => eLista(ps.filter(a).map(p => p.rotulo));
  const pela = fn && 'Estimativa pela função (' + fn.nome + '), a confirmar.', poe = (k, n, t) => { if (t) r[k] = [n, t]; };
  if (pos.length && pos.length === ps.length) {
    const sent = pos.filter(x => x === 'sentado').length;
    if (!sent) { poe('fisicos|11.1', 2, 'Postura em pé em todas as operações avaliadas. Tempo e alternância a confirmar.'); poe('fisicos|11.2', 0, 'Atividade realizada em pé nas operações avaliadas.'); }
    else if (sent === pos.length) poe('fisicos|11.1', 1, 'Postura sentada em todas as operações avaliadas.');
    poe('fisicos|11.10', pos.includes('uma') ? 2 : 1, pos.includes('uma') ? 'Apoio instável das pernas (' + em(p => p.fatos.posicao === 'uma') + ').' : 'Sem apoio instável nas operações avaliadas.');
  }
  if (fn) { poe('fisicos|11.3', fn.niveis[1], pela); poe('fisicos|11.13', fn.niveis[5] >= 2 ? 2 : 1, pela); }
  const alt = pelaPostura(ps, POSTO), alc = pelaPostura(ps, ['ombro']), N = { sim: 1, parcial: 2, nao: 3 };
  if (alt) poe('fisicos|11.4', N[alt.resp], alt.porque); if (alc) poe('fisicos|11.14', N[alc.resp], alc.porque);
  if (pos.includes('andando')) poe('fisicos|11.5', 2, 'Trabalho em deslocamento (' + em(p => p.fatos.posicao === 'andando') + ').'); else if (semCarga) poe('fisicos|11.5', 1, pela);
  if (/\b(carrinhos?|paleteiras?|empurra\w*|puxa\w*)\b/i.test(txt)) poe('fisicos|11.7', 2, 'A descrição da tarefa cita carrinho, paleteira, empurrar ou puxar.'); else if (semCarga) poe('fisicos|11.7', 1, pela);
  const lev = extras.niosh || extras.kim_lhc; if (lev?.prob) poe('fisicos|11.11', lev.prob, lev.nome + ' ' + lev.escore + '.'); else if (fn) poe('fisicos|11.11', semCarga ? 1 : Math.min(2, fn.niveis[1]), pela + (semCarga ? '' : ' Limite a conferir com o NIOSH.'));
  if (extras.rosa?.prob) poe('fisicos|11.12', extras.rosa.prob, 'ROSA ' + extras.rosa.escore + '.');
  if (area === 'dirigir') poe('fisicos|11.15', 2, pela + ' Medir a vibração.'); else if (semCarga) poe('fisicos|11.15', 1, pela);
  if (fn) (COG[fn.nome] || COMUM).forEach((n, i) => poe('cognitivos|12.' + (i + 1), n, pela));
  if (fn) (ORG[fn.nome] || COMUM).forEach((n, i) => poe('organizacionais|13.' + (i + 1), n, pela + ' Confirmar na entrevista.'));
  const rep = ps.filter(p => p.fatos.repeticao === 'sim');
  if (rep.length && !(r['organizacionais|13.4']?.[0] >= 2)) poe('organizacionais|13.4', 2, 'Ações repetidas, 4 ou mais por minuto (' + em(p => p.fatos.repeticao === 'sim') + '). Picos de ritmo a confirmar na entrevista.');
  // Psicossociais: só pelo que a escuta registrou; sem relato, fica para a entrevista.
  if (relatos > 0) poe('psicossociais|14.1', 2, 'Há ' + relatos + (relatos > 1 ? ' fatores psicossociais relatados' : ' fator psicossocial relatado') + ' na escuta dos trabalhadores. Confirmar o nível.');
  // Mesa e cadeira de escritório só se aplicam a quem trabalha sentado.
  if (pos.length && pos.length === ps.length && !pos.includes('sentado') && !/escritorio|tele|caixa/.test(area)) poe('mobiliario|*', 0, 'Sem posto sentado nas operações avaliadas.');
  return r;
}

// ---------- Descrição da foto ----------
// Só a atividade: ação, objeto, origem ou destino. Nenhuma análise ergonômica (altura em relação ao corpo, postura, esforço): isso fica em exigências.
// [verbo na descrição da tarefa, nome da ação, movimenta objeto?]
const ACOES = [
  [/rep[õo]e|repor|reposi[çc][ãa]o|abastec\w*/, 'Reposição', 1], [/descarreg\w*/, 'Descarregamento', 1], [/empilh(a|ar|am)\b/, 'Empilhamento', 1], [/carreg(a|ar|am)\b/, 'Carregamento', 1], [/(pega|pegar|retira|retirar)\b/, 'Retirada', 1], [/guard(a|ar)\b|armazen\w*/, 'Armazenagem', 1], [/separ(a|ar)\b/, 'Separação', 1], [/(transport|lev)(a|ar)\b|empurr\w*|pux(a|ar)\b/, 'Transporte', 1],
  [/desmont(a|ar)\b/, 'Desmontagem'], [/mont(a|ar)\b/, 'Montagem'], [/parafus(a|ar)\b/, 'Fixação'], [/encaix(a|ar)\b/, 'Encaixe'], [/embal(a|ar)\b/, 'Embalagem'], [/cort(a|ar)\b/, 'Corte'], [/sold(a|ar)\b/, 'Soldagem'], [/costur(a|ar)\b/, 'Costura'], [/limp(a|ar)\b/, 'Limpeza'], [/varr(e|er)\b/, 'Varrição'], [/lav(a|ar)\b/, 'Lavagem'], [/pint(a|ar)\b/, 'Pintura'], [/prepar(a|ar)\b/, 'Preparo'], [/confer(e|ir)\b/, 'Conferência'], [/registr(a|ar)\b|pass(a|ar) (os )?produtos/, 'Registro'], [/organiz(a|ar)\b/, 'Organização'], [/digit(a|ar)\b/, 'Digitação'], [/oper(a|ar)\b/, 'Operação'], [/dirig(e|ir)\b/, 'Condução'],
];
const PADRAO = { 'Repositor de mercadorias': ['Reposição', 'mercadorias', 1], 'Ajudante de carga e descarga': ['Movimentação', 'cargas', 1], 'Almoxarife ou separador': ['Separação', 'materiais', 1], 'Movimentação de cargas': ['Movimentação', 'cargas', 1], 'Auxiliar de limpeza': ['Limpeza', 'superfícies'], 'Operador de caixa': ['Registro', 'produtos'], 'Trabalhador da construção civil': ['Movimentação', 'materiais', 1], 'Coletor de resíduos': ['Coleta', 'resíduos', 1], 'Montador ou operador de produção': ['Montagem', 'peças'], 'Montagem e trabalho repetitivo': ['Montagem', 'peças'] };
// "Repõe bebidas no salão." -> Reposição, bebidas, no salão. Só o que a pessoa escreveu, sem postura nem altura.
const ONDE = /^(?:no|na|nos|nas|ao|à|do|da|dos|das|para|entre|até|sobre)$/;
function acoesDe(texto) {
  return String(texto || '').split(/[.;\n,]| e (?=\p{L}+)/u).flatMap(cru => {
    const fr = soAtividade(' ' + cru).toLowerCase();
    for (const [re, nome, move] of ACOES) {
      const m = re.exec(fr); if (!m) continue;
      const w = fr.slice(m.index + m[0].length).trim().replace(/^(de|o|a|os|as|um|uma)\s+/, '').split(/\s+(?:com|usando|por|durante|em)(?=\s|$)|[()]/)[0].split(/\s+/).filter(Boolean), i = w.findIndex(x => ONDE.test(x)), n = i < 0 ? w.length : i;
      const onde = i < 0 ? '' : w.slice(i, i + 8).join(' ').replace(/\s+(?:no|na|nos|nas|ao|à|do|da|dos|das|para|entre|até|sobre|de|o|a|os|as)$/, '');
      return [{ nome, obj: nome === 'Registro' && /produtos/.test(m[0]) ? 'produtos' : w.slice(0, Math.min(n, 4)).join(' '), onde, move: !!move }];
    }
    return [];
  });
}
const LUGAR = [['prateleiras ou estoque', 'na prateleira'], ['bancada ou balcão', 'na bancada'], ['veículo', 'junto ao veículo']];
export function descreverFoto(fatos, { texto = '', textos = [], area = '', itens = [] } = {}) {
  if (!fatos) return itens.length ? ('Vista do posto sem pessoa: ' + eLista(itens)).slice(0, 150) : 'Vista geral do posto, sem pessoa';
  const anda = fatos.posicao === 'andando', l = acoesDe(texto), p = PADRAO[funcaoTipica(textos, area)?.nome];
  const a = (anda && l.find(x => x.nome === 'Transporte')) || l.find(x => x.nome !== 'Transporte') || l[0] || (p && { nome: p[0], obj: p[1], onde: '', move: !!p[2] });
  const obj = a?.obj || l.find(x => x.obj)?.obj || (fatos.carga > 0 ? 'carga' : ''), de = obj ? ' de ' + obj : '', leva = anda && a?.move, meio = leva && texto.match(MEIO);
  const acao = !a ? (fatos.carga > 0 ? 'Manuseio de carga' : 'Atividade no posto de trabalho') : leva ? 'Transporte' + (de || ' de carga') + (meio ? ' com ' + meio[0].toLowerCase() : '') : a.nome + de;
  const onde = leva && a.nome !== 'Transporte' ? '' : LUGAR.find(([k]) => itens.includes(k))?.[1] || a?.onde || '';
  return (acao + (onde ? ' ' + onde : '')).slice(0, 150);
}

// ---------- Ferramentas indicadas para cada foto ----------
// Pelo que a foto mostra (postura, carga, repetição, mãos, objetos) e pela tarefa descrita. Proposta a conferir pela ergonomista;
// todas as ferramentas continuam à mão. Devolve [chave, motivo], da mais para a menos importante, no máximo 4.
const COMPUTADOR = /monitor|tela|teclado|mouse|notebook|computador/i, EMPURRA = /\b(carrinhos?|paleteiras?|transpaleteiras?|empurr\w*|pux\w*|gaiolas?|rolltainers?)\b/i;
export function indicarFerramentas(fatos, { texto = '', itens = [], area = '' } = {}) {
  const f = fatos || {}, l = [], poe = (k, porque) => { if (!l.some(([x]) => x === k)) l.push([k, porque]); };
  const t = String(texto || ''), pc = itens.some(i => COMPUTADOR.test(i)) || /\b(computador|monitor|teclado|digita\w*)\b/i.test(t), sim = k => f[k] === 'sim';
  const kg = typeof f.carga === 'number' ? f.carga : null, kgTxt = kg == null ? '' : ' de ' + String(kg).replace('.', ',') + ' kg';
  const medida = ['tronco', 'braco', 'pescoco', 'posicao'].some(k => f[k] != null), sentado = f.posicao === 'sentado';
  if (sentado && (pc || ['escritorio', 'tele'].includes(area))) poe('rosa', 'Posto sentado com computador: cadeira, monitor, mouse e teclado.');
  if (medida) {
    const bracos = (f.braco ?? 0) >= 45 || ['um', 'dois'].includes(f.bracos_altura);
    if (sentado || (bracos && [undefined, 'duas'].includes(f.posicao) && (f.tronco ?? 0) <= 20)) poe('RULA', 'Exigência concentrada no pescoço, nos ombros e nos braços.');
    if (!sentado || !l.length) poe('REBA', 'Postura do corpo inteiro: tronco, pescoço, pernas e braços.');
  }
  if (kg >= 3 && ['duas', 'uma'].includes(f.posicao)) poe('niosh', 'Levantamento de carga' + kgTxt + ', em pé.');
  if (kg >= 3) poe('kim_lhc', (f.posicao === 'andando' ? 'Transporte manual de carga' : 'Movimentação manual de carga') + kgTxt + '.');
  if (EMPURRA.test(t)) poe('kim_pp', 'A tarefa cita carrinho, paleteira, empurrar ou puxar.');
  const regioes = [(f.pescoco ?? 0) > 20 && 'pescoço', ((f.braco ?? 0) >= 60 || ['um', 'dois'].includes(f.bracos_altura)) && 'ombros', (f.tronco ?? 0) > 20 && 'tronco', (sim('forca_repetida') || f.punho === 'mais15') && 'mãos'].filter(Boolean);
  if (regioes.length && (sim('estatico') || sim('forca_repetida') || regioes.length >= 2)) poe('rodgers', 'Esforço mantido ou repetido: ' + regioes.join(', ') + '.');
  const rep = sim('repeticao') || sim('repeticao_curta');
  if (rep && (f.punho === 'mais15' || sim('punho_desviado') || sim('forca_repetida') || ['ruim', 'inaceitavel'].includes(f.pega))) poe('strain', 'Esforço repetido de mão e punho.');
  if (rep) poe('ocra', 'Movimentos repetitivos dos membros superiores.');
  if (rep && !(kg >= 3)) poe('kim_mho', 'Operação manual repetitiva com peças leves.');
  if (EMPURRA.test(t)) poe('liberty', 'Quando houver medida de força com dinamômetro.');
  return l.slice(0, 4);
}

// ---------- Ferramentas de cada foto: o que dá para pré-preencher sem IA ----------
// Só o que a foto mede (o tronco) e o padrão prudente para o sexo do grupo. O resto fica para quem avalia ou para a IA.
// { campo: { valor, porque } }, só para os campos que a ferramenta tem.
export function estimarExtras(campos = [], fatos = {}) {
  const r = {}, f = fatos || {}, tem = id => campos.find(c => c.id === id), t = f.tronco, gira = f.tronco_torcido === 'sim', acima = alto(f);
  if (tem('sexo')?.opcoes?.some(([v, x]) => v === '2' && /homens e mulheres/i.test(x))) r.sexo = { valor: '2', porque: 'Sem o grupo informado: calcula para os dois e vale o mais exigente.' };
  const post = tem('postura'), ops = (post?.opcoes || []).filter(([v]) => v !== '');
  if (ops.length === 4 && num(t)) {
    const ft = Math.abs(t), graus = Math.round(ft) + '°', de = ' (' + graus + (gira ? ', com rotação' : '') + ').';
    // KIM de cargas: a 3ª opção fala de carga acima do ombro. KIM de empurrar e puxar: a 3ª é corpo baixo.
    if (/acima da altura do ombro/.test(ops[2][1])) {
      const v = ft > 60 && gira ? '3' : ft > 60 || acima ? '2' : ft > 20 || gira ? '1' : '0';
      r.postura = { valor: v, porque: v === '2' && ft <= 60 ? 'Braço acima do ombro na foto.' : 'Pelo tronco medido na foto' + de };
    } else if (/Corpo baixo/.test(ops[2][1])) r.postura = { valor: ft > 60 && gira ? '3' : ft > 60 ? '2' : ft > 20 || gira ? '1' : '0', porque: 'Pelo tronco medido na foto' + de };
  }
  return r;
}
