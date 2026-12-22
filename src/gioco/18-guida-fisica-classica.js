function physStep(dt,inp){
  if(rapOn()) rapPre();
  up.set(0,1,0).applyQuaternion(st.q); fw.set(0,0,-1).applyQuaternion(st.q); rt.set(1,0,0).applyQuaternion(st.q);
  const F=new V(0,-9.81*MASS,0), T=new V();
  const sp=st.vel.dot(fw);
  const low=st.gear==='ridotte';
  const Fmax=low?ENG.fl:ENG.fa, vmax=low?ENG.vl:ENG.va*(st.awd!==false?1:1.07);
  if(inp.brk&&Math.abs(sp)<.6){ brkT+=dt; if(brkT>.3) revMode=true; } else if(!inp.brk){ brkT=0; revMode=false; }
  let thr=0, brake=0;
  if(revMode) thr=-.8; else { thr=inp.gas; if(inp.brk&&!revMode) brake=1; }
  if(low&&save.crawl!==false&&thr>0&&!revMode){ const tgt=.6+inp.gas*((save.lowFast?Math.max(2.5,ENG.vl*.97):2.5)-.6); st.crawlI=clamp((st.crawlI||0)+(tgt-sp)*dt*1.4,0,1); thr=clamp((tgt-sp)*.9+.22+st.crawlI,0,1); } else st.crawlI=0;
  const q2=Math.max(0,thr>0?sp/vmax:-sp/(vmax*(low?.6:.3)));
  const lugK=low||thr<=0||!(st.el&&st.el.some(e=>e>.16))?1:lerp(.7,1,sstep(.4,2.6,Math.abs(sp))); const Fe=thr*Fmax*Math.max(0,1-q2*q2)*lugK*(1-Math.max(0,st.dmg.semiassi-45)/260)*(1-Math.max(0,st.dmg.coppa-60)/300)*((st.cut||0)>0?.12:1); st.lug=lugK<.7&&thr>.6?(st.lug||0)+dt:0;
  // sterzo: più rapido e con più angolo, si chiude meno con la velocità
  const maxSt=.7/(1+Math.abs(sp)/12)*(st.lock?(hasLockF()?.72:.86):1); if(st.lock&&Math.abs(sp)>8.3){ st.lock=false; updLockB(); toast('🔓 Bloccaggio disinserito','sopra i 30 km/h si sblocca da solo'); }
  const yawRate=st.w.dot(up); const tgt=inp.steer*maxSt+clamp(yawRate*.05*Math.sign(sp||1),-.07,.07)*(Math.abs(inp.steer)<.4?1:.2);
  const rate=Math.abs(inp.steer)<.05?5:3.8; st.steer+=clamp(tgt-st.steer,-rate*dt,rate*dt);
  let contacts=0, surf='erba'; const WD=[null,null,null,null];
  const semiK=(own('turbo')?1.15:1)*(own('v6')?1.15:1)*(VEH.tough||1), gomK=(pressure===0?1.4:1)*(own('mt')?.75:1)*(VEH.tough||1);
  const RON=rapOn(); if(RON){ contacts=rapWheels(dt,inp,thr,brake,low,Fmax,vmax,semiK,gomK); surf=st.surf; } else {
  for(let i=0;i<4;i++){
    const W=WH[i];
    const mount=new V(W.x,MOUNTY,W.z).applyQuaternion(st.q).add(st.pos);
    let t=0; const P=new V();
    const su0=surfAt(mount.x,mount.z);
    for(let it=0;it<4;it++){ P.copy(mount).addScaledVector(up,-t); const gh=wheelH(P.x,P.z,su0); t+=(P.y-gh)/Math.max(.3,up.y); }
    // gomma tonda: se davanti o dietro c'è un gradino/tronco/sasso più alto, la ruota ci appoggia sopra prima di arrivarci col centro
    const ED=(st.edge=st.edge||[0,0,0,0]); ED[i]=0; { const kk=Math.floor(-P.z/4); if(!window.__noTire&&(OBB.get(kk)||OBB.get(kk+1)||OBB.get(kk-1)||ROCKB.get(kk))){ const fh=new V(fw.x,0,fw.z).normalize(), gh0=wheelH(P.x,P.z,su0); let best=gh0, bdx=0; for(const k of [-.85,-.7,-.55,-.4,-.25,.25,.4,.55,.7,.85]){ const dx=k*RW, qx=P.x+fh.x*dx, qz=P.z+fh.z*dx; const g=wheelH(qx,qz,su0)-(RW-Math.sqrt(RW*RW-dx*dx)); if(g>best+.004){ best=g; bdx=dx; } } const EL=(st.el=st.el||[0,0,0,0]), tg=Math.max(0,best-gh0); if(tg>EL[i]){ const vfw=Math.abs(st.vel.dot(fh)), dv=(st.dv&&st.dv[i])||0, Fz=(st.fz&&st.fz[i])||5000; const ga=Math.abs(thr), gk=ga>.72?Math.max(.3,1-(ga-.72)*2.5):1; /* sullo spigolo si sale col gas dolce: a tavoletta la gomma picchia e rimbalza */ const climb=thr>0||thr<0?(.32*clamp(dv/(Fz*.5+1),0,1.4)+Math.min(ga,.72)*(low?.58:.22)*clamp(muOf(su0),.3,1.1))*gk*(tg>RW*1.6?.15:1)*(st.dspin&&st.dspin[i]?.35:1)*Math.pow(RW/.43,1.5):0; if(climb>.08&&tg-EL[i]>.04){ (st.climbW=st.climbW||[0,0,0,0])[i]=st.time; } EL[i]=Math.min(tg,EL[i]+(vfw*1.9+climb+.02)*dt); if(ga>.82&&tg-EL[i]>.05&&tg>.12&&vfw<1.2&&Math.random()<dt*(5+ga*4)){ /* wheel hop */ EL[i]=Math.max(0,EL[i]-.05-Math.random()*.06); st.vel.y+=.25+ga*.25; st.vel.addScaledVector(fh,-.25); st.w.addScaledVector(rt,(i<2?-1:1)*(.35+Math.random()*.3)); st.w.addScaledVector(fw,(WH[i].x<0?1:-1)*.25); st.thud=Math.max(st.thud||0,.35+Math.random()*.25); (st.hops=st.hops||[0,0,0,0])[i]=st.time; if(st.time-(st.hopSaid||-99)>15){ st.hopSaid=st.time; toast('Saltella!','troppo gas sullo spigolo: la gomma rimbalza e picchia · gas dolce e sale'); } } } else EL[i]+=(tg-EL[i])*Math.min(1,dt*30); /* la gomma sale sull'ostacolo solo se avanza */ if(EL[i]>.002){ t-=EL[i]/Math.max(.3,up.y); ED[i]=bdx; } (st.gap=st.gap||[0,0,0,0])[i]=bdx?Math.max(0,tg-EL[i])*(OBB.get(kk)||OBB.get(kk+1)||OBB.get(kk-1)?1:.45):0; (st.gdir=st.gdir||[0,0,0,0])[i]=Math.sign(bdx); } else if(st.el) st.el[i]=0; }
    const dist=t-RW;
    let x=LN-dist; st.contact[i]=0; st.dspin[i]=0;
    const xd=i>=2&&!VEH.indepR&&!window.__noAx?clamp(st.comp[i===2?3:2]-.24,0,.26)*.9:0; // ponte rigido dietro: se una ruota sale, l'altra scende e resta a terra
    const DRP=VEH.solidF?.2:.15, xs=x; if(x<=0&&x>-(xd+DRP)&&t>=0) x=.008+.014*(1+x/(xd+DRP));
    if(x<=0||t<0){ st.comp[i]=lerp(st.comp[i],-xd,.2); if(thr) st.spin[i]+=thr*dt*14; continue; }
    x=Math.min(x,LN+.05);
    P.copy(mount).addScaledVector(up,-t);
    let n=normalAt(P.x,P.z); if(ED[i]){ const fh=new V(fw.x,0,fw.z).normalize(), cx=P.x+fh.x*ED[i], cz=P.z+fh.z*ED[i], cy=wheelH(cx,cz,su0), ctr=P.clone().addScaledVector(up,RW); const nn=ctr.sub(new V(cx,cy,cz)).normalize(); if(nn.y>.3) n=n.clone().lerp(nn,.8).normalize(); P.x+=fh.x*ED[i]*.85; P.z+=fh.z*ED[i]*.85; }
    const su=surfAt(P.x,P.z); surf=su; st.wsurf[i]=su;
    const r=P.clone().sub(st.pos);
    const vp=new V().copy(st.w).cross(r).add(st.vel);
    const vComp=-vp.dot(up);
    let Fs=K*x+CD*clamp(vComp,-3,3)*(vComp<0?1.35+sstep(.25,.45,x)*1.4:1); if(x>LN-.08){ const bx=x-(LN-.08); Fs+=bx*bx*1.2e6+CD*1.6*clamp(vComp,0,3)*sstep(0,.04,bx); } Fs=clamp(Fs,0,24000);
    if(x>LN-.07&&vComp>1.8&&st.time-st.bumpT[i]>.4){ st.bumpT[i]=st.time; const k=vComp-1.8; st.dmg.semiassi+=k*5*semiK; st.dmg.gomme+=k*3.5*gomK; if(k>.6) hit(vComp*1.6); }
    if(vComp>1.6&&st.time-(st.thudT||0)>.25){ st.thudT=st.time; st.thud=Math.min(1,(vComp-1.6)/3); }
    st.comp[i]=xs<.02?xs:x; st.contact[i]=1; contacts++; st.cp[i].copy(P); st.cn[i].copy(n);
    const wf=new V().copy(fw); if(W.f) wf.applyAxisAngle(up,-(st.steer+(st.stOff||0)));
    wf.addScaledVector(n,-wf.dot(n)).normalize(); const ws=new V().crossVectors(wf,n).normalize();
    const mu=(1-Math.max(0,st.dmg.gomme-45)/220)*(st.inFord>.12&&!isSoft(su)?.72:1)*muOf(su)*gripMul(su)*(isSoft(su)?(1-(su==='fangoProf'?.6:.5)*st.sink)*Math.pow(2100/MASS,.25):1)*(isSoft(su)?1:1-.28*(st.tmud||0));
    const N=Fs*Math.max(.2,n.dot(up));
    WD[i]={n,su,r,Fs,N,wf,ws,vl:vp.dot(wf),vs:vp.dot(ws),lim:mu*N};
  }
  // trasmissione: 4x4 inserita con ripartitore bloccato. Differenziali aperti: la ruota con meno presa decide quanto spinge l'asse.
  // Con il bloccaggio le due ruote girano insieme e quella che tiene spinge anche per l'altra.
  const drive=[0,0,0,0], base=Fe/4, sg=Math.sign(base); let ab=Math.abs(base);
  // ripartitore bloccato: la coppia che un asse non riesce a scaricare passa all'altro (prima andava persa e con una ruota per aria ti fermavi)
  { const AX=[[0,1,st.lock&&hasLockF()],[2,3,st.lock]], awd=st.awd!==false;
    const capOf=([a,b,lk])=>{ const la=WD[a]?WD[a].lim:0, lb=WD[b]?WD[b].lim:0; return lk?la+lb:2*(Math.min(la,lb)*1.3+Math.max(la,lb)*.12); };
    let bud;
    if(awd){ const Cf=capOf(AX[0]), Cr=capOf(AX[1]), T=4*ab; const f=Math.min(Cf,Math.max(2*ab,T-Cr)); bud=[f,T-f]; }
    else bud=[0,4*ab];
    AX.forEach(([a,b,lk],k)=>{ const la=WD[a]?WD[a].lim:0, lb=WD[b]?WD[b].lim:0, B=bud[k], h=B/2;
      if(lk){ let da=Math.min(h,la), db=Math.min(h,lb), rest=B-da-db; const ea=Math.max(0,Math.min(rest,la-da)); da+=ea; rest-=ea; db+=Math.max(0,Math.min(rest,lb-db)); drive[a]=sg*da; drive[b]=sg*db; }
      else { const cap=Math.min(la,lb)*1.3+Math.max(la,lb)*.12, d=Math.min(h,cap); drive[a]=drive[b]=sg*d; if(ab>cap){ if(la<=lb) st.dspin[a]=1; else st.dspin[b]=1; } } });
  }
  for(let i=0;i<4;i++){ const D=WD[i]; if(!D) continue;
    const {n,su,r,Fs,N,wf,ws,vl,vs,lim}=D;
    let fx=drive[i], fy=-vs*16000;
    const stopCap=Math.abs(vl)*MASS/4/dt*.5;
    if(brake) fx+=-Math.sign(vl)*Math.min(5200,stopCap);
    fx+=-Math.sign(vl)*Math.min(N*(CRR[su]*(isSoft(su)?Math.pow(MASS/2100,.35):1)+(isSoft(su)?sinkRR(su,thr):0))*(thr<0&&isSoft(su)?.7:1),stopCap);
    if(low&&!thr) fx+=-Math.sign(vl)*Math.min(ENG.eb,stopCap);
    if(su==='acqua') fx+=-vl*Math.abs(vl)*120;
    const mag=Math.hypot(fx,fy); let slip=0;
    if(mag>lim){ slip=1-lim/mag; fx*=lim/mag; fy*=lim/mag; }
    st.slip[i]=Math.max(slip||(ab>lim*1.02?.5:0),st.dspin[i]?.65:0);
    const f=new V().addScaledVector(n,Fs).addScaledVector(wf,fx).addScaledVector(ws,fy);
    { const gp=st.gap&&st.gap[i]; if(gp>.03&&st.gdir[i]){ const fh2=new V(fw.x,0,fw.z).normalize(), vin=st.vel.dot(fh2)*st.gdir[i]; f.addScaledVector(fh2,-st.gdir[i]*Math.min(Math.max(4000,(st.fz&&st.fz[i]||5000)*1.4),(gp-.03)*38000+Math.max(0,vin)*9000)); if(i<2&&gp>.06&&vin>.5&&st.time-(st.kickT||0)>.7){ st.kickT=st.time; st.steer=clamp(st.steer+(WH[i].x<0?-1:1)*Math.min(.22,.07+vin*.06),-.7,.7); vib(30); shake=Math.max(shake,.06+vin*.03); } if(vin>1.2&&gp>.08&&st.time-(st.wallHit||-9)>.8){ st.wallHit=st.time; const k=vin-1.0; st.dmg.semiassi+=k*5*semiK; st.dmg.gomme+=k*3*gomK; hit(vin*1.5); if(st.time-(st.wallSaid||-99)>20){ st.wallSaid=st.time; toast('Botta sullo scalino!','sugli ostacoli alti vai piano, in ridotte'); } } } }
    (st.dv=st.dv||[0,0,0,0])[i]=Math.abs(drive[i]); (st.fz=st.fz||[0,0,0,0])[i]=Fs;
    F.add(f); T.add(new V().crossVectors(r,f));
    st.spin[i]+=vl/RW*dt*(1+st.slip[i]*2)+(st.dspin[i]?thr*dt*10:0);
  }
  }
  st.surf=surf; st.contacts=contacts;
  { const softW=st.wsurf.filter((w,i)=>st.contact[i]&&isSoft(w)).length, deep=st.wsurf.some(w=>w==='fangoProf');
    const slip=(st.slip[0]+st.slip[1]+st.slip[2]+st.slip[3])/4, asp=Math.abs(sp), snowK=st.wsurf.some(w=>w==='neve')&&!st.wsurf.some(isMud)?.85:1;
    // remata: avanti-indietro alternati compattano il fango e il mezzo si libera un po' alla volta
    { const sg=Math.sign(thr); if(sg){ if(st.rkSg&&sg!==st.rkSg&&st.time-st.rkT<3.5&&st.rkHold>.35&&softW&&st.sink>.05&&!IPPO){ st.sink=Math.max(0,st.sink-.13); st.vel.addScaledVector(fw,sg*1.1); st.rocks=(st.rocks||0)+1; if(st.rocks%2===1) toast('Dondola!','avanti e indietro: il fango si compatta e il mezzo esce'); auThud(.35); } if(sg!==st.rkSg){ st.rkHold=0; } st.rkSg=sg; st.rkT=st.time; st.rkHold=(st.rkHold||0)+dt; } }
    IPPO=!!zoneAt(st.s).ippo&&st.wsurf.some(w=>w==='fangoProf'); if(IPPO){ if(st.winch&&st.winch.pull) st.sink=Math.max(.3,st.sink-dt*.25); else if(softW) st.sink=Math.min(1,st.sink+dt*.24); if(!st.ippoSaid){ st.ippoSaid=1; toast('🦛 Pozza dell\'Ippopotamo',own('winch')?'qui ci si pianta tutti: verricello su un albero davanti':'qui ci si pianta tutti: chiama gli amici col tasto aiuto'); } }
    CUMULO=!!zoneAt(st.s).cumulo&&st.wsurf.some(w=>w==='neve'); if(CUMULO){ const ch=!!st.chainsOn; if(st.winch&&st.winch.pull) st.sink=Math.max(.25,st.sink-dt*.3); else if(softW&&(thr>0||(inp.gas||0)>.05)) st.sink=Math.min(ch?.4:1,st.sink+dt*(ch?.05:.28)); if(!st.cumSaid){ st.cumSaid=1; toast('❄️ Neve alta',ch?'con le catene si passa: gas dolce e costante':own('chains')?'senza catene ci si pianta: fermati e montale':own('winch')?'qui ci si pianta: verricello o chiama Purcello':'qui ci si pianta: chiama Purcello'); } }
    if(softW){ if(thr<0) st.sink=Math.max(0,st.sink-dt*(asp>.15?.35:.12));
      else if(asp>4&&slip<.25) st.sink=Math.max(0,st.sink-dt*.1);
      else if((thr>0||(inp.gas||0)>.05)&&(slip>.12||asp<4)) st.sink=Math.min(1,st.sink+dt*(deep?.3:.17)*snowK*(.25+slip)*(asp>4?.4:1)*(softW/4)*(pressure===0?1.3:pressure===2?.75:1)*(own('g33')?.85:1)*Math.pow(MASS/2100,1.3)*clamp(.45/RW,.7,1.25)); }
    else st.sink=Math.max(0,st.sink-dt*.6);
    { const mudN=st.wsurf.filter((w,i)=>st.contact[i]&&isMud(w)).length; if(mudN) st.tmud=Math.min(1,(st.tmud||0)+dt*mudN*.03*(.4+slip*2)*(own('mt')?.55:1)); else st.tmud=Math.max(0,(st.tmud||0)-dt*(.02+asp*.012)*(own('mt')?2:1)); if(st.tmud>.6&&!st.tmudSaid){ st.tmudSaid=1; toast('Gomme impastate di fango','sul duro tengono meno: un po\' di velocità le pulisce'+(own('mt')?'':' · le M/T si puliscono da sole')); } if(st.tmud<.2) st.tmudSaid=0; }
    { let ss=0; for(let i=0;i<4;i++) if(st.contact[i]&&st.slip[i]>.55) ss++; if(ss>=1&&inp.gas>.9&&thr>.8&&!isSoft(st.surf)&&st.surf!=='acqua'){ st.axT=(st.axT||0)+dt; if(st.axT>.8){ st.dmg.semiassi+=dt*(st.gear==='ridotte'?2.6:1.6)*(st.lock?1.3:1)*semiK; if(!st.axSaid){ st.axSaid=1; toast('Crack! Semiassi sotto sforzo','in ridotte sui sassi dosa il gas: le ruote che slittano spaccano i giunti'); auBurst(300,.2,.4,'lowpass',2); } } } else st.axT=Math.max(0,(st.axT||0)-dt*2); }
    { const SAFE={roccia:3.2,ghiaia:6,terra:10,erba:10,fango:8,fangoProf:6,neve:9,ghiaccio:7,sabbia:9,galleria:7,acqua:4}, sv=SAFE[st.surf]||9; if(asp>sv&&st.contacts>1){ const o=asp-sv, hard=st.surf==='roccia'||st.surf==='ghiaia'||st.surf==='galleria'; st.dmg.gomme+=o*o*dt*(hard?.3:.1)*gomK; st.dmg.semiassi+=o*o*dt*(hard?.05:.015)*semiK; if(hard) st.dmg.coppa+=o*dt*.6*(own('plate')?.3:1); if(hard&&o>1.5&&st.time-(st.roughSaid||-99)>25){ st.roughSaid=st.time; toast('Troppo veloce sui sassi!','gomme e semiassi si rovinano: sulle pietraie si va a passo d\'uomo'); } } }
    { const W=st.dmgW||(st.dmgW={}); for(const [k,t,x] of [['gomme','Gomme rovinate','tagli e spalle segnate: tengono meno, vai piano sui sassi'],['semiassi','Semiassi che fanno clack','in curva e sotto sforzo senti i giunti: il mezzo spinge meno'],['coppa','Coppa ammaccata','perde un filo d\'olio: il motore rende meno']]) if(st.dmg[k]>50&&!W[k]){ W[k]=1; toast('⚠️ '+t,x); vib(60); } }
    if(st.wsurf.some(w=>w==='fangoProf')&&asp>4.2){ const o=asp-4.2; st.dmg.semiassi+=o*o*dt*.9*semiK; st.dmg.gomme+=o*dt*1.2*gomK; if(st.time-(st.mudFastT||-99)>.9&&Math.random()<dt*o*.8){ st.mudFastT=st.time; hit(2.5+o); toast('Buca nascosta!','nel fango profondo sotto ci sono solchi e sassi: piano e costante'); } }
    // ostacoli presi forte (tronchi, gradini, twist): botte vere a gomme e semiassi
    if(asp>3.2&&st.el&&st.el.some(e=>e>.06)){ const o=asp-3.2; st.dmg.semiassi+=o*dt*5*semiK; st.dmg.gomme+=o*dt*4*gomK; if(st.time-(st.obHitT||-9)>.6){ st.obHitT=st.time; hit(asp*1.2); const k=Math.min(1,o/4), vf=st.vel.dot(fw);
        /* la botta si sente: il mezzo perde velocità, salta, beccheggia e scarta di lato */
        st.vel.addScaledVector(fw,-vf*(.22+.33*k)); st.vel.y+=.5+1.5*k; st.w.addScaledVector(rt,(vf>0?1:-1)*(.7+1.6*k)); st.w.addScaledVector(fw,(Math.random()-.5)*(1+2*k)); st.steer=clamp(st.steer+(Math.random()-.5)*(.25+.35*k),-.7,.7);
        ouch(.5+k*.5); auBurst(1900,.09,.35+k*.3,'bandpass',3); } }
    // danni che si sentono mentre guidi
    dmgFeel(dt,asp,thr);
    // gas a tavoletta sugli ostacoli: colpi di frusta su semiassi e crociere, gomme che girano sui sassi e si tagliano (prima in ridotte a fondo arrivavi in cima quasi intatto)
    { const g=inp.gas||0; if(g>.9&&thr>0){ const CW=st.climbW||[], sl=st.slip, EL=st.el||[0,0,0,0]; let cl=0, sp2=0; for(let i=0;i<4;i++){ if(st.contact[i]&&EL[i]>.1&&st.time-(CW[i]||-9)<.12) cl++; if(st.contact[i]&&sl[i]>(RON?.3:.3)&&!isSoft(st.wsurf[i])&&st.wsurf[i]!=='acqua') sp2+=1; }
        const hard=st.wsurf.some(w=>w==='roccia'||w==='ghiaia')||(st.el&&st.el.some(e=>e>.06)); const G=(g-.9)/.1;
        if(cl) st.dmg.semiassi+=dt*cl*(low?11:7)*G*semiK*(RON?2:1);
        if(RON&&st.contacts>=1){ const ob=OBST.find(o=>HARD.includes(o.t)&&o.t!=='camber'&&st.s>o.s-1.2&&st.s<o.s+(o.len||3)+1.2); if(ob&&asp>1.4){ const k=Math.min(2.2,asp/2.6); st.dmg.semiassi+=dt*G*k*(low?22:14)*semiK; st.dmg.gomme+=dt*G*k*5*gomK; if(ob.t==='ditch'||ob.t==='vg') st.dmg.coppa+=dt*G*k*2*(own('plate')?.3:1); cl=cl||1; } } /* a tavoletta dentro un ostacolo: il motore spinge, le ruote picchiano e la trasmissione prende colpi di frusta */
        if(RON&&low&&hard&&st.contacts>=2){ st.dmg.semiassi+=dt*1.05*G*semiK; st.dmg.gomme+=dt*.5*G*gomK; } /* ridotte a tavoletta sul duro: la trasmissione lavora sempre al limite */
        if(sp2&&hard){ st.dmg.semiassi+=dt*sp2*(low?4:2.5)*G*semiK; st.dmg.gomme+=dt*sp2*3.6*G*gomK; if(Math.random()<dt*sp2*1.5){ auBurst(2200,.04,.3,'bandpass',5); vib(15); } }
        if((cl||sp2&&hard||RON&&low&&hard)&&st.time-(st.fgSaid||-99)>18){ st.fgSaid=st.time; toast('Molla il gas!','a tavoletta rompi semiassi e gomme'); } } }

    if(pressure===2&&(st.surf==='terra')&&asp>12) st.dmg.gomme+=dt*.9;
    const sc=-st.pos.z, gc=height(st.pos.x,st.pos.z), depth=waterY(sc)-gc;
    if(inWet(sc,2)&&depth>0){ F.addScaledVector(st.vel,-depth*(inPud(sc,2)?1900:2600)*Math.sqrt(MASS/2100)); { /* in acqua: il mezzo galleggia un po' (meno peso sulle gomme), la corrente del torrente spinge di lato, l'acqua frena col quadrato della velocità */
        const dd=Math.min(depth,.9), fd=!inPud(sc,2); F.y+=dd*MASS*9.81*.22; const v2=st.vel.length(); F.addScaledVector(st.vel,-dd*v2*420*Math.sqrt(MASS/2100));
        if(fd){ const fl=TR.flowDir||(TR.flowDir=(Math.floor(LEN)%2?1:-1)); F.x+=fl*dd*dd*MASS*2.4*(1-Math.min(1,st.contacts/4)*.35); st.inFord=dd; if(dd>.25&&st.time-(st.flowSaid||-99)>40){ st.flowSaid=st.time; toast('🌊 La corrente ti spinge','sassi bagnati e viscidi sotto: piano, dritto e controsterza'); } } else st.inFord=0; } if(inPud(sc,2)&&depth>.22&&!st.pudSaid){ st.pudSaid=1; toast('🟤 Pozza profonda','acqua e fango fino alle portiere: piano e costante, senza fare l\'onda'); } const kmh=asp*3.6, wave=depth+kmh*.045*Math.min(1,depth/.25), lim=(hasSnork()?1.75:.9)+(IPPO?.6:0); /* nella Pozza dell'Ippo è fango denso, non acqua: il motore non beve */ if(wave>lim) st.water=Math.min(1,st.water+dt*(wave-lim)*2.2); if(depth>.3&&(inp.gas||0)>.9&&st.slip.some(x=>x>.4)){ st.water=Math.min(1,st.water+dt*.09*(depth/.5)*(hasSnork()?.25:1)); if(st.time-(st.spinWSaid||-99)>15){ st.spinWSaid=st.time; toast('Molla! Le ruote alzano l\'onda','a tavoletta nell\'acqua le gomme sparano acqua nel cofano'); } } st.inWater=depth;
      // guado preso forte: muro d'acqua, sassi nascosti sotto, ventola e impianto elettrico che bevono
      if(depth>.15&&kmh>10){ const o=(kmh-10)/10; if(!st.wEntry){ st.wEntry=1; const k=o*depth*4; st.vel.multiplyScalar(Math.max(.45,1-k*.25)); hit(3+k*3); st.dmg.carrozzeria+=k*6*(own('sliders')?.6:1); shake=Math.max(shake,.25+k*.1); for(let q=0;q<40;q++) emit(st.pos.clone().addScaledVector(fw,2.3).add(new V((Math.random()-.5)*2,.4,0)),fw.clone().multiplyScalar(2+Math.random()*3).add(new V((Math.random()-.5)*4,3+Math.random()*4,0)),[.8,.87,.9],{k:2,s:.12+Math.random()*.2,a:.85,life:1.3}); if(st.time-(st.wFastSaid||-99)>15){ st.wFastSaid=st.time; toast('💥 Muro d\'acqua!','troppo forte: sassi nascosti, paraurti e ventola presi in pieno'+(hasSnork()?'':' · l\'acqua arriva al filtro')); } }
        st.dmg.gomme+=o*o*dt*6*gomK; st.dmg.semiassi+=o*o*dt*4*semiK; st.dmg.coppa+=o*dt*5*(own('plate')?.3:1); if(kmh>16) st.water=Math.min(1,st.water+dt*o*depth*(hasSnork()?.25:.9)); }
      else if(depth<.08) st.wEntry=0; } else { st.inWater=0; st.wEntry=0; st.inFord=0; } }
  // galleria: le pareti ad arco fermano la scocca (prima ci passavi attraverso)
  { const sc=-st.pos.z, zg=zoneAt(sc); if(zg.t==='galleria'&&sc>zg.a-1&&sc<zg.b+1){ const d=st.pos.x-CX(sc), ad=Math.abs(d), lim=1.55; if(ad>lim){ const pen=ad-lim, sg=Math.sign(d), vl=st.vel.x; F.x+=-sg*(pen*90000)-(vl*sg>0?vl*14000:0); st.vel.x*=sg*vl>0?.985:1; if(st.time-(st.wallT||0)>.25&&Math.abs(st.vel.z)>.8){ st.wallT=st.time; auBurst(2600,.12,.2,'highpass',2); vib(25); const p=st.pos.clone().add(new V(sg*1,.6,0)); for(let q=0;q<4;q++) emit(p,new V(-sg*Math.random(),1+Math.random(),(Math.random()-.5)*2),[1,.75,.3],{k:1,s:.035,life:.3,a:1}); st.dmg.carrozzeria=Math.min(100,st.dmg.carrozzeria+.4); } } } }
  // scocca: punti che non devono entrare nel terreno
  if(!RON) for(const [bx,by,bz] of [[-.95,-.35,-2.2],[.95,-.35,-2.2],[-.95,-.35,2.2],[.95,-.35,2.2],[0,-.45,0],[-.9,1.15,0],[.9,1.15,0],[0,1.3,-1],[0,1.3,1]]){
    const P=new V(bx*VS[0],by*VS[1],bz*VS[2]).applyQuaternion(st.q).add(st.pos); const gh=height(P.x,P.z); const pen=gh-P.y;
    if(pen>0){ const r=P.clone().sub(st.pos); const vp=new V().copy(st.w).cross(r).add(st.vel); const n=normalAt(P.x,P.z);
      const vn=vp.dot(n); const Fn=clamp(60000*Math.min(pen,.3)-7000*vn,0,16000); const vt=vp.clone().addScaledVector(n,-vn); const f=n.clone().multiplyScalar(Fn).addScaledVector(vt,-Math.min(Fn*.6/(vt.length()+1e-3),4000));
      F.add(f); T.add(new V().crossVectors(r,f)); { const vts=vt.length(); if(by<0&&vts>.6&&st.time-(st.scrT||0)>.07){ st.scrT=st.time; st.scrape=1; const rk=st.surf==='roccia'||st.surf==='ghiaia'; for(let q=0;q<(rk?4:2);q++) emit(P.clone(),vt.clone().multiplyScalar(-.3).add(new V((Math.random()-.5)*2,1+Math.random()*2,(Math.random()-.5)*2)),rk?[1,.75,.3]:[.35,.27,.18],{k:1,s:rk?.035:.09,life:rk?.35:.8,a:1}); if(st.time-(st.scrS||0)>.18){ st.scrS=st.time; vib(rk?25:12); auBurst(rk?3200:900,.14,.22,rk?'highpass':'bandpass',2); } if(st.time-(st.scrTo||-99)>12&&pen>.04){ st.scrTo=st.time; toast(own('plate')?'Gratti sotto · la piastra protegge':'Gratti col sottoscocca!',own('plate')?'la coppa è al sicuro':'occhio alla coppa dell\'olio: in officina c\'è la piastra'); } } } if(by<0&&vn<-.7&&st.time-(st.bellyT||0)>.5){ st.bellyT=st.time; auThud(Math.min(1,-vn/2.2)); shake=Math.max(shake,Math.min(.35,-vn*.13)); vib(35+Math.min(60,-vn*25)); } if(vn<-1.5&&st.time-(st.bodyT||0)>.6){ st.bodyT=st.time; if(by<0) st.dmg.coppa+=Math.abs(vn)*3*(own('plate')?.3:1); else st.dmg.carrozzeria+=Math.abs(vn)*4*(own('sliders')?.5:1); hit(Math.abs(vn)); } } }
  // limiti del tracciato: niente gite fuori strada nello scenario (dirupi, valle sotto il belvedere)
  { const sc=clamp(-st.pos.z,0,LEN), d=st.pos.x-CX(sc), ad=Math.abs(d); let LIM=HALF+(TR.panoS&&Math.abs(sc-TR.panoS)<130&&d>0?2.2:5.5); { const zl=zoneAt(sc); if(zl.lane&&sc>zl.a-1&&sc<zl.b+1) LIM=Math.min(LIM,HALF-1.2); } for(const o of OBST){ if(o.t==='pud') continue; const a=o.s-3, b=o.s+OLEN(o)+(o.t==='twist'?.6:3); if(sc>a-14&&sc<b+7){ LIM=Math.min(LIM,OLIM(o)+(sc<a?(a-sc)*.45:sc>b?(sc-b)*.9:0)); } } /* il corridoio si stringe a imbuto 14 m prima e si riapre dopo: niente muro improvviso */ if(ad>LIM){ const sg=Math.sign(d), pen=Math.min(ad-LIM,2), vo=st.vel.x*sg; F.x+=-sg*(pen*60000+Math.max(0,vo)*9000); if(st.time-(st.offSaid||-99)>8){ st.offSaid=st.time; toast('Resta sul tracciato',LIM<HALF?'l\'ostacolo si passa in mezzo, tra i massi: non si aggira':'oltre ci sono dirupi e bosco fitto: torna sulla traccia'); } } }
  // alberi
  // galleria: pareti di roccia vere, non si sale sui muri
  if(zoneAt(st.s).t==='galleria'){ for(const o of [-1.7,0,1.7]) for(const l of [-.95,.95]){ const px=st.pos.x+fw.x*o+rt.x*l, pz=st.pos.z+fw.z*o+rt.z*l, d=px-CX(-pz), lim=3.05; if(Math.abs(d)>lim){ const nx=-Math.sign(d), pen=Math.min(.35,Math.abs(d)-lim), vn=st.vel.x*nx; F.x+=(140000*pen-(vn<0?16000*vn:0))*nx; if(vn<-2.2&&performance.now()-hitT>700){ st.dmg.carrozzeria+=-vn*3*(own('sliders')?.5:1); hit(-vn,'wall'); } } } }
  { const k=Math.floor(-st.pos.z/4); for(const kk of [k-1,k,k+1]){ const L=TREEB.get(kk); if(!L) continue; for(const t of L){ for(const o of [-1.6,0,1.6]){ const cxp=st.pos.x+fw.x*o, czp=st.pos.z+fw.z*o; const dx=cxp-t.x, dz=czp-t.z, d=Math.hypot(dx,dz), md=1.05+t.r; if(d<md&&d>1e-3){ const nx=dx/d, nz=dz/d, pen=md-d; const vn=st.vel.x*nx+st.vel.z*nz; F.x+=(120000*pen-(vn<0?14000*vn:0))*nx; F.z+=(120000*pen-(vn<0?14000*vn:0))*nz; if(vn<-2){ if(performance.now()-hitT>700) st.dmg.carrozzeria+=-vn*4*(own('sliders')?.5:1); hit(-vn,t.car?'car':'tree'); } } } } } }
  // muri del forte: il fuoristrada ci sbatte contro
  for(const w of WALLS){ if(!w.car||Math.abs(st.pos.x-w.x)>7||Math.abs(st.pos.z-w.z)>7) continue; for(const o of [-1.6,0,1.6]){ const h=wallHit(w,st.pos.x+fw.x*o,st.pos.z+fw.z*o,1.05); if(!h) continue; const vn=st.vel.x*h.nx+st.vel.z*h.nz, k=120000*Math.min(h.pen,.6)-(vn<0?14000*vn:0); F.x+=k*h.nx; F.z+=k*h.nz; if(vn<-2){ if(performance.now()-hitT>700) st.dmg.carrozzeria+=-vn*4*(own('sliders')?.5:1); hit(-vn,'wall'); } } }
  // verricello: il cavo tira il gancio verso l'albero (fino a 53 kN, 12.000 lb)
  if(st.winch){ const W=st.winch; const hook=HOOK.clone().applyQuaternion(st.q).add(st.pos); const dv=W.anchor.clone().sub(hook); const d=dv.length(); dv.divideScalar(d||1);
    if(W.pull) W.len=Math.max(2.4,W.len-dt*(W.len>d+.05?4:.85)); W.d=d;
    const r=hook.clone().sub(st.pos); const vrel=new V().copy(st.w).cross(r).add(st.vel).dot(dv);
    const ext=d-W.len; W.load=ext>0?clamp(ext*90000-vrel*9000,0,53000):0;
    if(W.load>0){ const f=dv.clone().multiplyScalar(W.load); F.add(f); T.add(new V().crossVectors(r,f)); } }
  if(st.lug>1.4&&st.time-(st.lugT||-99)>30){ st.lugT=st.time; toast('Con le marce normali non tira','fermati e metti le RIDOTTE'); }
  // aria
  F.addScaledVector(st.vel,-st.vel.length()*1.1);
  // integrazione
  if(RON){ rapPost(dt,F,T); return; }
  st.vel.addScaledVector(F,dt/MASS); if(st.vel.y>5) st.vel.y=5; const vl2=st.vel.length(); if(vl2>30) st.vel.multiplyScalar(30/vl2); st.pos.addScaledVector(st.vel,dt);
  const qi=st.q.clone().invert(); const tb=T.applyQuaternion(qi); const wb=st.w.clone().applyQuaternion(qi);
  wb.x+=tb.x/I.x*dt; wb.y+=tb.y/I.y*dt; wb.z+=tb.z/I.z*dt; wb.x*=1-.4*dt; wb.z*=1-.4*dt; wb.y*=1-1.1*dt;
  wb.x=clamp(wb.x,-2.5,2.5); wb.z=clamp(wb.z,-2.5,2.5); wb.y=clamp(wb.y,-2.5,2.5);
  { const upb=new V(0,1,0).applyQuaternion(qi); const roll=Math.atan2(upb.x,upb.y), pitch=Math.atan2(-upb.z,upb.y);
    if(Math.abs(roll)>.7) wb.z+= -Math.sign(roll)*(Math.abs(roll)-.7)*1.6*dt*(st.contacts>=2?1:.3);
    if(Math.abs(pitch)>.7) wb.x+= Math.sign(pitch)*(Math.abs(pitch)-.7)*2*dt; }
  st.w.copy(wb.applyQuaternion(st.q));
  const wq=new THREE.Quaternion(st.w.x,st.w.y,st.w.z,0).multiply(st.q);
  st.q.x+=.5*wq.x*dt; st.q.y+=.5*wq.y*dt; st.q.z+=.5*wq.z*dt; st.q.w+=.5*wq.w*dt; st.q.normalize();
}
let pressure=1; // 0: 2,4 bar · 1: 1,6 · 2: 1,0
const PRESS=['2,4','1,6','1,0'];
function gripMul(su){ const pb=[[1,1,1],[1,1.15,1.12],[.97,1.22,1.2]][pressure]; return isSoft(su)||su==='acqua'?pb[1]:su==='roccia'?pb[2]:pb[0]; }
let hitT=0;

