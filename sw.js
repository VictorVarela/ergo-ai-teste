// Guarda o app inteiro no aparelho para funcionar sem internet. Só guarda o app, nunca imagens.
const VERSAO = '12da36dff213', ARQUIVOS = ["./aep.js","./angulos.js","./apple-touch-icon.png","./arquivos.js","./camera.js","./comparar.js","./dados.js","./explicar.js","./exposicao.js","./extras.js","./ferramentas.js","./ia.js","./icon-192.png","./icon-512.png","./index.html","./listas.js","./local.js","./manifest.webmanifest","./objetos.js","./olhar.js","./parecer.js","./pdf.js","./perito.js","./previa.js","./regras.js","./rostos.js","./vendor/blaze_face_full_range.tflite","./vendor/efficientdet_lite0.tflite","./vendor/pose_full.task","./vendor/vision_bundle.js","./vendor/vision_wasm_internal.js","./vendor/vision_wasm_internal.wasm","./visao.js"];
self.addEventListener('install', e => e.waitUntil(caches.open('ergo-' + VERSAO).then(async c => { for (const a of ARQUIVOS) { const r = await fetch(a, { cache: 'no-cache' }); if (!r.ok) throw new Error(a); await c.put(a, r); } await self.skipWaiting(); })));
self.addEventListener('activate', e => e.waitUntil((async () => { for (const n of await caches.keys()) if (n.startsWith('ergo-') && n !== 'ergo-' + VERSAO) await caches.delete(n); await self.clients.claim(); })()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith((async () => { const c = await caches.open('ergo-' + VERSAO); return await c.match(e.request.mode === 'navigate' ? './index.html' : e.request, { ignoreSearch: true }) || fetch(e.request); })());
});
