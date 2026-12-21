// ---- tutorial di guida per chi inizia (si salta quando vuoi) ----
const TUT=[
 {t:'Il gas',x:'Tutorial veloce: 6 passi, lo salti quando vuoi e lo rivedi dalla pausa (II). Tieni premuto il pedale verde GAS: in basso vai piano, in alto dai tutto. Arriva a 10 km/h.',el:'#gas',ok:()=>Math.abs(st.vel.dot(fw))*3.6>10},
 {t:'Lo sterzo',x:matchMedia('(pointer:coarse)').matches?'Inclina il telefono a destra e a sinistra come un volante (o trascina il dito sullo schermo).':'Usa le frecce ◀ ▶ o A/D per sterzare.',ok:()=>Math.abs(st.steer)>.25},
 {t:'Freno e retromarcia',x:'Il pedale rosso FRENO frena; tenuto premuto da fermo fa la retromarcia. Fermati del tutto.',el:'#brk',ok:()=>Math.abs(st.vel.dot(fw))<.6&&st.brkOn},
 {t:'Le ridotte',x:'Da fermo premi INSERISCI RIDOTTE: più forza, meno velocità. Servono in salita, nelle pietraie e nel fango.',el:'#lowB',ok:()=>st.gear==='ridotte'},
 {t:'4x4, bloccaggio e gomme',x:'Tieni la 4x4 inserita nel fango e sui sassi; il BLOCCAGGIO si mette nei twist e sui gradoni. Da fermo puoi sgonfiare le gomme per avere più presa.',el:'#awdB',btn:true,ok:()=>false},
 {t:'Se resti bloccato',x:'Purcello ti tira fuori (costa una birra), col verricello fai da solo, se ti ribalti ti rimettono in piedi. A un terzo e a due terzi ci sono i 🚩 punti di controllo. CAM cambia la vista. In cima: campo e festa. Buon giro!',btn:true,ok:()=>false,last:true}];
let tutI=-1, tutT=0;
function tutStart(){ tutI=0; st.tutCam0=camMode; $('#tut').hidden=false; tutShow(); }
function tutShow(){ document.querySelectorAll('.tglow').forEach(e=>e.classList.remove('tglow')); const S=TUT[tutI]; if(!S) return tutEnd(); $('#tStep').textContent=`Tutorial · ${tutI+1}/${TUT.length}`; $('#tTitle').textContent=S.t; $('#tText').textContent=S.x; $('#tProg').style.width=(tutI/(TUT.length-1)*100)+'%'; $('#tNext').textContent=S.last?'Andiamo!':S.btn?'Avanti ›':'Salta questo ›'; if(S.el&&$(S.el)) $(S.el).classList.add('tglow'); tutT=0; }
function tutEnd(){ tutI=-1; $('#tut').hidden=true; document.querySelectorAll('.tglow').forEach(e=>e.classList.remove('tglow')); save.tutDone=true; save.seen=save.seen||{}; save.seen.guida=true; persist(); }
function tutUpd(dt){ if(tutI<0) return; const S=TUT[tutI]; tutT+=dt; if(S&&!S.btn&&tutT>.6&&S.ok()){ auBurst(1800,.12,.15,'bandpass',3); toast('✔ '+S.t,'fatto!'); tutI++; tutShow(); } }
$('#tNext').addEventListener('click',()=>{ tutI++; tutShow(); }); $('#tSkip').addEventListener('click',tutEnd);
$('#pTut').addEventListener('click',()=>{ $('#pRes').click(); tutStart(); });
function hud(sp){ if(!(st.hbT>0)){ st.hbT=1; const r=$('#hud').getBoundingClientRect(); if(r.height){ document.body.style.setProperty('--hb',Math.round(r.bottom+5)+'px'); const r2=$('#hud2').getBoundingClientRect(); if(r2.height) document.body.style.setProperty('--hb2',Math.round(r2.bottom)+'px'); } } st.hbT-=.016; if(save.steerMode==='frecce'&&!campMode){ const show=st.running&&!st.done&&!st.drone; if($('#stB').hidden===show) $('#stB').hidden=!show; }
  const e=new THREE.Euler().setFromQuaternion(st.q,'YXZ');
  $('#hS').textContent=Math.round(Math.abs(sp)*3.6); { /* in marcia i tasti si fanno trasparenti e lasciano vedere strada e retrovisore; da fermo o a passo d'uomo tornano pieni */ const fast=Math.abs(sp)>2.4&&!st.done&&!st.winch&&!st.rescue; st.drvT=fast?(st.drvT||0)+1:0; document.body.classList.toggle('drv',st.drvT>18); }
  const g=$('#hG'); g.textContent=(st.gear==='ridotte'?'RIDOTTE':'ALTA')+' · '+PRESS[pressure]+' bar'; g.classList.toggle('low',st.gear==='ridotte');
  $('#awdB').textContent=st.awd?'4x4':'2WD'; $('#awdB').classList.toggle('on',!st.awd);
  $('#lowB').textContent=st.gear==='ridotte'?'Ridotte ✓':'Ridotte'; { const lf=$('#lfB'), on=st.gear==='ridotte'&&save.crawl!==false; if(lf.hidden===on) lf.hidden=!on; const tx=save.lowFast?'🐇 '+Math.round(Math.max(2.5,ENG.vl*.97)*3.6):'🐢 10'; if(lf.textContent!==tx) lf.textContent=tx; lf.classList.toggle('on',!!save.lowFast); } $('#lowB').classList.toggle('on',st.gear==='ridotte');
  $('#presB').textContent=`Gomme ${PRESS[pressure]} bar`; $('#presB').hidden=!(Math.abs(sp)<1&&!st.done&&!st.winch);
  { const z=zoneAt(st.s); $('#hT').textContent=(z.lab&&st.surf!=='erba'?z.lab:LABEL[st.surf])||''; }
  { const tp=TIPS[st.surf]; $('#hI').textContent=`${e.x>0?'▲':'▼'} ${Math.abs(Math.round(e.x*57.3))}° · rollio ${Math.abs(Math.round(e.z*57.3))}°`+(tp?' · '+tp:''); $('#hT').parentNode.classList.toggle('warn',HARDS.has(st.surf)); }
  { const rl=e.z*57.3, a=Math.abs(rl), I=$('#incl'); I.hidden=!!st.done||!!st.drone; I.querySelector('.ib').style.transform=`rotate(${-rl}deg)`; $('#inclT').textContent=Math.round(a)+'°'; { const W=document.querySelectorAll('#w4 s'), fz=st.fz||[0,0,0,0]; W.forEach((w,i)=>{ const air=!st.contact[i], sl=!air&&st.slip[i]>.4; w.classList.toggle('air',air); w.classList.toggle('slip',sl); const ld=air?0:clamp(fz[i]/(MASS*9.81/4),0,2); w.style.opacity=air?1:(.45+ld*.4).toFixed(2); w.style.transform=`translateY(${(-(st.comp[i]-.25)*22).toFixed(1)}px) scaleY(${air?.8:(.8+ld*.25).toFixed(2)})`; }); } I.classList.toggle('warn',a>22&&a<=32); I.classList.toggle('dang',a>32);
    { const c=st.comp||[0,0,0,0], tw=Math.abs((c[0]-c[1])-(c[2]-c[3])); if((tw>.22||a>14)&&st.contacts>=3&&performance.now()-(st.crkT||0)>(tw>.35||a>22?520:900)){ st.crkT=performance.now(); auBurst(lerp(320,190,clamp(tw,0,.6)/.6),.22,.16+clamp(tw,0,.5)*.25,'bandpass',9); if(tw>.32||a>20) vib(18); } } /* telaio che si torce: scricchiolio e vibrazione, più forte quanto più è incrociato o inclinato */
    if(a>32&&performance.now()-(st.rlBeep||0)>600){ st.rlBeep=performance.now(); auTone(880,.08,.12,'square'); if(!st.rlSaid){ st.rlSaid=1; toast('⚠️ Ti stai ribaltando!','sterza verso la discesa e togli gas'); } } if(a<15) st.rlSaid=0;
    const air=st.contacts===3&&Math.abs(sp)<6; $('#inclW').textContent=air?'🛞 ruota in aria':''; if(air&&st.time-(st.airT||-99)>15){ st.airT=st.time; toast('🛞 Ruota in aria!','il mezzo è tutto incrociato: con i bloccaggi spingono anche le altre'); } }
  $('#hD').textContent=Math.max(0,Math.round(LEN-st.s));
  const col=v=>v>70?'var(--rosso)':v>40?'#e8b13c':'var(--ok)';
  { const D=$('#hud2 .dmg'), mx=Math.max(st.dmg.gomme,st.dmg.coppa,st.dmg.semiassi,st.dmg.carrozzeria), sh=st.time<(st.dmgShow||0)||mx>=45||st.time<5; if(D&&D.classList.contains('quiet')===sh) D.classList.toggle('quiet',!sh); } /* barre dei danni: si vedono quando cambiano o quando sono alte */
  for(const [id,k] of [['#dG','gomme'],['#dC','coppa'],['#dS','semiassi'],['#dB','carrozzeria']]){ const el=$(id); { const L=(st.dmgL=st.dmgL||{}); if(st.dmg[k]-(L[k]??st.dmg[k])>.8){ el.classList.remove('dfl'); void el.offsetWidth; el.classList.add('dfl'); st.dmgShow=st.time+6; } L[k]=st.dmg[k]; } el.style.setProperty('--v',st.dmg[k]+'%'); el.style.setProperty('--c',col(st.dmg[k])); }
  $('#gSink').hidden=!(st.sink>.02); $('#gSinkI').style.setProperty('--v',st.sink*100+'%');
  $('#gWater').hidden=!(st.inWater>0||st.water>.01); $('#gWaterI').style.setProperty('--v',st.water*100+'%');
  if(st.sink>.5&&!st.winch) toast('Affondi',own('winch')?'dondola, oppure verricello su un albero davanti':'dondola: un po\' di retro e poi di nuovo avanti');
  if(st.inWater>.3&&Math.abs(sp)*3.6>9) toast('Fai l\'onda!','nel guado sotto i 10 km/h');
}
const fmtTime=t=>`${Math.floor(t/60)}:${String(Math.floor(t%60)).padStart(2,'0')}`;
const fmtT1=t=>`${Math.floor(t/60)}:${(t%60).toFixed(1).padStart(4,'0')}`;
function showMsg(eye,title,text,lines,btn,stamp){ document.querySelectorAll('#msg .stamp').forEach(x=>x.remove()); if(stamp){ const st=document.createElement('div'); st.className='stamp'; st.textContent=stamp; $('#msg .wrap').prepend(st); } $('#msgEye').textContent=eye; $('#msgTitle').textContent=title; $('#msgText').textContent=text; const l=$('#msgLines'); l.innerHTML=''; l.hidden=!lines;
  for(const [a,b,cl] of lines||[]){ const d=document.createElement('div'); if(cl==='tot') d.className='tot'; const x=document.createElement('span'); x.textContent=a; const y=document.createElement('span'); y.textContent=b; if(cl&&cl!=='tot') y.className=cl; d.append(x,y); l.append(d); }
  $('#msgBtn').textContent=btn||'Torna al garage'; $('#msgCp').hidden=!lastCp; $('#msg').hidden=false; hideRunUI();
  { /* arrivo in vetta: foto del campo al tramonto e stelle che cadono una alla volta */ const M=$('#msg'), win=/vetta|Alba|valle/i.test(eye+title)&&TR; M.classList.toggle('win',!!win); if(win&&IMGS.arrivo) M.style.setProperty('--win',`url(${IMGS.arrivo})`); let S=$('#msgStars'); if(S) S.remove(); if(win){ S=document.createElement('div'); S.id='msgStars'; const got=(save.stars||{})[TR.id]||{}; STARS.forEach((x,i)=>{ const e=document.createElement('i'); e.textContent=got[x[0]]?'★':'☆'; e.className=got[x[0]]?'on':''; e.title=x[2]; e.style.animationDelay=(.35+i*.22)+'s'; S.append(e); }); $('#msgTitle').after(S); }
    let SB=$('#msgShare'); const can=win&&(save.best||{})[TR.id]; if(can&&!SB){ SB=document.createElement('button'); SB.id='msgShare'; SB.className='ghost'; SB.textContent='📲 Sfida un amico'; SB.addEventListener('click',()=>shareChallenge(SB.dataset.id)); $('#msgBtn').before(SB); } if(SB){ SB.hidden=!can; if(can) SB.dataset.id=TR.id; } let CB=$('#msgClip'); const cc=win&&lastClip&&lastClip.id===TR.id; if(cc&&!CB){ CB=document.createElement('button'); CB.id='msgClip'; CB.className='ghost'; CB.textContent='🎬 Condividi il video dell\'arrivo'; CB.addEventListener('click',()=>{ if(lastClip) shareVid(lastClip.blob); }); $('#msgBtn').before(CB); } if(CB) CB.hidden=!cc; } }
