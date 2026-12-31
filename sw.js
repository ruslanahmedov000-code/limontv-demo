/* Only the static shell is cached. Catalog and media always use the network. */
var CACHE='limontv-demo-shell-v0.2.8-apk0105';
var ASSETS=['./','./index.html','./style.css?v=028','./js/app.js?v=028a','./js/stats.js?v=028','./js/hls.min.js','./manifest.webmanifest','./manifest.webmanifest?v=3','./assets/brand-v3.png','./assets/icon-192-v3.png','./assets/icon-192-v3.png?v=3','./assets/icon-512-v3.png','./assets/icon-512-v3.png?v=3','./assets/icon-180-v3.png','./assets/flag-az.png','./apple-touch-icon.png','./apple-touch-icon-precomposed.png','./apple-touch-icon-120-v3.png','./apple-touch-icon-152-v3.png','./apple-touch-icon-167-v3.png','./apple-touch-icon-180-v3.png','./favicon-v3.ico','./favicon-v3.ico?v=3','./favicon-32-v3.png','./favicon-32-v3.png?v=3'];
self.addEventListener('install',function(e){e.waitUntil(caches.open(CACHE).then(function(c){return c.addAll(ASSETS)}))});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(keys){return Promise.all(keys.filter(function(k){return k.indexOf('limontv-demo-shell-')===0&&k!==CACHE}).map(function(k){return caches.delete(k)}))}).then(function(){return self.clients.claim()}))});
self.addEventListener('fetch',function(e){var u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||e.request.headers.has('range'))return;
  var path=u.pathname;if(/\/media\/|\/catalog\.json$|\/android\//.test(path))return;
  if(e.request.mode==='navigate'){e.respondWith(fetch(e.request).catch(function(){return caches.match('./index.html')}));return}
  if(!ASSETS.some(function(a){return new URL(a,self.location.href).pathname===path}))return;
  e.respondWith(fetch(e.request).then(function(r){if(r.ok&&r.type==='basic'){var copy=r.clone();caches.open(CACHE).then(function(c){c.put(e.request,copy)})}return r}).catch(function(){return caches.match(e.request)}))
});
