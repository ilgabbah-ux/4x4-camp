function auInit(){
  if(AC){ if(AC.state!=='running'&&AC.state!=='closed'){ try{ AC.resume(); }catch(_){} } return; } /* v183: anche 'interrupted' (iPhone dopo essere usciti dall'app) */
  try{ AC=new (window.AudioContext||window.webkitAudioContext)(); }catch(e){ return; } setTimeout(()=>{ if(save.voci!==false) vPrefetch(); },0);
  const SR=AC.sampleRate; M=AC.createGain(); M.gain.value=.85; const comp=AC.createDynamicsCompressor(); M.connect(comp); comp.connect(AC.destination);
  const nb=AC.createBuffer(1,SR*2,SR), nd=nb.getChannelData(0); for(let i=0;i<nd.length;i++) nd[i]=Math.random()*2-1; AC.noise=nb;
  // diesel 4 cilindri: 25 scoppi al secondo al minimo. Due strati: il brontolio basso che segue i giri
  // (dente di sega + onda quadra a metà frequenza, saturati e filtrati in basso) e il ticchettio degli scoppi.
  const f0=25, cyc=32, per=Math.round(SR/f0), len=per*cyc, eb=AC.createBuffer(1,len,SR), ed=eb.getChannelData(0);
  let lp=0, lp2=0;
  for(let c=0;c<cyc;c++){ const amp=.8+Math.random()*.3, cl=.35+Math.random()*.35; for(let k=0;k<per;k++){ const t=k/SR, i=c*per+k;
      const pop=Math.exp(-t/.012)*Math.sin(2*Math.PI*(48+Math.random()*3)*t)*amp;
      lp+=((Math.random()*2-1)-lp)*.18; lp2+=(lp-lp2)*.3; const knock=lp2*Math.exp(-t/.004)*cl;
      ed[i]=(pop*.9+knock*1.4)*.7; } }
  const src=AC.createBufferSource(); src.buffer=eb; src.loop=true;
  const flt=AC.createBiquadFilter(); flt.type='lowpass'; flt.frequency.value=450; flt.Q.value=.5;
  const g=AC.createGain(); g.gain.value=0; src.connect(flt); flt.connect(g);
  const o1=AC.createOscillator(); o1.type='sawtooth'; o1.frequency.value=25; const o2=AC.createOscillator(); o2.type='square'; o2.frequency.value=12.5;
  const og1=AC.createGain(); og1.gain.value=.55; const og2=AC.createGain(); og2.gain.value=.35; o1.connect(og1); o2.connect(og2);
  const ws=AC.createWaveShaper(); { const n=1024, cu=new Float32Array(n); for(let i=0;i<n;i++){ const x=i/(n-1)*2-1; cu[i]=Math.tanh(x*2.2); } ws.curve=cu; }
  og1.connect(ws); og2.connect(ws); const sub=AC.createBiquadFilter(); sub.type='lowpass'; sub.frequency.value=180; sub.Q.value=1.1; const body=AC.createBiquadFilter(); body.type='peaking'; body.frequency.value=95; body.gain.value=6; body.Q.value=1.2;
  ws.connect(sub); sub.connect(body); const g2=AC.createGain(); g2.gain.value=0; body.connect(g2);
  const out=AC.createGain(); out.gain.value=1; g.connect(out); g2.connect(out); out.connect(M);
  src.start(); o1.start(); o2.start(); eng={src,flt,g,o1,o2,sub,g2};
  // motore vero: registrazioni di diesel e benzina (minimo e sotto sforzo) in loop, intonate sui giri
  (async()=>{ try{ const B={}; for(const k of ['engDI','engDL','engPI','engPL']){ B[k]=await vLoad(k); if(!B[k]) return; }
    const lp=AC.createBiquadFilter(); lp.type='lowpass'; lp.frequency.value=2400; lp.Q.value=.5; const lo=AC.createBiquadFilter(); lo.type='lowshelf'; lo.frequency.value=160; lo.gain.value=5; const out=AC.createGain(); out.gain.value=0; lp.connect(lo); lo.connect(out); out.connect(M);
    const mk=b=>{ const n=AC.createBufferSource(); n.buffer=b; n.loop=true; n.playbackRate.value=1; const gg=AC.createGain(); gg.gain.value=0; n.connect(gg); gg.connect(lp); n.start(AC.currentTime+Math.random()*.05); return {n,g:gg}; };
    engS={DI:mk(B.engDI),DL:mk(B.engDL),PI:mk(B.engPI),PL:mk(B.engPL),lp,out}; }catch(e){ engS=null; } })();
  const to=AC.createOscillator(); to.type='sine'; to.frequency.value=2500; const tg=AC.createGain(); tg.gain.value=0; to.connect(tg); tg.connect(M); to.start(); turbo={o:to,g:tg};
  const loop=(type,f,q)=>{ const n=AC.createBufferSource(); n.buffer=nb; n.loop=true; const fl=AC.createBiquadFilter(); fl.type=type; fl.frequency.value=f; fl.Q.value=q; const gg=AC.createGain(); gg.gain.value=0; n.connect(fl); fl.connect(gg); gg.connect(M); n.start(); return {fl,g:gg}; };
  { const o=AC.createOscillator(); o.type='sawtooth'; o.frequency.value=80; const f=AC.createBiquadFilter(); f.type='lowpass'; f.frequency.value=700; const g=AC.createGain(); g.gain.value=0; o.connect(f); f.connect(g); g.connect(M); o.start(); AC.win={o,g}; }
  rush=loop('bandpass',500,.8); suck=loop('lowpass',140,2); AC.gravel=loop('bandpass',1400,.7); AC.sizz=loop('highpass',3500,.5);
}
const auSet=(n,v,t)=>{ if(AC) n.g.gain.setTargetAtTime(v,AC.currentTime,t||.08); };
function auBurst(f,dur,vol,type,q,f2,when){ if(!AC) return; const s=AC.createBufferSource(), fl=AC.createBiquadFilter(), g=AC.createGain(), t=AC.currentTime+(when||0); s.buffer=AC.noise; fl.type=type||'bandpass'; fl.frequency.setValueAtTime(f,t); if(f2) fl.frequency.exponentialRampToValueAtTime(f2,t+dur); fl.Q.value=q||1; g.gain.setValueAtTime(.0001,t); g.gain.exponentialRampToValueAtTime(vol,t+Math.min(.015,dur*.2)); g.gain.exponentialRampToValueAtTime(.0001,t+dur); s.connect(fl); fl.connect(g); g.connect(M); s.start(t,Math.random()*1.5); s.stop(t+dur+.05); }
function auTone(f,dur,vol,type,f2){ if(!AC) return; const o=AC.createOscillator(), g=AC.createGain(), t=AC.currentTime; o.type=type||'sine'; o.frequency.setValueAtTime(f,t); if(f2) o.frequency.exponentialRampToValueAtTime(f2,t+dur); g.gain.setValueAtTime(vol,t); g.gain.exponentialRampToValueAtTime(.001,t+dur); o.connect(g); g.connect(M); o.start(t); o.stop(t+dur+.05); }
function auThud(k){ auBurst(110,.3*k+.1,.9*k,'lowpass',.8); auTone(65,.25,.5*k,'sine',38); }
let grainAcc={mud:0,water:0,grav:0,rock:0};
const ENGS={dsl4:{dsl:1,cyl:4,idle:780,red:4300,up:2900,down:1450,turbo:1},dsl6:{dsl:1,cyl:6,idle:680,red:4200,up:2800,down:1350,turbo:1},pet4:{dsl:0,cyl:4,idle:850,red:6300,up:4300,down:2000},pet6:{dsl:0,cyl:6,idle:700,red:5600,up:3900,down:1800}};
const VENG={terrano:'dsl4',linus_terrano:'dsl4',costa_terrano:'dsl4',purcello_pajero:'dsl4',linus_wrangler:'pet6',giacu_wrangler:'pet6',gusta_cherokee:'pet6',renard_sorento:'dsl4',stefano_landcruiser:'dsl4',daniel_patrol:'dsl6',terrano_serie:'dsl4',xj_trial:'pet6',samurai:'pet4',pajero_corto:'dsl4',grenadier:'dsl6',base:'dsl4',grillo:'pet4',bisonte:'dsl4',orso:'dsl6'};
function engSpec(){ const k=own('v6')?'dsl6':(VENG[prevVeh||save.veh]||'dsl4'); return ENGS[k]; }
function auUpd(inp,sp,dt){
  if(!eng) return; const t=AC.currentTime, low=st.gear==='ridotte', asp=Math.abs(sp), slip=Math.max(...st.slip);
  // motore vero: giri dal rapporto (marcia, ridotte, ponte) e dal diametro delle ruote; diesel o benzina, 4 o 6 cilindri
  const E=engSpec(), GR=[4.1,2.35,1.5,1.0,.8], AX=4.6*(low?(own('shortlow')?4.0:2.6):1), idle=E.idle, red=E.red;
  const wsp=Math.max(asp,slip>.35&&inp.gas?asp+slip*(low?1.2:3):0), wr=wsp/(2*Math.PI*RW)*60*AX; // giri ruota x ponte
  let g=st.gI??0; if(!low||rapOn()){ const gm=low?2:4; if(g>gm) g=gm; if(wr*GR[g]>E.up&&g<gm){ g++; st.shiftT=st.time; if(inp.gas){ auBurst(140,.06,.18,'lowpass',2); auBurst(2400,.14,.04,'highpass',1); } } else if(g>0&&wr*GR[g]<E.down) g--; } else g=0; st.gI=g;
  let rpmR=wr*GR[g]; const clutch=Math.max(0,1-wsp/(low?.8:2.2)); rpmR=Math.max(rpmR,idle+(inp.gas||0)*(low?900:1400)*clutch); if(st.time-(st.shiftT||-9)<.25&&!low) rpmR*=.82;
  if(rpmR>red){ rpmR=red-Math.random()*220; }
  const load=clamp((inp.gas||0)*(1.2-Math.min(1,asp/(low?7:22)))+(st.sink||0)*.5+Math.max(0,-up.z*fw.y)*0,0,1);
  st.rpmR=lerp(st.rpmR||idle,rpmR,.15); st.rpm=st.rpmR/idle; st.load=lerp(st.load||0,inp.gas?load:0,.1);
  const fire=st.rpmR/60*E.cyl/2, fr=fire/25; eng.src.playbackRate.setTargetAtTime(fr,t,.04);
  eng.o1.frequency.setTargetAtTime(fire,t,.04); eng.o2.frequency.setTargetAtTime(fire/2*1.004,t,.04);
  const L=st.load, nr=st.rpmR/red;
  eng.sub.frequency.setTargetAtTime((E.dsl?90:130)+nr*(E.dsl?260:520)+L*80,t,.08);
  eng.flt.frequency.setTargetAtTime((E.dsl?240:380)+nr*(E.dsl?900:1800)*(.55+L*.45),t,.06);
  eng.g.gain.setTargetAtTime((E.dsl?.2:.09)+L*(E.dsl?.18:.1)+nr*.08,t,.06);
  eng.g2.gain.setTargetAtTime((E.dsl?.3:.38)+L*.28+nr*.18+(E.cyl>4?.06:0),t,.06);
  if(engS){ // il suono vero copre la sintesi, che resta solo come corpo sotto
    eng.g.gain.setTargetAtTime(((E.dsl?.2:.09)+L*(E.dsl?.18:.1))*.18,t,.06); eng.g2.gain.setTargetAtTime(((E.dsl?.3:.38)+L*.28)*.22,t,.06);
    const sz=E.cyl>4?.9:E.dsl?1:1.14, rI=clamp(st.rpmR/idle,.75,2.2)*sz, ref=idle*(E.dsl?2.5:3), rL=clamp(st.rpmR/ref,.5,2.1)*sz;
    const x=sstep(idle*1.1,idle*2.4,st.rpmR), gl=Math.min(1,x*.85+L*.55), gi=1-x*.9;
    const I=E.dsl?engS.DI:engS.PI, Ld=E.dsl?engS.DL:engS.PL, O1=E.dsl?engS.PI:engS.DI, O2=E.dsl?engS.PL:engS.DL;
    I.n.playbackRate.setTargetAtTime(rI,t,.05); Ld.n.playbackRate.setTargetAtTime(rL,t,.05);
    I.g.gain.setTargetAtTime(gi*(E.dsl?.75:.6),t,.07); Ld.g.gain.setTargetAtTime(gl*(.35+L*.65)*(E.dsl?.85:.7)+(inp.gas?0:-.0),t,.07); O1.g.gain.setTargetAtTime(0,t,.1); O2.g.gain.setTargetAtTime(0,t,.1);
    engS.lp.frequency.setTargetAtTime(900+nr*2600+L*1500,t,.08); engS.out.gain.setTargetAtTime(.9,t,.1); }
  const tb=E.turbo||own('turbo'); turbo.o.frequency.setTargetAtTime(900+nr*3400,t,.12); turbo.g.gain.setTargetAtTime(tb&&inp.gas?(own('turbo')?.006:.0028)*nr*(.4+L):0,t,.25); if(tb&&st.gasPrev&&!inp.gas&&nr>.55) auBurst(3200,.25,own('turbo')?.12:.05,'highpass',1); st.gasPrev=!!inp.gas;
  { const W=st.winch; AC.win.o.frequency.setTargetAtTime(70+(W?W.load:0)/53000*60,t,.1); auSet(AC.win,W&&W.pull?.08:0); }
  // ruote
  let mudW=0, watW=0, grvW=0, rocW=0; for(let i=0;i<4;i++){ if(!st.contact[i]) continue; const w=st.wsurf[i]; if(isSoft(w)) mudW++; else if(w==='acqua') watW++; else if(w==='roccia') rocW++; else grvW++; }
  const spin=asp+slip*6;
  auSet(suck,mudW?Math.min(.18,.03+spin*.02)*(mudW/4):0);
  auSet(rush,watW||st.inWater>0?Math.min(.3,.04+asp*.05):0);
  auSet(AC.gravel,(grvW+rocW)?Math.min(.05,asp*.005)*((grvW+rocW)/4):0);
  // grani: schiocchi del fango, schizzi d'acqua, sassi che scricchiolano
  grainAcc.mud+=mudW*spin*dt*.9; while(grainAcc.mud>1){ grainAcc.mud--; const f=350+Math.random()*500; auBurst(f,.09+Math.random()*.1,.18+Math.random()*.2,'bandpass',3,f*.45,Math.random()*.03); }
  grainAcc.water+=(watW+(st.inWater>0?2:0))*asp*dt*1.4; while(grainAcc.water>1){ grainAcc.water--; const f=900+Math.random()*1800; auBurst(f,.05+Math.random()*.12,.1+Math.random()*.14,'bandpass',1.2,f*.7,Math.random()*.03); }
  grainAcc.rock+=rocW*asp*dt*1.1; while(grainAcc.rock>1){ grainAcc.rock--; auBurst(180+Math.random()*220,.06,.25,'lowpass',1,null,Math.random()*.02); if(Math.random()<.4) auBurst(2500+Math.random()*2000,.03,.06,'bandpass',4); }
}
function auCamp(dt){ if(!AC) return; const pk=cs&&cs.park; if(engS){ const t=AC.currentTime, E=engSpec(), I=E.dsl?engS.DI:engS.PI; for(const k of ['DI','DL','PI','PL']) engS[k].g.gain.setTargetAtTime(engS[k]===I&&pk?.7:0,t,.15); I.n.playbackRate.setTargetAtTime(1,t,.1); engS.out.gain.setTargetAtTime(pk?.9:0,t,pk?.08:.4); } eng.g.gain.setTargetAtTime(pk?.16:0,AC.currentTime,pk?.08:.4); eng.g2.gain.setTargetAtTime(pk?.34:0,AC.currentTime,pk?.08:.4); if(pk){ eng.src.playbackRate.setTargetAtTime(1.2,AC.currentTime,.1); eng.o1.frequency.setTargetAtTime(30,AC.currentTime,.1); eng.o2.frequency.setTargetAtTime(15,AC.currentTime,.1); } turbo.g.gain.setTargetAtTime(0,AC.currentTime,.1); for(const n of [rush,suck,AC.gravel,AC.win]) auSet(n,0);
  if(!cs) return; auSet(AC.sizz,cs.mini&&cs.mini.cook?.035:0);
  if(cs.lit&&Math.random()<.18) auBurst(2500+Math.random()*2500,.03,.16,'bandpass',3);
  if(cs.lit&&Math.random()<.04) auBurst(180,.25,.12,'lowpass');
  if(cs.night>.55&&Math.random()<.05) auTone(4300,.05,.035,'sine',4100); }

