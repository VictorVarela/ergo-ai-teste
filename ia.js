// Parecer dos agentes de IA (Claude). TESTE, sem validade. Chamado direto do aparelho, com a chave que a pessoa guardou nele.
// Dois agentes: a equipe (ergonomista e normas) escreve; o crítico confere contra os dados e corrige. Nada de foto.
export const MODELO = 'claude-opus-5-5';
const API = 'https://api.anthropic.com/v1/messages';
const SIT = ['Não atende', 'Atende parcialmente', 'Indício de não atender', 'Falta verificar', 'Atende, segundo quem avaliou', 'Não se aplica'];
const texto = { type: 'string' }, lista = { type: 'array', items: texto };
const obj = (props) => ({ type: 'object', additionalProperties: false, required: Object.keys(props), properties: props });
const PARECER = {
  resumo: texto,
  ergonomia: lista,
  nr17: { type: 'array', items: obj({ item: texto, situacao: { type: 'string', enum: SIT }, comentario: texto }) },
  recomendacoes: { type: 'array', items: obj({ prioridade: { type: 'string', enum: ['Imediata', 'Curto prazo', 'Médio prazo'] }, acao: texto, motivo: texto }) },
  limites: lista,
};
export const ESQUEMA = obj(PARECER), ESQUEMA_CRITICO = obj({ ...PARECER, correcoes: lista });

const NORMAS = `Itens da NR-17 que você pode citar (conferidos pela equipe do projeto; não cite outros números de item):
- 17.3.1: avaliação ergonômica preliminar (AEP) obrigatória. 17.3.2: AET quando a) é preciso avaliação mais aprofundada; b) ações inadequadas ou insuficientes; c) sugerida pelo PCMSO; d) acidente ou doença ligados às condições de trabalho. 17.3.8: os trabalhadores devem ser ouvidos.
- 17.4.3.1, 17.4.3.1.1 e 17.4.3.2: medidas de organização, alternância de posturas, pausas (pausa fora do posto).
- 17.5.2.1: proibido levantamento não eventual de cargas com alcance horizontal acima de 60 cm. 17.5.3: empurrar e puxar.
- 17.6: mobiliário e postos; 17.6.7: assento para descanso em trabalho em pé.
- 17.7: máquinas, equipamentos e ferramentas.
- 17.8.3 (iluminação, NHO 11); 17.8.4.1.2 (ruído até 65 dB(A)) e 17.8.4.2 (18 a 25 °C), onde o trabalho exige atenção constante.
- Anexo I (checkout) e Anexo II (teleatendimento), só se o tipo de trabalho for esse.
- NR-1, 1.5.3.1.4: fatores psicossociais no inventário de riscos.`;
const REGRAS = `Regras que não podem ser quebradas:
- Use só os dados recebidos. Não invente medidas, pesos, tempos nem respostas. Se falta dado, diga "Falta verificar".
- Nunca declare que atende a pausas ou jornada sem registro de ponto ou de sistema nos dados.
- Luz, ruído e temperatura nunca saem da imagem: só de medida informada.
- Nunca conclua que atende só pela imagem. "Atende, segundo quem avaliou" só quando quem avaliou respondeu "Atende" e nada nos dados contradiz.
- A AET é sugestão; a decisão é do profissional.
- Os escores (RULA, REBA, OWAS, NIOSH, Moore & Garg (Strain Index), ROSA) não foram conferidos por ergonomista. É um teste sem validade técnica ou legal.
- Escreva em português do Brasil simples, frases curtas, sem jargão sem explicação.`;
const EQUIPE = `Vocês são uma equipe de dois especialistas avaliando um posto de trabalho no Brasil: um ergonomista e um especialista em normas de segurança e saúde no trabalho. Recebem os dados que um aplicativo mediu (ângulos estimados por visão computacional, escores de métodos ergonômicos, respostas de quem avaliou e uma avaliação por regras).
Escrevam o parecer: resumo de 3 a 5 frases; análise ergonômica (quais posturas e fatores têm maior risco e por quê, o que os métodos dizem e onde discordam); a NR-17 item por item; recomendações em ordem de prioridade, concretas e viáveis no posto; e os limites desta avaliação.
${NORMAS}
${REGRAS}`;
const CRITICO = `Você é um revisor crítico e rigoroso de pareceres ergonômicos no Brasil. Recebe os dados do posto e o rascunho de parecer de outra equipe.
Confira cada afirmação contra os dados. Corrija o que não tem base nos dados, o que cita item de norma fora da lista, o que conclui "atende" sem resposta de quem avaliou, e recomendação vaga ou inviável. Mantenha o que está certo.
Devolva o parecer final já corrigido e, em "correcoes", uma frase por correção feita (lista vazia se nada mudou).
${NORMAS}
${REGRAS}`;