function hideRunUI(){ if(ghostCar){ ghostCar.visible=false; ghostData=null; } if(ghost2){ scene.remove(ghost2.car); ghost2=null; } if(tutI>=0){ tutI=-1; $('#tut').hidden=true; } if(st.drone){ droneCleanup(st.drone); st.drone=null; $('#drone').hidden=true; document.body.classList.remove('droneOn'); } for(const id of ['#hq','#incl','#pace','#sheet','#party','#bal','#stB','#hud','#hud2','#ctl','#obj','#actB','#goB','#tb','#mini']) $(id).hidden=true; }
$('#msgBtn').addEventListener('click',()=>{ $('#msg').hidden=true; lastCp=null; toGarage(); });
let lastCp=null;
let quickOnly=null;
function quickCamp(only){ auInit(); askSensors(); calibrate(); $('#over').hidden=true; $('#gar').hidden=true; quickOnly=only||null; resumeGame({camp:1,track:save.track,meteo:save.meteo,time:0,rescues:0,dmg:{...save.dmg},step:STEPS0.findIndex(x=>x.id===(only==='festa'?'festa':'menu')),drunk:0,rank:0,misses:0,cook:null}); }
$('#msgCp').addEventListener('click',()=>{ const C=lastCp; if(!C) return; lastCp=null; $('#msg').hidden=true; save.track=C.track; startRun(); const d={...C.dmg}; for(const k in d) d[k]=Math.min(d[k],45); Object.assign(st,{time:C.time,rescues:C.rescues,dmg:d,chk:C,dmgW:{}}); reset(safeSpot(C.s)); calibrate(); toast('Si riparte dal 🚩','riparazione alla buona: vai piano'); });
function snapshot(){ try{ if(campMode&&cs&&cs.step>=0) save.resume={camp:1,track:TR.id,meteo:WX,time:st.time,rescues:st.rescues,dmg:{...st.dmg},step:cs.step,food:cs.food&&cs.food.id,drink:cs.drink&&cs.drink.id,drunk:cs.drunk||0,rank:cs.rank||0,misses:cs.misses,cook:cs.cook};
  else if(st.running&&!st.done) save.resume={track:TR.id,meteo:WX,s:st.s,time:st.time,rescues:st.rescues,dmg:{...st.dmg},dmg0:{...(st.dmg0||st.dmg)},gear:st.gear,awd:st.awd,pressure};
  persist(); }catch(e){ console.warn("snap",e); } }
window.__snap=snapshot;
function clearResume(){ if(save.resume){ delete save.resume; persist(); } }
setInterval(()=>{ if(!st.paused&&!helpOpen) snapshot(); },2500);
function resumeGame(R0){ const R=R0||save.resume; if(!R) return toGarage(); save.track=R.track; save.meteo=R.meteo||'sereno'; startRun(); Object.assign(st,{time:R.time,rescues:R.rescues,dmg:{...R.dmg}}); st.dmg0={...(R.dmg0||R.dmg)};
  if(R.camp){ reset(LEN-2); for(let i=0;i<240;i++) physStep(1/240,{gas:0,brk:1,steer:0}); st.done=true; startCamp(); cs.resume=R; toast('Si riprende dal campo','dove eri rimasto'); }
  else { reset(R.s); st.gear=R.gear||'alta'; st.awd=R.awd!==false; pressure=R.pressure??pressure; toast('Si riprende',`da ${Math.round(R.s)} m`); } }
