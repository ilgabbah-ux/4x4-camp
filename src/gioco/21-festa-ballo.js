let friendsDrink=false;
function startParty(id){ const G=MUSIC.find(m=>m.id===id)||MUSIC[0]; setMoves(G.id); if(G.id==='radio'&&AC) radioStart(.6); else if(G.mp3) partySong(G.mp3); else musicStart(id);
  cs.party={t:0,dur:42,score:[0,0,0,0],next:0,hit:new Set(),cd:0,notes:[],dance:0,drinks:0,id,maxc:0,np:0,nok:0,nm:0}; document.body.classList.add('partyOn'); $('#ptRes').hidden=true; $('#party').classList.remove('fever'); $('#ptSc').textContent='0';
  $('#party').hidden=false; $('#ctl').hidden=true; $('#obj').hidden=true; if(cs.obj.mk) cs.obj.mk.visible=false;
  const B=$('#ptBoard'); B.innerHTML=''; ['Tu',...FRIENDS.map(f=>f.n)].forEach((n,i)=>{ const r=el('div','prow2'+(i?'':' me')); r.append(el('span','',n)); const b=el('i'); b.append(el('u')); r.append(b); B.append(r); });
  document.querySelectorAll('.tutHand').forEach(x=>x.remove()); $('#ptBevi').hidden=true; cs.party.ch=[]; cs.party.tut={i:0,seq:[0,1,2,3,4],y:0,ok:0}; if((save.jdTut||0)>=1){ cs.party.tut.skip=1; } const L=$('#ptNotes'); L.innerHTML=''; const te=el('i','',MI(0)); te.dataset.k=0; L.append(te); cs.party.tut.e=te; const hd=el('div','tutHand','👆'); $('#jdTrack').append(hd); cs.party.tut.h=hd; tutTxt();
  const Q=[['Purcello','Chi perde paga la prossima cassa!','p_cassa'],['Linus','Mi sono bruciato col marshmallow. Classico','l_c1'],['Costa','Questa la ballavano anche le trote!','c_trote']][Math.random()*3|0]; toast(G.ic+' '+G.n,`«${Q[1]}» — ${Q[0]}`); setTimeout(()=>say(Q[0],'',Q[2]),600); }
// mosse della festa: ogni musica ha le sue quattro [icona, nome, posa]
const MOVES={
 v_rock:[['🤘','corna',0],['🎸','chitarra',4],['🥁','batteria',5],['🦶','pestone',6]],
 v_folk:[['🙌','braccia su',0],['🌀','giro',1],['👏','battimani',2],['💃','saltello',7]],
 v_country:[['🤠','cappello',8],['🐎','galoppo',7],['👏','battimani',2],['👢','tacco',3]],
 v_dance:[['🕺','indice',9],['🙌','mani su',0],['🌀','giro',1],['🦵','calcio',3]],
 punk:[['🤘','corna',0],['🤜','pogo',10],['🦘','salto',7],['🦵','calcio',3]],
 polka:[['👏','battimani',2],['🌀','giro',1],['🍻','brindisi',8],['🦶','pestone',6]],
 liscio:[['💃','casqué',11],['🌀','giro',1],['🙇','inchino',12],['👞','passo',6]],
 balcan:[['🎺','tromba',8],['🙌','braccia su',0],['🦵','calcio',3],['🌀','giro',1]],
 reggae:[['✌️','pace',9],['🌊','onda',13],['🙌','braccia su',0],['👣','passo',6]],
 techno:[['👊','pugno',9],['🤖','robot',5],['🙌','mani su',0],['🦘','salto',7]],
 radio:[['🤘','corna',0],['🌀','giro',1],['👏','battimani',2],['🦘','salto',7]]};
let MV=MOVES.v_folk; const MI=k=>k===4?'🍺 BEVI 🍺':MV[k][0]; const COLF=['ROSSA','BLU','GIALLA','VERDE'], COLM=['rosso','blu','giallo','verde'];
const LNAM=k=>k===4?'dove vuoi 🍺':COLF[k]+' '+MV[k][0];
function setMoves(id){ MV=MOVES[id]||MOVES.v_folk; MV.forEach((m,k)=>{ const l=document.querySelector(`#jdTrack .ln[data-k="${k}"]`), u=document.querySelector(`#jdTrack .rcp u[data-k="${k}"]`), b=document.querySelector(`.jp[data-k="${k}"]`); if(l) l.dataset.n=m[1]; if(u) u.textContent=m[0]; if(b) b.innerHTML=m[0]+'<small>'+m[1]+'</small>'; }); }
// posa di ballo sul manichino: a = 0..1..0 nel mezzo secondo della mossa
function danceReset(U){ U.AL.rotation.set(0,0,0); U.AR.rotation.set(0,0,0); U.L.rotation.set(0,0,0); U.R.rotation.set(0,0,0); U.hips.rotation.x=0; }
function dancePose(U,m,id,a,t,dt){ danceReset(U); const w=Math.sin(t*34); let j=.1;
  if(id===0){ U.AL.rotation.x=U.AR.rotation.x=3*a; U.AL.rotation.z=-.4*a; U.AR.rotation.z=.4*a; }
  else if(id===1){ m.rotation.y+=dt*12.5; U.AL.rotation.z=-1.3*a; U.AR.rotation.z=1.3*a; }
  else if(id===2){ U.AL.rotation.x=U.AR.rotation.x=1.5*a; U.AL.rotation.z=.5*a; U.AR.rotation.z=-.5*a; }
  else if(id===3){ U.R.rotation.x=-1.3*a; U.AL.rotation.z=-1*a; U.AR.rotation.z=1*a; }
  else if(id===4){ U.AL.rotation.x=1.15*a; U.AL.rotation.z=-.7*a; U.AR.rotation.x=(.75+w*.3)*a; U.AR.rotation.z=-.45*a; U.L.rotation.x=.25*a; U.R.rotation.x=-.25*a; j=.04; }
  else if(id===5){ U.AL.rotation.x=(1.5+w*.6)*a; U.AR.rotation.x=(1.5-w*.6)*a; j=.03; }
  else if(id===6){ U.L.rotation.x=-1.05*a; U.AL.rotation.x=.6*a; U.AR.rotation.x=-.5*a; j=0; }
  else if(id===7){ U.AL.rotation.x=U.AR.rotation.x=2.1*a; U.AL.rotation.z=-.7*a; U.AR.rotation.z=.7*a; U.L.rotation.x=.45*a; U.R.rotation.x=-.45*a; j=.34; }
  else if(id===8){ U.AR.rotation.x=2.7*a; U.AR.rotation.z=.25*a; U.AL.rotation.z=-.45*a; U.AL.rotation.x=.3*a; j=.05; }
  else if(id===9){ U.AR.rotation.x=2.6*a; U.AR.rotation.z=.95*a; U.AL.rotation.x=-.35*a; U.AL.rotation.z=-.35*a; U.L.rotation.x=.2*a; j=.06; }
  else if(id===10){ U.AL.rotation.x=U.AR.rotation.x=(1.1+w*.5)*a; U.AL.rotation.z=.3*a; U.AR.rotation.z=-.3*a; U.hips.rotation.x=.25*a; j=.2+Math.abs(w)*.1; }
  else if(id===11){ U.AR.rotation.x=2.5*a; U.AL.rotation.z=-1.45*a; U.L.rotation.x=.55*a; U.hips.rotation.x=-.22*a; j=.02; }
  else if(id===12){ U.hips.rotation.x=.7*a; U.AL.rotation.z=-.9*a; U.AR.rotation.x=.9*a; j=0; }
  else { const q=Math.sin(t*13); U.AL.rotation.z=-1.25*a; U.AR.rotation.z=1.25*a; U.AL.rotation.x=q*.7*a; U.AR.rotation.x=-q*.7*a; j=.05; }
  return a*j; }
