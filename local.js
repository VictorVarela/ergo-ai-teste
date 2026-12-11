// Faz o papel do servidor dentro do aparelho: a tela chama fetch() e quem responde é este arquivo.
// Nenhuma imagem ou resposta sai do aparelho.
import { CADASTRO, CAMPOS } from './dados.js';
import { gerar } from './pdf.js';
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
export async function fetch(url, o = {}) {
  const u = new URL(url, 'http://x'), [, rota, id, sub, n] = u.pathname.split('/'), metodo = o.method || 'GET', corpo = () => JSON.parse(o.body);
  if (rota === 'campos') return json(CAMPOS);
  if (rota === 'cadastro') return json(CADASTRO);
  if (rota === 'recursos') return json({ transcricao: false });
  if (rota === 'calcular') return json(calcular(corpo()));
  if (rota === 'proxima') { const c = corpo(); return json(proxima(c.fatos, c.pular)); }
  if (rota === 'narracao') return json(extrair(corpo().texto));
  if (rota === 'relatorio') return relatorio(null, corpo());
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
