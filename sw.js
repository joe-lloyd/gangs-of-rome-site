const prefix='gangs-of-rome-'
const cache=prefix+'434a2f50e19b'
const home=new URL('./',location.href)
const shell=['./','manifest.webmanifest','icon.svg','favicon.ico','icon-192.png'].map(file=>new URL(file,home).href)
async function install(){
 const store=await caches.open(cache)
 await store.addAll(shell.map(file=>new Request(file,{cache:'reload'})))
 await skipWaiting()
}
async function activate(){
 const names=await caches.keys()
 await Promise.all(names.filter(name=>name.startsWith(prefix)&&name!==cache).map(name=>caches.delete(name)))
 await clients.claim()
}
async function download(store){
 const response=await fetch(home,{cache:'no-cache'})
 if(!response.ok)throw new Error('Status '+response.status)
 await store.put(home.href,response.clone())
 return response
}
async function page(event){
 const store=await caches.open(cache)
 const saved=await store.match(home.href)
 const fresh=download(store)
 event.waitUntil(fresh.catch(()=>undefined))
 if(!saved)return fresh
 const patience=new Promise(resolve=>{setTimeout(resolve,3000,saved)})
 return Promise.race([fresh,patience]).catch(()=>saved)
}
addEventListener('install',event=>{event.waitUntil(install())})
addEventListener('activate',event=>{event.waitUntil(activate())})
addEventListener('fetch',event=>{
 const {request}=event
 const {origin,pathname}=new URL(request.url)
 const file=origin+pathname
 if(request.mode==='navigate'&&(file===home.href||file===home.href+'index.html'))event.respondWith(page(event))
 else if(request.mode!=='navigate'&&shell.includes(file))event.respondWith(caches.match(file).then(saved=>saved??fetch(request)))
})