const eur=n=>(n<0?'−':'')+Math.abs(Math.round(n)).toLocaleString('it-IT')+' €';
/* ---------- Campo base in 3D ---------- */
// Attrezzi: si parte col kit base, gli attrezzi migliori allargano la zona buona della barra.
const TOOLS={
  riparo:{amaca:{nome:'amaca',zone:.26,need:3,speed:.85,verbo:'Lega la corda',diff:'facile'},tenda:{nome:'tenda',zone:.32,need:4,speed:.85,verbo:'Monta',diff:'facile'},maggiolina:{nome:'maggiolina',zone:.5,need:2,speed:.85,verbo:'Apri',diff:'facilissimo'}},
  legna:{accetta:{nome:'accetta',zone:.2,need:5,speed:1.0,verbo:'Colpo d\'accetta',diff:'faticoso'},motosega:{nome:'motosega',zone:.42,need:3,speed:.8,verbo:'Taglia',diff:'facile'}},
  fuoco:{acciarino:{nome:'acciarino',zone:.15,need:4,speed:1.1,verbo:'Strofina l\'acciarino',diff:'difficile'},accendino:{nome:'accendino',zone:.26,need:2,speed:.9,verbo:'Accendi',diff:'medio'},accendifuoco:{nome:'accendifuoco',zone:.42,need:1,speed:.75,verbo:'Accendi',diff:'facile'}},
  cena:{brace:{nome:'brace',zone:.2,need:1,speed:.4,verbo:'Togli dal fuoco',diff:'attenzione'},fornelletto:{nome:'fornelletto',zone:.3,need:1,speed:.32,verbo:'Spegni il fornello',diff:'facile'}}
};
let KIT={riparo:'amaca',legna:'accetta',fuoco:'acciarino',cena:'brace'};
const kitNow=()=>({riparo:own('maggiolina')?'maggiolina':own('tenda')?'tenda':'amaca',legna:own('motosega')?'motosega':'accetta',fuoco:own('accendifuoco')?'accendifuoco':own('accendino')?'accendino':'acciarino',cena:own('fornelletto')?'fornelletto':'brace'});
const tool=k=>TOOLS[k][KIT[k]];
const SHELTER={amaca:{txt:'Monta l\'amaca',sub:'vai ai due pini col segno giallo e lega le corde',target:'ham',action:'Lega le corde'},
  tenda:{txt:'Monta la tenda',sub:'vai al segno giallo tra i pini: picchetti, paleria, telo',target:'ham',action:'Monta la tenda'},
  maggiolina:{txt:'Apri la maggiolina',sub:'vai al segno giallo accanto al fuoristrada',target:'car',action:'Apri la maggiolina'}};
let STEPS=[];
const STEPS0=[
  {id:'intro',txt:'Prepariamo il campo base',sub:'tocca il terreno per camminare lì, oppure premi «Vai al segno giallo»'},
  {id:'scarica',txt:'Scarica il fuoristrada',sub:'apri il portellone e porta fuori una cosa alla volta dove c\'è il segno giallo: più sei veloce più guadagni',target:'carry',action:()=>carryAct()},
  {id:'amaca',txt:'Monta l\'amaca',sub:'vai ai due pini col segno giallo e lega le corde',target:'ham',action:'Lega le corde',tool:'riparo'},
  {id:'legna',txt:'Andiamo a fare legna',sub:'avvicinati all\'albero secco',target:'dead',action:'Taglia la legna',tool:'legna'},
  {id:'porta',txt:'Porta la legna al fuoco',sub:'posala nel cerchio di pietre',target:'fire',action:'Posa la legna'},
  {id:'fuoco',txt:'Accendiamo il fuoco',sub:'',target:'fire',action:'Accendi il fuoco',tool:'fuoco'},
  {id:'menu',txt:'Cena con gli amici',sub:'vai al frigo e scegli cosa mangiare e bere',target:'cool',action:'Apri il frigo'},
  {id:'cena',txt:'Prepara la cena',sub:'sulla brace: toglila quando è cotta',target:'fire',action:'Metti sulla brace',tool:'cena'},
  {id:'festa',txt:'Festa!',sub:'scegli la musica e sfida gli amici a chi fa più casino',target:'fire',action:'Metti la musica'},
  {id:'dormi',txt:'A nanna',sub:'adesso arriva a letto… se ci riesci',target:'fire',action:'Vai a dormire'}
];
let cs=null;
const campGroup=new THREE.Group(); scene.add(campGroup);
const barkTex=(()=>{ const N=128, c=document.createElement('canvas'); c.width=c.height=N; const g=c.getContext('2d'), R=rng(77); g.fillStyle='#8a8a8a'; g.fillRect(0,0,N,N);
  for(let i=0;i<70;i++){ const x=R()*N, w=1+R()*4; g.fillStyle=`rgba(${R()<.6?20:220},${R()<.6?18:210},${R()<.6?15:200},${.12+R()*.25})`; g.fillRect(x,0,w,N); }
  for(let i=0;i<260;i++){ g.fillStyle=`rgba(0,0,0,${R()*.25})`; g.fillRect(R()*N,R()*N,1+R()*3,3+R()*14); }
  const t=new THREE.CanvasTexture(c); t.wrapS=t.wrapT=THREE.RepeatWrapping; t.repeat.set(2,1); t.colorSpace=THREE.SRGBColorSpace; return t; })();
const flameTex=(()=>{ const W=64,H=128, c=document.createElement('canvas'); c.width=W; c.height=H; const g=c.getContext('2d');
  const gr=g.createRadialGradient(W/2,H*.78,2,W/2,H*.62,H*.6); gr.addColorStop(0,'rgba(255,250,215,1)'); gr.addColorStop(.25,'rgba(255,214,90,.95)'); gr.addColorStop(.55,'rgba(255,120,30,.7)'); gr.addColorStop(1,'rgba(200,40,0,0)');
  g.fillStyle=gr; g.beginPath(); g.moveTo(W/2,2); g.bezierCurveTo(W*.95,H*.45,W*.98,H*.8,W/2,H-2); g.bezierCurveTo(W*.02,H*.8,W*.05,H*.45,W/2,2); g.fill();
  const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; return t; })();
