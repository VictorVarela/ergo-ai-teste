// Faz o papel do servidor dentro do aparelho: a tela chama fetch() e quem responde é este arquivo.
// Nenhuma imagem ou resposta sai do aparelho.
import { CADASTRO, CAMPOS } from './dados.js';
import { gerar } from './pdf.js';
import { aepInicial, aetInicial, aplicarFotos, linhaDoMomento, trocarPosturas, aplicarOperacoes, escrever, juntar } from './aep.js';
import { docx, xlsx } from './arquivos.js';
import { aplicar as aplicarPericia, contextoDe, funcaoDe, periciar } from './perito.js';
import { calcular, extrair, proxima } from './regras.js';
import { Aviso, analisar, comPontos, escolher, momentoDe } from './visao.js';

const VALIDADE = 7 * 864e5, mem = new Map(); let fila = Promise.resolve();
// ---------- Guardado no aparelho (só imagens já borradas) ----------
let abrindo;
const banco = () => abrindo ||= new Promise((ok, ruim) => { const r = indexedDB.open('ergo-ai', 1); r.onupgradeneeded = () => r.result.createObjectStore('analises', { keyPath: 'id' }); r.onsuccess = () => ok(r.result); r.onerror = r.onblocked = () => ruim(r.error); });
async function loja(modo, f) { const bd = await banco(); return new Promise((ok, ruim) => { const t = bd.transaction('analises', modo), r = f(t.objectStore('analises')); t.oncomplete = () => ok(r?.result); t.onerror = t.onabort = () => ruim(t.error); }); }
async function obter(id) {
  if (mem.has(id)) return mem.get(id);
  const g = await loja('readonly', s => s.get(id)).catch(() => null); if (!g) return null;
  const a = { ...g, estado: 'pronta', progresso: 1, erro: '', jpegs: g.jpegs.map(b => new Blob([b], { type: 'image/jpeg' })) }; mem.set(id, a); return a;
}
async function guardar(id, a) { const jpegs = await Promise.all(a.jpegs.map(b => b.arrayBuffer())); if (!a.cancelar) await loja('readwrite', s => s.put({ id, criada: Date.now(), resultado: a.resultado, corpos: a.corpos, jpegs })); }
(async () => { const ids = await loja('readonly', s => s.getAll()).catch(() => []); for (const g of ids || []) if (Date.now() - g.criada > VALIDADE) await loja('readwrite', s => s.delete(g.id)).catch(() => {}); })();
try { navigator.storage?.persist?.(); } catch {}