// la scocca si muove sulle sospensioni: si siede in accelerazione, si tuffa in frenata, rolla in curva e rimbalza sugli ostacoli
const BD={p:0,r:0,h:0,vp:0,vr:0,vh:0,pv:new V(),cmp:[0,0,0,0]};
function bodyDyn(dt){ const R=curRoot||carRoot; if(!R) return; if(rapOn()){ BD.p=BD.r=BD.h=BD.vp=BD.vr=BD.vh=0; BD.pv.copy(st.vel); return; } if(!R.userData.by0) R.userData.by0=R.position.y;
  if(dt<=0){ BD.p=BD.r=BD.h=BD.vp=BD.vr=BD.vh=0; BD.pv.copy(st.vel); return; }
  const a=st.vel.clone().sub(BD.pv).divideScalar(Math.max(dt,1e-3)); BD.pv.copy(st.vel);
  const al=a.dot(fw), at=a.dot(rt), av=a.dot(up);
  // colpi delle ruote: quanto in fretta si comprimono davanti/dietro e sinistra/destra
  let df=0, dr=0, dl=0, dR=0; for(let i=0;i<4;i++){ const d=(st.comp[i]-BD.cmp[i])/Math.max(dt,1e-3); BD.cmp[i]=st.comp[i]; const v=clamp(d,-6,6); if(i<2) df+=v; else dr+=v; if(i%2) dR+=v; else dl+=v; }
  const tp=clamp(-al*.008+(df-dr)*.005,-.065,.065), tr=clamp(at*.009+(dl-dR)*.005,-.07,.07), th=clamp(-av*.0025-(df+dr)*.007,-.07,.035);
  const k=72, c=11; BD.vp+=((tp-BD.p)*k-BD.vp*c)*dt; BD.p+=BD.vp*dt; BD.vr+=((tr-BD.r)*k-BD.vr*c)*dt; BD.r+=BD.vr*dt; BD.vh+=((th-BD.h)*120-BD.vh*10)*dt; BD.h+=BD.vh*dt;
}
function vib(ms){ if(save.vib!==false&&navigator.vibrate) try{ navigator.vibrate(ms); }catch(_){} }
// i danni li senti: semiassi che fanno clack e mollano la trazione, gomme che fanno ballare il volante, motore che perde colpi e fuma, carrozzeria che sbatacchia
function ouch(k){ const b=document.body; b.classList.remove('ouch'); void b.offsetWidth; b.style.setProperty('--ouch',Math.min(1,k).toFixed(2)); b.classList.add('ouch'); }
function dmgFeel(dt,asp,thr){ const D=st.dmg, now=st.time; if(st.cut>0) st.cut-=dt;
  const sa=Math.max(0,D.semiassi-40)/60; if(sa>0&&thr>.25&&asp>.6){ const turn=Math.abs(st.steer)>.2; if(now>(st.clkT||0)&&Math.random()<dt*(turn?3.5:1.2)*(.4+sa)){ st.clkT=now+.35; st.cut=.08+sa*.16; auBurst(2600,.05,.5,'bandpass',6); auBurst(900,.07,.35,'bandpass',4,null,.04); vib(25+sa*35); shake=Math.max(shake,.04+sa*.06); st.w.addScaledVector(up,(Math.random()-.5)*sa*.6);
      if(now-(st.clkSaid||-99)>25){ st.clkSaid=now; toast('Clack! Clack!','il semiasse è andato: in curva molla la trazione · piano o lo rompi'); } } }
  const g=Math.max(0,D.gomme-40)/60; if(g>0&&asp>2){ const f=4+asp*1.1; st.stOff=Math.sin(now*f)*g*.05*Math.min(1,asp/8)+g*.025; if(Math.random()<dt*asp*.25*g) vib(10+g*20); if(now-(st.wobSaid||-99)>30&&asp>5){ st.wobSaid=now; toast('Il volante balla','gomme rovinate: tira da una parte e vibra'); } } else st.stOff=0;
  const c=Math.max(0,D.coppa-50)/50; if(c>0&&thr>.3){ if(Math.random()<dt*2*c){ st.cut=Math.max(st.cut||0,.1); auBurst(140,.12,.4*c,'lowpass',1); } if(Math.random()<dt*10*c) emit(st.pos.clone().addScaledVector(fw,1.4).addScaledVector(up,-.3),new V((Math.random()-.5)*.5,.8+Math.random(),(Math.random()-.5)*.5),[.18,.18,.2],{k:2,s:.25+Math.random()*.25,a:.45,life:1.6}); if(now-(st.oilSaid||-99)>30){ st.oilSaid=now; toast('Fumo dal motore!','la coppa perde olio: il motore perde colpi'); } }
  const cb=Math.max(0,D.carrozzeria-45)/55; if(cb>0&&st.thud>.15&&Math.random()<cb) auBurst(3400,.06,.25*cb,'highpass',2);
}
function hit(v,kind){ const now=performance.now(); if(now-hitT<700) return; hitT=now; vib(Math.min(120,30+v*18)); if(v>3.5) gabbah('g_gamba',25); shake=Math.min(.5,v*.08); if(kind==='tree') toast('Albero!','occhio ai tronchi'); else if(kind==='car') toast('Il 4x4 di un amico!','parcheggia più in là'); else if(v>3) toast('Botta!','più piano sui sassi: rompi gomme e semiassi'); auThud(Math.min(1,v/6)); }