function tutTxt(){ const T=cs.party.tut, H=$('#ptHelp'); H.classList.add('big'); H.style.opacity=1; const k=T.seq[T.i]; H.innerHTML=k===4?(T.y<1?`PROVA 5/5 · la <b>BIRRA</b> 🍺 scende larga su tutte le corsie: si beve così, niente tasto`:`ADESSO! Tocca <b>dove vuoi</b> per bere 🍺`):T.y<1?`PROVA ${T.i+1}/5 · guarda la mossa che scende nella corsia <b>${LNAM(k)}</b>…`:`ADESSO! È nel cerchio: <b>tocca la corsia ${LNAM(k)}</b>`; }
function chartGo(){ const P=cs.party; if(MUS&&MUS.bt&&MUS.dur-(clk()-MUS.st)%MUS.dur<P.dur+6){ partyPlay(MUS,1); } const beat=MUS.beat; const skipped=P.tut&&P.tut.skip; if(P.tut){ if(P.tut.h) P.tut.h.remove(); if(P.tut.e) P.tut.e.remove(); } P.tut=null; if(!skipped){ save.jdTut=(save.jdTut||0)+1; persist(); } const H=$('#ptHelp'); H.innerHTML=skipped?'Pronti? Le mosse arrivano a tempo: tocca la corsia quando sono nel cerchio':'Perfetto, hai capito! Ora le mosse arrivano <b>a tempo di musica</b>: fai uguale'; setTimeout(()=>{ H.style.opacity=0; H.classList.remove('big'); },3200);
  const n0=Math.ceil(bN(clk()))+6, ch=[]; let c=0; const ev=b=>Math.max(1,Math.round(b/beat));
  // la serata è fatta di frasi da 6-10 mosse: ogni frase ha un disegno e un ritmo suoi, mai due uguali di fila, e nessuna serata parte come la precedente
  const ri=m=>Math.random()*m|0, PAT=['scala','zig','eco','trillo','coppie','specchio','caso','martello'], MIR=[[0,3,1,2],[3,0,2,1],[1,2,0,3],[2,1,3,0]];
  const soloA=P.dur*(.45+Math.random()*.15), soloB=soloA+6; P.solo=[soloA,soloB]; let last=-1, dir=1, ph=[], pat=save.jdPat||'', left=0, pi=0, a0=0, b0=1, rit=-1, dbl=false, mir=MIR[0], first=true;
  const diff=()=>{ let k; do k=ri(4); while(k===last); return k; };
  const newPhrase=tt=>{ let q; do q=PAT[ri(PAT.length)]; while(q===pat); pat=q; if(first){ first=false; save.jdPat=q; persist(); } left=6+ri(5); pi=0; dir=Math.random()<.5?1:-1; ph=[]; for(let j=0;j<4;j++){ let k; do k=ri(4); while(j&&k===ph[j-1]); ph.push(k); } a0=diff(); do b0=ri(4); while(b0===a0); mir=MIR[ri(4)]; let r; do r=ri(4); while(r===rit); rit=tt<.22?0:r; dbl=tt>.25&&Math.random()<.3; };
  const nextK=tt=>{ if(left<=0) newPhrase(tt); left--; let k;
    if(pat==='scala'){ k=last+dir; if(last<0) k=dir>0?0:3; if(k>3||k<0){ dir=-dir; k=last+dir; } }
    else if(pat==='zig'){ k=last<0?ri(4):last<2?2+ri(2):ri(2); }
    else if(pat==='eco'){ k=ph[pi%4]; }
    else if(pat==='trillo'){ k=pi%2?b0:a0; }
    else if(pat==='coppie'){ k=pi%2&&last>=0?last:diff(); }
    else if(pat==='specchio'){ k=mir[pi%4]; }
    else if(pat==='martello'){ k=pi%3||last<0?(last<0?ri(4):last):diff(); }
    else k=diff();
    pi++; last=k; return k; };
  let beerIn=3, goldIn=9+ri(8);
  for(let n=n0;bT(n)-bT(n0)<P.dur-1.2;c++){ const tsec=bT(n)-bT(n0), tt=tsec/P.dur, solo=tsec>soloA&&tsec<soloB; let step=ev(solo?.55:tt<.3?1.4:tt<.7?1.1:.85);
    const beer=!solo&&beerIn--<=0; if(beer) beerIn=5+ri(4); const k=beer?4:nextK(tt); const gold=!beer&&(solo||goldIn--<=0); if(gold&&!solo) goldIn=9+ri(8);
    ch.push({n,t:bT(n),k,beer,gold,hit:false,miss:false});
    if(!beer&&!solo&&(dbl?pi%3===0:Math.random()<.07)){ let k2=(k+1+ri(3))%4; ch.push({n,t:bT(n),k:k2,beer:false,gold:false,hit:false,miss:false}); }
    if(!solo&&!beer){ const sh=(step-1)*beat>=.6?step-1:step; if(rit===1) step=pi%2?sh:step+1; else if(rit===2) step=pi%4===0?step+2:sh; else if(rit===3&&left===0) step+=2; }
    n+=step+(beer?ev(.8):0); }
  { const H2=$('#ptHelp'); setTimeout(()=>{ H2.innerHTML='Si balla: '+MV.map(m=>m[0]+' <b>'+m[1]+'</b>').join(' · '); H2.style.opacity=1; setTimeout(()=>H2.style.opacity=0,2600); },3300);
    P.ev=[]; /* v197: assolo e conto alla rovescia seguono la musica, così la pausa li ferma */ P.ev.push([bT(n0)+soloA-1.5,()=>{ if(!P.over){ H2.innerHTML='🎸 <b>ASSOLO!</b> mosse veloci, tutte ORO: punti doppi'; H2.style.opacity=1; setTimeout(()=>H2.style.opacity=0,3000); } }]); }
  P.ch=ch; if(ch.length) P.dur=Math.min(P.dur,ch.reduce((m,N)=>Math.max(m,N.t),0)-bT(n0)+.9); $('#ptBevi').hidden=true; P.t0=bT(n0); P.t=-(bT(n0)-clk()); const cnt=$('#ptCount'); [3,2,1,'VIA!'].forEach((t,i)=>P.ev.push([bT(n0-4+i),()=>{ cnt.textContent=t; cnt.classList.remove('go'); void cnt.offsetWidth; cnt.classList.add('go'); }]));
  const L=$('#ptNotes'); for(const N of ch){ const e=el('i','',MI(N.k)); e.dataset.k=N.k; if(N.gold) e.classList.add('gold'); if(N.beer) e.classList.add('beer'); N.e=e; L.append(e); } }
