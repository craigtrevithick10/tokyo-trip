(()=>{
const FILE='iphone.trip',N=600000,$=i=>document.getElementById(i);
const idb=()=>new Promise((y,n)=>{const r=indexedDB.open('trip',1);r.onupgradeneeded=()=>r.result.createObjectStore('s');r.onsuccess=()=>y(r.result);r.onerror=()=>n(r.error)});
const kv=(m,f)=>idb().then(d=>new Promise((y,n)=>{const t=d.transaction('s',m),r=f(t.objectStore('s'));t.oncomplete=()=>{d.close();y(r.result)};t.onerror=t.onabort=()=>{d.close();n(t.error)}}));
const get=k=>kv('readonly',s=>s.get(k)),set=o=>kv('readwrite',s=>{let r;for(const k in o)r=s.put(o[k],k);return r});
const down=async()=>{const c=new AbortController(),t=setTimeout(()=>c.abort(),25000);try{const r=await fetch(FILE+'?t='+Date.now(),{cache:'no-store',signal:c.signal});if(!r.ok)throw Error('http');return await r.arrayBuffer()}finally{clearTimeout(t)}};
const okf=b=>b.byteLength>50&&new TextDecoder().decode(new Uint8Array(b,0,5))==='TRIPI';
const mk=async(pw,b)=>{const p=pw.toUpperCase().replace(/[^A-Z0-9]/g,''),k=await crypto.subtle.importKey('raw',new TextEncoder().encode(p),'PBKDF2',false,['deriveKey']);return crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt:new Uint8Array(b,5,16),iterations:N},k,{name:'AES-GCM',length:256},false,['decrypt'])};
const open_=async(k,b)=>new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:new Uint8Array(b,21,12)},k,new Uint8Array(b,33)));
const same=(a,b)=>{if(a.byteLength!==b.byteLength)return false;const x=new Uint8Array(a),y=new Uint8Array(b);for(let i=0;i<33;i++)if(x[i]!==y[i])return false;return true};
let key,cur;
/* The page inside asks this for updates. A new copy is kept only if it opens with the same passcode. */
const TripApp={async refresh(){const say=s=>window.tripStatus&&window.tripStatus(s);try{const b=await down();if(!okf(b))throw Error('file');if(same(b,cur))return say('ok');await open_(key,b);await set({file:b});cur=b;window.tripUpdate&&window.tripUpdate()}catch(e){say('offline')}},check(){return this.refresh()}};
const show=h=>{window.TripApp=TripApp;document.open();document.write(h);document.close()};
const lock=()=>{$('lock').hidden=false;$('f').onsubmit=async e=>{e.preventDefault();$('b').disabled=true;$('m').textContent='Opening…';let b;
try{b=await down();if(!okf(b))throw Error('file')}catch(x){$('m').textContent='Couldn’t load. Check your internet and try again.';$('b').disabled=false;return}
try{const k=await mk($('p').value,b),h=await open_(k,b);key=k;cur=b;try{await set({key:k,file:b})}catch(x){}show(h)}catch(x){$('m').textContent='That passcode didn’t work. Check it and try again.';$('b').disabled=false}}};
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
try{navigator.storage?.persist?.()}catch(e){}
(async()=>{try{key=await get('key');cur=await get('file');if(key&&cur)return show(await open_(key,cur))}catch(e){}lock()})();
})();