/* ---------- Particelle: zolle di fango, gocce, spruzzi, polvere, fumo ---------- */
// k: 0 scintilla/scheggia · 1 zolla di fango (lascia la macchia a terra) · 2 goccia d'acqua · 3 fumo · 4 nebbia d'acqua/polvere
const PN=3200, pp=new Float32Array(PN*3), pv=new Float32Array(PN*3), pl=new Float32Array(PN), pL=new Float32Array(PN).fill(1), pc=new Float32Array(PN*4), ps=new Float32Array(PN), ps0=new Float32Array(PN), pgr=new Float32Array(PN), pk=new Uint8Array(PN), pa0=new Float32Array(PN); let pi=0;
const pg=new THREE.BufferGeometry(); pg.setAttribute('position',new THREE.BufferAttribute(pp,3)); pg.setAttribute('col',new THREE.BufferAttribute(pc,4)); pg.setAttribute('sz',new THREE.BufferAttribute(ps,1));
const blobTex=(()=>{ const N=64, c=document.createElement('canvas'); c.width=c.height=N; const g=c.getContext('2d'); const im=g.createImageData(N,N); const R=rng(31);
  const bumps=Array.from({length:7},()=>[R()*6.28,.75+R()*.25]);
  for(let y=0;y<N;y++) for(let x=0;x<N;x++){ const dx=(x-N/2+.5)/(N/2), dy=(y-N/2+.5)/(N/2), r=Math.hypot(dx,dy), a=Math.atan2(dy,dx); let rr=.82; for(const [ph,k] of bumps) rr+=Math.cos(a*3+ph)*.025*k; const al=clamp((rr-r)/.18,0,1); const sh=clamp(1-(dx*.5+dy*.7+.3)*.5,0,1);
    const i=(y*N+x)*4; im.data[i]=im.data[i+1]=im.data[i+2]=255*(.75+.25*sh); im.data[i+3]=255*al; }
  g.putImageData(im,0,0); return new THREE.CanvasTexture(c); })();