const MATS={stone:new THREE.MeshStandardMaterial({color:0x8d877c,roughness:.9,flatShading:true}),log:new THREE.MeshStandardMaterial({color:0x8a6a4c,roughness:.95,map:barkTex,bumpMap:barkTex,bumpScale:1.2}),
  cut:new THREE.MeshStandardMaterial({color:0xc79a62,roughness:.9}),bark:new THREE.MeshStandardMaterial({color:0x7a6654,roughness:1,map:barkTex,bumpMap:barkTex,bumpScale:1.5}),pine:new THREE.MeshStandardMaterial({color:0x2c5428,roughness:.9,flatShading:true}),
  rope:new THREE.LineBasicMaterial({color:0xd8c08a}),fabric:new THREE.MeshStandardMaterial({color:0xd0602a,roughness:.8,side:THREE.DoubleSide}),
  mark:new THREE.MeshBasicMaterial({color:0xf2d24b,transparent:true,opacity:.8,side:THREE.DoubleSide,depthWrite:false}),
  flame1:new THREE.MeshBasicMaterial({color:0xff7a1e,transparent:true,opacity:.9,blending:THREE.AdditiveBlending,depthWrite:false}),
  flame2:new THREE.MeshBasicMaterial({color:0xffd25a,transparent:true,opacity:.9,blending:THREE.AdditiveBlending,depthWrite:false})};
// omino
// tessuti: trama leggera per non sembrare plastica
const FABT={}; function fabTex(kind){ if(FABT[kind]) return FABT[kind]; const N=128, c=document.createElement('canvas'); c.width=c.height=N; const g=c.getContext('2d'), R=rng(kind.length*13+7);
  g.fillStyle='#d8d8d8'; g.fillRect(0,0,N,N);
  if(kind==='denim'){ for(let y=0;y<N;y+=2){ g.fillStyle=`rgba(255,255,255,${.05+R()*.08})`; g.fillRect(0,y,N,1); } for(let i=0;i<900;i++){ g.fillStyle=`rgba(${R()<.5?0:255},${R()<.5?0:255},255,${R()*.12})`; g.fillRect(R()*N,R()*N,1+R()*3,1); } for(let x=-N;x<N;x+=3){ g.strokeStyle='rgba(0,0,0,.07)'; g.beginPath(); g.moveTo(x,0); g.lineTo(x+N,N); g.stroke(); } }
  else if(kind==='skin'){ g.fillStyle='#e6e6e6'; g.fillRect(0,0,N,N); for(let i=0;i<500;i++){ g.fillStyle=`rgba(${R()<.5?120:255},90,80,${R()*.06})`; g.beginPath(); g.arc(R()*N,R()*N,R()*3,0,7); g.fill(); } }
  else { for(let i=0;i<1400;i++){ const v=R()<.5?0:255; g.fillStyle=`rgba(${v},${v},${v},${R()*.1})`; g.fillRect(R()*N,R()*N,1+R()*2,1+R()*2); } for(let y=0;y<N;y+=4){ g.fillStyle='rgba(0,0,0,.05)'; g.fillRect(0,y,N,1); } for(let x=0;x<N;x+=4){ g.fillStyle='rgba(255,255,255,.04)'; g.fillRect(x,0,1,N); } }
  const t=new THREE.CanvasTexture(c); t.wrapS=t.wrapT=THREE.RepeatWrapping; t.repeat.set(3,3); t.colorSpace=THREE.SRGBColorSpace; return FABT[kind]=t; }
const MANLOOK={ gabbah:{jacket:0xb33a26,pants:'cargo',hat:'beanie',hatC:0xe9c63a,beard:'full',hair:0x3a2618,skin:0xd9a47e,pack:true},
  Purcello:{pants:'denim',hat:'cap',beard:'full',hair:0x2a1c12,skin:0xd6a07a,glasses:false},
  Mirco:{pants:'cargo',hat:'beanie',beard:'goatee',hair:0x1c1410,skin:0xd09a72,glasses:true},
  Costa:{pants:'denim',hat:'bucket',beard:'stubble',hair:0x4a3020,skin:0xe2b08a} };
function makeMan(o={}){
  const L0=Object.assign({},MANLOOK[o.who||'gabbah']||MANLOOK.gabbah); if(o.jacket!=null) L0.jacket=o.jacket; if(o.hat!=null) L0.hatC=o.hat;
  const m=new THREE.Group();
  const mat=(c,r=.85,tex)=>new THREE.MeshStandardMaterial({color:c,roughness:r,map:tex?fabTex(tex):null,bumpMap:tex&&tex!=='skin'?fabTex(tex):null,bumpScale:tex?.6:0});
  const jc=new THREE.Color(L0.jacket||0xc0482e);
  const jacket=mat(jc,.82,'canvas'), dark=mat(jc.clone().multiplyScalar(.55),.8,'canvas'), pants=L0.pants==='denim'?mat(0x3d4f6c,.88,'denim'):mat(0x5a5b3e,.9,'canvas'),
    skin=mat(L0.skin||0xe2b08a,.62,'skin'), hatM=mat(L0.hatC||0xe9c63a,.95,'canvas'), boot=mat(0x4a3424,.55), sole=mat(0x1b1612,.9), hairM=mat(L0.hair||0x3a2618,1), eyeW=mat(0xf2efe8,.3), eyeD=mat(0x1a1410,.2), shirt=mat(0x2b2b2b,.9,'canvas'), metal=new THREE.MeshStandardMaterial({color:0x9aa0a4,metalness:.8,roughness:.35});
  // pezzi accumulati e uniti per gruppo+materiale (meno draw call)
  const B=new Map(); const put=(grp,geo,mt,x,y,z,rx=0,ry=0,rz=0,sx=1,sy=1,sz=1)=>{ const M=new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz)),new THREE.Vector3(sx,sy,sz)); const g=geo.clone().applyMatrix4(M); for(const k of Object.keys(g.attributes)) if(!['position','normal','uv'].includes(k)) g.deleteAttribute(k); if(!g.attributes.uv) g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(g.attributes.position.count*2),2)); const key=grp.uuid+'|'+mt.uuid; if(!B.has(key)) B.set(key,{grp,mt,gs:[]}); B.get(key).gs.push(g.index?g.toNonIndexed():g); };
  const cap=(r,l,s=10)=>new THREE.CapsuleGeometry(r,l,4,s), sph=(r,w=14,h=10,...a)=>new THREE.SphereGeometry(r,w,h,...a), cyl=(a,b,h,s=12)=>new THREE.CylinderGeometry(a,b,h,s), box=(a,b,c)=>new THREE.BoxGeometry(a,b,c), tor=(r,t,s=8,q=20)=>new THREE.TorusGeometry(r,t,s,q);
  const hips=new THREE.Group(); hips.position.y=.95; m.add(hips);
  // gambe con ginocchio
  const leg=x=>{ const g=new THREE.Group(); g.position.set(x,0,0); hips.add(g); put(g,cap(.09,.3),pants,0,-.22,0);
    const kn=new THREE.Group(); kn.position.y=-.45; g.add(kn); put(kn,cap(.074,.28),pants,0,-.18,0); put(kn,cyl(.083,.08,.06),pants,0,-.33,0);
    put(kn,cap(.07,.17),boot,0,-.42,-.05,Math.PI/2,0,0,1.08,1,.9); put(kn,cyl(.08,.082,.12),boot,0,-.4,0); put(kn,box(.15,.035,.31),sole,0,-.475,-.05);
    g.userData.kn=kn; return g; };
  const L=leg(-.1), Rr=leg(.1);
  // busto
  put(hips,cap(.165,.12),pants,0,.04,0,0,0,Math.PI/2,1,1.25,.78); put(hips,tor(.158,.022,6,22),sole,0,.1,0,Math.PI/2,0,0,1.02,.74,1); put(hips,box(.07,.05,.02),metal,0,.1,-.125);
  put(hips,cap(.19,.2),jacket,0,.39,0,0,0,0,1.12,1,.7); put(hips,cyl(.2,.19,.08,16),dark,0,.19,0,0,0,0,1.1,1,.72);
  for(const sx of [-1,1]) put(hips,sph(.088),jacket,sx*.235,.53,0,0,0,0,1,.9,.95);
  put(hips,box(.012,.36,.012),dark,0,.4,-.136); put(hips,box(.11,.09,.02),dark,-.09,.32,-.138); put(hips,box(.11,.09,.02),dark,.09,.32,-.138);
  put(hips,tor(.075,.03,8,16),dark,0,.63,0,Math.PI/2,0,0,1.25,1,1); put(hips,cyl(.07,.06,.05,10),shirt,0,.62,-.02);
  put(hips,cyl(.052,.058,.1,10),skin,0,.68,0);
  // braccia
  const arm=x=>{ const g=new THREE.Group(); g.position.set(x,.56,0); hips.add(g); const sd=Math.sign(x);
    put(g,cap(.067,.24),jacket,sd*.012,-.18,0); put(g,cap(.06,.22),jacket,sd*.018,-.43,-.01); put(g,cyl(.064,.062,.05),dark,sd*.018,-.55,-.01);
    put(g,sph(.05,10,8),skin,sd*.018,-.615,-.01,0,0,0,.78,1.12,.95); put(g,cap(.016,.04,6),skin,sd*.005,-.6,-.045,.6,0,0); return g; };
  const AL=arm(-.255), AR=arm(.255);
  // testa
  const H=new THREE.Group(); H.position.set(0,.81,0); hips.add(H);
  put(H,sph(.112,20,16),skin,0,0,0,0,0,0,.9,1.06,1); put(H,sph(.08,16,12),skin,0,-.065,-.025,0,0,0,1,.85,1);
  for(const sx of [-1,1]){ put(H,sph(.03,10,8),skin,sx*.1,-.005,.005,0,0,0,.45,1,.8); put(H,sph(.017,10,8),eyeW,sx*.038,.015,-.093); put(H,sph(.009,8,6),eyeD,sx*.038,.015,-.107); put(H,box(.045,.011,.012),hairM,sx*.04,.045,-.098,0,0,-sx*.12); }
  put(H,cap(.017,.04,8),skin,0,-.012,-.112,-.35,0,0); put(H,box(.045,.008,.01),mat(0x8a4a3a,.6),0,-.065,-.101);
  const bd=L0.beard;
  if(bd==='full'){ put(H,sph(.095,16,12,),hairM,0,-.07,-.022,0,0,0,1.02,.95,1); put(H,box(.07,.016,.02),hairM,0,-.045,-.105); }
  else if(bd==='goatee'){ put(H,sph(.04,12,8),hairM,0,-.11,-.075,0,0,0,1,1.3,.8); put(H,box(.06,.014,.018),hairM,0,-.045,-.104); }
  else if(bd==='stubble'){ put(H,sph(.083,16,12),mat(new THREE.Color(L0.hair||0x3a2618).lerp(new THREE.Color(L0.skin||0xe2b08a),.55),1),0,-.068,-.022,0,0,0,1,.86,1); }
  // capelli e cappello
  put(H,sph(.116,18,10,0,Math.PI*2,0,Math.PI*.55),hairM,0,.012,.008,0,0,0,.93,1.04,1.02);
  if(L0.hat==='beanie'){ put(H,sph(.124,18,10,0,Math.PI*2,0,Math.PI/2),hatM,0,.03,.005,0,0,0,.95,1.05,1.02); put(H,tor(.113,.022,8,22),hatM,0,.035,.005,Math.PI/2,0,0,.95,1.03,1); put(H,sph(.035,10,8),hatM,0,.165,.005); }
  else if(L0.hat==='cap'){ put(H,sph(.12,18,10,0,Math.PI*2,0,Math.PI/2),hatM,0,.035,.005,0,0,0,.95,.9,1.02); put(H,box(.15,.012,.11),hatM,0,.04,-.135,.12,0,0); }
  else if(L0.hat==='bucket'){ put(H,sph(.12,18,10,0,Math.PI*2,0,Math.PI/2),hatM,0,.035,.005,0,0,0,.95,1,1.02); put(H,cyl(.17,.17,.012,20),hatM,0,.035,.005,.06,0,0); }
  if(L0.glasses){ for(const sx of [-1,1]) put(H,box(.05,.028,.01),eyeD,sx*.038,.015,-.112); put(H,box(.03,.008,.01),eyeD,0,.02,-.113); }
  if(L0.pack){ put(hips,cap(.13,.18),mat(0x34503f,.85,'canvas'),0,.38,.17,0,0,0,1.1,1,.55); put(hips,box(.03,.42,.03),sole,-.12,.42,.07,.25,0,0); put(hips,box(.03,.42,.03),sole,.12,.42,.07,.25,0,0); }
  for(const {grp,mt,gs} of B.values()){ const g=mergeGeometries(gs,false); const me=new THREE.Mesh(g,mt); me.castShadow=true; grp.add(me); }
  // ginocchia piegate in automatico (seduti, camminata)
  const legMesh=L.children.find(c=>c.isMesh); if(legMesh) legMesh.onBeforeRender=()=>{ for(const lg of [L,Rr]){ const a=lg.rotation.x; lg.userData.kn.rotation.x=a>.3?-Math.min(a,(a-.3)*1.3):a<0?a*.85:0; } };
  // attrezzi in mano destra
  const axe=new THREE.Group(); const hd=new THREE.Mesh(new THREE.CylinderGeometry(.022,.026,.62,8),MATS.log); hd.position.y=-.3; const bl=new THREE.Mesh(new THREE.BoxGeometry(.04,.14,.22),new THREE.MeshStandardMaterial({color:0x9aa3a8,metalness:.7,roughness:.35})); bl.position.set(0,-.58,-.1); axe.add(hd,bl); axe.position.set(.02,-.62,0); axe.rotation.x=Math.PI/2; AR.add(axe); axe.visible=false;
  const saw=new THREE.Group(); { const body=new THREE.Mesh(new THREE.BoxGeometry(.13,.15,.28),new THREE.MeshStandardMaterial({color:0xe8692a,roughness:.55})); const bar=new THREE.Mesh(new THREE.BoxGeometry(.02,.06,.46),new THREE.MeshStandardMaterial({color:0xb8bec2,metalness:.7,roughness:.3})); bar.position.set(0,-.02,-.34); const h2=new THREE.Mesh(new THREE.TorusGeometry(.07,.012,5,12,Math.PI),new THREE.MeshStandardMaterial({color:0x222222})); h2.position.set(0,.08,0); saw.add(body,bar,h2); }
  saw.position.set(.02,-.66,-.05); AR.add(saw); saw.visible=false;
  const logs=new THREE.Group(); for(let i=0;i<3;i++){ const c=new THREE.Mesh(new THREE.CylinderGeometry(.08,.08,.7,8),MATS.log); c.rotation.z=Math.PI/2; c.position.set(0,.05+i*.15,-.32); c.castShadow=true; logs.add(c); } logs.position.y=.15; hips.add(logs); logs.visible=false;
  m.userData={hips,L,R:Rr,AL,AR,axe,saw,logs,head:H};
  m.visible=false; if(!o.noScene) scene.add(m); return m;
}
const man=makeMan();
function pine(x,z,h){ const g=new THREE.Group(); const y=height(x,z); const tr=new THREE.Mesh(new THREE.CylinderGeometry(.16,.24,h*.35,7),MATS.bark); tr.position.y=h*.17; const c1=new THREE.Mesh(new THREE.ConeGeometry(1.5,h*.6,8),MATS.pine); c1.position.y=h*.5; const c2=new THREE.Mesh(new THREE.ConeGeometry(1.1,h*.45,8),MATS.pine); c2.position.y=h*.78; for(const o of [tr,c1,c2]){ o.castShadow=true; g.add(o); } g.position.set(x,y-.1,z); campGroup.add(g); return g; }
function marker(){ const g=new THREE.Group();
  const ring=new THREE.Mesh(new THREE.RingGeometry(1.5,2,40),new THREE.MeshBasicMaterial({color:0xffd23a,transparent:true,opacity:.9,side:THREE.DoubleSide,depthWrite:false})); ring.rotation.x=-Math.PI/2; ring.position.y=.06;
  const disc=new THREE.Mesh(new THREE.CircleGeometry(1.5,40),new THREE.MeshBasicMaterial({color:0xffd23a,transparent:true,opacity:.18,side:THREE.DoubleSide,depthWrite:false})); disc.rotation.x=-Math.PI/2; disc.position.y=.05;
  const beam=new THREE.Mesh(new THREE.CylinderGeometry(.55,1.5,14,24,1,true),new THREE.MeshBasicMaterial({color:0xffe27a,transparent:true,opacity:.16,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,depthWrite:false})); beam.position.y=7;
  const ar=new THREE.Mesh(new THREE.ConeGeometry(.5,1.1,16),new THREE.MeshBasicMaterial({color:0xffd23a,depthTest:false,transparent:true})); ar.rotation.x=Math.PI; ar.position.y=3.4; ar.renderOrder=10;
  g.add(ring,disc,beam,ar); g.userData={ar,ring,beam}; campGroup.add(g); return g; }
