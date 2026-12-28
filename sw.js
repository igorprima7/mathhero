/* שומר את כל קובצי המשחק במכשיר, כדי שיעבוד בלי רשת. pack.sh מעדכן את הגרסה לפי תוכן הקבצים */
const V = 'mathhero-40d2b29d6a';
const FILES = ['./', 'fonts.css', 'style.css', 'three.min.js', 'math.js', 'hero.js', 'world.js', 'game.js', 'manifest.json', 'icons/192.png', 'icons/512.png',
  'fonts/rubik-500-he.woff2', 'fonts/rubik-500-la.woff2', 'fonts/rubik-700-he.woff2', 'fonts/rubik-700-la.woff2', 'fonts/rubik-900-la.woff2', 'fonts/karantina-700-he.woff2', 'fonts/karantina-700-la.woff2'];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'no-cache' }))))));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('mathhero-') && x !== V).map(x => caches.delete(x))))));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(caches.open(V).then(c => c.match(e.request.mode === 'navigate' ? './' : e.request, { ignoreSearch: true })).then(r => r || fetch(e.request)));
});