const partU={map:{value:blobTex},scale:{value:600}};
const pts=new THREE.Points(pg,new THREE.ShaderMaterial({uniforms:partU,transparent:true,depthWrite:false,
  vertexShader:'attribute vec4 col; attribute float sz; uniform float scale; varying vec4 vC; void main(){ vC=col; vec4 mv=modelViewMatrix*vec4(position,1.); gl_PointSize=clamp(sz*scale/max(.1,-mv.z),0.,180.); gl_Position=projectionMatrix*mv; }',
  fragmentShader:'uniform sampler2D map; varying vec4 vC; void main(){ vec4 t=texture2D(map,gl_PointCoord); float a=t.a*vC.a; if(a<.02) discard; gl_FragColor=vec4(vC.rgb*t.rgb,a);\n #include <colorspace_fragment>\n }'}));
pts.frustumCulled=false; scene.add(pts);
for(let k=0;k<PN;k++) pp[k*3+1]=-999;
function emit(p,v,c,o){ o=o||{}; const k=pi++%PN; pp[k*3]=p.x; pp[k*3+1]=p.y; pp[k*3+2]=p.z; pv[k*3]=v.x; pv[k*3+1]=v.y; pv[k*3+2]=v.z;
  const L=o.life||.8; pl[k]=L; pL[k]=L; pc[k*4]=c[0]; pc[k*4+1]=c[1]; pc[k*4+2]=c[2]; pa0[k]=o.a==null?1:o.a; pc[k*4+3]=pa0[k]; ps0[k]=o.s||.2; ps[k]=ps0[k]; pgr[k]=o.g||0; pk[k]=o.k||0; }