function markerOld(){ const g=new THREE.Group(); const ring=new THREE.Mesh(new THREE.RingGeometry(1.2,1.45,32),MATS.mark); ring.rotation.x=-Math.PI/2; const ar=new THREE.Mesh(new THREE.ConeGeometry(.28,.6,12),MATS.mark); ar.rotation.x=Math.PI; ar.position.y=2.6; g.add(ring,ar); g.userData.ar=ar; campGroup.add(g); return g; }
function tapFx(p){ const g=new THREE.Mesh(new THREE.RingGeometry(.3,.45,24),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.9,side:THREE.DoubleSide,depthWrite:false})); g.rotation.x=-Math.PI/2; g.position.set(p.x,p.y+.05,p.z); campGroup.add(g); let t=0; const k=setInterval(()=>{ t+=.05; g.scale.setScalar(1+t*2); g.material.opacity=Math.max(0,.9-t*1.6); if(t>.6){ clearInterval(k); campGroup.remove(g); } },50); }
/* ---------- Serata con gli amici: menu, musica, gara di casino, rientro barcollando ---------- */
const FOODS=[{id:'salsiccia',n:'Salsiccia',pl:'salsicce',ic:'🌭',speed:.4,zone:.2,txt:'la regina della brace'},{id:'pancetta',n:'Pancetta',pl:'pancetta',ic:'🥓',speed:.55,zone:.17,txt:'cuoce in un attimo: occhio!'},
  {id:'costine',n:'Costine',pl:'costine',ic:'🍖',speed:.3,zone:.22,txt:'lente ma perdonano'},{id:'trote',n:'Trote di Costa',pl:'trote',ic:'🐟',speed:.36,zone:.2,txt:'le ha portate Costa, ovviamente'},
  {id:'castagne',n:'Castagne',pl:'castagne',ic:'🌰',speed:.33,zone:.24,txt:'caldarroste nella padella bucata: saltano se esageri'},{id:'patatine',n:'Patate fritte',pl:'patate fritte',ic:'🍟',speed:.5,zone:.16,txt:'nella padella con l\'olio bollente: dorate, non nere'}];
const DRINKS=[{id:'birra',n:'Birra',ic:'🍺',alc:.1,txt:'+6 punti a sorso · si barcolla poco'},{id:'vino',n:'Vino rosso',ic:'🍷',alc:.14,txt:'+7 punti · si barcolla un po\''},{id:'bianco',n:'Vino bianco',ic:'🥂',alc:.13,txt:'+7 punti · fresco, scende che è un piacere'},{id:'spritz',n:'Spritz',ic:'🍹',alc:.11,txt:'+6 punti · aperitivo in vetta'},{id:'prosecco',n:'Prosecco',ic:'🍾',alc:.12,txt:'+7 punti · si stappa per festeggiare la vetta'},{id:'grappa',n:'Grappa',ic:'🥃',alc:.22,txt:'+9 punti · a letto a zig zag'},{id:'acqua',n:'Acqua',ic:'💧',alc:0,txt:'+2 punti · torni dritto'}];
const FRIENDS=[{n:'Purcello',jacket:0x2f4f7a,hat:0x1c1c1c,car:0x1f4f6a,rate:3.1},{n:'Linus',jacket:0x1b1c1e,hat:0x1c1c1c,car:0x3f6a34,rate:2.7},{n:'Costa',jacket:0xd8b02a,hat:0x2a5aa0,car:null,rate:2.9}];
const clk=()=>AC?AC.currentTime:performance.now()/1000;
// sintetizzatore della festa: batteria vera, basso, chitarre distorte, fisarmonica, ottoni, riverbero
let MUS=null;
const mo=()=>MUS.out;
function env(g,t,a,v,d){ g.gain.setValueAtTime(.0001,t); g.gain.exponentialRampToValueAtTime(v,t+a); g.gain.exponentialRampToValueAtTime(.0001,t+a+d); }
function nOsc(t,f,d,vol,type,cut,f2,q,dest){ if(!AC) return; const o=AC.createOscillator(), g=AC.createGain(); o.type=type||'sine'; o.frequency.setValueAtTime(f,t); if(f2) o.frequency.exponentialRampToValueAtTime(f2,t+d*.6);
  let n=o; if(cut){ const fl=AC.createBiquadFilter(); fl.type='lowpass'; fl.frequency.setValueAtTime(cut,t); fl.Q.value=q||1; o.connect(fl); n=fl; }
  env(g,t,.006,vol,d); n.connect(g); g.connect(dest||mo()); o.start(t); o.stop(t+d+.05); }
function nNoise(t,f,d,vol,type,q,dest){ if(!AC) return; const s=AC.createBufferSource(), fl=AC.createBiquadFilter(), g=AC.createGain(); s.buffer=AC.noise; fl.type=type; fl.frequency.value=f; fl.Q.value=q||1; env(g,t,.002,vol,d); s.connect(fl); fl.connect(g); g.connect(dest||mo()); s.start(t,Math.random()); s.stop(t+d+.05); }
const kick=(t,v=1)=>{ nOsc(t,160,.32,1.1*v,'sine',0,44); nNoise(t,3000,.012,.25*v,'highpass'); };
const snare=(t,v=1)=>{ nNoise(t,2200,.2,.5*v,'bandpass',.7); nOsc(t,200,.09,.35*v,'triangle',0,140); nNoise(t,6000,.12,.18*v,'highpass',.5,MUS.rev); };
const hat=(t,v=1,open)=>nNoise(t,8500,open?.22:.035,(open?.13:.15)*v,'highpass',1);
const clap=t=>{ for(const k of [0,.011,.022,.033]) nNoise(t+k,1400,k<.03?.03:.15,.32,'bandpass',1.6); nNoise(t+.03,1400,.3,.12,'bandpass',1.2,MUS.rev); };
// chitarra distorta: quinta e ottava dentro una saturazione
function power(t,f,d,v=1){ const g=AC.createGain(); env(g,t,.004,.16*v,d); g.connect(MUS.dist); for(const k of [1,1.5,2]){ for(const dt of [0,.003]){ const o=AC.createOscillator(); o.type='sawtooth'; o.frequency.value=f*k*(1+dt); o.connect(g); o.start(t); o.stop(t+d+.05); } } }
// fisarmonica: due quadre stonate di poco con vibrato
function accord(t,f,d,v=1){ const g=AC.createGain(); env(g,t,.02,.055*v,d); const fl=AC.createBiquadFilter(); fl.type='lowpass'; fl.frequency.value=2600; fl.connect(g); g.connect(mo()); const lf=AC.createOscillator(), lg=AC.createGain(); lf.frequency.value=6; lg.gain.value=f*.006; lf.connect(lg);
  for(const dt of [0,.007]){ const o=AC.createOscillator(); o.type='square'; o.frequency.value=f*(1+dt); lg.connect(o.frequency); o.connect(fl); o.start(t); o.stop(t+d+.05); } lf.start(t); lf.stop(t+d+.05); }
