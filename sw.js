const V='yol-v4';
const CORE=["./", "index.html", "manifest.webmanifest", "favicon.png", "icon-192.png", "icon-512.png", "apple-touch-icon.png", "models/ambulance.glb", "models/bbrown.glb", "models/bkay.glb", "models/blarge.glb", "models/bred.glb", "models/bus.glb", "models/busstop.glb", "models/car1.glb", "models/car2.glb", "models/cone.glb", "models/firetruck.glb", "models/hydrant.glb", "models/light.glb", "models/path.glb", "models/person.glb", "models/police.glb", "models/pot.glb", "models/stop.glb", "models/taxi.glb", "models/townsign.glb", "models/trash.glb", "models/tree.glb", "models/truck.glb", "models/van.glb", "models/vespa.glb", "models/worker.glb"];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;
  if(r.mode==='navigate'){e.respondWith(fetch(r).then(res=>{const c=res.clone();caches.open(V).then(x=>x.put('index.html',c));return res}).catch(()=>caches.match('index.html')));return}
  e.respondWith(caches.match(r).then(m=>m||fetch(r).then(res=>{if(res.ok||res.type==='opaque'){const c=res.clone();caches.open(V).then(x=>x.put(r,c))}return res})))});
