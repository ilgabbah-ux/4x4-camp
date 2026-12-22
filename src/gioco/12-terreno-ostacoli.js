const HALF=3.3; const OSIDE=o=>Math.max(2.6,o.t==='log'?Math.min(o.half,HALF+1.2):o.t==='camber'?HALF+1.6:o.t==='vg'?1.8:(o.half||HALF));
/* ostacoli non aggirabili: OLEN = quanto è lungo davvero l'ostacolo (il twist non ha len ma le buche arrivano a 13 m), OLIM = quanto può spostarsi di lato il centro del mezzo mentre lo passa, così tutte e quattro le ruote restano dentro la parte piena */
const OLEN=o=>o.t==='twist'?13.8:Math.max(2.5,o.len||2); const OLIM=o=>o.t==='twist'?1.25:(o.t==='vg'||o.t==='log')?OSIDE(o)-.85:Math.min(OSIDE(o)-.85,2.6);
/* v194: muri ed edifici in vetta: scatole girate {x,z,hx,hz,c,s}; car = fermano anche il fuoristrada. wallOut spinge fuori un cerchio di raggio r e dice se toccava */
let WALLS=[]; function addWall(x,z,hx,hz,ry,car){ WALLS.push({x,z,hx,hz,c:Math.cos(ry),s:Math.sin(ry),car:!!car}); }
function wallHit(w,x,z,r){ const dx=x-w.x, dz=z-w.z, u=dx*w.c-dz*w.s, v=dx*w.s+dz*w.c, au=Math.abs(u), av=Math.abs(v); if(au>w.hx+r||av>w.hz+r) return null;
  let nu,nv,pen; if(au<w.hx&&av<w.hz){ const pu=w.hx-au, pv=w.hz-av; if(pu<pv){ nu=Math.sign(u)||1; nv=0; pen=pu+r; } else { nu=0; nv=Math.sign(v)||1; pen=pv+r; } }
  else { const eu=u-clamp(u,-w.hx,w.hx), ev=v-clamp(v,-w.hz,w.hz), d=Math.hypot(eu,ev); if(d>=r||d<1e-6) return null; nu=eu/d; nv=ev/d; pen=r-d; }
  return {nx:nu*w.c+nv*w.s,nz:-nu*w.s+nv*w.c,pen}; }
