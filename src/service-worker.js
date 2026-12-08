const files = __APP_SHELL_FILES__;
const scope = self.registration.scope;
const cachePrefix = `kwyjibo-shell:${scope}:`;
const cacheName = cachePrefix + __APP_SHELL_VERSION__;
const shellUrl = new URL('index.html', scope).href;
const assetUrls = new Set(files.filter((file) => file !== 'index.html').map((file) => new URL(file, scope).href));

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(cacheName).then((cache) => cache.addAll(files.map((file) => new URL(file, scope).href))));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(keys
      .filter((key) => key.startsWith(cachePrefix) && key !== cacheName)
      .map((key) => caches.delete(key)))),
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') {
    return;
  }

  if (event.request.mode === 'navigate') {
    event.respondWith(fetch(event.request).catch(async () => {
      const cached = await (await caches.open(cacheName)).match(shellUrl);
      if (!cached) {
        throw new Error('Offline app shell is unavailable.');
      }
      return cached;
    }));
  } else if (assetUrls.has(event.request.url)) {
    event.respondWith(caches.open(cacheName).then(async (cache) =>
      (await cache.match(event.request, { ignoreVary: true })) || fetch(event.request)));
  }
});
