function disposeWorld(){ world.userData={}; world.traverse(o=>{ if(o.geometry) o.geometry.dispose(); if(o.material) for(const m of [].concat(o.material)) m.dispose(); }); world.clear(); waters=[]; snow=null; grassMat=null; }
function pineGeometry(neve){
  // pino in unità: alto 1, largo 1; colori per vertice (sotto scuro, punte chiare, neve sopra)
  const parts=[]; const col=(g,f)=>{ const p=g.attributes.position, n=g.attributes.normal, c=new Float32Array(p.count*3); for(let i=0;i<p.count;i++){ const v=f(p.getY(i),n.getY(i)); c[i*3]=v[0]; c[i*3+1]=v[1]; c[i*3+2]=v[2]; } g.setAttribute('color',new THREE.BufferAttribute(c,3)); return g; };
  const tr=new THREE.CylinderGeometry(.05,.09,.32,5,1,true); tr.translate(0,.16,0); parts.push(col(tr,()=>[.36,.25,.16]));
  // abete più vero: 7 palchi di rami con il bordo frastagliato e cadente, punte chiare, interno scuro
  const L=[[1,.24,.14],[.9,.22,.25],[.78,.21,.36],[.66,.2,.47],[.53,.18,.58],[.4,.17,.69],[.26,.16,.8],[.12,.12,.9]];
  L.forEach(([r,h,y0],li)=>{ const seg=11, g=new THREE.ConeGeometry(r,h,seg,2,true); g.translate(0,y0+h/2,0); const p=g.attributes.position;
    for(let i=0;i<p.count;i++){ const y=p.getY(i), x=p.getX(i), z=p.getZ(i), rr=Math.hypot(x,z); if(rr<1e-4) continue; const ang=Math.atan2(z,x), k=(y-y0)/h;
      const j=1+.22*Math.sin(ang*seg+li*1.7)+.1*Math.sin(ang*3+li), drop=k<.05?(.05+.04*Math.sin(ang*seg))*(1-li*.08):0; p.setX(i,x*(k<.5?j:1)); p.setZ(i,z*(k<.5?j:1)); p.setY(i,y-drop); }
    g.computeVertexNormals();
    parts.push(col(g,(y,ny)=>{ const k=(y-y0)/h, t=li/L.length; if(neve) return k>.25?[.9,.93,.98]:[.22,.33,.25]; const b=[lerp(.06,.2,k)+t*.03,lerp(.15,.33,k)+t*.04,lerp(.07,.13,k)]; return b; }));
    const u=new THREE.ConeGeometry(r*.92,h*.35,seg,1,true); u.rotateX(Math.PI); u.translate(0,y0+h*.12,0); parts.push(col(u,()=>neve?[.15,.2,.17]:[.05,.09,.05])); });
  return mergeGeometries(parts.map(g=>g.toNonIndexed()));
}
// latifoglia (castagno, pioppo): tronco e chioma a palle, colori per vertice
function leafGeometry(){ const parts=[]; const col=(g,f)=>{ const p=g.attributes.position, n=g.attributes.normal, c=new Float32Array(p.count*3); for(let i=0;i<p.count;i++){ const v=f(n.getY(i)); c[i*3]=v[0]; c[i*3+1]=v[1]; c[i*3+2]=v[2]; } g.setAttribute('color',new THREE.BufferAttribute(c,3)); return g; };
  const tr=new THREE.CylinderGeometry(.045,.08,.5,6,1,true); tr.translate(0,.25,0); parts.push(col(tr,()=>[.32,.24,.16]));
  for(const [x,y,z,r] of [[0,.62,0,.42],[.24,.5,.1,.3],[-.22,.54,-.14,.32],[.04,.84,.02,.28],[-.1,.7,.24,.26]]){ const g=new THREE.IcosahedronGeometry(r,1); g.translate(x,y,z); parts.push(col(g,ny=>ny>.3?[.3,.44,.16]:ny<-.3?[.1,.18,.07]:[.2,.33,.12])); }
  return mergeGeometries(parts.map(g=>g.index?g.toNonIndexed():g)); }
// cartello di legno in 3D: due assi spesse con le scritte incise e dipinte, cornice, tettuccio a due falde, pali squadrati piantati tra i sassi
let SGN=null;
function sgnGrain(g,w,h,base,seed){ let r=seed||7; const rnd=()=>((r=(r*16807)%2147483647)/2147483647); g.fillStyle=base; g.fillRect(0,0,w,h);
  for(let i=0;i<w*h/900;i++){ const y=rnd()*h, a=.04+rnd()*.12, ph=rnd()*6, am=1+rnd()*3; g.strokeStyle=rnd()<.5?`rgba(40,22,8,${a})`:`rgba(255,220,170,${a*.6})`; g.lineWidth=.6+rnd()*1.8; g.beginPath(); for(let x=0;x<=w;x+=8) g[x?'lineTo':'moveTo'](x,y+Math.sin(x/w*6.28*2+ph)*am); g.stroke(); }
  for(let k=0;k<w*h/60000;k++){ const x=rnd()*w, y=rnd()*h, rx=4+rnd()*8; for(let j=5;j>0;j--){ g.strokeStyle=`rgba(50,28,10,${.12+j*.04})`; g.lineWidth=1; g.beginPath(); g.ellipse(x,y,rx*j/3,rx*j/7,0,0,6.29); g.stroke(); } } }
function sgnShared(){ if(SGN) return SGN; const c=document.createElement('canvas'); c.width=c.height=256; sgnGrain(c.getContext('2d'),256,256,'#9a7448',11);
  const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; t.wrapS=t.wrapT=THREE.RepeatWrapping; const tv=t.clone(); tv.center.set(.5,.5); tv.rotation=Math.PI/2; tv.repeat.set(1,3); tv.needsUpdate=true;
  SGN={ post:new THREE.MeshStandardMaterial({color:0x7a5a3a,map:tv,roughness:.92}), frame:new THREE.MeshStandardMaterial({color:0x6e4a2a,map:t,roughness:.88}), roof:new THREE.MeshStandardMaterial({color:0x5a3c22,map:t,roughness:.9}),
    edge:new THREE.MeshStandardMaterial({color:0x7d5a36,map:t,roughness:.9}), iron:new THREE.MeshStandardMaterial({color:0x2a2622,metalness:.6,roughness:.5}), rock:new THREE.MeshStandardMaterial({color:0x8c867c,roughness:.95,flatShading:true,map:groundMap}),
    post_g:new THREE.BoxGeometry(.14,2.95,.14), bolt_g:new THREE.CylinderGeometry(.025,.025,.03,8).rotateX(Math.PI/2) }; return SGN; }
