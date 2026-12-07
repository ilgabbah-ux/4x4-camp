// ======================= FISICA NUOVA (Rapier) =======================
// ruote vere (cilindri), sospensioni con corsa vera, ponti rigidi, ostacoli solidi. Il resto del gioco (fango, acqua, danni, verricello…) resta quello di prima e spinge sul telaio.
let RAP=null;
if(save.fis==='v'&&!save.fisKeep) save.fis='r'; try{ const q=new URLSearchParams(location.search).get('fis'); if(q==='r'||q==='v') save.fis=q; }catch(e){}
/* v180: Rapier (1,2 MB) parte quando il fuoristrada è pronto (vedi loadCar), così il menù si apre prima; al più tardi dopo 8 s */ if(save.fis!=='v') setTimeout(()=>rapLoad(),8000);
function rapOn(){ return !!(RAP&&RAP.ok&&RAP.world&&save.fis!=='v'); }
async function rapLoad(){ if(RAP&&RAP.state!=='fail') return RAP; RAP={ok:false,state:'loading'}; try{ const R=(await import('https://cdn.jsdelivr.net/npm/@dimforge/rapier3d-compat@0.21.0/dist/rapier.mjs')).default; await R.init(); RAP.R=R; RAP.ok=true; RAP.state='ok'; if(TR) rapBuildWorld(); }catch(e){ console.warn('Rapier non caricato',e); RAP.ok=false; RAP.state='fail'; } return RAP; }
function fisTxt(){ if(save.fis==='v') return ['Fisica classica','']; if(rapOn()) return ['⚙️ Fisica nuova attiva','ok']; if(RAP&&RAP.state==='fail') return ['Fisica nuova non disponibile · uso la classica','ko']; return ['Fisica nuova: sto caricando…','ld']; }
const RG_W=0x0001ffff, RG_C=0x00020001;
function hR(x,z){ let h=baseH(x,z); const k=Math.floor(-z/4), L=ROCKB.get(k); if(L) for(const b of L){ const dx=x-b.x, dz=z-b.z; if(dx*dx+dz*dz<b.r*b.r*2.6){ const rh=rockH(b,x,z); if(rh>h) h=rh; } } OBS_NOSTEP=true; h=obsAdj(x,z,h,false); OBS_NOSTEP=false; return h; }
function rapBuildWorld(){ if(!RAP||!RAP.ok||!TR) return; const R=RAP.R; if(RAP.world){ try{ RAP.world.free(); }catch(e){} } RAP.car=null;
  const Wd=new R.World({x:0,y:-9.81,z:0}); Wd.timestep=1/120; Wd.numSolverIterations=8; RAP.world=Wd; RAP.key=TR.id;
  const DX=.3, CH=24; for(let s0=-30;s0<LEN+40;s0+=CH){ const s1=s0+CH; let xmin=1e9,xmax=-1e9; for(let s=s0;s<=s1;s+=2){ const c=CX(Math.max(-40,s)); xmin=Math.min(xmin,c); xmax=Math.max(xmax,c); } const mg=HALF+9+(s1>LEN-20?14:0); xmin-=mg; xmax+=mg;
    const nx=Math.ceil((xmax-xmin)/DX)+1, nz=Math.ceil(CH/DX)+1, Wx=(nx-1)*DX, Lz=(nz-1)*DX, xc=xmin+Wx/2, zc=-(s0+Lz/2); const hs=new Float32Array(nx*nz);
    for(let i=0;i<nx;i++) for(let j=0;j<nz;j++){ hs[i*nz+j]=hR(xmin+i*DX,zc-Lz/2+j*DX); }
    const b=Wd.createRigidBody(R.RigidBodyDesc.fixed().setTranslation(xc,0,zc)); Wd.createCollider(R.ColliderDesc.heightfield(nz-1,nx-1,hs,{x:Wx,y:1,z:Lz}).setFriction(1).setCollisionGroups(RG_W),b); }
  // gradini: lastre solide con lo spigolo vivo (involucro convesso che segue la pendenza)
  for(const o of OBST){ if(o.t!=='step') continue; const pts=[]; for(let u=0;u<=o.len+1e-6;u+=Math.min(.5,o.len/4)) for(let dd=-o.half;dd<=o.half+1e-6;dd+=o.half/3){ const ss=o.s+u-dd*Math.tan(o.a), x=CX(ss)+dd, z=-ss, b=baseH(x,z); pts.push(x,b+o.hg,z, x,b-.5,z); if(u===0){ const s2=ss-o.hg*(o.big?.95:.55), x2=CX(s2)+dd; pts.push(x2,baseH(x2,-s2)-.03,-s2); } } /* faccia del gradino a ~60°: la gomma ci si arrampica come su una roccia vera */
    const P=new Float32Array(pts); const cd=R.ColliderDesc.convexHull(P); if(cd){ const b=Wd.createRigidBody(R.RigidBodyDesc.fixed()); Wd.createCollider(cd.setFriction(1.25).setFrictionCombineRule(R.CoefficientCombineRule.Max).setCollisionGroups(RG_W),b); } } /* la gomma sulla roccia del gradino tiene anche se arrivi dalla sabbia */
  // tronchi: cilindri veri
  for(const o of OBST){ if(o.t!=='log') continue; const AX=logAxis(o), ang=Math.atan2(CX(o.s+1)-CX(o.s-1),2); const q=new THREE.Quaternion().setFromEuler(new THREE.Euler(0,-ang-o.a,Math.atan(AX[1]),'YXZ')).multiply(new THREE.Quaternion().setFromAxisAngle(new V(0,0,1),Math.PI/2));
    const b=Wd.createRigidBody(R.RigidBodyDesc.fixed().setTranslation(CX(o.s)+(o.off||0),AX[0],-o.s).setRotation({x:q.x,y:q.y,z:q.z,w:q.w})); Wd.createCollider(R.ColliderDesc.cylinder(o.half,o.r).setFriction(.9).setCollisionGroups(RG_W),b); }
}
function rapCarKey(){ return [save.veh,prevVeh,RW,LN,MASS,VEH.solidF?1:0,own('lift')?1:0,own('g33')?1:0,TR&&TR.id].join('|'); }
function rapBuildCar(){ const R=RAP.R, Wd=RAP.world; if(RAP.car) for(const b of RAP.car.bodies) try{ Wd.removeRigidBody(b); }catch(e){}
  const liftK=(own('lift')?1.3:1)*(1+(VEH.lift||0)*3), solidF=!!VEH.solidF, solidR=!VEH.indepR;
  const tIFS=[-.075*liftK,.095*liftK], tAx=solidF?[-.17*liftK,.15*liftK]:[-.12*liftK,.13*liftK], rollF=.5*liftK, rollR=(solidF?.6:.24)*liftK;
  const mC=MASS/4, kW=mC*66, cW=2*.38*Math.sqrt(kW*mC), mW=30;
  const yW=MOUNTY-LN+.198; // centro ruota a riposo, rispetto al baricentro
  const bodies=[], v3=(x,y,z)=>({x,y,z}), J=(d,a,b)=>Wd.createImpulseJoint(d,a,b,true);
  const ch=Wd.createRigidBody(R.RigidBodyDesc.dynamic().setTranslation(0,0,0).setAdditionalMassProperties(MASS-4*mW-2*60,{x:0,y:-.12,z:0},{x:I.x,y:I.y,z:I.z},{x:0,y:0,z:0,w:1}).setCanSleep(false).setAngularDamping(.1).setLinearDamping(.01)); bodies.push(ch);
  const bx=.92*VS[0], bz=2.15*VS[2];
  { // scocca: pancia tra i ponti, sbalzi davanti e dietro più alti (angolo d'attacco e d'uscita veri)
    const top=.45, b0=yW+.03, b1=yW+.16, zw=Math.abs(WH[0].z)*VS[2], zr=Math.abs(WH[2].z)*VS[2];
    Wd.createCollider(R.ColliderDesc.cuboid(bx,(top-b0)/2,(zw+zr)/2).setTranslation(0,(top+b0)/2,(zr-zw)/2).setDensity(0).setFriction(.5).setCollisionGroups(RG_C),ch);
    /* sbalzi: partono dopo il passaruota (la gomma tocca l'ostacolo prima del paraurti, come su un fuoristrada vero) */
    const zwF=zw+RW*.8, zrF=zr+RW*.8;
    /* paraurti con angolo d'attacco/uscita: il fondo sale verso la punta (~40°), così su un gradino in salita tocca prima la gomma */
    const wedge=(z0,z1,sg)=>{ if(z1-z0<.08) return; const L=z1-z0, bt=Math.min(top-.06,b1+L*.85), P=[]; for(const x of [-bx,bx]) P.push(x,b1,sg*z0, x,bt,sg*z1, x,top,sg*z0, x,top,sg*z1); const cd=R.ColliderDesc.convexHull(new Float32Array(P)); if(cd) Wd.createCollider(cd.setDensity(0).setFriction(.5).setCollisionGroups(RG_C),ch); };
    wedge(zwF,bz,-1); wedge(zrF,bz,1); }
  Wd.createCollider(R.ColliderDesc.cuboid(bx*.93,.32,bz*.6).setTranslation(0,.66,.1).setDensity(0).setFriction(.5).setCollisionGroups(RG_C),ch);
  const lite=(x,y,z,m)=>{ const b=Wd.createRigidBody(R.RigidBodyDesc.dynamic().setTranslation(x,y,z).setAdditionalMassProperties(m,{x:0,y:0,z:0},{x:m*.06,y:m*.06,z:m*.06},{x:0,y:0,z:0,w:1}).setCanSleep(false)); bodies.push(b); return b; };
  const wheels=[], steer=[], susp=[];
  const mkWheel=(par,anc,pos,i)=>{ const w=Wd.createRigidBody(R.RigidBodyDesc.dynamic().setTranslation(pos.x,pos.y,pos.z).setCanSleep(false).setAngularDamping(.05)); bodies.push(w);
    const c=Wd.createCollider(R.ColliderDesc.roundCylinder(.1,RW-.05,.05).setRotation({x:0,y:0,z:Math.sin(Math.PI/4),w:Math.cos(Math.PI/4)}).setMass(mW).setFriction(1).setFrictionCombineRule(R.CoefficientCombineRule.Multiply).setCollisionGroups(RG_C),w);
    const j=J(R.JointData.revolute(anc,v3(0,0,0),v3(1,0,0)),par,w); j.configureMotorModel(R.MotorModel.ForceBased); wheels[i]={b:w,c,j}; };
  const mkSteer=(par,anc,pos)=>{ const kn=lite(pos.x,pos.y,pos.z,12); const sj=J(R.JointData.revolute(anc,v3(0,0,0),v3(0,1,0)),par,kn); sj.setLimits(-.65,.65); sj.configureMotorModel(R.MotorModel.ForceBased); steer.push(sj); return kn; };
  const axle=(ia,ib,front)=>{ const A=WH[ia], B=WH[ib], z=(A.z+B.z)/2, hx=Math.abs(B.x-A.x)/2; const t=front?tAx:tAx; const sl=lite(0,yW,z,20);
    const pj=J(R.JointData.prismatic(v3(0,yW,z),v3(0,0,0),v3(0,1,0)),ch,sl); pj.setLimits(t[0],t[1]); pj.configureMotorModel(R.MotorModel.ForceBased); const sag=mC*9.81/kW; pj.configureMotorPosition(-sag*.9,2*kW,2*cW);
    const ax=lite(0,yW,z,60); Wd.createCollider(R.ColliderDesc.cylinder(hx*.8,.07).setRotation({x:0,y:0,z:Math.sin(Math.PI/4),w:Math.cos(Math.PI/4)}).setDensity(0).setFriction(.4).setCollisionGroups(RG_C),ax);
    const rj=J(R.JointData.revolute(v3(0,0,0),v3(0,0,0),v3(0,0,1)),sl,ax); const rl=front?rollF:rollR; rj.setLimits(-rl,rl); rj.configureMotorModel(R.MotorModel.ForceBased); rj.configureMotorPosition(0,kW*hx*hx*2*.6,cW*hx*hx*2*.5);
    susp.push({t:'ax',pj,rj,ax,sl,ids:[ia,ib],hx,lim:t});
    for(const [i,sd] of [[ia,A.x<0?-1:1],[ib,B.x<0?-1:1]]){ const pos=v3(WH[i].x,yW,z); if(front){ const kn=mkSteer(ax,v3(sd*hx,0,0),pos); mkWheel(kn,v3(0,0,0),pos,i); } else mkWheel(ax,v3(sd*hx,0,0),pos,i); } };
  const indep=(i,front)=>{ const W=WH[i], pos=v3(W.x,yW,W.z); const sl=lite(pos.x,pos.y,pos.z,18); const t=front?tIFS:tAx;
    const pj=J(R.JointData.prismatic(v3(W.x,yW,W.z),v3(0,0,0),v3(0,1,0)),ch,sl); pj.setLimits(t[0],t[1]); pj.configureMotorModel(R.MotorModel.ForceBased); const sag=mC*9.81/kW; pj.configureMotorPosition(-sag*.9,kW,cW);
    susp.push({t:'in',pj,sl,ids:[i],lim:t}); if(front){ const kn=mkSteer(sl,v3(0,0,0),pos); mkWheel(kn,v3(0,0,0),pos,i); } else mkWheel(sl,v3(0,0,0),pos,i); };
  if(solidF) axle(0,1,true); else { indep(0,true); indep(1,true); }
  if(solidR) axle(2,3,false); else { indep(2,false); indep(3,false); }
  const loc=bodies.map(b=>{ const t=b.translation(); return new V(t.x,t.y,t.z); });
  RAP.car={ch,bodies,loc,wheels,steer,susp,yW,key:rapCarKey(),lp:null,lq:null,lv:new V(),lw:new V(),spinPrev:[0,0,0,0],slV:[0,0,0,0]};
  rapTeleport(st.pos,st.q,st.vel,st.w); }
