// ============================================
// Service Worker - مسار النجاح
// ============================================

const CACHE_NAME = 'masar-success-v1';
const STATIC_ASSETS = [
    './',
    './index.html',
    './css/style.css',
    './js/storage.js',
    './js/firebase-config.js',
    './js/auth.js',
    './js/tasks.js',
    './js/habits.js',
    './js/pomodoro.js',
    './js/learning.js',
    './js/goals.js',
    './js/assistant.js',
    './js/app.js',
    './manifest.json'
];

// تثبيت Service Worker
self.addEventListener('install', (event) => {
    console.log('📦 Service Worker: Installing...');

    event.waitUntil(
        caches.open(CACHE_NAME)
            .then((cache) => {
                console.log('📦 Service Worker: Caching files');
                // Cache files individually to avoid failure if one file is missing
                return Promise.allSettled(
                    STATIC_ASSETS.map(url =>
                        cache.add(url).catch(err => {
                            console.warn(`⚠️ Failed to cache: ${url}`, err);
                            return null;
                        })
                    )
                );
            })
            .then(() => self.skipWaiting())
            .catch(err => {
                console.error('❌ Service Worker installation failed:', err);
            })
    );
});

// تفعيل Service Worker
self.addEventListener('activate', (event) => {
    console.log('✅ Service Worker: Activated');

    event.waitUntil(
        caches.keys().then((cacheNames) => {
            return Promise.all(
                cacheNames
                    .filter((name) => name !== CACHE_NAME)
                    .map((name) => {
                        console.log('🗑️ Service Worker: Deleting old cache:', name);
                        return caches.delete(name);
                    })
            );
        }).then(() => self.clients.claim())
    );
});

// استراتيجية Cache-First مع Fallback للشبكة
self.addEventListener('fetch', (event) => {
    // تجاهل طلبات API
    if (event.request.url.includes('api.deepseek.com') ||
        event.request.url.includes('firebaseapp.com') ||
        event.request.url.includes('googleapis.com')) {
        return;
    }

    event.respondWith(
        caches.match(event.request)
            .then((cachedResponse) => {
                if (cachedResponse) {
                    // تحديث Cache في الخلفية
                    fetch(event.request)
                        .then((response) => {
                            if (response.ok) {
                                caches.open(CACHE_NAME)
                                    .then((cache) => cache.put(event.request, response));
                            }
                        })
                        .catch(() => { });

                    return cachedResponse;
                }

                return fetch(event.request)
                    .then((response) => {
                        if (response.ok && event.request.method === 'GET') {
                            const responseClone = response.clone();
                            caches.open(CACHE_NAME)
                                .then((cache) => cache.put(event.request, responseClone));
                        }
                        return response;
                    })
                    .catch(() => {
                        // صفحة Offline للتنقل
                        if (event.request.mode === 'navigate') {
                            return caches.match('./index.html');
                        }
                    });
            })
    );
});

// رسالة للتحديث
self.addEventListener('message', (event) => {
    if (event.data === 'skipWaiting') {
        self.skipWaiting();
    }
});
