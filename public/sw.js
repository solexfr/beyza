// Eski önbellek çalışanını kaldırır (eski arayüz legacy/ui-v1 içinde).
self.addEventListener('install',()=>self.skipWaiting())
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.map(n=>caches.delete(n)))).then(()=>self.registration.unregister())))