// ottone: dente di sega con filtro che si apre e chiude
function brass(t,f,d,v=1){ const g=AC.createGain(); env(g,t,.03,.12*v,d); const fl=AC.createBiquadFilter(); fl.type='lowpass'; fl.Q.value=2; fl.frequency.setValueAtTime(500,t); fl.frequency.exponentialRampToValueAtTime(3200,t+.05); fl.frequency.exponentialRampToValueAtTime(900,t+d); fl.connect(g); g.connect(mo()); const s=AC.createGain(); s.gain.value=.25; g.connect(s); s.connect(MUS.rev);
  for(const dt of [0,.004,-.004]){ const o=AC.createOscillator(); o.type='sawtooth'; o.frequency.value=f*(1+dt); o.connect(fl); o.start(t); o.stop(t+d+.05); } }
function bass(t,f,d,v=1,cut=500,q=1){ nOsc(t,f,d,.42*v,'sawtooth',cut,0,q); nOsc(t,f/2,d,.3*v,'sine'); }
let TK=0; const N=(m)=>440*Math.pow(2,(m+TK-69)/12);
// arrangiamenti: ogni passo è una sedicesima (o un ottavo nel liscio)
const SONGS={
 rock:{bpm:132,sub:4,bar:16, ch:[40,36,43,38],
  play(st_,bar,t){ const r=N(this.ch[bar%4]);
   if([0,6,8,10].includes(st_)) kick(t); if(st_===4||st_===12) snare(t); hat(t,st_%4===2?1:.55,st_===14);
   if(st_%2===0) power(t,r,st_%8===0?.38:.12,st_%8===0?1.2:.8);
   if(st_%2===0) bass(t,r,.16,1,380);
   const hook=[76,null,74,76,null,79,null,76, 74,null,71,null,74,null,71,69]; const m=hook[st_]; if(bar%4>=2&&m) nOsc(t,N(m),.18,.07,'sawtooth',2600,0,2,MUS.dist); }},
 techno:{bpm:130,sub:4,bar:16,
  play(st_,bar,t){ if(st_%4===0) kick(t,1.2); if(st_%4===2) hat(t,1,true); else hat(t,.4); if(st_===4||st_===12) clap(t);
   const seq=[33,33,45,33,36,33,43,33,33,45,33,40,33,36,45,43]; const cut=300+1800*(.5+.5*Math.sin((bar*16+st_)*.05)); bass(t,N(seq[st_]),.13,.9,cut,14);
   if(bar%2===1&&(st_===6||st_===14)) for(const m of [57,60,64]) nOsc(t,N(m),.22,.05,'sawtooth',1800,0,1,MUS.rev); }},
 liscio:{bpm:176,sub:2,bar:6, ch:[[48,52,55],[53,57,60],[55,59,62],[48,52,55]],
  play(st_,bar,t){ const c=this.ch[bar%4];
   if(st_===0){ bass(t,N(c[0]-12),.3,1.1,600); kick(t,.5); } if(st_===2||st_===4){ for(const m of c) accord(t,N(m+12),.16,.9); hat(t,.4); }
   const run=[0,1,2,1,2,0]; accord(t,N(c[run[st_]]+24+(bar%2&&st_>3?2:0)),.16,1.3); }},
 balcan:{bpm:150,sub:4,bar:8, ch:[45,45,40,45],
  play(st_,bar,t){ const r=N(this.ch[bar%4]);
   if(st_===0||st_===4){ kick(t); nOsc(t,st_===0?r/2:r*.75,.22,.5,'triangle'); } if(st_===2||st_===6){ snare(t,.7); for(const k of [1,1.19,1.5]) brass(t,r*2*k,.1,.45); }
   if(st_%2===1) hat(t,.5);
   const mel=[[69,null,70,null,73,null,74,73],[74,null,73,null,70,null,69,null],[64,null,65,null,68,null,69,68],[69,70,73,74,76,74,73,70]][bar%4]; const m=mel[st_]; if(m) brass(t,N(m+12),.13,1.1); }},
 // --- musiche dei tracciati e nuove della festa ---
 country:{bpm:118,sub:4,bar:16, ch:[43,48,43,50],
  play(st_,bar,t){ const r=this.ch[bar%4]; if(st_===0||st_===8) kick(t,.8); if(st_===4||st_===12) snare(t,.55); if(st_%2===0) hat(t,.35);
   if(st_%4===0) bass(t,N(r-12+(st_===8?7:0)),.25,.9,700);
   const arp=[0,7,12,16,12,7,4,7]; nOsc(t,N(r+12+arp[st_%8]),.18,.07,'triangle',3800);
   const mel=[[67,null,69,71,null,74,null,71,69,null,67,null,64,null,67,null],[72,null,71,69,null,67,null,64,62,null,64,67,null,null,null,null]][(bar>>1)%2]; const m=mel[st_]; if(m&&bar%4>=2) nOsc(t,N(m+12),.25,.06,'square',2400); }},
 stoner:{bpm:96,sub:4,bar:16, ch:[40,40,43,38],
  play(st_,bar,t){ const r=N(this.ch[bar%4]); if([0,3,8,11].includes(st_)) kick(t,1.1); if(st_===4||st_===12) snare(t,.9); if(st_%2===0) hat(t,.45,st_===14);
   const rif=[1,0,0,1,0,1,0,0,1,0,1,0,0,1,1,0]; if(rif[st_]) power(t,st_>=13?r*1.19:r,.3,1.2); if(st_%4===0) bass(t,r/2,.4,1.1,300); }},
 marcia:{bpm:112,sub:4,bar:16, ch:[46,46,41,46],
  play(st_,bar,t){ const r=this.ch[bar%4]; if(st_===0||st_===8) kick(t,1); snare(t,st_%4===0?.6:st_%2===0?.25:.12);
   if(st_%4===0) bass(t,N(r-12),.3,1,500);
   const mel=[70,null,null,70,72,null,74,null,75,null,74,null,72,null,70,null]; const m=mel[st_]; if(m&&bar%2===0) brass(t,N(m),.22,.9); if(bar%2===1&&st_%8===0) for(const k of [0,4,7]) brass(t,N(r+12+k),.4,.5); }},
 synth:{bpm:100,sub:4,bar:16, ch:[45,41,48,43],
  play(st_,bar,t){ const r=this.ch[bar%4]; if(st_%4===0) kick(t,.8); if(st_===4||st_===12) clap(t); hat(t,st_%2?.25:.15);
   bass(t,N(r-12),.12,.7,500+400*Math.sin(bar*.7),6);
   const arp=[0,7,12,15,19,15,12,7]; nOsc(t,N(r+24+arp[st_%8]),.15,.045,'sawtooth',2600,0,1,MUS.rev);
   if(st_===0) for(const k of [0,3,7]) nOsc(t,N(r+12+k),1.9,.03,'sawtooth',1200,0,1,MUS.rev); }},
 epic:{bpm:88,sub:4,bar:16, ch:[38,34,41,36],
  play(st_,bar,t){ const r=this.ch[bar%4]; if(st_===0||st_===6||st_===10) kick(t,1.2); if(st_===8) snare(t,1); if(st_%4===2) nOsc(t,90,.3,.4,'sine',0,60);
   if(st_===0) for(const k of [0,7,12,15]) accord(t,N(r+12+k),2.4,.7);
   const mel=[74,null,null,null,77,null,76,null,74,null,72,null,69,null,null,null]; const m=mel[st_]; if(m&&bar%4>=1) brass(t,N(m),.5,1); if(st_%4===0) bass(t,N(r-12),.5,1,300); }},
 polka:{bpm:124,sub:2,bar:8, ch:[[48,52,55],[43,47,50],[48,52,55],[53,57,60]],
  play(st_,bar,t){ const c=this.ch[bar%4]; if(st_%2===0){ bass(t,N(c[0]-12+(st_===4?7:0)),.2,1,600); kick(t,.6); } else { for(const m of c) accord(t,N(m+12),.12,.9); hat(t,.3); }
   const mel=[76,74,72,74,76,76,76,null]; const m=mel[st_]; if(m&&bar%2===0) accord(t,N(m+(bar%4===2?-2:0)),.2,1.4); }},
 disco:{bpm:122,sub:4,bar:16, ch:[45,50,43,48],
  play(st_,bar,t){ const r=this.ch[bar%4]; if(st_%4===0) kick(t,1.1); if(st_%4===2) hat(t,1,true); else hat(t,.35); if(st_===4||st_===12){ snare(t,.6); clap(t); }
   bass(t,N(r-12+(st_%2?12:0)),.1,.9,900);
   if(st_%8===4) for(const k of [0,3,7,10]) nOsc(t,N(r+12+k),.12,.04,'sawtooth',3000);
   const mel=[76,null,74,null,72,null,74,76,null,79,null,76,74,null,72,null]; const m=mel[st_]; if(m&&bar%4>=2) nOsc(t,N(m),.18,.06,'square',3200,0,1,MUS.rev); }},
 punk:{bpm:180,sub:2,bar:8, ch:[40,45,47,45],
  play(st_,bar,t){ const r=N(this.ch[bar%4]); if(st_%2===0) kick(t,1); else snare(t,.9); hat(t,.6); power(t,r,.14,1.1); if(st_%2===0) bass(t,r/2,.14,1,500); }},
 reggae:{bpm:76,sub:4,bar:16, ch:[45,50,45,52],
  play(st_,bar,t){ const r=this.ch[bar%4]; if(st_===8) { kick(t,1); snare(t,.5); } if(st_%2===1) hat(t,.3);
   if(st_===4||st_===12) for(const k of [12,16,19]) nOsc(t,N(r+k),.12,.06,'square',2200);
   const bl=[0,null,null,7,null,12,null,null,0,null,10,null,7,null,5,null]; const b=bl[st_]; if(b!=null) bass(t,N(r-12+b),.28,1.1,350); }}
};
const TRACK_SONG={trial:'marcia',colle:'country',bassa:'country',lombardore:'marcia',bandito:'country',mares:'stoner',mombracco:'stoner',neve:'synth',jafferau:'epic',sommelier:'polka'};
const MUSIC=[{id:'v_rock',mp3:'festa_rock',n:'Rock da falò',ic:'🎸',txt:'brano vero · chitarroni e cassa dritta'},{id:'v_folk',mp3:'festa_folk',n:'Tarantella folk',ic:'🪗',txt:'brano vero · fisarmonica e tamburello'},{id:'v_country',mp3:'festa_country',n:'Country',ic:'🤠',txt:'brano vero · banjo e stivali'},{id:'v_dance',mp3:'festa_dance',n:'Dance da festival',ic:'🪩',txt:'brano vero · cassa e synth'},{id:'punk',mp3:'festa_punk',n:'Punk veloce',ic:'🤘',txt:'brano vero · chitarre a mille, si poga'},{id:'polka',mp3:'festa_polka',n:'Polka di montagna',ic:'🏔️',txt:'brano vero · fisarmonica e tuba'},{id:'liscio',mp3:'festa_liscio',n:'Liscio da balera',ic:'🪗',txt:'brano vero · valzer con fisarmonica'},{id:'balcan',mp3:'festa_balcan',n:'Balcanica',ic:'🎺',txt:'brano vero · ottoni e grancassa'},{id:'reggae',mp3:'festa_reggae',n:'Reggae',ic:'🌴',txt:'brano vero · lento e in levare'},{id:'techno',mp3:'festa_techno',n:'Techno da rave',ic:'🔊',txt:'brano vero · cassa dritta e basso acido'},{id:'radio',n:'Radio EDT',ic:'📻',txt:'in diretta · quello che passa adesso'}];
// battiti dei brani veri (ms), ricavati dall'audio: la gara segue la musica vera
const BEATS={"festa_rock":[186,580,969,1353,1788,2241,2688,3140,3587,4046,4487,4946,5387,5840,6281,6734,7181,7628,8081,8533,8975,9427,9868,10315,10762,11215,11662,12115,12562,13009,13456,13903,14350,14797,15244,15691,16132,16579,17026,17479,17926,18367,18814,19261,19708,20149,20596,21037,21484,21931,22378,22819,23266,23713,24160,24602,25049,25490,25937,26378,26825,27272,27713,28154,28601,29048,29495,29936,30383,30824,31266,31713,32160,32601,33048,33495,33936,34383,34830,35271,35712,36153,36589,37036,37477,37918,38359,38801,39242,39683,40130,40565,41006,41453,41895,42330,42777,43212,43659,44095,44536,44977,45418,45859,46301,46742,47183,47624,48065,48506,48953,49389,49830,50271,50712,51148,51589,52030,52471,52912,53354,53789,54230,54671,55113,55548,55995,56430,56871,57313,57754,58195,58630,59072,59513,59948,60389,60830,61272,61707,62142,62584,63025,63460,63896,64337,64778,65219,65660,66101,66537,66972,67413,67855,68284,68719,69155,69590,70026,70461,70896,71332,71773,72208,72644,73079,73520,73956,74391,74826,75262,75697,76132,76568,77003,77439,77874,78303,78745,79174,79610,80045,80480,80916,81351,81786,82216,82646,83075,83511,83946,84381,84817,85246,85687,86117,86552,86988,87423,87853,88294,88729,89159,89594,90030,90465,90900,91330,91765,92201,92636,93071,93507,93936,94378,94807,95242,95672,96107,96543,96978,97408,97843,98278,98714,99143,99579,100008,100438,100873,101309,101738,102168,102603,103039,103468,103903,104333,104763,105198,105628,106057,106487,106916,107346,107781,108211,108646,109070,109500,109929,110359,110788,111218,111647,112077,112506,112936,113366,113801,114225,114660,115084,115513,115943,116373,116796,117232,117661,118091,118520,118950,119380,119809,120233,120657,121092,121516,121945,122369,122805,123228,123658,124087,124517,124947,125376,125806,126235,126659,127089,127518,127948,128377,128807,129236,129666,130096,130525,130949,131379,131802,132232,132661,133091,133521,133956,134380,134809,135239,135663,136086,136516,136940,137375,137805,138234,138658,139088,139517,139947,140370,140806,141230,141659,142083,142512,142942,143372,143801],"festa_folk":[64,505,940,1382,1823,2264,2705,3135,3570,4023,4458,4899,5341,5782,6223,6664,7117,7616,8075,8528,9027,9491,9915,10356,10791,11238,11668,12121,12545,12986,13421,13857,14309,14745,15186,15621,16062,16504,16933,17374,17816,18251,18692,19127,19569,20004,20439,20875,21316,21751,22192,22628,23063,23504,23940,24375,24811,25246,25687,26122,26558,26993,27434,27870,28311,28746,29182,29617,30058,30494,30929,31364,31806,32241,32676,33117,33553,33988,34424,34865,35300,35736,36177,36612,37047,37483,37918,38359,38795,39230,39665,40101,40536,40972,41407,41848,42284,42725,43160,43595,44031,44472,44907,45343,45778,46214,46655,47090,47525,47961,48396,48832,49273,49697,50126,50556,50985,51426,51862,52297,52738,53174,53609,54044,54480,54915,55351,55780,56216,56651,57092,57522,57957,58392,58828,59263,59693,60128,60563,60999,61434,61870,62305,62740,63176,63611,64046,64476,64911,65347,65782,66212,66653,67077,67512,67947,68383,68818,69254,69689,70124,70554,70989,71425,71860,72295,72731,73166,73596,74031,74461,74896,75326,75761,76196,76632,77067,77502,77938,78373,78803,79238,79673,80109,80544,80980,81409,81845,82280,82715,83151,83580,84021,84451,84886,85316,85751,86187,86622,87052,87487,87922,88358,88793,89223,89658,90093,90529,90964,91400,91829,92264,92700,93129,93565,93994,94430,94865,95300,95736,96165,96601,97036,97466,97901,98337,98772,99201,99637,100066,100496,100931,101367,101796,102232,102661,103097,103526,103956,104385,104821,105250,105680,106115,106545,106980,107410,107845,108275,108704,109134,109569,110005,110434,110864,111293,111729,112158,112594,113023,113459,113882,114312,114741,115177,115606,116036,116465,116895,117325,117754,118184,118613,119043,119472,119902,120326,120755,121185,121615,122044,122474,122903,123333,123757,124186,124616,125045,125475,125904,126328,126746,127193,127628,128064,128488,128906,129341,129765,130200,130624,131053,131483,131913,132336,132766,133195,133625,134055,134478,134908,135338,135767,136197,136626,137050,137480,137903,138333,138762,139186,139616,140045,140475,140904,141328,141752,142182,142611],"festa_country":[447,929,1416,1916,2409,2908,3402,3901,4394,4888,5387,5886,6380,6873,7367,7866,8359,8864,9346,9845,10339,10838,11331,11831,12318,12829,13317,13816,14303,14809,15302,15801,16300,16788,17293,17786,18280,18779,19273,19772,20265,20759,21258,21751,22245,22744,23243,23737,24236,24723,25228,25722,26215,26715,27208,27707,28201,28694,29193,29687,30186,30679,31173,31666,32160,32659,33152,33652,34151,34644,35143,35637,36130,36629,37123,37622,38116,38615,39108,39607,40101,40594,41094,41587,42080,42574,43073,43566,44060,44553,45058,45552],"festa_dance":[517,987,1457,1927,2392,2862,3332,3796,4267,4731,5195,5666,6130,6600,7070,7535,7999,8464,8934,9398,9868,10333,10797,11267,11732,12202,12666,13131,13595,14060,14524,14988,15447,15911,16376,16846,17305,17775,18233,18709,19162,19638,20091,20561,21020,21490,21949,22419,22877,23348,23812,24276,24735,25205,25664,26140,26593,27063,27527,27992,28456,28920,29385,29855,30314,30778,31242,31701,32160,32630,33088,33553,34011,34476,34934,35399,35857,36322,36780,37245,37703,38168,38626,39091,39549,40014,40472,40937,41395,41860,42318,42783,43241,43706,44164,44629,45087,45552,46016,46475,46928,47392,47856,48315,48768,49232,49697,50155,50614,51078,51542,52001,52454,52924,53383,53847,54300,54764,55229,55693,56146,56610,57075,57533,57986,58456],"festa_punk":[139,789,1416,2043,2601,3181,3808,4435,5039,5596,6177,6803,7407,7918,8522,9149,9752,10310,10867,11471,12098,12725,13328,13932,14559,15163,15790,16417,17043,17647,18274,18878,19412,19946,20712,21339,21966,22570,23174,23800,24404,25031,25635,26262,26865,27492,28096,28723,29327,29931,30557,31161,31788,32392,32996,33622,34226,34830,35457,36061,36688,37291,37825,38383,38986,39590,40217,40821,41424,42051,42655,43282,43886,44513,45116,45720,46347,46951,47554,48181,48785,49412,50016,50620,51223,51850,52454,53081,53685,54288,54915,55519,56123,56750,57353,57980,58584,59188,59815,60418,61045,61649,62253,62856,63483,64087,64691,65318,65921,66548,67152,67756,68360,68986,69590,70194,70821,71425,72028,72632,73236,73863,74466,75070,75674,76301,76904,77508,78112,78716,79319,79946,80550,81154,81757,82361,82965,83569,84172,84776,85403,86007,86610,87214,87818,88422,89025,89606,90233],"festa_polka":[3947,4458,4969,5480,5991,6502,7012,7523,8011,8545,9033,9543,10054,10565,11076,11587,12074,12585,13096,13607,14118,14629,15139,15650,16161,16672,17183,17694,18181,18692,19203,19714,20225,20735,21246,21757,22245,22756,23266,23777,24288,24799,25310,25821,26331,26842,27353,27841,28352,28862,29373,29884,30395,30906,31417,31927,32438,33065,33692,34203,34714,35225,35736,36246,36757,37245,37756,38266,38777,39288,39799,40310,40821,41332,41842,42330,42841,43352,43862,44373,44884,45395,45883,46417,46928,47415,47926,48437,48948,49459,49969,50480,50991,51502,52013,52500,53011,53522,54033,54544,55055,55565,56076,56564,57075,57585,58096,58607,59118,59629,60140,60651,61161,61649,62160,62671,63181,63692,64203,64714,65225,65736,66247,66734,67245,67756,68267,68778,69288,69799,70310,70821,71332,71819,72330,72841,73352,73863,74374,74884,75395,75906,76417,76904,77415,77926,78437,78948,79459,79970,80480,80991,81502,81990,82500,83011,83522,84033,84544,85055,85566,86076,86587,87098,87609,88097,88607,89118,89629,90140,90651,91162,91672,92183,92694,93182,93693,94203,94714,95225,95736,96247,96758,97245,97756,98267,98778,99289,99799,100310,100821,101332,101843,102330,102841,103352,103863,104374,104885,105395,105906,106417,106928,107439,107950,108437,108948,109459,109970,110481,110991,111502,112013,112501,113012,113522,114033,114544,115055,115566,116077,116587,117098,117586,118120,118608,119118,119629,120140,120651,121162,121673,122183,122694,123182,123693,124204,124714,125225,125736,126247,126758,127269,127779,128290,128778,129289,129800,130310,130821,131332,131843,132354,132865,133375,133863,134374,134885,135396,135906,136417,136928,137439,137950,138437,138948,139459,139970,140481,140992,141502,142013,142524,143012,143523,144033,144544,145055,145566,146077,146588,147098],"festa_liscio":[70,650,1254,1904,2554,3228,3901,4574,5248,5898,6571,7245,7895,8568,9242,9892,10565,11238,11889,12562,13235,13886,14582,15232,15906,16602,17276,17949,18622,19296,19946,20619,21293,21943,22616,23290,23963,24636,25310,25960,26633,27307,27957,28630,29304,29977,30627,31277,31974,32647,33321,33971,34644,35294,35968,36641,37291,37965,38638,39288,39962,40635,41308,41958,42632,43305,43955,44629,45302,45952,46626,47299,47996,48646,49319,49993,50666,51316,51989,52663,53336,53986,54660,55333,55983,56657,57330,58003,58677,59327,59977,60674,61324,61997,62671,63321,63994,64668,65341,65991,66664,67338,67988,68661,69335,69985,70658,71332,72005,72678,73329,74002,74652,75326,75999,76672,77322,77996,78669,79343,80016,80689,81363,82013,82686,83360,84010,84683,85357,86007,86680,87353,88004,88677,89350,90024,90674,91347,92021,92694,93367,94018,94691,95364,96038,96711,97384,98058,98708,99381,100055,100705,101378,102052,102725,103375,104049,104722,105395,106046,106719,107392,108066,108716,109389,110063,110736,111386,112060,112733,113406,114056,114730,115403,116053,116727,117400,118050,118724,119397,120070,120721,121394,122067,122717,123391,124064,124738,125388,126061,126735,127385,128058,128731,129405,130055,130728,131402,132052,132725,133399,134072,134722,135396,136069,136742,137416,138066,138739,139389,140086,140736,141410,142083,142733,143406,144080,144730,145403,146054,146727,147400,148074,148724,149397,150071,150721,151394,152067,152718,153391,154064,154738,155388,156061,156735,157408,158058,158732,159405,160055],"festa_balcan":[70,441,836,1231,1625,2043,2438,2833,3228,3599,3924,4272,4621,5016,5410,5805,6200,6594,7012,7384,7779,8173,8591,8986,9381,9776,10194,10588,10983,11401,11796,12190,12585,12980,13398,13769,14164,14559,14977,15372,15766,16184,16579,16974,17369,17763,18158,18576,18971,19365,19760,20155,20550,20944,21362,21757,22152,22547,22941,23359,23754,24149,24543,24938,25333,25728,26076,26401,26749,27121,27539,27934,28328,28723,29118,29513,29907,30302,30697,31092,31509,31904,32299,32694,33088,33483,33878,34273,34667,35085,35480,35875,36270,36664,37059,37454,37849,38243,38638,39033,39427,39822,40217,40612,41006,41401,41796,42191,42585,42980,43398,43886,44350,44745,45140,45534,45929,46324,46719,47113,47508,47903,48298,48692,49087,49482,49876,50271,50666,51061,51455,51850,52245,52640,53058,53452,53847,54219,54637,55031,55426,55821,56216,56610,57005,57400,57794,58189,58584,58979,59373,59791,60186,60581,60976,61370,61765,62160,62555,62949,63344,63739,64134,64528,64923,65318,65712,66107,66502,66897,67291,67663,68081,68452,68824,69219],"festa_reggae":[1509,2322,3135,3947,4760,5596,6409,7221,8034,8847,9660,10495,11308,12121,12934,13769,14582,15395,16208,17043,17856,18669,19482,20294,21107,21943,22756,23568,24381,25217,26030,26842,27655,28468,29304,30116,30929,31742,32578,33390,34203,35016,35828,36664,37477,38290,39102,39938,40751,41564,42400,43212,44025,44838,45674,46486,47299,48112,48948,49760,50573,51409,52222,53034,53870,54683,55496,56308,57121,57957,58793,59582,60418,61231,62044,62856,63692,64505,65318,66154,66966,67779,68592,69428,70240,71053,71889,72702,73514,74327,75163,75976,76788,77624,78437,79250,80086,80898,81711,82524,83336,84172,84985,85798,86634,87446,88259,89095,89908,90720,91533,92369,93182,93994,94807,95643,96456,97268,98104,98917,99730,100542,101378,102191,103027,103840,104652,105488,106301,107114,107926,108739,109575,110388,111224,112036,112849,113662,114474,115310,116123,116936,117772,118584,119420,120233,121046,121858,122671,123507,124320,125156,125968,126781,127594,128430,129242,130078,130891,131680,132516,133329,134142,134978,135790,136603,137416,138252,139064,139900,140713,141526,142338,143174,143987,144800,145636,146448,147261,148097,148910,149722,150535,151371,152184,152996,153832,154645,155458,156270,157106,157919,158755,159568,160380,161193,162029,162842,163654,164490,165303,166116,166928,167764,168577,169390,170225,171038,171874,172687,173500,174312,175148,175961,176774,177609,178422,179258,180071,180883,181696,182532,183345,184157,184993,185806,186619,187431,188267,189080,189893,190729,191541,192354,193167,194003,194839,195651,196510],"festa_techno":[6455,6896,7361,7802,8266,8707,9149,9613,10054,10495,10960,11424,11865,12307,12771,13189,13607,14025,14466,14907,15348,15813,16254,16695,17160,17601,18065,18506,18971,19412,19853,20317,20759,21223,21664,22129,22570,23034,23475,23917,24381,24822,25287,25728,26192,26633,27074,27539,27980,28444,28909,29443,29907,30348,30813,31254,31718,32160,32601,33065,33506,33971,34412,34876,35318,35759,36223,36664,37129,37570,38034,38475,38917,39381,39822,40287,40728,41192,41633,42075,42493,42910,43328,43770,44211,44652,45116,45558,46022,46463,46928,47369,47833,48274,48715,49180,49621,50085,50527,50991,51432,51873,52338,52779,53220,53685,54126,54590,55031,55472,55937,56378,56842,57284,57725,58120,58538,58932,59327,59768,60209,60674,61115,61556,62020,62462,62926,63367,63808,64273,64714,65178,65620,66084,66525,66966,67431,67872,68313,68778,69219,69683,70124,70565,71030,71471,71912,72377,72818,73259,73723,74165,74606,75070,75511,75976,76417,76858,77322,77764,78205,78669,79110,79575,80016,80457,80922,81363,81804,82268,82709,83151,83615,84056,84497,84962,85403,85867,86309,86773,87214,87655,88097,88561,89002,89466,89908,90349,90813,91254,91696,92160,92601,93042,93507,93948,94389,94854,95295,95759,96200,96641,97106,97547,97988,98453,98894,99335,99799,100241,100682,101146,101587,102028,102493,102934,103375,103840,104281,104722,105186,105628,106069,106533,106974,107416,107880,108321,108785,109227,109668,110109,110573,111015,111479,111920,112361,112826,113267,113708,114149,114614,115055,115519,115960,116402,116866,117307,117748,118213,118654,119095,119536,120001,120442,120883,121347,121789,122230,122694,123135,123600,124041,124482,124947,125388,125829,126293,126735,127176,127640,128081,128522,128987,129428,129869,130310,130775,131216,131657,132122,132563,133004,133445,133909,134351,134815,135256,135697,136139,136603,137044,137509,137950,138391,138855,139297,139738,140179,140643,141084,141526,141990,142431,142872,143337,143778,144219,144684,145125,145566,146030,146471,146913,147354,147818,148259,148701,149165,149606,150047,150512,150953,151394,151835,152300,152741,153182,153646,154088,154529,154993,155434,155876,156317,156781,157222,157663,158128,158569,159010,159475,159916,160357,160798,161263,161704,162145,162609,163051,163515,163956,164397,164838,165303,165744,166185,166626,167091,167532,167973,168414,168879,169320,169761,170202,170667,171108,171549,171990,172455,172896,173360,173801,174243,174684,175148,175589,176030,176495,176936,177377,177818,178283,178724,179165,179630,180071,180512,180953,181394,181859,182300,182741,183182,183647,184088,184529,184993,185435,185876,186317,186781,187222,187664,188128,188569,189010,189452,189916,190357,190798,191240,191704,192145,192586,193051,193492,193933,194397,194839,195280,195721,196185,196627,197068,197509,197973,198415,198856,199320,199761,200202,200644,201085,201549,201990,202432,202896,203337,203778,204243,204684,205125,205566,206031,206472,206913,207377,207819,208260,208701,209142,209607,210048,210489,210930,211394,211836,212277,212718,213182,213624,214065,214506,214970,215412,215853,216294,216758,217199,217641,218082,218546,218987,219429,219893,220334,220775,221170,221565,222006,222424,222819,223237,223678,224119,224583,225025,225466,225907,226371,226813,227254,227695,228159,228600,229042,229483,229947,230388,230830,231294,231735,232176,232618,233059,233523,233964,234405,234870,235311,235752,236193,236658,237099,237494,237888,238330,238771,239212,239653,240118,240559]};
const bT=n=>{ if(!MUS) return 0; if(MUS.bt){ const L=MUS.bt.length, k=Math.floor(n/L), i=n-k*L; return MUS.st+k*MUS.dur+MUS.bt[i]; } return MUS.t0+n*MUS.beat; };
const bN=t=>{ if(!MUS) return 0; if(!MUS.bt) return (t-MUS.t0)/MUS.beat; const B=MUS.bt, L=B.length; let s=t-MUS.st; const k=Math.floor(s/MUS.dur); s-=k*MUS.dur; if(s<B[0]) return k*L-1+(s+MUS.dur-B[L-1])/Math.max(.2,MUS.dur-B[L-1]+B[0]); let lo=0,hi=L-1; while(hi-lo>1){ const m=(lo+hi)>>1; if(B[m]<=s) lo=m; else hi=m; } const nx=lo<L-1?B[lo+1]:MUS.dur+B[0]; return k*L+lo+(s-B[lo])/(nx-B[lo]); };
async function partySong(name,vol=.6){ musicStop(); const my={real:1,vol,loading:1,beat:.47,t0:clk(),st:clk()}; MUS=my; if(!AC){ MUS=null; musicStart('rock',vol); return; }
  try{ if(!MP3[name]) MP3[name]=await AC.decodeAudioData(await (await fetch(MUSBASE+name+'.mp3')).arrayBuffer()); }catch(e){ if(MUS===my){ MUS=null; musicStart('rock',vol); } return; }
  if(MUS!==my) return; const buf=MP3[name]; my.buf=buf; my.dur=buf.duration; my.bt=BEATS[name].map(v=>v/1000); my.beat=(my.bt.at(-1)-my.bt[0])/(my.bt.length-1);
  const out=AC.createGain(); out.gain.value=vol; out.connect(M); my.out=out; partyPlay(my,0); my.loading=0; }
