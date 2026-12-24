
function startCamp(){ if(tutI>=0){ tutI=-1; $('#tut').hidden=true; document.querySelectorAll('.tglow').forEach(e=>e.classList.remove('tglow')); } if(ghostCar){ ghostCar.visible=false; ghostData=null; } if(ghost2){ scene.remove(ghost2.car); ghost2=null; } cam.clearViewOffset(); musicStop(); placeFriendCars();
  KIT=kitNow(); const SH=SHELTER[KIT.riparo];
  STEPS=STEPS0.map(x=>({...x}));
  const SI=id=>STEPS.find(x=>x.id===id);
  Object.assign(SI('amaca'),{txt:SH.txt,sub:SH.sub,target:SH.target,action:SH.action});
  if(TR.camp.wood==='pile') Object.assign(SI('legna'),{txt:'Spacca la legna',sub:'quassù non ci sono alberi: i ciocchi li hai portati da valle',action:'Spacca la legna'});
  if(!TR.camp.trees&&KIT.riparo==='amaca') Object.assign(SI('amaca'),{sub:'niente alberi: leghi l\'amaca a due pali piantati'});
  Object.assign(SI('dormi'),{sub:(KIT.riparo==='amaca'?'fino all\'amaca':KIT.riparo==='tenda'?'fino alla tenda':'fino alla maggiolina')+'… se ci riesci, dopo la festa'});
  if(KIT.cena==='fornelletto') Object.assign(SI('cena'),{sub:'in padella sul fornelletto: spegni quando è cotta',target:'stove',action:'Cucina sul fornello'});
  cs={quick:quickOnly,partyOnly:quickOnly==='festa',skipped:false,nb:TR.night?.97:0,step:0,stepT:0,t:0,night:TR.night?.97:0,nightTo:.15,mini:null,misses:0,cook:null,chops:0,fire:0,lit:false,logsAtFire:false,ham:0,sleeping:false,walkPh:0,anim:null,animT:0};
  // radura in vetta, a lato della traccia: niente campo in mezzo alla strada
  const s0=LEN+16, O=new V(CX(s0),0,-s0); const fh=new V((CX(s0+1)-CX(s0-1))/2,0,-1).normalize(); const rtv=new V(-fh.z,0,fh.x);
  const at=(d,ds)=>{ const p=O.clone().addScaledVector(rtv,d).addScaledVector(fh,ds); p.y=height(p.x,p.z); return p; };
  const C=at(6,0); cs.C=C; cs.fh=fh; cs.rt=rtv; if(TR.camp.mark!=='cairn') cs.markP=at(-11,8.5);
  // amaca: il punto più in piano della radura (prima su certi campi finiva sul pendio, montata in discesa)
  let HD=11.5, HS=0; { let best=1e9; for(const [d,ds] of [[11.5,0],[11.5,2],[11,-2.5],[10.5,4]]){ const a=at(d,ds-1.9), b=at(d,ds+1.9), m=at(d,ds), c=at(d-1,ds), e=at(d+1,ds); const sc=Math.abs(a.y-b.y)*2+Math.abs(c.y-e.y)+Math.abs(m.y-(a.y+b.y)/2)+Math.abs(d-11.5)*.03+Math.abs(ds)*.02; if(sc<best){ best=sc; HD=d; HS=ds; } } }
  cs.pos={fire:C.clone(),hamA:at(HD,HS-1.9),hamB:at(HD,HS+1.9),ham:at(HD,HS),dead:at(5,8.5),stove:at(7.7,-1.4),block:at(6.3,6.8),cool:at(4.2,-1.9)};
  // il fuoristrada va a parcheggiare a bordo radura
  { const pk=at(2.6,-4.5), q1=new THREE.Quaternion().setFromEuler(new THREE.Euler(0,Math.atan2(-fh.x,-fh.z),0)); pk.y=height(pk.x,pk.z)+RW+LN-.198-MOUNTY;
    cs.park={t:0,p0:st.pos.clone(),q0:st.q.clone(),p1:pk,q1}; const p=pk.clone().addScaledVector(rtv,2.3).addScaledVector(fh,.4); p.y=height(p.x,p.z); cs.pos.car=p; const tk=pk.clone().addScaledVector(fh,-3.1); tk.y=height(tk.x,tk.z); cs.pos.trunk=tk; }
  if(own('tendalino')) Object.assign(STEPS.find(x=>x.id==='scarica'),{sub:'apri il portellone (si srotola il tendalino) e porta fuori una cosa alla volta dove c\'è il segno giallo'});
  const G=campGroup, add=(o,cast=true)=>{ o.traverse?.(m=>{ if(m.isMesh){ m.castShadow=cast; m.receiveShadow=true; } }); G.add(o); return o; };
  // terra battuta attorno al fuoco
  { const c=document.createElement('canvas'); c.width=c.height=256; const g=c.getContext('2d'); const gr=g.createRadialGradient(128,128,10,128,128,128); gr.addColorStop(0,'rgba(70,52,36,1)'); gr.addColorStop(.55,'rgba(92,72,50,.85)'); gr.addColorStop(1,'rgba(92,72,50,0)'); g.fillStyle=gr; g.fillRect(0,0,256,256);
    const R=rng(4); for(let i=0;i<500;i++){ g.fillStyle=`rgba(${40+R()*60|0},${30+R()*40|0},${20+R()*30|0},${R()*.5})`; const r=R()*110; const a=R()*6.28; g.beginPath(); g.arc(128+Math.cos(a)*r,128+Math.sin(a)*r,1+R()*3,0,7); g.fill(); }
    const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace;
    const m=new THREE.Mesh(new THREE.CircleGeometry(5.5,40).rotateX(-Math.PI/2),new THREE.MeshStandardMaterial({map:t,transparent:true,depthWrite:false,roughness:1,polygonOffset:true,polygonOffsetFactor:-2})); m.position.copy(C).add(new V(0,.03,0)); m.receiveShadow=true; G.add(m); }
  // fuoco: cerchio di pietre annerite, cenere, brace, ciocchi a capanna, fiamme, alone, luce
  { const stoneM=new THREE.MeshStandardMaterial({color:0x6f6a62,roughness:.95}); const R=rng(8), st0=[];
    for(let i=0;i<13;i++){ const a=i/13*Math.PI*2+R()*.2; const s=new THREE.Mesh(new THREE.DodecahedronGeometry(.2+R()*.08,0),stoneM); s.scale.set(1,.65+R()*.3,1.1); s.rotation.set(R(),R()*6,R()); const p=C.clone().add(new V(Math.cos(a)*.82,0,Math.sin(a)*.82)); s.position.set(p.x,height(p.x,p.z)+.09,p.z); add(s); st0.push(s); }
    asset('masso1').then(A=>{ if(!A) return; const g=A.geo.clone(); g.computeBoundingBox(); const bb=g.boundingBox, c=bb.getCenter(new V()); g.translate(-c.x,-bb.min.y,-c.z); const k=.42/A.w; g.scale(k,k*.8,k); const M=A.mat.clone(); M.color=new THREE.Color(0x9c958a); M.side=THREE.FrontSide; for(const s of st0){ s.geometry=g; s.material=M; s.scale.set(.8+R()*.5,.7+R()*.5,.8+R()*.5); s.rotation.set(0,R()*6.3,0); s.position.y-=.09; s.receiveShadow=true; } });
    const ash=new THREE.Mesh(new THREE.CircleGeometry(.68,24).rotateX(-Math.PI/2),new THREE.MeshStandardMaterial({color:0x2a2622,roughness:1})); ash.position.copy(C).add(new V(0,.04,0)); G.add(ash); }
  const ember=new THREE.Mesh(new THREE.CircleGeometry(.5,24).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:0xff5a1a,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false})); ember.position.copy(C).add(new V(0,.06,0)); G.add(ember);
  const fireLogs=new THREE.Group(); for(let i=0;i<6;i++){ const c=new THREE.Mesh(new THREE.CylinderGeometry(.055,.075,.95,7),MATS.log); const a=i/6*Math.PI*2; c.position.set(Math.cos(a)*.2,.32,Math.sin(a)*.2); c.rotation.set(0,-a,0); c.rotateZ(.42); fireLogs.add(c); }
  fireLogs.position.copy(C); fireLogs.visible=false; add(fireLogs);
  const flames=new THREE.Group(); { const R=rng(31); for(let i=0;i<11;i++){ const a=R()*6.28, r=R()*.2; const f=new THREE.Sprite(new THREE.SpriteMaterial({map:flameTex,color:i%3?0xffffff:0xffc890,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false})); f.userData.fl={x:Math.cos(a)*r,z:Math.sin(a)*r,t:R(),sp:.9+R()*.9,s:.55+R()*.4,h:.7+R()*.6,r:(R()-.5)*.4,ph:R()*9}; flames.add(f); } }
  const glows=[]; for(let i=0;i<3;i++){ const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:i?0xffa040:0xff6a20,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false})); sp.position.set(0,.45+i*.3,0); sp.scale.setScalar(1.4-i*.3); flames.add(sp); glows.push(sp); }
  flames.position.copy(C); flames.scale.set(0,0,0); G.add(flames);
  const halo=new THREE.Mesh(new THREE.CircleGeometry(3.2,32).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:glowTex,color:0xff7a30,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false})); halo.position.copy(C).add(new V(0,.07,0)); G.add(halo);
  const fl=new THREE.PointLight(0xff8a3a,0,24,1.6); fl.position.copy(C).add(new V(0,1,0)); G.add(fl);
  // sedie da campeggio, frigo portatile e lanterna
  const chair=(p,face)=>{ const g=new THREE.Group(); const fr=new THREE.MeshStandardMaterial({color:0x333333,metalness:.6,roughness:.4}), fab=new THREE.MeshStandardMaterial({color:0x2e5a3c,roughness:.9});
    for(const [x,z,r] of [[-.24,-.2,.5],[.24,-.2,-.5],[-.24,.2,-.5],[.24,.2,.5]]){ const l=new THREE.Mesh(new THREE.CylinderGeometry(.015,.015,.6,5),fr); l.position.set(x,.27,z); l.rotation.x=r; g.add(l); }
    const seat=new THREE.Mesh(new THREE.BoxGeometry(.52,.04,.46),fab); seat.position.y=.46; const back=new THREE.Mesh(new THREE.BoxGeometry(.52,.5,.04),fab); back.position.set(0,.72,.24); back.rotation.x=-.18; g.add(seat,back);
    g.position.copy(p); g.rotation.y=Math.atan2(face.x-p.x,face.z-p.z)+Math.PI; dressAsset(g,'sedia',.95,[],Math.PI); return add(g); };
  const chairsP=[at(4.2,1.0),at(7.9,1.2),at(6.1,2.3)]; { const [s1,...altre]=chairsP.map(p=>chair(p,C)); cs.unl=[s1]; cs.sedie=altre; for(const s of altre) s.visible=false; } /* v196: il giocatore porta una sedia sola; le altre due seguono la prima (sedieSync) */
  { const cool=new THREE.Group(); const b=new THREE.Mesh(new THREE.BoxGeometry(.6,.38,.4),new THREE.MeshStandardMaterial({color:0x2f6fb0,roughness:.5})); b.position.y=.19; const lid=new THREE.Mesh(new THREE.BoxGeometry(.62,.07,.42),new THREE.MeshStandardMaterial({color:0xf2f2ee,roughness:.5})); lid.position.y=.41; cool.add(b,lid);
    const lan=new THREE.Group(); const lb=new THREE.Mesh(new THREE.CylinderGeometry(.07,.08,.22,10),new THREE.MeshStandardMaterial({color:0xfff0c0,emissive:0xffb050,emissiveIntensity:0,transparent:true,opacity:.9})); lb.position.y=.56; const lt=new THREE.Mesh(new THREE.CylinderGeometry(.05,.08,.05,10),MATS.stone); lt.position.y=.69; lan.add(lb,lt); cool.add(lan);
    const ll=new THREE.PointLight(0xffc070,0,9,1.8); ll.userData.fol=[cool,.6]; G.add(ll); /* v187: la luce sta fuori dal frigo, sempre in scena: se entrava in scena solo quando prendevi il frigo cambiava il numero di luci e il telefono ricompilava tutti gli shader (blocco di qualche secondo) */ cool.userData={lb,ll}; cool.position.copy(at(4.2,-1.9)); cool.rotation.y=.4; add(cool); dressAsset(cool,'frigo',.46,[lb,lt]); lan.position.y=.02; lan.position.x=.25; cs.cool=cool; cs.unl.push(cool); }
  // pini attorno alla radura
  if(TR.camp.trees){ const geo=TR.theme==='castagni'?leafGeometry():pineGeometry(TR.theme==='neve'); const spots0=[[16.5,-5,10],[16,3,11],[14.5,8,9],[-9,6,10],[-10,-2,12],[-9.5,12,9],[9,13,11],[2,15,10],[16.5,-1,9]]; const spots=spots0.filter(([d])=>TR.camp.mark==='cairn'||d>0);
    const im=new THREE.InstancedMesh(geo,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.9,flatShading:true,envMapIntensity:.5}),spots.length); const M=new THREE.Matrix4(), col=new THREE.Color();
    spots.forEach(([d,ds,h],i)=>{ const p=at(d,ds); M.compose(p.clone().add(new V(0,-.15,0)),new THREE.Quaternion().setFromAxisAngle(new V(0,1,0),i*1.7),new V(1.6+h*.05,h,1.6+h*.05)); im.setMatrixAt(i,M); if(TR.theme==='neve') col.setRGB(.95,.97,1); else col.setHSL(.26,.3,.35+i%3*.04); im.setColorAt(i,col); });
    im.castShadow=true; im.receiveShadow=true; G.add(im); if(TR.theme!=='castagni') swapToAsset(im,(STY[TR.id]||{}).tree==='larice'?'larice':'pino',1.9,TR.theme==='neve'?[1.25,1.3,1.35]:null); else swapToAsset(im,'latifoglia',1.9,[.9,1,.85]); /* castagneto: le stesse latifoglie in foto del resto del percorso */
    // i due pini dell'amaca: tronco alto e spoglio, chioma sopra
    for(const [p,h] of [[cs.pos.hamA,9],[cs.pos.hamB,8.4]]){ const tk=new THREE.Mesh(new THREE.CylinderGeometry(.16,.24,4.2,8),MATS.bark); tk.position.copy(p).add(new V(0,2.05,0)); add(tk);
      if(TR.theme==='castagni'){ const ci=new THREE.InstancedMesh(geo,im.material,1); ci.setMatrixAt(0,new THREE.Matrix4().compose(p.clone().add(new V(0,-.15,0)),new THREE.Quaternion(),new V(2,h,2))); ci.setColorAt(0,new THREE.Color(1,1,1)); ci.castShadow=true; G.add(ci); swapToAsset(ci,'latifoglia',1.9,[.9,1,.85]); continue; } /* albero dell'amaca in foto, non un cono verde */
      const cr=new THREE.Mesh(geo,im.material); cr.position.copy(p).add(new V(0,2.6,0)); cr.scale.set(TR.theme==='castagni'?4:1.5,h-2.6,TR.theme==='castagni'?4:1.5); add(cr);
      if(TR.theme!=='castagni') asset('pino').then(A=>{ if(!A) return; const g=A.geo.clone(); const k=1.9/A.w; g.scale(k,1,k); cr.geometry=g; cr.material=A.mat; cr.position.y-=2.4; cr.scale.y=h; }); } }
  else { // niente alberi in quota o al campo militare: l'amaca si lega a due pali piantati
    for(const p of [cs.pos.hamA,cs.pos.hamB]){ const po=new THREE.Mesh(new THREE.CylinderGeometry(.08,.1,2.3,8),MATS.log); po.position.copy(p).add(new V(0,1.15,0)); add(po);
      for(const sx of [-1,1]){ const A=p.clone().add(new V(0,2.1,0)), B=p.clone().addScaledVector(cs.fh,sx*1.2).addScaledVector(cs.rt,1.1); const l=new THREE.Mesh(new THREE.TubeGeometry(new THREE.LineCurve3(A,B),2,.012,4),new THREE.MeshStandardMaterial({color:0xd8c08a})); G.add(l); } } }
  // amaca a righe con corde vere e fasce sui tronchi
  const stripes=(()=>{ const c=document.createElement('canvas'); c.width=64; c.height=8; const g=c.getContext('2d'); ['#c8532a','#e9c27a','#2f6b6a','#e9c27a','#c8532a','#7a3020'].forEach((k,i)=>{ g.fillStyle=k; g.fillRect(i*64/6,0,64/6+1,8); }); const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; return t; })();
  const a0=cs.pos.hamA.clone().lerp(cs.pos.hamB,.2), b0=cs.pos.hamB.clone().lerp(cs.pos.hamA,.2); { const hy=(a0.y+b0.y)/2+Math.abs(a0.y-b0.y)*.5; a0.y=b0.y=hy; } /* amaca sempre in bolla */
  const ropeM=new THREE.MeshStandardMaterial({color:0xd8c08a,roughness:.9});
  const rope=(t,e)=>{ const A=t.clone().add(new V(0,1.65,0)), B=e.clone().add(new V(0,1.2,0)); return new THREE.Mesh(new THREE.TubeGeometry(new THREE.LineCurve3(A,B),2,.018,5),ropeM); };
  const ropeA=add(rope(cs.pos.hamA,a0)), ropeB=add(rope(cs.pos.hamB,b0)); ropeA.visible=ropeB.visible=false;
  for(const t of [cs.pos.hamA,cs.pos.hamB]){ const s=new THREE.Mesh(new THREE.TorusGeometry(.2,.03,5,14),new THREE.MeshStandardMaterial({color:0x2a4a7a})); s.rotation.x=Math.PI/2; s.position.copy(t).add(new V(0,1.65,0)); s.visible=false; G.add(s); ropeA.userData.s=ropeA.userData.s||[]; ropeA.userData.s.push(s); }
  const hg=new THREE.PlaneGeometry(1,1,20,6); const hp=hg.attributes.position;
  for(let k=0;k<hp.count;k++){ const u=hp.getX(k)+.5, v=hp.getY(k); const p=a0.clone().lerp(b0,u); const sag=Math.sin(u*Math.PI)*.55, w=Math.sin(u*Math.PI)*.85+.05; p.addScaledVector(rtv,v*w); p.y+=1.2-sag+Math.pow(v*2,2)*.12*Math.sin(u*Math.PI); hp.setXYZ(k,p.x,p.y,p.z); }
  hg.computeVertexNormals(); const hm=new THREE.Mesh(hg,new THREE.MeshStandardMaterial({map:stripes,roughness:.85,side:THREE.DoubleSide})); hm.castShadow=true; hm.visible=false; G.add(hm);
  cs.hamMid=a0.clone().lerp(b0,.5); cs.hamMid.y+=1.2-.55; cs.hamAx=b0.clone().sub(a0).normalize();
  // tenda a cupola: picchetti, archi, telo
  const tent=new THREE.Group(); tent.position.copy(cs.pos.ham); tent.rotation.y=Math.atan2(rtv.x,rtv.z)+Math.PI; G.add(tent);
  { const stakes=new THREE.Group(); for(const [x,z] of [[-1,-1.2],[1,-1.2],[-1,1.2],[1,1.2]]){ const k=new THREE.Mesh(new THREE.CylinderGeometry(.02,.02,.25,5),MATS.stone); k.position.set(x,.1,z); stakes.add(k); } tent.add(stakes);
    const poles=new THREE.Group(); for(const a of [Math.PI/4,-Math.PI/4]){ const p=new THREE.Mesh(new THREE.TorusGeometry(1.15,.018,5,24,Math.PI),new THREE.MeshStandardMaterial({color:0x444444,metalness:.6,roughness:.4})); p.rotation.y=a; p.scale.y=.85; poles.add(p); } tent.add(poles);
    const fab=new THREE.Mesh(new THREE.SphereGeometry(1.15,24,12,0,Math.PI*2,0,Math.PI/2),new THREE.MeshStandardMaterial({color:0x3f7a5a,roughness:.85,side:THREE.DoubleSide})); fab.scale.set(1,.85,1.15); fab.castShadow=true; tent.add(fab);
    const fly=new THREE.Mesh(new THREE.SphereGeometry(1.2,24,6,0,Math.PI*2,0,Math.PI/5),new THREE.MeshStandardMaterial({color:0xd8a23a,roughness:.8,side:THREE.DoubleSide})); fly.scale.set(1,.85,1.15); fab.add(fly);
    const door=new THREE.Mesh(new THREE.CircleGeometry(.45,16,0,Math.PI),new THREE.MeshStandardMaterial({color:0x1d2a20,roughness:1})); door.position.set(0,0,-1.31); door.rotation.y=Math.PI; tent.add(door);
    stakes.visible=poles.visible=fab.visible=door.visible=false; tent.userData={stakes,poles,fab,door};
    asset('tenda').then(A=>{ if(!A) return; fab.material.visible=false; fly.visible=false; door.material.visible=false; poles.children.forEach(c=>c.visible=false); const m=new THREE.Mesh(A.geo,A.mat); m.scale.set(2.1,1.35/.85,2.1/1.15); m.castShadow=true; fab.add(m); }); }
  // fornelletto con la padella
  const stove=new THREE.Group(); stove.position.copy(cs.pos.stove); G.add(stove); stove.visible=KIT.cena==='fornelletto'; if(stove.visible) cs.unl.push(stove);
  { const b=new THREE.Mesh(new THREE.CylinderGeometry(.13,.15,.22,12),new THREE.MeshStandardMaterial({color:0x2f62b0,roughness:.5,metalness:.3})); b.position.y=.11; const pan=new THREE.Mesh(new THREE.CylinderGeometry(.2,.17,.05,16),new THREE.MeshStandardMaterial({color:0x222222,metalness:.7,roughness:.35})); pan.position.y=.27;
    const fl=new THREE.Mesh(new THREE.ConeGeometry(.12,.08,12,1,true),new THREE.MeshBasicMaterial({color:0x5aa0ff,transparent:true,opacity:.8,blending:THREE.AdditiveBlending})); fl.position.y=.24; fl.rotation.x=Math.PI; fl.visible=false; stove.add(b,pan,fl); stove.userData.fl=fl; }
  // albero secco da tagliare, ceppo e catasta
  const dead=new THREE.Group(); let tr;
  if(TR.camp.wood==='dead'){ tr=new THREE.Mesh(new THREE.CylinderGeometry(.18,.28,3.2,9),MATS.bark); tr.position.y=1.6; dead.add(tr);
    for(let i=0;i<4;i++){ const b=new THREE.Mesh(new THREE.CylinderGeometry(.03,.07,1.1,6),MATS.bark); b.position.set(0,1.5+i*.45,0); b.rotation.set(0,i*1.9,(i%2?1:-1)*.95); dead.add(b); } }
  else { // quassù la legna l'hai portata da valle: catasta di tronchi da spaccare
    tr=new THREE.Group(); for(let i=0;i<7;i++){ const l=new THREE.Mesh(new THREE.CylinderGeometry(.14,.15,2.4,9),MATS.bark); l.rotation.z=Math.PI/2; l.position.set(0,.15+Math.floor(i/3)*.27,(i%3)*.3-.3+(Math.floor(i/3)%2)*.15); tr.add(l); } tr.position.y=0; dead.add(tr); }
  dead.position.copy(cs.pos.dead); add(dead); if(TR.camp.wood==='dead'){ asset('secco').then(A=>{ if(!A||!dead.parent) return; const g=A.geo.clone(); g.computeBoundingBox(); const bb=g.boundingBox, c=bb.getCenter(new V()); g.translate(-c.x,-bb.min.y,-c.z); const k=3.6/(bb.max.y-bb.min.y); g.scale(k,k,k); for(const ch of dead.children) if(ch.isMesh&&ch!==tr) ch.visible=false; tr.material=new THREE.MeshBasicMaterial({visible:false}); tr.castShadow=false; const M=A.mat.clone(); M.side=THREE.FrontSide; const sm=new THREE.Mesh(g,M); sm.castShadow=true; sm.position.y=-1.6; tr.add(sm); }); }
  { const blk=new THREE.Mesh(new THREE.CylinderGeometry(.3,.33,.45,12),MATS.bark); blk.position.copy(cs.pos.block).add(new V(0,.22,0)); add(blk); const top=new THREE.Mesh(new THREE.CircleGeometry(.29,16).rotateX(-Math.PI/2),MATS.cut); top.position.copy(cs.pos.block).add(new V(0,.452,0)); G.add(top);
    asset('ceppo').then(A=>{ if(!A||!blk.parent) return; const {g,M}=aiNorm(A,.9); const c=new THREE.Mesh(g,M); c.scale.set(.78,.62,.78); c.position.copy(cs.pos.block); c.castShadow=c.receiveShadow=true; blk.parent.add(c); blk.visible=false; top.visible=false; }); }
  const pile=new THREE.Group(); pile.position.copy(cs.pos.dead).addScaledVector(rtv,-1.3).addScaledVector(fh,-.6); G.add(pile);
  const mk=marker();
  const ffly=(()=>{ const N=46, g=new THREE.BufferGeometry(), P=new Float32Array(N*3), B=[]; for(let i=0;i<N;i++){ const a=Math.random()*Math.PI*2, r=4+Math.random()*12; const x=C.x+Math.cos(a)*r, z=C.z+Math.sin(a)*r; B.push([x,z,.4+Math.random()*1.8,Math.random()*9]); P.set([x,height(x,z)+1,z],i*3); } g.setAttribute('position',new THREE.BufferAttribute(P,3)); const m=new THREE.Points(g,new THREE.PointsMaterial({map:glowTex,color:0xd8ff7a,size:.32,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false})); m.userData.B=B; m.frustumCulled=false; G.add(m); return m; })();
  const fill=new THREE.PointLight(0xff9a50,0,9,1.2); fill.position.copy(C).add(new V(0,2.4,0)); G.add(fill);
  // scintille che salgono dal fuoco e fumo che sale e si allarga
  const sparks=(()=>{ const N=60, g=new THREE.BufferGeometry(), P=new Float32Array(N*3), B=[]; for(let i=0;i<N;i++) B.push({t:Math.random(),sp:.35+Math.random()*.5,x:(Math.random()-.5)*.5,z:(Math.random()-.5)*.5,wx:(Math.random()-.5)*1.4,wz:(Math.random()-.5)*1.4,h:2.2+Math.random()*3}); g.setAttribute('position',new THREE.BufferAttribute(P,3));
    const m=new THREE.Points(g,new THREE.PointsMaterial({color:0xffa040,size:.07,map:glowTex,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,sizeAttenuation:true})); m.frustumCulled=false; m.userData.B=B; G.add(m); return m; })();
  const smokeTex=(()=>{ const c=document.createElement('canvas'); c.width=c.height=64; const g=c.getContext('2d'); const gr=g.createRadialGradient(32,32,2,32,32,31); gr.addColorStop(0,'rgba(255,255,255,.55)'); gr.addColorStop(.6,'rgba(255,255,255,.18)'); gr.addColorStop(1,'rgba(255,255,255,0)'); g.fillStyle=gr; g.fillRect(0,0,64,64); return new THREE.CanvasTexture(c); })();
  const smoke=new THREE.Group(); for(let i=0;i<9;i++){ const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:smokeTex,color:0x8a8580,transparent:true,depthWrite:false,opacity:0})); sp.userData={t:i/9,sp:.12+Math.random()*.05,r:Math.random()*6}; smoke.add(sp); } smoke.position.copy(C); G.add(smoke);
  cs.obj={fireLogs,flames,fl,ropeA,ropeB,hm,dead,tr,pile,mk,tent,stove,ember,halo,glows,ffly,fill,sparks,smoke};
  addFriends(at,C,chairsP.map(p=>p.clone().addScaledVector(C.clone().sub(p).setY(0).normalize(),-.08)));
  // luci a festone dal fuoristrada a un palo vicino al fuoco, e una lanterna sul tavolino
  { const pole0=at(.4,-1.4), pole=at(-2.2,3.2), pA=pole0.clone().add(new V(0,2.5,0)); for(const pp of [pole0,pole]){ const pl=new THREE.Mesh(new THREE.CylinderGeometry(.04,.05,2.6,6),MATS.log); pl.position.copy(pp).add(new V(0,1.3,0)); pl.castShadow=true; G.add(pl); const pk=new THREE.Mesh(new THREE.CylinderGeometry(.01,.01,1.2,4),MATS.rope||MATS.log); }
    const pB=pole.clone().add(new V(0,2.5,0)), bulbs=new THREE.Group(), bm=new THREE.MeshStandardMaterial({color:0xfff0c0,emissive:0xffc860,emissiveIntensity:2.2}), bg=new THREE.SphereGeometry(.05,6,5); const pts=[];
    for(let i=0;i<=22;i++){ const t=i/22, p=pA.clone().lerp(pB,t); p.y-=Math.sin(t*Math.PI)*.7; pts.push(p); if(i%2===0){ const b=new THREE.Mesh(bg,bm); b.position.copy(p).add(new V(0,-.06,0)); bulbs.add(b); } }
    bulbs.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),new THREE.LineBasicMaterial({color:0x222222}))); G.add(bulbs); cs.obj_bulbs=bm;
    const tb=new THREE.Group(); const top=new THREE.Mesh(new THREE.BoxGeometry(.9,.04,.6),new THREE.MeshStandardMaterial({color:0x8a8f94,metalness:.5,roughness:.4})); top.position.y=.7; tb.add(top); for(const [x,z] of [[-.4,-.25],[.4,-.25],[-.4,.25],[.4,.25]]){ const l=new THREE.Mesh(new THREE.CylinderGeometry(.015,.015,.7,5),top.material); l.position.set(x,.35,z); tb.add(l); }
    const lan=new THREE.Mesh(new THREE.CylinderGeometry(.07,.08,.22,8),new THREE.MeshStandardMaterial({color:0xffe4a0,emissive:0xffb040,emissiveIntensity:2})); lan.position.y=.83; tb.add(lan); const ll=new THREE.PointLight(0xffb860,0,7,1.8); ll.userData.fol=[tb,1]; G.add(ll); /* v187: come per il frigo, luce sempre in scena */ cs.lanL=ll;
    dressAsset(tb,'tavolo',.74,[lan]); lan.position.y=.86;
    tb.position.copy(at(3.4,1.6)); tb.position.y=height(tb.position.x,tb.position.z); G.add(tb); cs.unl.push(tb); }
  cs.unl.forEach((o,i)=>{ o.userData.home=o.position.clone(); o.userData.hr=o.rotation.y; o.visible=false; o.userData.lbl=o===cs.cool?'il frigo':o===cs.obj.stove?'il fornelletto':i===0?'la sedia':'il tavolino'; }); setAwning(0); cs.carry=null; cs.pos.carry=cs.pos.trunk.clone();
  rtt.userData.lidP.rotation.x=0; rtt.userData.tela.scale.y=.001; man.userData.axe.visible=false; man.userData.saw.visible=false;
  man.visible=false;
  campMode=true; st.running=false; first=true; dropWinch(); document.body.classList.remove('drv');
  $('#stB').hidden=true; $('#hud').hidden=$('#hud2').hidden=true; $('#ctl').hidden=true; $('#helpB').hidden=true; $('#tb').hidden=true; $('#winB').hidden=true; $('#presB').hidden=true;
  $('#gas').firstChild.textContent='AVANTI'; $('#gas').querySelector('small').textContent='cammina'; $('#brk').firstChild.textContent='INDIETRO'; $('#brk').querySelector('small').textContent='passo indietro';
  $('#obj').hidden=false; $('#objT').textContent='Si parcheggia'; $('#objS').textContent='il fuoristrada va a bordo radura'; $('#objN').textContent='';
  cs.obj.mk.visible=false; cs.step=-1;
}
function updPark(dt){ if(!cs.park) return; const P=cs.park;
  if(!P.B){ const f0=new V(0,0,-1).applyQuaternion(P.q0); f0.y=0; f0.normalize(); const f1=new V(0,0,-1).applyQuaternion(P.q1); f1.y=0; f1.normalize(); const D=Math.hypot(P.p1.x-P.p0.x,P.p1.z-P.p0.z), L=Math.max(3,D*.55);
    P.B=[P.p0.clone(),P.p0.clone().addScaledVector(f0,L),P.p1.clone().addScaledVector(f1,-L),P.p1.clone()]; let len=0, pr=P.p0.clone(); for(let i=1;i<=40;i++){ const q=bez(P.B,i/40); len+=Math.hypot(q.x-pr.x,q.z-pr.z); pr=q; } P.len=len; P.dur=clamp(len/3.2,2.6,5); P.d=0; P.ry=Math.atan2(-f0.x,-f0.z); P.ry0=P.ry; }
  P.t+=dt; const u=Math.min(1,P.t/P.dur), k=u<.5?2*u*u:1-Math.pow(-2*u+2,2)/2, p=bez(P.B,k), p2=bez(P.B,Math.min(1,k+.01)), dx=p2.x-p.x, dz=p2.z-p.z;
  const prev=st.pos.clone(); st.pos.x=p.x; st.pos.z=p.z; const gy=height(p.x,p.z)+RW+LN-.198-MOUNTY; st.pos.y=lerp(st.pos.y,gy,.35);
  const step=Math.hypot(st.pos.x-prev.x,st.pos.z-prev.z); if(Math.hypot(dx,dz)>1e-4&&k<.995){ const ry=Math.atan2(-dx,-dz); let dr=ry-P.ry; dr=Math.atan2(Math.sin(dr),Math.cos(dr)); if(step>.008) st.steer=lerp(st.steer,clamp(dr/step*1.5,-.6,.6),.3); P.ry+=dr; }
  else st.steer*=.8;
  // pendenza del terreno sotto le ruote
  const ff=new V(-Math.sin(P.ry),0,-Math.cos(P.ry)), rr=new V(-ff.z,0,ff.x), h=(a,b)=>height(st.pos.x+ff.x*a+rr.x*b,st.pos.z+ff.z*a+rr.z*b), pit=Math.atan2(h(1.3,0)-h(-1.3,0),2.6), rol=Math.atan2(h(0,.8)-h(0,-.8),1.6);
  const qT=new THREE.Quaternion().setFromEuler(new THREE.Euler(pit,P.ry,-rol,'YXZ')); st.q.slerp(qT,k>.98?1:.35);
  for(let i=0;i<4;i++) st.spin[i]+=step/RW; fw.set(0,0,-1).applyQuaternion(st.q); if(u>=1){ st.steer=0; parkDone(); } }