let dailyGo=null; function dailyInfo(){ const d=new Date(), key=d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate(); const ids=ORDER.filter(id=>!(TRACKS[id].locked&&TRACKS[id].locked())); const R=rng(key); const ms=['sereno','pioggia','nebbia','temporale']; return {key,track:ids[Math.floor(R()*ids.length)]||ORDER[0],meteo:ms[Math.floor(R()*ms.length)]}; }
const STARS=[['vetta','🏁','Arriva in vetta'],['pulito','🧼','Senza soccorsi'],['tempo','⏱️','Sotto il tempo'],['oro','🥇','Tempo d\'oro'],['foto','📸','Foto col drone 80+'],['intatto','🛠️','Mezzo intatto (danni sotto il 10%)']];
const parT=T=>Math.round((T.len||400)*1.3*.36);
function starOf(id){ save.stars=save.stars||{}; return save.stars[id]=save.stars[id]||{}; }
function giveStar(id,k,eu=60){ const S=starOf(id); if(S[k]) return 0; S[k]=1; save.money+=eu; persist(); const d=STARS.find(x=>x[0]===k); setTimeout(()=>toast(`⭐ Stella: ${d[2]}!`,'+'+eu+' € · '+Object.keys(S).length+'/'+STARS.length+' su questo percorso'),1200); vib(60); return 1; }
function starsTxt(id){ const S=(save.stars||{})[id]||{}; return STARS.map(x=>S[x[0]]?'★':'☆').join(''); }
function arrive(){ st.done=true; { const id0=TR.id; giveStar(id0,'vetta'); if(st.rescues===0) giveStar(id0,'pulito'); if(st.time<=parT(TR)) giveStar(id0,'tempo'); if(st.time<=parT(TR)*.82){ giveStar(id0,'oro',150); } /* tempo d'oro: 18% sotto l'obiettivo, vale 150 € */ { const D0=st.dmg0||{}; if(['gomme','coppa','semiassi','carrozzeria'].every(k=>(st.dmg[k]||0)-(D0[k]||0)<10)) giveStar(id0,'intatto'); } if(st.daily){ save.daily=save.daily||{}; const dk=st.daily; if(!save.daily[dk]){ const bo=Math.round((TR.reward||300)*.5); save.money=(save.money||0)+bo; setTimeout(()=>toast('🗓️ Premio della sfida','+'+eur(bo)+' per la prima volta di oggi'),5200); } if(!save.daily[dk]||st.time<save.daily[dk]){ save.daily[dk]=st.time; persist(); } setTimeout(()=>toast('🗓️ Sfida del giorno',`tempo ${fmtT1(st.time)} · record di oggi ${fmtT1(save.daily[dk])}`),2600); submitScore('daily'+dk,st.time,st.rescues); } } dropWinch(); const id=TR.id, t=st.time; const nb=!save.best[id]||t<save.best[id]; if(nb&&st.ghRec&&st.ghRec.length>8){ try{ localStorage.setItem(ghKey(id),JSON.stringify({t,veh:VEH.model||'',f:st.ghRec})); }catch(e){} } save.done[id]=true; if(nb) save.best[id]=t; persist();
  toast(nb?'Vetta! Record':'Vetta!',`in ${fmtT1(t)} · si monta il campo`); gabbah('g_si',0); setTimeout(()=>say('Purcello','','p_vetta'),1900); submitScore(id,t,st.rescues,true); chalDone(id,t); misArrive(id,t,nb); weekJoin(id); if(clip) setTimeout(()=>clipStop(true),2600); setTimeout(()=>{ if(st.done&&st.running){ startCamp(); if(save.onlyDrive){ cs.skipped=true; setTimeout(()=>{ if(cs) endCamp(); },50); } } },2200); }
function failRun(f){ if(st.practice){ endWinchTrial('Riprova quando vuoi dal garage'); return; } st.running=false; clearResume(); gabbah('g_dopo',0); dropWinch(); const tow=save.money<300?60:150, resc=st.rescues*40, frac=Math.max(0,Math.min(1,st.s/LEN)), pagaG=Math.round((TRACKS[save.track]?.reward||300)*.3*frac/5)*5; save.money=Math.max(0,save.money-tow-resc+pagaG); save.dmg={...st.dmg}; persist();
  lastCp=st.chk?{...st.chk,track:TR.id}:null;
  showMsg('Mezzo fermo',f[0],f[1]+' Il carro attrezzi ti riporta a valle: in officina si ripara.'+(lastCp?' Oppure riparti dal punto di controllo con una riparazione alla buona.':''),[...(pagaG?[[`Strada fatta (${Math.round(frac*100)}%)`,'+'+eur(pagaG),'']]:[]),['Carro attrezzi','−'+eur(tow),'neg'],...(resc?[[`Birre a Purcello (${st.rescues})`,'−'+eur(resc),'neg']]:[]),['In cassa',eur(save.money),'']],'Torna al garage','FERMO'); }
// fantasma del tuo record: un fuoristrada trasparente rifà il tuo giro migliore, così ci gareggi contro
let ghostCar=null, ghostData=null, ghost2=null; /* ghostCar: il tuo record (azzurro) · ghost2: il primo in classifica (arancione), scaricato dalla classifica online */
function ghostMk(data,col){ const name=VMOD[data.veh]&&VMOD[data.veh].root?data.veh:VEH.model; const g=name&&modelCarClone(name); if(!g) return null;
  g.traverse(o=>{ if(o.isMesh){ o.material=o.material.clone(); o.material.transparent=true; o.material.opacity=.32; o.material.depthWrite=false; o.castShadow=false; if(o.material.emissive){ o.material.emissive.set(col); o.material.emissiveIntensity=.35; } } }); scene.add(g); return g; }
function ghostStart(){ if(ghostCar){ scene.remove(ghostCar); ghostCar=null; } if(ghost2){ scene.remove(ghost2.car); ghost2=null; } ghostData=null; st.ghRec=[]; st.ghT=0; st.runId=(st.runId||0)+1; if(save.ghost===false) return;
  try{ ghostData=JSON.parse(localStorage.getItem(ghKey(save.track))||'null'); }catch(e){}
  if(ghostData){ const g=ghostMk(ghostData,0x3a6cff); if(g){ ghostCar=g; setTimeout(()=>{ if(st.running&&save.ghost!==false&&ghostData) toast('👻 Il tuo record ti sfida',`fantasma da ${fmtT1(ghostData.t)}: battilo!`); },2500); } else ghostData=null; }
  ghostLeader(); }
/* giro del record: si scarica all'inizio del percorso; se il record è tuo e hai già il tuo fantasma, basta quello */
function ghostLeader(){ const id=save.track, run=st.runId; if(!BOARD_URL||!TRACKS[id]) return;
  const pk=(save.ghPick||{})[id]||'', GN=(boardData&&boardData._gn&&boardData._gn[id])||{}; const pq=pk&&GN[pk]!=null?{action:'ghost',track:id,name:pk}:{action:'ghost',track:id};
  jsonp(pq).then(d=>{ if(!d||!d.f||d.none||!st.running||st.runId!==run||save.track!==id||save.ghost===false) return; const me=(save.name||'').toLowerCase(); if(d.n.toLowerCase()===me&&ghostData) return; if(st.sprint) return;
    const data={t:d.t,veh:d.veh,f:ghDec(d.f),dt:d.dt||.5,n:d.n}; if(data.f.length<4) return;
    const mk=n=>{ if(!st.running||st.runId!==run||ghost2) return; const g=ghostMk(data,0xff7a1a); if(!g){ if(n<25) setTimeout(()=>mk(n+1),1000); return; } /* modello 3D non ancora pronto: riprova ogni secondo */ ghost2={car:g,data};
      setTimeout(()=>{ if(st.running&&st.runId===run) toast(`👻 Corri contro ${d.n}`,pq.name?`il fantasma arancione è il suo record: ${fmtT1(d.t)} (lo cambi in Percorsi)`:`il fantasma arancione è il record del percorso: ${fmtT1(d.t)}`,4800); },ghostData?5600:2600); }; mk(0); }).catch(()=>{}); }
/* giro compresso per la classifica: un fotogramma ogni mezzo secondo, posizioni in centimetri, ogni numero come differenza dal precedente */
function ghEnc(rec){ const enc=F=>{ let p=[0,0,0,0,0,0,0]; return F.map(fr=>{ const v=[Math.round(fr[0]/10),Math.round(fr[1]/10),Math.round(fr[2]/10),fr[3],fr[4],fr[5],fr[6]]; const o=v.map((x,j)=>x-p[j]); p=v; return o.join(','); }).join(';'); };
  let dt=.5, f=enc(rec.filter((_,i)=>i%2===0)); if(f.length>47000){ dt=1; f=enc(rec.filter((_,i)=>i%4===0)); } return f.length>47000?null:{f,dt}; }
function ghDec(str){ let p=[0,0,0,0,0,0,0]; return String(str).split(';').map(r=>{ const d=r.split(',').map(Number); p=p.map((x,j)=>x+(d[j]||0)); return [p[0]*10,p[1]*10,p[2]*10,p[3],p[4],p[5],p[6]]; }); }
function ghostUp(track,time,rec,veh){ if(!BOARD_URL||!save.name||!rec||rec.length<8) return; const E=ghEnc(rec); if(!E) return;
  try{ fetch(BOARD_URL,{method:'POST',mode:'no-cors',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({action:'ghost',name:save.name,k:CODE,track,time:time.toFixed(1),veh:veh||VEH.model||'',dt:E.dt,f:E.f})}).catch(()=>{}); }catch(e){} }