function partyPlay(my,fade){ const t=AC.currentTime+.08; if(my.src){ const o=my.src, g=my.sg; g.gain.setTargetAtTime(0,AC.currentTime,.05); try{ o.stop(AC.currentTime+.4); }catch(e){} } const src=AC.createBufferSource(), sg=AC.createGain(); src.buffer=my.buf; src.loop=true; sg.gain.value=fade?0:1; if(fade) sg.gain.setTargetAtTime(1,t,.04); src.connect(sg); sg.connect(my.out); src.start(t); my.src=src; my.sg=sg; my.st=t; my.t0=t+my.bt[0]; }

function musicStart(id,vol=.55){ musicStop(); if(!SONGS[id]) id='rock'; TK=[-2,0,0,2,3,-3,5][Math.random()*7|0]; const G={...SONGS[id],id,v:Math.random()}; const beat=60/G.bpm, step=beat/G.sub; const t0=clk()+.4;
  MUS={G,beat,step,t0,next:0,vol};
  if(AC){ const out=AC.createGain(); out.gain.value=vol; const cmp=AC.createDynamicsCompressor(); cmp.threshold.value=-18; cmp.ratio.value=4; out.connect(cmp); cmp.connect(M); MUS.out=out;
    const rv=AC.createConvolver(); { const L=AC.sampleRate*1.6, b=AC.createBuffer(2,L,AC.sampleRate); for(let c=0;c<2;c++){ const d=b.getChannelData(c); for(let i=0;i<L;i++) d[i]=(Math.random()*2-1)*Math.pow(1-i/L,3); } rv.buffer=b; }
    const rg=AC.createGain(); rg.gain.value=.35; rv.connect(rg); rg.connect(out); MUS.rev=rv;
    const ds=AC.createWaveShaper(); { const n=2048, cu=new Float32Array(n); for(let i=0;i<n;i++){ const x=i/(n-1)*2-1; cu[i]=Math.tanh(x*6); } ds.curve=cu; } const dl=AC.createBiquadFilter(); dl.type='lowpass'; dl.frequency.value=3200; const dg=AC.createGain(); dg.gain.value=.35; ds.connect(dl); dl.connect(dg); dg.connect(out); MUS.dist=ds;
    MUS.iv=setInterval(()=>{ if(!MUS) return; const now=AC.currentTime; while(t0+MUS.next*step<now+.25){ const n=MUS.next; try{ G.play(n%G.bar,Math.floor(n/G.bar),t0+n*step); }catch(e){} MUS.next++; } },40); } }
