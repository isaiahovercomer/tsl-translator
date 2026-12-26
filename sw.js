// sw.js — 離線快取：程式本身先存起來；模型與語料用到才快取
const V = 'tsl-v0.20.8-lang3';
const SHELL = ['./', 'index.html', 'manifest.webmanifest', 'js/app.js', 'js/core.js', 'js/avatar.js', 'js/avatar2d.js', 'js/realplayer.js', 'js/avatar3d.js', 'js/vision.js', 'js/store.js', 'js/gloss.js', 'js/stt.js', 'js/guide.js', 'js/scenes.js', 'js/church.js', 'js/churchreview.js', 'js/collect.js', 'js/spot-client.js', 'js/recog-worker.js', 'js/model.js', 'js/offline.js', 'js/access.js', 'js/language.js', 'js/interface-language.js', 'js/translations.js', 'js/translation-patterns.js', 'icons/icon.svg', 'icons/icon-192.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: 'reload' }))))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V && k !== 'tsl-models-v0.20.3').map(k => caches.delete(k))))); self.clients.claim(); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  // MediaPipe 模型與 wasm、three.js、3D 人像：快取優先（檔案大、版本固定）
  if (['cdn.jsdelivr.net', 'storage.googleapis.com', 'resources.gti.upf.edu'].includes(u.hostname)) {
    e.respondWith(caches.open('tsl-models-v0.20.3').then(async c => fetch(e.request).then(async r => { if (r.ok) await c.put(e.request, r.clone()); return r; }).catch(async () => (await c.match(e.request)) || Response.error())));
    return;
  }
  if (u.origin !== location.origin) return;
  // 3D 人像檔與已下載的語料骨架：不會改，快取優先（只下載一次）
  if (/\.mp4$/.test(u.pathname)) return;   // 影片交給瀏覽器（要支援分段讀取）
  if (/\/avatars\/|\/corpus\/signs\/|\/models\/|\/realistic\/.+\.png$/.test(u.pathname)) {
    e.respondWith(caches.open('tsl-models-v0.20.3').then(async c => fetch(e.request).then(async r => { if (r.ok) await c.put(e.request, r.clone()); return r; }).catch(async () => (await c.match(e.request)) || Response.error())));
    return;
  }
  // 自己的檔案與語料：網路優先，離線時用快取
  e.respondWith(fetch(e.request).then(async r => { if (r.ok) await (await caches.open(V)).put(e.request, r.clone()); return r; }).catch(() => caches.match(e.request)));
});
