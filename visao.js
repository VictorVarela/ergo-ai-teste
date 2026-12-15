// Pose, rostos e leitura de foto e vídeo, tudo neste aparelho.
import { LIMIAR, medir, medir3d } from './angulos.js';
import { MINIMO, coerente, ver } from './objetos.js';
import { borrar, comVizinhos, doCorpo, naImagem } from './rostos.js';

const MAX_S = 60, MAX_Q = 120, PASSO = 0.5, LADO = 960, LADO_ROSTO = 1920;
const OSSOS = [[11, 12], [11, 13], [13, 15], [12, 14], [14, 16], [11, 23], [12, 24], [23, 24], [23, 25], [25, 27], [24, 26], [26, 28]];
export class Aviso extends Error {}
const respirar = () => new Promise(r => setTimeout(r, 0));

let pronto = null;
export function carregar() { return pronto ||= montar().catch(e => { pronto = null; throw e; }); }
async function montar() {
  const base = new URL('./vendor/', import.meta.url).href;
  const ler = async n => { const r = await fetch(base + n); if (!r.ok) throw new Aviso('Não foi possível carregar o detector.'); return new Uint8Array(await r.arrayBuffer()); };
  const mp = await import('./vendor/vision_bundle.js'), wasm = { wasmLoaderPath: base + 'vision_wasm_internal.js', wasmBinaryPath: base + 'vision_wasm_internal.wasm' };
  const op = async n => ({ baseOptions: { modelAssetBuffer: await ler(n), delegate: 'CPU' }, runningMode: 'IMAGE' });
  const pose = await mp.PoseLandmarker.createFromOptions(wasm, { ...await op('pose_full.task'), numPoses: 6 });
  const rosto = await mp.FaceDetector.createFromOptions(wasm, { ...await op('blaze_face_full_range.tflite'), minDetectionConfidence: 0.4 });
  // Só carrega se alguma foto ficar sem corpo medido.
  let obj = null; const objeto = () => obj ||= op('efficientdet_lite0.tflite').then(o => mp.ObjectDetector.createFromOptions(wasm, { ...o, scoreThreshold: MINIMO, maxResults: 25 })).catch(e => { obj = null; console.warn('Sem o detector de objetos:', e); return null; });
  return { pose, rosto, objeto };
}