function wallOut(p,r){ let t=false; for(let k=0;k<3;k++) for(const w of WALLS){ const h=wallHit(w,p.x,p.z,r); if(h){ p.x+=h.nx*h.pen; p.z+=h.nz*h.pen; t=true; } } return t; }
let IPPO=false, CUMULO=false; let OBST=[], OBB=new Map(); let PUDS=[]; let TR, ZONES, LEN, FORDS=[], HS, ROCKS=[], ROCKB=new Map(), TREES=[], TREEB=new Map(), PH=[0,0,0], AMP=[7,3.5,1.2];
const zoneAt=s=>{for(const z of ZONES) if(s<z.b) return z; return ZONES[ZONES.length-1];};
const TIPS={fango:'gas costante',fangoProf:'non fermarti',roccia:'piano, ridotte',acqua:'piano: onda',erba:'torna in pista',neve:'gas dolce',ghiaccio:'niente frenate',ghiaia:'ridotte',sabbia:'gas costante',galleria:'fari accesi'}, HARDS=new Set(['fangoProf','roccia','acqua','ghiaccio']);
const LABEL={terra:'Sterrato',fango:'Fango',fangoProf:'Fango profondo',roccia:'Pietraia',acqua:'Guado',erba:'Fuori traccia',neve:'Neve fresca',ghiaccio:'Ghiaccio',ghiaia:'Ghiaione',sabbia:'Sabbia',galleria:'Galleria'};
let CXT=null; /* curve vere: tabella ricavata dalla traccia GPX (src/gpx2level.py), se il percorso ce l'ha */
const CX=s=>{ if(CXT){ const v=CXT.v, n=v.length-1, f=(s-CXT.o)/CXT.d; if(f<=0) return v[0]; if(f>=n) return v[n]; const i=Math.floor(f), t=f-i, p0=v[i>0?i-1:0], p1=v[i], p2=v[i+1], p3=v[i+2>n?n:i+2]; return p1+.5*t*(p2-p0+t*(2*p0-5*p1+4*p2-p3+t*(3*(p1-p2)+p3-p0))); } let x=AMP[0]*Math.sin(s/38+PH[0])+AMP[1]*Math.sin(s/15+1.3+PH[1])+AMP[2]*Math.sin(s/6.5+PH[2]); if(TR&&TR.hair){ const [a,b,A,P]=TR.hair, L=TR.len; const k=sstep(a*L,a*L+20,s)*sstep(b*L,b*L-20,s); if(k>0){ const q=(s-a*L)/P; x=x*(1-.7*k)+A*k*Math.sin(q*Math.PI*2)*Math.min(1,Math.abs(Math.sin(q*Math.PI*2))*1.4); } } return x; };
const hsAt=s=>{ const f=clamp(s,0,LEN+79)/.5, i=Math.floor(f); return lerp(HS[i],HS[i+1],f-i); };
window.__cx=s=>CX(s); window.__hs=s=>hsAt(s); window.__len=()=>LEN; window.__ui=()=>({HERO,LOGORI,showMsg,buildWorld,man,cam,cs:()=>cs,quickCamp,goSleep,KIT:()=>KIT,gar:()=>[garOn,!!scene.background,scene.children.filter(o=>o.visible).length,scene.children.length]});
const inFord=(s,m)=>{ for(const f of FORDS) if(s>f[0]-m&&s<f[1]+m) return f; return null; };
const inPud=(s,m)=>{ for(const f of PUDS) if(s>f[0]-m&&s<f[1]+m) return f; return null; };
const inWet=(s,m)=>inFord(s,m)||inPud(s,m);
function setTrack(id){
  TR=TRACKS[id]; if(!TR._sc){ const k=1.3; TR.zones=TR.zones.flatMap(z=>{ const a=Math.round(z.a*k), b=Math.round(z.b*k); if(z.t!=='fangoProf') return [{...z,a,b}]; const m=a+(z.b-z.a); return [{...z,a,b:m},{t:'terra',sl:z.sl,a:m,b}]; }); TR.len=Math.round(TR.len*k); TR._sc=1; } ZONES=TR.zones; LEN=TR.len; { let ps=LEN*.55; for(const z of ZONES){ if(z.t==='terra'&&z.a>LEN*.4&&z.b<LEN-10){ ps=(z.a+z.b)/2; break; } } TR.panoS=ps; } PH=TR.ph; AMP=TR.amp||[7,3.5,1.2]; CXT=TR.cx||null; FORDS=ZONES.filter(z=>z.t==='acqua').map(z=>[z.a,z.b]); PUDS=ZONES.filter(z=>z.t==='fangoProf'&&z.b-z.a>12).map(z=>{ const m=(z.a+z.b)/2, L=Math.min(16,(z.b-z.a)-8); return [m-L/2,m+L/2]; });
  HS=new Float32Array(Math.ceil((LEN+80)/.5)+2); {let h=0; for(let i=0;i<HS.length;i++){ const s=i*.5; h+=zoneAt(s).sl*.5; HS[i]=h; }}
  const R=rng(42+id.length*7); ROCKS=[];
  for(const z of ZONES){ if(!z.rocks) continue; let s=z.a+3; while(s<z.b-2){ const n=z.rocks===2?2:1; for(let k=0;k<n;k++){ const d=R()<.6?(R()<.5?-1:1)*(.82+(R()-.5)*.7):(R()*2-1)*(HALF-.6); let r=.36+R()*(z.rocks===2?.42:.3); if(Math.abs(d)<.45) r*=.75; if((z.sl||0)>.15) r*=.85; if(TR.theme==='neve') r*=.85; if(s<z.a+9) r*=.68; /* all'ingresso della pietraia i sassi crescono a poco a poco */ ROCKS.push({s:s+R()*2,d,r}); } s+=z.rocks===2?2.6+R()*2:3+R()*3; }
    // pietroni sul bordo: si passano a fianco o ci si sale con una ruota
    for(let s2=z.a+6;s2<z.b-4;s2+=9+R()*8){ const sd=R()<.5?-1:1; ROCKS.push({s:s2,d:sd*(HALF+.35+R()*.6),r:.95+R()*.5,big:1}); } }
  for(const b of ROCKS){ b.x=CX(b.s)+b.d; b.z=-b.s; b.phi=R()*6.28; b.ax=.75+R()*.6; b.p3=R()*6.28; b.p5=R()*6.28; b.a3=.06+R()*.1; b.a5=.03+R()*.05; b.top=b.big?.7+R()*.25:.42+R()*.28; b.tx=(R()-.5)*.24; b.tz=(R()-.5)*.24; b.e=3+R()*3; b.y0=null; }
  ROCKB=new Map(); for(const b of ROCKS){ const k=Math.floor(b.s/4); for(const kk of [k-1,k,k+1]){ if(!ROCKB.has(kk)) ROCKB.set(kk,[]); ROCKB.get(kk).push(b); } }
  // ostacoli veri: tronchi di traverso, canali di scolo, gradini di roccia, twist con buche alternate
  OBST=[]; OBB=new Map(); if(TR.obs){ for(const q of TR.obs){ const o={half:HALF+.4,a:(R()-.5)*.3,...q,s:q.s*1.3}; if(o.t==='twist') o.sd=o.sd||(R()<.5?1:-1); if(o.t==='ditch') o.w=o.w||.75; if(o.t==='vg') o.w=o.w||1.1; if(o.t==='camber') o.tilt=(R()<.5?-1:1)*o.tilt; if(o.t==='ditch'&&OBST.length&&OBST[OBST.length-1].t==='ditch'&&o.s-OBST[OBST.length-1].s<8) o.a=OBST[OBST.length-1].a;
      OBST.push(o); const k0=Math.floor((o.s-4)/4), k1=Math.floor((o.s+(o.len||14)+6)/4); for(let k=k0;k<=k1;k++){ if(!OBB.has(k)) OBB.set(k,[]); OBB.get(k).push(o); } } } /* pista vera: ostacoli messi a mano come sulla mappa */
  else { const types=TR.theme==='neve'?['ditch','twist','camber','log']:TR.theme==='alpino'?['step','ditch','twist','camber','step','vg']:TR.theme==='militare'?['ditch','twist','vg','step','camber','ditch']:['log','ditch','step','twist','camber','vg','log','step','twist'];
    let s=40+R()*20, i=0; while(s<LEN-30){ const z=zoneAt(s), z2=zoneAt(s+14); const ok=['terra','erba','ghiaia','sabbia','neve'].includes(z.t)&&z===z2&&!inFord(s,10)&&Math.abs(s-TR.panoS)>30&&!(TR.cx&&hsAt(Math.max(0,s-22))-hsAt(s)>1.1); /* percorsi da traccia vera: niente ostacoli in fondo a una discesa, ci si arriva lanciati */
      if(ok&&!z.humps){ let t=types[i++%types.length]; /* sui dossi niente altri ostacoli: i dossi bastano */ const o={t,s,a:(R()-.5)*.5,half:HALF+.4};
        if(t==='log'){ o.r=.22+R()*.12; o.half=HALF+2.4; o.off=0; }
        if(t==='ditch'){ o.w=.7+R()*.2; o.dep=.3+R()*.12; }
        if(t==='step'){ o.hg=.34+R()*.16; o.len=4+R()*4; }
        if(t==='twist'){ o.dep=.34+R()*.12; o.sd=R()<.5?1:-1; }
        if(t==='step'&&R()<.3){ o.hg=.46+R()*.05; o.len=3+R()*2; o.big=1; }
        if(t==='camber'){ o.tilt=(R()<.5?-1:1)*(.22+R()*.08); o.len=14+R()*6; }
        // su neve e ghiaccio gli ostacoli sono più bassi: già il fondo fa scivolare
        if(Math.abs(z.sl||0)>.1){ if(o.hg){ o.hg*=.82; o.big=0; } if(o.tilt) o.tilt*=.85; }
        if(z.t==='neve'){ if(o.hg){ o.hg*=.72; o.big=0; } if(o.r) o.r*=.8; if(o.tilt) o.tilt*=.6; if(o.dep) o.dep*=.8; }
        if(t==='vg'){ o.dep=.44+R()*.14; o.len=12+R()*6; o.w=1.1; }
        if(save.fis!=='v'){ if(o.r) o.r*=1.1; } /* fisica nuova: ostacoli come nella prova */
        OBST.push(o); const k0=Math.floor((s-4)/4), k1=Math.floor((s+(o.len||14)+6)/4); for(let k=k0;k<=k1;k++){ if(!OBB.has(k)) OBB.set(k,[]); OBB.get(k).push(o); } s+=(26+R()*22)*(TR.obK||1); }
      else s+=8; } }
  /* twist in salita ripida: buche meno fonde, se no una ruota ci cade dentro e il mezzo resta piantato o si ribalta anche con il blocco (Cima Mares, 410 m) */
  for(const o of OBST) if(o.t==='twist'){ const g=Math.abs(hsAt(o.s+12)-hsAt(o.s))/12; o.dep*=clamp(1-(g-.08)*3,.62,1); }
}
const TWP=[[3,-1,-1],[5.7,1,-1],[8.4,-1,-1],[11.1,1,-1],[3,1,.5],[5.7,-1,.5],[8.4,1,.5],[11.1,-1,.5]]; // twist: buche alternate a passo d'interasse, così si incrociano ruote opposte
const RUFK={roccia:1.75,ghiaia:1.3,terra:1,erba:.9,fango:.7,fangoProf:.45,neve:.6,sabbia:.5,ghiaccio:.3,galleria:.4,acqua:.5};
function baseH(x,z){
  const s=-z, d=x-CX(s), ad=Math.abs(d);
  let h=hsAt(s);
  let side=Math.max(0,ad-lerp(4.2,15,sstep(LEN-6,LEN+4,s))); if(side>55) side=55+(side-55)*.45; if(s>LEN+60) side+=(s-LEN-60)*.5*sstep(0,40,ad); const sk=TR.theme==='militare'||TR.flat?.12:1; { let up=(Math.pow(side,1.25)*.32+fbm(x*.08,z*.08)*side*.35)*sk; if(TR.theme==='bosco'&&up>26){ const cap=42+fbm(x*.01+3,z*.01)*22; up=26+(cap-26)*Math.tanh((up-26)/(cap-26)); } /* nel bosco niente guglie: le colline si arrotondano */ if(sk===1&&TR.theme!=='bosco'&&TR.theme!=='castagni'&&side>26){ const ck=sstep(26,62,side), rg=1-Math.abs(vnoise(x*.036+11,z*.036-5)*2-1), rg2=1-Math.abs(vnoise(x*.093-4,z*.093+8)*2-1); up+=ck*(1+sstep(60,170,side)*1.6)*(Math.pow(rg,1.6)*17-6+Math.pow(rg2,2)*6+(Math.floor((up+fbm(x*.05,z*.05)*6)/7)*7-up)*.35); } /* montagna vera: creste, canaloni e gradoni invece del cono liscio */ const dd=Math.max(0,d-6.5), pW=120+dd*1.15, pds=Math.abs(s-(TR.panoS||-1e9)); const pk=TR.panoS&&d>0&&!TR.flat?sstep(pW+650,pW,pds):0; if(pk>0){ let dn=-Math.min(118,Math.pow(dd,1.06)*.5)-sstep(6,14,d)*1.5; dn+=(fbm(x*.012+5,z*.012)-.5)*55*sstep(90,220,dd)+(fbm(x*.03-7,z*.03+2)-.5)*26*sstep(40,120,dd); /* fondovalle mosso: da lontano non sembra più un lago piatto */ up=lerp(up,dn,pk); } if(TR.peak){ const far=Math.max(0,ad-30), pq=sstep(LEN-80-far*1.6,LEN-8-far*.3,s); if(pq>0){ const dist=s>LEN+16?Math.hypot(ad,s-LEN-16):ad, flatR=lerp(8,22,sstep(LEN-20,LEN+6,s)); let dn=.1*Math.pow(Math.max(0,dist-flatR),1.3); if(dn>34){ const o=dist-flatR-88.5; dn=34+o*.3+(fbm(x*.02+4,z*.02-9)-.5)*Math.min(46,o*.5)+(fbm(x*.06-2,z*.06+6)-.5)*Math.min(14,o*.2); } up=lerp(up,-dn,pq); } } /* oltre la cupola la montagna continua a scendere mossa (niente altopiano piatto a −34 m) e i fianchi della valle si abbassano prima man mano che ci si allontana dalla pista: da lontano la cima è una cima, non una lastra */ /* cima vera: l'ultimo tratto corre in cresta e il campo sta su una cupola aperta, senza pareti di roccia intorno */ h+=up; }
  h+=(fbm(x*.6,z*.6)-.5)*.12*(ad<HALF?1:3.2);
  if(TR.flat){ let fk=1; for(const f of FORDS) fk*=1-sstep(f[0]-24,f[0]-8,s)*sstep(f[1]+24,f[1]+8,s); if(TR.ristoro){ const rs=TR.ristoro*1.3; fk*=1-sstep(26,12,Math.abs(s-rs))*sstep(-8,-2,d)*sstep(24,16,d); } h+=fk*(1-sstep(34,48,ad))*((vnoise(x*.028+5,z*.028-3)-.5)*3.2+(vnoise(x*.07,z*.07+9)-.5)*1.1); } /* pianura nel bosco: collinette morbide, niente montagne */
  { let lw=sstep(10,24,s)*sstep(LEN+20,LEN-10,s); for(const f of FORDS) lw*=1-sstep(f[0]-16,f[0]-4,s)*sstep(f[1]+16,f[1]+4,s); h+=lw*((vnoise(x*.11+3,z*.11)-.5)*.75+(vnoise(x*.23-7,z*.23+5)-.5)*.35); if(ad>HALF+.8) h+=lw*sstep(HALF+.8,HALF+3,ad)*Math.max(0,vnoise(x*.35+9,z*.35-4)-.45)*1.6; }
  if(ad<HALF+.5) h-=.11*Math.exp(-Math.pow((ad-.85)/.3,2));
  const Z=zoneAt(s), zt=Z.t;
  // asperità della pista: dossi irregolari, buche e sassi sotto le ruote (diversi tra sinistra e destra → la scocca rolla e beccheggia)
  if(ad<HALF+1.5&&s>18&&s<LEN-8){ const rk=RUFK[zt]??1, m=(1-sstep(HALF-.3,HALF+1.5,ad))*rk*sstep(18,32,s)*sstep(LEN-8,LEN-22,s);
    if(m>0){ h+=m*((vnoise(x*.42+11,z*.42)-.5)*.34+(vnoise(x*.95-5,z*.95+2)-.5)*.13-.13*sstep(.7,.86,vnoise(x*.6+40,z*.6-9))+.07*sstep(.78,.9,vnoise(x*1.6+3,z*1.6+7)));
      if(zt==='roccia'){ const lg=vnoise(x*.55+17,z*.55-4); h+=m*.36*(sstep(.44,.48,lg)*.12+sstep(.68,.71,lg)*.1); } /* pietraia: lastre e scalini di roccia di 10-12 cm */ } }
  if(zt==='fango'||zt==='fangoProf'){ const e=sstep(0,4,s-Z.a)*sstep(0,4,Z.b-s); h-=(zt==='fangoProf'?(Z.ippo?.55:.28):.14)*e*(1-sstep(HALF,HALF+2,ad)); }
  for(const f of PUDS) if(s>f[0]-3&&s<f[1]+3){ /* pozza vera: conca dalla riva irregolare, non più una lastra larga quanto la pista */ const m=(f[0]+f[1])/2, r=Math.hypot((s-m)/((f[1]-f[0])/2+1.2),d/(HALF-.1))+(vnoise(x*.45+3,z*.45-8)-.5)*.42+(vnoise(x*1.3,z*1.3)-.5)*.12; h-=.32*(1-sstep(.62,1.02,r)); }
  for(const f of FORDS) if(s>f[0]-6&&s<f[1]+6){ const e=sstep(f[0]-6,f[0]+2,s)*sstep(f[1]+6,f[1]-2,s); h-=.58*e; }
  if(Z.humps){ const e=sstep(0,3,s-Z.a)*sstep(0,3,Z.b-s), ph=(s-Z.a)/8.5+Math.sin(s*.37)*.12; h+=Z.humps*.42*Math.pow(.5-.5*Math.cos(ph*Math.PI*2),1.4)*2*e*(1-sstep(HALF+1,HALF+5,ad))*(1+.25*Math.sin(d*.9+s)); }
  if(Z.lane){ const e=sstep(Z.a-6,Z.a+2,s)*sstep(Z.b+6,Z.b-2,s); if(ad>HALF-.5) h+=Math.min(2.4,(ad-HALF+.5)*2.2+fbm(x*.9,z*.9)*.6)*e; }
  if(zt==='galleria'){ const e=sstep(0,2,s-Z.a)*sstep(0,2,Z.b-s); if(ad>3.7) h+=Math.min(6,(ad-3.7)*7)*e; }
  // radura del campo base in cima: spiazzo in piano (prima amaca e tenda finivano sul pendio)
  if(s>LEN+1){ const dc=Math.hypot((d-6)*.9,s-(LEN+18)); if(dc<19){ const k=1-sstep(11,19,dc); h=lerp(h,hsAt(LEN+16)+(fbm(x*.5,z*.5)-.5)*.06,k); } }
  return h;
}
// tronco rigido: asse dritto appoggiato sui punti più alti del terreno (fisica = quello che vedi)
function logAxis(o){ if(o.ax) return o.ax; const P=[]; const W2=Math.min(o.half,HALF+.2); for(let dl=-W2;dl<=W2+.01;dl+=.3){ const ss=o.s-dl*Math.tan(o.a); P.push([dl,baseH(CX(ss)+(o.off||0)+dl,-ss)]); }
  const n=P.length; let sx=0,sy=0,sxx=0,sxy=0; for(const [a,b] of P){ sx+=a; sy+=b; sxx+=a*a; sxy+=a*b; } const b=(n*sxy-sx*sy)/(n*sxx-sx*sx||1); let a=(sy-b*sx)/n; let up=-1e9; for(const [x,y] of P) up=Math.max(up,y-(a+b*x)); a+=up-o.r*.45; return o.ax=[a,b]; }
