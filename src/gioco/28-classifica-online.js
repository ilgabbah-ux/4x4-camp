/* ---------- Classifica online ---------- */
const BOARD_URL=/github\.io$/.test(location.hostname)?'https://script.google.com/macros/s/AKfycbxQJCErMT-JiD5kdxoErU8RM0Qgjbsfjo9om7t-ZlrlIQt297FrQwXGCIaeZ-4-tnRj/exec':'';
let CODE=(()=>{ try{ let c=localStorage.getItem('ridotte-code'); if(!c){ c=Array.from({length:8},()=>'abcdefghjkmnpqrstuvwxyz23456789'[Math.random()*31|0]).join(''); localStorage.setItem('ridotte-code',c); } return c; }catch(e){ return ''; } })();
const cleanNick=n=>String(n||'').replace(/[<>"'`\\]/g,'').replace(/\s+/g,' ').trim().slice(0,16);
function jsonp(params){ return new Promise((res,rej)=>{ if(!BOARD_URL){ rej(new Error('off')); return; }
  const cb='__c3d'+Math.random().toString(36).slice(2), sc=document.createElement('script'); const q=new URLSearchParams({...params,callback:cb}).toString();
  const tm=setTimeout(()=>{ cleanup(); rej(new Error('timeout')); },15000); function cleanup(){ clearTimeout(tm); window[cb]=()=>{ try{ delete window[cb]; }catch(e){} }; sc.remove(); } /* v181: una risposta arrivata tardi non trova più una funzione cancellata (dava «Script error.» dai telefoni lenti) */
  window[cb]=d=>{ cleanup(); res(d); }; sc.onerror=()=>{ cleanup(); rej(new Error('net')); }; sc.crossOrigin='anonymous'; sc.src=BOARD_URL+'?'+q; /* v181: gli errori dello script della classifica arrivano col testo vero, non «Script error.» */ document.head.append(sc); }); }
let boardData=null;
const codeOk=c=>/^[a-z0-9]{8}$/.test(c);
function setCode(c){ c=String(c||'').trim().toLowerCase(); if(!codeOk(c)) return false; CODE=c; try{ localStorage.setItem('ridotte-code',c); }catch(e){} return true; } /* stesso codice su due telefoni = stesso nome in classifica */
function myRank(id){ const rows=(boardData&&boardData[id])||[]; const i=save.name?rows.findIndex(r=>r.n.toLowerCase()===save.name.toLowerCase()):-1; return {rows,i}; }
const secIt=x=>x.toFixed(1).replace('.',',')+' s';
function rankToast(id,t){ if(!TRACKS[id]) return; const {rows,i}=myRank(id); if(i<0){ if(rows.length>=10) toast('🏆 Classifica','fuori dai primi 10 su '+TRACKS[id].name,4200); return; } const me=rows[i], mio=Math.abs(me.t-t)<.06; const s2=i===0?(rows[1]?`${rows[1].n} è dietro di ${secIt(rows[1].t-me.t)}`:'per ora sei da solo'):`a ${secIt(me.t-rows[i-1].t)} da ${rows[i-1].n}`; toast(`🏆 Sei ${i+1}º su ${TRACKS[id].name}`,(mio?'':'col tuo tempo migliore '+fmtT1(me.t)+' · ')+s2,4800); }
function shareChallenge(id){ const T=TRACKS[id], b=(save.best||{})[id]; if(!T||!b) return; const {rows,i}=myRank(id);
  const txt=`⚔️ Ti sfido: ho fatto ${fmtT1(b)} su ${T.name} in 4x4 Camp: Ridotte Inserite`+(i>=0?` (${i+1}º in classifica)`:'')+`. Apri il link e battimi 👉`, url='https://ilgabbah-ux.github.io/4x4-camp/?sfida='+id+'&t='+(Math.round(b*10)/10)+(save.name?'&n='+encodeURIComponent(save.name):'');
  if(navigator.share) navigator.share({title:'4x4 Camp: Ridotte Inserite',text:txt,url}).catch(()=>{}); else window.open('https://wa.me/?text='+encodeURIComponent(txt+' '+url),'_blank'); }
/* gara della settimana: ogni lunedì un percorso diverso (stessa formula dello script), classifica coi soli tempi della settimana, premi al podio */
const weekK=()=>Math.floor((Date.now()/864e5+3)/7), weekTr=k=>ORDER[((k%ORDER.length)+ORDER.length)%ORDER.length], WPRIZE=[1000,600,300], PPRIZE=[400,250,150];
function weekInfo(){ const W=boardData&&boardData._w; const k=weekK(); return W&&W.k===k?W:{k,tr:weekTr(k),rows:[]}; }
function ovWeek(){ const E=$('#ovWeek'); if(!E) return; if(!BOARD_URL){ E.hidden=true; return; } const W=weekInfo(), T=TRACKS[W.tr]; if(!T){ E.hidden=true; return; } const lk=T.locked&&T.locked();
  const me=save.name?W.rows.findIndex(r=>r.n.toLowerCase()===save.name.toLowerCase()):-1, r0=W.rows[0];
  const l3=lk?'🔒 si apre più avanti nei percorsi':(r0?`1º ${r0.n} ${fmtT1(r0.t)}`+(me>0?` · tu ${me+1}º`:me===0?' · sei tu!':''):'nessun tempo: fai il primo')+` · 1º +${eur(WPRIZE[0])}`;
  E.innerHTML=`<span style="font-size:24px">🏁</span><span><b>Gara della settimana</b><br>${T.name} · fino a domenica<br><small>${l3}</small></span><span class="go">${me>=0?'Migliora':'Gioca'} ›</span>`; E.hidden=false;
  const sh=el('span','go','📣'); sh.title='Manda il riepilogo al gruppo'; sh.style.marginLeft='6px'; sh.addEventListener('click',ev=>{ ev.stopPropagation(); shareWeek(); }); E.append(sh);
  E.onclick=()=>{ if($('#go').disabled) return; if(lk){ toast('🔒 '+T.name,'questo percorso si apre più avanti: la gara della settimana prossima sarà su un altro'); return; } ovRev(); ovMudFx(); auInit(); askSensors(); calibrate(); save.track=W.tr; persist(); $('#over').hidden=true; toGarage(); $('#garGo').click(); }; }
/* avvisi col gioco chiuso: la pagina lascia al service worker nome, chi ti sta davanti e la settimana (cache camp-state); il service worker ogni tanto legge la classifica (periodic sync, solo Android/Chrome) e avvisa */
async function notifOn(){ if(!window.Notification||!('serviceWorker' in navigator)){ toast('Avvisi non disponibili','questo telefono o browser non li permette'); return false; }
  let p=Notification.permission; if(p!=='granted') p=await Notification.requestPermission().catch(()=>'denied'); if(p!=='granted'){ toast('Avvisi bloccati','permesso negato: si riattiva dalle impostazioni del telefono per questa app'); return false; }
  save.notif=true; persist(); let bg=false; try{ const r=await navigator.serviceWorker.ready; if(r.periodicSync){ const st2=await navigator.permissions.query({name:'periodic-background-sync'}).catch(()=>null); if(!st2||st2.state==='granted'){ await r.periodicSync.register('board',{minInterval:6*3600e3}); bg=true; } } }catch(e){}
  toast('🔔 Avvisi attivi',bg?'ti avviso dei sorpassi e della gara nuova anche col gioco chiuso (il telefono decide quando controllare, di solito poche volte al giorno)':'questo telefono non permette controlli in sottofondo: gli avvisi arrivano quando apri il gioco',6500); notifState(); return true; }
async function notifState(){ try{ if(!('caches' in window)) return; const c=await caches.open('camp-state'); if(!save.notif||!save.name||!BOARD_URL){ await c.delete('./__state'); return; }
  const names={}; for(const id of ORDER) names[id]=TRACKS[id].name; await c.put('./__state',new Response(JSON.stringify({url:BOARD_URL,name:save.name,ahead:save.ahead||{},wk:weekK(),names}),{headers:{'content-type':'application/json'}})); }catch(e){} }
/* riepilogo da mandare nel gruppo: chi ha vinto la settimana scorsa, la gara nuova, la classifica attuale e il link */
function shareWeek(){ const W=weekInfo(), P=boardData&&boardData._wp, T=TRACKS[W.tr], md=['🥇','🥈','🥉']; let txt=`🏁 4x4 Camp: Ridotte Inserite\nGara della settimana: ${T?T.name:''} (fino a domenica)`;
  if(W.rows.length) txt+='\n'+W.rows.slice(0,3).map((r,i)=>`${md[i]} ${r.n} ${fmtT1(r.t)}`).join('\n'); else txt+='\nNessun tempo ancora: chi la fa per primo?';
  if(P&&P.rows&&P.rows.length&&TRACKS[P.tr]) txt+=`\n\nSettimana scorsa su ${TRACKS[P.tr].name}: `+P.rows.map((r,i)=>`${md[i]} ${r.n} ${fmtT1(r.t)}`).join(' · ');
  txt+=`\nIl primo prende +${eur(WPRIZE[0])} nel gioco 👉`; const url='https://ilgabbah-ux.github.io/4x4-camp/';
  if(navigator.share) navigator.share({title:'Gara della settimana',text:txt,url}).catch(()=>{}); else window.open('https://wa.me/?text='+encodeURIComponent(txt+' '+url),'_blank'); }
/* sfida a due: chi apre il link di "Sfida un amico" trova nel menù la sfida su quel percorso (aperto anche se bloccato) e all'arrivo sa se l'ha vinta */
{ try{ const q=new URLSearchParams(location.search), id=q.get('sfida'), t=Number(q.get('t')); if(id&&TRACKS[id]&&t>30&&t<3600){ save.chal={id,t,n:(q.get('n')||'un amico').slice(0,16)}; persist(); history.replaceState(null,'',location.pathname); } }catch(e){} }
function chalCard(){ let E=$('#ovChal'); const C=save.chal; if(!C||!TRACKS[C.id]||(save.name&&C.n.toLowerCase()===save.name.toLowerCase())){ if(E) E.hidden=true; return; }
  if(!E){ E=document.createElement('div'); E.id='ovChal'; E.className='ovChal'; const W=$('#ovWeek'); if(!W) return; W.before(E); }
  const T=TRACKS[C.id]; E.innerHTML=`<span style="font-size:24px">⚔️</span><span><b>Sfida di ${C.n}</b><br>batti ${fmtT1(C.t)} su ${T.name}<br><small>${save.best&&save.best[C.id]?'il tuo record: '+fmtT1(save.best[C.id])+(save.best[C.id]<C.t?' · già battuto!':''):'percorso aperto per la sfida'}</small></span><span class="go">Accetta ›</span>`; E.hidden=false;
  E.onclick=()=>{ if($('#go').disabled) return; ovRev(); ovMudFx(); auInit(); askSensors(); calibrate(); save.track=C.id; persist(); $('#over').hidden=true; toGarage(); $('#garGo').click(); }; }
function chalDone(id,t){ const C=save.chal; if(!C||C.id!==id) return; const d=C.t-t; setTimeout(()=>toast(d>0?`⚔️ Sfida vinta contro ${C.n}!`:`⚔️ Sfida persa contro ${C.n}`,d>0?`l'hai battuto di ${secIt(d)} · mandagli la rivincita dal tasto Sfida`:`ti mancano ${secIt(-d)}: riprova`,6500),19500); if(d>0){ save.chal=null; persist(); } }
/* missioni del giorno: tre obiettivi brevi scelti dalla data, 150 € l'uno e 200 € in più se le fai tutte */
const dayKey=()=>{ const d=new Date(); return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate(); }, MIS_PAY=150, MIS_ALL=200;
const MISP=[['vetta','Arriva in vetta su un percorso qualsiasi'],['pulito','Arriva in vetta senza chiamare Purcello'],['intatto','Arriva in vetta col mezzo intatto'],['drone','Fai una foto col drone da 70 in su'],['record','Migliora un tuo record'],['week','Finisci il percorso della gara della settimana'],['two','Arriva in vetta 2 volte oggi'],['sprint','Fai una gara veloce'],['trk','']];
function misToday(){ const k=dayKey(); if(!save.mis||save.mis.d!==k){ let h=0; for(const c of k) h=(h*31+c.charCodeAt(0))>>>0; const pool=MISP.map(x=>x[0]), pick=[]; while(pick.length<3){ h=(h*1103515245+12345)>>>0; const x=pool[h%pool.length]; if(!pick.includes(x)) pick.push(x); }
    const open=ORDER.filter(id=>!(TRACKS[id].locked&&TRACKS[id].locked())); save.mis={d:k,list:pick,done:{},n:0,trk:open[h%open.length]||'colle',all:false}; persist(); } return save.mis; }
function misTxt(id){ const M=misToday(); return id==='trk'?`Arriva in vetta su ${TRACKS[M.trk]?TRACKS[M.trk].name:''}`:(MISP.find(x=>x[0]===id)||['',''])[1]; }
function misHit(id){ const M=misToday(); if(!M.list.includes(id)||M.done[id]) return; M.done[id]=1; const nd=Object.keys(M.done).length; let pay=MIS_PAY; if(nd===3&&!M.all){ M.all=true; pay+=MIS_ALL; } save.money=(save.money||0)+pay; persist();
  setTimeout(()=>toast(`🎯 Missione fatta (${nd}/3)`,misTxt(id)+` · +${eur(pay)}`+(nd===3?' con il bonus di tutte e tre':''),5200),7200); try{ ovMis(); }catch(e){} }
function misArrive(id,t,nb){ const M=misToday(); M.n=(M.n||0)+1; persist(); misHit('vetta'); if(st.rescues===0) misHit('pulito'); { const D0=st.dmg0||{}; if(['gomme','coppa','semiassi','carrozzeria'].every(k=>(st.dmg[k]||0)-(D0[k]||0)<10)) misHit('intatto'); }
  if(nb) misHit('record'); if(id===weekTr(weekK())) misHit('week'); if(M.n>=2) misHit('two'); if(id===M.trk) misHit('trk'); }
function ovMis(){ const E=$('#ovMis'); if(!E) return; const M=misToday(), nd=Object.keys(M.done).length;
  E.innerHTML=`<span style="font-size:24px">🎯</span><span><b>Missioni di oggi · ${nd}/3</b><br>`+M.list.map(x=>(M.done[x]?'✅ ':'▫️ ')+misTxt(x)).join('<br>')+`<br><small>${eur(MIS_PAY)} l'una${M.all?' · tutte fatte!':' · tutte e tre: +'+eur(MIS_ALL)}</small></span>`; E.hidden=false; E.onclick=null; }
/* gara della settimana: chi la finisce prende comunque un premio, una volta a settimana */
const WJOIN=200;
function weekJoin(id){ const k=weekK(); if(id!==weekTr(k)||save.wJoin===k) return; save.wJoin=k; payPrize(WJOIN,'🏁 Hai fatto la gara della settimana',`+${eur(WJOIN)} per esserci · il podio di domenica prende fino a +${eur(WPRIZE[0])}`,12000); }
/* gara veloce: un assaggio di circa un minuto (60 m) con la sua classifica; v185 accorciata da 2 minuti */
const SPRINTS={sp_gal:{tr:'jafferau',a:210,b:272,name:'Galleria dei Saraceni',sub:'nel buio della galleria fino all\'uscita'},sp_bandito:{tr:'bandito',a:246,b:306,name:'Mulattiera del Bandito',sub:'il guado e la rampa fino alle pietre della mulattiera'}};
let sprintGo=null;
function sprintStart(id){ const S=SPRINTS[id]; if(!S) return; save.track=S.tr; persist(); sprintGo=id; $('#garGo').click(); }
function sprintEnd(){ const S=st.sprint; if(!S||st.done) return; st.done=true; st.running=false; clearResume(); dropWinch(); const t=st.time-S.t0, P=SPRINTS[S.id];
  save.spBest=save.spBest||{}; const nb=!save.spBest[S.id]||t<save.spBest[S.id]; if(nb) save.spBest[S.id]=t; persist(); misHit('sprint'); if(save.name) submitScore(S.id,t,st.rescues,false);
  const rows=((boardData&&boardData[S.id])||[]); showMsg('Gara veloce',P.name,(nb?'Nuovo record! ':'')+`Tempo ${fmtT1(t)}.`+(rows[0]?` Il primo in classifica è ${rows[0].n} con ${fmtT1(rows[0].t)}.`:' Sei il primo a farla.'),[['Tempo',fmtT1(t),''],['Il tuo record',fmtT1(save.spBest[S.id]),'']],'Torna al garage','SPRINT');
  let RB=$('#msgRetry'); if(!RB){ RB=document.createElement('button'); RB.id='msgRetry'; RB.className='ghost'; RB.textContent='↻ Riprova la gara veloce'; RB.addEventListener('click',()=>{ const id=RB.dataset.id; $('#msg').hidden=true; RB.hidden=true; toGarage(); setTimeout(()=>sprintStart(id),300); }); $('#msgBtn').before(RB); } RB.dataset.id=S.id; RB.hidden=false; }
function payPrize(x,a,b,delay){ save.money=(save.money||0)+x; persist(); setTimeout(()=>{ toast(a,b,6500); auBurst(2200,.2,.18,'bandpass',3); try{ if(!$('#over').hidden) ovInfo(); }catch(e){} },delay||0); }
function weekPrize(){ const W=boardData&&boardData._wp; if(!save.name||!W||!W.rows) return; const i=W.rows.findIndex(r=>r.n.toLowerCase()===save.name.toLowerCase()); if(i<0||i>2) return; save.wPaid=save.wPaid||{}; if(save.wPaid[W.k]) return; save.wPaid[W.k]=1;
  payPrize(WPRIZE[i],['🏆 Hai vinto la gara della settimana','🥈 2º nella gara della settimana','🥉 3º nella gara della settimana'][i],`${TRACKS[W.tr]?TRACKS[W.tr].name:''} con ${fmtT1(W.rows[i].t)} · premio +${eur(WPRIZE[i])}`,9000); }
function podiumPrize(track,time){ const {rows,i}=myRank(track); if(i<0||i>2||Math.abs(rows[i].t-time)>=.06) return; save.podium=save.podium||{}; const old=save.podium[track]; if(old!=null&&old<=i) return; save.podium[track]=i;
  payPrize(PPRIZE[i],`💶 Premio podio: ${i+1}º su ${TRACKS[track].name}`,`+${eur(PPRIZE[i])} in cassa per il garage`+(i>0?` · il 1º vale +${eur(PPRIZE[0])}`:''),9500); }
function weekToast(track,time){ const W=weekInfo(); if(W.tr!==track||!save.name) return; const i=W.rows.findIndex(r=>r.n.toLowerCase()===save.name.toLowerCase()); if(i<0) return; const me=W.rows[i];
  toast(`🏁 Gara della settimana: sei ${i+1}º`,i===0?(W.rows[1]?`${W.rows[1].n} è dietro di ${secIt(W.rows[1].t-me.t)} · domenica sera chi è primo prende +${eur(WPRIZE[0])}`:`per ora sei da solo · si chiude domenica`):`a ${secIt(me.t-W.rows[i-1].t)} da ${W.rows[i-1].n} · si chiude domenica`,6000); }
function ovBoard(){ const E=$('#ovBoard'); if(!E) return; const id=save.resume?save.resume.track:save.track, {rows,i}=myRank(id); if(!BOARD_URL||!TRACKS[id]||!rows.length){ E.hidden=true; return; } E.hidden=false; E.textContent=`🏆 1º ${rows[0].n} ${fmtT1(rows[0].t)}`+(i>0?` · tu ${i+1}º (${fmtT1(rows[i].t)})`:i===0?' · sei tu':''); }
/* sorpassi: all'apertura confronta chi ti sta davanti con l'ultima volta e ti avvisa di chi ti ha superato */
function overtakes(){ if(!save.name||!boardData) return; const me=save.name.toLowerCase(), old=save.ahead||null, now={}, news=[];
  for(const id of ORDER){ const rows=boardData[id]; if(!rows||!TRACKS[id]) continue; const i=rows.findIndex(r=>r.n.toLowerCase()===me); if(i<0) continue; now[id]=rows.slice(0,i).map(r=>r.n.toLowerCase());
    if(old&&old[id]) for(const r of rows.slice(0,i)) if(!old[id].includes(r.n.toLowerCase())) news.push({id,n:r.n,t:r.t,pos:i+1,gap:rows[i].t-r.t}); }
  save.ahead=Object.assign({},old||{},now); persist(); if(!old||!news.length) return;
  const f=news[0], more=news.length-1; setTimeout(()=>toast(`⚔️ ${f.n} ti ha superato`,`su ${TRACKS[f.id].name} con ${fmtT1(f.t)}: ora sei ${f.pos}º, a ${secIt(f.gap)}`+(more===1?' · e un altro sorpasso':more>1?` · e altri ${more} sorpassi`:''),6500),600); }
setTimeout(()=>{ if(BOARD_URL) jsonp({action:'top'}).then(d=>{ boardData=d; ovBoard(); ovWeek(); overtakes(); weekPrize(); notifState(); chalCard(); setTimeout(ghostSeed,4000); }).catch(()=>{}); },2500);
function renderBoard(){ ovBoard(); const bd=$('#board'); if(!bd) return; const id=save.track;
  const msg=t=>{ bd.innerHTML=''; bd.append(el('p','muted',t)); };
  const draw=()=>{ const rows=(boardData&&boardData[id])||[]; if(!rows.length){ msg('Nessun tempo ancora: il primo in vetta si prende il posto.'); return; } bd.innerHTML='';
    rows.forEach((r,i)=>{ const d=el('div',save.name&&r.n.toLowerCase()===save.name.toLowerCase()?'me':''); d.append(el('b','',(i+1)+'.'),el('span','',r.n+(r.r?` · ${r.r} ${r.r===1?'spinta':'spinte'}`:'')),el('span','',fmtT1(r.t))); bd.append(d); }); };
  if(!BOARD_URL){ msg('La classifica si vede nella versione online del gioco (ilgabbah-ux.github.io/4x4-camp).'); return; }
  if(boardData) draw(); else msg('Carico la classifica…');
  jsonp({action:'top'}).then(d=>{ boardData=d; draw(); ovBoard(); }).catch(()=>{ if(!boardData) msg('Classifica non raggiungibile in questo momento.'); }); }
function submitScore(track,time,resc,show){ if(!BOARD_URL||!(TRACKS[track]||SPRINTS[track])) return; /* solo percorsi veri: la sfida del giorno non ha classifica online */
  save.pend=save.pend||{}; if(!save.pend[track]||time<save.pend[track].t){ save.pend[track]={t:+time.toFixed(1),r:resc||0}; persist(); } /* il tempo resta in attesa finché la classifica non lo conferma: senza nome o senza rete non va perso */
  if(!save.name){ setTimeout(()=>toast('Tempo non ancora in classifica','scrivi il tuo nome in Percorsi e premi Salva: parte da solo',5200),3200); return; }
  const rec=show&&st.ghRec&&st.ghRec.length>8?st.ghRec.slice():null; let upDone=false;
  if(rec){ const mine=((boardData&&boardData[track])||[]).find(r=>r.n.toLowerCase()===save.name.toLowerCase()); if(!mine||time<mine.t-.05) setTimeout(()=>{ if(!upDone){ upDone=true; ghostUp(track,time,rec); } },12000); } /* se la risposta tarda (rete lenta) il giro del nuovo record parte lo stesso: lo script lo accetta solo se il tempo è davvero il migliore */
  return jsonp({action:'add',name:save.name,track,time:time.toFixed(1),resc,k:CODE}).then(d=>{ if(d&&d.boards){ boardData=d.boards; ovBoard(); if(rec&&!d.taken){ const mine=(d.boards[track]||[]).find(r=>r.n.toLowerCase()===save.name.toLowerCase()); if(mine&&Math.abs(mine.t-time)<.06&&!upDone){ upDone=true; ghostUp(track,time,rec); } } /* è il tuo record: diventa il tuo fantasma online, che gli amici possono scegliere di inseguire */ if(save.ahead){ const me=save.name.toLowerCase(), rows=d.boards[track]||[], i=rows.findIndex(r=>r.n.toLowerCase()===me); if(i>=0) save.ahead[track]=rows.slice(0,i).map(r=>r.n.toLowerCase()); } if(show&&!d.taken){ setTimeout(()=>rankToast(track,time),4300); if(save.name) podiumPrize(track,time); if(weekInfo().tr===track) setTimeout(()=>weekToast(track,time),14500); } ovWeek(); } if(d&&!d.error&&!d.taken){ save.sent=save.sent||{}; if(!save.sent[track]||time<save.sent[track]) save.sent[track]=+time.toFixed(1); if(save.pend&&save.pend[track]&&save.pend[track].t>=+time.toFixed(1)) delete save.pend[track]; persist(); } if(d&&d.taken){ const n=save.name; save.name=''; preAsked=false; persist(); setTimeout(()=>toast('Nome già preso',`"${n}" lo usa un altro telefono: se è il tuo, scrivi in Percorsi il codice di quel telefono`,6000),2500); } }).catch(()=>{}); }
// prima di partire: nome per la classifica e mezzo (compare finché non c'è un nome)
let preAsked=false;
function preStart(){ let E=$('#preGo'); if(!E){ E=document.createElement('div'); E.id='preGo'; E.className='pickSheet'; E.style.cssText='z-index:70;background:rgba(8,8,10,.97)'; document.body.append(E); } E.innerHTML=''; E.hidden=false;
  const inp=el('input'); inp.id='preNick'; inp.maxLength=16; inp.placeholder='Il tuo nome in classifica'; inp.value=save.name||''; inp.style.cssText='width:min(320px,86vw);min-height:46px;border-radius:10px;border:1px solid #777;background:rgba(0,0,0,.35);color:#fff;font:inherit;font-size:18px;padding:0 12px;text-align:center';
  const row=el('div'); row.style.cssText='display:flex;flex-wrap:wrap;gap:8px;justify-content:center;max-width:560px;max-height:32vh;overflow:auto';
  let owned=Object.keys(VEHS).filter(k=>save.vehOwn&&save.vehOwn[k]&&!VEHS[k].hide); if(!owned.includes(save.veh)&&VEHS[save.veh]) owned.unshift(save.veh); let pick=save.veh;
  const draw=()=>{ row.innerHTML=''; for(const k of owned){ const b=el('button',k===pick?'':'ghost',(k===pick?'✔ ':'')+VEHS[k].n); b.style.minWidth='0'; b.addEventListener('click',()=>{ pick=k; draw(); }); row.append(b); } }; draw();
  const cod=el('input'); cod.id='preCode'; cod.maxLength=8; cod.autocapitalize='off'; cod.autocomplete='off'; cod.spellcheck=false; cod.placeholder='Codice (solo se hai già un nome su un altro telefono)'; cod.style.cssText='width:min(320px,86vw);min-height:38px;border-radius:10px;border:1px dashed #666;background:rgba(0,0,0,.25);color:#ddd;font:inherit;font-size:13px;padding:0 10px;text-align:center';
  const go=el('button','','🏁 Parti'), no=el('button','ghost','Parto senza nome (niente classifica)'), msg=el('p','','');
  const setVeh=()=>{ if(pick!==save.veh&&VEHS[pick]){ save.veh=pick; applyUpgrades(); } };
  go.addEventListener('click',()=>{ const n=cleanNick(inp.value); if(!n){ msg.textContent='Manca il nome: scrivilo qui sopra, oppure parti senza classifica.'; inp.focus(); return; } if(cod.value.trim()&&!setCode(cod.value)){ msg.textContent='Il codice non è valido: sono 8 lettere e numeri. Lascialo vuoto se non ne hai uno.'; cod.focus(); return; } save.name=n; setVeh(); persist(); preAsked=true; E.hidden=true; flushScores(); $('#garGo').click(); });
  no.addEventListener('click',()=>{ setVeh(); persist(); preAsked=true; E.hidden=true; $('#garGo').click(); });
  E.append(el('b','','Prima di partire'), el('p','','Scrivi il nome con cui compari in classifica e scegli il mezzo. I tempi si salvano da soli quando arrivi in vetta.'), inp, cod, el('p','',owned.length>1?'Il tuo mezzo:':'Il tuo mezzo (gli altri si comprano in garage):'), row, go, no, msg); }
setTimeout(()=>{ try{ flushScores(); }catch(e){} },7000); addEventListener('online',()=>{ try{ flushScores(); }catch(e){} }); /* i tempi rimasti fuori partono da soli all'apertura e quando torna la rete */
// manda in classifica i tempi rimasti fuori (fatti senza nome, o record di questo telefono mai inviati)
function flushScores(){ if(!BOARD_URL||!save.name) return; const L=[]; for(const id of ORDER){ const P=(save.pend||{})[id], b=(save.best||{})[id]; let c=null; if(P) c={t:P.t,r:P.r||0}; if(b&&(!c||b<c.t)) c={t:+(+b).toFixed(1),r:0}; if(!c) continue; if(save.sent&&save.sent[id]&&save.sent[id]<=c.t) continue; const mine=((boardData||{})[id]||[]).find(r=>r.n.toLowerCase()===save.name.toLowerCase()); if(mine&&mine.t<=c.t){ save.sent=save.sent||{}; save.sent[id]=mine.t; continue; } L.push([id,c]); }
  persist(); if(!L.length) return; let ok=0; const nx=()=>{ const X=L.shift(); if(!X||!save.name){ if(ok){ toast('Tempi in classifica',ok===1?'ho mandato il tuo tempo':`ho mandato ${ok} tempi`,3200); renderBoard(); } return; } const pr=submitScore(X[0],X[1].t,X[1].r); if(pr&&pr.then) pr.then(()=>{ if(save.sent&&save.sent[X[0]]) ok++; nx(); }); else nx(); }; nx(); }

/* ---------- Avvio ---------- */
$('#go').addEventListener('click',async()=>{
  auInit(); try{ if(typeof DeviceMotionEvent!=='undefined'&&DeviceMotionEvent.requestPermission) await DeviceMotionEvent.requestPermission(); }catch(e){} try{ if(typeof DeviceOrientationEvent!=='undefined'&&DeviceOrientationEvent.requestPermission) await DeviceOrientationEvent.requestPermission(); }catch(e){}
  calibrate(); $('#over').hidden=true; toGarage();
});
$('#go').addEventListener('click',e=>{ if(e.isTrusted) garTab='mezzo'; },true); /* dal menù: Garage apre sul mezzo, Percorsi sulla scelta del tracciato */
$('#ovTrk').addEventListener('click',()=>{ if($('#go').disabled) return; garTab='tracciati'; $('#go').click(); });
$('#ovHow').addEventListener('click',()=>{ if($('#go').disabled) return; introShow(false); });
$('#garMenu').addEventListener('click',()=>{ if(st.running) return; garScene(false); $('#gar').hidden=true; $('#over').hidden=false; ovInfo(); }); /* dal garage si torna al menù */
$('#qcB').addEventListener('click',()=>{ if($('#go').disabled) return; quickCamp(); });
$('#ovPlay').addEventListener('click',async()=>{ if($('#go').disabled) return; auInit(); try{ if(typeof DeviceOrientationEvent!=='undefined'&&DeviceOrientationEvent.requestPermission) await DeviceOrientationEvent.requestPermission(); }catch(e){} calibrate(); ovRev(); ovMudFx(); await new Promise(r=>setTimeout(r,650)); $('#over').hidden=true; toGarage(); $('#garGo').click(); }); /* un tocco e si parte: il garage resta la seconda scelta */
