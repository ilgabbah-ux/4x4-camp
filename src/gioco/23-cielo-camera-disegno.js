let skyNow=-1; const HAZE=new THREE.Color(0x9ea7b0); let HAZEK=0;
function setSky(t){ if(Math.abs(t-skyNow)<.004) return; skyNow=t; let a=SKY[0],b=SKY[1]; if(t>SKY[1][0]){ a=SKY[1]; b=SKY[2]; } const k=(t-a[0])/(b[0]-a[0]);
  const top=hexc(a[1]).lerp(hexc(b[1]),k), bot=hexc(a[2]).lerp(hexc(b[2]),k);
  skyU.top.value.copy(top); skyU.bot.value.copy(bot); skyU.cloudCol.value.copy(hexc(a[6]).lerp(hexc(b[6]),k));
  const night=sstep(.5,1,t); skyU.sunSize.value=lerp(1,.35,night); skyU.sunCol.value.copy(hexc(a[5]).lerp(hexc(b[5]),k)).multiplyScalar(lerp(1,.6,night)); skyU.cloud.value=TR&&TR.theme==='neve'?.75:.5;
  if(!skyU.photo.value) skyU.photo.value=tex('cielo',false); skyU.photoK.value=TX.cielo&&TX.cielo.userData.ok?clamp(1-sstep(.25,.7,t),0,1)*(WX==='sereno'||WX==='random'?.85:WX==='nebbia'?0:.35)*(TR&&TR.theme==='neve'?0:1):0;
  scene.fog.color.copy(bot).lerp(top,.25); if(HAZEK>0){ const dk=1-sstep(.3,.8,t); scene.fog.color.lerp(HAZE,HAZEK*dk); } sun.intensity=lerp(a[3],b[3],k); sun.color.copy(hexc(a[5]).lerp(hexc(b[5]),k)); hemi.intensity=lerp(a[4],b[4],k);
  if(TR&&TR.night){ sun.intensity=Math.max(sun.intensity,.32); hemi.intensity=Math.max(hemi.intensity,.12); sun.color.set(0x9fb4ff); hemi.color.set(0x8fa6d8); hemi.groundColor.set(0x3a4050); } else { hemi.color.set(0xcfe2ff); hemi.groundColor.set(0x5a4630); }
  if(document.body.classList.contains('incamp')&&TR&&!TR.night){ const n=sstep(.5,1,t); if(n>0){ sun.intensity=Math.max(sun.intensity,.3*n); hemi.intensity=Math.max(hemi.intensity,.16*n); sun.color.lerp(new THREE.Color(0x9fb4ff),n); hemi.color.lerp(new THREE.Color(0x7f96c8),n); hemi.groundColor.lerp(new THREE.Color(0x30343f),n); } }
  stars.material.opacity=clamp((t-.55)*2.2,0,1)*(TR&&TR.theme==='neve'?.55:1)*(WX==='sereno'?1:0); weatherSky(); refreshEnv(t); sunBase=sun.intensity; hemiBase=hemi.intensity; }
const joy={x:0,y:0,on:false}; { const J=$('#joy'), K=J.querySelector('i'); const mv=e=>{ const r=J.getBoundingClientRect(); let x=(e.clientX-r.left-r.width/2)/(r.width/2), y=(e.clientY-r.top-r.height/2)/(r.height/2); const L=Math.hypot(x,y); if(L>1){ x/=L; y/=L; } joy.x=x; joy.y=y; K.style.setProperty('--jx',x*40+'px'); K.style.setProperty('--jy',y*40+'px'); };
  J.addEventListener('pointerdown',e=>{ e.preventDefault(); joy.on=true; try{J.setPointerCapture(e.pointerId);}catch(_){} mv(e); }); J.addEventListener('pointermove',e=>{ if(joy.on) mv(e); });
  for(const t of ['pointerup','pointercancel','lostpointercapture']) J.addEventListener(t,()=>{ joy.on=false; joy.x=joy.y=0; K.style.setProperty('--jx','0px'); K.style.setProperty('--jy','0px'); }); }