/* sei primo ma online non c'è il tuo fantasma (record fatti prima della v175): si manda il giro migliore salvato su questo telefono */
function ghostSeed(){ if(!BOARD_URL||!save.name||!boardData) return; const G=boardData._g||{}, me=save.name.toLowerCase(); save.ghSeed=save.ghSeed||{}; let n=0;
  const GN=boardData._gn||{}; for(const id of ORDER){ const r0=(boardData[id]||[]).find(r=>r.n.toLowerCase()===me); if(!r0) continue; const gm=Object.entries(GN[id]||{}).find(([n])=>n.toLowerCase()===me); if(gm?gm[1]<=r0.t+.05:(G[id]!=null&&G[id]<=r0.t+.05&&(boardData[id]||[])[0]===r0)) continue; if(save.ghSeed[id]===r0.t) continue;
    let L=null; try{ L=JSON.parse(localStorage.getItem(ghKey(id))||'null'); }catch(e){} if(!L||!L.f||Math.abs(L.t-r0.t)>.06) continue;
    save.ghSeed[id]=r0.t; n++; setTimeout(()=>ghostUp(id,r0.t,L.f,L.veh),n*1500); }
  if(n) persist(); }
function ghPlay(car,data){ const F=data.f, f=st.time/(data.dt||.25), i=Math.floor(f); if(i>=F.length-1){ car.visible=false; return; } car.visible=save.ghost!==false; const a=F[i], b=F[i+1], k=f-i;
  car.position.set(lerp(a[0],b[0],k)/1000,lerp(a[1],b[1],k)/1000,lerp(a[2],b[2],k)/1000); car.quaternion.set(a[3]/1000,a[4]/1000,a[5]/1000,a[6]/1000).normalize().slerp(new THREE.Quaternion(b[3]/1000,b[4]/1000,b[5]/1000,b[6]/1000).normalize(),k); }
function ghostUpd(dt){ if(st.done) return; st.ghT+=dt; if(st.ghT>=.25){ st.ghT-=.25; const p=st.pos, q=st.q; st.ghRec.push([p.x,p.y,p.z,q.x,q.y,q.z,q.w].map(v=>Math.round(v*1000))); }
  if(ghostCar&&ghostData){ ghPlay(ghostCar,ghostData); st.ghGap=-ghostCar.position.z-st.s; } if(ghost2) ghPlay(ghost2.car,ghost2.data); }
function startRun(){ auInit(); clipStop(false); st.clipT=0; st.sprint=null; { const R=$('#msgRetry'); if(R) R.hidden=true; } garScene(false); $('#unlB').hidden=true; $('#goB').hidden=true; if(TRACKS[save.track]?.panoS&&typeof loadAmico==='function') ['purcello','costa','linus'].forEach(n=>loadAmico(n)); /* gli amici del punto panoramico si caricano subito */ st.daily=dailyGo; dailyGo=null; st.fog0=null; rtt.userData.lidP.rotation.x=0; rtt.userData.tela.scale.y=.001; cam.clearViewOffset(); shS=-1; if(cs) clearCamp(); setTimeout(()=>{ if(st.running&&!campMode&&(radioWanted||save.musGuida!==false)&&AC) { if(radioWanted) radioStart(.5); else if(TRACK_MP3[save.track]) mp3Start(TRACK_MP3[save.track],.32); else musicStart(TRACK_SONG[save.track]||'rock',.2); } },600); WX=save.meteo; if(WX==='random'){ const ks=Object.keys(METEO).filter(k=>k!=='random'), w=ks.map(k=>k==='sereno'?3:k==='temporale'?1:1.6); let r=Math.random()*w.reduce((a,b)=>a+b,0), q=0; while(r>w[q]){ r-=w[q]; q++; } WX=ks[q]; st.wxRnd=true; setTimeout(()=>toast('🎲 Meteo a sorpresa',METEO[WX].ic+' '+METEO[WX].n+' · '+METEO[WX].txt),900); } else st.wxRnd=false; if(builtTrack!==save.track) buildWorld(save.track); else { scene.fog.near=TR.theme==='neve'?25:90; scene.fog.far=TR.theme==='neve'?150:TR.theme==='alpino'?760:640; } applyUpgrades(); pressure=save.pressure;
  $('#hud').hidden=false; $('#hud2').hidden=false; $('#ctl').hidden=false; $('#tb').hidden=false; $('#lowB').hidden=false;
  clearSplats(); placeFriendCars(); for(const o of OBST){ o.said=false; o.cut=0; } st.camCut=null; st.snowSaid=false; st.dmgW={}; st.dmg0={...st.dmg}; st.ippoSaid=0; st.cumSaid=0; st.cumWarn=0; st.chainsOn=false; st.chainsT=0; $('#chainB').hidden=true; st.ristDone=0; st.ristSaid=0; st.ristMiss=0; st.ristW=0; st.lock=false; if(typeof updLockB==='function') updLockB(); st.flipSeq=null; pur.visible=false; strop.visible=false; TR._pudO=null; st.pudSaid=0; Object.assign(st,{chk:null,uprig:null,drone:null,droneDone:false,panoSaid:false,awd:true,progS:0,progT:0,running:true,done:false,rescue:null,time:0,dirt:save.dirt||0,water:0,sink:0,rescues:0,paused:false,gear:'alta',dmg:{...save.dmg}}); reset(4); campMode=false; ghostStart(); clearRuts(); skyNow=-1; setSky(TR.night?1:0); lightsUpd(); $('#hq').hidden=false; setTimeout(()=>{ if(!save.tutDone) tutStart(); else showHelp('guida'); },400); }
// pausa
function sensUI(){ document.querySelectorAll('.sens:not(.sm):not(.cr):not(.vb):not(.ac) button').forEach(b=>b.classList.toggle('on',+b.dataset.v===(save.sens||1))); }
function optUI(){ document.querySelectorAll('.sens.sm button').forEach(b=>b.classList.toggle('on',b.dataset.m===(save.steerMode||'tilt'))); document.querySelectorAll('.sens.cr button').forEach(b=>b.classList.toggle('on',(b.dataset.c==='1')===(save.crawl!==false))); document.querySelectorAll('.sens.vb button').forEach(b=>b.classList.toggle('on',(b.dataset.b==='1')===(save.vib!==false))); document.querySelectorAll('.sens.ac button').forEach(b=>b.classList.toggle('on',(b.dataset.a==='1')===(save.autoCam!==false))); }
document.querySelectorAll('.sens.ac button').forEach(b=>b.addEventListener('click',()=>{ save.autoCam=b.dataset.a==='1'; persist(); optUI(); }));
document.querySelectorAll('.sens.sm button').forEach(b=>b.addEventListener('click',()=>{ save.steerMode=b.dataset.m; persist(); optUI(); toast(b.dataset.m==='frecce'?'Sterzo con le frecce':'Sterzo inclinando il telefono',b.dataset.m==='frecce'?'◀ ▶ sopra i pedali':'come un volante'); }));
document.querySelectorAll('.sens.cr button').forEach(b=>b.addEventListener('click',()=>{ save.crawl=b.dataset.c==='1'; persist(); optUI(); }));
document.querySelectorAll('.sens.vb button').forEach(b=>b.addEventListener('click',()=>{ save.vib=b.dataset.b==='1'; persist(); optUI(); vib(40); }));
setTimeout(optUI,0);
document.querySelectorAll('.sens:not(.sm):not(.cr):not(.vb):not(.ac) button').forEach(b=>b.addEventListener('click',()=>{ save.sens=+b.dataset.v; persist(); sensUI(); toast('Sterzo '+b.textContent.toLowerCase(),'vale anche per le prossime uscite'); })); sensUI();
function clearTouches(){ drag=null; dragS=0; for(const k of ['gas','brk','l','r']) pad[k]=false; document.querySelectorAll('.down').forEach(e=>e.classList.remove('down')); $('#gas').style.setProperty('--gv','0%'); }
addEventListener('blur',()=>clearTouches());
function pause(){ clearTouches(); try{ if(AC&&AC.state==='running') AC.suspend(); }catch(_){}  if(!(st.running&&!st.done)&&!(campMode&&cs&&!cs.sleeping)) return; if(!$('#msg').hidden||!$('#gar').hidden) return; st.paused=true; snapshot(); $('#invS2').checked=!!tilt.inv; $('#pCp').hidden=!(st.chk&&!campMode&&st.running&&!st.done&&!st.rescue&&!st.flipSeq&&!st.drone); radioLbl(); $('#pause').hidden=false; }
/* v188: la Radio EDT si accende solo a mano (menù, tasto 📻 in guida, pausa) e vale finché il gioco resta aperto: alla prossima apertura riparte la musica del gioco */
function radioLbl(){ const on=radioWanted; const b=$('#pRad'); if(b){ b.textContent=on?'📻 Spegni Radio EDT (torna la musica del gioco)':'📻 Accendi Radio EDT'; b.hidden=campMode; } for(const id of ['#radB','#ovRad']){ const x=$(id); if(x) x.classList.toggle('on',on); } const o=$('#ovRad'); if(o) o.textContent=on?'📻 Radio EDT accesa · spegni':'📻 Accendi Radio EDT'; }
function radioToggle(){ auInit(); radioWanted=!radioWanted; if(radioWanted){ radioStart(.5); if(typeof ovMusOn!=='undefined') ovMusOn=false; } else { musicStop(); if(st.running&&!campMode&&save.musGuida!==false){ if(TRACK_MP3[save.track]) mp3Start(TRACK_MP3[save.track],.32); else musicStart(TRACK_SONG[save.track]||'rock',.2); } else if(!$('#over').hidden&&typeof ovMusic==='function') ovMusic(); } radioLbl(); vib(10); }
$('#pRad').addEventListener('click',radioToggle); $('#radB').addEventListener('click',radioToggle);
$('#pauB').addEventListener('click',pause);
$('#pCp').addEventListener('click',()=>{ const C=st.chk; $('#pRes').click(); if(!C||campMode) return; if(st.winch) dropWinch(); reset(safeSpot(C.s)); calibrate(); toast('Si riparte dal 🚩','il tempo continua a correre'); }); /* piantato o finito male: si torna al punto di controllo senza rifare tutto il percorso */
$('#pRes').addEventListener('click',()=>{ clearTouches(); auInit(); $('#pause').hidden=true; st.paused=false; last=performance.now(); calibrate(); });
{ setInterval(()=>{ const fb=$('#fisB'); if(fb){ const f=fisTxt(); fb.textContent=f[0]; fb.className='pl chip '+f[1]; fb.hidden=f[1]==='ok'||f[1]===''; } },700); } /* fisica nuova per tutti: l'opzione tecnica in pausa confondeva */
$('#pRst').addEventListener('click',()=>{ $('#pause').hidden=true; startRun(); calibrate(); });
$('#pGar').addEventListener('click',()=>{ if(st.practice){ $('#pause').hidden=true; st.paused=false; endWinchTrial(); return; } clearResume(); $('#pause').hidden=true; st.running=false; st.paused=false; save.dmg={...st.dmg}; save.money=Math.max(0,save.money-st.rescues*40); persist(); dropWinch(); toGarage(); });
$('#invS2').addEventListener('change',e=>{ tilt.inv=e.target.checked; $('#invS').checked=tilt.inv; try{ localStorage.setItem('camp3d-inv',tilt.inv?'1':'0'); }catch(_){} });
document.addEventListener('visibilitychange',()=>{ if(document.hidden){ pause(); snapshot(); try{ if(AC&&AC.state==='running') AC.suspend(); }catch(_){} } else if(!st.paused){ try{ if(AC&&AC.state==='suspended') AC.resume(); }catch(_){} } }); addEventListener('pagehide',snapshot);
/* v183: l'audio sospeso con la pausa o uscendo dall'app torna al primo tocco (prima restava muto se si ricominciava dalla pausa) */
for(const ev of ['pointerdown','touchend','keydown']) document.addEventListener(ev,()=>{ if(AC&&AC.state!=='running'&&AC.state!=='closed'&&!document.hidden&&!st.paused){ try{ AC.resume(); }catch(_){} } },true);

