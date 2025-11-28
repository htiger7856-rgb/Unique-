const CACHE_NAME = 'colorful-billing-v1';
const TO_CACHE = [
  '/',
  '/index.html',
  '/manifest.json',
];

// On install — pre-cache basic files
self.addEventListener('install', event => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(TO_CACHE).catch(()=>{}))
  );
});

// Activate — cleanup old caches
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys => Promise.all(
      keys.map(k => { if(k !== CACHE_NAME) return caches.delete(k); })
    ))
  );
  self.clients.claim();
});

// Fetch — respond from cache, fallback to network
self.addEventListener('fetch', event => {
  const req = event.request;
  if(req.method !== 'GET') return;
  event.respondWith(
    caches.match(req).then(cacheRes => cacheRes || fetch(req).then(netRes => {
      return netRes;
    }).catch(()=> caches.match('/index.html'))
    )
  );
});