// scarico / carico a mano: una cosa alla volta tra bagagliaio e segno giallo
const cNext=()=>{ const C=cs.carry, pk=STEPS[cs.step]&&STEPS[cs.step].id==='smonta'; if(pk) return cs.unl.find(o=>o.visible&&!o.userData.held); return C?cs.unl[C.i]:cs.unl[0]; };
function carryTgt(){ const C=cs.carry, pk=STEPS[cs.step]&&STEPS[cs.step].id==='smonta'; if(C&&C.hold) return pk?cs.pos.trunk:C.hold.userData.home; if(!pk) return cs.pos.trunk; const n=cNext(); return n?n.userData.home:cs.pos.trunk; }
function carryAct(){ const C=cs.carry, pk=STEPS[cs.step].id==='smonta', n=cNext(), cap=x=>x?x[0].toUpperCase()+x.slice(1):''; if(C&&C.hold) return pk?'Carica nel bagagliaio':'Posa '+C.hold.userData.lbl; if(!pk&&!C) return 'Apri il portellone'; return 'Prendi '+(n?n.userData.lbl:''); }
$('#unlB').addEventListener('click',()=>{ if(!cs) return; const S=STEPS[cs.step]; if(!S||(S.id!=='scarica'&&S.id!=='smonta')) return; const pk=S.id==='smonta';
  for(const o of cs.unl){ o.userData.held=false; if(pk) o.visible=false; else { o.visible=true; o.position.copy(o.userData.home); o.rotation.y=o.userData.hr; } } cs.carry=null; if(own('tendalino')) setAwning(pk?0:1); auThud(.4);
  toast(pk?'Caricato dagli amici':'Scaricato dagli amici',pk?'tutto nel bagagliaio: si torna a valle':'sedie, frigo e tavolino al loro posto (niente premio velocità)'); setStep(cs.step+1); });