let OBS_NOSTEP=false;
function obsAdj(x,z,h,logs){ const s=-z, O=OBB.get(Math.floor(s/4)); if(!O) return h; const d=x-CX(s), ad=Math.abs(d), b0=h;
  for(const o of O){ const u=s-o.s+d*Math.tan(o.a);
    if(o.t==='log'){ if(!logs) continue; const dl=d-(o.off||0); if(Math.abs(dl)<o.half&&Math.abs(u)<o.r){ const A=logAxis(o); h=Math.max(h,A[0]+A[1]*dl+Math.sqrt(o.r*o.r-u*u)); } }
    else if(o.t==='ditch'){ if(ad<o.half+1.5&&Math.abs(u)<o.w){ const t=Math.abs(u)/o.w; /* canale vero: fondo piatto e sponde ripide, la ruota ci cade dentro e deve risalire */ h-=o.dep*(1-sstep(.5,1,t))*(1-sstep(o.half,o.half+1.5,ad)); } }
    else if(o.t==='step'){ if(!OBS_NOSTEP) h+=o.hg*sstep(0,.12,u)*(1-sstep(o.len,o.len+.4,u))*(1-sstep(o.half,o.half+1.2,ad)); }
    else if(o.t==='camber'){ const e=sstep(-4,3,u)*(1-sstep(o.len-3,o.len+4,u))*(1-sstep(o.half+.5,o.half+3,ad)), tl=o.tilt*1.3; h+=d*tl*e+Math.abs(tl)*.75*e; } /* controtendenza vera: 15-23 gradi di pendenza laterale */
    else if(o.t==='vg'){ const e=sstep(-1,1.5,u)*(1-sstep(o.len-1.5,o.len+1,u)); if(ad<o.w) h-=o.dep*e*(1-ad/o.w); }
    else if(o.t==='twist'){ for(const [uu,dd,sg] of TWP){ const rr=sg<0?1.3:1.45, q2=Math.hypot((u-uu)*.66,d-dd*.95*o.sd); if(q2<rr){ const c=Math.cos(q2/rr*Math.PI/2); h+=sg*o.dep*(sg<0?1.85:1.6)*c*c; } } } } /* twist vero: buche più fonde e cumuli più alti, una ruota scende mentre l'opposta sale e il telaio si torce */
  return h; }