function signMesh(t1,t2){ const S=sgnShared(), W=2.56, H=1.26, PH=.6, GAP=.06, D=.06, Y0=1.32, FR=.09;
  const c=document.createElement('canvas'); c.width=1024; c.height=504; const g=c.getContext('2d'); sgnGrain(g,1024,504,'#a47a4a',t1.length*31+7);
  const b=document.createElement('canvas'); b.width=1024; b.height=504; const k=b.getContext('2d'); k.fillStyle='#fff'; k.fillRect(0,0,1024,504);
  const fit=(t,sz,wt,max)=>{ let f=sz; do{ g.font=`${wt} ${f}px Barlow Condensed, Arial Narrow, sans-serif`; f-=4; } while(g.measureText(t).width>max&&f>30); k.font=g.font; return g.font; };
  const carve=(t,y,sz,wt)=>{ fit(t,sz,wt,880); g.textAlign=k.textAlign='center'; g.textBaseline=k.textBaseline='middle'; g.fillStyle='rgba(30,16,6,.85)'; g.fillText(t,514,y+4); g.fillStyle='#f2e6c8'; g.fillText(t,512,y); k.fillStyle='#606060'; k.fillText(t,512,y); };
  carve(t1,126,120,'bold'); if(t2) carve(t2,378,82,'600');
  const tx=new THREE.CanvasTexture(c); tx.colorSpace=THREE.SRGBColorSpace; tx.anisotropy=4; const bm=new THREE.CanvasTexture(b);
  const face=new THREE.MeshStandardMaterial({map:tx,bumpMap:bm,bumpScale:2.2,roughness:.86});
  const G=new THREE.Group();
  for(const x of [-1.2,1.2]){ const p=new THREE.Mesh(S.post_g,S.post); p.position.set(x,1.38,-.1); G.add(p);
    const cap=new THREE.Mesh(new THREE.ConeGeometry(.11,.08,4).rotateY(Math.PI/4),S.frame); cap.position.set(x,2.9,-.1); G.add(cap);
    for(const [dx,dz,r,sy] of [[-.16,.06,.17,.6],[.14,-.08,.14,.7],[.02,.17,.12,.55]]){ const st=new THREE.Mesh(new THREE.DodecahedronGeometry(r,0),S.rock); st.position.set(x+dx,r*sy*.5,-.1+dz); st.scale.y=sy; st.rotation.set(dx*9,dz*7,0); G.add(st); } }
  for(let i=0;i<2;i++){ const g2=new THREE.BoxGeometry(W,PH,D), uv=g2.attributes.uv, v0=1-(i*(PH+GAP)+PH)/H, v1=1-i*(PH+GAP)/H;
    for(let j=16;j<24;j++) uv.setY(j,v0+uv.getY(j)*(v1-v0)); const m=new THREE.Mesh(g2,[S.edge,S.edge,S.edge,S.edge,face,face]); m.position.set(0,Y0+H-PH/2-i*(PH+GAP),0); m.rotation.z=(i?-.004:.003); G.add(m); }
  { const bt=new THREE.Mesh(new THREE.BoxGeometry(W,.2,.04),S.roof); bt.position.set(0,Y0+H-PH-GAP/2,-.05); G.add(bt); } /* traversa dietro la fessura tra le assi */
  const bar=(w,h,x,y)=>{ const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,D+.07),S.frame); m.position.set(x,y,0); G.add(m); };
  bar(W+FR*2,FR,0,Y0+H+FR/2); bar(W+FR*2,FR,0,Y0-FR/2); bar(FR,H,-W/2-FR/2,Y0+H/2); bar(FR,H,W/2+FR/2,Y0+H/2);
  for(const x of [-W/2-FR/2,W/2+FR/2]) for(const y of [Y0-FR/2,Y0+H+FR/2]) for(const z of [.065,-.065]){ const bo=new THREE.Mesh(S.bolt_g,S.iron); bo.position.set(x,y,z); G.add(bo); }
  const RL=W+.55, RW=.36, ry=Y0+H+FR+.16;
  for(const s of [-1,1]){ const r=new THREE.Mesh(new THREE.BoxGeometry(RL,.045,RW),S.roof); r.position.set(0,ry,s*RW*.42); r.rotation.x=s*.55; G.add(r); }
  const ridge=new THREE.Mesh(new THREE.BoxGeometry(RL+.04,.07,.07),S.frame); ridge.position.set(0,ry+.11,0); ridge.rotation.x=Math.PI/4; G.add(ridge);
  for(const x of [-1.2,1.2]){ const br=new THREE.Mesh(new THREE.BoxGeometry(.06,.32,.06),S.frame); br.position.set(x,ry-.08,0); G.add(br); }
  return G; }
// punti di riferimento in vetta e galleria
function summitFrame(){ const s0=LEN+16, O=new V(CX(s0),0,-s0); const fh=new V((CX(s0+1)-CX(s0-1))/2,0,-1).normalize(), rtv=new V(-fh.z,0,fh.x);
  return {fh,rtv,at:(d,ds)=>{ const p=O.clone().addScaledVector(rtv,d).addScaledVector(fh,ds); p.y=baseH(p.x,p.z); return p; }}; }
/* v191: segnale 📸 sospeso sul punto panoramico, si vede da lontano */
let panoPin=null;
function panoPinMesh(){ const c=document.createElement('canvas'); c.width=256; c.height=320; const g=c.getContext('2d'); g.fillStyle='#f2c230'; g.beginPath(); g.arc(128,120,116,0,7); g.fill(); g.beginPath(); g.moveTo(70,214); g.lineTo(186,214); g.lineTo(128,312); g.fill(); g.fillStyle='#1f4f7a'; g.beginPath(); g.arc(128,120,102,0,7); g.fill();
  g.fillStyle='#fff'; g.beginPath(); g.roundRect?g.roundRect(62,82,132,86,14):g.rect(62,82,132,86); g.fill(); g.fillRect(100,64,56,24); g.fillStyle='#1f4f7a'; g.beginPath(); g.arc(128,125,31,0,7); g.fill(); g.fillStyle='#fff'; g.beginPath(); g.arc(128,125,18,0,7); g.fill(); g.fillStyle='#f2c230'; g.fillRect(172,92,13,10);
  const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true,fog:false,depthWrite:false})); s.scale.set(1.9,2.4,1); return s; }