/* ---------- Consigli: una scheda chiara la prima volta che serve, e il pulsante ? per rivederla ---------- */
const TOUCH=matchMedia('(pointer:coarse)').matches;
const HELP={
 guida:{ic:'🚙',t:'Come si guida',l:TOUCH?['<b>Sterzo:</b> inclina il telefono a destra e a sinistra (oppure trascina il dito sullo schermo).','<b>GAS</b> verde per andare: <b>premi in basso sul pedale per andare piano</b> (sassi, guadi), in alto per il gas pieno.','<b>GAS</b> verde per andare, <b>FRENO</b> rosso per frenare. Tienilo premuto da fermo e vai in <b>retromarcia</b>.','<b>Ridotte:</b> inseriscile da fermo prima di salite, pietraie e fango. Più forza, meno velocità.','A un terzo e a due terzi del percorso ci sono i 🚩 <b>punti di controllo</b>: se ti pianti o rompi il mezzo riparti da lì (anche dalla pausa II). Sterzo troppo duro o troppo nervoso? In <b>pausa (II)</b> scegli Morbido, Normale o Pronto.','<b>4x4 inserita / Solo posteriore:</b> a due ruote motrici vai più svelto sullo sterrato, ma nel fango ti pianti.','<b>REC</b> in alto a destra registra il giro: alla fine lo condividi o lo salvi.','Arriva in vetta senza rompere il mezzo: in alto vedi i danni di gomme, coppa, semiassi e carrozzeria.']
   :['<b>Frecce o WASD:</b> su gas, giù freno (tieni giù da fermo = retromarcia), destra e sinistra sterzo.','<b>R</b> ridotte (da fermo) · <b>V</b> verricello · <b>P</b> pressione gomme · <b>C</b> inquadratura.','Arriva in vetta senza rompere il mezzo: in alto vedi i danni.']},
 fango:{ic:'🟫',t:'Fango',l:['Entra con un po\' di slancio e tieni il gas <b>costante</b>.','Se le ruote girano a vuoto sale la barra <b>Affondamento</b>: molla il gas, un po\' di retro e riparti.','Gomme basse (1,0 bar) e gomme M/T aiutano tanto.']},
 fangoProf:{ic:'🕳️',t:'Fango profondo',l:['Qui ci si pianta facile: <b>ridotte inserite</b> e slancio prima di entrare.','Se resti fermo compare <b>Chiama Purcello</b>: ti tira fuori con la strop.','Col verricello (garage) ti tiri fuori da solo.']},
 roccia:{ic:'🪨',t:'Pietraia',l:['<b>Piano!</b> Sopra i 15 km/h i sassi rompono gomme, coppa e semiassi.','Metti le <b>ridotte</b> e sali sui massi a passo d\'uomo.','Paracoppa e rialzo (garage) riducono i danni.']},
 acqua:{ic:'🌊',t:'Guado',l:['Entra piano, <b>sotto i 10 km/h</b>.','Se vai forte fai l\'onda: sale la barra <b>Acqua al filtro</b> e quando è piena il motore si annega.','Con lo snorkel passi tranquillo.']},
 neve:{ic:'❄️',t:'Neve',l:['Come il fango: slancio, gas dolce, niente ruote che girano a vuoto.','Nella <b>neve alta</b> senza catene ci si pianta: fermati e premi <b>⛓️ Monta le catene</b> (si comprano in garage), oppure verricello o Purcello.']},
 ghiaccio:{ic:'🧊',t:'Ghiaccio',l:['Si frena pochissimo e si sterza poco: <b>vai piano</b> e anticipa le curve.','In discesa metti le <b>ridotte</b>: frenano col motore.','Con le catene cambia tutto.']},
 sabbia:{ic:'🏜️',t:'Sabbia',l:['Se ti fermi affondi: tieni una velocità <b>costante</b>.','Gomme sgonfie (1,0 bar) galleggiano meglio.']},
 dossi:{ic:'〰️',t:'Dossi',l:['Prendili <b>piano e dritti</b>.','Se arrivi forte il mezzo salta e quando atterra rompi i semiassi.']},
 galleria:{ic:'🔦',t:'Galleria',l:['È buia: i fari si accendono da soli.','È stretta e piena di pozze: vai piano e stai al centro.']},
 ghiaia:{ic:'⛰️',t:'Ghiaione',l:['Il fondo scivola: niente frenate brusche e gas dolce in salita.']},
 bloccato:{ic:'🍺',t:'Sei piantato',l:['Prima prova a <b>dondolare</b>: un po\' di retro e di nuovo avanti.','Premi <b>Chiama Purcello</b>: arriva col suo 4x4 e ti tira fuori con la strop. Costa una cassa di birra (40 €).','Col <b>verricello</b> (garage): premi Verricello per agganciare un albero davanti, poi <b>tienilo premuto</b> per tirare il cavo.']},
 campo:{ic:'⛺',t:'Il campo base',l:TOUCH?['<b>Tocca il terreno</b> per far camminare l\'omino lì, oppure premi <b>Vai al segno giallo</b>.','Il riquadro in alto ti dice cosa fare adesso.','Quando arrivi sul segno giallo compare il <b>pulsante giallo</b> dell\'azione: toccalo.']
   :['Clicca sul terreno per camminare lì, oppure <b>Vai al segno giallo</b>. Con le frecce cammini a mano.','Il riquadro in alto ti dice cosa fare adesso.','Sul segno giallo compare il <b>pulsante giallo</b> dell\'azione: cliccalo.']},
 barra:{ic:'🎯',t:'Le barre delle azioni',l:['La lancetta bianca corre avanti e indietro.','<b>Tocca la barra</b> quando la lancetta è dentro la <b>zona verde</b>: ogni colpo buono accende un pallino.','Fuori dal verde è un colpo mancato. Gli attrezzi migliori (garage, scheda Campo) allargano il verde.']},
 porta:{ic:'🪵',t:'Porta la legna',l:['Hai la legna in braccio: cammina fino al cerchio di pietre del fuoco (segno giallo).','Premi <b>Posa la legna</b>.']},
 menu:{ic:'🧊',t:'La cena',l:['Vai al <b>frigo blu</b> (segno giallo) e aprilo.','Scegli cosa mangiare e cosa bere.','Il bere conta alla festa: più alcol = <b>più punti</b> ballando, ma dopo <b>barcolli</b> tornando a letto e ogni caduta costa <b>15 €</b>.']},
 cena:{ic:'🍖',t:'Cottura',l:['Nel quadrante la lancetta va da <b>cruda</b> a <b>bruciata</b>.','Quando entra nel <b>verde</b> il tasto <b>TOGLI</b> diventa verde e pulsa: toccalo, è cotta al punto giusto.','Se aspetti troppo arriva in fondo e si brucia.']},
 drone:{ic:'🚁',t:'Foto col drone',l:['Il drone decolla e <b>vola da solo</b> attorno al fuoristrada, salendo piano piano fino a mostrare tutta la valle.','<b>Tocca lo schermo</b> quando arriva il panorama più bello: hai <b>3 scatti</b>.','La barra in alto si riempie quando l\'inquadratura migliora: quando diventa <b>verde</b> è il momento giusto.','Più bella: mezzo di <b>tre quarti</b>, con la <b>valle dietro</b>, né troppo piccolo né troppo grande.','La foto migliore vale soldi e ti dice se avevi il tempismo giusto.']},
 festa:{ic:'🎉',t:'La festa',l:['Gara contro Purcello, Linus e Costa a chi fa più casino ballando.','Ci sono <b>4 corsie colorate</b>. Le mosse <b>cadono dall\'alto</b>: quando una mossa è <b>dentro il cerchio in fondo alla sua corsia</b>, tocca <b>quella corsia</b> (dove vuoi, anche in alto). Prima si fa una prova senza musica.','Più sei preciso più punti: <b>Perfetto</b>, Super, Ok. La ⭐ <b>mossa d\'oro</b> vale doppio. Tante mosse giuste di fila = combo.','La <b>BIRRA</b> 🍺 scende larga su tutte le corsie: tocca <b>dove vuoi</b> quando è nel cerchio e bevi. Punti subito e, più sei sbronzo, <b>più punti</b> ti dà ogni mossa (fino a ×1,7).','Però dopo si va a letto: più sei sbronzo più <b>barcolli</b>, e ogni volta che <b>cadi perdi 15 €</b> dal premio del campo.']},
 nanna:{ic:'😴',t:'A letto',l:['L\'omino va da solo verso il letto, ma <b>barcolla</b>.','Guarda la lancetta in basso: <b>inclina il telefono</b> (o premi le frecce) <b>dalla parte opposta</b> a dove scappa e tienila nel verde.','Se esce dalla barra cadi: <b>ogni caduta −15 €</b> dal premio. Alla terza ti porta a letto Purcello.']}
};
let helpOpen=false, helpCb=null;
function showHelp(k,cb,force){ const H=HELP[k]; save.seen=save.seen||{};
  if(!H||(!force&&(save.seen[k]||save.noHelp))){ if(cb) cb(); return false; }
  helpOpen=true; helpCb=cb||null; $('#hpIc').textContent=H.ic; $('#hpT').textContent=H.t; const L=$('#hpL'); L.innerHTML=''; for(const x of H.l){ const li=document.createElement('li'); li.innerHTML=x; L.append(li); }
  $('#hpNo').checked=!!save.noHelp; $('#help').hidden=false; auBurst(1500,.12,.12,'bandpass',3); return true; }
