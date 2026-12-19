// Only the public offline reader is cached. No API, student data, or original files.
const nameOfCache='beyza-reader-1'
self.addEventListener('install',e=>e.waitUntil(caches.open(nameOfCache).then(c=>c.addAll(['/offline.html','/offline.js','/offline.css'])).then(()=>self.skipWaiting())))
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()))
self.addEventListener('fetch',e=>{
 const url=new URL(e.request.url)
 if(url.origin!==self.location.origin||e.request.method!=='GET')return
 if(e.request.mode==='navigate'&&!url.pathname.startsWith('/api/')&&!url.pathname.includes('.')){
 e.respondWith(fetch(e.request).catch(()=>caches.match('/offline.html')))
 }else if(['/offline.js','/offline.css'].includes(url.pathname)){e.respondWith(caches.match(url.pathname).then(r=>r||fetch(e.request)))}
})
