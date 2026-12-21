// Excel (.xlsx) e Word (.docx) montados no aparelho, sem biblioteca: são pacotes ZIP de XML. TESTE, sem validade.
// Mesmo desenho de servidor-postura/documentos.py: sugeridos em amarelo, listas suspensas do modelo dela, plano de ação na AET.
import { A_PREENCHER, AVISO, COR_RISCO, PLANO, blocos, c, planoDeAcao } from './aep.js';
import { LISTAS } from './listas.js';

// ---------- ZIP (sem compressão) ----------
const CRC = new Uint32Array(256).map((_, n) => { let x = n; for (let k = 0; k < 8; k++) x = x & 1 ? 0xEDB88320 ^ (x >>> 1) : x >>> 1; return x >>> 0; });
const crc32 = b => { let x = 0xFFFFFFFF; for (const v of b) x = CRC[(x ^ v) & 255] ^ (x >>> 8); return (x ^ 0xFFFFFFFF) >>> 0; };
export function zip(arquivos) {
  const enc = new TextEncoder(), partes = [], centrais = []; let pos = 0;
  for (const [nome, conteudo] of arquivos) {
    const n = enc.encode(nome), d = typeof conteudo === 'string' ? enc.encode(conteudo) : conteudo, crc = crc32(d);
    const loc = new DataView(new ArrayBuffer(30));
    [[0, 0x04034b50, 4], [4, 20, 2], [6, 0x0800, 2], [8, 0, 2], [10, 0, 2], [12, 0x21, 2], [14, crc, 4], [18, d.length, 4], [22, d.length, 4], [26, n.length, 2], [28, 0, 2]]
      .forEach(([o, v, t]) => (t === 4 ? loc.setUint32(o, v, true) : loc.setUint16(o, v, true)));
    const cen = new DataView(new ArrayBuffer(46));
    [[0, 0x02014b50, 4], [4, 20, 2], [6, 20, 2], [8, 0x0800, 2], [10, 0, 2], [12, 0, 2], [14, 0x21, 2], [16, crc, 4], [20, d.length, 4], [24, d.length, 4], [28, n.length, 2], [42, pos, 4]]
      .forEach(([o, v, t]) => (t === 4 ? cen.setUint32(o, v, true) : cen.setUint16(o, v, true)));
    partes.push(new Uint8Array(loc.buffer), n, d); centrais.push(new Uint8Array(cen.buffer), n); pos += 30 + n.length + d.length;
  }
  const tam = centrais.reduce((t, x) => t + x.length, 0), fim = new DataView(new ArrayBuffer(22));
  [[0, 0x06054b50, 4], [8, arquivos.length, 2], [10, arquivos.length, 2], [12, tam, 4], [16, pos, 4]].forEach(([o, v, t]) => (t === 4 ? fim.setUint32(o, v, true) : fim.setUint16(o, v, true)));
  const tudo = [...partes, ...centrais, new Uint8Array(fim.buffer)], saida = new Uint8Array(tudo.reduce((t, x) => t + x.length, 0)); let i = 0;
  for (const x of tudo) { saida.set(x, i); i += x.length; }
  return saida;
}
const esc = t => String(t ?? '').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const XML = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';
const ROXO = '3A1F78', AMARELO = 'FFF2B3', CINZA = '8A8699';