function addLandmarks(){ LMK.length=0; WALLS=[]; const W=world, F=summitFrame(), at=F.at, yaw=Math.atan2(-F.fh.x,-F.fh.z), mk=TR.camp.mark;
  { const ps=TR.panoS; const x=CX(ps)+5.2, p=new V(x,baseH(x,-ps),-ps);
    const sg=signMesh('Punto panoramico',PANO[TR.id]||''); sg.scale.setScalar(.8); sg.position.copy(p); sg.rotation.y=-.5; W.add(sg); /* v191: girato verso chi arriva, prima si vedeva di taglio */
    panoPin=panoPinMesh(); panoPin.position.set(x,p.y+4.4,-ps); panoPin.userData.y=p.y+4.4; W.add(panoPin);
    const sa=ps-32; if(sa>12&&zoneAt(sa).t!=='galleria'&&zoneAt(sa).t!=='acqua'){ const xa=CX(sa)+5.2, s2=signMesh('Foto col drone','fermati tra 30 metri'); s2.scale.setScalar(.7); s2.position.set(xa,baseH(xa,-sa),-sa); s2.rotation.y=-.4; W.add(s2); }
    const wood=new THREE.MeshStandardMaterial({color:0x6b4a2a,roughness:.9}); const bench=new THREE.Group(); const seat=new THREE.Mesh(new THREE.BoxGeometry(1.8,.08,.45),wood); seat.position.y=.45; const back=new THREE.Mesh(new THREE.BoxGeometry(1.8,.4,.06),wood); back.position.set(0,.75,.2); bench.add(seat,back);
    for(const bx of [-.75,.75]){ const l=new THREE.Mesh(new THREE.BoxGeometry(.08,.45,.4),wood); l.position.set(bx,.22,0); bench.add(l); } bench.position.set(x+1.5,baseH(x+1.5,-ps-2),-ps-2); bench.rotation.y=-Math.PI/2; bench.traverse(m=>{ if(m.isMesh) m.castShadow=true; }); W.add(bench); }
  const stone=new THREE.MeshStandardMaterial({color:0x8c867c,roughness:.95,flatShading:true,map:groundMap}), put=(o,p,ry=0,sol)=>{ o.position.copy(p); o.rotation.y=yaw+ry; if(sol) addWall(p.x,p.z,sol[0],sol[1],yaw+ry); /* sol: mezza larghezza e mezza profondità, l'omino non ci passa attraverso */ o.traverse(m=>{ if(m.isMesh){ m.castShadow=true; m.receiveShadow=true; } }); W.add(o); LMK.push(o); if(o.userData.col!==false){ o.updateMatrixWorld(true); const bb=new THREE.Box3().setFromObject(o), sz=bb.getSize(new V()); const r=Math.min(4,Math.max(sz.x,sz.z)*.42); if(r>.8){ const t={x:o.position.x,z:o.position.z,r,lm:true}; const k=Math.floor(-t.z/4); if(!TREEB.has(k)) TREEB.set(k,[]); TREEB.get(k).push(t); } } return o; };
  const sign=(a,b,p,ry)=>put(signMesh(a,b),p,ry,[1.1,.2]);
  if(mk==='mulino'){ const g=new THREE.Group(); const wall=new THREE.MeshStandardMaterial({color:0xe9e2d2,roughness:.9}), brick=new THREE.MeshStandardMaterial({color:0x8a4a32,roughness:.9}), dark=new THREE.MeshStandardMaterial({color:0x3a2c24,roughness:.8});
    const base=new THREE.Mesh(new THREE.CylinderGeometry(2.6,2.9,1.4,8),stone); base.position.y=.7; const tw=new THREE.Mesh(new THREE.CylinderGeometry(1.5,2.4,8,8),wall); tw.position.y=5.4; const cap=new THREE.Mesh(new THREE.ConeGeometry(2,2.4,8),brick); cap.position.y=10.6;
    const gal=new THREE.Mesh(new THREE.TorusGeometry(2.3,.07,4,24),dark); gal.rotation.x=Math.PI/2; gal.position.y=3.4; const door=new THREE.Mesh(new THREE.BoxGeometry(1,1.8,.2),dark); door.position.set(0,1.6,-2.35);
    for(const [y,a] of [[4.6,0],[6.6,1.6],[8,3.2]]){ const w=new THREE.Mesh(new THREE.BoxGeometry(.5,.7,.15),dark); w.position.set(Math.sin(a)*1.95,y,-Math.cos(a)*1.95); w.rotation.y=-a; g.add(w); }
    const sails=new THREE.Group(); sails.position.set(0,9.4,-2.1); const sm=new THREE.MeshStandardMaterial({color:0xf0ece0,roughness:.8,side:THREE.DoubleSide}), fr=new THREE.MeshStandardMaterial({color:0x5a3e24,roughness:.9});
    sails.add(new THREE.Mesh(new THREE.CylinderGeometry(.25,.25,.6,10).rotateX(Math.PI/2),dark));
    for(let i=0;i<4;i++){ const arm=new THREE.Group(); arm.rotation.z=i*Math.PI/2; const sp=new THREE.Mesh(new THREE.BoxGeometry(.18,6.2,.12),fr); sp.position.y=3.1; const sail=new THREE.Mesh(new THREE.PlaneGeometry(1.1,4.8),sm); sail.position.set(.62,3.6,-.05); arm.add(sp,sail);
      for(let k=0;k<6;k++){ const r=new THREE.Mesh(new THREE.BoxGeometry(1.2,.05,.05),fr); r.position.set(.62,1.4+k*.9,-.08); arm.add(r); } sails.add(arm); }
    g.add(base,tw,cap,gal,door,sails); put(g,at(-11,9),Math.PI*.15,[2.6,2.6]); W.userData.sails=sails; sign('Mulino Val','spiazzo del mulino',at(-4.5,4),.4); }
  if(mk==='bivacco'){ const g=new THREE.Group(); const roofM=new THREE.MeshStandardMaterial({color:0xb03a2a,roughness:.5,metalness:.4,side:THREE.DoubleSide});
    const body=new THREE.Mesh(new THREE.BoxGeometry(4,2.4,5),stone); body.position.y=1.2; g.add(body);
    for(const sx of [-1,1]){ const r=new THREE.Mesh(new THREE.BoxGeometry(2.75,.08,5.5),roofM); r.position.set(sx*1.05,3.12,0); r.rotation.z=sx*-.64; g.add(r); }
    const gab=new THREE.Shape(); gab.moveTo(-2,0); gab.lineTo(2,0); gab.lineTo(0,1.5); gab.lineTo(-2,0); for(const z of [-2.5,2.5]){ const m=new THREE.Mesh(new THREE.ShapeGeometry(gab),stone); m.position.set(0,2.4,z); g.add(m); }
    const door=new THREE.Mesh(new THREE.BoxGeometry(.9,1.8,.1),new THREE.MeshStandardMaterial({color:0x5a3a22})); door.position.set(0,.9,-2.52); const win=new THREE.Mesh(new THREE.BoxGeometry(.7,.6,.1),new THREE.MeshStandardMaterial({color:0x223040,metalness:.5,roughness:.2})); win.position.set(1.3,1.5,-2.52); g.add(door,win);
    put(g,at(-11,8),.3,[2.05,2.55]); sign('Bivacco Mombracco','vista Monviso',at(-5,3.5),.4);
    // il Monviso all'orizzonte
    const mv=new THREE.ConeGeometry(150,300,5,6); const p=mv.attributes.position, c=new Float32Array(p.count*3); for(let i=0;i<p.count;i++){ const y=p.getY(i), t=(y+150)/300; const cc=new THREE.Color(t>.55+vnoise(i,3)*.1?0xf2f5fa:0x5d6a78).lerp(new THREE.Color(0xc9d6e2),.35); c[i*3]=cc.r; c[i*3+1]=cc.g; c[i*3+2]=cc.b; }
    mv.setAttribute('color',new THREE.BufferAttribute(c,3)); mv.computeVertexNormals(); const M=new THREE.Mesh(mv,new THREE.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:1,fog:false})); M.position.copy(at(-260,320)); M.position.y=hsAt(LEN)+110; M.visible=false; W.add(M); }
  if(mk==='forte'){ const R=rng(17); const C0=at(-12,9), RY=yaw+.2, cR=Math.cos(RY), sR=Math.sin(RY), g=new THREE.Group(); g.userData.col=false;
    /* v194: ogni pezzo di muro poggia sul terreno che ha sotto (il fondo va fino all'angolo più basso) e ferma omino e fuoristrada: prima erano file dritte alla stessa quota, sospese sul pendio e attraversabili */
    const block=(G,o,cy,sy,ry,lx,lz,w,hh,t,rot)=>{ const wx=o.x+lx*cy+lz*sy, wz=o.z-lx*sy+lz*cy, a=ry+rot, ca=Math.cos(a), sa=Math.sin(a); let lo=1e9; for(const i of [-1,1]) for(const j of [-1,1]) lo=Math.min(lo,baseH(wx+i*w/2*ca+j*t/2*sa,wz-i*w/2*sa+j*t/2*ca));
      const y1=baseH(wx,wz)+hh, y0=lo-.3, b=new THREE.Mesh(new THREE.BoxGeometry(w,y1-y0,t),stone); b.position.set(lx,(y0+y1)/2-o.y,lz); b.rotation.y=rot; G.add(b); addWall(wx,wz,w/2,t/2,a,true); return b; };
    const wall=(x,z,len,h,rot,full)=>{ const n=Math.max(1,Math.round(len/2.2)); for(let i=0;i<n;i++){ const gap=R()<.18, hh=h*(.45+R()*.55); if(gap&&!full) continue; const lx=-len/2+(i+.5)*len/n; block(g,C0,cR,sR,RY,Math.cos(rot)*lx+x,-Math.sin(rot)*lx+z,len/n+.05,full?Math.max(2.7,hh):hh,.9,rot); } };
    wall(0,-5,16,3.5,0,true); wall(0,5,16,3,0); wall(-8,0,10,3.2,Math.PI/2,true); wall(8,0,10,2.6,Math.PI/2); wall(0,0,8,2.4,0); wall(-3,-2.5,5,2,Math.PI/2);
    const gy=(lx,lz)=>baseH(C0.x+lx*cR+lz*sR,C0.z-lx*sR+lz*cR)-C0.y;
    for(let i=0;i<14;i++){ const r=new THREE.Mesh(new THREE.DodecahedronGeometry(.3+R()*.4,0),stone); const lx=(R()-.5)*18, lz=(R()-.5)*12; r.position.set(lx,gy(lx,lz)+.2,lz); g.add(r); }
    // finestre ad arco nei muri e torretta a gradoni come nelle foto
    for(const [x,z,r] of [[-8,-2,Math.PI/2],[-8,2.5,Math.PI/2],[3,-5,0]]){ const w=new THREE.Mesh(new THREE.BoxGeometry(.9,1.1,1.0),new THREE.MeshStandardMaterial({color:0x1a1816})); w.position.set(x,gy(x,z)+1.7,z); w.rotation.y=r; g.add(w); }
    for(let i=0;i<3;i++){ const w=2.6-i*.6; if(!i){ block(g,C0,cR,sR,RY,6,-4,w,3.7,w,0); continue; } const b=new THREE.Mesh(new THREE.BoxGeometry(w,1.2,w),stone); b.position.set(6,gy(6,-4)+3.1+i*1.2,-4); b.rotation.y=.1*i; g.add(b); } /* la torretta parte da terra */
    put(g,C0,.2);
    // muro di cinta in rovina: dalla montagna scende verso il tracciato e finisce prima della strada (prima la attraversava, in mezzo al campo)
    { const g2=new THREE.Group(); g2.userData.col=false; const O2=at(-10.6,-8.5), RY2=yaw+Math.PI+.22, c2=Math.cos(RY2), s2=Math.sin(RY2); [.7,1.3,1.9,1.7,1.5,1.1].forEach((hh,i)=>block(g2,O2,c2,s2,RY2,i*2.1,Math.sin(i*.8)*.25,2.2,hh,.8,(R()-.5)*.08));
      for(let i=0;i<7;i++){ const r=.16+R()*.24, lx=-2.2+R()*3.4, lz=(R()-.5)*2.6, m=new THREE.Mesh(new THREE.DodecahedronGeometry(r,0),stone); m.position.set(lx,baseH(O2.x+lx*c2+lz*s2,O2.z-lx*s2+lz*c2)-O2.y+r*.4,lz); m.rotation.set(R()*3,R()*6,0); g2.add(m); }
      put(g2,O2,Math.PI+.22); const k=Math.floor(-O2.z/4); if(!TREEB.has(k)) TREEB.set(k,[]); TREEB.get(k).push({x:O2.x,z:O2.z,r:.5,lm:true}); /* la testa del muro resta un ancoraggio per il verricello */ }
    sign('Forte Jafferau','2801 m',at(-4.5,3.5),.4); }
  if(mk==='militare'){ const olive=new THREE.MeshStandardMaterial({color:0x4a5230,roughness:.8,metalness:.2}), dk=new THREE.MeshStandardMaterial({color:0x222420,roughness:.9});
    const tank=new THREE.Group(); const hull=new THREE.Mesh(new THREE.BoxGeometry(3.2,1,6),olive); hull.position.y=1.05; const tur=new THREE.Mesh(new THREE.BoxGeometry(2.1,.8,2.6),olive); tur.position.set(0,1.95,.3); const gun=new THREE.Mesh(new THREE.CylinderGeometry(.12,.14,3.6,10).rotateX(Math.PI/2),olive); gun.position.set(0,2,-2.6);
    for(const x of [-1.75,1.75]){ const t=new THREE.Mesh(new THREE.BoxGeometry(.7,1,6.4),dk); t.position.set(x,.55,0); tank.add(t); for(let k=0;k<5;k++){ const w=new THREE.Mesh(new THREE.CylinderGeometry(.38,.38,.72,12).rotateZ(Math.PI/2),dk); w.position.set(x,.45,-2.4+k*1.2); tank.add(w); } }
    tank.add(hull,tur,gun); put(tank,at(-10,7),.7,[2.1,3.2]);
    const sand=new THREE.MeshStandardMaterial({color:0x9c8a62,roughness:1}); const bags=new THREE.Group(); for(let r=0;r<3;r++) for(let k=0;k<8;k++){ const b=new THREE.Mesh(new THREE.CapsuleGeometry(.22,.5,3,8).rotateZ(Math.PI/2),sand); b.scale.z=.7; b.position.set(-2.8+k*.8+(r%2)*.4,.2+r*.36,0); bags.add(b); } put(bags,at(-5,13),.1,[3.3,.3]);
    const tower=new THREE.Group(); const wood=new THREE.MeshStandardMaterial({color:0x5a4630,roughness:.9}); for(const [x,z] of [[-1,-1],[1,-1],[-1,1],[1,1]]){ const p=new THREE.Mesh(new THREE.CylinderGeometry(.1,.12,5,6),wood); p.position.set(x,2.5,z); tower.add(p); }
    const pl=new THREE.Mesh(new THREE.BoxGeometry(2.6,.15,2.6),wood); pl.position.y=4.2; const rf=new THREE.Mesh(new THREE.ConeGeometry(2,1,4),olive); rf.position.y=6.2; rf.rotation.y=Math.PI/4; const rail=new THREE.Mesh(new THREE.BoxGeometry(2.6,.8,2.6),new THREE.MeshStandardMaterial({color:0x4a5230,roughness:.9,transparent:true,opacity:.0})); tower.add(pl,rf);
    for(const [x,z,ry] of [[0,-1.3,0],[0,1.3,0],[-1.3,0,Math.PI/2],[1.3,0,Math.PI/2]]){ const r=new THREE.Mesh(new THREE.BoxGeometry(2.6,.7,.06),olive); r.position.set(x,4.6,z); r.rotation.y=ry; tower.add(r); }
    put(tower,at(-14,-1),0,[1.2,1.2]); sign('Area addestramento','Esercito · Lombardore',at(-4.5,3.5),.4); }
  if(TR.id==='mares') sign('Cima Mares','1654 m',at(-4.5,3.5),.4);
  if(mk==='cappella'){ /* cappella intonacata col tetto di lose, campanile a vela e croce */ const g=new THREE.Group(); const wall=new THREE.MeshStandardMaterial({color:0xe6e0d2,roughness:.92}), lose=new THREE.MeshStandardMaterial({color:0x5c5f63,roughness:.85,side:THREE.DoubleSide}), dark=new THREE.MeshStandardMaterial({color:0x4a3220,roughness:.8}), iron=new THREE.MeshStandardMaterial({color:0x2b2d30,metalness:.6,roughness:.5});
    const body=new THREE.Mesh(new THREE.BoxGeometry(3.6,2.6,4.8),wall); body.position.y=1.3; g.add(body);
    for(const sx of [-1,1]){ const r=new THREE.Mesh(new THREE.BoxGeometry(2.55,.1,5.4),lose); r.position.set(sx*.98,3.22,0); r.rotation.z=sx*-.66; g.add(r); }
    const gab=new THREE.Shape(); gab.moveTo(-1.8,0); gab.lineTo(1.8,0); gab.lineTo(0,1.4); gab.lineTo(-1.8,0); for(const z of [-2.4,2.4]){ const m=new THREE.Mesh(new THREE.ShapeGeometry(gab),new THREE.MeshStandardMaterial({color:0xe6e0d2,roughness:.92,side:THREE.DoubleSide})); m.position.set(0,2.6,z); g.add(m); }
    const bell=new THREE.Mesh(new THREE.BoxGeometry(.9,1.1,.35),wall); bell.position.set(0,4.45,-2.2); const hole=new THREE.Mesh(new THREE.BoxGeometry(.4,.5,.37),dark); hole.position.set(0,4.5,-2.2); g.add(bell,hole);
    const cv=new THREE.Mesh(new THREE.BoxGeometry(.07,.8,.07),iron); cv.position.set(0,5.4,-2.2); const ch=new THREE.Mesh(new THREE.BoxGeometry(.45,.07,.07),iron); ch.position.set(0,5.55,-2.2); g.add(cv,ch);
    const door=new THREE.Mesh(new THREE.BoxGeometry(1,1.9,.1),dark); door.position.set(0,.95,-2.42); const win=new THREE.Mesh(new THREE.CircleGeometry(.28,16),new THREE.MeshStandardMaterial({color:0x223040,metalness:.5,roughness:.2,side:THREE.DoubleSide})); win.position.set(0,2.55,-2.43); win.rotation.y=Math.PI; g.add(door,win);
    put(g,at(-11,8),.3,[1.85,2.45]); sign('Cappella del Bandito','997 m',at(-5,3.5),.4); }
  if(mk==='sommelier'){ sign('Colle del Sommeiller','3009 m',at(-4.5,3.5),.4);
    const lake=new THREE.Mesh(new THREE.CircleGeometry(6.5,40).rotateX(-Math.PI/2),new THREE.MeshStandardMaterial({color:0x2d5f74,roughness:.05,metalness:.1,transparent:true,opacity:.85,normalMap:waterNrm,normalScale:new THREE.Vector2(.25,.25),envMapIntensity:1.3})); lake.position.copy(at(-13,11)).add(new V(0,.04,0)); lake.scale.set(1,1,.7); W.add(lake); waters.push(lake);
    }
  // gallerie scavate nella roccia: guscio interno, montagna sopra, imbocchi
  const SAR=(a,k)=>{ const c=Math.cos(a), sn=Math.sin(a); return [5.4*k*Math.sign(c)*Math.pow(Math.abs(c),.6),-.6+(5.5*k)*Math.pow(Math.abs(sn),.6)]; }; /* sagoma della facciata dei portali: rettangolo con le spalle arrotondate, 10,8 × 4,9 m sopra la strada */
  for(const z of ZONES){ if(z.t!=='galleria') continue; const N=18, R=3.9, pos=[], posO=[], uv=[], rows=[];
    for(let s=z.a-1;s<=z.b+1;s+=1) rows.push(s);
    for(const s of rows){ const cx=CX(s), g=baseH(cx,-s); for(let k=0;k<=N;k++){ const a=Math.PI*k/N, j=(vnoise(s*.7,k*1.3)-.5)*.35; pos.push(cx+Math.cos(a)*(R+j),g-1.1+Math.sin(a)*(R*.98+j),-s); uv.push(k/N*Math.PI*R/3,s/3); const Ro=R+3+vnoise(s*.25,k*.7)*4.5; posO.push(cx+Math.cos(a)*Ro*1.7,g-.6+Math.sin(a)*Ro*1.35,-s); } }
    const idx=[]; for(let r=0;r<rows.length-1;r++) for(let k=0;k<N;k++){ const a=r*(N+1)+k, b=a+1, c=a+N+1, d=c+1; idx.push(a,c,b,b,c,d); }
    const mk2=(P,side)=>{ const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(P,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); g.setIndex(idx); g.computeVertexNormals(); return new THREE.Mesh(g,new THREE.MeshStandardMaterial({color:side?0x9a958c:0x6f675d,flatShading:!!side,map:tex('t_parete'),normalMap:groundNrm,normalScale:new THREE.Vector2(.6,.6),roughness:side?.95:.7,side:side?THREE.FrontSide:THREE.BackSide,envMapIntensity:.3})); }; /* roccia vera in foto (t_parete), più scura dentro: la galleria è scavata nella montagna */
    const inn=mk2(pos,0); inn.material.side=THREE.DoubleSide; inn.receiveShadow=true; W.add(inn);
    /* v188: agli imbocchi niente parete verticale (era una lastra marrone senza foto): come nelle foto vere la montagna scende a pendio
       dal portale fino al dorso della galleria, roccia con chiazze d'erba. Il dorso esterno parte KO metri dentro, il pendio lo raccorda all'imbocco */
    const NR=rows.length, KO=Math.min(8,Math.floor((NR-1)/3));
    { const P2=[], U2=[], I2=[]; for(let r=KO;r<NR-KO;r++) for(let k=0;k<=N;k++){ const o=(r*(N+1)+k)*3; P2.push(posO[o],posO[o+1],posO[o+2]); U2.push(uv[(r*(N+1)+k)*2],uv[(r*(N+1)+k)*2+1]); }
      for(let r=0;r<NR-2*KO-1;r++) for(let k=0;k<N;k++){ const a=r*(N+1)+k, b=a+1, c=a+N+1, d=c+1; I2.push(a,c,b,b,c,d); }
      const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(P2,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(U2,2)); g.setIndex(I2); g.computeVertexNormals();
      const out=new THREE.Mesh(g,new THREE.MeshStandardMaterial({color:0x9a958c,map:tex('t_parete'),normalMap:groundNrm,normalScale:new THREE.Vector2(.6,.6),roughness:.95,side:THREE.DoubleSide,envMapIntensity:.3})); out.castShadow=true; out.receiveShadow=true; W.add(out); }
    for(const [r0,dir] of [[0,1],[NR-1,-1]]){ const r1=r0+dir*KO, M=6, P=[], U=[], C=[], I=[], cx0=CX(rows[r0]), g0=baseH(cx0,-rows[r0]);
      const se0=rows[r0], th=(dir>0?0:Math.PI)-Math.atan2(CX(se0+1)-CX(se0-1),2), cT=Math.cos(th), sT=Math.sin(th), Wp=(lx,ly,lz)=>[cx0+lx*cT+lz*sT,g0+ly,-se0-lx*sT+lz*cT]; /* stesse coordinate della facciata (girata come la strada) */
      for(const [kk,lz] of [[.97,-.5],[1.05,.75]]) for(let k=0;k<=N;k++){ const [ox,oy]=SAR(Math.PI*k/N,kk), q=Wp(ox,oy,lz); P.push(...q); U.push(ox/3,oy/3); C.push(1,1,1); } /* v189: anello dietro la facciata e labbro di roccia appena davanti ai suoi bordi: la facciata è incassata nella montagna, non appoggiata */
      for(let j=1;j<=M;j++){ const t=j/M, tz=Math.pow(t,.7); for(let k=0;k<=N;k++){ const oi=(r0*(N+1)+k)*3, oo=(r1*(N+1)+k)*3, a=Math.PI*k/N;
        const [lx0,ly0]=SAR(a,1.05), [sx,sy0,sz]=Wp(lx0,ly0,.75), sy=sy0; /* il pendio parte dal labbro intorno alla facciata */
        const x=lerp(sx,posO[oo],t), y=lerp(sy,posO[oo+1],t), z=lerp(sz,posO[oo+2],tz), bl=Math.sin(Math.PI*t), nz=vnoise(k*.9+r0,j*1.7)-.5, cxz=CX(-z);
        const rx=x-cxz, ry=y-(g0-1.1), rl=Math.hypot(rx,ry)||1, bump=bl*(.9+nz*1.6); /* gobbe di roccia: il pendio non è liscio */
        P.push(x+rx/rl*bump,Math.max(y+ry/rl*bump,baseH(x,z)-.4),z); U.push((x-cxz)/3,(y-g0)/3+(-z-rows[r0])*dir/3);
        const gr=t>.15&&Math.sin(a)>.3?clamp((vnoise(k*.6+7,j*1.1+r0)-.38)*3.2,0,1):0; /* erba sui tratti meno ripidi, come sopra il portale vero */
        C.push(lerp(1,.55,gr),lerp(1,.72,gr),lerp(1,.38,gr)); } }
      for(let j=0;j<M+1;j++) for(let k=0;k<N;k++){ const a=j*(N+1)+k, b=a+1, c=a+N+1, d=c+1; I.push(a,c,b,b,c,d); }
      const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(P,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2)); g.setAttribute('color',new THREE.Float32BufferAttribute(C,3)); g.setIndex(I); g.computeVertexNormals();
      const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({color:0xd2cbbd,vertexColors:true,map:tex('t_parete'),normalMap:groundNrm,normalScale:new THREE.Vector2(.7,.7),roughness:.95,side:THREE.DoubleSide,envMapIntensity:.3})); m.castShadow=m.receiveShadow=true; W.add(m); }
    // lampade da cantiere lungo le pareti: si vedono da lontano e danno luce vera vicino al mezzo
    { const lm=new THREE.MeshStandardMaterial({color:0xffe1a8,emissive:0xffc870,emissiveIntensity:3}); const bx=new THREE.BoxGeometry(.18,.12,.35);
      for(let s=z.a+4,i=0;s<z.b-2;s+=7,i++){ const sd=i%2?1:-1, cx=CX(s), g=baseH(cx,-s), p=new V(cx+sd*3.15,g+2.1,-s); const m=new THREE.Mesh(bx,lm); m.position.copy(p); W.add(m); GLAMPS.push(p); } }
    // costoloni di cemento ad arco, rete verde da cantiere su un lato, portali in cemento con i medaglioni tondi
    { const cm=new THREE.MeshStandardMaterial({color:0x8f897c,roughness:.85,map:groundMap}), net=new THREE.MeshStandardMaterial({color:0x6f8a2a,roughness:.9,transparent:true,opacity:.55,side:THREE.DoubleSide});
      /* costoloni di cemento tolti: la Galleria dei Saraceni è scavata nella roccia viva, e dalla telecamera sembravano lame chiare di traverso */
      /* rete verde da cantiere tolta: dal posto di guida sembrava una striscia d'erba lungo il muro */
      for(const [se,dir] of [[z.a-1,1],[z.b+1,-1]]){ const cx=CX(se), g=baseH(cx,-se), P=new THREE.Group(); const shape=new THREE.Shape(); /* v189: facciata come quella vera: più bassa e stretta, spalle arrotondate, foro uguale alla volta della galleria */
        for(let k=0;k<=24;k++){ const [x,y]=SAR(Math.PI*k/24,1); if(k) shape.lineTo(x,y); else shape.moveTo(x,y); } const ha=Math.asin(.5/3.85); for(let k=0;k<=24;k++){ const an=Math.PI-ha-(Math.PI-2*ha)*k/24; shape.lineTo(Math.cos(an)*3.85,-1.1+Math.sin(an)*3.85); } shape.lineTo(5.4,-.6); /* sagoma a U: il foro dell'arco fa parte del contorno (un foro che tocca il bordo non si triangola) */
        const fg=new THREE.ExtrudeGeometry(shape,{depth:.9,bevelEnabled:true,bevelThickness:.08,bevelSize:.08,bevelSegments:1}); { const u=fg.attributes.uv; for(let q=0;q<u.count;q++) u.setXY(q,u.getX(q)*.55,u.getY(q)*.55); }
        const fm=new THREE.MeshStandardMaterial({color:0xebe5d9,roughness:.88,map:tex('t_parete'),normalMap:groundNrm,normalScale:new THREE.Vector2(.25,.25)}); const fr=new THREE.Mesh(fg,fm); fr.position.z=-.45; P.add(fr);
        const rim=new THREE.Mesh(new THREE.TorusGeometry(4.05,.2,6,28,Math.PI-2*ha),fm); rim.rotation.z=ha; rim.position.set(0,-1.1,.5); P.add(rim); /* cornice dell'arco */
        for(const x of [-4.1,4.1]){ const md=new THREE.Mesh(new THREE.TorusGeometry(.5,.12,6,20),fm); md.position.set(x,3.1,.5); P.add(md); const dk=new THREE.Mesh(new THREE.CircleGeometry(.5,20),new THREE.MeshStandardMaterial({color:0xc9c2b2,roughness:.95})); dk.position.set(x,3.1,.47); P.add(dk); } /* medaglioni tondi */
        P.position.set(cx,g,-se); P.rotation.y=(dir>0?0:Math.PI)-Math.atan2(CX(se+1)-CX(se-1),2); P.traverse(m=>{ if(m.isMesh){ m.castShadow=m.receiveShadow=true; } }); W.add(P); } }
    sign('Galleria dei Saraceni','876 m · lampade da cantiere',(()=>{ const s=z.a-6, x=CX(s)+4.2; return new V(x,baseH(x,-s),-s); })(),0); }
}