function rapTeleport(p,q,v,w){ const c=RAP.car; c.bodies.forEach((b,k)=>{ const r=c.loc[k].clone().applyQuaternion(q); const P=r.clone().add(p); b.setTranslation({x:P.x,y:P.y,z:P.z},true); b.setRotation({x:q.x,y:q.y,z:q.z,w:q.w},true); const vv=new V().copy(w).cross(r).add(v); b.setLinvel({x:vv.x,y:vv.y,z:vv.z},true); b.setAngvel({x:w.x,y:w.y,z:w.z},true); b.resetForces(true); b.resetTorques(true); });
  c.lp=p.clone(); c.lq=q.clone(); c.lv.copy(v); c.lw.copy(w); }
function rapPre(){ if(!RAP.car||RAP.car.key!==rapCarKey()){ rapBuildCar(); return; } const c=RAP.car;
  if(c.lp&&(st.pos.distanceToSquared(c.lp)>1e-8||Math.abs(st.q.dot(c.lq))<.999999)) rapTeleport(st.pos,st.q,st.vel,st.w); }
const _rv=new V(), _rq=new THREE.Quaternion();
function rapWheels(dt,inp,thr,brake,low,Fmax,vmax,semiK,gomK){ const R=RAP.R, c=RAP.car, Wd=RAP.world; let contacts=0;
  const chQ=st.q, upv=new V(0,1,0).applyQuaternion(chQ), fwv=new V(0,0,-1).applyQuaternion(chQ);
  for(const sj of c.steer) sj.configureMotorPosition(-(st.steer+(st.stOff||0)),MASS*28,MASS*1.1);
  const om=[0,0,0,0], lim=[0,0,0,0];
  for(let i=0;i<4;i++){ const w=c.wheels[i]; const t=w.b.translation(), r=w.b.rotation(); const P=new V(t.x,t.y,t.z);
    _rq.set(r.x,r.y,r.z,r.w); const ax=new V(1,0,0).applyQuaternion(_rq); const av=w.b.angvel(); om[i]=av.x*ax.x+av.y*ax.y+av.z*ax.z;
    // corsa della sospensione per la grafica: posizione della ruota nel telaio
    const lp=P.clone().sub(st.pos).applyQuaternion(chQ.clone().invert()); const comp=.198+(lp.y-c.yW); const cprev=st.comp[i]; st.comp[i]=comp;
    const vComp=(comp-cprev)/Math.max(dt,1e-4);
    const ray=new R.Ray({x:t.x,y:t.y,z:t.z},{x:-upv.x,y:-upv.y,z:-upv.z}); const hh=Wd.castRayAndGetNormal(ray,RW+.12,true,undefined,RG_C);
    st.contact[i]=0; st.dspin[i]=0;
    if(hh&&hh.timeOfImpact<RW+.07){ const hp=ray.pointAt(hh.timeOfImpact); st.contact[i]=1; contacts++; st.cp[i].set(hp.x,hp.y,hp.z); st.cn[i].set(hh.normal.x,hh.normal.y,hh.normal.z);
      const su=surfAt(hp.x,hp.z); st.wsurf[i]=su; st.surf=su;
      const mu=(1-Math.max(0,st.dmg.gomme-45)/220)*(st.inFord>.12&&!isSoft(su)?.72:1)*muOf(su)*gripMul(su)*(isSoft(su)?(1-(su==='fangoProf'?.6:.5)*st.sink)*Math.pow(2100/MASS,.25):1)*(isSoft(su)?1:1-.28*(st.tmud||0));
      w.c.setFriction(Math.max(.05,mu*1.05)); lim[i]=mu;
      // contatti veri della gomma: spigoli (gradino, tronco, sasso) e colpi (impulso)
      let edge=false, imp=0; Wd.contactPairsWith(w.c,o=>{ Wd.contactPair(w.c,o,(m)=>{ const n=m.normal(); const nu=Math.abs(n.x*upv.x+n.y*upv.y+n.z*upv.z); for(let k=0;k<m.numContacts();k++){ const ci=m.contactImpulse(k); imp+=ci; if(nu<.75&&ci>0) edge=true; } }); });
      (st.el=st.el||[0,0,0,0])[i]=edge?.12:0; if(edge&&inp.gas>0) (st.climbW=st.climbW||[0,0,0,0])[i]=st.time;
      { const kL=imp/Math.max(1e-4,MASS/4*9.81*dt); const asp0=Math.abs(st.vel.dot(fwv)); if(kL>4.5&&asp0>1.7){ const o=Math.min(6,kL-4.5)*Math.max(0,asp0-1.6)/2.5; st.dmg.semiassi+=o*semiK*(inp.gas>.9?2.2:1); st.dmg.gomme+=o*.7*gomK*(inp.gas>.9?1.6:1); if(kL>6.5&&st.time-(st.impT||-9)>.5){ st.impT=st.time; hit(2+o); st.thud=Math.max(st.thud||0,Math.min(1,o/4)); } } }
      // fondo corsa preso forte: botta a semiassi e gomme
      const L=c.susp.find(s=>s.ids.includes(i)); if(L&&vComp>1.8&&comp-.198>L.lim[1]-.02&&st.time-st.bumpT[i]>.4){ st.bumpT[i]=st.time; const k=vComp-1.8; st.dmg.semiassi+=k*5*semiK; st.dmg.gomme+=k*3.5*gomK; if(k>.6) hit(vComp*1.6); }
      if(vComp>1.6&&st.time-(st.thudT||0)>.25){ st.thudT=st.time; st.thud=Math.min(1,(vComp-1.6)/3); }
      (st.fz=st.fz||[0,0,0,0])[i]=MASS*9.81/4*(1+(comp-.198)*6);
    } else { (st.el=st.el||[0,0,0,0])[i]=0; }
    // velocità del suolo sotto la ruota lungo la sua direzione di marcia
    const vw=w.b.linvel(); const wf=fwv.clone(); if(WH[i].f) wf.applyAxisAngle(upv,-st.steer); /* direzione di marcia dal telaio (la ruota gira su se stessa: il suo asse avanti non serve) */ const vg=vw.x*wf.x+vw.y*wf.y+vw.z*wf.z; const vs=-om[i]*RW;
    { const raw=st.contact[i]?Math.min(1,Math.max(0,Math.abs(vs-vg)-.25)/Math.max(1.5,Math.abs(vg)+.8)):0; st.slip[i]=lerp(st.slip[i]||0,raw,.25); } st.spin[i]+= -om[i]*dt;
  }
  // trasmissione
  const g=inp.gas||0, rev=thr<0, dmgK=(1-Math.max(0,st.dmg.semiassi-45)/260)*(1-Math.max(0,st.dmg.coppa-60)/300)*((st.cut||0)>0?.12:1);
  const pedal=rev?.8:(g>0?(low?.45+.55*g:g):0); const Ttot=Fmax*RW*pedal*dmgK;
  const vt=rev?-(vmax*(low?.6:.3)):(low?(save.lowFast?4.5:3.2)*(.2+.8*g):vmax*(.25+.75*g)); const wT=-vt/RW;
  const awd=st.awd!==false, AX=[[0,1,st.lock&&hasLockF()],[2,3,st.lock]];
  AX.forEach(([a,b,lk],k)=>{ let Tax=awd?Ttot/2:(k?Ttot:0); let f=1; if(!lk){ const d=Math.abs(om[a]-om[b]); f=Math.max(.07,Math.min(1,1-(d-1.5)/4)); if(f<.6){ if(Math.abs(om[a])>Math.abs(om[b])) st.dspin[a]=1; else st.dspin[b]=1; } }
    for(const i of [a,b]){ const j=c.wheels[i].j;
      if(brake){ j.configureMotorVelocity(0,1e6); j.setMotorMaxForce(5200*RW*(inp.brk||1)); }
      else if(pedal>0){ j.configureMotorVelocity(wT,1e6); j.setMotorMaxForce(Tax/2*f*(lk?1.7:1)); }
      else { j.configureMotorVelocity(0,1e6); j.setMotorMaxForce(low?ENG.eb*RW/4:70); }
      (st.dv=st.dv||[0,0,0,0])[i]=Tax/2*f/RW; } });
  // resistenza al rotolamento e fango che tiene
  const sp=st.vel.dot(fwv); for(let i=0;i<4;i++){ if(!st.contact[i]) continue; const su=st.wsurf[i]; const rr=(CRR[su]||.02)*(isSoft(su)?Math.pow(MASS/2100,.35):1)+(isSoft(su)?sinkRR(su,thr):0)+(IPPO&&su==='fangoProf'?st.sink*(st.winch&&st.winch.pull?.1:2.2):0)+(CUMULO&&su==='neve'?st.sink*(st.winch&&st.winch.pull?.1:st.chainsOn?.35:1.9):0); /* Pozza dell'Ippopotamo: il fango tiene come colla, si esce col verricello o con gli amici */ c.rr=(c.rr||0)+rr*MASS*9.81/4; }
  return contacts; }
