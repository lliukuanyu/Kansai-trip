// 離線快取：第一次用網路打開後，之後沒網路也能開
const CACHE='kansai-4bd0da27d7';
const CORE=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
 // 網頁本身：先用快取秒開，背景再抓新版（下次打開就是新版）
 if(r.mode==='navigate'){e.respondWith(caches.open(CACHE).then(async c=>{const hit=await c.match('./index.html');
  const old=hit?await hit.clone().text():null;
  const net=fetch(r,{cache:'no-store'}).then(async res=>{if(!res.ok)return res;const txt=await res.clone().text();await c.put('./index.html',res.clone());
    // 背景抓到的新版和手機裡的不一樣，就通知頁面跳出「行程已更新」
    if(old!==null&&txt!==old){const cs=await self.clients.matchAll({type:'window'});cs.forEach(cl=>cl.postMessage({type:'updated'}))}return res}).catch(()=>null);
  if(hit){e.waitUntil(net);return hit}return (await net)||new Response('離線中，請先用網路打開一次',{headers:{'Content-Type':'text/plain;charset=utf-8'}})}));return}
 // 同網站檔案與 Google 字型：快取優先
 if(u.origin===location.origin||/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)){e.respondWith(caches.open(CACHE).then(async c=>{const hit=await c.match(r);if(hit)return hit;try{const res=await fetch(r);if(res.ok||res.type==='opaque')c.put(r,res.clone());return res}catch(_){return hit||Response.error()}}))}
});