// masso vero: pianta irregolare e allungata, sommità piatta e un po' inclinata, fianchi ripidi (fisica = modello)
function rockT(b,x,z){ const dx=x-b.x, dz=z-b.z, c=Math.cos(b.phi), sn=Math.sin(b.phi), u=(dx*c+dz*sn)/(b.r*b.ax), v=(-dx*sn+dz*c)*b.ax/b.r, rho=Math.hypot(u,v); if(rho>1.3) return 2; const th=Math.atan2(v,u); return rho/(1+b.a3*Math.cos(3*th+b.p3)+b.a5*Math.cos(5*th+b.p5)); }
function rockY(b,t,dx,dz){ if(b.y0==null) b.y0=baseH(b.x,b.z)-b.r*.14; const pr=Math.pow(Math.max(0,1-Math.pow(t,b.e)),.55); return b.y0+(b.r*b.top+dx*b.tx+dz*b.tz)*pr; }
function rockH(b,x,z){ const t=rockT(b,x,z); return t<1?rockY(b,t,x-b.x,z-b.z):-1e9; }
function height(x,z){
  let h=baseH(x,z); const s=-z, k=Math.floor(s/4), L=ROCKB.get(k);
  if(L) for(const b of L){ const dx=x-b.x, dz=z-b.z; if(dx*dx+dz*dz<b.r*b.r*2.6){ const rh=rockH(b,x,z); if(rh>h) h=rh; } }
  h=obsAdj(x,z,h,true);
  return h;
}
const isMud=t=>t==='fango'||t==='fangoProf';
const isSoft=t=>isMud(t)||t==='neve'||t==='sabbia';
/* resistenza del fango: cresce più che lineare con l'affondamento, così nel fango profondo se vai piano ti pianti davvero */
function sinkRR(su,thr){ const k=su==='fangoProf'?.45:isMud(su)?.28:.2; return Math.pow(st.sink,1.5)*k*(thr<0?.6:1); }
function wheelH(x,z,su){ let h=height(x,z); if(isSoft(su)) h-=st.sink*(su==='fangoProf'?.27:su==='neve'?.18:su==='sabbia'?.14:.2); return h; }
function normalAt(x,z){ const e=.15; const hx=height(x+e,z)-height(x-e,z), hz=height(x,z+e)-height(x,z-e); return new THREE.Vector3(-hx,2*e,-hz).normalize(); }
function surfAt(x,z){
  const s=-z, d=Math.abs(x-CX(s)), zt=zoneAt(s).t;
  if(inFord(s,2)&&d<20) return 'acqua';
  if(d>HALF+.6&&zt!=='galleria') return TR.theme==='neve'?'neve':TR.theme==='militare'&&zt==='sabbia'?'sabbia':'erba';
  { const f=inPud(s,0); if(f&&d<HALF+.2&&TR.theme!=='neve'){ const m=(f[0]+f[1])/2, r=Math.abs(s-m)/((f[1]-f[0])/2+.01); return r<.55&&d<1.9?'fangoProf':'fango'; } } /* nelle pozze sotto l'acqua c'è fango: al centro ci si può piantare */
  return zt;
}
const waterY=s=>hsAt(s)-(typeof inPud==='function'&&inPud(s,3)?.36:.15);
// presa delle gomme per tipo: H/T stradali (di serie), A/T, M/T
const GRIP={ht:{terra:1,fango:.5,fangoProf:.36,roccia:.85,acqua:.6,erba:.75,neve:.42,ghiaccio:.21,ghiaia:.82,sabbia:.55,galleria:.7},
 at:{terra:1.02,fango:.6,fangoProf:.44,roccia:.95,acqua:.66,erba:.8,neve:.5,ghiaccio:.24,ghiaia:.9,sabbia:.62,galleria:.78},
 mt:{terra:.98,fango:.72,fangoProf:.56,roccia:1.02,acqua:.7,erba:.86,neve:.58,ghiaccio:.28,ghiaia:.92,sabbia:.7,galleria:.82}};
const CRR={terra:.015,fango:.09,fangoProf:.17,roccia:.03,acqua:.06,erba:.05,neve:.09,ghiaccio:.012,ghiaia:.03,sabbia:.1,galleria:.04};
const TYR={ht:0,at:1,mt:2}; const tyreKey=()=>{ const v=(VEH&&VEH.tyre)||'ht'; const u=own('mt')?'mt':own('at')?'at':'ht'; return TYR[u]>=TYR[v]?u:v; };
const TYRE_NAME={ht:'stradali H/T',at:'A/T',mt:'M/T tassellate'};
function muOf(su){ let m=GRIP[tyreKey()][su]; if(WX==='pioggia'||WX==='temporale') m*=({terra:.84,erba:.8,roccia:.86,ghiaia:.88,fango:.92,fangoProf:.95,sabbia:.95})[su]||1; if(st.chainsOn&&(su==='neve'||su==='ghiaccio')) m=Math.min(.8,m*(su==='ghiaccio'?3:1.5)); return m; }