function tutHit(k){ const T=cs.party.tut; if(T.y<.97){ ptFb('Aspetta: non è ancora nel cerchio','#f2d24b'); return; } if(T.seq[T.i]!==4&&k!==T.seq[T.i]){ ptFb('No! Tocca la corsia '+LNAM(T.seq[T.i]),'#f08a7c'); return; }
  const u=document.querySelector(`#jdTrack .rcp u[data-k="${k}"]`); u.classList.add('hit'); setTimeout(()=>u.classList.remove('hit'),160); auBurst(2600,.15,.12,'bandpass',3); ptFb('PERFETTO! ✔','#c9f0a8'); T.i++; T.y=0;
  if(T.i>=T.seq.length){ chartGo(); return; } const kk=T.seq[T.i]; T.e.textContent=MI(kk); T.e.dataset.k=kk; T.e.classList.toggle('beer',kk===4); tutTxt(); }
function updTut(dt){ const P=cs.party, T=P.tut, HH=$('#jdTrack').clientHeight||200; const was=T.y; T.y=Math.min(1,T.y+dt/1.3); const k=T.seq[T.i]; T.e.style.display=''; T.e.style.left=(k===4?50:12.5+k*25)+'%'; T.e.style.setProperty('top',(28+T.y*(HH-66))+'px','important'); T.h.style.left=(k===4?50:12.5+k*25)+'%'; T.h.style.display=T.y>=1?'':'none';
  document.querySelectorAll('#jdTrack .rcp u').forEach(u=>u.classList.toggle('now',T.y>=1&&(k===4||+u.dataset.k===k))); document.querySelectorAll('#jdTrack .ln').forEach(l=>l.classList.toggle('nx',k===4||+l.dataset.k===k)); if(was<1&&T.y>=1) tutTxt(); }
const PACE=o=>{ const T={log:['🪵','Tronco di traverso','piano e dritto: prima le ruote davanti, poi dietro'],ditch:['〰️','Canale di scolo','prendilo in diagonale, una ruota alla volta'],step:o.big?['🪨','Scalino alto','ridotte, gas dolce, una ruota alla volta']:['🪨','Gradino di roccia','ridotte e gas dolce'],twist:['↯','Twist: buche alternate','piano: il mezzo si incrocia, una ruota va in aria'],camber:['⚠️','Contropendenza','piano! guarda l\'inclinometro: oltre 35° ti ribalti'],vg:['🕳️','Canale a V','a cavallo, ruote sui bordi: se ci cadi tocchi sotto'],pud:['🟤','Pozza profonda','ridotte, piano e costante: niente onda']}; const r=T[o.t]||['⚠️','Ostacolo','piano']; if(o.nm) return [r[0],o.nm,r[2]]; if(o.t==='pud'&&o.s!=null&&zoneAt(o.s+3).ippo) return ['🦛','Pozza dell\'Ippopotamo · HARD',own('winch')?'ci si pianta tutti: verricello sulla quercia dopo la pozza':'ci si pianta tutti: senza verricello chiami gli amici']; return r; }; /* al campo trial: numero e nome come sulla mappa del Trial Team */
const lat=()=>AC?Math.min(.25,(AC.outputLatency||0)+(AC.baseLatency||0)):0;
const heard=()=>clk()-lat();
function ptBurst(k,gold){ const u=document.querySelector(`#jdTrack .rcp u[data-k="${k}"]`); if(!u) return; const c=gold?'#ffd84a':getComputedStyle(u).getPropertyValue('--jc')||'#fff'; const r=el('i','ring'); u.append(r); setTimeout(()=>r.remove(),400);
  for(let i=0;i<(gold?12:8);i++){ const b=el('i','burst'), a=i/(gold?12:8)*Math.PI*2+Math.random()*.4, d=34+Math.random()*30; b.style.setProperty('--dx',Math.cos(a)*d+'px'); b.style.setProperty('--dy',Math.sin(a)*d-18+'px'); b.style.setProperty('--bc',c); u.append(b); setTimeout(()=>b.remove(),500); } }