// macchie di fango a terra
const SPN=700; const splat=new THREE.InstancedMesh(new THREE.CircleGeometry(.5,9).rotateX(-Math.PI/2),new THREE.MeshStandardMaterial({color:0xffffff,roughness:.35,transparent:true,opacity:.85,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3}),SPN);
splat.count=0; splat.frustumCulled=false; scene.add(splat); let spI=0;
function addSplat(x,y,z,s,col){ const M=new THREE.Matrix4().compose(new V(x,y+.02,z),new THREE.Quaternion().setFromAxisAngle(new V(0,1,0),Math.random()*6),new V(s*(1+Math.random()*.6),1,s)); splat.setMatrixAt(spI,M); splat.setColorAt(spI,new THREE.Color(col[0]*.8,col[1]*.8,col[2]*.8)); spI=(spI+1)%SPN; splat.count=Math.min(SPN,splat.count+1); splat.instanceMatrix.needsUpdate=true; splat.instanceColor.needsUpdate=true; }
// cerchi sull'acqua
const RGN=70; const rings=new THREE.InstancedMesh(new THREE.RingGeometry(.9,1,40).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,depthWrite:false,opacity:.5}),RGN);
rings.count=RGN; rings.frustumCulled=false; scene.add(rings); const ringD=Array.from({length:RGN},()=>({t:9,x:0,y:-999,z:0,s:1})); let rgI=0;
for(let i=0;i<RGN;i++){ rings.setMatrixAt(i,new THREE.Matrix4().makeTranslation(0,-999,0)); rings.setColorAt(i,new THREE.Color(0,0,0)); }
function addRing(x,y,z,s){ const r=ringD[rgI]; Object.assign(r,{t:0,x,y,z,s}); rgI=(rgI+1)%RGN; }
function clearSplats(){ splat.count=0; spI=0; for(const r of ringD) r.t=9; }
function updParts(dt){
  for(let k=0;k<PN;k++){ if(pl[k]<=0) continue; pl[k]-=dt; const i=k*3, kind=pk[k];
    if(kind===3){ pv[i+1]+=(1.2-pv[i+1])*dt*.8; pv[i]*=1-dt*.6; pv[i+2]*=1-dt*.6; }
    else if(kind===4){ pv[i+1]-=1.5*dt; const d=1-dt*2.2; pv[i]*=d; pv[i+1]*=d; pv[i+2]*=d; }
    else { pv[i+1]-=9.81*dt; const d=1-dt*(kind===2?.35:.15); pv[i]*=d; pv[i+2]*=d; }
    pp[i]+=pv[i]*dt; pp[i+1]+=pv[i+1]*dt; pp[i+2]+=pv[i+2]*dt;
    const f=pl[k]/pL[k]; ps[k]=ps0[k]*(1+pgr[k]*(1-f)); pc[k*4+3]=pa0[k]*Math.min(1,f*(kind>=3?1.4:3));
    if((kind===1||kind===2)&&pv[i+1]<0&&f<.95){ const gh=height(pp[i],pp[i+2]); const s=-pp[i+2], wy=inWet(s,2)?waterY(s):-1e9;
      if(pp[i+1]<Math.max(gh,wy)){ if(kind===1&&pp[i+1]>=wy&&Math.random()<.5) addSplat(pp[i],gh,pp[i+2],ps0[k]*1.2,[pc[k*4],pc[k*4+1],pc[k*4+2]]); if(pp[i+1]<wy&&Math.random()<.08) addRing(pp[i],wy+.03,pp[i+2],.15); pl[k]=0; } }
    if(pl[k]<=0) pp[i+1]=-999; }
  pg.attributes.position.needsUpdate=true; pg.attributes.col.needsUpdate=true; pg.attributes.sz.needsUpdate=true;
  const M=new THREE.Matrix4(), C=new THREE.Color();
  for(let i=0;i<RGN;i++){ const r=ringD[i]; if(r.t>1.6) { if(r.t<9){ r.t=9; rings.setMatrixAt(i,M.makeTranslation(0,-999,0)); } continue; } r.t+=dt; const sc=r.s*(1+r.t*1.3); M.makeScale(sc,1,sc).setPosition(r.x,r.y,r.z); rings.setMatrixAt(i,M); const a=Math.max(0,.22*Math.pow(1-r.t/1.6,1.5)); rings.setColorAt(i,C.setRGB(a,a,a)); }
  rings.instanceMatrix.needsUpdate=true; rings.instanceColor.needsUpdate=true;
}