function carryDo(pk){ let C=cs.carry; auThud(.25);
  if(!C||C.pk!==pk){ C=cs.carry={pk,i:0,hold:null,t:0,aw:0,n:pk?cs.unl.filter(o=>o.visible).length:cs.unl.length,done:0}; if(!pk){ auBurst(700,.35,.25,'lowpass',2); toast('Portellone aperto',`porta fuori ${C.n} cose, una alla volta: il segno giallo ti dice dove`); if(own('tendalino')) C.aw=.01; return; } }
  if(!C.hold){ const o=cNext(); if(!o) return; C.hold=o; o.visible=true; o.userData.held=true; auBurst(900,.12,.15,'lowpass',2); return; }
  const o=C.hold; C.hold=null; o.userData.held=false; C.done++;
  if(pk){ o.visible=false; } else { o.position.copy(o.userData.home); o.rotation.y=o.userData.hr; C.i++; }
  auThud(.35); if(C.done<C.n){ toast(`${C.done}/${C.n}`,o===cs.unl[0]?(pk?'dentro anche le altre due: la prossima':'alle altre due pensano gli amici: torna al bagagliaio'):pk?'dentro! la prossima':'ok, torna al bagagliaio'); return; }
  const e=Math.max(5,Math.round(40-C.t*.7)); save.money+=e; persist(); cs.carry=null;
  if(pk){ if(own('tendalino')) setAwning(0); toast(`Tutto caricato in ${Math.round(C.t)} s · +${e} €`,'campo lasciato pulito: si torna a valle'); }
  else { if(own('tendalino')) setAwning(1); toast(`Campo allestito in ${Math.round(C.t)} s · +${e} €`,C.t<30?'velocissimo!':'sedie pronte, frigo aperto'); }
  setStep(cs.step+1); }