// brani veri (Suno): si caricano una volta e girano in loop
const MP3={}, TRACK_MP3={trial:'guida_rock',colle:'guida_blues',bassa:'guida_blues',lombardore:'guida_rock',bandito:'guida_blues',mares:'guida_rock',mombracco:'guida_rock',neve:'guida_alpi',jafferau:'guida_alpi',sommelier:'guida_alpi'};
const MUSBASE=VBASE.replace('veh/','music/');
async function mp3Start(name,vol=.5){ musicStop(); if(!AC) return; const my={real:1,vol,beat:60/100,t0:AC.currentTime}; MUS=my;
  try{ if(!MP3[name]) MP3[name]=await AC.decodeAudioData(await (await fetch(MUSBASE+name+'.mp3')).arrayBuffer()); }catch(e){ if(MUS===my){ MUS=null; musicStart('rock',vol); } return; }
  if(MUS!==my) return; const src=AC.createBufferSource(), out=AC.createGain(); src.buffer=MP3[name]; src.loop=true; out.gain.value=0; out.gain.setTargetAtTime(vol,AC.currentTime,.6); src.connect(out); out.connect(M); src.start(); my.src=src; my.out=out; }
function musicStop(){ if(MUS&&MUS.radio){ radioHalt(); MUS=null; return; } if(MUS&&MUS.src){ try{ MUS.src.stop(AC.currentTime+1.6); }catch(e){} } if(!MUS) return; if(MUS.iv) clearInterval(MUS.iv); if(MUS.out&&AC){ const o=MUS.out; o.gain.setTargetAtTime(0,AC.currentTime,.3); setTimeout(()=>o.disconnect(),1500); } MUS=null; }
function musicVol(v){ if(MUS) MUS.vol=v; if(MUS&&MUS.out&&AC) MUS.out.gain.setTargetAtTime(v,AC.currentTime,.4); }
/* v187: Radio EDT, la web radio dell'Enduro Drinking Team (ilgabbah-ux.github.io/radio-edt), in diretta come nella sua app:
   palinsesto del giorno in pal/AAAA-MM-GG.json agganciato all'orologio di Roma, tutti sentono lo stesso pezzo nello stesso momento.
   Due lettori audio che si passano il testimone, collegati al mixer del gioco (così le voci degli amici la abbassano e la pausa la ammutolisce). */
