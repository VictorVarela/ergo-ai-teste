// Câmera dentro do app: não depende do app de câmera do celular. Grava sem som.
const MAX_MS = 60000;
// modo: 'video' | 'foto'. Devolve um File, ou null se a pessoa cancelar. Lança erro se a câmera não abrir.
export async function abrirCamera(modo) {
  if (!navigator.mediaDevices?.getUserMedia || (modo === 'video' && !window.MediaRecorder)) throw new Error('Este navegador não tem câmera dentro do app.');
  const fluxo = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 }, frameRate: { ideal: 30, max: 30 } } });
  const d = document.createElement('dialog'), v = document.createElement('video'), tempo = document.createElement('p'), ok = document.createElement('button'), sair = document.createElement('button');
  d.setAttribute('aria-label', modo === 'video' ? 'Filmar' : 'Fotografar');
  d.style.cssText = 'margin:0;border:0;padding:0;width:100vw;max-width:none;height:100dvh;max-height:none;background:#1C1830;color:#fff;box-sizing:border-box';
  const caixa = document.createElement('div'); caixa.style.cssText = 'display:flex;flex-direction:column;height:100%;box-sizing:border-box;padding:12px;padding-bottom:max(12px,env(safe-area-inset-bottom))';
  v.muted = v.playsInline = v.autoplay = true; v.style.cssText = 'flex:1;min-height:0;width:100%;object-fit:contain';
  tempo.setAttribute('role', 'status'); tempo.style.cssText = 'margin:8px 0 0;text-align:center';
  tempo.textContent = modo === 'video' ? 'De perfil, corpo inteiro. Até 60 segundos.' : 'Enquadre e toque em Tirar foto.';
  ok.type = sair.type = 'button'; ok.textContent = modo === 'video' ? 'Começar a gravar' : 'Tirar foto'; sair.textContent = 'Cancelar';
  ok.style.cssText = 'background:#fff;color:#321D70;border-color:#fff'; sair.style.cssText = 'background:transparent;color:#fff;border-color:#fff';
  caixa.append(v, tempo, ok, sair); d.append(caixa); document.body.append(d);
  let grav = null, relogio = 0, limite = 0;
  try {
    v.srcObject = fluxo; d.showModal(); v.play().catch(() => {});
    return await new Promise((certo, ruim) => {
      let desistiu = false;
      const desistir = () => { desistiu = true; certo(null); };
      sair.onclick = desistir; d.oncancel = e => { e.preventDefault(); desistir(); }; d.onclose = desistir;
      fluxo.getVideoTracks()[0].onended = () => { if (!grav) ruim(new Error('A câmera foi desligada.')); };
      const encerrar = () => { if (grav && grav.state !== 'inactive') grav.stop(); };
      ok.onclick = () => {
        if (modo === 'foto') {
          if (!v.videoWidth) { tempo.textContent = 'A câmera ainda está abrindo.'; return; }
          const c = document.createElement('canvas'); c.width = v.videoWidth; c.height = v.videoHeight; c.getContext('2d').drawImage(v, 0, 0);
          c.toBlob(b => (b ? certo(new File([b], 'foto.jpg', { type: 'image/jpeg' })) : ruim(new Error('Não foi possível tirar a foto.'))), 'image/jpeg', 0.92); return;
        }
        if (grav) { encerrar(); return; }
        const tipo = ['video/mp4;codecs=avc1', 'video/webm;codecs=vp8', 'video/webm', 'video/mp4'].find(t => MediaRecorder.isTypeSupported(t));
        const partes = [], ini = performance.now();
        try { grav = new MediaRecorder(fluxo, { ...(tipo ? { mimeType: tipo } : {}), videoBitsPerSecond: 4e6 }); } catch (e) { ruim(e); return; }
        grav.ondataavailable = e => { if (e.data.size) partes.push(e.data); };
        grav.onerror = e => ruim(e.error || new Error('A gravação falhou.'));
        grav.onstop = () => {
          if (desistiu) return; if (!partes.length) { ruim(new Error('A gravação saiu vazia.')); return; }
          const t = (grav.mimeType || tipo || 'video/webm').split(';')[0]; certo(new File(partes, 'video.' + (t.includes('mp4') ? 'mp4' : 'webm'), { type: t }));
        };
        grav.start(1000); ok.textContent = 'Parar e analisar'; limite = setTimeout(encerrar, MAX_MS);
        const marca = () => { tempo.textContent = 'Gravando: ' + Math.floor((performance.now() - ini) / 1000) + ' s de 60'; }; marca(); relogio = setInterval(marca, 1000);
      };
      ok.focus();
    });
  } finally {
    clearInterval(relogio); clearTimeout(limite); d.onclose = null;
    if (grav && grav.state !== 'inactive') grav.stop();
    fluxo.getTracks().forEach(t => t.stop()); v.srcObject = null; if (d.open) d.close(); d.remove();
  }
}