const sedieSync=()=>{ const s=cs.unl[0], v=s.visible&&!s.userData.held; for(const o of cs.sedie) o.visible=v; };
function updCarry(dt){ const S=STEPS[cs.step]; if(!S||S.target!=='carry') return; cs.pos.carry.copy(carryTgt()); if(cs.obj.mk.visible) cs.obj.mk.position.copy(cs.pos.carry);
  const C=cs.carry; if(!C) return; C.t+=dt; if(C.aw>0&&C.aw<1&&own('tendalino')){ C.aw=Math.min(1,C.aw+dt/1.6); setAwning(C.aw); }
  if(C.pk&&own('tendalino')&&C.done===0&&C.hold) setAwning(Math.max(0,1-C.t/1.4));
  $('#objN').textContent=`${C.done}/${C.n} · ${Math.round(C.t)} s`;
  const o=C.hold; if(o){ const f=new V(-Math.sin(man.rotation.y),0,-Math.cos(man.rotation.y)); o.position.copy(man.position).addScaledVector(f,.55); o.position.y+=o===cs.cool?.75:.9; o.rotation.y=man.rotation.y; const U=man.userData; if(U.AL&&U.AR){ U.AL.rotation.x=U.AR.rotation.x=1.25; } } }
function unloadCar(){ if(cs.unloading) return; cs.unloading={t:0}; $('#actB').hidden=true; auBurst(700,.35,.25,'lowpass',2); toast('Portellone aperto',own('tendalino')?'fuori sedie, frigo e tavolino · si srotola il tendalino':'fuori sedie, frigo e tavolino'); }
function updUnload(dt){ const U=cs.unloading; if(!U) return; U.t+=dt; const T=cs.pos.trunk.clone().add(new V(0,1,0));
  cs.unl.forEach((o,i)=>{ const t0=.35+i*.32, u=clamp((U.t-t0)/.7,0,1); if(u<=0) return; if(!o.visible){ o.visible=true; auThud(.15); } const H=o.userData.home, k=u*u*(3-2*u); o.position.lerpVectors(T,H,k); o.position.y=lerp(T.y,H.y,k)+Math.sin(k*Math.PI)*1.1; });
  if(own('tendalino')) setAwning(clamp((U.t-.4)/1.6,0,1));
  const end=.35+cs.unl.length*.32+.8; if(U.t>Math.max(end,own('tendalino')?2.2:0)){ cs.unloading=null; for(const o of cs.unl) o.position.copy(o.userData.home); auThud(.3); setStep(cs.step+1); } }