/* ---------- Scena ---------- */
const cv=$('#cv');
const ren=new THREE.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});
ren.setPixelRatio(Math.min(QS[save.q].pr,devicePixelRatio||1)); ren.shadowMap.enabled=true; ren.shadowMap.type=THREE.PCFSoftShadowMap; if(save.q==='bassa') document.body.classList.add('lowq');
ren.outputColorSpace=THREE.SRGBColorSpace; ren.toneMapping=THREE.ACESFilmicToneMapping; ren.toneMappingExposure=1.12;
const scene=new THREE.Scene();
scene.fog=new THREE.Fog(0xb9cfe0,60,250);
THREE.ShaderChunk.fog_fragment=THREE.ShaderChunk.fog_fragment.replace('fogColor, fogFactor )','fogColor, fogFactor * ( 0.62 + 0.33 * ( 1.0 - smoothstep( 100.0, 400.0, fogFar ) ) ) )'); /* v193: con la nebbia fitta le cose lontane svaniscono davvero, invece di fermarsi a sagome grigie; col sereno il tetto resta 0.62 */
const panoFog={value:0}; /* v193: quanta foschia del meteo copre il panorama in foto e il fondovalle */
const cam=new THREE.PerspectiveCamera(60,1,.1,1500);
const hemi=new THREE.HemisphereLight(0xcfe2ff,0x6a5638,.42); scene.add(hemi);
const sun=new THREE.DirectionalLight(0xfff0d8,2.2); sun.castShadow=QS[save.q].sh>0; ren.shadowMap.enabled=QS[save.q].sh>0; sun.shadow.mapSize.set(QS[save.q].sh||512,QS[save.q].sh||512);
Object.assign(sun.shadow.camera,{left:-30,right:30,top:30,bottom:-30,near:1,far:160}); sun.shadow.bias=-.0006; sun.shadow.normalBias=.04;
scene.add(sun); scene.add(sun.target);
const SUNDIR=new THREE.Vector3(-34,23,-14).normalize(); // sole basso, davanti-sinistra: luce radente che fa ombra dietro dossi, buche e gradini

// texture procedurali che si ripetono: grana del terreno, rilievo, acqua, erba
function tileNoise(N,oct,seed){ const R=rng(seed), out=new Float32Array(N*N); let amp=1,tot=0;
  for(const g of oct){ const grid=new Float32Array(g*g).map(()=>R());
    for(let y=0;y<N;y++) for(let x=0;x<N;x++){ const u=x/N*g, v=y/N*g, xi=Math.floor(u), yi=Math.floor(v), xf=u-xi, yf=v-yi, x1=(xi+1)%g, y1=(yi+1)%g;
      const sx=xf*xf*(3-2*xf), sy=yf*yf*(3-2*yf); out[y*N+x]+=lerp(lerp(grid[yi*g+xi],grid[yi*g+x1],sx),lerp(grid[y1*g+xi],grid[y1*g+x1],sx),sy)*amp; }
    tot+=amp; amp*=.55; }
  for(let i=0;i<out.length;i++) out[i]/=tot; return out; }
function texFrom(N,fill,srgb){ const c=document.createElement('canvas'); c.width=c.height=N; const g=c.getContext('2d'); const im=g.createImageData(N,N); fill(im.data); g.putImageData(im,0,0);
  const t=new THREE.CanvasTexture(c); t.wrapS=t.wrapT=THREE.RepeatWrapping; t.anisotropy=Math.min(8,ren.capabilities.getMaxAnisotropy()); if(srgb) t.colorSpace=THREE.SRGBColorSpace; return t; }
function nrmFrom(N,H,k){ return texFrom(N,d=>{ for(let y=0;y<N;y++) for(let x=0;x<N;x++){ const i=y*N+x; const dx=H[y*N+(x+1)%N]-H[y*N+(x+N-1)%N], dy=H[((y+1)%N)*N+x]-H[((y+N-1)%N)*N+x];
  const nx=-dx*k, ny=-dy*k, l=Math.hypot(nx,ny,1); d[i*4]=(nx/l*.5+.5)*255; d[i*4+1]=(ny/l*.5+.5)*255; d[i*4+2]=(1/l*.5+.5)*255; d[i*4+3]=255; } }); }
const GH=(()=>{ const N=256, h=tileNoise(N,[8,16,32,64,128],3); const R=rng(9);
  for(let k=0;k<1100;k++){ const cx=Math.floor(R()*N), cy=Math.floor(R()*N), r=1+R()*2.8, a=(R()<.45?-1:1)*(.12+R()*.3);
    for(let y=-4;y<=4;y++) for(let x=-4;x<=4;x++){ const q=(x*x+y*y)/(r*r); if(q>1) continue; h[((cy+y+N)%N)*N+((cx+x+N)%N)]+=a*(1-q); } }
  return h; })();
const groundMap=texFrom(256,d=>{ for(let i=0;i<GH.length;i++){ const v=clamp(.82+(GH[i]-.5)*.6,0,1)*255; d[i*4]=v; d[i*4+1]=v*.99; d[i*4+2]=v*.96; d[i*4+3]=255; } },true);
const groundNrm=nrmFrom(256,GH,7);
const WH_=tileNoise(128,[4,8,16],5); const waterNrm=nrmFrom(128,WH_,5);
const grassTex=(()=>{ const c=document.createElement('canvas'); c.width=c.height=128; const g=c.getContext('2d'); const R=rng(21);
  for(let k=0;k<30;k++){ const x=8+R()*112, h=50+R()*76, w=3+R()*4, bend=(R()-.5)*34; const gr=g.createLinearGradient(0,128,0,128-h);
    gr.addColorStop(0,'#27321a'); gr.addColorStop(.5,'#4d6230'); gr.addColorStop(1,R()<.3?'#b0a973':'#869a52'); g.fillStyle=gr;
    g.beginPath(); g.moveTo(x-w/2,128); g.quadraticCurveTo(x+bend*.35,128-h*.6,x+bend,128-h); g.quadraticCurveTo(x+bend*.35+1,128-h*.6,x+w/2,128); g.fill(); }
  const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; return t; })();
const glowTex=(()=>{ const c=document.createElement('canvas'); c.width=c.height=64; const g=c.getContext('2d'); const gr=g.createRadialGradient(32,32,0,32,32,32); gr.addColorStop(0,'rgba(255,250,230,1)'); gr.addColorStop(.25,'rgba(255,235,190,.6)'); gr.addColorStop(1,'rgba(255,220,160,0)'); g.fillStyle=gr; g.fillRect(0,0,64,64); return new THREE.CanvasTexture(c); })();