/* ---------- Input ---------- */
const keys=new Set(); addEventListener('keydown',e=>{ const k=e.key.toLowerCase(); keys.add(k); if(k==='r') toggleLow(); if(k==='f'&&st.gear==='ridotte') toggleLF(); if(k==='h') rescue(); if([' ','arrowup','arrowdown','arrowleft','arrowright'].includes(k)) e.preventDefault(); }); addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));
const tilt={ok:false,ang:0,sm:0,g0:null,a0:null,gx:0,gy:0,motion:false,live:true,until:0,fresh:true,dev:0,big:0};
/* v195: il "dritto" dello sterzo. Prima si prendeva nell'istante della partenza, con la media ancora ferma a com'era il telefono nel garage: se poi lo giravi o lo impugnavi con due mani le ruote restavano sterzate.
   Ora, finché sei fermo e non tocchi i pedali, il dritto segue il telefono (tilt.live) e si fissa al primo gas o freno; se sei già in movimento, alla prima lettura buona */
function tiltLock(){ if(!tilt.live||(!tilt.g0&&tilt.a0==null)||performance.now()<tilt.until||(tilt.dev>5&&performance.now()<tilt.until+1200)) return; if(campMode||pad.gas||pad.brk||['arrowup','arrowdown','w','s',' '].some(k=>keys.has(k))||(st.time>2&&Math.hypot(st.vel.x,st.vel.z)>1)) tilt.live=false; } /* nei primi 2 secondi il mezzo si posa a terra: non conta come movimento */
// angolo tra la gravità di adesso e quella al momento della taratura, nel piano dello schermo:
// funziona uguale col telefono in verticale o in orizzontale, su Android e su iPhone
addEventListener('devicemotion',e=>{ const g=e.accelerationIncludingGravity; if(!g||g.x==null) return; tilt.motion=true; tilt.seen=(tilt.seen||0)+1; const k=tilt.fresh?1:.35; tilt.fresh=false; tilt.gx=lerp(tilt.gx,g.x,k); tilt.gy=lerp(tilt.gy,g.y,k);
  const L=Math.hypot(tilt.gx,tilt.gy); if(L<3){ tilt.ang*=.9; return; } /* telefono quasi piatto: non si capisce l'inclinazione, le ruote tornano dritte */ if(!tilt.g0) tilt.g0=[tilt.gx/L,tilt.gy/L]; else if(tilt.live){ tilt.g0[0]=lerp(tilt.g0[0],tilt.gx/L,.12); tilt.g0[1]=lerp(tilt.g0[1],tilt.gy/L,.12); }
  const ax=tilt.g0[0], ay=tilt.g0[1], bx=tilt.gx/L, by=tilt.gy/L; const an=Math.atan2(ax*by-ay*bx,ax*bx+ay*by)*57.3; tilt.dev=Math.abs(an); tilt.ang=tilt.live?0:an*(tilt.inv?-1:1); tilt.ok=true; });