$('#hpOk').addEventListener('click',()=>{ const k=$('#hpT').textContent; for(const [key,H] of Object.entries(HELP)) if(H.t===k){ save.seen=save.seen||{}; save.seen[key]=true; }
  save.noHelp=$('#hpNo').checked; persist(); $('#help').hidden=true; helpOpen=false; last=performance.now(); calibrate(); const cb=helpCb; helpCb=null; if(cb) cb(); if(toastQ){ const q=toastQ; toastQ=null; setTimeout(()=>toast(...q),250); } });
const zoneKey=z=>z.humps?'dossi':(z.t==='terra'?null:z.t);
function helpAhead(){ for(const z of ZONES){ if(z.a<=st.s-2||z.a>st.s+9) continue; const k=zoneKey(z); if(k&&!(save.seen||{})[k]&&!save.noHelp){ st.vel.multiplyScalar(.3); showHelp(k); return; } } }
function helpNow(){ if(campMode&&cs){ if(cs.walk) return 'nanna'; if(cs.party) return 'festa'; if(cs.mini) return cs.mini.cook?'cena':'barra'; const S=STEPS[cs.step]; return S?({porta:'porta',menu:'menu',cena:'cena',festa:'festa',dormi:'nanna'}[S.id]||(S.tool?'barra':'campo')):'campo'; }
  const z=zoneAt(st.s), k=zoneKey(z); return k||'guida'; }
$('#hq').addEventListener('click',()=>showHelp(helpNow(),null,true));

function applyQuality(){ const Q=QS[save.q]; ren.setPixelRatio(Math.min(Q.pr,devicePixelRatio||1)); const sh=Q.sh>0; ren.shadowMap.enabled=sh; sun.castShadow=sh;
  if(sun.shadow.map){ sun.shadow.map.dispose(); sun.shadow.map=null; } sun.shadow.mapSize.set(Q.sh||512,Q.sh||512); scene.traverse(o=>{ if(o.material) for(const m of [].concat(o.material)) m.needsUpdate=true; }); resize(); builtTrack=null; }
// voci vere degli amici e del Gabbah (ElevenLabs), suonate dentro al gioco
const VOCI_SRC=new Set('__VOCI__'), VBUF={}, VPEND={}; let vBusy=0; const vCD={}; const VOCB=TEXB.replace('tex/','voci/');
/* le voci non stanno più dentro la pagina: si scaricano quando servono, così il gioco parte prima */
async function vLoad(k){ if(VBUF[k]||!AC||!VOCI_SRC.has(k)) return VBUF[k]; if(!VPEND[k]) VPEND[k]=fetch(VOCB+k+'.mp3').then(r=>r.ok?r.arrayBuffer():null).then(b=>b?AC.decodeAudioData(b):null).then(x=>{ VBUF[k]=x; return x; }).catch(()=>{ delete VPEND[k]; return null; }); return VPEND[k]; }
window.__vLoad=k=>{ auInit(); return vLoad(k); };
function vPrefetch(){ if(vPrefetch.on||!AC) return; vPrefetch.on=1; const L=[...VOCI_SRC]; let i=0; const nx=()=>{ if(i>=L.length) return; vLoad(L[i++]).finally(()=>setTimeout(nx,120)); }; setTimeout(nx,4000); }
const CBL=[['Mirco','m_campa'],['Costa','c_pesce'],['Purcello','p_cassa'],['Costa','c_trote'],['Mirco','m_ballo'],['Gabbah','g_dopo'],
 ['Renard','r_cb1','«Il Sorento va che è una meraviglia… finché non apro il cofano»'],['Renard','r_cb2','«C\'è una buca grossa come una piscina: io ci sono già dentro»'],['Renard','r_cb3','«Sento un rumore strano davanti… è solo la radio. Credo»'],
 ['Linus','l_cb1','«Ridotte, bloccaggio… poi ho chiamato aiuto»'],['Linus','l_cb2','«Chi ha preso la mia birra dal frigo?»'],['Linus','l_cb3','«Sasso a destra, sasso a sinistra… sasso sotto»'],
 ['Giacu','gi_cb1','«Occhio al guado: ci ho lasciato una ciabatta»'],['Giacu','gi_cb2','«Chi ha la fascia di traino? Non chiedetemi perché»'],['Giacu','gi_cb3','«Se mi vedete in retromarcia è tutto previsto»'],
 ['Daniel','d_cb1','«Liberate la traccia, arriva il Patrol!»'],['Daniel','d_cb2','«Incastrato su un masso, ma con la vista migliore»'],['Daniel','d_cb3','«Prima la foto col drone, poi la birra»'],
 ['Gusta','gu_cb1','«Qui Gusta Ranch: se trovate un albero in mezzo, chiamatemi che lo trincio»'],['Gusta','gu_cb2','«Il Cherokee nel fango è un divano. Un divano che beve»'],['Gusta','gu_cb3','«Ragazzi, questa è l\'ignoranza pura!»'],
 ['Renard','r_cb4','«Ho il cric, le chiavi, il compressore… manca solo la macchina che parte»'],['Renard','r_cb5','«Chi ha una fascetta? Tiene su metà del mio motore»'],
 ['Linus','l_cb4','«Sono uscito di casa: segnatevelo, succede una volta l\'anno»'],['Linus','l_cb5','«Tranquilli, mi sono fatto male solo un po\'»'],
 ['Giacu','gi_cb4','«Ho trovato una scorciatoia… ora mi venite a prendere»'],['Daniel','d_cb4','«Il Patrol non si pianta. Si riposa»'],
 ['Mirco','m_cb1','«Campa giù! Io domani sono in mutua»'],['Costa','c_cb1','«Al guado ho visto una trota. Stasera è mia»'],['Purcello','p_cb1','«Chi è rimasto indietro? Arrivo col cavo!»'],['Gabbah','g_cb1','«Radio check: chi c\'è ancora vivo?»']];
