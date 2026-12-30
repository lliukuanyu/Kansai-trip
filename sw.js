// 離線快取：第一次用網路打開後，之後沒網路也能開
const CACHE='kansai-fb85e6dbf9';
const CORE=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
 // 網頁本身：有網路就直接拿最新版（最多等 2.5 秒），沒網路或太慢才用手機裡存的那份
 if(r.mode==='navigate'){e.respondWith(caches.open(CACHE).then(async c=>{
  const net=fetch(r,{cache:'no-store'}).then(res=>{if(res.ok)c.put('./index.html',res.clone());return res});
  const slow=new Promise(ok=>setTimeout(ok,2500,null));
  const first=await Promise.race([net.catch(()=>null),slow]);if(first&&first.ok)return first;
  const hit=await c.match('./index.html');if(hit){e.waitUntil(net.catch(()=>{}));return hit}
  return (await net.catch(()=>null))||new Response('離線中，請先用網路打開一次',{headers:{'Content-Type':'text/plain;charset=utf-8'}})}));return}
 // 同網站檔案與 Google 字型：快取優先
 if(u.origin===location.origin||/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)){e.respondWith(caches.open(CACHE).then(async c=>{const hit=await c.match(r);if(hit)return hit;try{const res=await fetch(r);if(res.ok||res.type==='opaque')c.put(r,res.clone());return res}catch(_){return hit||Response.error()}}))}
});
