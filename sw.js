/* Only the static shell is cached. Catalog and media always use the network. */
var CACHE='limontv-demo-shell-v0.2.6';
var ASSETS=['./','./index.html','./style.css?v=026','./js/app.js?v=026','./js/stats.js?v=026','./js/hls.min.js','./manifest.webmanifest','./assets/brand.png','./assets/icon-192.png','./assets/icon-512.png','./assets/icon-180.png','./assets/flag-az.png','./apple-touch-icon.png','./apple-touch-icon-precomposed.png','./apple-touch-icon-120-v2.png','./apple-touch-icon-152-v2.png','./apple-touch-icon-167-v2.png','./apple-touch-icon-180-v2.png','./favicon.ico','./favicon-32.png'];
self.addEventListener('install',function(e){e.waitUntil(caches.open(CACHE).then(function(c){return c.addAll(ASSETS)}))});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(keys){return Promise.all(keys.filter(function(k){return k.indexOf('limontv-demo-shell-')===0&&k!==CACHE}).map(function(k){return caches.delete(k)}))}).then(function(){return self.clients.claim()}))});
self.addEventListener('fetch',function(e){var u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||e.request.headers.has('range'))return;
  var path=u.pathname;if(/\/media\/|\/catalog\.json$|\/android\//.test(path))return;
  if(e.request.mode==='navigate'){e.respondWith(fetch(e.request).catch(function(){return caches.match('./index.html')}));return}
  if(!ASSETS.some(function(a){return new URL(a,self.location.href).pathname===path}))return;
  e.respondWith(fetch(e.request).then(function(r){if(r.ok&&r.type==='basic'){var copy=r.clone();caches.open(CACHE).then(function(c){c.put(e.request,copy)})}return r}).catch(function(){return caches.match(e.request)}))
});
