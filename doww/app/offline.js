const root=self.registration.scope, key='saww-doww-web-e2a01866e047e482-icons1', files=["app-5b8885225cb6.json","bank-0eb69acd87f6.js","bank-241d4b735d5b.js","bank-3a46b930dc9b.js","bank-3ed50d79ccd2.js","bank-6b652b954932.js","bank-70f2fb3e591b.js","bank-73e8f7aabc81.js","bank-7b0bddae5be7.js","bank-8034d4d37e4b.js","bank-87ce7d67a664.js","bank-935347c0fe88.js","bank-9f0eb80991dc.js","bank-b46c6f3fb970.js","bank-e6f899df1775.js","bank-e7b944f09fb3.js","bank-f10e9621b2e4.js","icon-180.png","icon-192.png","icon-512.png","manifest.webmanifest"]
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const cache=await caches.open(key)
 const response=await fetch(root,{cache:'reload'})
 if(!response.ok||!(await response.clone().text()).includes('window.phoneStart'))throw Error('No app')
 await cache.put(root,response)
 await cache.addAll(files.filter(f=>/^icon-|webmanifest$/.test(f)))
 for(const file of files.filter(f=>f.startsWith('bank-'))){
  const old=await caches.match(new URL(file,root))
  if(old)await cache.put(new URL(file,root),old)
 }
 await self.skipWaiting()
})()))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith('saww-doww-web-')&&k!==key)await caches.delete(k)
 await self.clients.claim()
})()))
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET'||!e.request.url.startsWith(root))return
 const file=new URL(e.request.url).pathname.slice(new URL(root).pathname.length)
 const main=!file||file==='index.html'
 if(!main&&!files.includes(file))return
 e.respondWith((async()=>{
  const cache=await caches.open(key),url=main?root:new URL(file,root)
  const hit=await cache.match(url)
  if(hit)return hit
  const r=await fetch(e.request)
  if(r.ok&&file.startsWith('bank-')&&!r.redirected&&!(r.headers.get('content-type')||'').includes('text/html')){
   try{await cache.put(url,r.clone())}catch{}
  }
  return r
 })())
})