function laneMs(k){ const l=document.querySelector(`#jdTrack .ln[data-k="${k}"]`); if(!l) return; l.classList.add('ms'); setTimeout(()=>l.classList.remove('ms'),180); }
function feverOff(P){ if(P.fever){ P.fever=false; $('#party').classList.remove('fever'); } }
function padHit(k){ const P=cs.party; if(!P||st.paused||P.over||!P.ch) return; if(P.tut){ tutHit(k); return; } const now=heard(); P.dance=1; P.pose={k,t:0,id:MV[k][2]};
  let best=null, bd=1e9; for(const N of P.ch){ if(N.hit||N.miss) continue; if(N.t-now>.5) break; if(N.k!==k&&!N.beer) continue; const d=Math.abs(now-N.t); if(d<bd){ bd=d; best=N; } }
  if(!best||bd>.34){ let any=null; for(const N of P.ch){ if(!N.hit&&!N.miss&&Math.abs(now-N.t)<.34){ any=N; break; } } if(any){ laneMs(k); } if(any) ptFb('Corsia sbagliata: '+COLF[any.k].toLowerCase()+' '+MV[any.k][0],'#f08a7c'); else ptFb('Aspetta che arrivi al cerchio','#f2d24b'); return; }
  if(best.beer){ best.hit=true; best.e.classList.add('ok'); P.cd=0; partyDrink(); P.combo=(P.combo||0)+1; P.nok++; ptBurst(0,true); ptBurst(3,true); return; }
  if(best.k!==k){ P.combo=0; feverOff(P); laneMs(k); $('#ptCombo').classList.remove('on'); ptFb('Colore sbagliato: '+COLM[best.k]+' '+MV[best.k][0],'#f08a7c'); return; }
  best.hit=true; best.e.classList.add('ok'); { const u=document.querySelector(`#jdTrack .rcp u[data-k="${k}"]`), l=document.querySelector(`#jdTrack .ln[data-k="${k}"]`); u.classList.add('hit'); l.classList.add('fl'); setTimeout(()=>{ u.classList.remove('hit'); l.classList.remove('fl'); },140); } const g=bd<.1?['PERFETTO!',4,'#c9f0a8']:bd<.2?['SUPER!',3,'#a8e07c']:['OK',2,'#93c46d']; P.combo=(P.combo||0)+1; P.maxc=Math.max(P.maxc,P.combo); if(bd<.1) P.np++; else P.nok++; ptBurst(k,best.gold||bd<.1); vib(bd<.1?18:10); if(P.combo===12&&!P.fever){ P.fever=true; $('#party').classList.add('fever'); const f=$('#ptFev'); f.classList.remove('go'); void f.offsetWidth; f.classList.add('go'); auBurst(3200,.3,.2,'bandpass',2); } { const c=$('#ptCombo'); c.textContent=P.combo>=3?'×'+P.combo:''; c.classList.remove('on'); void c.offsetWidth; c.classList.toggle('on',P.combo>=3); }
  const sb=1+Math.min(.75,(cs.drunk||0)*.6), pts=(g[1]+Math.min(3,Math.floor(P.combo/5)))*(best.gold?2:1)*sb*(own('cassa')?1.15:1)*(own('tendalino')?1.1:1)*(P.fever?1.5:1); P.score[0]+=pts; P.flash=1;
  ptFb((best.gold?'⭐ ORO! ':'')+g[0]+(P.combo>=5?` combo ${P.combo}`:'')+(sb>1.05?` · sbronza ×${sb.toFixed(1)}`:''),best.gold?'#ffd84a':g[2]); if(best.gold) auBurst(2600,.2,.12,'bandpass',3); if(P.combo===10||P.combo===20) gabbah('g_si',8); }
function partyHit(){ const P=cs.party; if(!P||P.over) return; if(P.ch) return; const now=heard(); const n=Math.round((now-MUS.t0)/MUS.beat); const tn=MUS.t0+n*MUS.beat, d=Math.abs(now-tn);
  P.dance=1; if(n>=0&&!P.hit.has(n)&&d<.19){ P.hit.add(n); const pf=d<.08; P.combo=(P.combo||0)+1; const bonus=Math.min(3,Math.floor(P.combo/4)); P.score[0]+=(pf?3:2)+bonus;
    ptFb((pf?'Perfetto!':'A tempo!')+(P.combo>=4?` combo ×${P.combo}`:''),pf?'#c9f0a8':'#93c46d'); P.flash=1; if(P.combo===8||P.combo===16) gabbah('g_si',8); }
  else if(!P.hit.has(n)){ if((P.combo||0)>=6) gabbah('g_dopo',15); P.combo=0; P.score[0]=Math.max(0,P.score[0]-.5); ptFb('Fuori tempo','#f08a7c'); } }
