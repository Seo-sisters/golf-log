/* 그린노트 오프라인 캐시 — 앱을 고칠 때마다 VERSION 숫자를 올려 주세요 */
const VERSION = 'greennote-4.0.0';
const FONTS = 'greennote-fonts';
const FILES = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './icon-maskable-512.png', './apple-touch-icon.png',
  './assets/px/bag.png', './assets/px/cart.png', './assets/px/chart.png', './assets/px/driver.png', './assets/px/flag.png', './assets/px/hybrid.png', './assets/px/iron.png', './assets/px/journal.png', './assets/px/putter.png', './assets/px/settings.png', './assets/px/wedge.png', './assets/px/wood.png',
  './assets/bg/clubhouse.jpg', './assets/bg/course.jpg', './assets/bg/hole.jpg', './assets/bg/range.jpg', './assets/bg/scorebook.jpg', './assets/bg/simulator.jpg'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION && k !== FONTS).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  /* 손글씨 글씨체(구글 폰트): 한 번 받으면 휴대폰에 보관해서 인터넷 없이도 보여요 */
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com'){
    e.respondWith(caches.open(FONTS).then(async c => {
      const hit = await c.match(e.request);
      if (hit) return hit;
      try { const r = await fetch(e.request); if (r && (r.ok || r.type === 'opaque')) c.put(e.request, r.clone()); return r; }
      catch(err){ return new Response('', {status: 504}); }
    }));
    return;
  }
  if (url.origin !== location.origin) return;
  /* 저장해 둔 화면을 바로 보여주고, 인터넷이 되면 뒤에서 새 버전을 받아 둡니다 */
  e.respondWith(caches.open(VERSION).then(async c => {
    const hit = await c.match(e.request, {ignoreSearch: true});
    const net = fetch(e.request).then(r => { if (r && r.ok) c.put(e.request, r.clone()); return r; }).catch(() => null);
    return hit || (await net) || c.match('./index.html');
  }));
});
