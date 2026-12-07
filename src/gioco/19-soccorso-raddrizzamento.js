function rescue(){
  if(st.rescue) return; if(st.winch) dropWinch();
  const flipped=up.y<.35;
  if(flipped||st.flipSeq){ if(!st.flipSeq) startFlipSeq(true); else if(st.flipSeq.t<2.6) st.flipSeq.t=2.6; return; }
  const s0=clamp(st.s,2,LEN-2), sT=Math.min(LEN-2,safeSpot(s0+12,30,10)), mirco=Math.random()<.3;
  st.rescue={t:0,off:mirco?1.8:0,s0,sT,p0:st.pos.clone(),q0:st.q.clone(),line:PURC[0],said:false};
  st.rescues++; $('#helpB').hidden=true;
  if(mirco){ toast('Chiami Mirco…','"Campa giù!" È in mutua. Chiami Purcello.'); say('Mirco','','m_campa'); } else { toast('Arriva Purcello',st.rescue.line); say('Purcello','','p_strop'); st.rescue.said=true; }
}
function trailPose(s,lat){ const x=CX(s)+lat, z=-s; const dx=CX(s+2)-CX(s-2); const yaw=Math.atan2(-dx,4); return {p:new V(x,height(x,z)+COMY,z),q:new THREE.Quaternion().setFromEuler(new THREE.Euler(0,yaw,0))}; }
function updRescue(dt){
  const r=st.rescue; r.t+=dt; const t=r.t-r.off;
  if(!r.said&&t>=0){ r.said=true; toast('Arriva Purcello',r.line); say('Purcello','','p_strop'); }
  if(t<0) return;
  const e=sstep(1.9,4.9,t);
  // Purcello: arriva da davanti, si ferma, tira, poi riparte
  let sp=t<1.6?lerp(r.s0+40,r.s0+9.8,sstep(0,1.6,t)):t<4.9?lerp(r.s0+9.8,r.sT+9.8,e):lerp(r.sT+9.8,r.sT+45,sstep(4.9,6.2,t));
  const P=trailPose(sp,.3); pur.position.copy(P.p); pur.quaternion.copy(P.q); pur.visible=t<6.2;
  // il nostro mezzo viene tirato lungo la traccia
  if(t>1.9){ const T=trailPose(lerp(r.s0,r.sT,e),0); st.pos.lerpVectors(r.p0,T.p,e); st.q.copy(r.q0).slerp(T.q,e); st.vel.set(0,0,0); st.w.set(0,0,0); st.sink=Math.max(0,st.sink-dt*.6);
    if(Math.random()<.6) emit(st.pos.clone().add(new V(0,-.6,0)),new V((Math.random()-.5)*2,1+Math.random()*2,0),isMud(st.surf)?[.22,.14,.08]:[.6,.55,.45]); }
  // strop tra il nostro gancio davanti e il suo dietro
  if(t>.8&&t<5.2){ const a=new V(0,-.25,-2.45).applyQuaternion(st.q).add(st.pos), b=new V(0,-.25,2.4).applyQuaternion(pur.quaternion).add(pur.position);
    const mid=a.clone().lerp(b,.5); if(t<1.9) mid.y-=.6*(1-sstep(1.2,1.9,t));
    strop.geometry.dispose(); strop.geometry=new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(a,mid,b),12,.035,6); strop.visible=true; } else strop.visible=false;
  if(t>6.2){ st.rescue=null; pur.visible=false; strop.visible=false; st.sink=0; st.stuckT=0; st.vel.set(0,0,0); toast('Fuori!','una cassa di birra a Purcello'); }
}
$('#helpB').addEventListener('click',rescue);
function doRist(){ if(st.ristDone||!st.running) return; st.ristDone=1; $('#ristB').hidden=true; const D=st.dmg, before=Object.values(D).reduce((a,b)=>a+b,0); for(const k of ['gomme','coppa','semiassi','carrozzeria']) D[k]=Math.max(0,(D[k]||0)*.55-6); st.dmg0={...D}; st.time+=25; const saved=Math.round(before-Object.values(D).reduce((a,b)=>a+b,0)); auThud(.3); vib([30,60,30]); toast('☕ Caffè corretto!',saved>0?'gli amici del Trial Team ti sistemano il mezzo: danni −'+saved+' · pausa +25 s':'mezzo già a posto, ma il caffè ci stava · pausa +25 s',3500); }
$('#ristB').addEventListener('click',doRist); $('#chainB').addEventListener('click',()=>{ if(!st.running||st.chainsOn||st.chainsT>0) return; st.chainsT=2.2; toast('⛓️ Monti le catene…','resta fermo un attimo'); });
// verricello: cerca un albero davanti al muso, aggancia la fascia, tenendo premuto recupera il cavo
function attachWinch(){
  if(!own('winch')||st.rescue||st.winch) return !!st.winch;
  const hook=HOOK.clone().applyQuaternion(st.q).add(st.pos); let best=null, bd=1e9;
  const k=Math.floor(-st.pos.z/4);
  const C=[]; for(let kk=k-2;kk<=k+9;kk++){ const L=TREEB.get(kk); if(!L) continue; for(const t of L){ if(t.car) continue; const dx=t.x-hook.x, dz=t.z-hook.z, d=Math.hypot(dx,dz); if(d<4||d>32) continue; const dot=(dx*fw.x+dz*fw.z)/d; if(dot<.5) continue; C.push({t,d,sc:d*(1.6-dot)+(st.practice&&-t.z<st.practice.Z.b+2?100:0)}); } } /* nella prova: prima gli alberi oltre la pozza (la quercia) */
  C.sort((a,b)=>a.sc-b.sc); st.winchC=C; st.winchI=0; best=C[0]||null;
  if(!best){ toast('Nessun albero a portata','servono alberi entro 30 m davanti al muso'); return false; }
  const t=best.t, a=new V(t.x,height(t.x,t.z)+.7,t.z);
  st.winch={anchor:a,len:best.d,pull:false,load:0,d:best.d,tree:t};
  strap.position.copy(a); strap.scale.setScalar((t.r+.06)/.32); strap.visible=true; cable.visible=true;
  toast('Fascia sull\'albero','tieni premuto Verricello per tirare'); auBurst(900,.25,.2,'bandpass',2); return true;
}
function nextTree(){ const W=st.winch, C=st.winchC; if(!W||!C||C.length<2||W.pull) return; st.winchI=(st.winchI+1)%C.length; const b=C[st.winchI], t=b.t, a=new V(t.x,height(t.x,t.z)+.7,t.z), hk=HOOK.clone().applyQuaternion(st.q).add(st.pos), dn=hk.distanceTo(a); Object.assign(W,{anchor:a,len:dn,d:dn,tree:t,load:0}); strap.position.copy(a); strap.scale.setScalar((t.r+.06)/.32); toast(`🌲 Albero ${st.winchI+1} di ${C.length}`,`a ${Math.round(b.d)} m · tieni premuto Verricello per tirare`); auBurst(900,.2,.15,'bandpass',2); }
/* ---- prova guidata del verricello: dopo l'acquisto ti mettiamo nella Pozza dell'Ippopotamo e ti spieghiamo come uscirne (si può saltare) ---- */
/* primo avvio: una scheda sola che spiega il gioco e le voci del menù; il tutorial di guida si può fare o saltare. Si riapre da «Come si gioca» */
function introShow(first=true){ let E=$('#intro'); if(!E){ E=document.createElement('div'); E.id='intro'; E.className='pickSheet'; document.body.append(E); } const res=!!save.resume;
  E.innerHTML=`<div class="inIc">🚙</div><b>${first?'Benvenuto in 4x4 Camp':'Come si gioca'}</b><p>Porti il fuoristrada in vetta, monti il campo e fai festa con gli amici. Con soldi e stelle elabori il mezzo e sblocchi nuovi percorsi.</p><ul class="inList"><li><i>🏁</i><span><b>Parti</b>guidi subito sul percorso scelto</span></li><li><i>🗺️</i><span><b>Percorsi</b>scegli dove andare</span></li><li><i>🔧</i><span><b>Garage</b>mezzo, pezzi, attrezzatura da campo e officina</span></li><li><i>🔥</i><span><b>Festa al campo</b>vai dritto al fuoco, senza guidare</span></li></ul>${res?'<p class="inNote">Hai un giro in corso: il tutorial di guida lo rivedi dalla pausa (II).</p>':'<button data-t>🎓 Tutorial di guida · 30 secondi</button>'}<button class="ghost" data-s>${first?'Salta il tutorial, vado al menù':'Chiudi'}</button>`; E.hidden=false;
  const bt=E.querySelector('[data-t]'); if(bt) bt.onclick=()=>{ E.hidden=true; save.introDone=1; save.tutDone=false; save.track=ORDER[0]; persist(); $('#ovPlay').click(); };
  E.querySelector('[data-s]').onclick=()=>{ E.hidden=true; if(first){ save.introDone=1; save.tutDone=true; save.seen=save.seen||{}; save.seen.guida=true; persist(); } }; }