function bez(B,t){ const a=1-t; return new V(a*a*a*B[0].x+3*a*a*t*B[1].x+3*a*t*t*B[2].x+t*t*t*B[3].x,0,a*a*a*B[0].z+3*a*a*t*B[1].z+3*a*t*t*B[2].z+t*t*t*B[3].z); }
function parkDone(){ const P=cs.park; cs.park=null; st.pos.copy(P.p1); st.q.copy(P.q1); st.comp=[.198,.198,.198,.198];
  up.set(0,1,0).applyQuaternion(st.q); fw.set(0,0,-1).applyQuaternion(st.q); rt.set(1,0,0).applyQuaternion(st.q);
  man.position.copy(st.pos).addScaledVector(cs.rt,2.8).addScaledVector(cs.fh,1.2); man.position.y=height(man.position.x,man.position.z); man.rotation.set(0,Math.atan2(-(cs.C.x-man.position.x),-(cs.C.z-man.position.z)),0); man.visible=true;
  auThud(.4); $('#ctl').hidden=false; first=true;
  quickOnly=null;
  const R=cs.resume; if(R&&R.step>0){ for(const o of cs.unl){ o.visible=true; o.position.copy(o.userData.home); } if(own('tendalino')) setAwning(1); cs.resume=null; const sh=STEPS.findIndex(x=>x.id==='amaca'), le=STEPS.findIndex(x=>x.id==='legna'), po=STEPS.findIndex(x=>x.id==='porta'), fu=STEPS.findIndex(x=>x.id==='fuoco');
    if(R.step>sh){ cs.ham=9; if(KIT.riparo==='amaca'){ cs.obj.ropeA.visible=cs.obj.ropeB.visible=cs.obj.hm.visible=true; } else if(KIT.riparo==='tenda'){ const u=cs.obj.tent.userData; u.stakes.visible=u.poles.visible=u.fab.visible=u.door.visible=true; } else cs.rttT=1; }
    if(R.step>le){ cs.obj.pile.visible=false; cs.obj.tr.scale.y=.25; } if(R.step===po) man.userData.logs.visible=true; if(R.step>po) cs.obj.fireLogs.visible=true; if(R.step>fu){ cs.lit=true; cs.fire=1; }
    cs.food=FOODS.find(f=>f.id===R.food)||null; cs.drink=DRINKS.find(d=>d.id===R.drink)||null; cs.drunk=R.drunk||0; cs.rank=R.rank||0; cs.misses=R.misses||0; cs.cook=R.cook||null; if(!cs.drink) cs.drink=DRINKS[0]; setStep(R.step); if(cs.partyOnly) setTimeout(()=>{ if(cs&&STEPS[cs.step]&&STEPS[cs.step].id==='festa'){ cs.forceNear=true; $('#actB').click(); cs.forceNear=false; } },500); }
  else setStep(0); }
const DEPS={scarica:['intro'],amaca:['intro'],legna:['intro'],porta:['legna'],fuoco:['porta'],menu:['scarica','fuoco'],cena:['menu'],festa:['cena'],dormi:['festa','amaca']};
const SICON={intro:'🏕️',scarica:'🚙',amaca:'🛏️',legna:'🪓',porta:'🪵',fuoco:'🔥',menu:'🧊',cena:'🍖',festa:'🎉',dormi:'🌙',smonta:'📦'};
function drawMap(){ const c=$('#mmap'), g=c.getContext('2d'), W=c.width, R=17, C=cs.C; g.clearRect(0,0,W,W); g.save(); g.translate(W/2,W/2);
  const fh=cs.fh, rt=cs.rt; const P=p=>{ const dx=p.x-C.x, dz=p.z-C.z; return [(dx*rt.x+dz*rt.z)/R*W/2, -(dx*fh.x+dz*fh.z)/R*W/2]; };
  const dot=(p,col,r,l)=>{ if(!p) return; const [x,y]=P(p); if(Math.hypot(x,y)>W/2-4) return; g.fillStyle=col; g.beginPath(); g.arc(x,y,r,0,7); g.fill(); if(l){ g.font='14px sans-serif'; g.textAlign='center'; g.fillText(l,x,y-r-2); } };
  dot(cs.pos.fire,'#ff7a2c',7,'🔥'); dot(cs.pos.car,'#888',8,'🚙'); dot(cs.pos.ham,'#9a7',6); dot(cs.pos.dead,'#a07a4a',6); dot(cs.pos.cool,'#3a8be0',6);
  const S=STEPS[cs.step], tg=S&&S.target?cs.pos[S.target]:null; if(tg){ const [x,y]=P(tg); g.strokeStyle='#f2d24b'; g.lineWidth=4; g.beginPath(); g.arc(x,y,11+Math.sin(cs.t*5)*2,0,7); g.stroke(); }
  if(cs.req){ try{ dot(reqTarget(cs.req),'#ff8a3a',7,'📣'); }catch(e){} }
  const [mx,my]=P(man.position); g.fillStyle='#fff'; g.beginPath(); g.arc(mx,my,6,0,7); g.fill(); g.strokeStyle='#000'; g.lineWidth=2; g.stroke(); g.restore(); }
function renderTasks(){ const B=$('#tasks'); if(!B||!cs) return; B.innerHTML=''; STEPS.forEach((S,k)=>{ if(S.id==='intro') return; const done=(cs.doneS||[]).includes(S.id), av=stepAvail(k), cur=k===cs.step; const b=document.createElement('button'); b.className='tk'+(done?' done':'')+(cur?' cur':'')+(!done&&!av?' lock':''); b.innerHTML=`<i>${done?'✔':SICON[S.id]||'•'}</i>`; b.title=S.txt; if(av&&!cur) b.addEventListener('click',()=>{ cs.step=k; setStepView(k); }); B.append(b); }); }
function setStepView(k){ const keep=cs.step; cs.step=-1; const d=cs.doneS; setStep(k); cs.doneS=d; renderTasks(); }
function stepAvail(k){ const S=STEPS[k]; if(!S||(cs.doneS||[]).includes(S.id)) return false; return (DEPS[S.id]||[]).every(d=>(cs.doneS||[]).includes(d)||!STEPS.some(x=>x.id===d)); }
function setStep(i){
  if(cs.step>=0&&i===cs.step+1&&STEPS[cs.step]){ (cs.doneS=cs.doneS||[]).includes(STEPS[cs.step].id)||cs.doneS.push(STEPS[cs.step].id); let nx=-1; for(let k=0;k<STEPS.length;k++) if(stepAvail(k)){ nx=k; break; } i=nx<0?STEPS.length:nx; }
  else if(i>0&&cs.step<0&&!cs.doneS){ cs.doneS=STEPS.slice(0,i).map(x=>x.id); }
  cs.step=i; cs.stepT=0; const S=STEPS[i]; if(!S){ endCamp(); return; }
  let sub=S.sub; if(S.tool){ const t=tool(S.tool); sub=(sub?sub+' · ':'')+`con ${({fornelletto:'il '})[t.nome]||(/^[aeiou]/.test(t.nome)?"l'":'la ')}${t.nome}: ${t.diff}`; }
  $('#objT').textContent=(SICON[S.id]||'')+' '+S.txt; $('#objS').textContent=sub; $('#objN').textContent=`${(cs.doneS||[]).length}/${STEPS.length}`; renderTasks();
  cs.nightTo=Math.max(cs.nb,S.id==='festa'||S.id==='dormi'?.85:S.id==='cena'||S.id==='menu'?.55:Math.min(.45,.1+i*.06));
  const tg=S.target?cs.pos[S.target]:null; cs.obj.mk.visible=!!tg; if(tg) cs.obj.mk.position.copy(tg);
  auBurst(1200,.15,.12,'bandpass',3);
  const hk={intro:'campo',porta:'porta',menu:'menu'}[S.id]; if(hk) setTimeout(()=>{ if(cs&&STEPS[cs.step]===S) showHelp(hk); },hk==='campo'?300:900);
}
$('#goB').addEventListener('click',()=>{ if(!cs) return; const S=STEPS[cs.step]; if(!S||!S.target) return; const p=cs.pos[S.target]; cs.dest={x:p.x,z:p.z,auto:true,near:1.6}; });
// richieste degli amici: piccoli lavoretti al campo che danno soldi extra
const REQS=[
 {id:'birra',who:[0,1,2],txt:w=>`${w}: «Mi porti una birra?»`,st:[['cool','Prendi una birra'],['friend','Dai la birra']],eur:15,done:w=>`${w} brinda con te`},
 {id:'legna',who:[0,2],txt:w=>`${w}: «Il fuoco si spegne, porta un ciocco!»`,st:[['pile','Prendi un ciocco'],['fire','Butta nel fuoco']],eur:12,done:()=>'il fuoco riparte alla grande'},
 {id:'foto',who:[1,2,0],txt:w=>`${w}: «Facciamo la foto di gruppo!»`,st:[['photo','Scatta la foto']],eur:20,done:()=>'foto ricordo salvata per il gruppo',photo:1},
 {id:'luci',who:[1],txt:w=>`${w}: «Accendi le luci del campo?»`,st:[['lights','Accendi le luci']],eur:10,done:()=>'luci accese',night:1},
 {id:'marsh',who:[1,2],txt:w=>`${w}: «Marshmallow sul fuoco?»`,st:[['fire','Infilza il marshmallow']],eur:25,done:()=>'',marsh:1},
 {id:'chitarra',who:[0,2],txt:w=>`${w}: «Prendi la chitarra dal fuoristrada!»`,st:[['trunk','Prendi la chitarra'],['friend','Dai la chitarra']],eur:18,done:w=>`${w} attacca a suonare`}];