async function trabalhar(id, a, blob, tipo) {
  if (a.cancelar) return;
  a.estado = 'analisando';
  try {
    const r = await analisar(blob, tipo, p => { a.progresso = p; }, () => a.cancelar); if (!r || a.cancelar) return;
    Object.assign(a, r); a.estado = 'pronta'; await guardar(id, a).catch(e => console.warn('não guardou', e));
  } catch (e) { console.error(e); a.erro = e instanceof Aviso ? e.message : 'A análise falhou: ' + (e?.message || e); a.estado = 'erro'; }
}
const json = (x, status = 200) => new Response(JSON.stringify(x), { status, headers: { 'content-type': 'application/json' } });
const falha = (status, detail) => json({ detail }, status);
async function paraPdf(blob, q, legenda) { return { jpeg: new Uint8Array(await blob.arrayBuffer()), w: q.largura, h: q.altura, legenda }; }
async function relatorio(id, pedido) {
  let principal = null; const fotos = [], momentos = [];
  if (id) { const a = await obter(id); if (!a?.resultado) return falha(404, 'Esta análise não está mais neste aparelho.'); const q = a.resultado.quadros[pedido.quadro]; if (q) principal = await paraPdf(await comPontos(a.jpegs[pedido.quadro], q), q);
    for (const m of pedido.segmentos?.momentos || []) { const z = a.resultado.quadros[m.quadro]; if (z) momentos.push(await paraPdf(await comPontos(a.jpegs[m.quadro], z), z, m.legenda)); } }
  for (const f of pedido.fotos || []) { const a = f.id && await obter(f.id); if (!a?.resultado) return falha(404, 'Uma das fotos não está mais neste aparelho. Remova e adicione de novo.'); const q = a.resultado.quadros[0]; fotos.push(await paraPdf(await comPontos(a.jpegs[0], q), q, f.legenda)); }
  return new Response(gerar(pedido, principal, fotos, momentos));
}
// AEP ou AET no modelo da ergonomista, em Excel e Word. A IA (se houver chave) é chamada daqui; a escuta fica só no documento.
class FotoSumiu extends Error {}
const varias0 = p => (p.operacoes || []).length >= 2;
const b64 = b => { let s = ''; for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode(...b.subarray(i, i + 0x8000)); return btoa(s); };
export async function aep(p, chave = '', { verFotos = false, fetch: f = globalThis.fetch, hoje = new Date().toLocaleDateString('pt-BR') } = {}) {
  const doc = p.documento === 'AET' ? 'AET' : 'AEP', ident = p.identificacao || {};
  let a = doc === 'AET' ? aetInicial(ident, p.fatos || {}, p.niosh_il ?? null, hoje, p.escuta || {}, p) : aepInicial(ident, p.fatos || {}, p.niosh_il ?? null, hoje, p), aviso = null;
  // Fotos (já borradas): o momento avaliado, com os pontos do corpo, e as fotos do posto. Vão para o documento; para a IA, só se a pessoa marcar e confirmar.
  const legendas = [], imagens = [], foto = async (blob, q, legenda) => { imagens.push({ jpeg: new Uint8Array(await blob.arrayBuffer()), w: q.largura, h: q.altura }); legendas.push(legenda); };
  const momento = async (id, n, legenda) => {
    const x = id && await obter(id), q = x?.resultado?.quadros[n]; if (!q || !x.jpegs[n]) return null;
    await foto(await comPontos(x.jpegs[n], q), q, legenda); return imagens.length - 1;
  };
  const em3d = async (id, n) => { const q = id && (await obter(id))?.resultado?.quadros[n]; return !!(q?.medidas3d && q.medidas.auto.obliqua); };
  // Cada foto do posto vira uma linha da análise, com o que se viu daquela postura. Sem legenda, vale a primeira frase do que a pessoa faz.
  // Para a leitura das fotos: de que imagem e de que medidas veio cada linha da análise.
  const origem = [], daLinha = async (id, n, fatos) => { const blob = id ? (await obter(id))?.jpegs[n] : null; origem.push({ id: blob ? id + '/' + n : null, fatos, blob }); };
  const varias = varias0(p), linhas = [], corrigidas = varias0(p) ? p.operacoes.map(o => o.postura) : [], feita = String(ident.atividade || '').trim().split('\n')[0].split('. ')[0].slice(0, 150).replace(/\.+$/, '');
  // Duas ou mais operações: cada uma vira uma linha da análise, com a foto e as ferramentas dela.
  if (varias) {
    const ops = []; for (const [i, o] of p.operacoes.entries()) ops.push({ nome: o.nome, fatos: o.fatos || {}, niosh_il: o.niosh_il ?? null, escolhidas: o.escolhidas ?? null, outras: o.outras || [], em3d: await em3d(o.analise, o.quadro), foto: await momento(o.analise, o.quadro, `Op. ${i + 1} – ${String(o.nome || '').trim() || 'Operação ' + (i + 1)} (com os pontos do corpo)`) });
    a = aplicarOperacoes(a, ops);
    for (const o of p.operacoes) await daLinha(o.analise, o.quadro, o.fatos);
  } else {
    const i = await momento(p.analise, p.quadro, 'Momento avaliado pelo app (com os pontos do corpo)');
    if (i != null) { a = linhaDoMomento(a, { descricao: feita, fatos: p.fatos || {}, em3d: await em3d(p.analise, p.quadro), insistiu: (await obter(p.analise)).resultado.quadros[p.quadro].insistiu, foto: i }, p); corrigidas.push(p.postura); await daLinha(p.analise, p.quadro, p.fatos); }
  }
  for (const f of p.fotos || []) { const y = f.id && await obter(f.id); if (!y?.resultado) throw new FotoSumiu(); const q = y.resultado.quadros[0]; await foto(f.fatos ? await comPontos(y.jpegs[0], q) : y.jpegs[0], q, [String(f.legenda || '').trim() || 'Foto do posto', String(f.avaliacao || '').trim().slice(0, 400)].filter(Boolean).join(' – '));
    if (!f.frente) await daLinha(f.id, 0, f.fatos), corrigidas.push(f.postura), linhas.push({ descricao: String(f.legenda || '').trim() || feita, escrita: !!String(f.legenda || '').trim() && !f.automatica, nao_medida: f.nao_medida, fatos: f.fatos ?? null, em3d: f.em3d, insistiu: f.insistiu, principal: !!f.principal && !varias, foto: imagens.length - 1 }); }
  let contexto = p.contexto || {};
  if (linhas.length) a = aplicarFotos(a, linhas, p);
  if (a.analise?.length && !varias) { a.linhas_de_fotos = a.analise.length; contexto = { ...contexto, fotos: a.analise.map(x => ({ n: x.ref, exigencias: x.exigencias.texto })) }; }
  // A IA só olha as fotos quando a pessoa marcou e confirmou. O redator recebe a leitura, não a foto.
  let pericia = p.ia?.pericia || p.pericia || {}; const ver = origem.filter(x => x.id && !pericia[x.id]);
  if (verFotos && chave.trim() && ver.length && !p.ia && !p.aval) { const l = await periciar(Object.fromEntries(await Promise.all(ver.map(async x => [x.id, new Uint8Array(await x.blob.arrayBuffer())]))), chave, { fetch: f, funcao: funcaoDe(contexto) }); pericia = { ...pericia, ...l.pericia }; aviso = l.aviso; }
  const temPericia = Object.keys(pericia).length > 0;
  if (temPericia) { a = aplicarPericia(a, pericia, origem); contexto = { ...contexto, pericia: contextoDe(pericia, origem) }; }
  if (p.ia) a = { ...juntar(a, p.ia), ia: p.ia };
  else if (chave.trim() && !p.aval) { try { a = await escrever(a, contexto, chave, { doc, fetch: f }); } catch (e) { aviso = [aviso, 'sem os textos da IA: ' + e.message].filter(Boolean).join('; '); } }
  if (temPericia) a.ia = { ...a.ia, pericia }; // guardada com os textos: reabrir o documento não gasta de novo
  if (a.notas_pericia?.length) a.notas_ia = [...a.notas_pericia, ...(a.notas_ia || [])];
  delete a.notas_pericia;
  const nome = doc + ' ' + ([...(ident.posto || ident.setor || 'posto')].filter(ch => /[\p{L}\p{N} _-]/u.test(ch)).join('').slice(0, 60).trim());
  a = trocarPosturas(a, corrigidas);
  if (!a.atividade_real && String(ident.atividade || '').trim()) a.atividade_real = String(ident.atividade).trim(); // sem a IA, vale o que quem avaliou escreveu
  a.fotos = legendas;
  const { ia = null, ...aval } = a; a = aval;
  if (p.previa) return { aval: a, ia, aviso };
  if (p.aval) a = { ...p.aval, doc, fotos: legendas }; // o documento já revisado na tela
  if (p.capturas?.length) a.capturas = p.capturas.map((x, i) => { imagens.push({ jpeg: Uint8Array.from(atob(x.jpeg), ch => ch.charCodeAt(0)), w: x.w, h: x.h }); return [imagens.length - 1, 'Captura ' + (i + 1)]; });
  return { nome, xlsx: b64(xlsx(a, imagens)), docx: b64(docx(a, imagens)), aviso };
}
export async function fetch(url, o = {}) {
  const u = new URL(url, 'http://x'), [, rota, id, sub, n] = u.pathname.split('/'), metodo = o.method || 'GET', corpo = () => JSON.parse(o.body);
  if (rota === 'campos') return json(CAMPOS);
  if (rota === 'cadastro') return json(CADASTRO);
  if (rota === 'recursos') return json({ transcricao: false });
  if (rota === 'calcular') return json(calcular(corpo()));
  if (rota === 'proxima') { const c = corpo(); return json(proxima(c.fatos, c.pular)); }
  if (rota === 'narracao') return json(extrair(corpo().texto));
  if (rota === 'relatorio') return relatorio(null, corpo());
  if (rota === 'aep') { try { return json(await aep(corpo(), new Headers(o.headers).get('x-ia-chave') || '', { verFotos: new Headers(o.headers).get('x-ia-fotos') === 'sim' })); } catch (e) { if (e instanceof FotoSumiu) return falha(404, 'Uma das fotos não está mais neste aparelho. Remova e adicione de novo.'); throw e; } }
  if (rota !== 'analises') return falha(404, 'Não encontrado.');
  if (!id) {
    const novo = Date.now().toString(36) + Math.random().toString(36).slice(2, 10), a = { estado: 'fila', progresso: 0, erro: '', resultado: null, jpegs: [], cancelar: false }; mem.set(novo, a);
    fila = fila.then(() => trabalhar(novo, a, o.body, u.searchParams.get('tipo'))); return json({ id: novo }, 202);
  }
  if (metodo === 'DELETE') { const a = mem.get(id); if (a) a.cancelar = true; mem.delete(id); await loja('readwrite', s => s.delete(id)).catch(() => {}); return new Response(null, { status: 204 }); }
  if (sub === 'relatorio') return relatorio(id, corpo());
  const a = await obter(id); if (!a) return falha(404, 'Esta análise não está mais neste aparelho.');
  if (sub === 'quadros') return a.jpegs[+n] ? new Response(a.jpegs[+n]) : falha(404, 'Imagem não encontrada.');
  if (sub === 'pessoa') {
    const p = corpo(); if (!a.resultado || !escolher(a, p.pessoa, p.modo, p.quadro)) return falha(404, 'Esta pessoa não foi achada nesta imagem.');
    await guardar(id, a).catch(e => console.warn('não guardou', e)); return json(a.resultado);
  }
  if (sub === 'momentos') {
    const m = a.resultado && momentoDe(a, corpo().quadro); if (!m) return falha(404, 'Momento não encontrado.');
    const novo = Date.now().toString(36) + Math.random().toString(36).slice(2, 10), x = { estado: 'pronta', progresso: 1, erro: '', cancelar: false, ...m }; mem.set(novo, x);
    await guardar(novo, x).catch(e => console.warn('não guardou', e)); return json({ id: novo }, 201);
  }
  return json({ estado: a.estado, progresso: a.progresso, erro: a.erro, fala: '', fala_estado: '', ...(a.estado === 'pronta' ? { resultado: a.resultado } : {}) });
}
// O detector só carrega na primeira análise: com menos memória em uso, o Android não fecha o app ao abrir a câmera.