function partyDrink(){ const P=cs.party; if(!P||st.paused||P.over||P.cd>0) return; P.cd=2; P.drinks++; const D=cs.drink; P.score[0]+=(D.alc?Math.round(4+D.alc*22):2)+(own('frigo')?3:0); cs.drunk=Math.min(1.5,(cs.drunk||0)+D.alc*1.1);
  ptFb(D.alc?`${D.ic} Giù! +${Math.round(4+D.alc*22)} · balli e prendi di più`:'💧 Acqua… +2',D.alc?'#f2d24b':'#9ac8e0'); auBurst(600,.25,.2,'lowpass'); auBurst(2200,.15,.08,'bandpass',2); }
{ /* pad separati tolti: si tocca la corsia */ }
for(const l of document.querySelectorAll('#jdTrack .ln')) l.addEventListener('pointerdown',e=>{ e.preventDefault(); padHit(+l.dataset.k); });
for(const b of document.querySelectorAll('.jp')){ b.addEventListener('pointerdown',e=>{ e.preventDefault(); b.classList.add('dn'); padHit(+b.dataset.k); }); for(const t of ['pointerup','pointercancel','pointerleave']) b.addEventListener(t,()=>b.classList.remove('dn')); } $('#ptBevi').addEventListener('pointerdown',e=>{ e.preventDefault(); partyDrink(); });
addEventListener('keydown',e=>{ if(cs&&cs.mini&&(e.key===' '||e.key==='Enter')){ miniTap(); e.preventDefault(); return; } if(!cs||!cs.party) return; const kk={arrowup:0,'1':0,arrowleft:1,'2':1,arrowdown:2,'3':2,arrowright:3,'4':3}[e.key.toLowerCase()]; if(kk!=null){ padHit(kk); e.preventDefault(); } if(e.key.toLowerCase()==='b') partyDrink(); });
function ptFb(t,c){ const f=$('#ptF'); f.textContent=t; f.style.color=c; f.classList.remove('go'); void f.offsetWidth; f.classList.add('go'); }
function updParty(dt){ const P=cs.party; if(!P) return;
  if(P.over){ P.ft=(P.ft||0)+dt; if(P.ft>=.9&&!P.tap){ P.tap=1; const R=$('#ptRes'); R.onclick=P.fin; R.insertAdjacentHTML('beforeend','<div class="tap">tocca per continuare</div>'); } if(P.ft>=4.2){ P.fin(); return; } }
  if(!MUS||MUS.loading){ $('#ptT').textContent='musica…'; return; } if(P.tut&&P.tut.skip){ chartGo(); return; } if(P.tut){ updTut(dt); return; } P.t=P.t0!=null?clk()-P.t0:P.t+dt; /* tempo vero della musica: se il telefono rallenta, la fine non arriva in ritardo */ P.cd=Math.max(0,P.cd-dt); P.dance=Math.max(0,P.dance-dt*3);
  if(P.ev) P.ev=P.ev.filter(([t,f])=>{ if(clk()<t) return true; f(); return false; });
  const now=heard(); P.flash=Math.max(0,(P.flash||0)-dt*5);
  { const ph=((bN(now)%1)+1)%1, pu=Math.max(0,1-ph*4); $('#jdTrack').style.setProperty('--pu',pu.toFixed(2)); $('#ptSc').textContent=Math.round(P.score[0]); { const BR=$('#ptBars'); if(!BR.children.length) for(let j=0;j<10;j++) BR.append(el('s')); const HH2=$('#jdTrack').clientHeight||200, nb=Math.floor(bN(now)); [...BR.children].forEach((sx,j)=>{ const n=nb+j, x=(bT(n)-now)/2.6; if(x<-.05||x>1){ sx.style.display='none'; return; } sx.style.display=''; sx.style.top=(28+(1-x)*(HH2-66))+'px'; sx.classList.toggle('db',((n%4)+4)%4===0); }); } const h=$('.hitl'); h.style.transform=`scale(${1+pu*.25+P.flash*.3})`; h.style.background=P.flash>0?'rgba(147,196,109,.6)':`rgba(242,210,75,${pu*.35})`; $('#ptSbI').style.setProperty('--v',Math.min(100,(cs.drunk||0)/1.2*100)+'%'); }
  FRIENDS.forEach((f,i)=>{ P.score[i+1]+=dt*f.rate*(.8+Math.random()*.4)*(P.t>0&&P.t<P.dur?1:0); });
  // note che arrivano verso la linea
  if(P.pose) P.pose.t+=dt;
  { let nx=null; for(const N of P.ch){ if(!N.hit&&!N.miss){ nx=N; break; } } const d=nx?nx.t-now:9; document.querySelectorAll('#jdTrack .rcp u').forEach(u=>u.classList.toggle('now',!!nx&&(nx.beer||+u.dataset.k===nx.k)&&Math.abs(d)<.2)); document.querySelectorAll('#jdTrack .ln').forEach(l=>l.classList.toggle('nx',!!nx&&(nx.beer||+l.dataset.k===nx.k)&&d<1.4)); }
  const HH=$('#jdTrack').clientHeight||200; for(const N of P.ch||[]){ const x=(N.t-now)/2.6, e=N.e; if(x>1||x<-.15||(N.hit&&now-N.t>.15)){ e.style.display='none'; } else { e.style.display=''; e.style.left=(N.beer?50:12.5+N.k*25)+'%'; e.style.setProperty('top',(28+(1-x)*(HH-66))+'px','important'); }
    if(!N.hit&&!N.miss&&now-N.t>.38){ N.miss=true; e.classList.add('gone'); if(N.beer){ ptFb('Birra persa!','#f2d24b'); continue; } P.nm++; laneMs(N.k); feverOff(P); $('#ptCombo').classList.remove('on'); if((P.combo||0)>=8) gabbah('g_dopo',15); P.combo=0; ptFb('Mancato','#f08a7c'); } }
  const mx=Math.max(30,...P.score); [...$('#ptBoard').children].forEach((r,i)=>{ r.querySelector('u').style.width=(P.score[i]/mx*100)+'%'; });
  $('#ptT').textContent=P.t<0?'pronti…':P.t<P.dur?`${Math.ceil(P.dur-P.t)} s`:'fine!'; $('#ptDr').textContent=P.cd>0?'…':`${cs.drink.ic} ${P.drinks}`;
  $('#ptBevi').classList.toggle('cd',P.cd>0);
  if(P.t>=P.dur&&!P.over){ P.over=true; const order=P.score.map((s,i)=>[s,i]).sort((a,b)=>b[0]-a[0]); cs.rank=order.findIndex(o=>o[1]===0)+1; const win=order[0][1];
    const names=['Tu',...FRIENDS.map(f=>f.n)];
    { const tot=P.np+P.nok+P.nm, acc=tot?Math.round((P.np+P.nok*.7)/tot*100):0, gr=acc>=95?'S':acc>=85?'A':acc>=70?'B':acc>=50?'C':'D'; const R=$('#ptRes'); R.innerHTML=`<div class="gr">${gr}</div><div class="rt">${cs.rank===1?'🏆 Hai vinto tu! Re della festa':`Vince ${names[win]} · sei ${cs.rank}°`}</div><div class="st"><span><b>${Math.round(P.score[0])}</b>punti</span><span><b>${acc}%</b>precisione</span><span><b>${P.np}</b>perfetti</span><span><b>×${P.maxc}</b>combo max</span></div>`; R.hidden=false; P.grade=gr; if(gr==='S'||gr==='A') auBurst(2600,.35,.25,'bandpass',2); } if(!win){ gabbah('g_si',0); setTimeout(()=>say('Gusta','','gu_win'),1900); } else { gabbah('g_dopo',0); setTimeout(()=>say('Daniel','','d_win'),2000); }
    P.fin=()=>{ if(!cs||cs.party!==P) return; $('#party').hidden=true; $('#ptRes').hidden=true; $('#ptRes').onclick=null; document.body.classList.remove('partyOn'); $('#party').classList.remove('fever'); $('#obj').hidden=false; $('#ctl').hidden=false; musicVol(.18); cs.party=null; if(cs.partyOnly){ endCamp(); return; } setStep(cs.step+1); }; } }

