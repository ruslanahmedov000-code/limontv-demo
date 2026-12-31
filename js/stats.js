// Anonymous audience estimates, no account numbers, fingerprinting, or personal data.
(function(){
'use strict';
var endpoint='https://lemontv-live-stats.workspace-g-5439.chatgpt.site/api/heartbeat';
var optKey='lemontv.stats.optout',tokenKey='lemontv.stats.session.v1',prefix='lemontv.stats.tab.v1.';
var tabId='',fallbackToken='',timer=null,enabled=false,nowPlaying=false,channel='',pending=false,queued=false,lastSent=0,box=null;
function tokenHex(){if(!window.crypto||!crypto.getRandomValues)return '';var b=new Uint8Array(32);crypto.getRandomValues(b);return Array.prototype.map.call(b,function(x){return ('0'+x.toString(16)).slice(-2)}).join('')}
function isToken(s){return typeof s==='string'&&/^[0-9a-f]{64}$/.test(s)}
function read(key){try{return localStorage.getItem(key)}catch(e){return null}}
function put(key,value){try{localStorage.setItem(key,value);return true}catch(e){return false}}
function remove(key){try{localStorage.removeItem(key)}catch(e){}}
function readObject(key){try{return JSON.parse(read(key)||'null')}catch(e){return null}}
function tokenFor(now){
 var x=readObject(tokenKey);
 // A token is shared across live tabs; rotate after a day when the browser has been idle.
 if(x&&isToken(x.token)&&Number.isFinite(x.created)&&Number.isFinite(x.last)&&now>=x.created&&now>=x.last&&(now-x.created<86400000||now-x.last<120000)){x.last=now;put(tokenKey,JSON.stringify(x));return x.token}
 var t=tokenHex();if(!t)return '';
 var o={token:t,created:now,last:now};if(put(tokenKey,JSON.stringify(o)))return t;
 if(!fallbackToken)fallbackToken=t;return fallbackToken;
}
function aggregate(now){
 var own={at:now,playing:nowPlaying,channel:nowPlaying?channel:''},p=own.playing?own:null;
 if(!tabId)return own;
 try{
  if(!document.hidden||nowPlaying)put(prefix+tabId,JSON.stringify(own));else remove(prefix+tabId);
  var keys=[];for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);if(k&&k.indexOf(prefix)===0)keys.push(k)}
  keys.forEach(function(k){var a=readObject(k);if(!a||!Number.isFinite(a.at)||a.at>now||now-a.at>100000){remove(k);return}if(a.playing===true&&(!p||a.at>p.at))p=a});
 }catch(e){}
 return {playing:!!p,channel:p&&typeof p.channel==='string'?p.channel:''}
}
function body(now){var tok=tokenFor(now);if(!tok)return null;var state=aggregate(now);var data={token:tok,playing:state.playing};if(state.playing&&/^[a-z0-9-]{1,64}$/.test(state.channel))data.channel=state.channel;return data}
function request(data){return fetch(endpoint,{method:'POST',mode:'cors',credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)}).then(function(r){if(r.status===400&&data.channel){delete data.channel;return fetch(endpoint,{method:'POST',mode:'cors',credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)})}return r})}
function pulse(force){
 if(!enabled||!tabId||typeof fetch!=='function')return;
 if(document.hidden&&!nowPlaying){aggregate(Date.now());return}
 if(pending){queued=true;return}
 var now=Date.now();if(!force&&now-lastSent<12000)return;
 var payload=body(now);if(!payload)return;
 pending=true;lastSent=now;
 request(payload).catch(function(){}).then(function(){pending=false;if(queued){queued=false;if(enabled)pulse(true)}})
}
function playback(value,id){var changed=nowPlaying!==!!value||channel!==(value?id:'');nowPlaying=!!value;channel=value?String(id||''):'';if(enabled&&changed)pulse(true)}
function clearLocal(){remove(tokenKey);fallbackToken='';remove(prefix+tabId);try{var keys=[];for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);if(k&&k.indexOf(prefix)===0)keys.push(k)}keys.forEach(remove)}catch(e){}}
function setEnabled(on){enabled=!!on;if(box)box.checked=enabled;if(!enabled){if(timer)clearInterval(timer);timer=null;clearLocal();return}if(!tabId)tabId=tokenHex();if(!timer)timer=setInterval(function(){pulse(false)},45000);pulse(true)}
function start(){box=document.getElementById('audience-opt');if(!box)return;setEnabled(read(optKey)!=='1');box.addEventListener('change',function(){put(optKey,box.checked?'0':'1');setEnabled(box.checked)})}
document.addEventListener('visibilitychange',function(){if(enabled)pulse(true)});
window.addEventListener('pagehide',function(){remove(prefix+tabId)});
window.addEventListener('pageshow',function(){if(enabled)pulse(true)});
window.addEventListener('storage',function(e){if(e.key===optKey)setEnabled(e.newValue!=='1')});
window.LemOnTvStats={playback:playback,start:start};
})();