const GLAMPS=[]; const tunL=[0,1,2].map(()=>{ const l=new THREE.PointLight(0xffd59a,0,16,1.6); scene.add(l); return l; });
// ogni percorso il suo paesaggio: montagne, alberi, colori e oggetti del posto
const STY={
 colle:{far:150,mid:70,near:28,snow:.72,rock:0x6a7178,slope:0x55673a,haze:0xd2dbe2,dir:-1.2,tree:'misto',vigne:1},
 bassa:{far:130,mid:60,near:30,snow:.75,rock:0x67706f,slope:0x4a6436,haze:0xc8d6d6,tree:'pino'},
 trial:{far:150,mid:0,near:0,snow:.6,rock:0x6d7072,slope:0x55673a,haze:0xd6dde2,dir:-1.5,tree:'misto'},
 lombardore:{far:170,mid:0,near:0,snow:.6,rock:0x7a8088,haze:0xd9dde0,dir:-1.9,tree:'pioppo',militare:1},
 bandito:{far:170,mid:95,near:45,snow:.7,rock:0x6d7072,slope:0x4f643a,haze:0xccd7dd,dir:-1.3,tree:'castagno'},
 mares:{far:190,mid:110,near:50,snow:.62,rock:0x6c7072,slope:0x52653a,haze:0xcdd8e0,dir:-1.4,tree:'castagno'},
 mombracco:{far:160,mid:90,near:45,snow:.68,rock:0x6d7072,slope:0x50613a,haze:0xccd6df,tree:'castagno',quarzite:1,monviso:1},
 neve:{far:200,mid:120,near:60,snow:.3,rock:0x454b5c,haze:0x1a2440,tree:'pino'},
 jafferau:{far:260,mid:170,near:80,snow:.45,rock:0x7a756d,slope:0x6b6a48,haze:0xcfd9e4,tree:'larice',ghiaione:1},
 sommelier:{far:300,mid:200,near:100,snow:.32,rock:0x6e6c68,haze:0xd5e0ea,tree:'larice',ghiaione:1,ghiacciaio:1}};