let reqMk=null;
function reqTarget(R){ const k=R.st[R.stage][0]; if(k==='friend') return cs.fr&&cs.fr[R.wi]?cs.fr[R.wi].m.position:cs.C; if(k==='pile') return cs.pos.dead; if(k==='photo') return cs.C.clone().addScaledVector(cs.rt,-3.2).addScaledVector(cs.fh,-1.2); if(k==='lights') return cs.pos.car||cs.C; return cs.pos[k]||cs.C; }
function updReq(dt){ if(!cs) return; const fuoco=STEPS.findIndex(x=>x.id==='fuoco'), festa=STEPS.findIndex(x=>x.id==='festa');
  const ok=(cs.doneS||[]).includes('fuoco')&&!(cs.doneS||[]).includes('festa')&&!cs.party&&!cs.mini&&!cs.walk&&!cs.sleeping&&$('#sheet').hidden;
  if(!cs.req){ cs.reqT=(cs.reqT??12)-dt; if(ok&&cs.reqT<0){ const pool=REQS.filter(r=>(!r.night||(cs.night||0)>.4)&&!(cs.reqDone||[]).includes(r.id)); if(pool.length){ const R0=pool[Math.random()*pool.length|0], wi=R0.who[Math.random()*R0.who.length|0]; const w=FRIENDS[wi]?FRIENDS[wi].n:'Purcello'; cs.req={...R0,wi,w,stage:0,t:70}; toast('📣 Richiesta',R0.txt(w)+` · +${R0.eur} €`); auBurst(1800,.12,.12,'bandpass',4); } cs.reqT=25+Math.random()*20; } }
  const R=cs.req; if(!reqMk){ reqMk=marker(); reqMk.traverse(o=>{ if(o.material){ o.material=o.material.clone(); o.material.color.set(0xff8a3a); } }); }
  if(reqMk.parent!==campGroup) campGroup.add(reqMk);
  if(!R||!ok){ reqMk.visible=false; $('#reqB').hidden=true; $('#reqC').hidden=!R||!!cs.party||!!cs.mini||!!cs.walk||!!cs.sleeping; if(R) $('#reqC').textContent='📣 '+R.txt(R.w)+` · +${R.eur} €`; if(R){ R.t-=dt; if(R.t<0){ cs.req=null; toast('Richiesta scaduta',R.w+' ha fatto da solo'); } } return; }
  R.t-=dt; if(R.t<0){ cs.req=null; toast('Richiesta scaduta',R.w+' ha fatto da solo'); return; }
  const P=reqTarget(R); reqMk.visible=true; reqMk.position.set(P.x,height(P.x,P.z),P.z); reqMk.userData.ar.position.y=3.4+Math.sin(cs.t*4)*.3; reqMk.scale.setScalar(.7);
  if(cs.marsh){ cs.marsh.t+=dt; const m=cs.marsh.t/4.2; $('#reqC').hidden=false; $('#reqC').textContent='🍡 '+['crudo','tiepido','sta dorando…','DORATO! togli!','si scurisce…','BRUCIA!'][Math.min(5,Math.floor(m/ .17))]+' '+'▮'.repeat(Math.min(12,Math.round(m*12))); $('#reqB').hidden=false; R.t=99; if(m>1.15){ cs.marsh=null; toast('🔥 Marshmallow in fiamme','troppo tardi!'); cs.req=null; $('#reqB').hidden=true; $('#reqC').hidden=true; } return; }
  $('#reqC').hidden=false; $('#reqC').textContent=`📣 ${R.st[R.stage][1]} · ${R.w} · +${R.eur} € · ${Math.ceil(R.t)} s`;
  const near=Math.hypot(man.position.x-P.x,man.position.z-P.z)<2.4; $('#reqB').hidden=!near; if(near) $('#reqB').textContent=R.st[R.stage][1]; }
$('#reqB').addEventListener('click',()=>{ const R=cs&&cs.req; if(!R) return; const P=reqTarget(R); if(Math.hypot(man.position.x-P.x,man.position.z-P.z)>2.6) return; faceTo(P); auThud(.3);
  if(R.marsh){ if(!cs.marsh){ cs.marsh={t:0}; $('#reqB').textContent='TOGLI DAL FUOCO!'; toast('🔥 Marshmallow sul fuoco','toglilo quando è dorato (non bruciato!)'); return; } const m=cs.marsh.t/4.2; cs.marsh=null; const ok=m>.52&&m<.76, burnt=m>=.86; const e=ok?25:burnt?0:8; save.money+=e; persist(); cs.reqEur=(cs.reqEur||0)+e; (cs.reqDone=cs.reqDone||[]).push('marsh'); toast(ok?'🤤 Dorato perfetto! +25 €':burnt?'🔥 Carbonizzato… 0 €':'Ancora crudo… +8 €',ok?R.w+' ne vuole un altro':burnt?R.w+' ride di te':'si mangia lo stesso'); if(ok) gabbah('g_si',10); cs.req=null; $('#reqB').hidden=true; $('#reqC').hidden=true; return; }
  if(R.photo){ const f=document.createElement('div'); f.style.cssText='position:fixed;inset:0;background:#fff;z-index:50;pointer-events:none;transition:opacity .5s'; document.body.append(f); setTimeout(()=>f.style.opacity=0,60); setTimeout(()=>f.remove(),600); auBurst(4000,.06,.25,'highpass',1); for(const fr of cs.fr||[]) fr.cheer=1.5; }
  if(R.id==='legna'){ cs.fire=Math.min(1.4,(cs.fire||1)+.4); }
  if(R.stage<R.st.length-1){ R.stage++; toast('👍',R.st[R.stage][1]); return; }
  save.money+=R.eur; persist(); cs.reqEur=(cs.reqEur||0)+R.eur; (cs.reqDone=cs.reqDone||[]).push(R.id); toast(`+${R.eur} € 📣`,R.done(R.w)); gabbah('g_si',10); cs.req=null; $('#reqB').hidden=true; $('#reqC').hidden=true; });
function updStars(dt){ if(!cs) return; const n=cs.night||0; if(n<.6||cs.party||cs.mini||cs.sleeping){ if(cs.star){ campGroup.remove(cs.star.m); cs.star=null; } $('#starB').hidden=true; return; }
  cs.starT=(cs.starT??8)-dt; if(!cs.star&&cs.starT<0){ cs.starT=14+Math.random()*16; const a=Math.random()*Math.PI*2, P=cs.C.clone().add(new V(Math.cos(a)*120,70+Math.random()*40,Math.sin(a)*120)), D=new V(Math.random()-.5,-.45,Math.random()-.5).normalize();
    const g=new THREE.BufferGeometry().setFromPoints([new V(),D.clone().multiplyScalar(-14)]); const m=new THREE.Line(g,new THREE.LineBasicMaterial({color:0xfff6d8,transparent:true,opacity:1,fog:false})); m.position.copy(P); campGroup.add(m); cs.star={m,D,t:0}; $('#starB').hidden=false; }
  const S=cs.star; if(S){ S.t+=dt; S.m.position.addScaledVector(S.D,dt*32); S.m.material.opacity=Math.max(0,1-S.t/4); if(S.t>4){ campGroup.remove(S.m); cs.star=null; $('#starB').hidden=true; } } }
$('#starB').addEventListener('pointerdown',ev0=>{ ev0.preventDefault(); if(!cs||!cs.star) return; const q=cs.star.t/2.5; campGroup.remove(cs.star.m); cs.star=null; $('#starB').hidden=true; const e=q<.6?20:10; save.money+=e; persist(); auBurst(4000,.06,.25,'highpass',1); toast(`🌠 Stella cadente fotografata! +${e} €`,q<.6?'scatto al volo, bravo':'presa per un pelo'); });
function nearTarget(){ const S=STEPS[cs.step]; if(!S||!S.target) return false; if(cs.forceNear) return true; const p=cs.pos[S.target]; return Math.hypot(man.position.x-p.x,man.position.z-p.z)<(S.target==='fire'?2.3:2.6); }
$('#actB').addEventListener('click',()=>{ if(!cs||cs.mini) return; if(!nearTarget()){ toast('Cammina fino al segno giallo','usa il joystick (o tocca il terreno): quando ci sei sopra compare il tasto'); return; } const S=STEPS[cs.step]; faceTo(cs.pos[S.target]);
  if(S.id==='scarica'||S.id==='smonta'){ carryDo(S.id==='smonta'); return; }
  if(S.id==='porta'){ man.userData.logs.visible=false; cs.obj.fireLogs.visible=true; cs.logsAtFire=true; auThud(.5); toast('Legna nel fuoco','adesso accendiamolo'); setStep(cs.step+1); return; }
  if(S.id==='dormi'){ showHelp('nanna',startWalk); return; }
  if(S.id==='menu'){ openMenu(); return; }
  if(S.id==='festa'){ openMusic(); return; }
  openMini(S); });