const evento = (el, nome, ms) => new Promise((ok, ruim) => {
  const fim = f => v => { clearTimeout(t); el.removeEventListener(nome, a); el.removeEventListener('error', b); f(v); };
  const a = fim(ok), b = fim(() => ruim(new Aviso('Este celular não conseguiu abrir o vídeo' + (el.error ? ' (erro ' + el.error.code + ': ' + (el.error.message || 'formato não aceito') + ')' : '') + '. Use Filmar agora ou grave em qualidade menor (Full HD, H.264).'))), t = setTimeout(fim(() => ruim(new Aviso('O arquivo demorou demais para abrir.'))), ms);
  el.addEventListener(nome, a); el.addEventListener('error', b);
});
// 'seeked' pode disparar antes de o quadro novo estar pronto para desenhar.
function quadroNovo(el) {
  if (!el.requestVideoFrameCallback) return () => new Promise(r => setTimeout(r, 120));
  const p = new Promise(r => el.requestVideoFrameCallback(() => r())); return () => Promise.race([p, new Promise(r => setTimeout(r, 400))]);
}
const paraJpeg = (c, q) => new Promise((ok, ruim) => c.toBlob(b => (b ? ok(b) : ruim(new Aviso('Não foi possível preparar as imagens.'))), 'image/jpeg', q));
export async function abrirImagem(blob) {
  const url = URL.createObjectURL(blob), img = new Image(); img.src = url;
  try { await img.decode(); return img; } catch { throw new Aviso('Não foi possível abrir esta foto.'); } finally { setTimeout(() => URL.revokeObjectURL(url), 2000); }
}
// A margem cinza ajuda quando a pessoa ocupa quase toda a foto.
function achar(det, c, margem = 0) {
  const mw = Math.round(c.width * margem), mh = Math.round(c.height * margem); let k = c;
  if (margem) { k = document.createElement('canvas'); k.width = c.width + 2 * mw; k.height = c.height + 2 * mh; const y = k.getContext('2d'); y.fillStyle = '#808080'; y.fillRect(0, 0, k.width, k.height); y.drawImage(c, mw, mh); }
  const r = det.pose.detect(k), poses = r.landmarks.map((l, n) => Object.assign(l.map(q => ({ x: q.x * k.width - mw, y: q.y * k.height - mh, v: q.visibility ?? 0 })), { m3: r.worldLandmarks?.[n]?.map(q => [q.x, q.y, q.z]) || null })); r.close?.();
  if (margem) k.width = k.height = 0;
  return poses;
}
async function quadro(det, fonte, w0, h0, t, insistir = false) {
  const f = Math.min(1, LADO / Math.max(w0, h0)), c = document.createElement('canvas'); c.width = Math.round(w0 * f); c.height = Math.round(h0 * f);
  const x = c.getContext('2d'); x.drawImage(fonte, 0, 0, c.width, c.height);
  let poses = achar(det, c), insistiu = false;
  let nomes = [], haPessoa = poses.length > 0; const od = insistir && !poses.length && await det.objeto();
  if (od) {
    const v = ver(od, c), serve = p => [11, 12, 23, 24].every(i => p[i].v >= LIMIAR) && coerente(p, v.caixas); nomes = v.nomes; haPessoa = v.caixas.length > 0;
    // Só vale onde o outro detector também viu uma pessoa, com os ombros no alto dela: primeiro no recorte, depois na foto com margem.
    for (const [x0, y0, x1, y1] of v.caixas.slice(0, 1)) {
      const k = document.createElement('canvas'); k.width = x1 - x0; k.height = y1 - y0; k.getContext('2d').drawImage(c, -x0, -y0);
      for (const margem of [0, 0.25, 0.5]) if (!poses.length) poses = achar(det, k, margem).map(p => Object.assign(p.map(q => ({ x: q.x + x0, y: q.y + y0, v: q.v })), { m3: p.m3 })).filter(serve).slice(0, 1);
      k.width = k.height = 0;
    }
    for (const margem of [0.25, 0.5]) if (!poses.length) poses = achar(det, c, margem).filter(serve);
    insistiu = poses.length > 0;
  }
  const area = p => { const xs = p.map(q => q.x), ys = p.map(q => q.y); return (Math.max(...xs) - Math.min(...xs)) * (Math.max(...ys) - Math.min(...ys)); };
  poses.sort((a, b) => area(b) - area(a));
  // Rostos na imagem grande: os do fundo somem quando ela é reduzida.
  const g = Math.min(1, LADO_ROSTO / Math.max(w0, h0)), gr = document.createElement('canvas'); gr.width = Math.round(w0 * g); gr.height = Math.round(h0 * g);
  gr.getContext('2d').drawImage(fonte, 0, 0, gr.width, gr.height);
  const circulos = [...naImagem(det.rosto, gr, gr.width, gr.height).map(k => k.map(v => v * f / g)), ...poses.map(doCorpo)];
  gr.width = gr.height = 0;
  const q = { t, largura: c.width, altura: c.height, pessoas: poses.length, pontos: poses[0] || null, insistiu, objetos: poses.length ? [] : nomes, ha_pessoa: haPessoa, circulos, jpeg: await paraJpeg(c, 0.92) };
  c.width = c.height = 0; return q; // ainda SEM borrão
}
async function borrarTodos(qs) {
  const listas = comVizinhos(qs.map(q => q.circulos));
  for (const [i, q] of qs.entries()) {
    const img = await abrirImagem(q.jpeg), c = document.createElement('canvas'); c.width = q.largura; c.height = q.altura; c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    for (const k of listas[i]) borrar(c, k);
    q.jpeg = await paraJpeg(c, 0.82); c.width = c.height = 0; await respirar();
  }
}
// tipo: foto | posto | video
export async function analisar(blob, tipo, progresso, cancelada) {
  const det = await carregar(), qs = []; let cortado = false;
  if (tipo !== 'video') { const img = await abrirImagem(blob); qs.push(await quadro(det, img, img.naturalWidth, img.naturalHeight, 0, true)); }
  else {
    const url = URL.createObjectURL(blob), el = document.createElement('video'); el.muted = el.playsInline = true; el.preload = 'auto';
    el.style.cssText = 'position:fixed;left:0;top:0;width:2px;height:2px;opacity:.01;pointer-events:none'; document.body.append(el);
    let trava; try { trava = await navigator.wakeLock?.request('screen'); } catch {}
    try {
      const meta = evento(el, 'loadeddata', 20000); el.src = url; el.load(); el.play().then(() => el.pause()).catch(() => {}); await meta; el.pause();
      if (!isFinite(el.duration)) { const s = evento(el, 'durationchange', 5000).catch(() => {}); el.currentTime = 1e6; await s; }
      const total = isFinite(el.duration) ? el.duration : 0; if (!total) throw new Aviso('Não foi possível ler a duração deste vídeo.');
      cortado = total > MAX_S; const dur = Math.min(total, MAX_S), n = Math.max(1, Math.min(MAX_Q, Math.ceil(dur / PASSO)));
      for (let i = 0; i < n; i++) {
        if (cancelada()) return null;
        try { const s = evento(el, 'seeked', 4000), qn = quadroNovo(el); el.currentTime = (i + 0.5) * dur / n; await s; await qn(); } catch (e) { if (el.error) throw e; continue; }
        await respirar(); qs.push(await quadro(det, el, el.videoWidth, el.videoHeight, el.currentTime)); progresso(0.9 * (i + 1) / n);
      }
    } finally { URL.revokeObjectURL(url); el.remove(); trava?.release?.().catch?.(() => {}); }
  }
  if (!qs.length) throw new Aviso('Não foi possível ler as imagens deste arquivo.');
  if (tipo !== 'posto' && !qs.some(q => q.pontos)) throw new Aviso('Nenhum corpo foi encontrado. Tente com o corpo inteiro na imagem e boa luz.');
  await borrarTodos(qs);
  return {
    jpegs: qs.map(q => q.jpeg),
    resultado: { video: tipo === 'video', cortado, quadros: qs.map(q => ({ t: q.t, largura: q.largura, altura: q.altura, pessoas: q.pessoas, insistiu: q.insistiu, objetos: q.objetos, ha_pessoa: q.ha_pessoa, medidas3d: q.pontos?.m3 ? { auto: medir3d(q.pontos.m3, q.pontos), direito: medir3d(q.pontos.m3, q.pontos, 'direito'), esquerdo: medir3d(q.pontos.m3, q.pontos, 'esquerdo') } : null, pontos: q.pontos?.map(p => [p.x, p.y, p.v]) || null, m3: q.pontos?.m3?.map(p => p.map(v => Math.round(v * 1e4) / 1e4)) || null, medidas: q.pontos ? { auto: medir(q.pontos), direito: medir(q.pontos, 'direito'), esquerdo: medir(q.pontos, 'esquerdo') } : null })) },
  };
}
export async function comPontos(jpeg, q) {
  if (!q.pontos) return jpeg;
  const img = await abrirImagem(jpeg), c = document.createElement('canvas'); c.width = q.largura; c.height = q.altura; const x = c.getContext('2d'); x.drawImage(img, 0, 0, c.width, c.height); x.lineCap = 'round';
  const e = Math.max(2, q.altura / 200);
  for (const [cor, l] of [['#1C1830', e * 2], ['#FFFFFF', e]]) for (const [i, j] of OSSOS) { const a = q.pontos[i], b = q.pontos[j]; if (Math.min(a[2], b[2]) < LIMIAR) continue; x.strokeStyle = cor; x.lineWidth = l; x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.stroke(); }
  return paraJpeg(c, 0.85);
}