export async function chamar({ chave, sistema, conteudo, esquema, fetch, tempo }) {
  let r;
  try {
    r = await fetch(API, { method: 'POST', signal: AbortSignal.timeout(tempo),
      headers: { 'content-type': 'application/json', 'x-api-key': chave, 'anthropic-version': '2026-10-21', 'anthropic-beta': 'server-side-fallback-2026-07-01', 'anthropic-dangerous-direct-browser-access': 'true' },
      body: JSON.stringify({ model: MODELO, max_tokens: 16000, system: sistema, messages: [{ role: 'user', content: conteudo }],
        output_config: { effort: 'medium', format: { type: 'json_schema', schema: esquema } }, fallbacks: 'default' }) });
  } catch (e) { throw new Error(e?.name === 'TimeoutError' ? 'a IA demorou demais. Tente de novo.' : 'sem conexão com a IA. Confira a internet.'); }
  if (!r.ok) {
    const msg = (await r.json().catch(() => ({})))?.error?.message || '';
    throw new Error(r.status === 401 ? 'a chave não foi aceita. Confira se copiou inteira.' : r.status === 403 ? 'a chave não tem permissão para usar este modelo.'
      : r.status === 429 ? 'limite de uso atingido. Espere um pouco ou aumente o limite na conta.' : /credit|balance/i.test(msg) ? 'a conta da API está sem crédito.'
      : r.status >= 500 ? 'a IA está fora do ar ou sobrecarregada. Tente de novo em instantes.' : 'a IA recusou o pedido (' + r.status + ').');
  }
  const j = await r.json();
  if (j.stop_reason === 'refusal') throw new Error('a IA se recusou a responder.');
  if (j.stop_reason === 'max_tokens') throw new Error('a resposta da IA veio cortada.');
  const t = (j.content || []).filter(b => b.type === 'text').map(b => b.text).join('');
  try { return { dados: JSON.parse(t), modelo: j.model || MODELO }; } catch { throw new Error('a resposta da IA veio num formato inesperado.'); }
}

// Garante a forma esperada, mesmo se a resposta vier incompleta.
export function arrumar(p) {
  const l = v => (Array.isArray(v) ? v.filter(x => x != null) : []), s = v => (typeof v === 'string' ? v.trim() : '');
  return { resumo: s(p?.resumo), ergonomia: l(p?.ergonomia).map(s).filter(Boolean),
    nr17: l(p?.nr17).map(x => ({ item: s(x.item), situacao: SIT.includes(x.situacao) ? x.situacao : 'Falta verificar', comentario: s(x.comentario) })).filter(x => x.item),
    recomendacoes: l(p?.recomendacoes).map(x => ({ prioridade: s(x.prioridade) || 'Curto prazo', acao: s(x.acao), motivo: s(x.motivo) })).filter(x => x.acao),
    limites: l(p?.limites).map(s).filter(Boolean), correcoes: l(p?.correcoes).map(s).filter(Boolean) };
}

export async function pedirParecer({ chave, dados, fetch = globalThis.fetch, aoAvancar = () => {}, tempo = 150000 }) {
  if (!chave?.trim()) throw new Error('falta a chave da IA.');
  const json = JSON.stringify(dados, null, 1), k = chave.trim();
  aoAvancar('A equipe de IA está analisando o posto…');
  const a = await chamar({ chave: k, sistema: EQUIPE, conteudo: 'Dados do posto (JSON):\n' + json, esquema: ESQUEMA, fetch, tempo });
  aoAvancar('O agente crítico está conferindo o parecer…');
  const b = await chamar({ chave: k, sistema: CRITICO, conteudo: 'Dados do posto (JSON):\n' + json + '\n\nRascunho do parecer (JSON):\n' + JSON.stringify(a.dados), esquema: ESQUEMA_CRITICO, fetch, tempo });
  return { ...arrumar(b.dados), modelo: b.modelo, rascunhoCorrigido: true };
}