function updCamp(dt){
  if(cs&&cs.lanL){ const n=cs.night||0; cs.lanL.intensity=n>.35&&cs.lanL.userData.fol[0].visible?3.2*n:0; if(cs.obj_bulbs) cs.obj_bulbs.emissiveIntensity=n>.35?2.4:.3; }
  if(cs&&cs.step>0&&!cs.party&&!cs.sleeping&&save.voci){ cs.chatT=(cs.chatT??25)-dt; if(cs.chatT<0){ cs.chatT=40+Math.random()*40; const L=[['Costa','c_pesce'],['Mirco','m_ballo'],['Purcello','p_cassa'],['Costa','c_trote'],['Gusta','gu_c1','«Questa legna la trincio io, scansatevi»'],['Gusta','gu_c2','«Al Ranch la festa dura fino a mattina»'],['Renard','r_c1','«Domani sistemo tutto. Forse»'],['Linus','l_c1','«Mi sono bruciato col marshmallow. Classico»'],['Giacu','gi_c1','«Chi ha portato le birre? Io ho portato la sete»'],['Daniel','d_c1','«Aspettate, foto col drone prima di mangiare!»'],['Mirco','m_c1','«Stasera ballo come se non ci fosse un domani… e infatti domani non lavoro»'],['Costa','c_c1','«Salsiccia? No grazie, io aspetto il pesce»'],['Purcello','p_c1','«Chi perde a ballare dorme in tenda col Gusta»'],['Gabbah','g_c1','«Questa è la vita, ragazzi»']]; const U=cs.chatU||(cs.chatU=[]); const LL=L.filter(x=>!U.includes(x[1])); const q=(LL.length?LL:L)[Math.random()*(LL.length||L.length)|0]; U.push(q[1]); if(U.length>8) U.shift(); if(q[2]&&vBusy<performance.now()) toast('🔥 '+q[0],q[2]); say(q[0],'',q[1]); } }
  $('#cPau').hidden=!cs||cs.sleeping||!!cs.packing||!$('#msg').hidden; document.body.classList.toggle('incamp',!!cs&&cs.step>=0); { const show=!!cs&&cs.step>=0&&!cs.party&&!cs.mini&&!cs.walk&&!cs.sleeping; $('#tasks').hidden=!show; $('#mmap').hidden=!show; if(show) drawMap(); } $('#joy').hidden=!(cs&&cs.step>=0&&!cs.mini&&!cs.sleeping&&!cs.walk&&!cs.party&&$('#sheet').hidden);
  cs.t+=dt; cs.stepT+=dt; updUnload(dt); updPack(dt); sedieSync(); updReq(dt); updStars(dt);
  if(cs.step===0&&cs.stepT>3) setStep(1);
  if(cs.step<0){ cs.night=lerp(cs.night,cs.nightTo,1-Math.pow(.92,dt)); setSky(cs.night); updPark(dt); updParts(dt); return; }
  cs.night=lerp(cs.night,cs.nightTo,1-Math.pow(cs.sleeping?.6:.92,dt)); setSky(cs.night);
  const inp=readInput(); const U=man.userData;
  let walk=0;
  if(!cs.mini&&!cs.sleeping&&!cs.walk&&!cs.party&&$('#sheet').hidden){
    const jm=Math.hypot(joy.x,joy.y); const manual=inp.gas||inp.brk||Math.abs(inp.steer)>.15||jm>.15; if(manual) cs.dest=null;
    if(manual) cs.joyW=jm>.15; else if(cs.dest) cs.joyW=false;
    if(cs.dest){ const dx=cs.dest.x-man.position.x, dz=cs.dest.z-man.position.z, dd=Math.hypot(dx,dz); const want=Math.atan2(-dx,-dz); let da=want-man.rotation.y; da=((da+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI;
      man.rotation.y+=clamp(da,-8*dt,8*dt); walk=Math.abs(da)<1.2?(dd>6?3.3:2.4):0; if(dd<(cs.dest.near||.4)||(STEPS[cs.step]&&STEPS[cs.step].target&&nearTarget()&&cs.dest.auto)){ cs.dest=null; walk=0; } }
    else if(jm>.15){ const f=new V(); cam.getWorldDirection(f); f.y=0; f.normalize(); const r=new V(-f.z,0,f.x); const dir=r.multiplyScalar(joy.x).addScaledVector(f,-joy.y); const want=Math.atan2(-dir.x,-dir.z); let da=want-man.rotation.y; da=Math.atan2(Math.sin(da),Math.cos(da)); man.rotation.y+=clamp(da,-9*dt,9*dt); walk=jm>.88?3.6:2.5*Math.min(1,jm/.88); }
    else { man.rotation.y-=inp.steer*2.6*dt; walk=inp.gas?1.9:inp.brk?-1:0; }
    cs.wv=lerp(cs.wv||0,walk,1-Math.pow(walk===0?.0005:.02,dt)); if(Math.abs(cs.wv)<.05) cs.wv=0; walk=cs.wv; cs.idleT=(walk===0&&!cs.dest&&!joy.on&&!inp.gas&&!inp.brk&&!inp.steer)?(cs.idleT||0)+dt:0;
    const d=new V(-Math.sin(man.rotation.y),0,-Math.cos(man.rotation.y));
    man.position.addScaledVector(d,walk*dt);
    { const dx=man.position.x-cs.C.x, dz=man.position.z-cs.C.z, dd=Math.hypot(dx,dz); if(dd<1.05&&dd>1e-3){ man.position.x=cs.C.x+dx/dd*1.05; man.position.z=cs.C.z+dz/dd*1.05; } }
    // non attraversare il fuoristrada e restare nella radura
    for(const o of [-1.3,0,1.3]){ const cx=st.pos.x+fw.x*o, cz=st.pos.z+fw.z*o; const dx=man.position.x-cx, dz=man.position.z-cz, dd=Math.hypot(dx,dz); if(dd<1.35&&dd>1e-3){ man.position.x=cx+dx/dd*1.35; man.position.z=cz+dz/dd*1.35; } }
    const dc=man.position.clone().sub(cs.C); dc.y=0; if(dc.length()>17){ dc.setLength(17); man.position.x=cs.C.x+dc.x; man.position.z=cs.C.z+dc.z; }
    // muri ed edifici: ci si gira intorno; se la camminata automatica ci resta contro si ferma
    { const px=man.position.x, pz=man.position.z; if(wallOut(man.position,.35)&&cs.dest){ cs.wallT=(cs.wallT||0)+dt;
        // v196: contro una fiancata si scivola di lato, dalla parte più vicina alla meta, invece di restare fermi a spingere
        const nx=man.position.x-px, nz=man.position.z-pz, nl=Math.hypot(nx,nz); if(nl>1e-5){ const tx=-nz/nl, tz=nx/nl; if(!cs.wallS) cs.wallS=(cs.dest.x-px)*tx+(cs.dest.z-pz)*tz<0?-1:1; const k=cs.wallS*Math.abs(walk)*dt*.8; man.position.x+=tx*k; man.position.z+=tz*k; }
        if(cs.wallT>4){ cs.dest=null; cs.wallT=0; } } else { cs.wallT=Math.max(0,(cs.wallT||0)-dt); if(!cs.wallT) cs.wallS=0; } }
    if(Math.abs(walk)>0){ cs.walkPh+=dt*Math.abs(walk)*(walk>3?4.8:4.2); if(Math.abs(Math.sin(cs.walkPh))<.12&&cs.lastStep!==Math.round(cs.walkPh/Math.PI)){ cs.lastStep=Math.round(cs.walkPh/Math.PI); auBurst(260+Math.random()*120,.07,.18,'lowpass',1); } }
    man.position.y=height(man.position.x,man.position.z);
  }
  // pose
  const sw=Math.abs(walk)>0?Math.sin(cs.walkPh):0;
  const run=clamp((Math.abs(walk)-2.4)/1.2,0,1); U.L.rotation.x=sw*(.6+run*.35); U.R.rotation.x=-sw*(.6+run*.35); U.AL.rotation.x=-sw*(.5+run*.45); U.AR.rotation.x=sw*(.5+run*.45); U.hips.position.y=.95+Math.abs(sw)*(.03+run*.05); U.hips.rotation.x=-run*.12*Math.min(1,Math.abs(walk)); U.AL.rotation.z=0; U.AR.rotation.z=0;
  if(U.logs.visible){ U.AL.rotation.x=U.AR.rotation.x=1.2; }
  if(cs.mini){ const id=cs.mini.S.id; cs.animT+=dt; const a=cs.anim===id?cs.animT:9;
    if(id==='legna'){ if(KIT.legna==='motosega'){ U.saw.visible=true; U.axe.visible=false; U.AR.rotation.x=1.25+(a<.6?Math.sin(cs.t*60)*.04:0); U.AL.rotation.x=1.1; U.hips.position.y=.88; if(a<.6&&Math.random()<.5) emit(cs.pos.dead.clone().add(new V(0,.9,0)),new V((Math.random()-.5)*2,1+Math.random(),(Math.random()-.5)*2),[.9,.78,.55]); }
      else { const s=a<.18?lerp(.9,2.8,a/.18):a<.3?lerp(2.8,.7,(a-.18)/.12):.9; U.AR.rotation.x=s; U.AL.rotation.x=s*.8; U.axe.visible=true; } }
    if(id==='amaca'){ U.AR.rotation.x=2.6+Math.sin(cs.t*14)*(a<.6?.4:.05); U.AL.rotation.x=2.3+Math.cos(cs.t*14)*(a<.6?.4:.05); }
    if(id==='fuoco'||id==='cena'){ U.hips.position.y=.55; U.L.rotation.x=1.5; U.R.rotation.x=-.3; U.AR.rotation.x=1.2+(id==='fuoco'&&a<.3?Math.sin(a*40)*.4:0); U.AL.rotation.x=1.1; } }
  else if(!U.logs.visible){ U.axe.visible=false; U.saw.visible=false; }
  if(cs.walk) updWalk(dt);
  updCarry(dt);
  if(cs.autoAct!=null){ if(cs.autoAct!==cs.step||cs.mini) cs.autoAct=null; else if(nearTarget()||(!cs.dest&&(()=>{ const S=STEPS[cs.step], p=S&&S.target&&cs.pos[S.target]; return p&&Math.hypot(man.position.x-p.x,man.position.z-p.z)<5; })())){ cs.autoAct=null; cs.dest=null; cs.forceNear=true; $('#actB').click(); cs.forceNear=false; } }
  if(cs.party) updParty(dt);
  updFriends(dt);
  if(cs.sleeping){ U.L.rotation.x=U.R.rotation.x=0; U.L.rotation.z=.05; U.R.rotation.z=-.05; U.AL.rotation.x=U.AR.rotation.x=.75; U.AL.rotation.z=.35; U.AR.rotation.z=-.35; U.hips.position.y=.95; } else if(U.L.rotation.z){ U.L.rotation.z=U.R.rotation.z=0; }
  if(KIT.riparo==='maggiolina'){ cs.rttO=lerp(cs.rttO||0,cs.rttT||0,1-Math.pow(.05,dt)); const u=rtt.userData; const th=cs.rttO*.62; u.lidP.rotation.x=th; u.tela.scale.y=Math.max(.001,Math.sin(th)*1.64); }
  // segno giallo
  const mk=cs.obj.mk; mk.userData.ar.position.y=3.4+Math.sin(cs.t*3)*.3; mk.userData.ar.visible=cs.walk?true:!nearTarget(); const pu=1+Math.sin(cs.t*4)*.08; mk.userData.ring.scale.set(pu,pu,pu); mk.userData.ring.material.opacity=.65+Math.sin(cs.t*4)*.3;
  // pulsante azione
  const S=STEPS[cs.step]; const busy=cs.walk||cs.party||!$('#sheet').hidden; const nt=S&&S.target&&nearTarget()&&!cs.mini&&!cs.sleeping&&!busy;
  $('#actB').hidden=!nt||!S.target||!!cs.unloading||!!cs.packing||!!cs.mini||!!cs.walk||!!cs.sleeping||!!cs.party||(S.id==='dormi'&&!!cs.walkDone); { const a=typeof S.action==='function'?S.action():S.action, tp=S.target&&cs.pos[S.target], dm=tp?Math.round(Math.hypot(man.position.x-tp.x,man.position.z-tp.z)):0, key=nt+'|'+a+'|'+dm; if(cs.actK!==key){ cs.actK=key; const B=$('#actB'); B.textContent=nt?a:'▶ '+a; if(!nt&&dm>2){ const sp=document.createElement('span'); sp.className='dst'; sp.textContent=dm+' m'; B.append(sp); } } }
  $('#goB').hidden=true; $('#unlB').hidden=!(S&&(S.id==='scarica'||S.id==='smonta')&&!cs.mini&&!cs.party&&!cs.sleeping);
  // minigioco
  if(!cs.mini&&cs.obj.stove.userData.fl.visible&&cs.cook) cs.obj.stove.userData.fl.visible=false;
  if(cs.mini&&cs.mini.mash){ const m=cs.mini; m.fill=Math.max(0,m.fill-dt*.16); cs.fire=Math.max(.15,m.fill*.9); drawMini(); }
  else if(cs.mini){ const m=cs.mini; const inZ=!m.cook&&Math.abs(m.x-m.zc)<m.t.zone/2; m.x+=m.dir*dt*m.t.speed*(inZ?.6:1); if(m.x>1){ m.x=1; m.dir=-1; if(m.cook){ cs.cook='bruciata'; closeMini(); toast('Bruciate!','pazienza, si mangia lo stesso'); setStep(cs.step+1); } } if(m.x<0){ m.x=0; m.dir=1; } $('#miniM').style.left=(m.x*100)+'%'; drawGauge(); }
  // fuoco
  if(cs.lit&&Math.random()<dt*14){ const p=cs.C.clone().add(new V((Math.random()-.5)*.5,.5,(Math.random()-.5)*.5)); emit(p,new V((Math.random()-.5)*.8,1.6+Math.random()*2.2,(Math.random()-.5)*.8),[1,.5+Math.random()*.35,.12],{k:3,s:.04+Math.random()*.03,life:1.2+Math.random()}); }
  const f=cs.lit?1:cs.fire*.5; const fl=cs.obj.flames; const k=f*(1+Math.sin(cs.t*17)*.08+Math.sin(cs.t*7.3)*.06); fl.scale.set(f,k,f);
  fl.children.forEach((c,i)=>{ const d=c.userData.fl; if(d){ d.t=(d.t+dt*d.sp)%1; const u=d.t; c.position.set(d.x*(1-u*.5),.18+u*.8*d.h,d.z*(1-u*.5)); const sc=(1-u*.65)*d.s; c.scale.set(sc*.62,sc*(1.1+u*.5),1); c.material.opacity=Math.min(1,Math.sin(u*Math.PI)*1.6)*.9; c.material.rotation=d.r+Math.sin(cs.t*7+d.ph)*.18; } else c.scale.setScalar((1.4-i%3*.3)*(1+Math.sin(cs.t*(11+i))*.12)); });
  const fk=f*(17+Math.sin(cs.t*23)*3.5+Math.sin(cs.t*9)*2.5+(Math.random()<.04?4:0)); cs.obj.fl.intensity=fk; cs.obj.fl.position.x=cs.C.x+Math.sin(cs.t*11)*.08; cs.obj.fl.position.z=cs.C.z+Math.cos(cs.t*8.3)*.08; cs.obj.fill.intensity=f*(2.6+Math.sin(cs.t*6)*.4)*(.4+.6*sstep(.3,.8,cs.night));
  { const F=cs.obj.ffly, op=sstep(.45,.85,cs.night)*(cs.party?.5:1); F.material.opacity=op*(.75+Math.sin(cs.t*3.1)*.25); F.visible=op>.01; if(F.visible){ const A=F.geometry.attributes.position; F.userData.B.forEach((b,i)=>{ const t=cs.t*.5+b[3]; const x=b[0]+Math.sin(t*1.3)*1.2, z=b[1]+Math.cos(t*.9)*1.2; A.setXYZ(i,x,height(x,z)+b[2]+Math.sin(t*2.2)*.35,z); }); A.needsUpdate=true; } }
  { const SP=cs.obj.sparks; SP.visible=f>.05; if(SP.visible){ const A=SP.geometry.attributes.position; SP.userData.B.forEach((b,i)=>{ b.t+=dt*b.sp*(cs.party?1.5:1); if(b.t>1){ b.t=0; b.x=(Math.random()-.5)*.5; b.z=(Math.random()-.5)*.5; } const u=b.t; A.setXYZ(i,cs.C.x+b.x+b.wx*u*u+Math.sin(cs.t*3+i)*.08*u,cs.C.y+.4+u*b.h*f,cs.C.z+b.z+b.wz*u*u); }); A.needsUpdate=true; SP.material.opacity=.95*f; SP.material.size=.11+.04*Math.sin(cs.t*20); }
    cs.obj.smoke.children.forEach(c=>{ const d=c.userData; d.t=(d.t+dt*d.sp)%1; const u=d.t; c.position.set(Math.sin(u*3+d.r)*.4*u+u*.9,1.1+u*5.5,Math.cos(u*2+d.r)*.3*u); c.scale.setScalar(.6+u*2.8); c.material.opacity=f*Math.sin(u*Math.PI)*.2*(1-cs.night*.7); c.material.rotation=d.r+u; }); }
  { const M=cs.obj.mk, hideMk=nearTarget()||!!cs.mini||!!cs.party||!!cs.walk&&false; for(const k of ['ring','beam']) if(M.userData[k]) M.userData[k].visible=!hideMk; if(M.children[1]) M.children[1].visible=!hideMk; }
  cs.obj.ember.material.opacity=cs.lit?.55+Math.sin(cs.t*5)*.15:cs.fire*.3; cs.obj.halo.material.opacity=f*(.22+Math.sin(cs.t*13)*.04);
  if(cs.lit&&Math.random()<.3) emit(cs.C.clone().add(new V((Math.random()-.5)*.4,.8,(Math.random()-.5)*.4)),new V((Math.random()-.5)*.6,2.5+Math.random()*2,(Math.random()-.5)*.6),[1,.6,.2],{s:.04,life:1.2,k:3});
  if((cs.lit||cs.fire>0)&&Math.random()<dt*(cs.lit?5:9)) emit(cs.C.clone().add(new V(0,1.1,0)),new V((Math.random()-.5)*.3,.9,(Math.random()-.5)*.3),cs.lit?[.35,.33,.32]:[.75,.74,.72],{k:3,s:.5,g:4,a:.28,life:4});
  if(cs.cool){ const nl=sstep(.35,.7,cs.night); cs.cool.userData.ll.intensity=cs.cool.visible?nl*3:0; for(const L of [cs.cool.userData.ll,cs.lanL]) if(L&&L.userData.fol){ const [o,y]=L.userData.fol; L.position.copy(o.position); L.position.y+=y; } cs.cool.userData.lb.material.emissiveIntensity=nl*2; }
  updParts(dt);
  // fuoristrada fermo col freno a mano
  updPark(dt);
}
const camRay=new THREE.Raycaster(), LMK=[]; let occFor=null, occL=[];
function bigMesh(o){ if(!o.isMesh||o.isInstancedMesh||!o.visible) return false; if(o.material&&o.material.transparent) return false; const g=o.geometry; if(!g.boundingSphere) g.computeBoundingSphere(); const sc=o.getWorldScale(new V()); return g.boundingSphere.radius*Math.max(sc.x,sc.y,sc.z)>1.1; }
function camOcc(from,want){ const lk=from.clone().add(new V(0,1.2,0)), d=want.clone().sub(lk), L=d.length(); if(L<.5) return; camRay.set(lk,d.divideScalar(L)); camRay.far=L+.6; camRay.camera=cam;
  if(occFor!==cs){ occFor=cs; occL=[]; const c=st.pos; world.traverse(o=>{ if(o.isMesh&&!o.isInstancedMesh&&o.geometry.attributes.position.count<6000){ const p=o.getWorldPosition(new V()); if(p.distanceTo(c)<70) occL.push(o); } }); }
  const hit=camRay.intersectObjects(occL.concat(fcars.children,[campGroup],curRoot?[curRoot]:(carRoot?[carRoot]:[])),true).find(h=>bigMesh(h.object)&&!isAncestor(man,h.object));
  let dist=hit?hit.distance-.6:1e9;
  // tronchi (alberi del bosco, pini dell'amaca, albero secco): niente telecamera dentro al legno
  { const cyl=[]; const k=Math.floor(-lk.z/4); for(let kk=k-3;kk<=k+3;kk++){ const T=TREEB.get(kk); if(T) for(const t of T) if(!t.car) cyl.push([t.x,t.z,(t.r||.4)+.45]); }
    if(campMode&&cs&&cs.pos){ for(const kx of ['hamA','hamB','dead']){ const q=cs.pos[kx]; if(q) cyl.push([q.x,q.z,kx==='dead'?.9:.7]); } }
    const dx=d.x, dz=d.z, a2=dx*dx+dz*dz; if(a2>1e-6) for(const [cx,cz,r] of cyl){ const fx=lk.x-cx, fz=lk.z-cz; const b=2*(fx*dx+fz*dz), c=fx*fx+fz*fz-r*r; if(c<0) continue; const disc=b*b-4*a2*c; if(disc<0) continue; const t=(-b-Math.sqrt(disc))/(2*a2); if(t>0&&t<L+.6){ dist=Math.min(dist,t-.35); } } }
  if(dist<L){ want.copy(lk).addScaledVector(d,Math.max(1.2,dist)); want.y+=.5; } }
function isAncestor(a,o){ while(o){ if(o===a) return true; o=o.parent; } return false; }
function campCamera(dt){
  if(cs.step<0){ const f=new V(fw.x,0,fw.z).normalize(); const M=cs.markP||st.pos; const want=st.pos.clone().addScaledVector(f,-7).addScaledVector(cs.rt,6).add(new V(0,4,0)); const look=st.pos.clone().lerp(M,.55).add(new V(0,1.5,0)); camOcc(st.pos,want); if(first){ camPos.copy(want); camLook.copy(look); first=false; } camPos.lerp(want,1-Math.pow(.05,dt)); camLook.lerp(look,1-Math.pow(.01,dt)); cam.position.copy(camPos); cam.lookAt(camLook); return; }
  if(cs.camYaw==null) cs.camYaw=man.rotation.y;
  /* v196: omino fermo = visuale ferma (prima dopo 1,3 s girava da sola verso il prossimo compito, e lasciando la levetta finiva il giro alle spalle dell'omino) */
  if(cs.mini||cs.sleeping||cs.walk||cs.party||!(cs.idleT>0||cs.joyW&&!joy.on)){ const rate=cs.joyW?.6*dt:1-Math.pow(.25,dt);
    let d=man.rotation.y-cs.camYaw; d=Math.atan2(Math.sin(d),Math.cos(d)); cs.camYaw+=d*rate; }
  const yaw=cs.camYaw, back=new V(Math.sin(yaw),0,Math.cos(yaw));
  const side=new V(Math.cos(yaw),0,-Math.sin(yaw));
  const sa=KIT.riparo==='maggiolina'?st.pos.clone().add(new V(0,.6,0)):cs.pos.ham;
  const want=cs.sleeping?sa.clone().addScaledVector(cs.rt,-4.6).addScaledVector(cs.fh,-2.2).add(new V(0,2.3,0)):cs.mini?man.position.clone().addScaledVector(side,3.8).addScaledVector(back,2.4).add(new V(0,2.1,0)):man.position.clone().addScaledVector(back,6.6+Math.min(1,Math.abs(cs.wv||0)/3.6)*.8).add(new V(0,4.1,0));
  const gh=height(want.x,want.z)+1.2; if(want.y<gh) want.y=gh;
  camOcc(man.position,want);
  const look=cs.sleeping?sa.clone().add(new V(0,.9,0)):cs.mini?man.position.clone().add(new V(0,.35,0)):man.position.clone().add(new V(0,.8,0)).addScaledVector(back,-3.2);
  if(first){ camPos.copy(want); camLook.copy(look); first=false; }
  const fast=cs.mini?.004:.02; camPos.lerp(want,1-Math.pow(fast,dt)); camLook.lerp(look,1-Math.pow(cs.mini?.001:.005,dt)); cam.position.copy(camPos); cam.lookAt(camLook);
}

/* ---------- Solchi delle gomme ---------- */
const RUTN=3500; const rutM=new THREE.InstancedMesh(new THREE.PlaneGeometry(.27,.34).rotateX(-Math.PI/2),new THREE.MeshStandardMaterial({color:0xffffff,roughness:.9,transparent:true,opacity:.62,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,envMapIntensity:.08}),RUTN);
rutM.count=0; rutM.frustumCulled=false; rutM.receiveShadow=true; scene.add(rutM); let rutI=0; const rutLast=[new V(),new V(),new V(),new V()];
const RUTC={ghiaia:new THREE.Color(.42,.4,.37),sabbia:new THREE.Color(.55,.46,.32),galleria:null,terra:new THREE.Color(.33,.25,.16),fango:new THREE.Color(.12,.08,.05),fangoProf:new THREE.Color(.09,.06,.035),erba:new THREE.Color(.2,.24,.12),neve:new THREE.Color(.55,.62,.75),acqua:null,roccia:null,ghiaccio:new THREE.Color(.7,.8,.9)};
function clearRuts(){ rutM.count=0; rutI=0; for(const v of rutLast) v.set(1e9,0,0); }
function updRuts(){ const M=new THREE.Matrix4(), Q=new THREE.Quaternion(), S=new V(1,1,1); let ch=false;
  for(let i=0;i<4;i++){ if(!st.contact[i]) continue; const su=st.wsurf[i], c=RUTC[su]; if(!c) continue; const P=st.cp[i]; if(P.distanceTo(rutLast[i])<.26) continue; rutLast[i].copy(P);
    const n=st.cn[i], f=fw.clone().addScaledVector(n,-fw.dot(n)).normalize(); const r=new V().crossVectors(f,n); M.makeBasis(r,n,f.negate()); Q.setFromRotationMatrix(M);
    S.set(RW/.41*(isSoft(su)?1.08:1),1,1+st.slip[i]*.6); M.compose(P.clone().addScaledVector(n,.025),Q,S); rutM.setMatrixAt(rutI,M); rutM.setColorAt(rutI,c); rutI=(rutI+1)%RUTN; rutM.count=Math.min(RUTN,rutM.count+1); ch=true; }
  if(ch){ rutM.instanceMatrix.needsUpdate=true; if(rutM.instanceColor) rutM.instanceColor.needsUpdate=true; } }

/* ---------- Ciclo ---------- */
let frN=0; const fpsA={n:0,t:0}; let shake=0, last=performance.now(), hudT=0, campMode=false;
function resize(){ const w=innerWidth,h=innerHeight; ren.setSize(w,h,false); cam.aspect=w/h; cam.fov=w<h?68:58; cam.updateProjectionMatrix(); partU.scale.value=h*ren.getPixelRatio()/(2*Math.tan(cam.fov*Math.PI/360)); }
addEventListener('resize',resize); resize();
let tun=0, sunBase=2.2, hemiBase=.35;
function lightsUpd(){ const n=TR&&(TR.night||tun>.25||WX==='temporale'||WX==='nebbia')&&!campMode;
  for(const m of carLamps.head) m.emissiveIntensity=n?3:0; for(const m of carLamps.tail) m.emissiveIntensity=(st.brkOn?4:n?1.2:0)*(campMode?0:1);
  moonFill.intensity=TR&&TR.night&&!campMode?(TR.theme==='neve'?9:6):0;
  { const led=own('led'); const dayK=TR&&!TR.night&&tun<.25?.3:1; for(const l of lights.L) l.intensity=n?(led?260:200)*dayK:0; for(const g of lights.glow){ g.visible=!campMode&&!!TR&&(n||save.q!=='bassa'); g.material.opacity=n?.9:.35; g.scale.setScalar(n?.42:.24); } beamMat.uniforms.k.value=n?(tun>.25?1.4:WX==='nebbia'?1.1:TR&&TR.night?.8:.45):0; for(const b of lights.beam||[]) b.visible=!!n; ledBar.intensity=n&&led?420*dayK:0; ledMesh.material.emissiveIntensity=n&&led?2.5:0; } }
function worldAnim(dt){ skyU.time.value+=dt;
  { const f=new V(0,0,-1).applyQuaternion(st.q); carU.value.set(st.pos.x,st.pos.z,Math.atan2(f.x,f.z),0); }
  { const U=world.userData; if(U.mist) for(const m of U.mist){ m.position.x+=Math.sin(skyU.time.value*.05+m.rotation.y)*dt*.4; }
    if(U.shafts){ const zg0=zoneAt(st.s).t, sunny=(WX==='sereno')&&!campMode&&tun<.05&&zg0!=='galleria'; if(zg0==='galleria') U.shaftM.opacity=0; U.shaftM.opacity=lerp(U.shaftM.opacity,sunny?.13:0,1-Math.pow(.3,dt)); const fh=new V(st.vel.x,0,st.vel.z); const fwd=new V(0,0,-1).applyQuaternion(st.q); fwd.y=0; fwd.normalize();
      const rgt=new V(-fwd.z,0,fwd.x), sd=SUNDIR.clone().normalize();
      for(const m of U.shafts){ const o=m.userData.o; let p=st.pos.clone().addScaledVector(rgt,o.x).addScaledVector(fwd,-o.z); if(!m.userData.p||m.userData.p.distanceTo(st.pos)>40||m.userData.p.clone().sub(st.pos).dot(fwd)<-8){ o.x=(Math.random()-.5)*26; o.z=-14-Math.random()*26; p=st.pos.clone().addScaledVector(rgt,o.x).addScaledVector(fwd,-o.z); m.userData.p=p.clone(); }
        const P=m.userData.p; m.position.set(P.x,height(P.x,P.z)+9,P.z).addScaledVector(sd,2); m.lookAt(cam.position.x,m.position.y,cam.position.z); m.rotateZ(Math.atan2(sd.x,sd.y)*.6); } } } if(world.userData.sails) world.userData.sails.rotation.z-=dt*.6; grassU.value+=dt; for(const w of waters){ const fl=w.userData.flow?1:0; w.material.normalMap.offset.x+=dt*(.02+fl*.14); w.material.normalMap.offset.y+=dt*.035; }
  dome.position.copy(cam.position); stars.position.copy(cam.position);
  if(snow){ const p=snow.geometry.attributes.position, a=p.array, c=cam.position; for(let i=0;i<p.count;i++){ a[i*3+1]-=dt*(1.2+(i%7)*.12); a[i*3]+=Math.sin(skyU.time.value*.7+i)*dt*.3;
      if(a[i*3+1]<c.y-6) a[i*3+1]+=24; let dx=a[i*3]-c.x, dz=a[i*3+2]-c.z; if(dx>30) a[i*3]-=60; else if(dx<-30) a[i*3]+=60; if(dz>30) a[i*3+2]-=60; else if(dz<-30) a[i*3+2]+=60; }
    p.needsUpdate=true; } }
const dbg={n:0,t:0,l:0,worst:0,el:null,m:0}; const DBGM=['',' · PROVA 1: senza ombre',' · PROVA 2: senza rilievo'];
function dbgMode(m){ dbg.m=m; DBGT.value=m===2?1:0; const sh=QS[save.q].sh>0&&m!==1; if(sun.castShadow!==sh){ sun.castShadow=sh; scene.traverse(o=>{ if(o.material) for(const k of [].concat(o.material)) k.needsUpdate=true; }); } dbg.t=1000; }
/* dati di prova (Impostazioni): versione, fotogrammi al secondo, fotogramma peggiore, qualità, percorso, triangoli. Così ogni screenshot dice anche se il gioco scorre fluido */
function dbgUpd(){ const now=performance.now(); if(!save.dbg){ if(dbg.el) dbg.el.hidden=true; dbg.l=0; if(dbg.m) dbgMode(0); return; } if(!dbg.el){ dbg.el=document.createElement('div'); dbg.el.id='dbgL'; dbg.el.style.cssText='position:fixed;left:50%;bottom:calc(2px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:9;pointer-events:auto;font:600 10px/1.2 monospace;color:#fff;background:rgba(0,0,0,.55);padding:5px 8px;border-radius:6px;white-space:nowrap'; dbg.el.addEventListener('pointerdown',e=>{ e.stopPropagation(); e.preventDefault(); dbgMode((dbg.m+1)%3); }); /* toccando la riga si provano a spegnere ombre e rilievo: serve a capire da dove viene un difetto */ document.body.append(dbg.el); }
  dbg.el.hidden=false; if(dbg.l){ const d=now-dbg.l; if(d<10000){ dbg.n++; dbg.t+=d; if(d>dbg.worst) dbg.worst=d; } } dbg.l=now;
  if(dbg.t>=1000){ const fps=dbg.n*1000/dbg.t, r=ren.info.render; dbg.el.textContent=`${($('#ovVer')||{}).textContent||''} · ${fps.toFixed(fps<10?1:0)} fps · peggiore ${dbg.worst.toFixed(0)} ms · ${save.q} x${ren.getPixelRatio().toFixed(1)} · ${TR?TR.id:''} ${st&&st.s?Math.round(st.s):0} m · ${(r.triangles/1000).toFixed(0)}k tri · ${r.calls} dis · ${innerWidth}x${innerHeight}${DBGM[dbg.m]}`; dbg.n=0; dbg.t=0; dbg.worst=0; } }
function frame(now){ dbgUpd(); UORG.value.copy(cam.position); cam.up.set(0,1,0);
  const dt=Math.min(.05,(now-last)/1000); last=now;
  if(st.running&&!st.paused&&!helpOpen&&document.visibilityState==='visible'){ const A=frame.aq=frame.aq||{n:0,t:0,stage:0}; A.n++; A.t+=(now-(A.l||now))/1000; A.l=now; if(A.t>5){ const fps=A.n/A.t; A.n=0; A.t=0; A.low=fps<22&&st.time>8?(A.low||0)+1:0; if(A.low>=2&&A.stage<2){ A.low=0; A.stage++; if(A.stage===1){ ren.setPixelRatio(Math.max(1,ren.getPixelRatio()*.72)); sun.castShadow=false; } else { ren.setPixelRatio(1); world.traverse(o=>{ if(o.isInstancedMesh&&o.material===grassMat) o.visible=false; }); }
      const ord=['alta','media','bassa'], qi=ord.indexOf(save.q); if(qi<2){ save.q=ord[qi+1]; persist(); } toast('Grafica alleggerita','il telefono andava a scatti: ora è più fluido (puoi cambiarla in garage)'); } } } else if(frame.aq) frame.aq.l=now;
  if(helpOpen){ ren.render(scene,cam); requestAnimationFrame(frame); return; }
  worldAnim(dt); lightsUpd(); if(TR) weatherUpd(dt);
  if(campMode&&cs){ ckRestore(); if(!st.paused){ updCamp(dt); auCamp(dt); } campCamera(dt);
    car.position.copy(st.pos); car.quaternion.copy(st.q);
    for(let i=0;i<4;i++){ const g=wheels[i]; if(!g) continue; const W=WH[i]; g.position.set(W.vx??W.x,MOUNTY-(LN-st.comp[i]),W.vz??W.z); g.rotation.set(0,0,0); g.userData.spin.rotation.x=-st.spin[i]; }
    sun.position.copy(man.position).addScaledVector(SUNDIR,50); sun.target.position.copy(man.position);
    if(performance.now()>toastT) $('#toast').classList.remove('show');
    ren.render(scene,cam); requestAnimationFrame(frame); return; }
  if(!st.running&&!campMode&&(!$('#gar').hidden||!$('#over').hidden)&&carRoot){ try{ ckRestore(); }catch(e){} showroom(dt); requestAnimationFrame(frame); return; }
  if(st.running&&!st.paused){
    const inp=st.done||st.drone?{gas:0,brk:1,steer:0}:readInput(); if(st.droneWant){ /* tocco sul punto panoramico in corsa: frena da solo e apre la foto */ if(st.done||st.drone||st.rescue) st.droneWant=0; else if(st.vel.length()>.8){ inp.gas=0; inp.brk=1; } else { st.droneWant=0; inp.gas=0; dronePick(); } } const n=Math.ceil(dt/(rapOn()?1/120:1/240)); st.brkOn=!!inp.brk;
    if(st.uprig){ const U=st.uprig; U.t+=dt; const k=sstep(0,1.8,U.t), lift=Math.sin(Math.min(1,U.t/1.8)*Math.PI)*(U.lift||.9); st.pos.lerpVectors(U.p0,U.p1,k); st.pos.y+=lift; st.q.copy(U.q0).slerp(U.q1,k); st.vel.set(0,0,0); st.w.set(0,0,0);
      up.set(0,1,0).applyQuaternion(st.q); fw.set(0,0,-1).applyQuaternion(st.q); rt.set(1,0,0).applyQuaternion(st.q); if(U.t>1.9){ st.uprig=null; st.stuckT=0; auThud(.5); } }
    else if(st.rescue){ updRescue(dt); up.set(0,1,0).applyQuaternion(st.q); fw.set(0,0,-1).applyQuaternion(st.q); } else if(st.drone||(st.done&&!campMode)){ st.vel.set(0,0,0); st.w.set(0,0,0); } else for(let k=0;k<n;k++) physStep(dt/n,inp); if(!campMode) trkUpd();
    updWinch(dt);
    { const z=zoneAt(st.s), inT=z.t==='galleria'&&st.s>z.a+3&&st.s<z.b-3; tun=lerp(tun,inT?1:0,1-Math.pow(.05,dt)); sun.intensity=sunBase*(1-.9*tun); hemi.intensity=hemiBase*(1-.6*tun); scene.environment=envRT&&envRT.texture; if(scene.environmentIntensity!==undefined) scene.environmentIntensity=1-.6*tun;
      { const near=GLAMPS.map(p=>[p.distanceToSquared(st.pos),p]).sort((a,b)=>a[0]-b[0]); tunL.forEach((l,i)=>{ const q=near[i]; if(q&&tun>.02){ l.position.copy(q[1]); l.intensity=22*Math.min(1,tun*1.5); } else l.intensity=0; }); }
      if(tun>.3&&Math.random()<dt*8){ const p=st.pos.clone().add(new V((Math.random()-.5)*5,2.6,(Math.random()-.5)*8)); emit(p,new V(0,-1,0),[.8,.85,.9],{k:2,s:.05,a:.8,life:1.5}); } }
    st.time+=dt; st.s=-st.pos.z; tutUpd(dt); ghostUpd(dt);
    if(!TR.night&&WX==='sereno'&&tun<.05){ const g=clamp(st.s/LEN,0,1); const tg=g<.6?g*.12:.072+(g-.6)*.6; if(Math.abs(tg-skyNow)>.01) setSky(tg); }
    if(!st.done&&save.voci){ st.cbT=(st.cbT??(25+Math.random()*20))-dt; if(st.cbT<0){ st.cbT=40+Math.random()*35; const L=CBL.filter(x=>!(st.cbUsed||[]).includes(x[1])); const q=L.length?L[Math.random()*L.length|0]:CBL[Math.random()*CBL.length|0]; st.cbUsed=[...(st.cbUsed||[]).slice(-8),q[1]]; toast('📻 Radio CB · '+q[0],q[2]||'gli amici in colonna'); auBurst(2600,.18,.12,'bandpass',6); setTimeout(()=>say(q[0],'',q[1]),220); } }
    // qualità automatica: se il telefono fatica, alleggerisce la grafica (si può rimettere in garage)
    /* qualità automatica: misura i fotogrammi veri (non quelli limitati), ignora gli scatti di caricamento e abbassa solo se il telefono fatica davvero per 12 secondi di fila */
    if(!save.qManual&&st.time>8){ const rdt=Math.min(.25,(performance.now()-(fpsA.l||performance.now()))/1000); fpsA.l=performance.now(); if(rdt<.2){ fpsA.n++; fpsA.t+=rdt; } if(fpsA.t>6){ const fps=fpsA.n/fpsA.t; fpsA.n=0; fpsA.t=0; fpsA.low=fps<(save.q==='alta'?27:21)?(fpsA.low||0)+1:0;
        if(fpsA.low>=2&&save.q!=='bassa'){ fpsA.low=0; save.q=save.q==='alta'?'media':'bassa'; persist(); applyQuality(); builtTrack=null; toast('Grafica alleggerita','per andare più fluido · la cambi in garage'); } } } else fpsA.l=performance.now();
    if(st.sprint&&!st.done&&st.s>=st.sprint.b) sprintEnd();
    if(!st.sprint&&!st.clipT&&!st.done&&st.s>LEN-40&&save.q!=='bassa'&&!st.daily){ st.clipT=1; clipStart(); }
    { const cpN=st.chk&&st.chk.n||(st.chk?1:0); if(!st.sprint&&cpN<2&&st.s>LEN*(cpN?.67:.34)&&!st.done){ st.chk={s:st.s,time:st.time,rescues:st.rescues,dmg:{...st.dmg},n:cpN+1}; toast(`🚩 Punto di controllo ${cpN+1}/2`,'se ti pianti o rompi il mezzo riparti da qui (anche dalla pausa II)'); auBurst(1800,.15,.15,'bandpass',3); } }
    const sp=st.vel.dot(fw);
    // fango, neve, acqua e polvere: zolle lanciate dal battistrada, gocce, nebbia, cerchi sull'acqua
    { const asp=Math.abs(sp), dir=asp>.8?Math.sign(sp):(revMode?-1:1), R=Math.random; st.ea=st.ea||[0,0,0,0,0];
      const sc0=-st.pos.z, inW=inWet(sc0,2)&&st.inWater>0, wy=inW?waterY(sc0):0, pdW=inPud(sc0,2);
      for(let i=0;i<4;i++){ const W=WH[i]; const c=new V(W.x,MOUNTY-(LN-st.comp[i]),W.z).applyQuaternion(st.q).add(st.pos); const su=st.contact[i]?st.wsurf[i]:null; const sl=st.slip[i];
        const ts=asp*(1+sl*2.5)+sl*6; const side=Math.sign(W.x);
        // ruota che slitta col gas: getto di materiale lanciato dal battistrada (fango a zolle, terra e sassi, polvere, acqua)
        if(su&&sl>.32&&(pad.gas||0)>.25){ const wc=c.clone().addScaledVector(up,-RW*.55), n=Math.min(6,Math.floor(st.ea[4]=(st.ea[4]||0)+dt*(18+sl*70)*(W.f?.8:1))); st.ea[4]-=n;
          for(let q=0;q<n;q++){ const back=fw.clone().multiplyScalar(-dir*(3+sl*6+R()*3)).addScaledVector(up,1.5+R()*3.5).addScaledVector(rt,side*(R()*1.6)+(R()-.5)*1.2);
            if(isMud(su)||su==='fangoProf'){ emit(wc.clone().addScaledVector(fw,-dir*RW*.6),back,R()<.5?[.2,.13,.07]:[.3,.2,.11],{k:1,s:.07+R()*.12,life:1.2}); if(R()<.12) addSplat(wc.x-fw.x*dir*(2+R()*3),baseH(wc.x,wc.z),wc.z-fw.z*dir*(2+R()*3),.25+R()*.3,[.25,.17,.09]); }
            else if(su==='acqua'){ emit(wc.clone(),back.multiplyScalar(.8),[.82,.9,.94],{k:2,s:.08+R()*.14,a:.8,life:1}); }
            else if(su==='neve'||su==='ghiaccio'){ const nl=TR.night?.42:1; emit(wc.clone(),back.multiplyScalar(.7),[.95*nl,.97*nl,nl],{k:2,s:.06+R()*.1,a:.9,life:1.1}); }
            else { emit(wc.clone(),back,R()<.6?[.4,.33,.25]:[.55,.5,.44],{k:1,s:.03+R()*.05,life:.9}); if(R()<.45) emit(wc.clone().addScaledVector(up,.2),back.multiplyScalar(.25),su==='roccia'?[.6,.58,.55]:[.68,.6,.48],{k:4,s:.9+R()*.9,g:2.2,a:.28,life:1.6}); } } }
        if(su&&!isSoft(su)&&su!=='acqua'&&((st.climbW&&st.time-st.climbW[i]<.15)||(st.el&&st.el[i]>.04&&sl>.25))&&R()<dt*26){ const ch=c.clone().addScaledVector(up,-RW*.6).addScaledVector(fw,dir*RW*.5); emit(ch,fw.clone().multiplyScalar(-dir*(1.5+R()*2.5)).addScaledVector(up,1.2+R()*2.2).addScaledVector(rt,(R()-.5)*2),R()<.5?[.36,.34,.31]:[.5,.46,.4],{k:1,s:.035+R()*.05,g:0,life:.9}); if(R()<.35) emit(ch,fw.clone().multiplyScalar(-dir*.8).addScaledVector(up,.7),[.62,.58,.52],{k:4,s:.5+R()*.4,g:2,a:.22,life:1.1}); }
        if(su&&isSoft(su)&&ts>.8){ const neve=su==='neve'; st.ea[i]+=dt*(ts*7+sl*45); 
          while(st.ea[i]>1){ st.ea[i]--; const p=c.clone().addScaledVector(fw,-dir*.3).addScaledVector(up,.15+R()*.25).addScaledVector(rt,side*(.05+R()*.15));
            const v=fw.clone().multiplyScalar(-dir*ts*(.45+R()*.7)).addScaledVector(up,1.2+R()*2.6+sl*2.5).addScaledVector(rt,(R()-.3*side)*1.6*side).addScaledVector(st.vel,.5);
            const sh=.55+R()*.45, nl=TR.night?.42:1, col=neve?[.9*nl,.93*nl,nl]:[.17*sh,.11*sh,.06*sh]; /* la neve fa polvere fine, non palle; di notte non brilla da sola */
            if(R()<.7) emit(p,v,col,{k:1,s:neve?.05+R()*.08:.18+R()*.26,a:neve?.85:1,life:neve?1.1:1.8}); else emit(p,v.multiplyScalar(.8),neve?[nl,nl,nl]:[.27*sh,.19*sh,.11*sh],{k:neve?4:1,s:neve?.42:.07,g:neve?2:0,a:neve?.28:1,life:neve?1:1.2}); }
          if(!neve) st.dirt=Math.min(1,(st.dirt||0)+dt*.015*ts); }
        else st.ea[i]=Math.min(st.ea[i],1);
        if(inW&&c.y-RW<wy+.05&&asp>.5){ st.ea[4]+=0; const rate=asp*55; let n=rate*dt; if(R()<n%1) n++; n=Math.floor(n);
          for(let q=0;q<n;q++){ const p=new V(c.x,wy+.05,c.z).addScaledVector(rt,side*.25); const v=rt.clone().multiplyScalar(side*(.8+R()*(1+asp*.55))).addScaledVector(up,1.2+R()*(1.5+asp*.6)).addScaledVector(fw,dir*asp*(W.f?.55:.2)*(.5+R()));
            emit(p,v,pdW?(R()<.5?[.3,.21,.12]:[.42,.31,.19]):R()<.5?[.78,.86,.88]:[.92,.95,.96],{k:2,s:.05+R()*.11,a:.75,life:1.1}); }
          if(R()<dt*asp*3) emit(new V(c.x,wy+.25,c.z),rt.clone().multiplyScalar(side*(1.5+asp*.3)).addScaledVector(up,1.4),[.85,.9,.92],{k:4,s:1,g:2.5,a:.16,life:1});
          if(asp>.6&&R()<dt*(.6+asp*.5)) addRing(c.x+(R()-.5)*.4,wy+.03,c.z+(R()-.5)*.4,.3+asp*.06);
          if(pdW) st.dirt=Math.min(1,(st.dirt||0)+dt*.05*asp); else st.dirt=Math.max(0,(st.dirt||0)-dt*.06*asp); }
        else if(su&&!isSoft(su)&&su!=='acqua'&&sl>.45&&(pad.gas||0)>.5&&R()<dt*14){ emit(c.clone().addScaledVector(up,-.25),fw.clone().multiplyScalar(-dir*(1+R())).addScaledVector(up,.8+R()).addScaledVector(rt,(R()-.5)*1.5),su==='roccia'?[.62,.6,.58]:[.7,.63,.52],{k:4,s:.8+R()*.6,g:2.4,a:.3,life:1.4}); if(R()<dt*6) emit(c.clone(),fw.clone().multiplyScalar(-dir*3).addScaledVector(up,2.5+R()*2),[.42,.4,.37],{k:1,s:.07,life:.9}); }
        else if(su&&(su==='terra'||su==='roccia'||su==='ghiaia'||su==='sabbia')&&TR.theme!=='neve'&&asp>3&&R()<dt*asp*(W.f?.9:2.3)&&WX!=='pioggia'&&WX!=='temporale') emit(c.clone().addScaledVector(up,-.3).addScaledVector(rt,(R()-.5)*.6),fw.clone().multiplyScalar(-dir*(1.2+R())).addScaledVector(up,.5+R()*.5).addScaledVector(rt,(R()-.5)*1.2),R()<.5?[.74,.66,.52]:[.8,.73,.6],{k:4,s:1+R()*.9,g:2.6,a:.15,life:2});
      }
      // onda davanti al muso nel guado
      if(inW&&asp>1.8){ const b=new V(0,-.3,-2.45*dir).applyQuaternion(st.q).add(st.pos); let n=asp*asp*6*dt; if(R()<n%1) n++;
        for(let q=0;q<Math.floor(n);q++){ const p=new V(b.x,wy+.08,b.z).addScaledVector(rt,(R()-.5)*1.8); const v=fw.clone().multiplyScalar(dir*asp*(.5+R()*.5)).addScaledVector(up,1+R()*asp*.6).addScaledVector(rt,(R()-.5)*3);
          emit(p,v,pdW?[.36,.26,.15]:R()<.5?[.8,.87,.89]:[.93,.96,.97],{k:2,s:.06+R()*.14,a:.8,life:1.2}); }
        if(R()<dt*1.5) addRing(b.x,wy+.03,b.z,.7+asp*.08); }
      st.wet=inW?1:Math.max(0,(st.wet||0)-dt/28);
      if(st.wet>.25&&!inW&&R()<dt*st.wet*14){ const p=st.pos.clone().addScaledVector(rt,(R()-.5)*1.7).addScaledVector(fw,(R()-.5)*3.6).addScaledVector(up,-.15); emit(p,new V(0,-1,0),[.85,.92,.95],{k:2,s:.03,a:.7,life:.6}); }
      if((st.tmud||0)>.25&&asp>2.5){ for(let i=0;i<4;i++) if(st.contact[i]&&R()<dt*st.tmud*asp*2.2){ const cp=st.cp[i]; emit(cp.clone().add(new V(0,.35,0)),fw.clone().multiplyScalar(-asp*.4).add(new V((R()-.5)*1.5,1.6+R(),(R()-.5)*1.5)),[.32,.23,.13],{k:1,s:.05+R()*.05,a:1,life:1}); } }
      if(bodyMats.length){ const d=st.dirt||0, w=st.wet||0; for(const m of bodyMats){ m.color.copy(m.userData.base).lerp(MUDC,d*.75).multiplyScalar(1-.18*w); if(m.userData.r0==null) m.userData.r0=m.roughness; m.roughness=lerp(m.userData.r0,.14,w); } DIRT.value=d; WETM.value=lerp(WETM.value,Math.min(1,Math.max(w*.8,(st.tmud||0)*1.2,st.wsurf.some(x=>isMud(x))?.9:0)),Math.min(1,dt*(st.wsurf.some(x=>isMud(x))?3:.08))); } }
    if(!TR.night&&(WX==='sereno'||WX==='random')&&tun<.05&&Math.random()<dt*7){ const R=Math.random, p=st.pos.clone().add(new V((R()-.5)*14,1+R()*3,(R()-.5)*14)); emit(p,new V((R()-.5)*.3,.25+R()*.2,(R()-.5)*.3),[1,.93,.72],{k:4,s:.035+R()*.03,a:.7,life:3.5}); }
    updParts(dt); updRuts();
    // bloccato o ribaltato
    const flipped=up.y<.35; if((Math.abs(sp)<.4&&inp.gas)||flipped) st.stuckT+=dt; else st.stuckT=Math.max(0,st.stuckT-dt);
    if(st.s>(st.progS||0)+1.5){ st.progS=st.s; st.progT=0; } else st.progT=(st.progT||0)+dt; if(st.progT>7&&!st.done) st.stuckT=Math.max(st.stuckT,2.6);
    if(TR._rist){ const ds=st.s-TR._rist, zone=ds>-18&&ds<12&&!st.ristDone&&!st.rescue, ferma=zone&&Math.abs(sp)<1.1;
      if(ferma){ st.ristW=(st.ristW||0)+dt; const sm=$('#ristB small'); if(sm) sm.textContent='il barista prepara… '+Math.min(100,Math.round(st.ristW/1.4*100))+'%'; if(st.ristW>1.4) doRist(); } else st.ristW=0;
      $('#ristB').hidden=!zone||st.ristDone;
      if(!st.ristSaid&&ds>-80&&ds<-22){ st.ristSaid=1; toast('☕ Ristoro Trial Team qui avanti','fermati sulla piazzola STOP: caffè corretto e il mezzo riparte sistemato',3000); }
      if(!st.ristDone&&!st.ristMiss&&ds>12){ st.ristMiss=1; toast('☕ Hai tirato dritto al ristoro!','niente caffè: i danni restano',2500); } } else $('#ristB').hidden=true;
    { const snowT=TR.theme==='neve'||TR.theme==='alpino', canCh=own('chains')&&snowT&&!st.chainsOn&&!st.done&&!st.rescue;
      if(canCh&&!st.cumWarn){ const Zc=TR.zones.find(z=>z.cumulo&&z.a>st.s); if(Zc&&Zc.a-st.s<45){ st.cumWarn=1; toast('❄️ '+(Zc.lab||'Neve alta')+' tra '+Math.round(Zc.a-st.s)+' m','fermati e monta le catene, o ti pianti'); } }
      if(st.cumWarn&&!TR.zones.some(z=>z.cumulo&&z.a>st.s&&z.a-st.s<45)) st.cumWarn=0;
      if(st.chainsT>0){ st.chainsT-=dt; const sm=$('#chainB small'); if(sm) sm.textContent='le stai montando… '+Math.min(100,Math.round((1-st.chainsT/2.2)*100))+'%'; if(Math.abs(sp)>1.2){ st.chainsT=0; toast('Fermo!','le catene si montano da fermi'); } else if(st.chainsT<=0){ st.chainsOn=true; st.time+=20; auThud(.4); toast('⛓️ Catene montate','sulla neve e sul ghiaccio ora tieni · +20 s'); } }
      $('#chainB').hidden=!(canCh&&(Math.abs(sp)<1.2||st.chainsT>0)&&(st.wsurf.some(w=>w==='neve'||w==='ghiaccio')||TR.zones.some(z=>z.cumulo&&z.a-st.s<45&&z.b>st.s))); }
    $('#helpB').hidden=!!st.rescue||!!st.flipSeq||!!(st.winch&&st.winch.pull)||!(st.stuckT>2.5||flipped||st.sink>.85);
    const wv0=0; const wv=own('winch')&&!st.done&&!st.rescue&&(Math.abs(sp)<1.5||st.winch); $('#winB').hidden=!wv; if(wv){ $('#winB').textContent=st.winch?(st.winch.pull?'Tiro…':'Tieni: tira il cavo'):'Verricello'; $('#winB').classList.toggle('on',!!(st.winch&&st.winch.pull)); }
    updFlipSeq(dt);
    { const sc=clamp(-st.pos.z,0,LEN), ad=Math.abs(st.pos.x-CX(sc)); const offStuck=ad>HALF+2.5&&Math.hypot(st.vel.x,st.vel.z)<.6&&(st.offStk=(st.offStk||0)+dt)>2.5; if(ad<=HALF+2.5||Math.hypot(st.vel.x,st.vel.z)>=.6) st.offStk=0; if((ad>HALF+9||offStuck||st.pos.y<height(st.pos.x,st.pos.z)-1.5)&&!st.rescue&&!st.uprig&&!st.flipSeq){ st.offT=(st.offT||0)+dt; if(st.offT>.8||offStuck){ st.offT=0; st.offStk=0; reset(safeSpot(Math.max(2,sc-3),25)); st.rescues++; toast('Fuori tracciato!','Purcello ti ha riportato sulla traccia'); say('Purcello','','p_strop',4); } } else st.offT=0; }
    if(st.pos.y<height(st.pos.x,st.pos.z)-3||st.pos.y>height(st.pos.x,st.pos.z)+8) reset(st.s);
    { const z=zoneAt(st.s); if(z.t==='galleria'&&!st.rescue&&!st.uprig){ const d=Math.abs(st.pos.x-CX(st.s)); if(d>3.4||st.pos.y>height(CX(st.s),-st.s)+2.6){ st.wallT=(st.wallT||0)+dt; if(st.wallT>1.2){ st.wallT=0; reset(st.s); st.rescues++; toast('Rimesso in galleria','Purcello e Mirco ti hanno tirato giù dalla parete'); say('Purcello','','p_strop',4); } } else st.wallT=0; } }
    if(flipped){ st.flipT=(st.flipT||0)+dt; if(st.flipT>.8&&!st.uprig&&!st.flipSeq&&!st.rescue){ st.flipT=0; startFlipSeq(false); } } else st.flipT=0;
    for(const k in st.dmg) st.dmg[k]=Math.min(100,st.dmg[k]);
    const fail=st.dmg.gomme>=100?['Gomma squarciata','Hai preso i sassi troppo forte: la gomma si è tagliata.']:st.dmg.coppa>=100?['Coppa dell\'olio spaccata','Un sasso ha bucato la coppa: olio a terra.']:st.dmg.semiassi>=100?['Semiasse rotto','Troppe botte sui massi: il semiasse ha ceduto.']:st.water>=1?['Motore annegato','Hai fatto l\'onda nel guado: l\'acqua è entrata dalla presa d\'aria.']:null;
    if(fail) failRun(fail);
    if(!st.done&&st.s>LEN) arrive();
    if(!st.done&&!st.drone){ const za=zoneAt(st.s+25), zk={acqua:'pn6',roccia:'pn7',fango:'pn9',fangoProf:'pn9',galleria:'pn10'}[za.t]; if(zk&&za!==zoneAt(st.s)&&st.zSaid!==za){ st.zSaid=za; gabbah(zk,25); }
      if(!st.topSaid&&st.s>LEN-70&&st.s<LEN-20){ st.topSaid=1; gabbah('pn11',0); }
      spotter(dt); }
    if(!st.snowSaid&&!st.done){ const za=zoneAt(st.s+35); if(za&&(za.t==='neve'||za.t==='ghiaccio')&&zoneAt(st.s).t!==za.t){ st.snowSaid=true; toast('📻 Radio CB',`«Fra, ricordati di sgonfiare le ruote, sennò scivoli come un bob!» · ${za.t==='neve'?'neve':'ghiaccio'} tra 35 m${pressure>=2?' · già sgonfie 👍':''}`); try{ if(AC&&AC.state!=='running') AC.resume(); }catch(_){} vBusy=0; say('CB','','n_sgonfia'); } }
    { const z=zoneAt(st.s); if(z!==st.zPrev){ const p=st.zPrev; if(p&&['roccia','fangoProf','acqua','ghiaccio','galleria'].includes(p.t)&&st.rescues===(st.zResc||0)&&st.s>p.b&&Math.random()<.5) gabbah(Math.random()<.5?'g_si':'pn12',60); st.zPrev=z; st.zResc=st.rescues; } }
    const pd=TR.panoS&&!st.droneDone&&!st.done&&!st.drone&&!st.rescue?TR.panoS-st.s:999, panoIn=Math.abs(pd)<22;
    { if(!TR._pudO) TR._pudO=PUDS.map(f=>({s:f[0],t:'pud',len:f[1]-f[0]})); const L=OBST.concat(TR._pudO); let nx=null; for(const o of L){ if(o.s+(o.len||3)<st.s-1) continue; if(o.s-st.s>45) continue; if(!nx||o.s<nx.s) nx=o; }
      const E=$('#pace'); if(panoIn) E.hidden=true; else if(pd>0&&pd<75&&!(nx&&nx.s<TR.panoS)){ E.hidden=false; E.className='pano'; $('#paceI').textContent='📸'; $('#paceN').textContent='Punto panoramico'; $('#paceD').textContent=`tra ${Math.round(pd)} m`; $('#paceT').textContent='fermati: foto col drone e soldi in cassa'; } else if(nx&&!st.done&&!st.drone){ const T=PACE(nx), dd=Math.round(nx.s-st.s); E.hidden=false; E.className=nx.t; $('#paceI').textContent=T[0]; $('#paceN').textContent=T[1]; $('#paceD').textContent=dd>0?`tra ${dd} m`:'CI SEI'; $('#paceT').textContent=T[2]; E.classList.toggle('now',dd<=6); if(nx.tS===undefined||nx.tS>st.time) nx.tS=st.time; E.classList.toggle('mini',st.time-nx.tS>4); /* il consiglio resta 4 secondi, poi il riquadro si stringe e lascia la vista libera */ if(dd<=3&&!nx.cut&&['log','step','twist','vg','ditch'].includes(nx.t)&&save.autoCam!==false&&camMode<=2&&!st.camCut&&Math.abs(st.vel.dot(fw))<8){ nx.cut=1; { if(!save.cutSaid){ save.cutSaid=1; persist(); toast('📹 Telecamera sulle gomme','agli ostacoli duri la vista passa a terra · si spegne dalla pausa'); } const sd=Math.random()<.5?-1:1, ss=nx.s+2.4, gx=CX(ss)+sd*(HALF+.3), gz=-ss; st.camCut={t:4.6,sd,o:nx,P:new V(gx,Math.max(height(gx,gz),baseH(gx,gz))+.62,gz)}; first=true; } } if(!nx.said&&dd<20){ nx.said=true; auTone(660,.07,.1,'square'); setTimeout(()=>auTone(880,.07,.1,'square'),110); const pk={log:'pn1',step:'pn2',ditch:'pn3',vg:'pn3',twist:'pn4',pud:'pn5',camber:'pn8'}[nx.t]; if(pk&&Math.random()<.7) setTimeout(()=>gabbah(pk,9),300); } } else E.hidden=true; }
    if(TR.panoS&&!st.drone&&WX!=='nebbia'){ if(!st.fog0) st.fog0=[scene.fog.near,scene.fog.far]; const k=1-sstep(50,170,Math.abs(st.s-TR.panoS)); scene.fog.far=lerp(st.fog0[1],Math.max(st.fog0[1],750),k); scene.fog.near=lerp(st.fog0[0],Math.max(st.fog0[0],110),k); }
    if(panoIn&&!st.panoSaid){ st.panoSaid=true; auTone(660,.09,.12,'triangle'); setTimeout(()=>auTone(990,.14,.12,'triangle'),120); vib(40); }
    if(panoPin){ panoPin.visible=!st.drone&&!st.droneDone; if(panoPin.visible) panoPin.position.y=panoPin.userData.y+Math.sin(st.time*2.2)*.18; }
    { const B=$('#droneB'); if(B.hidden===panoIn){ B.hidden=!panoIn; document.body.classList.toggle('panoOn',panoIn); } if(panoIn){ const go=Math.abs(sp)<1.2, k=st.droneWant?'w':go?'g':'f'; if(B.dataset.k!==k){ B.dataset.k=k; B.querySelector('b').textContent=k==='g'?'Fai la foto col drone':k==='w'?'Mi fermo…':'Fermati qui!'; B.querySelector('small').textContent=k==='g'?'tocca qui · più è bella, più soldi prendi':k==='w'?'poi parte il drone':'punto panoramico: tocca per la foto col drone'; } } }
    if(!st.rescue) helpAhead();
    if(!$('#helpB').hidden) showHelp('bloccato');
    auUpd(inp,sp,dt);
    hudT+=dt; if(hudT>.1){ hudT=0; hud(sp); }
    if(matchMedia('(pointer:coarse)').matches&&st.time>3&&!tilt.seen&&$('#stB').hidden&&!st.done){ $('#stB').hidden=false; toast('Inclinazione non disponibile qui','sterza con le frecce, oppure apri il gioco da ilgabbah-ux.github.io/4x4-camp'); }
  }
  // grafica auto
  car.position.copy(st.pos); car.quaternion.copy(st.q); if(st.running&&!campMode) bodyDyn(dt); else bodyDyn(0);
  for(let i=0;i<4;i++){ const g=wheels[i]; if(!g) continue; const W=WH[i]; const y=MOUNTY-(LN-st.comp[i]); g.position.set(W.vx??W.x,clamp(y,MOUNTY-LN-.26,MOUNTY-.02),W.vz??W.z); g.rotation.set(0,W.f?-st.steer:0,0); { const sq=st.contact[i]?clamp((st.comp[i]-.17)/(LN-.17),0,1):0; const lo=pressure===2?.12:pressure===0?.04:.07; g.scale.set(1+sq*lo*.5,1-sq*lo,1); g.position.y-=sq*lo*RW*.5; } g.userData.spin.rotation.x=-st.spin[i]; }
  if(BD.p||BD.r||BD.h){ const qe=new THREE.Quaternion().setFromEuler(new THREE.Euler(BD.p,0,-BD.r)), qi=qe.clone().invert(); car.quaternion.multiply(qe); car.position.addScaledVector(up,BD.h); for(const g of wheels) if(g){ g.position.y-=BD.h; g.position.applyQuaternion(qi); g.quaternion.premultiply(qi); } }
  { // ponte posteriore rigido e semiassi anteriori: si vede l'incrocio
    if(!car.userData.axle){ const am=new THREE.MeshStandardMaterial({color:0x1d1e20,roughness:.6,metalness:.4}); const ax=new THREE.Mesh(new THREE.CylinderGeometry(.07,.07,1,10).rotateZ(Math.PI/2),am); const df=new THREE.Mesh(new THREE.SphereGeometry(.2,14,10),am); df.scale.set(1,.9,1.15); ax.add(df); const sh=[0,1].map(()=>{ const m=new THREE.Mesh(new THREE.CylinderGeometry(.035,.035,1,8).rotateZ(Math.PI/2),am); car.add(m); return m; }); const fdf=new THREE.Mesh(new THREE.BoxGeometry(.34,.22,.3),am); car.add(ax,fdf);
      const axF=ax.clone(); axF.children[0].material=am; car.add(axF);
      // molle e ammortizzatori veri: si allungano e si schiacciano con la sospensione
      const spM=new THREE.MeshStandardMaterial({color:0xb8202a,roughness:.45,metalness:.5}), shM=new THREE.MeshStandardMaterial({color:0xd8c020,roughness:.4,metalness:.6}); const hel=[]; for(let k=0;k<=96;k++){ const a=k/96*Math.PI*2*6; hel.push(new V(Math.cos(a)*.085,k/96,Math.sin(a)*.085)); }
      const spG=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(hel),160,.012,5); const dmG=new THREE.CylinderGeometry(.03,.03,1,8).translate(0,.5,0);
      const susp=[0,1,2,3].map(()=>{ const sp=new THREE.Mesh(spG,spM), dm=new THREE.Mesh(dmG,shM); car.add(sp,dm); return {sp,dm}; }); car.userData.axle={ax,sh,fdf,axF,susp}; }
    const A=car.userData.axle, g2=wheels[2], g3=wheels[3], g0=wheels[0], g1=wheels[1]; const vis=!!(g2&&g3)&&!campMode, sf=!!VEH.solidF; A.ax.visible=vis; A.fdf.visible=vis&&!sf; A.axF.visible=vis&&sf; for(const m of A.sh) m.visible=vis&&!sf;
    if(vis){ const bodyY=MOUNTY+.12; [g0,g1,g2,g3].forEach((g,i)=>{ const S=A.susp[i]; const p=g.position, top=new V(p.x*.86,bodyY+.18,p.z+(i<2?.12:-.12)), bot=new V(p.x*.9,p.y+.05,p.z), d=top.clone().sub(bot), L=Math.max(.15,d.length()); for(const m of [S.sp,S.dm]){ m.position.copy(bot); m.quaternion.setFromUnitVectors(new V(0,1,0),d.clone().normalize()); } S.sp.scale.set(1,L,1); S.dm.scale.set(1,L*.92,1); S.sp.visible=S.dm.visible=true; }); } else if(A.susp) for(const S of A.susp) S.sp.visible=S.dm.visible=false;
    if(vis){ const a=g2.position, b=g3.position, d=b.clone().sub(a), L=d.length(); A.ax.position.copy(a).add(b).multiplyScalar(.5); A.ax.scale.set(L*.9,1,1); A.ax.quaternion.setFromUnitVectors(new V(1,0,0),d.normalize()); A.ax.children[0].scale.set(1/(L*.9),.9,1.15); if(sf){ const a2=g0.position, b2=g1.position, d2=b2.clone().sub(a2), L2=d2.length(); A.axF.position.copy(a2).add(b2).multiplyScalar(.5); A.axF.scale.set(L2*.9,1,1); A.axF.quaternion.setFromUnitVectors(new V(1,0,0),d2.normalize()); A.axF.children[0].scale.set(1/(L2*.9),.9,1.15); }
      const fc=new V(0,MOUNTY-LN*.5+.04,(g0.position.z+g1.position.z)/2); A.fdf.position.copy(fc); [g0,g1].forEach((g,j)=>{ const p=g.position, dd=p.clone().sub(fc), LL=dd.length(); const m=A.sh[j]; m.position.copy(p).add(fc).multiplyScalar(.5); m.scale.set(LL*.85,1,1); m.quaternion.setFromUnitVectors(new V(1,0,0),dd.normalize()); }); } }
  if(st.thud){ shake=Math.max(shake,st.thud*.22); auThud(.2+st.thud*.6); if(st.thud>.25) vib(Math.round(20+st.thud*60)); st.thud=0; }
  // camera: dietro, vicina, bassa sulle ruote
  const fh=new V(fw.x,0,fw.z).normalize(); if(!isFinite(fh.x)) fh.set(0,0,-1); const rh=new V(-fh.z,0,fh.x);
  let want, look, clr=1.6, kp=.02;
  for(const o of OBST) if(o.cut&&st.s<o.s-15) o.cut=0;
  if(camMode<=2&&st.camCut&&st.camCut.t>0){ const C=st.camCut; C.t-=dt; const wi=C.sd<0?0:1, wr=C.sd<0?2:3; const wpF=new V(WH[wi].x,MOUNTY-(LN-st.comp[wi]),WH[wi].z).applyQuaternion(st.q).add(st.pos), wpR=new V(WH[wr].x,MOUNTY-(LN-st.comp[wr]),WH[wr].z).applyQuaternion(st.q).add(st.pos); const passed=st.s>C.o.s+(C.o.len&&C.o.t!=='step'?Math.min(C.o.len,6):0)+2.4; const tgt=st.s<C.o.s+.6?wpF:wpR; want=C.P.clone(); look=tgt; kp=.000001; if(passed||C.t<=0||st.s<C.o.s-9){ st.camCut=null; first=true; frame.cy=null; } }
  else if(camMode===0){ const ob=OBST.some(o=>st.s>o.s-8&&st.s<o.s+(o.len||14)+4)||st.surf==='roccia'; const asp0=Math.abs(st.vel.dot(fw)); st.camTech=lerp(st.camTech||0,ob&&asp0<4?1:0,1-Math.pow(.25,dt)); const ct=st.camTech; /* in salita e in discesa la camera guarda la strada che arriva, non il muso: si alza, si allunga e mira al punto della pista 12 m più avanti */
    const s0=clamp(st.s,0,LEN), spd0=Math.abs(st.vel.dot(fh)), sA=Math.min(LEN+30,s0+14+Math.min(12,spd0*1.3)), gr=(hsAt(sA)-hsAt(s0))/(sA-s0+.01); st.camGr=lerp(st.camGr||0,gr,1-Math.pow(.2,dt)); const up=clamp(st.camGr*1.9,0,.85), dn=clamp(-st.camGr*1.5,0,.6), cT=ct*(1-clamp(Math.max(up,dn)*1.5,0,1)), k=1-cT*.5; /* in salita la vista tecnica bassa coprirebbe la strada: si attenua */
    want=st.pos.clone().addScaledVector(fh,-7.4+cT*2.2-up*1.6*k).add(new V(0,3.3-cT*1.1+(up*3.6+dn*2.4)*k,0)).addScaledVector(rh,-(st.steer||0)*.9*k).addScaledVector(rh,cT*1.6);
    const carLook=st.pos.clone().addScaledVector(fh,5-cT*2.5).add(new V(0,.6-cT*.2,0)), trLook=new V(CX(sA),hsAt(sA)+.8,-sA); const dirOk=clamp(new V(trLook.x-st.pos.x,0,trLook.z-st.pos.z).normalize().dot(fh)+.35,0,1); look=carLook.lerp(trLook,clamp(.35+.45*Math.max(up,dn),0,.72)*dirOk*k); st.camUp=up; { const cc=st.pos.clone().add(new V(0,.4,0)).sub(want), ll=look.clone().sub(want), ang=cc.angleTo(ll), lim=cam.fov*Math.PI/180*.3; if(ang>lim){ const cl=st.pos.clone().add(new V(0,.4,0)); look=cl.lerp(look,lim/ang); } } } /* ...ma il mezzo resta sempre nel terzo basso dello schermo */ /* la camera guarda dove va la pista (anche in curva), si alza in salita e si sposta un filo verso l'esterno quando sterzi */
  else if(camMode===1){ const A=camAhead(fh,dt); want=st.pos.clone().addScaledVector(fh,-5.6-A.up*1.2).add(new V(0,2.3+A.up*3.4+A.dn*1.8,0)); look=keepCar(want,st.pos.clone().addScaledVector(fh,6).add(new V(0,.7,0)).lerp(A.tr,(.3+.5*Math.max(A.up,A.dn))*A.ok),.28); clr=1.1; }
  else if(camMode===2){ const A=camAhead(fh,dt); want=st.pos.clone().addScaledVector(fh,-3.4-A.up*1.4).addScaledVector(rh,-2.1).add(new V(0,.15+A.up*2.3+A.dn*1.4,0)); look=keepCar(want,st.pos.clone().addScaledVector(fh,6).addScaledVector(rh,.4).add(new V(0,.1,0)).lerp(A.tr,(.3+.45*Math.max(A.up,A.dn))*A.ok),.26); /* in salita anche la vista bassa si alza e guarda dove va la pista */ clr=.45; kp=.002; }
  else if(camMode===4){ want=new V(-.43,.93,.42).applyQuaternion(st.q).add(st.pos); look=new V(-.41,-1.2,-12).applyQuaternion(st.q).add(st.pos); clr=.2; kp=.000001; }
  else { want=new V(0,1.75,.9).applyQuaternion(st.q).add(st.pos); look=new V(0,-.2,-8).applyQuaternion(st.q).add(st.pos); clr=.3; kp=.00001; }
  { const F0=innerWidth<innerHeight?68:58, fT=camMode===0&&!st.drone&&!campMode?F0+clamp(Math.abs(st.vel.dot(fh))/14,0,1)*7+(st.camUp||0)*6:F0; if(Math.abs(cam.fov-fT)>.05&&!st.drone){ cam.fov=lerp(cam.fov,fT,1-Math.pow(.25,dt)); cam.updateProjectionMatrix(); } } /* visuale più ampia quando corri o sali */
  const gh=height(want.x,want.z)+clr; if(want.y<gh) want.y=gh;
  { const zc=zoneAt(-want.z), zp=zoneAt(st.s); if(zc.t==='galleria'||zp.t==='galleria'){ const w2=st.pos.clone().addScaledVector(fh,-4.6).add(new V(0,1.2,0)); if(camMode<2) want.copy(w2); const cx=CX(-want.z); want.x=clamp(want.x,cx-1.9,cx+1.9); const gy=baseH(cx,want.z), dx=want.x-cx; want.y=Math.min(want.y,gy-1.1+Math.sqrt(3.2*3.2-dx*dx)*.98-.25); look.y=Math.min(look.y,gy+1.7); } } /* la volta ha raggio 3,9 m con centro 1,1 m sotto la strada: prima la telecamera poteva stare a 2,8 m e 2,3 m di lato, cioè dentro la roccia, e le pareti si vedevano da 0 cm, sgranate e stirate */
  if(first){ camPos.copy(want); camLook.copy(look); first=false; }
  camPos.lerp(want,1-Math.pow(kp,dt)); camLook.lerp(look,1-Math.pow(camMode>=3?kp:st.camCut?.0005:.001,dt));
  if(camMode<=2&&!st.camCut){ const CY=(frame.cy=frame.cy||{y:camPos.y,v:0}); if(first||Math.abs(CY.y-camPos.y)>3){ CY.y=camPos.y; CY.v=0; } CY.v+=((camPos.y-CY.y)*26-CY.v*7.5)*dt; CY.y+=CY.v*dt; camPos.y=CY.y; } /* la camera ha peso: sui colpi il mezzo si muove nell'inquadratura e lei arriva dopo */ cockpitUpd(dt);
  cam.position.copy(camPos); if(shake>0){ cam.position.x+=(Math.random()-.5)*shake; cam.position.y+=(Math.random()-.5)*shake; shake=Math.max(0,shake-dt*1.5); }
  if(camMode===4&&ckpit.G.visible) cam.up.set(0,1,0).applyQuaternion(st.q); /* in abitacolo la vista si inclina col mezzo: l'interno resta fermo, è l'orizzonte che pende */
  cam.lookAt(camLook);
  if(st.drone) updDrone(dt);
  sun.position.copy(st.pos).addScaledVector(SUNDIR,50); sun.target.position.copy(st.pos);
  if(performance.now()>toastT) $('#toast').classList.remove('show');
  frN=(frN+1)|0; if(ren.shadowMap.enabled){ ren.shadowMap.autoUpdate=save.q==='alta'||frN%2===0; } flareHold.position.copy(cam.position).addScaledVector(SUNDIR,900); if(flare) flare.visible=skyU.sunSize.value>.7&&skyU.cloud.value<.9&&WX!=='nebbia'&&WX!=='temporale'&&WX!=='pioggia'&&!campMode; ckHidePass(); ren.render(scene,cam);
  requestAnimationFrame(frame);
}
let shA=.6, shDrag=null, shT=0, shS=-1;
