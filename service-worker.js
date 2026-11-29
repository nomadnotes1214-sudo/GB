const CACHE_NAME = 'photovault-shell-v2';
const APP_SHELL = [
    './',
    './index.html',
    './style.css',
    './script.js',
    './pwa.js',
    './supabase-config.js',
    './manifest.webmanifest',
    './icon.svg',
    './icon-192.png',
    './icon-512.png'
];
const STATIC_ASSETS = new Set([
    'index.html',
    'style.css',
    'script.js',
    'pwa.js',
    'supabase-config.js',
    'manifest.webmanifest',
    'icon.svg',
    'icon-192.png',
    'icon-512.png'
]);

self.addEventListener('install', function (event) {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(function (cache) {
                return cache.addAll(APP_SHELL);
            })
            .then(function () {
                return self.skipWaiting();
            })
    );
});

self.addEventListener('activate', function (event) {
    event.waitUntil(
        caches.keys()
            .then(function (cacheNames) {
                return Promise.all(cacheNames
                    .filter(function (cacheName) {
                        return cacheName.startsWith('photovault-shell-') && cacheName !== CACHE_NAME;
                    })
                    .map(function (cacheName) {
                        return caches.delete(cacheName);
                    }));
            })
            .then(function () {
                return self.clients.claim();
            })
    );
});

self.addEventListener('fetch', function (event) {
    const request = event.request;
    if (request.method !== 'GET') {
        return;
    }

    const requestUrl = new URL(request.url);
    if (requestUrl.origin !== self.location.origin) {
        return;
    }

    if (request.mode === 'navigate') {
        event.respondWith(
            fetch(request)
                .then(function (response) {
                    if (response.ok) {
                        const responseCopy = response.clone();
                        caches.open(CACHE_NAME).then(function (cache) {
                            return cache.put('./index.html', responseCopy);
                        }).catch(function (error) {
                            console.error('Unable to update the offline app page:', error);
                        });
                    }
                    return response;
                })
                .catch(function () {
                    return caches.match('./index.html').then(function (cachedPage) {
                        if (!cachedPage) {
                            throw new Error('PhotoVault has not been opened online on this device yet.');
                        }
                        return cachedPage;
                    });
                })
        );
        return;
    }

    const scopePath = new URL(self.registration.scope).pathname;
    if (!requestUrl.pathname.startsWith(scopePath)) {
        return;
    }
    const assetPath = requestUrl.pathname.slice(scopePath.length);
    if (!STATIC_ASSETS.has(assetPath)) {
        return;
    }

    event.respondWith(
        caches.match(request)
            .then(function (cachedAsset) {
                if (cachedAsset) {
                    return cachedAsset;
                }
                return fetch(request).then(function (response) {
                    if (!response.ok) {
                        return response;
                    }
                    const responseCopy = response.clone();
                    caches.open(CACHE_NAME).then(function (cache) {
                        return cache.put(request, responseCopy);
                    }).catch(function (error) {
                        console.error('Unable to cache an app resource:', error);
                    });
                    return response;
                });
            })
    );
});