function faceTo(p){ man.rotation.y=Math.atan2(-(p.x-man.position.x),-(p.z-man.position.z)); }
function openMini(S){
  const t=tool(S.tool), cook=S.id==='cena';
  let tt=t; if(cook&&cs.food) tt={...t,zone:t.zone*(cs.food.zone/.2),speed:t.speed*(cs.food.speed/.4)}; if(cook) tt={...tt,zone:Math.max(.17,tt.zone*1.3),speed:tt.speed*.75};
  if(own('lucicampo')&&(cs.night||0)>.4) tt={...tt,zone:tt.zone*1.15};
  cs.mini={S,t:tt,cook,n:0,x:0,dir:1,zc:cook?.62:.25+Math.random()*.5,flash:0,mash:S.id==='fuoco',fill:0};
  if(cook&&KIT.cena==='fornelletto') cs.obj.stove.userData.fl.visible=true;
  $('#mini').hidden=false; $('#actB').hidden=true; $('#ctl').hidden=true;
  $('#miniT').textContent=cook?((cs.food?cs.food.ic+' '+cs.food.n:'Salsicce')+(KIT.cena==='fornelletto'?' in padella':' sulla brace')):`${t.verbo}`; $('#miniB').textContent=cs.mini.mash?'💨 SOFFIA':t.verbo;
  $('#miniB').textContent=cs.mini.mash?'💨 SOFFIA!':cook?'🍽️ TOGLI!':$('#miniB').textContent; $('#miniS').textContent=cs.mini.mash?'Tocca il tasto più veloce che puoi: soffi sulla brace e il cerchio si riempie. Se ti fermi la fiamma cala.':(cook?'La lancetta va da cruda a bruciata. Quando entra nel VERDE il tasto diventa verde: toccalo e togli dal fuoco!':`tocca quando la lancetta è nel verde (anche fuori dalla barra) · ${t.nome} ${t.diff} · ${t.need} colpi`);
  $('#miniL').hidden=!cook; $('#mini').classList.toggle('cook',cook); drawMini(); showHelp(cook?'cena':'barra');
}
function drawGauge(){ const m=cs.mini, M=$('#mini'), G=$('#miniG'); if(!m||!(m.mash||m.cook)){ M.classList.remove('gauge','mash','inzone'); return; } M.classList.add('gauge'); M.classList.toggle('mash',!!m.mash);
  if(m.mash){ const f=m.fill; G.style.setProperty('--gbg',`conic-gradient(#ffd23a 0deg,#ff5a1a ${f*360}deg,rgba(255,255,255,.08) ${f*360}deg)`); $('#miniE').textContent=f<.25?'🪵':'🔥'; G.style.setProperty('--es',(.6+f*.9).toFixed(2)); G.style.setProperty('--ef',`drop-shadow(0 0 ${Math.round(f*22)}px #ff8a1a)`); M.classList.toggle('inzone',false); return; }
  const a0=(m.zc-m.t.zone/2)*180, a1=(m.zc+m.t.zone/2)*180; G.style.setProperty('--gbg',`conic-gradient(from -90deg,#e89a9a 0deg,#c07a42 ${a0-8}deg,#7ed957 ${a0}deg,#7ed957 ${a1}deg,#4a2a14 ${a1+8}deg,#120a06 180deg,transparent 180deg)`);
  G.style.setProperty('--na',(-90+m.x*180)+'deg'); $('#miniE').textContent=cs.food?cs.food.ic:'🌭'; const k=m.x; G.style.setProperty('--ef',`sepia(${Math.min(1,k*1.2)}) brightness(${(1.1-Math.max(0,k-.55)*1.6).toFixed(2)}) saturate(${(1+k).toFixed(2)})`); G.style.setProperty('--es',1);
  M.classList.toggle('inzone',Math.abs(m.x-m.zc)<=m.t.zone/2); }
function drawMini(){ const m=cs.mini; if(!m) return; drawGauge(); if(m.mash){ const z=$('#miniZ'); z.style.left='0%'; z.style.width=(m.fill*100)+'%'; z.style.background='linear-gradient(90deg,#ff5a1a,#ffd23a)'; $('#miniM').style.display='none'; $('#miniD').innerHTML=''; return; } $('#miniM').style.display=''; $('#miniZ').style.background=''; const z=$('#miniZ'); z.style.left=((m.zc-m.t.zone/2)*100)+'%'; z.style.width=(m.t.zone*100)+'%'; $('#miniM').style.left=(m.x*100)+'%';
  const d=$('#miniD'); d.innerHTML=''; if(!m.cook) for(let i=0;i<m.t.need;i++){ const s=document.createElement('i'); if(i<m.n) s.className='ok'; d.append(s); } }
function miniFb(t,c){ const f=$('#miniF'); f.textContent=t; f.style.color=c; f.classList.remove('go'); void f.offsetWidth; f.classList.add('go'); const b=$('#miniB'); b.classList.add('hit'); setTimeout(()=>b.classList.remove('hit'),120); }
cv.addEventListener('pointerdown',e=>{ if(cs&&cs.mini){ e.preventDefault(); miniTap(); } });
$('#mini').addEventListener('pointerdown',e=>{ e.preventDefault(); miniTap(); });
function miniTap(){ const m=cs&&cs.mini; if(!m||st.paused) return;
  if(m.mash){ m.fill=Math.min(1,m.fill+.07*(m.t.zone/.2)); auBurst(700,.12,.12,'lowpass',.6); const p=cs.pos.fire.clone().add(new V(0,.4,0)); for(let k=0;k<4;k++) emit(p,new V((Math.random()-.5)*1.2,1.5+Math.random()*2,(Math.random()-.5)*1.2),[1,.55+Math.random()*.3,.15],{k:3,s:.05,life:.9}); cs.fire=Math.max(cs.fire||0,m.fill*.9); if(m.fill>=1){ closeMini(); doneStep(m.S.id); } drawMini(); return; }
  const inz=Math.abs(m.x-m.zc)<=m.t.zone/2+.035; if(!m.cook){ const d=Math.abs(m.x-m.zc)/(m.t.zone/2); if(inz) miniFb(d<.35?'Perfetto!':'Buono!',d<.35?'#c9f0a8':'#93c46d'); else miniFb('Mancato','#f08a7c'); }
  if(m.cook){ const d=Math.abs(m.x-.62); cs.cook=d<.035?'perfetta':inz?'buona':m.x<.62?'cruda':'bruciata'; closeMini(); toast({perfetta:'Cena perfetta!',buona:'Cena buona',cruda:'Un po\' cruda',bruciata:'Bruciacchiata'}[cs.cook],'si mangia comunque'); setStep(cs.step+1); return; }
  doAnim(m.S.id);
  if(inz){ m.n++; hitFx(m.S.id,true); m.zc=m.t.zone/2+.05+Math.random()*(.9-m.t.zone); if(m.n>=m.t.need){ closeMini(); doneStep(m.S.id); } }
  else { cs.misses++; if(cs.misses%3===0) gabbah('g_dopo',15); hitFx(m.S.id,false); $('#mini').classList.remove('miss'); void $('#mini').offsetWidth; $('#mini').classList.add('miss'); }
  drawMini(); }