function sceneryFor(RT){ const ST=STY[TR.id]||{}, W=world, M=new THREE.Matrix4(), Q=new THREE.Quaternion(), S=new THREE.Vector3(), P=new THREE.Vector3(), col=new THREE.Color();
  const free=(s,d)=>!(TR.peak&&s>LEN-24&&s<LEN+78&&Math.abs(d)<42)&&!(s<36&&Math.abs(d)<17)&& /* in cima la radura è larga: la telecamera del campo non finisce tra le chiome */ !(TR.panoS&&Math.abs(s-TR.panoS)<38&&Math.abs(d)<26)&&!(inFord(s,6)&&Math.abs(d)<22)&&!(s>LEN-14&&s<LEN+42&&Math.abs(d)<22)&&!(TR.panoS&&d>0&&Math.abs(s-TR.panoS)<120&&d<(TR.theme==='militare'?95:45))&&zoneAt(s).t!=='galleria';
  // vigne sui pendii (Rivoli-Pinerolo): filari di pali e chioma verde, a gruppi
  if(ST.vigne){ const N=900, im=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),new THREE.MeshStandardMaterial({color:0xffffff,roughness:.9}),N), pm=new THREE.InstancedMesh(new THREE.CylinderGeometry(.04,.05,1.6,5),new THREE.MeshStandardMaterial({color:0x6b5a44,roughness:1}),N); let n=0, k=0;
    for(let v=0;v<14&&n<N;v++){ const s0=20+RT()*(LEN-40), side=RT()<.5?-1:1, d0=side*(16+RT()*22); if(!free(s0,d0)) continue; for(let row=0;row<8&&n<N;row++){ const d=d0+side*row*2.4; for(let s=s0;s<s0+22&&n<N;s+=4){ const x=CX(s)+d, z=-s, y=baseH(x,z), ang=Math.atan2(CX(s+1)-CX(s-1),2);
          M.compose(P.set(x,y+.75,z),Q.setFromEuler(new THREE.Euler(0,-ang,0)),S.set(.55,.9,4.2)); im.setMatrixAt(n,M); col.setHSL(.23+RT()*.05,.45,.28+RT()*.08); im.setColorAt(n,col);
          M.compose(P.set(x,y+.8,z+2),Q.identity(),S.set(1,1,1)); pm.setMatrixAt(n,M); n++; } } }
    im.count=pm.count=n; im.castShadow=true; im.receiveShadow=true; W.add(im,pm); }
  // latifoglie in mezzo ai pini (bosco misto in collina)
  if(ST.tree==='misto'){ const N=Math.round(900*QS[save.q].trees/2400), im=new THREE.InstancedMesh(leafGeometry(),new THREE.MeshStandardMaterial({vertexColors:true,roughness:.9,flatShading:true,envMapIntensity:.5}),N); let n=0;
    for(let k=0;k<N*3&&n<N;k++){ const s=-30+RT()*(LEN+100), d=(RT()<.5?-1:1)*(HALF+3+Math.pow(RT(),1.5)*55); if(!free(s,d)) continue; const x=CX(s)+d, z=-s, h=5+RT()*6;
      M.compose(P.set(x,baseH(x,z)-.1,z),Q.setFromEuler(new THREE.Euler(0,RT()*6,0)),S.set(h*.5,h,h*.5)); im.setMatrixAt(n,M); col.setHSL(.17+RT()*.1,.4+RT()*.2,.3+RT()*.12); im.setColorAt(n++,col); if(Math.abs(d)<20) TREES.push({x,z,r:.3}); }
    im.count=n; im.castShadow=true; im.receiveShadow=true; W.add(im); swapToAsset(im,'latifoglia',1.9,[.95,1,.9]); }
  // campo militare: new jersey di cemento, sacchetti di sabbia, recinzione con filo spinato e torretta
  if(ST.militare){ const cem=rockSkin(new THREE.MeshStandardMaterial({color:0xa9a59a,roughness:.95}),3.2,.35), sac=new THREE.MeshStandardMaterial({color:0x8c7b55,roughness:1}), leg=new THREE.MeshStandardMaterial({color:0x4a4f42,roughness:.8,metalness:.3});
    const jg=new THREE.CylinderGeometry(.18,.42,.8,4,1); jg.rotateY(Math.PI/4); jg.scale(1,1,4.2); const ji=new THREE.InstancedMesh(jg,cem,120); let n=0;
    for(let s=30;s<LEN-20&&n<120;s+=11+RT()*16){ for(const sd of [-1,1]){ if(RT()<.45) continue; const d=sd*(HALF+1.6+RT()*1.5); if(!free(s,d)) continue; const x=CX(s)+d, z=-s, ang=Math.atan2(CX(s+1)-CX(s-1),2); M.compose(P.set(x,baseH(x,z)+.38,z),Q.setFromEuler(new THREE.Euler(0,-ang+(RT()-.5)*.3,0)),S.set(1,1,1)); ji.setMatrixAt(n++,M); } }
    ji.count=n; ji.castShadow=true; ji.receiveShadow=true; W.add(ji);
    const sg=new THREE.CapsuleGeometry(.16,.4,3,6); sg.rotateZ(Math.PI/2); sg.scale(1,.7,1); const si=new THREE.InstancedMesh(sg,sac,600); n=0;
    for(let w=0;w<12&&n<600;w++){ const s=40+RT()*(LEN-80), sd=RT()<.5?-1:1, d=sd*(HALF+5+RT()*10); if(!free(s,d)) continue; const ang=RT()*3;
      for(let r=0;r<3;r++) for(let c=0;c<8&&n<600;c++){ const off=(c-3.5)*.62+(r%2)*.31; const x=CX(s)+d+Math.cos(ang)*off, z=-s+Math.sin(ang)*off; M.compose(P.set(x,baseH(x,z)+.13+r*.22,z),Q.setFromEuler(new THREE.Euler(0,-ang,0)),S.set(1,1,1)); si.setMatrixAt(n++,M); } }
    si.count=n; si.castShadow=true; W.add(si);
    // recinzione: paletti e due fili spinati, dritta lungo il confine del campo
    const pg=new THREE.CylinderGeometry(.04,.05,1.5,5), pi=new THREE.InstancedMesh(pg,leg,300); n=0; const wires=[];
    for(const sd of [-1,1]){ const pts=[[],[]]; for(let s=-10;s<LEN+20&&n<300;s+=4){ const d=sd*34, x=CX(s)+d, z=-s, y=baseH(x,z); M.compose(P.set(x,y+.75,z),Q.identity(),S.set(1,1,1)); pi.setMatrixAt(n++,M); pts[0].push(new V(x,y+1.0,z)); pts[1].push(new V(x,y+1.4,z)); } for(const L of pts) wires.push(new THREE.Line(new THREE.BufferGeometry().setFromPoints(L),new THREE.LineBasicMaterial({color:0x3a3a36}))); }
    pi.count=n; W.add(pi); for(const w of wires) W.add(w);
    // torretta di guardia
    for(const s of [LEN*.33,LEN*.72]){ const d=-28, x=CX(s)+d, z=-s, y=baseH(x,z); const T=new THREE.Group(); T.position.set(x,y,z);
      for(const [a,b] of [[-1,-1],[1,-1],[-1,1],[1,1]]){ const l=new THREE.Mesh(new THREE.CylinderGeometry(.08,.1,6,6),leg); l.position.set(a*1.1,3,b*1.1); l.rotation.set(b*.05,0,-a*.05); T.add(l); }
      const cab=new THREE.Mesh(new THREE.BoxGeometry(2.8,1.8,2.8),new THREE.MeshStandardMaterial({color:0x5b6347,roughness:.9})); cab.position.y=6.9; const roof=new THREE.Mesh(new THREE.ConeGeometry(2.4,1,4),new THREE.MeshStandardMaterial({color:0x3a3d33})); roof.position.y=8.3; roof.rotation.y=Math.PI/4; const win=new THREE.Mesh(new THREE.BoxGeometry(2.85,.5,2.85),new THREE.MeshStandardMaterial({color:0x111111})); win.position.y=7.3; T.add(cab,roof,win); T.traverse(o=>{ if(o.isMesh) o.castShadow=true; }); W.add(T); } }
  // affioramenti di quarzite bianca (cave del Mombracco)
  if(ST.quarzite){ const im=new THREE.InstancedMesh(stoneGeo(save.q==='bassa'?1:2),rockSkin(new THREE.MeshStandardMaterial({color:0xffffff,roughness:.85,envMapIntensity:.35}),2.8,.7),160); let n=0;
    for(let k=0;k<600&&n<160;k++){ const s=RT()*LEN, d=(RT()<.5?-1:1)*(HALF+5+RT()*40); if(!free(s,d)) continue; const x=CX(s)+d, z=-s, r=.7+RT()*1.9; /* v192: piantati nel pendio dal lato più basso, non più lastroni bianchi sospesi */ M.compose(P.set(x,Math.min(baseH(x,z),baseH(x-r,z),baseH(x+r,z),baseH(x,z-r),baseH(x,z+r))+r*.2,z),Q.setFromEuler(new THREE.Euler(RT(),RT()*6,RT()*.4)),S.set(r*1.5,r*.95,r)); im.setMatrixAt(n,M); col.setHSL(.1,.12,.52+RT()*.12); im.setColorAt(n++,col); }
    im.count=n; im.castShadow=true; im.receiveShadow=true; W.add(im); }
  // ghiaioni e pietraie sui fianchi della montagna (alta valle di Susa)
  if(ST.ghiaione){ const im=new THREE.InstancedMesh(stoneGeo(1),rockSkin(new THREE.MeshStandardMaterial({color:0xffffff,roughness:.95,envMapIntensity:.35}),2.2),900); let n=0;
    for(let k=0;k<3000&&n<900;k++){ const s=LEN*.25+RT()*LEN*.85, d=(RT()<.5?-1:1)*(HALF+4+Math.pow(RT(),.8)*55); if(!free(s,d)) continue; const x=CX(s)+d, z=-s, r=.3+Math.pow(RT(),2.5)*1.8; M.compose(P.set(x,baseH(x,z)+r*.25,z),Q.setFromEuler(new THREE.Euler(RT()*3,RT()*6,RT()*3)),S.set(r,r*.7,r*1.1)); im.setMatrixAt(n,M); col.setHSL(.08,.06,.45+RT()*.2); im.setColorAt(n++,col); }
    im.count=n; im.castShadow=true; im.receiveShadow=true; W.add(im); }
  // nevai: macchie di neve sul terreno alto (colorate nel terreno stesso)
}