// rientro: barra del barcollamento, si raddrizza inclinando o con le frecce
function startWalk(){ setTimeout(()=>{ if(cs&&cs.walk) say('','',Math.random()<.5?'r_n':'l_n'); },1800); const S=STEPS.find(x=>x.id==='dormi'); const tgt=KIT.riparo==='maggiolina'?cs.pos.car:cs.pos.ham;
  cs.walk={b:0,v:0,falls:0,fallT:0,tgt,t:0}; cs.obj.mk.position.copy(tgt); cs.obj.mk.visible=true; cs.dest=null;
  $('#bal').hidden=false; $('#ctl').hidden=true; $('#actB').hidden=true; $('#goB').hidden=true; if(matchMedia('(pointer:coarse)').matches||true) $('#stB').hidden=false; calibrate();
  const d=cs.drunk||0; $('#balS').textContent=(d<.15?'sei lucido: passeggiata tranquilla':d<.5?'un po\' allegro: occhio a non sbandare':d<.9?'bello carico: il mondo gira':'distrutto: auguri…')+' · ogni caduta −15 €';
  toast('A nanna',d>.15?'tieni la lancetta nel verde inclinando il telefono':'vai dritto fino al letto'); }
function updWalk(dt){ const W=cs.walk, U=man.userData; W.t+=dt; const d=cs.drunk||0, inp=readInput();
  if(W.fallT>0){ W.fallT-=dt; const k=W.fallT>1?1:Math.max(0,W.fallT); man.rotation.x=lerp(0,-1.35,sstep(0,1,k*1.6)); man.rotation.z=0; if(W.fallT<=0){ man.rotation.x=0; W.b=0; W.v=0; } return; }
  if(!(W.nt>W.t)){ W.nt=W.t+.8+Math.random()*1.2; W.tg=(Math.random()<.5?-1:1)*(.35+Math.random()*.65)*Math.min(1.3,d*1.4); }
  W.v=lerp(W.v,W.tg||0,1-Math.pow(.25,dt));
  W.b+=(W.v+inp.steer*2.4)*dt; W.b*=1-dt*.4;
  if(Math.abs(W.b)>1){ W.falls++; W.fallT=1.6; auThud(.7); if(W.falls>=3){ toast('Ci pensa Purcello · −15 €','ti porta a letto di peso, ridendo'); say('Purcello','','p_letto'); W.carry=true; } else toast(['Patapum!','Giù per terra','Ops…'][W.falls%3]+' −15 €','ogni caduta toglie 15 € dal premio del campo · inclina dalla parte opposta'); gabbah('g_gamba',6); return; }
  if(W.carry){ W.b=0; W.v=0; W.tg=0; }
  const dx=W.tgt.x-man.position.x, dz=W.tgt.z-man.position.z, dd=Math.hypot(dx,dz); const fwd=new V(dx/dd,0,dz/dd), side=new V(-fwd.z,0,fwd.x);
  man.position.addScaledVector(fwd,(W.carry?1.6:1.1-d*.15)*dt).addScaledVector(side,W.b*1.1*dt); wallOut(man.position,.35); man.position.y=height(man.position.x,man.position.z);
  man.rotation.y=Math.atan2(-fwd.x,-fwd.z)+W.b*.35; man.rotation.z=-W.b*.5; cs.walkPh+=dt*6;
  const sw=Math.sin(cs.walkPh); U.L.rotation.x=sw*.6; U.R.rotation.x=-sw*.6; U.AL.rotation.x=-sw*.5; U.AR.rotation.x=sw*.5; U.AL.rotation.z=.4+W.b*.4; U.AR.rotation.z=-.4+W.b*.4;
  $('#balN').style.left=(50+W.b*50)+'%'; $('#bal').classList.toggle('warn',Math.abs(W.b)>.65);
  if(dd<1.4){ $('#bal').hidden=true; $('#stB').hidden=true; man.rotation.set(0,man.rotation.y,0); cs.walk.done=true; cs.falls=W.falls; cs.walk=null; goSleep(); } }