const RBASE=/github\.io$/.test(location.hostname)?'/radio-edt/':'https://ilgabbah-ux.github.io/radio-edt/';
const RDAY=new Map(); let RTL=[], RADIO=null, radioWanted=false;
const rRome=ms=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Rome'}).format(new Date(ms));
const rAdd=(d,n)=>{ const x=new Date(d+'T12:00:00Z'); x.setUTCDate(x.getUTCDate()+n); return x.toISOString().slice(0,10); };
async function rLoad(d){ if(RDAY.has(d)) return RDAY.get(d);
  for(let k=0;k<=28;k+=7){ const f=rAdd(d,-k); try{ const r=await fetch(RBASE+'pal/'+f+'.json',{cache:'no-cache'}); if(!r.ok) continue; const j=await r.json();
    if(k){ const sh=new Date(d+'T12:00:00Z')-new Date(f+'T12:00:00Z'); j.hours.forEach(h=>h.t+=sh); } /* giorno mancante: come nell'app, si riusa lo stesso giorno della settimana prima */
    RDAY.set(d,j); rBuild(); return j; }catch(e){} } return null; }
function rBuild(){ const a=[]; for(const d of [...RDAY.keys()].sort()) for(const H of RDAY.get(d).hours){ let t=H.t; H.items.forEach((it,i)=>{ const len=(it.length>4?it[4]:it[1])*1000, en=i===H.items.length-1?H.t+H.len*1000:t+len; a.push({id:it[0],title:it[2],kind:it[3],cut:it.length>4?it[4]:null,st:t,en}); t=en; }); } RTL=a; }
function rIdx(ms){ let lo=0,hi=RTL.length-1; if(!RTL.length||ms<RTL[0].st||ms>=RTL[hi].en) return -1; while(lo<hi){ const m=(lo+hi+1)>>1; if(RTL[m].st<=ms) lo=m; else hi=m-1; } return lo; }
const rUrl=it=>RBASE+(it.id.includes('/')?it.id:'lib/'+it.id+'.m4a');
function radioInit(){ if(RADIO||!AC) return RADIO; const g=AC.createGain(); g.gain.value=0; g.connect(M); const P=[0,1].map(()=>{ const a=new Audio(); a.crossOrigin='anonymous'; a.preload='auto'; try{ AC.createMediaElementSource(a).connect(g); }catch(e){} return a; });
  RADIO={g,P,A:0,ci:-1,on:false,tok:0};
  P.forEach(a=>{ a.addEventListener('ended',()=>{ if(RADIO.on&&a===P[RADIO.A]) rNext(); }); a.addEventListener('error',()=>{ if(RADIO.on&&a===P[RADIO.A]) setTimeout(rNext,500); });
    a.addEventListener('timeupdate',()=>{ const it=RTL[RADIO.ci]; if(RADIO.on&&a===P[RADIO.A]&&it&&it.cut!=null&&a.currentTime>=it.cut-.05) rNext(); }); });
  return RADIO; }
async function rTune(){ const R=RADIO, tok=++R.tok, now=Date.now(); const d=rRome(now); await rLoad(d); if(!R.on||tok!==R.tok) return;
  if(RTL.length&&now>RTL[RTL.length-1].en-3*3600e3) rLoad(rAdd(d,1));
  R.ci=rIdx(now); if(R.ci<0){ toast('📻 Radio EDT','niente segnale: riprovo tra poco'); setTimeout(()=>{ if(R.on&&tok===R.tok) rTune(); },8000); return; }
  const it=RTL[R.ci], a=R.P[R.A]; a.src=rUrl(it); a.addEventListener('loadedmetadata',()=>{ if(!R.on||tok!==R.tok) return; try{ a.currentTime=Math.max(0,(Date.now()-it.st)/1000); }catch(e){} a.play().then(()=>rArm()).catch(()=>{}); },{once:true}); a.load();
  if(it.kind==='song') toast('📻 Radio EDT · in diretta',it.title); }
function rArm(){ const R=RADIO, n=RTL[R.ci+1]; if(!n) return; const b=R.P[1-R.A]; b.pause(); b.src=rUrl(n); b.load(); }
function rNext(){ const R=RADIO; if(!R.on) return; const n=RTL[R.ci+1]; if(!n){ rTune(); return; } R.ci++; const a=R.P[R.A], b=R.P[1-R.A]; R.A=1-R.A; a.pause();
  const drift=(Date.now()-n.st)/1000; if(drift>3){ try{ b.currentTime=drift; }catch(e){} } /* in ritardo (telefono in tasca, rete lenta): si riaggancia alla diretta */
  b.play().then(()=>{ rArm(); if(n.kind==='song'&&st.running&&!st.done) toast('📻 Radio EDT',n.title); }).catch(()=>rTune()); rLoad(rRome(Date.now()+3*3600e3)); }
function radioStart(vol=.5){ musicStop(); if(!AC) return; const R=radioInit(); if(!R) return; R.on=true; R.g.gain.cancelScheduledValues(AC.currentTime); R.g.gain.setTargetAtTime(vol,AC.currentTime,.5);
  MUS={radio:1,real:1,vol,out:R.g,beat:.5,t0:clk(),st:clk()}; /* alla festa le mosse vanno a 120 battiti al minuto: i pezzi della radio non hanno i battiti segnati */
  rTune(); }
function radioHalt(){ const R=RADIO; if(!R) return; R.on=false; R.tok++; R.g.gain.setTargetAtTime(0,AC.currentTime,.3); setTimeout(()=>{ if(!R.on) R.P.forEach(a=>a.pause()); },1200); }

// scelte: foglio in basso con le card
let PREV=null; function prevStop(){ if(PREV){ const p=PREV; PREV=null; try{ p.g.gain.setTargetAtTime(0,AC.currentTime,.15); p.s.stop(AC.currentTime+.6); }catch(e){} } }
async function prevPlay(name){ if(!AC) return; prevStop(); if(MUS) musicVol(.05); const tok={}; PREV=tok;
  try{ if(!MP3[name]) MP3[name]=await AC.decodeAudioData(await (await fetch(MUSBASE+name+'.mp3')).arrayBuffer()); }catch(e){ return; }
  if(PREV!==tok) return; const b=MP3[name], s=AC.createBufferSource(), g=AC.createGain(); s.buffer=b; g.gain.value=0; s.connect(g); g.connect(M); const t=AC.currentTime, off=Math.min(b.duration*.3, Math.max(0,b.duration-9));
  s.start(t,off,8); g.gain.setTargetAtTime(.5,t,.15); g.gain.setTargetAtTime(0,t+7,.3); tok.s=s; tok.g=g; s.onended=()=>{ if(PREV===tok) PREV=null; }; }
function sheet(title,sub,groups,btn,done){ const S=$('#sheet'); $('#shT').textContent=title; $('#shS').textContent=sub; const B=$('#shBody'); B.innerHTML=''; const sel={};
  for(const g of groups){ B.append(el('p','sec',g.label)); const row=el('div','chips'); sel[g.key]=g.items[0].id;
    for(const it of g.items){ const c=el('button','chip2'+(sel[g.key]===it.id?' on':'')); c.append(el('span','ic',it.ic),el('b','',it.n),el('small','',it.txt||'')); c.addEventListener('click',()=>{ sel[g.key]=it.id; if(it.mp3) prevPlay(it.mp3); else prevStop(); row.querySelectorAll('.chip2').forEach(x=>x.classList.remove('on')); c.classList.add('on'); auBurst(1800,.06,.12,'bandpass',4); }); row.append(c); }
    B.append(row); }
  $('#shGo').textContent=btn; S.hidden=false; $('#ctl').hidden=true; $('#actB').hidden=true; $('#goB').hidden=true;
  $('#shGo').onclick=()=>{ prevStop(); S.hidden=true; $('#ctl').hidden=false; done(sel); }; }
function openMenu(){ sheet('Cena con gli amici','Purcello, Linus e Costa sono già lì coi loro 4x4. Cosa si mangia e cosa si beve? Alla festa ogni sorso dà punti nella gara, ma più bevi più barcolli quando torni a letto.',[{label:'Da mangiare',key:'food',items:FOODS},{label:'Da bere',key:'drink',items:DRINKS}],'A tavola!',s=>{
  cs.food=FOODS.find(f=>f.id===s.food); cs.drink=DRINKS.find(d=>d.id===s.drink); cs.drunk=cs.drink.alc*2; friendsDrink=true;
  const line=cs.food.id==='trote'?['Costa','«Finalmente qualcuno che apprezza il pesce!»']:cs.drink.id==='acqua'?['Purcello','«Acqua?! Ti sei perso la cassa di birra?»']:cs.drink.id==='grappa'?['Linus','«Grappa? Poi domani chi guida?»']:['Purcello','«Ottima scelta. Paghi tu la prossima?»'];
  toast(line[0],line[1]); if(cs.food.id==='trote') say('Costa','','c_pesce'); STEPS.find(x=>x.id==='cena').txt=`Cuoci ${cs.food.pl==='pancetta'?'la':'le'} ${cs.food.pl}`; setStep(cs.step+1); if(STEPS[cs.step]&&STEPS[cs.step].id==='cena') setTimeout(()=>{ if(cs&&STEPS[cs.step]&&STEPS[cs.step].id==='cena') $('#actB').click(); },900); }); }
function openMusic(){ sheet('Festa!','Si sfida chi fa più casino ballando: le mosse cadono in 4 corsie, tocchi la corsia quando la mossa entra nel cerchio in fondo. Prima c’è una prova. BEVI: più sei sbronzo più punti fai ballando, ma tornando a letto barcolli e ogni caduta costa 15 €.',[{label:'Musica',key:'mus',items:MUSIC}],'Alza il volume!',s=>showHelp('festa',()=>startParty(s.mus))); }

// gara di casino a ritmo