function say(who,txt,key,cd){ if(!save.voci||!AC||!key||!VOCI_SRC.has(key)) return; const now=performance.now(); if(cd&&vCD[key]&&now-vCD[key]<cd*1000) return; if(now<vBusy) return; vCD[key]=now;
  vLoad(key).then(buf=>{ if(!buf) return; const s=AC.createBufferSource(), g=AC.createGain(); s.buffer=buf; g.gain.value=1.5; s.connect(g); g.connect(M); s.start(); vBusy=performance.now()+buf.duration*1000;
    if(MUS&&MUS.out){ MUS.out.gain.setTargetAtTime(Math.min(.15,MUS.vol*.4),AC.currentTime,.1); MUS.out.gain.setTargetAtTime(MUS.vol,AC.currentTime+buf.duration,.3); } }).catch(()=>{}); }
const gabbah=(k,cd)=>say('Gabbah','',k,cd||12);
// Purcello fa da spotter sugli ostacoli duri
const HARD=['log','step','twist','vg','ditch','camber'];
function spotter(dt){ const sp=k=>say('Purcello','',k,20); let o=null; for(const x of OBST){ if(!HARD.includes(x.t)) continue; const d=x.s-st.s; if(d>-4&&d<9&&(!o||Math.abs(d)<Math.abs(o.s-st.s))) o=x; }
  if(st.spO&&st.spO!==o){ const P=st.spO; if(st.s>P.s+2&&!P.spDone){ P.spDone=1; if(Math.random()<.55) sp(P.spHard?'sp11':'sp6'); } st.spO=null; }
  if(!o) return; st.spO=o; const d=o.s-st.s, v=Math.abs(st.vel.dot(fw)); if(st.time-(st.scrT||-9)<.2&&d<2) { o.spHard=1; if(Math.random()<.5) sp('sp8'); return; }
  if(d>3&&d<8&&v>3.2&&!o.spSlow){ o.spSlow=1; sp(Math.random()<.5?'sp1':'sp9'); return; }
  const off=st.pos.x-CX(st.s); if(d>1&&d<6&&Math.abs(off)>1.3&&!o.spSt){ o.spSt=1; sp(off>0?'sp2':'sp3'); return; }
  if(st.stuckT>1.2&&d<3){ o.spHard=1; o.spStk=(o.spStk||0)+dt; if(o.spStk>9) sp('sp12'); else if(o.spStk>5) sp('sp7'); else if(o.spStk>2.5) sp(Math.random()<.5?'sp5':'sp10'); else sp('sp4'); } }
// registrazione del giro: video da condividere
let rec=null;
function toggleRec(){ if(rec){ rec.r.stop(); return; }
  try{ const S=cv.captureStream(30); if(AC){ if(!AC.recDest){ AC.recDest=AC.createMediaStreamDestination(); M.connect(AC.recDest); } for(const t of AC.recDest.stream.getAudioTracks()) S.addTrack(t); }
    const mt=['video/mp4;codecs=avc1','video/mp4','video/webm;codecs=vp9','video/webm'].find(m=>window.MediaRecorder&&MediaRecorder.isTypeSupported(m))||'';
    const r=new MediaRecorder(S,mt?{mimeType:mt,videoBitsPerSecond:6e6}:{}); const ch=[]; r.ondataavailable=e=>{ if(e.data&&e.data.size) ch.push(e.data); };
    r.onstop=()=>{ clearTimeout(rec&&rec.to); rec=null; $('#recB').classList.remove('on'); const b=new Blob(ch,{type:r.mimeType||'video/webm'}); shareVid(b); };
    r.start(500); rec={r,to:setTimeout(()=>{ if(rec) rec.r.stop(); },60000)}; $('#recB').classList.add('on'); toast('● Registro il giro','tocca di nuovo REC per fermare (max 60 s)'); }
  catch(e){ toast('Registrazione non disponibile','questo browser non può registrare il gioco'); } }
/* video dell'arrivo: registra da solo gli ultimi 40 m prima della vetta (non con la qualità bassa) e lo tiene pronto da condividere */
let clip=null, lastClip=null;
function clipStart(){ if(clip||rec||!window.MediaRecorder||!cv.captureStream) return; try{ const S=cv.captureStream(30); if(AC&&M){ if(!AC.recDest){ AC.recDest=AC.createMediaStreamDestination(); M.connect(AC.recDest); } for(const t of AC.recDest.stream.getAudioTracks()) S.addTrack(t); }
    const mt=['video/mp4;codecs=avc1','video/mp4','video/webm;codecs=vp9','video/webm'].find(m=>MediaRecorder.isTypeSupported(m))||''; const r=new MediaRecorder(S,mt?{mimeType:mt,videoBitsPerSecond:4e6}:{}); const ch=[], id=TR.id, C={r,keep:false};
    r.ondataavailable=e=>{ if(e.data&&e.data.size) ch.push(e.data); }; r.onstop=()=>{ if(C.keep&&ch.length) lastClip={id,blob:new Blob(ch,{type:r.mimeType||'video/webm'})}; if(clip===C) clip=null; };
    r.start(500); C.to=setTimeout(()=>clipStop(false),45000); clip=C; }catch(e){ clip=null; window.__clipErr=String(e); } }
function clipStop(keep){ const C=clip; if(!C) return; C.keep=keep; clearTimeout(C.to); clip=null; try{ C.r.stop(); }catch(e){} }
function shareVid(b){ const ext=b.type.includes('mp4')?'mp4':'webm', f=new File([b],`4x4-camp-${(d=>new Date(d.getTime()-d.getTimezoneOffset()*6e4))(new Date()).toISOString().slice(0,16).replace(/[:T]/g,'-')}.${ext}`,{type:b.type});
  const dl=()=>{ const a=document.createElement('a'); a.href=URL.createObjectURL(b); a.download=f.name; document.body.append(a); a.click(); a.remove(); toast('Video salvato','lo trovi nei download del telefono'); };
  if(navigator.canShare&&navigator.canShare({files:[f]})) navigator.share({files:[f],title:'4x4 Camp',text:'Il mio giro a 4x4 Camp · ilgabbah-ux.github.io/4x4-camp'}).catch(dl); else dl(); }
$('#recB').addEventListener('click',toggleRec);
// meteo: pioggia, nebbia, temporale coi fulmini
const RAINN=1600; const rain=new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position',new THREE.BufferAttribute(new Float32Array(RAINN*6),3)),new THREE.LineBasicMaterial({color:0xa9bccc,transparent:true,opacity:.5,depthWrite:false}));
rain.frustumCulled=false; rain.visible=false; scene.add(rain); { const a=rain.geometry.attributes.position.array; for(let i=0;i<RAINN;i++){ const x=(Math.random()-.5)*50, y=Math.random()*22, z=(Math.random()-.5)*50; a.set([x,y,z,x,y-.55,z],i*6); } }
let boltT=8, flash=0;
function weatherUpd(dt){ { const M=world.userData.mist; if(M) for(const m of M){ const d=Math.hypot(m.position.x-cam.position.x,m.position.z-cam.position.z), f=sstep(70,160,d); m.material.opacity=(m.userData.op||.3)*f; m.visible=f>.01; } } const wet=(WX==='pioggia'||WX==='temporale')&&TR.theme!=='neve'; rain.visible=wet;
  if(wet){ const a=rain.geometry.attributes.position.array, c=cam.position; for(let i=0;i<RAINN;i++){ const o=i*6; let y=a[o+1]-dt*16; let x=a[o]+dt*1.5, z=a[o+2]; if(y<c.y-6) y+=24; let dx=x-c.x, dz=z-c.z; if(dx>25) x-=50; else if(dx<-25) x+=50; if(dz>25) z-=50; else if(dz<-25) z+=50; a[o]=x; a[o+1]=y; a[o+2]=z; a[o+3]=x-.08; a[o+4]=y-.55; a[o+5]=z; } rain.geometry.attributes.position.needsUpdate=true; }
  if(WX==='temporale'){ boltT-=dt; if(boltT<0){ boltT=5+Math.random()*9; flash=1; setTimeout(()=>{ auBurst(80,2.2,.9,'lowpass',.7); auBurst(200,1.2,.4,'lowpass',.5); },400+Math.random()*1500); } }
  if(flash>0){ flash=Math.max(0,flash-dt*3.5); const f=flash>.6||(flash>.2&&flash<.35)?1:0; hemi.intensity=hemiBase+f*3; } }