function closeMini(){ cs.mini=null; $('#mini').classList.remove('gauge','mash','inzone'); $('#mini').hidden=true; $('#ctl').hidden=false; }
function hitFx(id,ok){
  const p=cs.pos[STEPS[cs.step].target].clone();
  if(id==='legna'){ if(ok){ cs.chops++; auBurst(1600,.08,.6,'bandpass',2); auThud(.5); for(let k=0;k<10;k++) emit(p.clone().add(new V(0,1,0)),new V((Math.random()-.5)*3,2+Math.random()*2,(Math.random()-.5)*3),[.85,.7,.45]);
      const t=tool('legna'); cs.obj.tr.scale.y=Math.max(.25,1-cs.chops/t.need*.75); if(TR.camp.wood==='dead') cs.obj.tr.position.y=1.6*cs.obj.tr.scale.y;
      const c=new THREE.Mesh(new THREE.CylinderGeometry(.11,.11,.6,8),MATS.log); c.rotation.z=Math.PI/2; const n=cs.obj.pile.children.length; c.position.set((n%3)*.24-.24,.1+Math.floor(n/3)*.2,0); c.castShadow=true; cs.obj.pile.add(c); }
    else auBurst(700,.1,.25,'lowpass'); }
  if(id==='fuoco'){ if(ok){ cs.fire=Math.min(1,cs.fire+1/tool('fuoco').need); for(let k=0;k<14;k++) emit(p.clone().add(new V(0,.4,0)),new V((Math.random()-.5)*2,1+Math.random()*2,(Math.random()-.5)*2),[1,.75,.3]); auBurst(4500,.04,.3,'highpass'); auBurst(300,.4,.15,'lowpass'); }
    else { auBurst(3800,.03,.15,'highpass'); toast('Nessuna scintilla','riprova con calma'); } }
  if(id==='amaca'){ if(ok){ cs.ham++; auBurst(1200,.2,.25,'bandpass',1);
      if(KIT.riparo==='amaca'){ cs.obj.ropeA.visible=cs.ham>=1; cs.obj.ropeB.visible=cs.ham>=2; cs.obj.hm.visible=cs.ham>=3; }
      else if(KIT.riparo==='tenda'){ const u=cs.obj.tent.userData; u.stakes.visible=cs.ham>=1; u.poles.visible=cs.ham>=2; u.fab.visible=cs.ham>=3; u.fab.scale.y=cs.ham>=4?.85:.5; u.door.visible=cs.ham>=4; auThud(.3); }
      else { cs.rttT=cs.ham/2; } }
    else auBurst(500,.1,.15,'lowpass'); }
}
function doneStep(id){
  if(cs.mini===null&&(id==='fuoco'||id==='legna')) gabbah('g_si',20);
  if(id==='amaca') toast({amaca:'Amaca montata',tenda:'Tenda montata',maggiolina:'Maggiolina aperta'}[KIT.riparo],{amaca:'corde ben tese',tenda:'tiranti tesi, si dorme all\'asciutto',maggiolina:'un minuto ed è pronta'}[KIT.riparo]);
  if(id==='legna'){ man.userData.logs.visible=true; cs.obj.pile.visible=false; toast('Legna pronta','portala al fuoco'); }
  if(id==='fuoco'){ cs.lit=true; toast('Il fuoco ha preso!','adesso si cucina'); }
  setStep(cs.step+1);
}
function doAnim(id){ cs.anim=id; cs.animT=0; if(id==='legna'&&KIT.legna==='motosega'){ auBurst(180,.6,.35,'bandpass',2,260); auTone(140,.55,.12,'sawtooth',190); } }
function goSleep(){ cs.sleeping=true; cs.obj.mk.visible=false; $('#actB').hidden=true; $('#goB').hidden=true; $('#ctl').hidden=true; $('#obj').hidden=true;
  const lie=(ctr,ax,lift)=>{ man.rotation.set(Math.PI/2-.12,Math.atan2(ax.x,ax.z),0,'YXZ'); man.position.set(0,0,0); man.updateMatrixWorld(true); const c=man.localToWorld(new V(0,.9,0)); man.position.copy(ctr).sub(c).add(new V(0,lift,0)); };
  if(KIT.riparo==='amaca') lie(cs.hamMid,cs.hamAx,.16);
  else if(KIT.riparo==='tenda') man.visible=false;
  else { const ctr=new V(0,1.55,.5).applyQuaternion(st.q).add(st.pos); lie(ctr,fw.clone().negate(),.1); }
  cs.nightTo=1; toast('Buonanotte','il fuoco scoppietta');
  const C0=cs; setTimeout(()=>{ if(cs===C0) morning(); },5200); }
function morning(){ if(!cs) return; cs.sleeping=false; cs.nightTo=0; man.visible=true; man.rotation.set(0,0,0); const p=(KIT.riparo==='amaca'?cs.pos.ham:cs.pos.car||cs.C).clone().addScaledVector(cs.rt,-1.5); p.y=height(p.x,p.z); man.position.copy(p); $('#ctl').hidden=false; $('#obj').hidden=false; toast('☀️ Alba in vetta','gli amici caricano tutto mentre bevi il caffè'); cs.packing={t:0}; cs.rttT=0; $('#ctl').hidden=true; $('#obj').hidden=true; }
function packCar(){ if(cs.packing) return; cs.packing={t:0}; $('#actB').hidden=true; auBurst(700,.35,.25,'lowpass',2); }
function updPack(dt){ const U=cs.packing; if(!U) return; U.t+=dt; const T=cs.pos.trunk.clone().add(new V(0,1,0));
  cs.unl.forEach((o,i)=>{ const u=clamp((U.t-.2-i*.3)/.6,0,1); if(!o.visible) return; const H=o.userData.home, k=u*u*(3-2*u); o.position.lerpVectors(H,T,k); o.position.y=lerp(H.y,T.y,k)+Math.sin(k*Math.PI)*1.1; if(u>=1) o.visible=false; });
  if(own('tendalino')) setAwning(1-clamp((U.t-.2)/1.4,0,1));
  if(U.t>.4+cs.unl.length*.3+.8){ cs.packing=null; const d=cs.doneS=cs.doneS||[]; if(!d.includes('dormi')) d.push('dormi'); const C0=cs, fine=()=>{ if(cs!==C0) return; if(st.paused){ setTimeout(fine,300); return; } endCamp(); }; setTimeout(fine,700); } }
function endCamp(){ clearResume(); $('#unlB').hidden=true; $('#goB').hidden=true;
  const camB=({perfetta:30,buona:20,cruda:8,bruciata:5}[cs.cook]||0)+(own('sedie')?10:0)+(own('tendalino')?20:0), sleepB={amaca:10,tenda:25,maggiolina:40}[KIT.riparo]+(own('sacco')?15:0);
  const festaB=[0,60,30,15,0][cs.rank||4], falls=cs.falls||0;
  const bonus=Math.max(0,Math.round(30+camB+sleepB+festaB-cs.misses*2-falls*15));
  const r={base:Math.round(TR.reward*(METEO[WX]||METEO.sereno).k*(st.wxRnd?1.1:1)),timeB:Math.max(0,Math.round(220-st.time*.6)),clean:(st.rescues===0&&st.dmg.gomme+st.dmg.coppa+st.dmg.semiassi+st.dmg.carrozzeria<5)?100:0,resc:st.rescues*40};
  if(cs.partyOnly){ r.base=r.timeB=r.clean=r.resc=0; } let bonus2=bonus; if(cs.skipped) bonus2=0; const tot=Math.max(0,r.base+r.timeB+r.clean-r.resc+bonus2);
  save.money+=tot; save.dmg={...st.dmg}; save.dirt=st.dirt||0; save.runs++; persist();
  const sleepT={amaca:'Hai dormito così così: l\'amaca all\'alba è umida.',tenda:'In tenda hai dormito bene, all\'asciutto.',maggiolina:'In maggiolina hai dormito alla grande, sopra al fango e al freddo.'}[KIT.riparo];
  const party=cs.rank?` Alla festa sei arrivato ${cs.rank}°${cs.rank===1?': re del casino':''}.`:'', fallT=falls?` Sei caduto ${falls} ${falls===1?'volta':'volte'} prima di arrivare a letto: −${falls*15} €.`:'', hang=(cs.drunk||0)>.9?' Mal di testa garantito.':'';
  showMsg(cs.partyOnly?'Fine della festa':cs.skipped?'In vetta!':'Alba in vetta','Si torna a valle',cs.partyOnly?`${party.trim()||'Festa finita.'}`:cs.skipped?`${TR.name}: in vetta in ${fmtTime(st.time)}. Campo saltato: si torna giù.`:`${TR.name}: in vetta in ${fmtTime(st.time)}. Colpi mancati al campo: ${cs.misses}.${party}${fallT} ${sleepT}${hang}`,
    [['Compenso uscita',eur(r.base),'pos'],['Bonus tempo',eur(r.timeB),'pos'],...(r.clean?[['Giro pulito',eur(r.clean),'pos']]:[]),...(r.resc?[[`Birre a Purcello (${st.rescues})`,'−'+eur(r.resc),'neg']]:[]),[cs.skipped?'Campo saltato':'Serata al campo',eur(bonus2),'pos'],['Totale',eur(tot),'tot'],['In cassa',eur(save.money),'']],'Torna al garage','VETTA!');
}
function clearCamp(){ $('#cPau').hidden=true; document.body.classList.remove('partyOn'); $('#party').classList.remove('fever'); $('#ptRes').hidden=true; $('#ptRes').onclick=null; /* v197: si può uscire anche a metà ballo */ rtt.userData.lidP.rotation.x=0; rtt.userData.tela.scale.y=.001; $("#tasks").hidden=true; $("#mmap").hidden=true; setAwning(0); $("#starB").hidden=true; $("#reqB").hidden=true; $("#reqC").hidden=true; reqMk=null; document.body.classList.remove("incamp"); $('#joy').hidden=true; musicStop(); for(const id of ['#sheet','#party','#bal']) $(id).hidden=true; while(campGroup.children.length) campGroup.remove(campGroup.children[0]); man.visible=false; man.userData.logs.visible=false; man.rotation.set(0,0,0); cs=null; campMode=false; setSky(0);
  $('#obj').hidden=true; $('#actB').hidden=true; $('#goB').hidden=true; $('#mini').hidden=true;
  $('#gas').firstChild.textContent='GAS'; $('#gas').querySelector('small').textContent='acceleratore'; $('#brk').firstChild.textContent='FRENO'; $('#brk').querySelector('small').textContent='tieni = retro'; }
// cielo: 0 giorno · .45 tramonto · 1 notte   [t, alto, orizzonte, sole, ambiente, colore sole, nuvole]
const SKY=[[0,'4f86c6','e4dcc8',2.6,.42,'fff0d8','ffffff'],[.45,'2c3656','e2864a',1.1,.25,'ffb070','f0b48a'],[1,'03060f','141c33',.04,.05,'8899ff','2a3348']];
const hexc=h=>new THREE.Color('#'+h);
const stars=(()=>{ const g=new THREE.BufferGeometry(), p=new Float32Array(1400*3); const R=rng(77); for(let i=0;i<1400;i++){ const a=R()*Math.PI*2, e=R()*1.3+.08; p[i*3]=Math.cos(a)*Math.cos(e)*420; p[i*3+1]=Math.sin(e)*420; p[i*3+2]=Math.sin(a)*Math.cos(e)*420; } g.setAttribute('position',new THREE.BufferAttribute(p,3)); const m=new THREE.Points(g,new THREE.PointsMaterial({color:0xffffff,size:1.6,sizeAttenuation:false,transparent:true,opacity:0,fog:false,depthWrite:false})); scene.add(m); return m; })();