// amici: fuoristrada parcheggiati e omini sulle sedie attorno al fuoco
// i fuoristrada degli amici aspettano in vetta già dall'inizio del giro (e non ci si passa attraverso)
const fcars=new THREE.Group(); scene.add(fcars);
function placeFriendCars(){ while(fcars.children.length) fcars.remove(fcars.children[0]); WALLS=WALLS.filter(w=>!w.amico);
  for(const [k,L] of TREEB) TREEB.set(k,L.filter(t=>!t.car));
  const src=pur.children[0]; if(!src) return; setTimeout(()=>{ for(const n of ['pajero_sport','terrano_grigio']) if(!VMOD[n].root) loadVModel(n); },10000); /* i mezzi degli amici stanno in vetta: si scaricano dopo la partenza */
  const s0=LEN+16, O=new V(CX(s0),0,-s0), fh=new V((CX(s0+1)-CX(s0-1))/2,0,-1).normalize(), rtv=new V(-fh.z,0,fh.x);
  const at=(d,ds)=>{ const p=O.clone().addScaledVector(rtv,d).addScaledVector(fh,ds); p.y=height(p.x,p.z); return p; };
  [[FRIENDS[0].car,at(-6.5,-4),.35,'pajero_sport'],[FRIENDS[1].car,at(12.8,-9.5),-.5,'terrano_grigio']].forEach(([col,p,rot,mn])=>{ const mc=modelCarClone(mn); if(!mc&&curRoot) return; /* modello dell'amico non ancora arrivato: meglio nessun mezzo che quattro ruote senza scocca (compare appena il modello è caricato) */ const c=mc||src.clone(true); c.traverse(o=>{ if(o.isMesh&&o.material&&o.material.name==='MAT_body'){ o.material=o.material.clone(); o.material.color.set(col); } });
    const g=new THREE.Group(); g.add(c); const bb=new THREE.Box3().setFromObject(c); g.position.copy(p); const ry=Math.atan2(-fh.x,-fh.z)+rot, ff=new V(-Math.sin(ry),0,-Math.cos(ry)), rr=new V(-ff.z,0,ff.x);
    const hw=(a,b)=>{ const q=p.clone().addScaledVector(ff,a).addScaledVector(rr,b); return baseH(q.x,q.z); }, hFL=hw(1.3,-.8), hFR=hw(1.3,.8), hRL=hw(-1.2,-.8), hRR=hw(-1.2,.8);
    g.position.y=(hFL+hFR+hRL+hRR)/4+RW+LN-.198-MOUNTY; g.rotation.order='YXZ'; g.rotation.y=ry; g.rotation.x=Math.atan2((hFL+hFR)-(hRL+hRR),2*2.5); g.rotation.z=Math.atan2((hFR+hRR)-(hFL+hRL),2*1.6); fcars.add(g);
    /* v196: ingombro vero del modello, per l'omino a piedi (il fuoristrada in marcia usa i cerchi in TREEB qui sotto) */ { const q=(bb.min.z+bb.max.z)/2; addWall(p.x-ff.x*q,p.z-ff.z*q,Math.min(.95,(bb.max.x-bb.min.x)/2),(bb.max.z-bb.min.z)/2,ry); WALLS[WALLS.length-1].amico=true; }
    const f=new V(0,0,-1).applyAxisAngle(new V(0,1,0),g.rotation.y);
    for(const o of [-1.5,0,1.5]){ const t={x:p.x+f.x*o,z:p.z+f.z*o,r:.75,car:true}; const k=Math.floor(-t.z/4); if(!TREEB.has(k)) TREEB.set(k,[]); TREEB.get(k).push(t); } }); }
function addFriends(at,C,chairs){ cs.fr=[];
  const src=pur.children[0];

  FRIENDS.forEach((f,i)=>{ const m=makeMan({who:f.n,jacket:f.jacket,hat:f.hat,noScene:true}); const p=chairs[i]; m.position.copy(p); m.rotation.y=Math.atan2(-(C.x-p.x),-(C.z-p.z)); m.visible=true; campGroup.add(m);
    const bot=new THREE.Mesh(new THREE.CylinderGeometry(.035,.04,.22,8),new THREE.MeshStandardMaterial({color:i===1?0x5a1a2a:0x2f6a2a,roughness:.3,transparent:true,opacity:.9})); bot.position.set(0,-.68,-.03); m.userData.AR.add(bot);
    const F={m,ph:Math.random()*6,p:p.clone(),bot}; cs.fr.push(F);
    loadAmico(f.n.toLowerCase()).then(a=>{ if(!a||!F.m.parent) return; a.position.copy(F.m.position); a.rotation.copy(F.m.rotation); campGroup.add(a); campGroup.remove(F.m); F.m=a; const h=a.userData.hand; if(h){ bot.position.set(0,.09,.02); bot.rotation.set(0,0,0); h.add(bot); } }); }); }
