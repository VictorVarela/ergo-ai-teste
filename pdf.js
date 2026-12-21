// PDF do teste, escrito à mão para não depender de biblioteca. Toda página sai marcada como sem validade.
const W = 595.28, H = 841.89, M = 51, BASE = 51, TOPO = H - 62, L = W - 2 * M;
const ROXO = '0.196 0.114 0.439', TEXTO = '0.11 0.094 0.188', SEC = '0.357 0.337 0.439';
const CP = { '€': 128, '‚': 130, '„': 132, '…': 133, '‘': 145, '’': 146, '“': 147, '”': 148, '•': 149, '–': 45, '—': 45, '™': 153 };
const limpar = s => String(s ?? '').replace(/≈ ?/g, 'cerca de ').replace(/\r/g, '');
const bytes1252 = s => [...s].map(c => { const n = CP[c] ?? c.codePointAt(0); return String.fromCharCode(n < 256 ? n : 63); }).join('');
const texto = s => '(' + bytes1252(s).replace(/[\\()]/g, '\\$&') + ')';
const regua = document.createElement('canvas').getContext('2d');
const largura = (s, tam, neg) => { regua.font = (neg ? 'bold ' : '') + '100px Helvetica, Arial, sans-serif'; return regua.measureText(s).width * tam / 100; };
function quebrar(s, larg, tam, neg) {
  const linhas = [];
  for (const par of limpar(s).split('\n')) {
    let atual = '';
    for (let p of par.split(/\s+/)) {
      while (largura(p, tam, neg) > larg && p.length > 1) { let n = p.length - 1; while (n > 1 && largura(p.slice(0, n), tam, neg) > larg) n--; if (atual) { linhas.push(atual); atual = ''; } linhas.push(p.slice(0, n)); p = p.slice(n); }
      const junto = atual ? atual + ' ' + p : p;
      if (largura(junto, tam, neg) <= larg) atual = junto; else { linhas.push(atual); atual = p; }
    }
    linhas.push(atual);
  }
  return linhas;
}
// p: pedido da tela; principal: {jpeg, w, h} ou null; fotos e momentos: [{jpeg, w, h, legenda}], jpeg em Uint8Array
export function gerar(p, principal, fotos, momentos = []) {
  const paginas = [], imagens = []; let y;
  const op = s => { paginas.at(-1).ops.push(s); };
  const escreve = (s, x, yy, tam = 9, neg = false, cor = TEXTO) => op(`BT /F${neg ? 2 : 1} ${tam} Tf ${cor} rg ${x.toFixed(2)} ${yy.toFixed(2)} Td ${texto(s)} Tj ET`);
  const nova = () => {
    paginas.push({ ops: [], imgs: new Set() }); const n = paginas.length, a = 55 * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), m = 'TESTE - SEM VALIDADE', l = largura(m, 46, true);
    op(`q 0.914 0.898 0.949 rg BT /F2 46 Tf ${c.toFixed(4)} ${s.toFixed(4)} ${(-s).toFixed(4)} ${c.toFixed(4)} ${(W / 2 - c * l / 2).toFixed(2)} ${(H / 2 - s * l / 2).toFixed(2)} Tm ${texto(m)} Tj ET Q`);
    op(`${ROXO} rg 0 ${H - 40} ${W} 40 re f`); escreve('Análise Biomecânica - versão de teste', M, H - 25, 11, true, '1 1 1');
    escreve('Teste sem validade técnica ou legal. Não usar como AEP, AET ou laudo.', M, 25, 8, false, SEC); const pg = 'Página ' + n; escreve(pg, W - M - largura(pg, 8), 25, 8, false, SEC); y = TOPO;
  };
  const cabe = alt => { if (y - alt < BASE) nova(); };
  const par = (s, tam = 9, neg = false, cor = TEXTO, entre = tam * 1.35) => { for (const l of quebrar(s, L, tam, neg)) { cabe(entre); y -= entre; escreve(l, M, y + 3, tam, neg, cor); } };
  const titulo = (s, reserva = 70) => { cabe(reserva); y -= 14; par(s, 13, true, ROXO, 17); y -= 5; };
  const linhaTabela = (cels, ls, fundo, repetir) => {
    const qs = cels.map((c, i) => quebrar(c, ls[i] - 8, 9, false)), n = Math.max(...qs.map(q => q.length));
    for (let k = 0; k < n;) {
      let cab = Math.floor((y - BASE - 8) / 12); if (cab < Math.min(n - k, 4)) { nova(); repetir?.(); cab = Math.floor((y - BASE - 8) / 12); }
      const q = Math.min(cab, n - k), alt = q * 12 + 8; if (fundo) op(`0.945 0.933 0.973 rg ${M} ${(y - alt).toFixed(2)} ${L.toFixed(2)} ${alt} re f`);
      let x = M; qs.forEach((l, i) => { l.slice(k, k + q).forEach((t, j) => t && escreve(t, x + 4, y - 13 - j * 12)); x += ls[i]; });
      y -= alt; op(`0.89 0.88 0.925 RG 0.5 w ${M} ${y.toFixed(2)} m ${(M + L).toFixed(2)} ${y.toFixed(2)} l S`); k += q;
    }
  };
  const pares = (t, linhas) => { if (!linhas?.length) return; titulo(t); for (const x of linhas) linhaTabela([x.rotulo, x.valor || 'Não informado'], [170, L - 170]); };
  const tabela = (cab, linhas, ls) => { const faz = () => linhaTabela(cab, ls, true); faz(); for (const l of linhas) linhaTabela(l, ls, false, faz); };
  const imagem = (im, x, alto, w, h) => { let n = imagens.indexOf(im); if (n < 0) n = imagens.push(im) - 1; paginas.at(-1).imgs.add(n); op(`q ${w.toFixed(2)} 0 0 ${h.toFixed(2)} ${x.toFixed(2)} ${(alto - h).toFixed(2)} cm /I${n} Do Q`); };

  const grade = (ims, legenda, cols, altMax) => {
    const c = L / cols;
    for (let i = 0; i < ims.length; i += cols) {
      const fila = ims.slice(i, i + cols).map((im, j) => { const f = Math.min((c - 14) / im.w, altMax / im.h); return { im, w: im.w * f, h: im.h * f, l: quebrar(legenda(im, i + j), c - 14, 9) }; });
      const alt = Math.max(...fila.map(q => q.h + 6 + q.l.length * 12)) + 10; cabe(alt);
      fila.forEach((q, j) => { imagem(q.im, M + j * c + 4, y, q.w, q.h); q.l.forEach((t, k) => escreve(t, M + j * c + 4, y - q.h - 12 - k * 12)); }); y -= alt;
    }
  };

  nova(); par('Minuta de Avaliação Ergonômica Preliminar', 20, true, ROXO, 26); y -= 4;
  const d = new Date(), z = n => String(n).padStart(2, '0');
  par(`Gerada em ${z(d.getDate())}/${z(d.getMonth() + 1)}/${d.getFullYear()} às ${z(d.getHours())}:${z(d.getMinutes())}. As tabelas dos métodos não foram conferidas por ergonomista, e os ângulos por vídeo não foram validados.`);
  pares('Identificação', p.identificacao);
  if (principal) { const f = Math.min(255 / principal.w, 270 / principal.h), w = principal.w * f, h = principal.h * f; titulo('Momento avaliado', h + 45); imagem(principal, (W - w) / 2, y, w, h); y -= h + 6; }
  const sg = p.segmentos;
  if (sg?.linhas?.length) {
    titulo('Exposição por segmento do corpo, no vídeo', 110); par(sg.nota, 8, false, SEC); y -= 4;
    tabela(['Segmento', 'Faixa', 'Do tempo', 'Frequência', 'Duração', 'Maior seguida'], sg.linhas, [60, 150, 58, 115, 50, L - 433]);
    if (momentos.length) { titulo('Piores momentos do vídeo', 200); grade(momentos, im => im.legenda, 3, 150); }
  }
  const av = p.avaliacao;
  if (av) {
    titulo('Avaliação do posto'); for (const t of av.conclusao) { par(t, 10); y -= 3; } par(av.aviso, 8, false, SEC);
    if (av.fazer.length) { titulo('O que fazer'); tabela(['Quando', 'Ação', 'Por quê'], av.fazer.map(x => [x.quando, x.oque, x.porque]), [80, 250, L - 330]); }
    titulo('NR-17, item por item'); tabela(['Item', 'Situação', 'O que foi encontrado', 'O que fazer'], av.nr17.map(l => [l.item + ' ' + l.titulo, l.situacao, l.achados.join('\n'), l.acao || 'Nada por enquanto']), [85, 80, 190, L - 355]);
  }
  const cp = p.comparacao;
  if (cp) {
    titulo('Antes e depois do mesmo posto', 110); par(cp.resumo, 10); if (cp.nota) { y -= 3; par('O que mudou no posto: ' + cp.nota, 10); } y -= 6;
    if (cp.imagens.length) grade(cp.imagens.map(i => ({ ...i, jpeg: Uint8Array.from(atob(i.jpeg), c => c.charCodeAt(0)) })), im => im.legenda, 2, 210);
    if (cp.linhas.length) tabela(['Item', 'Antes', 'Depois', 'Resultado'], cp.linhas, [110, 130, 130, L - 370]);
    if (cp.mudou.length) { titulo('Respostas que mudaram'); tabela(['Resposta', 'Antes', 'Depois'], cp.mudou, [190, 150, L - 340]); }
    y -= 4; for (const t of cp.avisos) par('• ' + t, 8, false, SEC);
  }
  const ia = p.ia;
  if (ia) {
    titulo('Parecer dos agentes de IA');
    par('Escrito pela IA ' + ia.modelo + ' (Anthropic) a partir dos dados deste relatório, sem as fotos. Um segundo agente conferiu e corrigiu o primeiro. Ninguém revisou: precisa ser conferido por profissional.', 8, false, SEC);
    if (ia.resumo) { y -= 3; par(ia.resumo, 10); }
    if (ia.ergonomia.length) { titulo('Análise ergonômica, segundo a IA'); for (const x of ia.ergonomia) par('• ' + x); }
    if (ia.nr17.length) { titulo('NR-17, segundo a IA'); tabela(['Item', 'Situação', 'Comentário'], ia.nr17.map(x => [x.item, x.situacao, x.comentario]), [80, 95, L - 175]); }
    if (ia.recomendacoes.length) { titulo('Recomendações da IA'); tabela(['Prioridade', 'Ação', 'Por quê'], ia.recomendacoes.map(x => [x.prioridade, x.acao, x.motivo]), [75, 230, L - 305]); }
    if (ia.correcoes.length) { titulo('O que o agente crítico corrigiu'); for (const x of ia.correcoes) par('• ' + x); }
    if (ia.limites.length) { titulo('Limites apontados pela IA'); for (const x of ia.limites) par('• ' + x); }
  } else if (p.iaErro) { titulo('Parecer dos agentes de IA'); par('Não foi possível obter o parecer: ' + p.iaErro + ' O restante do relatório não depende dele.', 10); }
  titulo('Riscos e plano de ação');
  // A matriz é opcional: as duas colunas só saem quando alguém classificou pelo menos um risco.
  const mat = (p.fatores || []).some(x => x.severidade), soMat = l => l.filter((_, i) => mat || (i !== 1 && i !== 2));
  if (p.fatores?.length) tabela(soMat(['Fator', 'Severidade x probabilidade', 'Nível', 'Ação', 'Responsável e prazo']), p.fatores.map(x => soMat([`${x.fator}\nOrigem: ${x.origem}`, x.severidade ? `${x.severidade} x ${x.probabilidade || 'a definir'}` : 'Não classificado', x.severidade ? x.nivel || 'A definir' : '', x.acao || 'A definir', `${x.responsavel || 'A definir'}\n${x.prazo || 'Sem prazo'}`])), mat ? [136, 85, 57, 125, L - 403] : [190, 190, L - 380]);
  else par('Nenhum fator registrado neste teste. Isso não significa ausência de risco.', 10);
  if (p.limitacoes?.length) { titulo('Limitações'); for (const x of p.limitacoes) par('• ' + x); }

  nova(); par('Anexo: dados usados', 16, true, ROXO, 22);
  if (fotos?.length) {
    titulo('Fotos do posto de trabalho', 240); grade(fotos, (im, i) => `Foto ${p.fotos?.[i]?.n || i + 1}. ${im.legenda || ''}`.trim(), 2, 176);
  }
  pares('Postura em cada foto', p.posturas); pares('Ângulos estimados', p.angulos);
  if (p.metodos?.length) { titulo('Métodos (não conferidos)'); tabela(['Método', 'Escore', 'Leitura', 'Faltou informar'], p.metodos.map(m => [m.nome, m.escore, m.leitura, m.faltam.join(', ') || 'Nada']), [57, 85, 158, L - 300]); }
  const ex = p.explicacao;
  if (ex?.resumo?.length) { titulo('Por que deu esse resultado'); for (const t of ex.resumo) par('• ' + t); }
  for (const t of ex?.tabelas || []) { titulo(t.titulo, 90); if (t.nota) { par(t.nota, 8, false, SEC); y -= 4; } tabela(t.cab, t.linhas, [105, 190, 110, L - 405]); }
  pares('Respostas usadas nos métodos', p.respostas); pares('Questionário do posto e itens da NR-17', p.checklist); pares('Escuta dos trabalhadores e fatores psicossociais', p.escuta);
  // ---------- Montagem do arquivo ----------
  const bin = s => Uint8Array.from(s, c => c.charCodeAt(0)), partes = [], pos = []; let tam = 0;
  const poe = x => { const b = typeof x === 'string' ? bin(x) : x; partes.push(b); tam += b.length; };
  const objeto = (n, cab, fluxo) => { pos[n] = tam; poe(`${n} 0 obj\n${cab}\n`); if (fluxo) { poe('stream\n'); poe(fluxo); poe('\nendstream\n'); } poe('endobj\n'); };
  const im0 = 5, pg0 = im0 + imagens.length, total = pg0 + paginas.length * 2;
  poe('%PDF-1.4\n%\xe2\xe3\xcf\xd3\n');
  objeto(1, '<< /Type /Catalog /Pages 2 0 R >>'); objeto(2, `<< /Type /Pages /Count ${paginas.length} /Kids [${paginas.map((_, i) => `${pg0 + i * 2} 0 R`).join(' ')}] >>`);
  objeto(3, '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>'); objeto(4, '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>');
  imagens.forEach((im, i) => objeto(im0 + i, `<< /Type /XObject /Subtype /Image /Width ${im.w} /Height ${im.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${im.jpeg.length} >>`, im.jpeg));
  paginas.forEach((pg, i) => {
    const n = pg0 + i * 2, fluxo = bin(pg.ops.join('\n'));
    objeto(n, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W} ${H}] /Contents ${n + 1} 0 R /Resources << /Font << /F1 3 0 R /F2 4 0 R >> /XObject << ${[...pg.imgs].map(k => `/I${k} ${im0 + k} 0 R`).join(' ')} >> >> >>`);
    objeto(n + 1, `<< /Length ${fluxo.length} >>`, fluxo);
  });
  const xref = tam; poe(`xref\n0 ${total}\n0000000000 65535 f \n` + Array.from({ length: total - 1 }, (_, i) => String(pos[i + 1]).padStart(10, '0') + ' 00000 n \n').join('') + `trailer\n<< /Size ${total} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
  return new Blob(partes, { type: 'application/pdf' });
}