addEventListener('deviceorientation',e=>{ if(tilt.motion||e.gamma==null) return; tilt.ok=true; tilt.seen=(tilt.seen||0)+1; const a=(screen.orientation&&screen.orientation.angle)||0; const v=a===90?e.beta:a===270||a===-90?-e.beta:e.gamma; if(tilt.a0==null) tilt.a0=v; else if(tilt.live) tilt.a0=lerp(tilt.a0,v,.12); tilt.dev=Math.abs(v-tilt.a0); tilt.ang=tilt.live?0:(v-tilt.a0)*(tilt.inv?-1:1); });
function calibrate(ms){ tilt.g0=null; tilt.a0=null; tilt.sm=0; tilt.ang=0; tilt.fresh=true; tilt.live=true; tilt.until=performance.now()+(ms||0); }
function askSensors(){ try{ if(typeof DeviceMotionEvent!=='undefined'&&DeviceMotionEvent.requestPermission) DeviceMotionEvent.requestPermission().catch(()=>{}); }catch(e){} try{ if(typeof DeviceOrientationEvent!=='undefined'&&DeviceOrientationEvent.requestPermission) DeviceOrientationEvent.requestPermission().catch(()=>{}); }catch(e){} }
try{ tilt.inv=localStorage.getItem('camp3d-inv')==='1'; }catch(e){}
$('#invS').checked=!!tilt.inv; $('#invS').addEventListener('change',e=>{ tilt.inv=e.target.checked; try{ localStorage.setItem('camp3d-inv',tilt.inv?'1':'0'); }catch(_){} });
/* mentre giri il telefono l'avviso arriva a metà giro: si aspetta che sia arrivato in posizione */ const calRot=()=>calibrate(700); addEventListener('orientationchange',calRot); if(screen.orientation) screen.orientation.addEventListener?.('change',calRot);
const pad={gas:false,brk:false}; function hold(el,k){ el.addEventListener('pointerdown',e=>{ e.preventDefault(); pad[k]=true; el.classList.add('down'); try{el.setPointerCapture(e.pointerId);}catch(_){} }); for(const t of ['pointerup','pointercancel','lostpointercapture']) el.addEventListener(t,()=>{ pad[k]=false; el.classList.remove('down'); if(k==='gas') el.style.setProperty('--gv','0%'); }); }
hold($('#gas'),'gas'); hold($('#brk'),'brk');
{ const g=$('#gas'); const upd=e=>{ if(save.ctlMode==='tasti') return; const r=g.getBoundingClientRect(); pad.gasV=clamp(1.15-(e.clientY-r.top)/r.height*.95,.25,1); g.style.setProperty('--gv',(pad.gasV*100)+'%'); };
  g.addEventListener('pointerdown',upd); g.addEventListener('pointermove',e=>{ if(pad.gas) upd(e); }); } hold($('#stL'),'l'); hold($('#stR'),'r');
let drag=null, dragS=0; cv.addEventListener('pointerdown',e=>{ drag={id:e.pointerId,x:e.clientX,y:e.clientY,t:performance.now()}; try{ cv.setPointerCapture(e.pointerId); }catch(_){} });
addEventListener('pointerup',e=>{ if(drag&&drag.id===e.pointerId) setTimeout(()=>{ if(drag&&drag.id===e.pointerId){ drag=null; dragS=0; } },0); },true); addEventListener('pointercancel',e=>{ if(drag&&drag.id===e.pointerId){ drag=null; dragS=0; } },true);
cv.addEventListener('pointerup',e=>{ if(!campMode||!cs||cs.mini||cs.sleeping||!drag) return; if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>12||performance.now()-drag.t>350) return;
  const r=cv.getBoundingClientRect(); const ndc=new THREE.Vector2((e.clientX-r.left)/r.width*2-1,-((e.clientY-r.top)/r.height)*2+1); const rc=new THREE.Raycaster(); rc.setFromCamera(ndc,cam); const hit=rc.intersectObject(window.__terrain,true)[0];
  if(hit){ cs.dest={x:hit.point.x,z:hit.point.z}; tapFx(hit.point); } }); cv.addEventListener('pointermove',e=>{ if(drag&&drag.id===e.pointerId) dragS=clamp((e.clientX-drag.x)/55,-1,1); }); for(const t of ['pointerup','pointercancel']) cv.addEventListener(t,e=>{ if(drag&&drag.id===e.pointerId){ drag=null; dragS=0; } });
/* v190: con i comandi a tasti il gas sale da solo finché tieni premuto (circa un secondo) e scende quando lasci: a colpetti si va piano */
const gasT={v:0,l:0}; function gasTasti(){ const n=performance.now(), dt=Math.min(.1,(n-gasT.l)/1000); gasT.l=n; if(pad.gas){ gasT.v=Math.min(1,Math.max(.3,gasT.v)+dt*.75); pad.gasV=gasT.v; $('#gas').style.setProperty('--gv',(gasT.v*100)+'%'); } else gasT.v=Math.max(0,gasT.v-dt*1.6); }
/* più di 50 gradi non è una sterzata: stai girando il telefono da verticale a orizzontale (o viceversa). Le ruote restano dritte e, se il telefono si ferma così, quella diventa la posizione nuova */
function tiltTurn(){ if(Math.abs(tilt.ang)<50){ tilt.big=0; return false; } const n=performance.now(); if(!tilt.big) tilt.big=n; else if(n-tilt.big>900){ tilt.big=0; calibrate(300); } return true; }
function readInput(){ tiltLock(); if(save.ctlMode==='tasti'&&!campMode) gasTasti(); const kl=keys.has('arrowleft')||keys.has('a'), kr=keys.has('arrowright')||keys.has('d'); let s=0;
  if(kl||kr||pad.l||pad.r) s=((kr||pad.r)?1:0)-((kl||pad.l)?1:0); else if(drag&&Math.abs(dragS)>.15&&!campMode) s=dragS; else if(drag&&campMode&&Math.abs(dragS)>.02) s=dragS; else if(tilt.ok&&(campMode?cs&&cs.walk:save.steerMode!=='frecce')){ /* v196: al campo l'inclinazione serve solo per l'equilibrio andando a letto; prima, a telefono storto, l'omino fermo girava su se stesso */ tilt.sm=lerp(tilt.sm,tiltTurn()?0:tilt.ang,.4); const g=tilt.sm, a=Math.abs(g); const k=save.sens||1, dz=1.8/Math.sqrt(k); s=a<dz?0:Math.sign(g)*Math.pow(clamp((a-dz)/(16/k),0,1),1.15); }
  return {gas:pad.gas?(pad.gasV||1):(keys.has('arrowup')||keys.has('w'))?(keys.has('shift')?.45:1):0, brk:(pad.brk||keys.has('arrowdown')||keys.has('s')||keys.has(' '))?1:0, steer:s}; }
function toggleAwd(){ if(st.gear==='ridotte'&&st.awd){ toast('Prima togli le ridotte','in ridotte si va sempre a 4 ruote motrici'); return; } st.awd=!st.awd; toast(st.awd?'4x4 inserita':'Solo trazione posteriore',st.awd?'tirano tutte e quattro le ruote':'più veloce sullo sterrato, ma niente presa nel fango'); auBurst(500,.15,.25,'lowpass'); }
$('#awdB').addEventListener('click',toggleAwd);
const hasLockF=()=>own('lockF')||!!(VEH&&VEH.lockF); function lockAvail(){ return {r:true,f:hasLockF()}; }
function toggleLock(){ if(!st.lock&&Math.abs(st.vel.dot(fw))>6){ toast('Rallenta per bloccare','il bloccaggio si inserisce sotto i 20 km/h'); return; } st.lock=!st.lock; const A=lockAvail(); auTone(st.lock?220:160,.08,.18,'square'); setTimeout(()=>auTone(st.lock?330:120,.06,.14,'square'),90); vib(25);
  toast(st.lock?'🔒 Bloccaggio inserito':'🔓 Bloccaggio disinserito',st.lock?(A.f?'davanti e dietro: le ruote girano insieme, sterza di meno':'dietro: le due ruote posteriori girano insieme (l\'anteriore lo trovi in garage)'):'differenziali aperti: si sterza bene, ma la ruota scarica gira a vuoto'); updLockB(); }