// ---------- Excel ----------
const col = n => { let s = ''; for (n++; n > 0; n = Math.floor((n - 1) / 26)) s = String.fromCharCode(65 + ((n - 1) % 26)) + s; return s; };
const nomeAba = t => String(t).replace(/[\[\]:*?/\\]/g, ' ').slice(0, 31) || 'AEP';
function estilos() {
  const fontes = ['<font><sz val="11"/><name val="Abadi"/></font>'], fundos = ['<fill><patternFill patternType="none"/></fill>', '<fill><patternFill patternType="gray125"/></fill>'];
  const bordas = ['<border><left/><right/><top/><bottom/><diagonal/></border>', '<border>' + ['left', 'right', 'top', 'bottom'].map(l => `<${l} style="thin"><color rgb="FFD9D6E3"/></${l}>`).join('') + '<diagonal/></border>'];
  const xfs = ['<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>'], mapa = new Map();
  const id = (arr, x) => { let i = arr.indexOf(x); if (i < 0) { arr.push(x); i = arr.length - 1; } return i; };
  return {
    // e = { negrito, italico, tam, cor, fundo, borda, quebra }
    de(e = {}) {
      const k = JSON.stringify(e); if (mapa.has(k)) return mapa.get(k);
      const f = id(fontes, `<font>${e.negrito ? '<b/>' : ''}${e.italico ? '<i/>' : ''}<sz val="${e.tam || 11}"/>${e.cor ? `<color rgb="FF${e.cor}"/>` : ''}<name val="Abadi"/></font>`);
      const p = e.fundo ? id(fundos, `<fill><patternFill patternType="solid"><fgColor rgb="FF${e.fundo}"/><bgColor indexed="64"/></patternFill></fill>`) : 0;
      xfs.push(`<xf numFmtId="0" fontId="${f}" fillId="${p}" borderId="${e.borda ? 1 : 0}" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1">${e.quebra ? '<alignment vertical="top" wrapText="1"/>' : ''}</xf>`);
      mapa.set(k, xfs.length - 1); return xfs.length - 1;
    },
    xml: () => XML + '<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">'
      + `<fonts count="${fontes.length}">${fontes.join('')}</fonts><fills count="${fundos.length}">${fundos.join('')}</fills><borders count="${bordas.length}">${bordas.join('')}</borders>`
      + '<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>'
      + `<cellXfs count="${xfs.length}">${xfs.join('')}</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`,
  };
}
// Uma planilha: células por linha, mesclagens, larguras, alturas, painel congelado e validações (listas).
function planilha() {
  const linhas = new Map(), alturas = new Map(), mescla = [], valid = new Map(), imgs = [];
  return {
    imgs,
    imagem(l, cc, i, w, h) { imgs.push({ l, cc, i, w, h }); this.altura(l, Math.round(h * 0.75) + 6); },
    cel(l, cc, texto, st) { if (!linhas.has(l)) linhas.set(l, new Map()); linhas.get(l).set(cc, { texto, st }); },
    altura(l, h) { alturas.set(l, Math.min(409, Math.max(alturas.get(l) || 0, h))); } /* 409: o máximo do Excel */,
    mesclar(l, c1, c2) { mescla.push(`${col(c1 - 1)}${l}:${col(c2 - 1)}${l}`); },
    validar(nome, ref) { if (!valid.has(nome)) valid.set(nome, []); valid.get(nome).push(ref); },
    xml({ larguras, congelar, deitada = false }) {
      const rows = [...linhas.keys(), ...alturas.keys()].filter((x, i, a) => a.indexOf(x) === i).sort((a, b) => a - b).map(l => {
        const cs = [...(linhas.get(l) || new Map())].sort((a, b) => a[0] - b[0]).map(([cc, { texto, st }]) => {
          const r = `${col(cc - 1)}${l}`; return texto === '' || texto == null ? `<c r="${r}" s="${st}"/>` : `<c r="${r}" s="${st}" t="inlineStr"><is><t xml:space="preserve">${esc(texto)}</t></is></c>`;
        }).join('');
        return `<row r="${l}"${alturas.has(l) ? ` ht="${alturas.get(l)}" customHeight="1"` : ''}>${cs}</row>`;
      }).join('');
      const [cc, ll] = congelar || [0, 0], painel = !congelar ? '' : `<pane${cc ? ` xSplit="${cc}"` : ''} ySplit="${ll}" topLeftCell="${col(cc)}${ll + 1}" activePane="${cc ? 'bottomRight' : 'bottomLeft'}" state="frozen"/>`;
      return XML + '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">'
        + '<sheetPr><pageSetUpPr fitToPage="1"/></sheetPr>' + `<sheetViews><sheetView workbookViewId="0">${painel}</sheetView></sheetViews><sheetFormatPr defaultRowHeight="15"/>`
        + (larguras ? `<cols>${larguras.map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`).join('')}</cols>` : '')
        + `<sheetData>${rows}</sheetData>`
        + (mescla.length ? `<mergeCells count="${mescla.length}">${mescla.map(m => `<mergeCell ref="${m}"/>`).join('')}</mergeCells>` : '')
        + (valid.size ? `<dataValidations count="${valid.size}">${[...valid].map(([n, refs]) => `<dataValidation type="list" allowBlank="1" showErrorMessage="1" sqref="${refs.join(' ')}"><formula1>${n}</formula1></dataValidation>`).join('')}</dataValidations>` : '')
        + '<pageMargins left="0.7" right="0.7" top="0.75" bottom="0.75" header="0.3" footer="0.3"/>' + `<pageSetup paperSize="9" orientation="${deitada ? 'landscape' : 'portrait'}" fitToWidth="1" fitToHeight="0"/>${imgs.length ? '<drawing r:id="rId1"/>' : ''}</worksheet>`;
    },
  };
}
// Altura aproximada para o texto quebrado caber (o Excel não recalcula ao abrir).
const linhasDe = (t, larg) => String(t || '').split('\n').reduce((n, x) => n + Math.max(1, Math.ceil(x.length / Math.max(larg * 1.1, 1))), 0);

// imagens: [{ jpeg: Uint8Array, w, h }] na ordem de a.fotos (já com o rosto borrado).
const escala = (w, h, maxW, maxH) => { const f = Math.min(maxW / w, maxH / h, 1); return [Math.max(1, Math.round(w * f)), Math.max(1, Math.round(h * f))]; };
export function xlsx(a, imagens = []) {
  const st = estilos(), ws = planilha(), LARG = [44, 40, 56, 40, 14, 14], aba = nomeAba(a.aba || 'AEP');
  const base = { borda: true, quebra: true };
  let linha = 1;
  const escreve = (cc, campo, { negrito = false, lista = null, larg = LARG[cc - 1] } = {}) => {
    ws.cel(linha, cc, campo.texto, st.de({ ...base, negrito, fundo: campo.sugerido ? AMARELO : null }));
    if (lista) ws.validar(lista, `${col(cc - 1)}${linha}`);
    ws.altura(linha, 15 * linhasDe(campo.texto, larg));
    const im = imagens[campo.foto]; if (campo.foto != null && im) ws.imagem(linha, cc, campo.foto, ...escala(im.w, im.h, 300, 240));
  };
  const cabecalho = nomes => { nomes.forEach((n, i) => ws.cel(linha, i + 1, n, st.de({ negrito: true, cor: 'FFFFFF', fundo: ROXO, quebra: true }))); ws.altura(linha, 15 * Math.max(...nomes.map((n, i) => linhasDe(n, LARG[i])))); linha++; };
  for (const [tipo, ...r] of blocos(a)) {
    if (tipo === 'capa') {
      ws.cel(linha++, 1, r[0], st.de({ negrito: true, tam: 16, cor: ROXO }));
      ws.cel(linha, 1, AVISO, st.de({ italico: true, cor: CINZA, quebra: true })); ws.mesclar(linha, 1, 4); ws.altura(linha, 32); linha++;
    } else if (tipo === 'titulo') { linha++; ws.cel(linha++, 1, r[0], st.de({ negrito: true, tam: 12, cor: ROXO })); }
    else if (tipo === 'nota') ws.cel(linha++, 1, r[0], st.de({ italico: true, tam: 9, cor: CINZA }));
    else if (tipo === 'pares') for (const [rot, v] of r[0]) { escreve(1, c(rot), { negrito: true }); escreve(2, v); linha++; }
    else if (tipo === 'texto') {
      const v = r[0].texto ? r[0] : { ...r[0], texto: A_PREENCHER };
      escreve(1, v, { larg: 180 }); for (let k = 2; k <= 4; k++) ws.cel(linha, k, '', st.de({ ...base, fundo: v.sugerido ? AMARELO : null })); ws.mesclar(linha, 1, 4);
      ws.altura(linha, Math.max(30, 15 * r[0].texto.split('\n').reduce((t, x) => t + Math.floor(x.length / 150) + 1, 0))); linha++;
    } else if (tipo === 'lista') {
      cabecalho([r[0], 'Situação (selecionar)', '', 'Observação']); ws.mesclar(linha - 1, 2, 3);
      for (const [rot, v, nome] of r[1]) {
        escreve(1, c(rot), { negrito: true }); escreve(2, v, { lista: nome, larg: 96 }); ws.cel(linha, 3, '', st.de({ ...base, fundo: v.sugerido ? AMARELO : null })); ws.mesclar(linha, 2, 3);
        escreve(4, { texto: v.obs, obs: '', sugerido: v.sugerido && !!v.obs }); linha++;
      }
    } else if (tipo === 'tabela') {
      const [nomes, lns, cols] = r; cabecalho(nomes);
      for (const ln of lns.length ? lns : [nomes.map(() => c(''))]) { ln.forEach((campo, i) => escreve(i + 1, campo, { lista: cols?.[i] })); linha++; }
    } else if (tipo === 'fotos') {
      for (const [i, legenda] of r[0]) { ws.cel(linha++, 1, legenda, st.de({ italico: true, cor: CINZA })); const im = imagens[i]; if (im) ws.imagem(linha, 1, i, ...escala(im.w, im.h, 480, 360)); linha++; }
    }
  }
  const abas = [[aba, ws.xml({ larguras: LARG, congelar: [0, 2] })]];
  abas.push([nomeAba('Plano de Ação.' + (a.aba || docDe(a))), abaPlano(a, st)]); // ela faz plano em toda AEP, não só na AET
  // Aba escondida com as listas do modelo dela; cada lista vira um nome usado nas validações.
  const ls = planilha(), nomes = Object.keys(LISTAS).sort(), definidos = [];
  nomes.forEach((n, i) => { ls.cel(1, i + 1, n, 0); LISTAS[n].forEach((o, j) => ls.cel(j + 2, i + 1, o, 0)); definidos.push(`<definedName name="${n}">Listas!$${col(i)}$2:$${col(i)}$${LISTAS[n].length + 1}</definedName>`); });
  abas.push(['Listas', ls.xml({}), true]);
  const arqs = [
    ['[Content_Types].xml', XML + '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>'
      + '<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>'
      + abas.map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('') + '</Types>'],
    ['_rels/.rels', XML + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>'],
    ['xl/workbook.xml', XML + '<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><bookViews><workbookView activeTab="0"/></bookViews><sheets>'
      + abas.map(([n, , oculta], i) => `<sheet name="${esc(n)}" sheetId="${i + 1}"${oculta ? ' state="hidden"' : ''} r:id="rId${i + 1}"/>`).join('') + `</sheets><definedNames>${definidos.join('')}</definedNames></workbook>`],
    ['xl/_rels/workbook.xml.rels', XML + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
      + abas.map((_, i) => `<Relationship Id="rId${i + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join('')
      + `<Relationship Id="rId${abas.length + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`],
    ...abas.map(([, x], i) => [`xl/worksheets/sheet${i + 1}.xml`, x]),
    ['xl/styles.xml', st.xml()],
  ];
  if (ws.imgs.length) {
    const usadas = [...new Set(ws.imgs.map(m => m.i))], EMU = 9525;
    const ancora = (m, k) => `<xdr:oneCellAnchor><xdr:from><xdr:col>${m.cc - 1}</xdr:col><xdr:colOff>${2 * EMU}</xdr:colOff><xdr:row>${m.l - 1}</xdr:row><xdr:rowOff>${2 * EMU}</xdr:rowOff></xdr:from><xdr:ext cx="${m.w * EMU}" cy="${m.h * EMU}"/>`
      + `<xdr:pic><xdr:nvPicPr><xdr:cNvPr id="${k + 2}" name="Foto ${m.i + 1}"/><xdr:cNvPicPr><a:picLocks noChangeAspect="1"/></xdr:cNvPicPr></xdr:nvPicPr><xdr:blipFill><a:blip r:embed="rId${usadas.indexOf(m.i) + 1}"/><a:stretch><a:fillRect/></a:stretch></xdr:blipFill>`
      + `<xdr:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${m.w * EMU}" cy="${m.h * EMU}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></xdr:spPr></xdr:pic><xdr:clientData/></xdr:oneCellAnchor>`;
    arqs[0][1] = arqs[0][1].replace('<Default Extension="xml"', '<Default Extension="jpeg" ContentType="image/jpeg"/><Default Extension="xml"').replace('</Types>', '<Override PartName="/xl/drawings/drawing1.xml" ContentType="application/vnd.openxmlformats-officedocument.drawing+xml"/></Types>');
    arqs.push(['xl/worksheets/_rels/sheet1.xml.rels', XML + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/drawing" Target="../drawings/drawing1.xml"/></Relationships>'],
      ['xl/drawings/drawing1.xml', XML + `<xdr:wsDr xmlns:xdr="http://schemas.openxmlformats.org/drawingml/2006/spreadsheetDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">${ws.imgs.map(ancora).join('')}</xdr:wsDr>`],
      ['xl/drawings/_rels/drawing1.xml.rels', XML + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' + usadas.map((i, k) => `<Relationship Id="rId${k + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="../media/image${i + 1}.jpeg"/>`).join('') + '</Relationships>'],
      ...usadas.map(i => [`xl/media/image${i + 1}.jpeg`, imagens[i].jpeg]));
  }
  return zip(arqs);
}
const docDe = a => (a.doc === 'AET' ? 'AET' : 'AEP');
function abaPlano(a, st) {
  const ps = planilha(), LARG = [6, 18, 22, 40, 40, 12, 44, 44, 14, 12, 12, 18, 14, 16, 30];
  ps.cel(2, 1, 'PLANO DE AÇÃO - PROGRAMA DE ERGONOMIA (' + docDe(a) + ' ' + (a.aba || '') + ')', st.de({ negrito: true, tam: 14, cor: ROXO }));
  ps.cel(3, 1, AVISO, st.de({ italico: true, cor: CINZA }));
  PLANO.forEach((n, i) => ps.cel(4, i + 1, n.toUpperCase(), st.de({ negrito: true, cor: 'FFFFFF', fundo: ROXO, quebra: true })));
  ps.altura(4, 45);
  const lns = planoDeAcao(a);
  (lns.length ? lns : [{}]).forEach((ln, k) => PLANO.forEach((n, i) => {
    // O risco final vai pintado como ela pinta (verde, amarelo, vermelho); o resto, amarelo quando é sugestão.
    const campo = c(ln[n]), cor = n === 'Classificação do Risco Final' && COR_RISCO[campo.texto.trim()];
    ps.cel(5 + k, i + 1, campo.texto, st.de({ borda: true, quebra: true, fundo: cor || (campo.sugerido ? AMARELO : null) })); ps.altura(5 + k, 15 * linhasDe(campo.texto, LARG[i]));
  }));
  return ps.xml({ larguras: LARG, congelar: [1, 4], deitada: true });
}

// ---------- Word ----------
const A4 = { w: 11906, h: 16838 }, MARGEM = 1440;
function run(campo, { negrito = false, italico = false, vazio = A_PREENCHER, tam = null } = {}) {
  const t = campo.texto || vazio, pr = (negrito ? '<w:b/>' : '') + (italico ? '<w:i/>' : '') + (!campo.texto ? `<w:color w:val="${CINZA}"/>` : '') + (tam ? `<w:sz w:val="${tam * 2}"/>` : '') + (campo.sugerido ? '<w:highlight w:val="yellow"/>' : '');
  if (!t) return '';
  return String(t).split('\n').map((x, i) => `<w:r>${pr ? `<w:rPr>${pr}</w:rPr>` : ''}${i ? '<w:br/>' : ''}<w:t xml:space="preserve">${esc(x)}</w:t></w:r>`).join('');
}
const par = (corpo, pPr = '') => `<w:p>${pPr ? `<w:pPr>${pPr}</w:pPr>` : ''}${corpo}</w:p>`;
function tabela(nomes, linhas, { preencher = [], largura = A4.w - 2 * MARGEM, tam = null, figura = () => '' } = {}) {
  const comFoto = nomes[0] === 'Foto', ws = nomes.map((_, i) => Math.floor(comFoto && nomes.length === 5 ? largura * [0.31, 0.18, 0.26, 0.12, 0.13][i] : largura / nomes.length)), cel = (x, i) => `<w:tc><w:tcPr><w:tcW w:w="${ws[i]}" w:type="dxa"/></w:tcPr>${par(x)}</w:tc>`;
  const borda = ['top', 'left', 'bottom', 'right', 'insideH', 'insideV'].map(l => `<w:${l} w:val="single" w:sz="4" w:space="0" w:color="auto"/>`).join('');
  const cab = `<w:tr><w:trPr><w:tblHeader/></w:trPr>${nomes.map((n, i) => cel(run(c(n), { negrito: true, vazio: '', tam }), i)).join('')}</w:tr>`;
  const corpo = (linhas.length ? linhas : [nomes.map(() => c(''))]).map(ln => `<w:tr>${ln.map((campo, i) => cel(run(campo, { vazio: preencher.includes(i) ? A_PREENCHER : '', tam }) + (campo.foto != null ? figura(campo.foto, ws[i] / 567) : ''), i)).join('')}</w:tr>`).join('');
  return `<w:tbl><w:tblPr><w:tblW w:w="5000" w:type="pct"/>${comFoto ? '<w:tblLayout w:type="fixed"/>' : ''}<w:tblBorders>${borda}</w:tblBorders><w:tblLook w:val="04A0"/></w:tblPr><w:tblGrid>${ws.map(w => `<w:gridCol w:w="${w}"/>`).join('')}</w:tblGrid>${cab}${corpo}</w:tbl>`;
}
const secao = (deitada, margem = MARGEM) => (deitada
  ? `<w:sectPr><w:type w:val="nextPage"/><w:pgSz w:w="${A4.h}" w:h="${A4.w}" w:orient="landscape"/><w:pgMar w:top="${MARGEM}" w:right="${margem}" w:bottom="${MARGEM}" w:left="${margem}" w:header="708" w:footer="708" w:gutter="0"/></w:sectPr>`
  : `<w:sectPr><w:pgSz w:w="${A4.w}" w:h="${A4.h}"/><w:pgMar w:top="${MARGEM}" w:right="${MARGEM}" w:bottom="${MARGEM}" w:left="${MARGEM}" w:header="708" w:footer="708" w:gutter="0"/></w:sectPr>`);

export function docx(a, imagens = []) {
  const corpo = [], usadas = [];
  // Foto embutida no texto, com a largura em cm (cabe também na altura dada).
  const figura = (i, cmW, cmH = cmW * 0.75) => {
    const im = imagens[i]; if (!im) return '';
    const f = Math.min(cmW / im.w, cmH / im.h), cx = Math.round(im.w * f * 360000), cy = Math.round(im.h * f * 360000), n = usadas.push(i);
    return `<w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="${cx}" cy="${cy}"/><wp:docPr id="${n}" name="Foto ${i + 1}"/><wp:cNvGraphicFramePr><a:graphicFrameLocks xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" noChangeAspect="1"/></wp:cNvGraphicFramePr>`
      + `<a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:nvPicPr><pic:cNvPr id="${n}" name="foto${i + 1}.jpeg"/><pic:cNvPicPr/></pic:nvPicPr>`
      + `<pic:blipFill><a:blip r:embed="rIdF${n}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${cx}" cy="${cy}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r>`;
  };
  for (const [tipo, ...r] of blocos(a)) {
    if (tipo === 'capa') corpo.push(par(run(c(r[0]), { vazio: '' }), '<w:pStyle w:val="Title"/>'), par(run({ texto: AVISO, sugerido: true }, { italico: true })));
    else if (tipo === 'titulo') corpo.push(par(run(c(r[0]), { vazio: '' }), '<w:pStyle w:val="Heading2"/>'));
    else if (tipo === 'nota') corpo.push(par(run(c(r[0]), { italico: true, vazio: '' })));
    else if (tipo === 'pares') corpo.push(tabela(['Campo', 'Valor'], r[0].map(([rot, v]) => [{ ...c(rot), sugerido: false }, v]), { preencher: [1] }), par(''));
    else if (tipo === 'texto') corpo.push(par(run(r[0])));
    else if (tipo === 'lista') corpo.push(tabela([r[0], 'Situação', 'Observação'], r[1].map(([rot, v]) => [c(rot), v, { texto: v.obs, obs: '', sugerido: v.sugerido && !!v.obs }]), { preencher: [1] }), par(''));
    else if (tipo === 'tabela') corpo.push(tabela(r[0], r[1], { figura: (i, cm) => figura(i, cm - 0.4, 6) }), par(''));
    else if (tipo === 'fotos') for (const [i, legenda] of r[0]) corpo.push(...(imagens[i] ? [par(figura(i, 12, 9))] : []), par(run(c(legenda), { italico: true, vazio: '' })));
  }
  // Plano de Ação em toda AEP, não só na AET.
  corpo.push(par('', secao(false)));
  const cols = PLANO.filter(n => !['Setor', 'Posto de Trabalho/Função ou Cargo', 'Foto', 'Book de Evidências'].includes(n)), margem = 850;
  corpo.push(par(run(c('Plano de Ação - Programa de Ergonomia'), { vazio: '' }), '<w:pStyle w:val="Heading2"/>'),
    tabela(cols, planoDeAcao(a).map(ln => cols.map(n => c(ln[n]))), { largura: A4.h - 2 * margem, tam: 8 }), par(''));
  const fim = secao(true, margem);
  const W = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing"';
  const estilo = (id, nome, tam, extra = '') => `<w:style w:type="paragraph" w:styleId="${id}"><w:name w:val="${nome}"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/><w:pPr><w:keepNext/><w:spacing w:before="240" w:after="80"/>${extra}</w:pPr><w:rPr><w:b/><w:color w:val="${ROXO}"/><w:sz w:val="${tam * 2}"/></w:rPr></w:style>`;
  return zip([
    ['[Content_Types].xml', XML + '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="jpeg" ContentType="image/jpeg"/>'
      + '<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/></Types>'],
    ['_rels/.rels', XML + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>'],
    ['word/_rels/document.xml.rels', XML + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>' + usadas.map((i, k) => `<Relationship Id="rIdF${k + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/foto${k + 1}.jpeg"/>`).join('') + '</Relationships>'],
    ...usadas.map((i, k) => [`word/media/foto${k + 1}.jpeg`, imagens[i].jpeg]),
    ['word/styles.xml', XML + `<w:styles ${W}><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:eastAsia="Calibri" w:cs="Calibri"/><w:sz w:val="20"/><w:szCs w:val="20"/><w:lang w:val="pt-BR"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="80"/></w:pPr></w:pPrDefault></w:docDefaults>`
      + '<w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:qFormat/></w:style>'
      + estilo('Title', 'Title', 20) + estilo('Heading2', 'heading 2', 13, '<w:outlineLvl w:val="1"/>') + '</w:styles>'],
    ['word/document.xml', XML + `<w:document ${W}><w:body>${corpo.join('')}${fim}</w:body></w:document>`],
  ]);
}