/* nell'app installata (Play Store o Home) si va a schermo intero: la barra del telefono non copre più il cruscotto */
{ const app=matchMedia('(display-mode: standalone)').matches||matchMedia('(display-mode: fullscreen)').matches||document.referrer.startsWith('android-app://'); const fs=()=>{ if(!app||document.fullscreenElement||!document.documentElement.requestFullscreen) return; document.documentElement.requestFullscreen({navigationUI:'hide'}).catch(()=>{}); }; addEventListener('pointerdown',fs,{passive:true}); }
setTimeout(()=>{ const L=$('#loadP'); if(L){ L.classList.add('done'); setTimeout(()=>L.remove(),700); } },20000); /* rete lenta o errore: dopo 20 s il caricamento sparisce comunque */
let practiceGo=false;
function winchOffer(){ let E=$('#wPick'); if(!E){ E=document.createElement('div'); E.id='wPick'; E.className='pickSheet'; E.innerHTML='<b>🪝 Verricello montato!</b><p>Vuoi fare una prova di 1 minuto? Ti mettiamo piantato nella Pozza dell\'Ippopotamo e ti spieghiamo passo passo come tirarti fuori. Non costa niente e non rovina il mezzo.</p><button data-m="1">🎓 Facciamo la prova</button><button data-m="" class="ghost">Salta, so già come si usa</button>'; document.body.append(E); E.querySelectorAll('button').forEach(b=>b.onclick=()=>{ E.hidden=true; if(b.dataset.m) winchTrial(); else { save.winchTut=1; persist(); toast('🪝 Verricello pronto','quando sei piantato fermati e tocca Verricello'); } }); } E.hidden=false; }
const WSTEP=['<b>1/4</b> Sei piantato nella Pozza dell\'Ippopotamo. Fermo, tocca <b>Verricello</b>: la fascia va sull\'albero davanti.','<b>2/4</b> Fascia sulla quercia (con <b>🌲 Altro albero</b> ne scegli un\'altra). Ora <b>tieni premuto Verricello</b> per tirare il cavo.','<b>3/4</b> Tira! Intanto dai un <b>filo di GAS</b> in ridotte. Se il cavo diventa <b>rosso</b> è in tensione: molla un attimo e riprendi.','<b>4/4</b> Fuori dal fango! Tocca <b>✖ Sgancia verricello</b> per recuperare il cavo.'];
function winchTrial(){ if(!own('winch')) return; save.winchTut=1; persist(); const prevT=save.track, dmg0={...save.dmg}; save.track='trial'; save.dmg={gomme:0,coppa:0,semiassi:0,carrozzeria:0}; practiceGo=true; $('#gar').hidden=true; $('#over').hidden=true; $('#garGo').click();
  let t0=0; const iv=setInterval(()=>{ if(!st.running||campMode) return; if(!t0){ t0=performance.now(); return; } if(performance.now()-t0<900) return; clearInterval(iv);
    const Z=TR.zones.find(z=>z.ippo); if(!Z){ endWinchTrial(); return; } reset(Z.a+5); st.practice={prevT,dmg0,Z,step:0,pulled:0,s0:Z.a+5}; st.sink=.95; st.gear='ridotte'; st.awd=true;
    let E=$('#wTut'); if(!E){ E=document.createElement('div'); E.id='wTut'; E.innerHTML='<p></p><button>Salta prova</button>'; document.body.append(E); E.querySelector('button').onclick=()=>endWinchTrial(); } E.hidden=false; wStep(0);
    st.practice.iv=setInterval(winchTrialTick,250); },250); }
