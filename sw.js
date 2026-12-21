// 4x4 Camp: la pagina e gli script prima dalla rete (così prendi sempre l'ultima versione); il resto subito dalla copia salvata, aggiornata in sottofondo
const C='camp-v14';
self.addEventListener('install',e=>{ self.skipWaiting(); e.waitUntil(caches.open(C).then(c=>c.addAll(['./','icon-192.png','icon-512.png','manifest.webmanifest']).catch(()=>{}))); });
self.addEventListener('activate',e=>{ e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C&&k!=='camp-state').map(k=>caches.delete(k)))).then(()=>self.clients.claim())); });
self.addEventListener('fetch',e=>{ const r=e.request; if(r.method!=='GET') return; const u=new URL(r.url);
  const same=u.origin===location.origin, cdn=/cdn\.jsdelivr\.net|fonts\.(googleapis|gstatic)/.test(u.host); if(!same&&!cdn) return; if(u.pathname.includes('/classifica')||u.pathname.startsWith('/radio-edt/')) return; /* la Radio EDT non si salva nella copia del gioco */
  const fresh=same&&(r.mode==='navigate'||/\.(html|webmanifest|js)$|\/$/.test(u.pathname));
  const net=()=>fetch(fresh?new Request(r,{cache:'no-cache'}):r).then(res=>{ if(res.ok){ const cp=res.clone(); caches.open(C).then(c=>c.put(r,cp)); } return res; });
  if(fresh){ e.respondWith(net().catch(()=>caches.match(r).then(m=>m||caches.match('./')))); return; }
  // modelli, foto, musica, voci e fisica: subito dalla copia salvata (apertura veloce, anche senza rete) e intanto si aggiorna la copia in sottofondo
  e.respondWith(caches.match(r).then(m=>{ const n=net().catch(()=>m); if(m){ try{ e.waitUntil(n.catch(()=>{})); }catch(x){} return m; } return n; })); });

// avvisi col gioco chiuso (Android/Chrome, solo se il giocatore li ha attivati): legge la classifica e avvisa di sorpassi e gara nuova
async function checkBoard(){ const c=await caches.open('camp-state'); const r=await c.match('./__state'); if(!r) return; const S=await r.json(); if(!S.url||!S.name) return;
  const d=await (await fetch(S.url+'?action=top')).json(); const me=S.name.toLowerCase(), news=[], now={};
  for(const id in S.names){ const rows=d[id]; if(!rows) continue; const i=rows.findIndex(x=>String(x.n).toLowerCase()===me); if(i<0) continue; now[id]=rows.slice(0,i).map(x=>String(x.n).toLowerCase());
    const old=(S.ahead||{})[id]; if(old) for(const x of rows.slice(0,i)) if(!old.includes(String(x.n).toLowerCase())) news.push({id,n:x.n,pos:i+1}); }
  const wk=Math.floor((Date.now()/864e5+3)/7), W=d._w;
  if(news.length){ const f=news[0]; await self.registration.showNotification('⚔️ '+f.n+' ti ha superato',{body:'su '+(S.names[f.id]||f.id)+': ora sei '+f.pos+'º'+(news.length>1?' (e altri '+(news.length-1)+' sorpassi)':'')+'. Vai a riprenderti il posto!',icon:'icon-192.png',badge:'icon-192.png',tag:'sorpasso'}); }
  else if(wk!==S.wk&&W&&S.names[W.tr]){ await self.registration.showNotification('🏁 Nuova gara della settimana',{body:S.names[W.tr]+': il primo a domenica prende +1000 € nel gioco',icon:'icon-192.png',badge:'icon-192.png',tag:'settimana'}); }
  S.ahead=Object.assign({},S.ahead,now); S.wk=wk; await c.put('./__state',new Response(JSON.stringify(S),{headers:{'content-type':'application/json'}})); }
self.addEventListener('periodicsync',e=>{ if(e.tag==='board') e.waitUntil(checkBoard().catch(()=>{})); });
self.addEventListener('message',e=>{ if(e.data==='checkBoard') e.waitUntil(checkBoard().catch(()=>{})); });
self.addEventListener('notificationclick',e=>{ e.notification.close(); e.waitUntil(self.clients.matchAll({type:'window'}).then(L=>{ for(const w of L) if('focus' in w) return w.focus(); return self.clients.openWindow('./'); })); });