function updLockB(){ const B=$('#lkB'); if(!B) return; B.textContent=st.lock?'🔒 Bloccato':'🔓 Blocco'; B.classList.toggle('lk',!!st.lock); }
$('#lkB').addEventListener('click',toggleLock);
function toggleLow(){ if(st.vel.length()>1){ toast('Fermati prima','le ridotte si inseriscono da fermo'); return; } st.gear=st.gear==='alta'?'ridotte':'alta'; if(st.gear==='ridotte'){ st.awd=true; save.lowN=(save.lowN||0)+1; persist(); } toast(st.gear==='ridotte'?gearName()+' inserite':'Marce normali',st.gear==='ridotte'?'tanta forza, fino a '+(gearNow()==='lente'?9:kmhLow())+' km/h':'fino a '+Math.round(ENG.va*3.6)+' km/h'); }
const MARCE=[...document.querySelectorAll('.marce button')]; for(const b of MARCE) b.addEventListener('click',()=>gearPick(b.dataset.g));
/* v191: le tre marce sempre in vista, con la velocità: normali, ridotte veloci, ridotte lente. Tra veloci e lente si cambia anche in corsa */
const kmhLow=()=>Math.round((save.crawl===false?ENG.vl:Math.max(2.5,ENG.vl*.97))*3.6), gearNow=()=>st.gear==='alta'?'alta':save.crawl!==false&&!save.lowFast?'lente':'veloci';
function gearPick(k){ if(k==='alta'){ gearAsk('alta'); return; } const fast=k==='veloci'; if(save.crawl!==false&&!!save.lowFast!==fast){ if(st.gear==='ridotte'){ st.gearWant=null; toggleLF(); return; } save.lowFast=fast; persist(); if(st.gearWant==='ridotte'){ toast(gearName()+' prenotate','entrano appena ti fermi'); return; } } gearAsk('ridotte'); }
const gearName=()=>save.crawl===false?'Ridotte':save.lowFast?'Ridotte veloci':'Ridotte lente';
/* dove servono le ridotte (pietraia, fango profondo, gradini, pozze, salita ripida) il tasto giusto lampeggia */
function gearHint(pitch){ if(st.gear!=='alta'||st.gearWant||st.done||st.drone) return null; const hard=t=>t==='roccia'||t==='fangoProf'; if(hard(zoneAt(st.s).t)||hard(zoneAt(st.s+18).t)||OBST.some(o=>(o.t==='step'||o.t==='twist')&&o.s-st.s<18&&o.s-st.s>-3)) return save.crawl===false?'veloci':'lente'; return pitch>.26||st.lug>.8?'veloci':null; }
function marceUI(pitch){ const now=gearNow(), want=st.gearWant==='ridotte'?(save.crawl!==false&&!save.lowFast?'lente':'veloci'):st.gearWant, h=gearHint(pitch); st.gHt=h?(st.gHt||0)+1:0; const sug=st.gHt>2?h:null;
  /* v195: il giallo lampeggia 4 secondi e poi resta solo il bordo; riparte solo se nel frattempo sono passati 6 secondi senza bisogno di ridotte */
  const T=st.time; if(sug){ if(st.gOn==null||T-st.gSeen>6) st.gOn=T; st.gSeen=T; } const sq=sug&&T-st.gOn>4; if(!want) st.wOn=null; else if(st.wOn==null) st.wOn=T; const wq=want&&T-st.wOn>4;
  if(sug&&!st.gearSaid&&(save.lowN||0)<3&&tutI<0){ st.gearSaid=1; toast('Qui servono le ridotte','fermati e tocca '+(sug==='lente'?'RIDOTTE LENTE':save.crawl===false?'RIDOTTE':'RIDOTTE VELOCI')); }
  for(const b of MARCE){ const g=b.dataset.g, t=b.firstChild, s=b.lastChild; b.classList.toggle('on',g===now); b.classList.toggle('wait',g===want); b.classList.toggle('sug',g===sug); b.classList.toggle('calmo',g===want?!!wq:g===sug&&!!sq); if(g==='lente') b.hidden=save.crawl===false; const n=g==='alta'?'Normali':g==='lente'?'Ridotte lente':save.crawl===false?'Ridotte':'Ridotte veloci'; if(t.textContent!==n) t.textContent=n; const x=g===want?'appena ti fermi':`${g==='lente'?'🐢 ':g==='veloci'?'🐇 ':''}max ${g==='alta'?Math.round(ENG.va*3.6):g==='lente'?9:kmhLow()} km/h`; if(s.textContent!==x) s.textContent=x; } }
/* v190: marce chieste in corsa: restano prenotate ed entrano appena ti fermi */
function gearAsk(g){ if(st.gear===g){ if(st.gearWant) toast('Cambio annullato','resti in '+(g==='alta'?'marce normali':'ridotte')); st.gearWant=null; return; } if(st.vel.length()>1){ st.gearWant=g; toast(g==='alta'?'Marce normali prenotate':gearName()+' prenotate','entrano appena ti fermi'); } else { st.gearWant=null; toggleLow(); } }
function gearUpd(){ if(!st.gearWant) return; if(st.gear===st.gearWant||campMode){ st.gearWant=null; return; } if(st.running&&!st.done&&!st.paused&&st.vel.length()<=.9){ st.gearWant=null; toggleLow(); auBurst(420,.1,.3,'lowpass'); vib(25); } } function toggleLF(){ save.lowFast=!save.lowFast; persist(); toast(save.lowFast?'🐇 Ridotte veloci':'🐢 Ridotte lente',save.lowFast?'fino a '+kmhLow()+' km/h: per salite e tratti facili':'fino a 9 km/h: per ostacoli e pietraie'); }
const PURC=['Ancora piantato? Aggancio la strop, tu metti in folle… e mi devi una cassa di birra!','Aggancio la strop, tu metti in folle!','Ti tiro fuori io, come sempre.','Ancora piantato? Una cassa di birra, eh!','Tieni dritto e non frenare!','Lo sapevo, ero già qui dietro la curva.'];
function doUprig(){ const e=new THREE.Euler().setFromQuaternion(st.q,'YXZ'); /* ti rimette in piedi su un punto sicuro PRIMA del passaggio dove ti sei ribaltato: prima ti posava dov'eri, anche in mezzo a un twist, e ripartivi già piantato */ const s0=clamp(-st.pos.z,2,LEN-2); let sU=s0; if(zoneAt(s0).t!=='galleria'&&!safeOk(s0,0)){ out: for(const [lv,far] of [[0,12],[1,25],[2,25],[0,70],[1,70],[2,70]]) for(let d=1;d<=far;d++){ if(s0-d>2&&safeOk(s0-d,lv)){ sU=s0-d; break out; } } } const mv=sU!==s0, x=CX(sU), dx=CX(sU+2)-CX(sU-2), p1=mv?new V(x,0,-sU):new V(st.pos.x+(x-st.pos.x)*(zoneAt(st.s).t==='galleria'?1:.6),0,st.pos.z); p1.y=height(p1.x,p1.z)+RW+LN-.198-MOUNTY+.05; st.uprig={t:0,mv,lift:.9+Math.min(2.2,(s0-sU)*.06),p0:st.pos.clone(),q0:st.q.clone(),p1,q1:new THREE.Quaternion().setFromEuler(new THREE.Euler(0,Math.atan2(-dx,4),0))}; 
}
const FLIPT=[['Mirco','fl_m','«Ahahah! Fra, le ruote vanno sotto, non sopra!»'],['Costa','fl_c','«Bella cappottata! Te la metto su Instagram»'],['Giacu','fl_gi','«Dieci punti per lo stile, zero per la guida!»'],['Gusta','fl_gu','«Hai fatto la tartaruga! Chiamate il Purcello!»'],['Daniel','fl_d','«Ferma tutto, che faccio la foto col drone!»'],['Linus','fl_l','«Tranquillo, anche io mi ribalto sempre»'],['Renard','fl_r','«Guarda il lato positivo: adesso vedi i semiassi!»']];
function startFlipSeq(skip){ if(st.flipSeq) return; st.flipSeq={t:skip?2.6:0,s0:clamp(st.s,2,LEN-2)}; st.rescues++; $('#helpB').hidden=true;
  if(!skip){ let q; do q=FLIPT[Math.random()*FLIPT.length|0]; while(q[1]===st.lastFlipK); st.lastFlipK=q[1]; toast('🙃 Ribaltato!',q[0]+': '+q[2],2600); vBusy=0; say(q[0],'',q[1]); } }
function updFlipSeq(dt){ const F=st.flipSeq; if(!F) return; F.t+=dt; const t=F.t;
  if(!F.arr&&up.y>.6&&!st.uprig){ st.flipSeq=null; return; }
  if(t<2.6) return;
  if(!F.arr){ F.arr=1; toast('Arriva Purcello','«Sempre io, eh? Aggancio la strop e ti tiro su»',2600); vBusy=0; say('Purcello','','p_flip'); }
  const u=t-2.6, sp=F.done?lerp(F.s0+7.5,F.s0+50,sstep(0,1.6,F.done)):u<1.8?lerp(F.s0+40,F.s0+7.5,sstep(0,1.8,u)):F.s0+7.5;
  const P=trailPose(sp,.3); pur.position.copy(P.p); pur.quaternion.copy(P.q); pur.visible=true;
  if(u>1.1&&!F.done){ const a=st.pos.clone().add(new V(0,.3,0)), b=new V(0,-.25,2.4).applyQuaternion(pur.quaternion).add(pur.position), mid=a.clone().lerp(b,.5); mid.y-=.6*(1-sstep(1.1,2.1,u)); strop.geometry.dispose(); strop.geometry=new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(a,mid,b),12,.035,6); strop.visible=true; }
  if(u>2.2&&!F.up){ F.up=1; doUprig(); F.mv=st.uprig&&st.uprig.mv; auBurst(500,.4,.3,'lowpass',2); }
  if(F.up&&!st.uprig&&!F.done){ F.done=1e-4; strop.visible=false; toast('Si riparte! 💪',F.mv?'Purcello: «Fatto! Ti ho rimesso prima del passaggio, riprovaci piano»':'Purcello: «Fatto! Dai che si riparte»',2600); vBusy=0; say('Purcello','','p_ripa'); }
  if(F.done){ F.done+=dt; if(F.done>1.7){ pur.visible=false; st.flipSeq=null; } } }