function wStep(i){ const P=st.practice; if(!P) return; P.step=i; $('#winB').classList.toggle('wHint',i<3); $('#unhB').classList.toggle('wHint',i===3); const E=$('#wTut'); E.querySelector('p').innerHTML=WSTEP[i]; E.classList.remove('pop'); void E.offsetWidth; E.classList.add('pop'); auTone(880,.06,.06); vib(25); }
function winchTrialTick(){ const P=st.practice; if(!P||!st.running) return; const W=st.winch;
  const ok=()=>{ toast('🎓 Verricello: promosso!','ora sai tirarti fuori da solo'); gabbah('g_si',0); P.step=4; $('#wTut p').innerHTML='<b>Fatto!</b> Quando resti piantato: fermo, <b>Verricello</b>, tieni premuto e un filo di gas.'; setTimeout(()=>endWinchTrial(),2600); };
  if(P.step===0&&W) wStep(1); else if(P.step===1&&W&&W.pull){ wStep(2); } else if(P.step===2&&W&&st.s>P.Z.b+1.5) wStep(3); else if(P.step===3&&!W) ok();
  else if(P.step===2&&!W){ if(st.s-P.s0>8){ st.sink=Math.min(st.sink,.2); ok(); } else wStep(0); } }
function endWinchTrial(msg){ const P=st.practice; if(!P) return; clearInterval(P.iv); st.practice=null; st.running=false; dropWinch(); const E=$('#wTut'); if(E) E.hidden=true; $('#winB').classList.remove('wHint'); $('#unhB').classList.remove('wHint'); save.track=P.prevT; save.dmg={...P.dmg0}; persist(); toGarage(); if(msg) toast('🪝 Prova verricello',msg); }
function dropWinch(msg){ $('#treeB').hidden=true; $('#unhB').hidden=true; if(!st.winch) return; st.winch=null; cable.visible=false; strap.visible=false; if(msg) toast(msg[0],msg[1]); }
{ const b=$('#winB'); let downT=0;
  b.addEventListener('pointerdown',e=>{ e.preventDefault(); auInit(); downT=performance.now(); if(st.winch) st.winch.pull=true; else if(attachWinch()) {} try{ b.setPointerCapture(e.pointerId); }catch(_){} });
  for(const t of ['pointerup','pointercancel','lostpointercapture']) b.addEventListener(t,()=>{ if(st.winch) st.winch.pull=false; }); }