// amici 3D veri (dalle foto: Higgsfield -> Tripo 3D -> scheletro in Blender), stessa interfaccia degli omini
const AMICI={}; function loadAmico(n){ if(!AMICI[n]) AMICI[n]=new GLTFLoader().loadAsync(ASSETB+'amico_'+n+'.glb').catch(()=>null); return AMICI[n].then(g=>{ if(!g) return null; const sc=SkeletonUtils.clone(g.scene); return makeAmico3D({scene:sc}); }); }
function makeAmico3D(gltf){
  const root=new THREE.Group(); const sc=gltf.scene; root.add(sc);
  let sk=null; sc.traverse(o=>{ if(o.isSkinnedMesh){ sk=o; o.castShadow=true; o.receiveShadow=true; o.frustumCulled=false; o.material=o.material.clone(); if(o.material.map) o.material.map.colorSpace=THREE.SRGBColorSpace; o.material.roughness=.85; o.material.metalness=0; o.material.envMapIntensity=.6; } });
  if(!sk) return null; const B={}; sk.skeleton.bones.forEach(b=>B[b.name.replace(/[^a-zA-Z]/g,'')]=b);
  root.updateMatrixWorld(true); const inv=new THREE.Matrix4().copy(root.matrixWorld).invert();
  const rw=b=>{ const m=new THREE.Matrix4().multiplyMatrices(inv,b.matrixWorld); const q=new THREE.Quaternion(); m.decompose(new V(),q,new V()); return q; };
  const R={}; for(const k in B){ const b=B[k]; R[k]={w:rw(b),pw:rw(b.parent),p:b.position.clone()}; }
  const D=new THREE.Quaternion(), E=new THREE.Euler();
  const setRot=(k,x,y,z)=>{ const b=B[k]; if(!b) return; const r=R[k]; E.set(x,y,z); D.setFromEuler(E); b.quaternion.copy(r.pw).invert().multiply(D).multiply(r.w); };
  const P=()=>{ const o=new THREE.Object3D(); root.add(o); return o; };
  const hips=P(), L=P(), Rr=P(), AL=P(), AR=P(), head=P(); hips.position.y=.95;
  const sync=()=>{ const dy=hips.position.y-.95; if(B.hips) B.hips.position.copy(R.hips.p).add(new V(0,dy,0).applyQuaternion(R.hips.pw.clone().invert()));
    setRot('thighL',L.rotation.x,0,L.rotation.z); setRot('thighR',Rr.rotation.x,0,Rr.rotation.z);
    setRot('shinL',-Math.min(Math.max(L.rotation.x,0),1.6),0,0); setRot('shinR',-Math.min(Math.max(Rr.rotation.x,0),1.6),0,0);
    const arm=(a,k)=>{ const x=Math.max(0,a.rotation.x), t=THREE.MathUtils.smoothstep(x,1,2.4); setRot('upperarm'+k,x*(.42+.58*t),0,a.rotation.z); setRot('forearm'+k,-(1-t)*Math.min(1.5,x*1.1)-.15,0,0); };
    arm(AL,'L'); arm(AR,'R');
    setRot('head',head.rotation.x,head.rotation.y,0); };
  root.userData={hips,L,R:Rr,AL,AR,head,sync,hand:B.handR,amico3d:true};
  return root; }
function updFriends(dt){ if(!cs.fr) return; const P=cs.party, now=clk(); updFriends0(dt,P,now); for(const f of cs.fr) if(f.m.userData.sync) f.m.userData.sync(); }
function updFriends0(dt,P,now){
  for(const [i,f] of cs.fr.entries()){ const U=f.m.userData; f.ph+=dt;
    if(cs.sleeping){ f.m.visible=false; continue; }
    if(P||(MUS&&cs.step>=STEPS.findIndex(x=>x.id==='festa'))){ const bp=MUS?bN(now)%1:0, b=Math.sin(bp*Math.PI*2+i);
      f.m.position.copy(f.p).addScaledVector(cs.rt,.6*Math.sin(f.ph*.7+i)).add(new V(0,Math.abs(b)*.08,0)); f.m.position.y=height(f.m.position.x,f.m.position.z)+Math.abs(b)*.08;
      U.hips.position.y=.95; U.L.rotation.x=b*.3; U.R.rotation.x=-b*.3; U.AL.rotation.x=2.6+b*.3; U.AR.rotation.x=(i%2?2.8:1.2)+b*.4; U.AL.rotation.z=-.2; U.AR.rotation.z=.2; f.m.rotation.y+=Math.sin(f.ph*2+i)*dt*.8; U.hips.rotation.x=0; if(P&&P.ch&&P.ch.length){ const hn=heard()-.06-i*.07; let N=null; for(const X of P.ch){ if(X.t>hn) break; if(!X.beer) N=X; } const pt=N?hn-N.t:9; if(pt<.5){ const a=Math.sin(pt/.5*Math.PI); f.m.position.y+=dancePose(U,f.m,MV[N.k][2],a,pt,dt); } } continue; }
    // seduti: ogni tanto un sorso
    f.m.position.copy(f.p); U.hips.position.y=.52; U.L.rotation.x=1.45; U.R.rotation.x=1.45; U.AL.rotation.x=.9; U.AL.rotation.z=0; U.AR.rotation.z=0;
    const sip=((f.ph+i*2.3)%6); U.AR.rotation.x=sip<1?lerp(1,2.6,Math.sin(sip*Math.PI)):1;
    { const tgt=(Math.floor(f.ph/4+i)%3===0)?man.position:cs.C; const want=Math.atan2(-(tgt.x-f.m.position.x),-(tgt.z-f.m.position.z)); let d=want-f.m.rotation.y; d=Math.atan2(Math.sin(d),Math.cos(d)); f.m.rotation.y+=d*Math.min(1,dt*2); }
    const lp=(f.ph*.37+i*1.9)%11; if(lp<1.2){ U.hips.position.y=.52+Math.abs(Math.sin(lp*14))*.04; U.AL.rotation.x=1.6+Math.sin(lp*10)*.3; }
    if(Math.floor(f.ph/23+i)%4===3&&((f.ph+i*5)%23)<2.4){ const k=Math.sin(((f.ph+i*5)%23)/2.4*Math.PI); U.AR.rotation.x=2.9*k+1*(1-k); U.AL.rotation.x=2.9*k+.9*(1-k); U.hips.position.y=.52+k*.38; U.L.rotation.x=U.R.rotation.x=1.45*(1-k); } }
  if(P&&P.pose&&P.pose.t<.5){ const U=man.userData, a=Math.sin(Math.min(1,P.pose.t/.5)*Math.PI); man.position.y=height(man.position.x,man.position.z)+dancePose(U,man,P.pose.id,a,P.pose.t,dt); }
  else if(P&&P.pose&&!P.pose.end){ P.pose.end=1; danceReset(man.userData); }
  else if(P&&P.dance>0){ const U=man.userData; U.AL.rotation.x=U.AR.rotation.x=2.8*P.dance+.4; man.position.y=height(man.position.x,man.position.z)+P.dance*.12; } }
