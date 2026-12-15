// Faz o papel do servidor dentro do aparelho: a tela chama fetch() e quem responde é este arquivo.
// Nenhuma imagem ou resposta sai do aparelho.
import { CADASTRO, CAMPOS } from './dados.js';
import { gerar } from './pdf.js';
import { aepInicial, aetInicial, aplicarOperacoes, escrever } from './aep.js';
import { docx, xlsx } from './arquivos.js';
import { calcular, extrair, proxima } from './regras.js';
import { Aviso, analisar, comPontos } from './visao.js';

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
async function guardar(id, a) { const jpegs = await Promise.all(a.jpegs.map(b => b.arrayBuffer())); if (!a.cancelar) await loja('readwrite', s => s.put({ id, criada: Date.now(), resultado: a.resultado, jpegs })); }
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
  let principal = null; const fotos = [];
  if (id) { const a = await obter(id); if (!a?.resultado) return falha(404, 'Esta análise não está mais neste aparelho.'); const q = a.resultado.quadros[pedido.quadro]; if (q) principal = await paraPdf(await comPontos(a.jpegs[pedido.quadro], q), q); }
  for (const f of pedido.fotos || []) { const a = f.id && await obter(f.id); if (!a?.resultado) return falha(404, 'Uma das fotos não está mais neste aparelho. Remova e adicione de novo.'); fotos.push(await paraPdf(a.jpegs[0], a.resultado.quadros[0], f.legenda)); }
  return new Response(gerar(pedido, principal, fotos));
}
// AEP ou AET no modelo da ergonomista, em Excel e Word. A IA (se houver chave) é chamada daqui; a escuta fica só no documento.
class FotoSumiu extends Error {}
const b64 = b => { let s = ''; for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode(...b.subarray(i, i + 0x8000)); return btoa(s); };
export async function aep(p, chave = '', { fetch: f = globalThis.fetch, hoje = new Date().toLocaleDateString('pt-BR') } = {}) {
  const doc = p.documento === 'AET' ? 'AET' : 'AEP', ident = p.identificacao || {};
  let a = doc === 'AET' ? aetInicial(ident, p.fatos || {}, p.niosh_il ?? null, hoje, p.escuta || {}, p) : aepInicial(ident, p.fatos || {}, p.niosh_il ?? null, hoje, p), aviso = null;
  // Fotos (já borradas): o momento avaliado, com os pontos do corpo, e as fotos do posto. Só vão para o documento, nunca para a IA.
  const legendas = [], imagens = [], foto = async (blob, q, legenda) => { imagens.push({ jpeg: new Uint8Array(await blob.arrayBuffer()), w: q.largura, h: q.altura }); legendas.push(legenda); };
  const momento = async (id, n, legenda) => {
    const x = id && await obter(id), q = x?.resultado?.quadros[n]; if (!q || !x.jpegs[n]) return null;
    await foto(await comPontos(x.jpegs[n], q), q, legenda); return imagens.length - 1;
  };
  // Duas ou mais operações: cada uma vira uma linha da análise, com a foto e as ferramentas dela.
  if ((p.operacoes || []).length >= 2) {
    const ops = []; for (const [i, o] of p.operacoes.entries()) ops.push({ nome: o.nome, fatos: o.fatos || {}, niosh_il: o.niosh_il ?? null, escolhidas: o.escolhidas ?? null, outras: o.outras || [], foto: await momento(o.analise, o.quadro, `Op. ${i + 1} – ${String(o.nome || '').trim() || 'Operação ' + (i + 1)} (com os pontos do corpo)`) });
    a = aplicarOperacoes(a, ops);
  } else await momento(p.analise, p.quadro, 'Momento avaliado pelo app (com os pontos do corpo)');
  for (const f of p.fotos || []) { const y = f.id && await obter(f.id); if (!y?.resultado) throw new FotoSumiu(); await foto(y.jpegs[0], y.resultado.quadros[0], [String(f.legenda || '').trim() || 'Foto do posto', String(f.avaliacao || '').trim().slice(0, 400)].filter(Boolean).join(' – ')); }
  if (chave.trim()) { try { a = await escrever(a, p.contexto || {}, chave, { doc, fetch: f }); } catch (e) { aviso = 'sem os textos da IA: ' + e.message; } }
  const nome = doc + ' ' + ([...(ident.posto || ident.setor || 'posto')].filter(ch => /[\p{L}\p{N} _-]/u.test(ch)).join('').slice(0, 60).trim());
  a.fotos = legendas;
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
  if (rota === 'aep') { try { return json(await aep(corpo(), new Headers(o.headers).get('x-ia-chave') || '')); } catch (e) { if (e instanceof FotoSumiu) return falha(404, 'Uma das fotos não está mais neste aparelho. Remova e adicione de novo.'); throw e; } }
  if (rota !== 'analises') return falha(404, 'Não encontrado.');
  if (!id) {
    const novo = Date.now().toString(36) + Math.random().toString(36).slice(2, 10), a = { estado: 'fila', progresso: 0, erro: '', resultado: null, jpegs: [], cancelar: false }; mem.set(novo, a);
    fila = fila.then(() => trabalhar(novo, a, o.body, u.searchParams.get('tipo'))); return json({ id: novo }, 202);
  }
  if (metodo === 'DELETE') { const a = mem.get(id); if (a) a.cancelar = true; mem.delete(id); await loja('readwrite', s => s.delete(id)).catch(() => {}); return new Response(null, { status: 204 }); }
  if (sub === 'relatorio') return relatorio(id, corpo());
  const a = await obter(id); if (!a) return falha(404, 'Esta análise não está mais neste aparelho.');
  if (sub === 'quadros') return a.jpegs[+n] ? new Response(a.jpegs[+n]) : falha(404, 'Imagem não encontrada.');
  return json({ estado: a.estado, progresso: a.progresso, erro: a.erro, fala: '', fala_estado: '', ...(a.estado === 'pronta' ? { resultado: a.resultado } : {}) });
}
// O detector só carrega na primeira análise: com menos memória em uso, o Android não fecha o app ao abrir a câmera.