// cielo: cupola con sfumatura, sole (o luna), nuvole che si muovono
const TEXB=(/github\.io$/.test(location.hostname)?'':'https://ilgabbah-ux.github.io/4x4-camp/')+'tex/', TXL=new THREE.TextureLoader(); TXL.setCrossOrigin('anonymous');
const TX={}; const LQT=n=>typeof save!=='undefined'&&save.q==='bassa'&&/^t_(?!anelli)/.test(n); /* qualità bassa: texture del terreno da 512 px (tex/lq), circa 5 volte più leggere */ function tex(name,rep=true){ if(TX[name]) return TX[name]; const t=TXL.load(TEXB+(name.includes('.')?name:(LQT(name)?'lq/':'')+name+'.jpg'),()=>{ TX[name].userData.ok=1; if(terrU) terrU.uReady.value=1; }); t.colorSpace=THREE.SRGBColorSpace; if(rep){ t.wrapS=t.wrapT=THREE.RepeatWrapping; t.anisotropy=4; } TX[name]=t; return t; }
let terrU=null; const DBGT={value:0}; const UORG={value:new THREE.Vector3()}, UFADE={value:0};
function fadePatch(m){ if(!m||m.userData.fadeP) return; m.userData.fadeP=1; const prev=m.onBeforeCompile; m.onBeforeCompile=(sh,r)=>{ if(prev) prev(sh,r); sh.uniforms.uFade=UFADE; sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying float vFD;').replace('#include <project_vertex>','#include <project_vertex>\n vFD=length(mvPosition.xyz);'); sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform float uFade; varying float vFD;').replace('void main() {','void main() {\n if(vFD<uFade) discard;'); }; m.needsUpdate=true; }
setTimeout(()=>['pino','larice','cespuglio','felce','latifoglia','sedia','frigo','tavolo','tenda'].forEach(n=>asset(n)),1500);
const ASSETB=TEXB.replace('tex/','asset/'), ASSET={}, ASSETW={};
const BBS={cespuglio:1,latifoglia:1,felce:1,pino:1,larice:1};
const BBV={larice:2,pino:2,latifoglia:2,cespuglio:2}; /* foto nuove (Higgsfield): due alberi diversi affiancati nello stesso file, ogni pianta sceglie la sua */
function bbVar(m,nv){ m.onBeforeCompile=sh=>{ sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute float vr;').replace('#include <uv_vertex>','#include <uv_vertex>\n#ifdef USE_MAP\n vMapUv.x=(vMapUv.x+vr)/'+nv+'.0;\n#endif\n#ifdef USE_ALPHAMAP\n vAlphaMapUv.x=(vAlphaMapUv.x+vr)/'+nv+'.0;\n#endif'); }; m.customProgramCacheKey=()=>'bbv'+nv; return m; }
function bbAsset(name){ const nv=BBV[name]||1; return new Promise(res=>{ new THREE.TextureLoader().load(ASSETB+(nv>1?'bb2_'+name+'.webp?v=147':'bb_'+name+'.png?v=127'),t=>{ t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=4; const ar=t.image.width/nv/t.image.height; const q=new THREE.PlaneGeometry(ar,1); q.translate(0,.5,0); const q2=q.clone().rotateY(Math.PI/2), q3=q.clone().rotateY(Math.PI/4), q4=q.clone().rotateY(-Math.PI/4); const geo=mergeGeometries(name==='latifoglia'||(nv>1&&name!=='cespuglio'&&save.q!=='bassa')?[q,q2,q3,q4]:[q,q2]); const nn=geo.attributes.normal; for(let k=0;k<nn.count;k++){ nn.setXYZ(k,0,1,0); }
  const mat=new THREE.MeshStandardMaterial({map:t,alphaTest:.45,side:THREE.DoubleSide,roughness:.92,metalness:0,envMapIntensity:.6}); let dmat=null; if(nv>1){ bbVar(mat,nv); dmat=bbVar(new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,map:t,alphaTest:.45,side:THREE.DoubleSide}),nv); } res({geo,mat,w:ar,nv,dmat}); },undefined,()=>res(null)); }); }
function asset(name){ if(ASSET[name]) return ASSET[name]; if(BBS[name]) return ASSET[name]=bbAsset(name); ASSET[name]=new GLTFLoader().loadAsync(ASSETB+name+'.glb').then(g=>{ let m=null; g.scene.traverse(o=>{ if(o.isMesh&&!m) m=o; }); if(!m) return null; m.updateWorldMatrix(true,false); const geo=m.geometry.clone().applyMatrix4(m.matrixWorld); geo.computeBoundingBox(); const b=geo.boundingBox; const w=Math.max(b.max.x-b.min.x,b.max.z-b.min.z); const mat=m.material; mat.side=THREE.DoubleSide; if(mat.map) mat.map.colorSpace=THREE.SRGBColorSpace; mat.envMapIntensity=.5; mat.roughness=.9; mat.metalness=0; ASSETW[name]=w; return {geo,mat,w}; }).catch(()=>null); return ASSET[name]; }
// modelli 3D veri generati con l'AI (Higgsfield/Meshy) e alleggeriti in Blender: geometria con la base a y=0, larga 1 m
let _stG={}; function stoneGeo(d){ if(_stG[d]) return _stG[d]; let g=new THREE.IcosahedronGeometry(1,d); g.deleteAttribute('normal'); g.deleteAttribute('uv'); g=mergeVertices(g); const p=g.attributes.position; for(let i=0;i<p.count;i++){ const x=p.getX(i), y=p.getY(i), z=p.getZ(i), k=.78+vnoise(x*1.9+3.1,z*1.9+y*2.3)*.42; p.setXYZ(i,x*k,Math.max(y*k*.85,-.45),z*k*(.9+vnoise(y*2+7,x)*.2)); } g.computeVertexNormals(); return _stG[d]=g; }
/* v192: roccia vera su sassi e blocchi sparsi (prima erano a tinta unita e sembravano "texture mancanti"): foto della parete sui fianchi e del granito sopra, proiettate dal mondo; il colore dell'istanza resta come tinta. m = metri coperti dalla foto, moss = muschio e terra in basso */
function rockSkin(mat,m=2.4,moss=0){ const A={value:tex('t_parete')}, B={value:tex('t_granito')}, K=m.toFixed(2); mat.onBeforeCompile=sh=>{ sh.uniforms.uRp=A; sh.uniforms.uRk=B; sh.uniforms.uO=UORG;
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nuniform vec3 uO; varying vec3 vRP; varying vec3 vRN; varying float vRH;').replace('#include <project_vertex>',`#include <project_vertex>
 { vec4 rp=vec4(transformed,1.0); vec3 rn=objectNormal; vRH=position.y;
 #ifdef USE_INSTANCING
  rp=instanceMatrix*rp; mat3 im=mat3(instanceMatrix); rn=im*(rn/vec3(dot(im[0],im[0]),dot(im[1],im[1]),dot(im[2],im[2])));
 #endif
  vRP=(modelMatrix*rp).xyz-floor(uO/${K})*${K}; vRN=normalize(mat3(modelMatrix)*rn); }`);
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D uRp,uRk; varying vec3 vRP; varying vec3 vRN; varying float vRH;').replace('#include <color_fragment>',`#include <color_fragment>
 { vec3 rw=pow(abs(normalize(vRN)),vec3(4.)); rw/=rw.x+rw.y+rw.z; vec3 rt=texture2D(uRp,vRP.zy/${K}).rgb*rw.x+texture2D(uRk,vRP.xz/${K}).rgb*rw.y+texture2D(uRp,vRP.xy/${K}).rgb*rw.z;
  diffuseColor.rgb*=mix(vec3(1.),rt*3.6,.9); ${moss?`float ms=smoothstep(.15,.75,rt.g*1.6-vRH*.55)*${moss.toFixed(2)}; diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.075,.095,.035)*(.6+rt.g*2.),ms);`:''} }`); };
  mat.customProgramCacheKey=()=>'rockSkin'+K+moss; return mat; }
const AIROCKS=[['masso_granito',.42],['masso_spigoli',.95],['masso_lastra',.5],['masso_fiume',.68],['masso_spaccato',.9]];
function aiNorm(A,tint){ const g=A.geo.clone(); g.computeBoundingBox(); const bb=g.boundingBox, c=bb.getCenter(new V()); g.translate(-c.x,-bb.min.y,-c.z); const k=1/A.w; g.scale(k,k,k); const M=A.mat.clone(); M.side=THREE.FrontSide; if(tint!=null) M.color=new THREE.Color().setScalar(tint); return {g,M}; }
let WGEN=0; /* cresce a ogni mondo costruito: un modello che arriva in ritardo per il percorso di prima non finisce nel percorso nuovo (erano i massi sospesi in cielo) */
function aiInst(world,name,tint,list,yk){ /* list: [x,y,z,scale,ry,sy] */ const gen=WGEN; return asset(name).then(A=>{ if(gen!==WGEN) return null; if(!A||!list.length) return null; const {g,M}=aiNorm(A,tint); const im=new THREE.InstancedMesh(g,M,list.length), Mx=new THREE.Matrix4(), Q=new THREE.Quaternion(); list.forEach(([x,y,z,k,ry,sy],i)=>{ Q.setFromAxisAngle(new V(0,1,0),ry); Mx.compose(new V(x,y,z),Q,new V(k,k*(sy||1),k)); im.setMatrixAt(i,Mx); }); im.castShadow=true; im.receiveShadow=true; world.add(im); return im; }); }
// sostituisce la forma geometrica con il modello 3D vero, mantenendo posizioni e misure degli alberi
function dressAsset(G,name,h,keep,ry=0){ asset(name).then(A=>{ if(!A||!G.parent&&!G.userData.dress) return; for(const c of G.children) if(c.isMesh&&!(keep||[]).includes(c)) c.visible=false; const m=new THREE.Mesh(A.geo,A.mat); m.scale.setScalar(h); m.rotation.y=ry; m.castShadow=true; m.receiveShadow=true; G.add(m); }); }
function swapToAsset(im,name,xzFit,tint,o){ im.visible=false; setTimeout(()=>{ im.visible=true; },9000); /* niente blob verdi finché non arriva la pianta vera (al massimo 9 s) */ asset(name).then(A=>{ im.visible=true; if(!A||!im.parent) return; const g=A.geo.clone(); const k=xzFit/A.w; g.scale(k,(o&&o.sy)||1,k); if(o&&o.ty) g.translate(0,o.ty,0); if(A.nv>1){ const N_=im.instanceMatrix.count, vr=new Float32Array(N_); for(let i=0;i<N_;i++) vr[i]=Math.floor(Math.random()*A.nv); g.setAttribute('vr',new THREE.InstancedBufferAttribute(vr,1)); im.receiveShadow=false; /* le chiome non si fanno ombra da sole: niente metà pianta nera */ } im.geometry.dispose(); im.geometry=g; im.material=A.mat; const c=new THREE.Color(); for(let i=0;i<im.count;i++){ const v=.8+Math.random()*.32, w1=A.nv>1?.93+Math.random()*.14:1, w2=A.nv>1?.88+Math.random()*.12:1; /* ogni pianta ha la sua tinta: niente bosco di fotocopie */ if(tint) c.setRGB(v*tint[0]*w1,v*tint[1],v*tint[2]*w2); else c.setRGB(v*w1,v,v*w2); im.setColorAt(i,c); } im.instanceColor.needsUpdate=true; }); }
const skyU={top:{value:new THREE.Color('#4f86c6')},bot:{value:new THREE.Color('#e4dcc8')},sunDir:{value:SUNDIR.clone()},sunCol:{value:new THREE.Color(1,.93,.8)},sunSize:{value:1},cloud:{value:.5},cloudCol:{value:new THREE.Color(1,1,1)},time:{value:0},photo:{value:null},photoK:{value:0}};
const skyMat=new THREE.ShaderMaterial({uniforms:skyU,side:THREE.BackSide,depthWrite:false,fog:false,
 vertexShader:'varying vec3 vD; void main(){ vD=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
 fragmentShader:`uniform vec3 top,bot,sunDir,sunCol,cloudCol; uniform float sunSize,cloud,time,photoK; uniform sampler2D photo; varying vec3 vD;
 float hh(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
 float nn(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y); }
 float fb(vec2 p){ float s=0., a=.5; for(int i=0;i<5;i++){ s+=a*nn(p); p=p*2.03+vec2(1.7,9.2); a*=.5; } return s; }
 void main(){ vec3 d=normalize(vD); float y=d.y;
  vec3 c=mix(bot,top,pow(clamp(y*1.2+.04,0.,1.),.55));
  float sd=max(dot(d,normalize(sunDir)),0.);
  c+=sunCol*(pow(sd,6.)*.22+pow(sd,60.)*.5)*sunSize;
  c=mix(c,sunCol*3.,smoothstep(.99955-.0006*sunSize,.9998,sd));
  if(y>0.){ vec2 uv=d.xz/(y+.1)*1.3+vec2(time*.01,time*.004); float f=fb(uv); float cl=smoothstep(.62-cloud*.32,.92-cloud*.2,f)*smoothstep(0.,.22,y);
   vec2 sx=normalize(sunDir.xz+vec2(1e-4))*.16; float f2=fb(uv+sx); float sh=clamp((f-f2)*4.+.55,0.,1.);
   float thin=1.-smoothstep(.0,.35,cl);
   vec3 cc=cloudCol*mix(.5,1.12,sh)*(.82+.3*fb(uv*1.9+4.))+sunCol*pow(sd,5.)*.35*sunSize+sunCol*pow(sd,3.)*thin*.9*sunSize;
   vec2 cu=d.xz/(y+.2)*vec2(.35,2.6)+vec2(time*.02,0.); float ci=smoothstep(.55,.85,fb(cu))*smoothstep(.05,.4,y)*.35*(1.-cloud*.5);
   c=mix(c,cloudCol*1.05+sunCol*pow(sd,4.)*.3,ci*(1.-photoK));
   c=mix(c,cc,cl*.92*(1.-photoK)); }
  c+=sunCol*pow(sd,2.5)*.07*sunSize;
  if(photoK>0.){ vec2 pu=vec2(atan(d.z,d.x)/6.2832+.5, clamp(y*1.05+.02,0.,1.)); vec3 ph=texture2D(photo,pu).rgb; ph*=mix(vec3(1.),sunCol*1.1,.25); c=mix(c,ph,photoK*smoothstep(-.03,.06,y)); c+=sunCol*pow(sd,60.)*.4*photoK; }
  gl_FragColor=vec4(c,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }`});
const skyGeo=new THREE.SphereGeometry(450,40,20);
const dome=new THREE.Mesh(skyGeo,skyMat); dome.scale.setScalar(2.9); dome.renderOrder=-1; dome.frustumCulled=false; scene.add(dome);
const skyScene=new THREE.Scene(); skyScene.add(new THREE.Mesh(skyGeo,skyMat));
// riflessi dell'obiettivo quando si guarda verso il sole (spariscono se un monte o un albero lo coprono)
const flareHold=new THREE.Object3D(); scene.add(flareHold); let flare=null;
{ const ft=(sz,fn)=>{ const c=document.createElement('canvas'); c.width=c.height=sz; const g=c.getContext('2d'); fn(g,sz/2); const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; return t; };
  const glow=ft(256,(g,r)=>{ const G=g.createRadialGradient(r,r,0,r,r,r); G.addColorStop(0,'rgba(255,250,235,1)'); G.addColorStop(.12,'rgba(255,225,170,.75)'); G.addColorStop(.35,'rgba(255,170,90,.18)'); G.addColorStop(1,'rgba(255,140,60,0)'); g.fillStyle=G; g.fillRect(0,0,2*r,2*r); g.globalCompositeOperation='lighter'; for(const a of [0,Math.PI/2]){ g.save(); g.translate(r,r); g.rotate(a); const L=g.createLinearGradient(-r,0,r,0); L.addColorStop(0,'rgba(255,220,170,0)'); L.addColorStop(.5,'rgba(255,235,200,.55)'); L.addColorStop(1,'rgba(255,220,170,0)'); g.fillStyle=L; g.fillRect(-r,-1.5,2*r,3); g.restore(); } });
  const ghost=ft(64,(g,r)=>{ const G=g.createRadialGradient(r,r,r*.55,r,r,r); G.addColorStop(0,'rgba(255,255,255,.12)'); G.addColorStop(.8,'rgba(255,255,255,.35)'); G.addColorStop(1,'rgba(255,255,255,0)'); g.fillStyle=G; g.beginPath(); for(let i=0;i<6;i++){ const a=i/6*Math.PI*2; g.lineTo(r+Math.cos(a)*r,r+Math.sin(a)*r); } g.fill(); });
  try{ flare=new Lensflare(); flare.addElement(new LensflareElement(glow,380,0,new THREE.Color(1,.95,.85))); for(const [sz,d,c] of [[60,.45,[.6,.8,1]],[90,.62,[1,.7,.4]],[40,.75,[.6,1,.7]],[120,.95,[.5,.6,1]],[70,1.15,[1,.8,.5]]]) flare.addElement(new LensflareElement(ghost,sz,d,new THREE.Color(...c))); flareHold.add(flare); }catch(e){ flare=null; } }
const pmrem=new THREE.PMREMGenerator(ren); let envRT=null, envT=-9;
function refreshEnv(t){ if(Math.abs(t-envT)<.08) return; envT=t; const old=envRT; envRT=pmrem.fromScene(skyScene,0,.1,1000); scene.environment=envRT.texture; if(old) old.dispose(); }

/* ---------- Mondo (si ricostruisce per ogni tracciato) ---------- */
const world=new THREE.Group(); scene.add(world);
let waters=[], snow=null, grassMat=null, builtTrack=null;
// ---------- segni delle gomme: solchi nel fango e nella neve, impronte nella polvere ----------
const TRK={N:2400,k:0,last:[null,null,null,null],v:[0,0,0,0],mesh:null};
function trkBuild(){ const N=TRK.N, pos=new Float32Array(N*4*3), uv=new Float32Array(N*4*2), col=new Float32Array(N*4*4), idx=[]; for(let q=0;q<N;q++){ const a=q*4; idx.push(a,a+1,a+2,a+1,a+3,a+2); }
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.BufferAttribute(pos,3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('uv',new THREE.BufferAttribute(uv,2).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('color',new THREE.BufferAttribute(col,4).setUsage(THREE.DynamicDrawUsage)); g.setIndex(idx);
  if(!TRK.tex){ const c=document.createElement('canvas'); c.width=64; c.height=128; const x=c.getContext('2d'); x.fillStyle='rgba(255,255,255,.55)'; x.fillRect(0,0,64,128); x.fillStyle='rgba(255,255,255,1)'; for(let y=0;y<128;y+=16){ x.fillRect(4,y,24,9); x.fillRect(36,y+8,24,9); } const gr=x.createLinearGradient(0,0,64,0); gr.addColorStop(0,'rgba(0,0,0,1)'); gr.addColorStop(.12,'rgba(0,0,0,0)'); gr.addColorStop(.88,'rgba(0,0,0,0)'); gr.addColorStop(1,'rgba(0,0,0,1)'); x.globalCompositeOperation='destination-out'; x.fillStyle=gr; x.fillRect(0,0,64,128); TRK.tex=new THREE.CanvasTexture(c); TRK.tex.wrapT=THREE.RepeatWrapping; }
  const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({map:TRK.tex,vertexColors:true,transparent:true,depthWrite:false,roughness:.55,metalness:0,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3})); m.frustumCulled=false; m.renderOrder=2; TRK.mesh=m; TRK.k=0; TRK.last=[null,null,null,null]; world.add(m); }
const TRK_S={fangoProf:[.1,.07,.04,.85,.25],fango:[.13,.09,.05,.78,.3],neve:[.62,.66,.74,.7,.5],sabbia:[.42,.32,.21,.55,.9],terra:[.26,.19,.12,.42,.9],erba:[.2,.22,.11,.45,.9],ghiaccio:[.75,.8,.86,.35,.4],ghiaia:[.3,.28,.25,.22,.9]};
function trkUpd(){ if(!TRK.mesh||TRK.mesh.parent!==world) trkBuild(); const g=TRK.mesh.geometry, P=g.attributes.position, U=g.attributes.uv, C=g.attributes.color; let dirty=false;
  for(let i=0;i<4;i++){ const sp=TRK_S[st.wsurf[i]]; if(!st.contact[i]||!sp){ TRK.last[i]=null; continue; } const cp=st.cp[i], L=TRK.last[i];
    if(!L){ TRK.last[i]={p:cp.clone(),v:0}; continue; } const d=Math.hypot(cp.x-L.p.x,cp.z-L.p.z); if(d<.32) continue; if(d>2.5){ TRK.last[i]={p:cp.clone(),v:0}; continue; }
    const dir=new V(cp.x-L.p.x,0,cp.z-L.p.z).normalize(), lat=new V(-dir.z,0,dir.x).multiplyScalar(.15*(RW/.41)), q=TRK.k%TRK.N, a=q*4; TRK.k++;
    const yA=height(L.p.x,L.p.z)+.025, yB=height(cp.x,cp.z)+.025, v0=L.v, v1=L.v+d/.6;
    P.setXYZ(a,L.p.x-lat.x,yA,L.p.z-lat.z); P.setXYZ(a+1,L.p.x+lat.x,yA,L.p.z+lat.z); P.setXYZ(a+2,cp.x-lat.x,yB,cp.z-lat.z); P.setXYZ(a+3,cp.x+lat.x,yB,cp.z+lat.z);
    U.setXY(a,0,v0); U.setXY(a+1,1,v0); U.setXY(a+2,0,v1); U.setXY(a+3,1,v1);
    const k=Math.min(1,.6+st.slip[i]*.6+(st.sink||0)*.6); for(let j=0;j<4;j++) C.setXYZW(a+j,sp[0],sp[1],sp[2],sp[3]*k);
    TRK.last[i]={p:cp.clone(),v:v1}; dirty=true; }
  if(dirty){ P.needsUpdate=U.needsUpdate=C.needsUpdate=true; } }