addEventListener('keydown',e=>{ const k=e.key.toLowerCase(); if(k==='v'&&!e.repeat){ if(st.winch) st.winch.pull=true; else attachWinch(); } if(k==='p'&&!e.repeat) cyclePressure(); if(k==='c'&&!e.repeat) cycleCam(); if(k==='q'&&!e.repeat&&st.running) toggleAwd(); });
addEventListener('keyup',e=>{ if(e.key.toLowerCase()==='v'&&st.winch) st.winch.pull=false; });
$('#treeB').addEventListener('click',nextTree);
$('#skipB').addEventListener('click',()=>{ if(!cs||cs.sleeping||cs.packing) return; cs.skipped=true; if(cs.mini) closeMini(); if(cs.party){ cs.party=null; $('#party').hidden=true; document.body.classList.remove('partyOn'); } $('#sheet').hidden=true; if(cs.walk){ cs.walk=null; $('#bal').hidden=true; $('#stB').hidden=true; } cs.dest=null; cs.autoAct=null; morning(); }); $('#unhB').addEventListener('click',()=>{ dropWinch(['Verricello sganciato','cavo riavvolto e fascia tolta']); $('#unhB').hidden=true; auBurst(900,.2,.15,'bandpass',2); });
function updWinch(dt){ const W=st.winch; $('#treeB').hidden=!(W&&!W.pull&&(st.winchC||[]).length>1&&W.load<2000); $('#unhB').hidden=!(W&&!W.pull); if(!W) return;
  cable.material.color.setRGB(.6+Math.min(1,W.load/45000)*.35,.63-Math.min(1,W.load/45000)*.3,.65-Math.min(1,W.load/45000)*.35);
  const hook=HOOK.clone().applyQuaternion(st.q).add(st.pos); const slack=Math.max(0,W.len-W.d);
  const mid=hook.clone().lerp(W.anchor,.5); mid.y-=Math.min(1.2,slack*.6+.05);
  cable.geometry.dispose(); cable.geometry=new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(hook,mid,W.anchor),14,.02,5);
  if(W.d<3.3) dropWinch(['Arrivato all\'albero','cavo riavvolto, fascia tolta']);
  else if(-W.tree.z<st.s-1) dropWinch(['Sganciato','l\'albero è rimasto dietro']);
  else if(Math.abs(st.vel.dot(fw))>3.5&&!W.pull) dropWinch(['Sganciato','sei ripartito']);
}
function cyclePressure(){
  if(!st.running||st.done) return; if(st.vel.length()>1){ toast('Fermati prima','le gomme si gonfiano e sgonfiano da fermo'); return; }
  const nx=(pressure+1)%3; if(nx<pressure&&!own('comp')){ toast('Senza compressore','puoi solo sgonfiare · compralo in garage (250 €)'); return; }
  pressure=nx; toast(`Gomme a ${PRESS[pressure]} bar`,['dure: veloci sullo sterrato, si tagliano sui sassi','il giusto per quasi tutto','morbide: tanta presa, piano sullo sterrato'][pressure]); auBurst(3000,.6,.12,'highpass',.5);
}
$('#presB').addEventListener('click',cyclePressure);
/* pendenza della pista davanti, per le inquadrature che devono far vedere dove andare */
function keepCar(want,look,f){ const cl=st.pos.clone().add(new V(0,.4,0)), cc=cl.clone().sub(want), ll=look.clone().sub(want), ang=cc.angleTo(ll), lim=cam.fov*Math.PI/180*f; return ang>lim?cl.lerp(look,lim/ang):look; }
function camAhead(fh,dt){ const s0=clamp(st.s,0,LEN), sp=Math.abs(st.vel.dot(fh)), sA=Math.min(LEN+30,s0+12+Math.min(10,sp*1.2)), gr=(hsAt(sA)-hsAt(s0))/(sA-s0+.01); st.camGr=lerp(st.camGr||0,gr,1-Math.pow(.2,dt)); const tr=new V(CX(sA),hsAt(sA)+.8,-sA), ok=clamp(new V(tr.x-st.pos.x,0,tr.z-st.pos.z).normalize().dot(fh)+.35,0,1); return {up:clamp(st.camGr*1.9,0,.85),dn:clamp(-st.camGr*1.5,0,.6),tr,ok}; }
const CAMS=['Dietro','Vicina','Bassa sulle ruote','Sopra il cofano','Abitacolo']; let camMode=0;
function cycleCam(){ camMode=(camMode+1)%5; first=true; toast('Inquadratura',CAMS[camMode]); try{ localStorage.setItem('camp3d-cam',camMode); }catch(_){} }
try{ camMode=(+localStorage.getItem('camp3d-cam'))%5||0; }catch(_){}
$('#camB').addEventListener('click',cycleCam);
let toastT=0, toastLk=0, toastQ=null; function toast(a,b,lock){ if(typeof st!=='undefined'&&st.drone&&!/📸|🚁|☀️|🎯|📒/.test(a)) return; /* durante il volo del drone niente avvisi di guida */ if(typeof helpOpen!=='undefined'&&helpOpen){ toastQ=[a,b,lock]; return; } /* niente messaggi sopra le schede dei consigli: escono quando la chiudi */ const nw=performance.now(); if(nw<toastLk&&!lock) return; if(lock) toastLk=nw+lock; const el=$('#toast'); el.innerHTML=''; el.append(a); if(b){ const s=document.createElement('small'); s.textContent=b; el.append(s); } el.classList.add('show'); toastT=performance.now()+2200; }

/* ---------- Suono ---------- */
// Motore diesel: un ciclo di scoppi registrato in un buffer e suonato più o meno veloce secondo i giri.
// Ruote: rumori diversi per sterrato, sassi, fango e acqua, fatti con tanti piccoli suoni brevi.
let AC=null, M=null, eng=null, engS=null, turbo=null, rush=null, suck=null;