function rapPost(dt,F,T){ const c=RAP.car, ch=c.ch;
  F.y+=9.81*MASS; // la gravità la mette Rapier
  { const sp=st.vel.dot(fw); if(c.rr){ F.addScaledVector(new V(fw.x,0,fw.z).normalize(),-Math.sign(sp)*Math.min(c.rr,Math.abs(sp)*MASS/dt*.3)); c.rr=0; } }
  // chi ha cambiato la velocità a mano (botte, guadi, remata): lo applico a tutto il mezzo
  const dv=st.vel.clone().sub(c.lv), dw=st.w.clone().sub(c.lw); if(dv.lengthSq()>1e-8||dw.lengthSq()>1e-8){ for(const b of c.bodies){ const v=b.linvel(); b.setLinvel({x:v.x+dv.x,y:v.y+dv.y,z:v.z+dv.z},true); } const a=ch.angvel(); ch.setAngvel({x:a.x+dw.x,y:a.y+dw.y,z:a.z+dw.z},true); }
  ch.resetForces(true); ch.resetTorques(true); ch.addForce({x:F.x,y:F.y,z:F.z},true); ch.addTorque({x:T.x,y:T.y,z:T.z},true);
  RAP.world.timestep=dt; RAP.world.step();
  const t=ch.translation(), r=ch.rotation(), v=ch.linvel(), a=ch.angvel(); st.pos.set(t.x,t.y,t.z); st.q.set(r.x,r.y,r.z,r.w); st.vel.set(v.x,v.y,v.z); st.w.set(a.x,a.y,a.z);
  c.lp.copy(st.pos); c.lq.copy(st.q); c.lv.copy(st.vel); c.lw.copy(st.w); }
// ======================= fine fisica nuova =======================