function weatherSky(){ if(WX==='sereno'||!TR) return; const grey=new THREE.Color(WX==='nebbia'?0xb8bfc6:0x5c6670);
  skyU.top.value.lerp(grey,.75); skyU.bot.value.lerp(grey.clone().multiplyScalar(1.15),.7); skyU.cloud.value=1; skyU.cloudCol.value.lerp(new THREE.Color(.45,.48,.52),.7); skyU.sunSize.value*=.15;
  sun.intensity*=WX==='nebbia'?.55:WX==='temporale'?.25:.45; scene.fog.color.copy(skyU.bot.value); for(const o of [world.userData.pano,world.userData.valle]) if(o){ if(!o.userData.c0) o.userData.c0=o.material.color.clone(); o.material.color.copy(o.userData.c0).lerp(skyU.bot.value,WX==='nebbia'?.8:.68); }
  if(WX==='nebbia'){ scene.fog.near=4; scene.fog.far=55; } else { scene.fog.near=Math.min(scene.fog.near,45); scene.fog.far=Math.min(scene.fog.far,WX==='temporale'?300:400); } }
/* ---------- Garage ---------- */
const UPG={
  at:{cat:'mezzo',g:'Gomme',name:'Gomme A/T',price:350,desc:'All terrain: più presa su fango, sassi e neve, e ancora buone sullo sterrato.',fx:'fango +20% · pietraia +12% · neve +20%'},
  mt:{cat:'mezzo',g:'Gomme',name:'Gomme M/T tassellate',price:750,desc:'Tasselli larghi che si autopuliscono: nel fango e nella neve cambiano tutto, e sui sassi si tagliano meno.',fx:'fango +45% · neve +40% · tagli −25%'},
  g33:{cat:'mezzo',g:'Gomme',name:'Gomme 33"',price:900,req:'mt',desc:'Ruote più grandi: più altezza da terra, i massi si scavalcano meglio e nel fango affondi meno.',fx:'+3,5 cm da terra · affondi −15%'},
  lift:{cat:'mezzo',g:'Assetto',name:'Rialzo assetto 5 cm',price:650,desc:'Molle e ammortizzatori più lunghi: più escursione, la pancia tocca meno sulle pietre.',fx:'+5 cm di escursione'},
  lockF:{cat:'mezzo',g:'Trazione',name:'Bloccaggio anteriore',price:900,desc:'Il posteriore ce l\'hai di serie (tasto BLOCCAGGIO): con anche l\'anteriore tirano tutte e quattro insieme. Da inserire nei passaggi duri.',fx:'4 ruote motrici vere'},
  winch:{cat:'mezzo',g:'Recupero',name:'Verricello 12.000 lb + fascia',price:1200,desc:'Ti tiri fuori da solo: fascia salvalbero su un pino davanti, cavo d\'acciaio e via.',fx:'pulsante Verricello quando sei fermo'},
  remap:{cat:'mezzo',g:'Motore',name:'Rimappatura centralina',price:350,desc:'Più coppia ai bassi e un filo di velocità: le salite le fai con meno fatica.',fx:'coppia +12%'},
  turbo:{cat:'mezzo',g:'Motore',name:'Turbo maggiorato + intercooler',price:800,req:'remap',desc:'Tanta spinta in più. Occhio sulle pietre: i semiassi soffrono di più.',fx:'coppia +15% · semiassi più fragili'},
  v6:{cat:'mezzo',g:'Motore',name:'Motore 3.0 V6 turbodiesel',price:2200,req:'turbo',desc:'Cambio motore: coppia piena dal minimo e un suono più cupo. Il top.',fx:'coppia +22% · suono V6'},
  shortlow:{cat:'mezzo',g:'Motore',name:'Ridotte corte 4:1',price:600,desc:'Rapporto più corto: più forza e più freno motore in discesa, ma in ridotte arrivi al massimo a 20 km/h.',fx:'forza in ridotte +30%'},
  plate:{cat:'mezzo',g:'Protezioni',name:'Paracoppa in acciaio',price:300,desc:'Piastra sotto motore e cambio: le pietre prese male fanno molto meno danno.',fx:'danni alla coppa −70%'},
  sliders:{cat:'mezzo',g:'Protezioni',name:'Protezioni sottoporta',price:350,desc:'Tubi d\'acciaio sotto le porte: alberi e massi rovinano molto meno la carrozzeria.',fx:'danni alla carrozzeria −50%'},
  snorkel:{cat:'mezzo',g:'Protezioni',name:'Snorkel',price:450,desc:'Presa d\'aria all\'altezza del tetto: nei guadi il motore non beve.',fx:'guadi quasi il doppio più profondi'},
  comp:{cat:'mezzo',g:'Accessori',name:'Compressore',price:250,desc:'Rigonfi le gomme sul tracciato quando torni sullo sterrato. Senza, puoi solo sgonfiare.',fx:'gomme su e giù da fermo'},
  chains:{cat:'mezzo',g:'Accessori',name:'Catene da neve',price:250,desc:'Sul ghiaccio e sulla neve tengono come sullo sterrato. Si montano da fermi col tasto ⛓️ prima della neve alta: senza, nei cumuli ci si pianta.',fx:'ghiaccio ×3 · neve ×1,5'},
  led:{cat:'mezzo',g:'Accessori',name:'Barra LED sul tetto',price:300,desc:'Di notte vedi molto più lontano e molto più largo.',fx:'luce lunga e larga di notte'},
  accendino:{cat:'campo',g:'Fuoco',name:'Accendino antivento',price:60,desc:'Il fuoco si accende senza sudare con l\'acciarino.',fx:'fuoco: zona buona più larga, 2 colpi'},
  accendifuoco:{cat:'campo',g:'Fuoco',name:'Accendifuoco',price:150,req:'accendino',desc:'Cubetti che prendono al primo colpo anche con la legna umida.',fx:'fuoco: un colpo e via'},
  motosega:{cat:'campo',g:'Legna',name:'Motosega',price:500,desc:'La legna la tagli in un attimo, altro che accetta.',fx:'legna: 3 tagli, zona larga'},
  tenda:{cat:'campo',g:'Riparo',name:'Tenda a cupola',price:250,desc:'Si monta in fretta e si dorme meglio che in amaca, all\'asciutto.',fx:'riparo più facile · dormi meglio'},
  maggiolina:{cat:'campo',g:'Riparo',name:'Maggiolina',price:1600,desc:'Tenda da tetto: la apri in un minuto e dormi sopra al fuoristrada, lontano dal fango.',fx:'riparo in 2 colpi · dormi alla grande'},
  sacco:{cat:'campo',g:'Riparo',name:'Sacco a pelo invernale',price:180,desc:'Dormi al caldo anche sotto zero: la notte rende di più.',fx:'bonus sonno +15 €'},
  tendalino:{cat:'campo',g:'Riparo',name:'Tendalino laterale',price:350,desc:'Telo che si apre dal portapacchi: riparo dalla pioggia e serata più comoda.',fx:'bonus campo +20 € · festa +10%'},
  lucicampo:{cat:'campo',g:'Serata',name:'Luci da campo a LED',price:120,desc:'Catena di luci tra il mezzo e gli alberi: di notte vedi meglio le barre.',fx:'barre: zona buona +15%'},
  cassa:{cat:'campo',g:'Serata',name:'Cassa bluetooth',price:220,desc:'Musica più forte: tutti ballano di più e tu fai più casino.',fx:'festa: punti +15%'},
  frigo:{cat:'campo',g:'Serata',name:'Frigo a compressore 12V',price:400,desc:'Birra gelata tutta la sera: ogni sorso alla festa vale di più.',fx:'bevuta: +3 punti a sorso'},
  sedie:{cat:'campo',g:'Serata',name:'Sedie e tavolino da campeggio',price:150,desc:'Si mangia comodi: la cena viene meglio e gli amici restano allegri.',fx:'cena: bonus +10 €'},
  fornelletto:{cat:'campo',g:'Cucina',name:'Fornelletto a gas',price:150,desc:'Cucini in padella senza aspettare la brace: molto più difficile bruciare la cena.',fx:'cena: indicatore lento, zona larga'}
};
const DMGN={gomme:['Gomme',3],coppa:['Coppa dell\'olio',4],semiassi:['Semiassi',5],carrozzeria:['Carrozzeria',2]};
let garTab='mezzo';
