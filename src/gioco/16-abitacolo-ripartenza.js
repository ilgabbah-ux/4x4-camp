// ---- abitacolo 3D: plancia, montanti, cielo, porte e volante veri, che si muovono con la scocca ----
const ckClip=new THREE.Plane(); ren.localClippingEnabled=true;
const ckpit=(()=>{ const G=new THREE.Group(); G.visible=false; car.add(G);
  // abitacolo chiuso (pavimento, parafiamma, porte fino a terra) in stile 4x4 anni '90: plancia a due toni, cruscotto con palpebra, console con bocchette, radio e clima, maniglione lato passeggero, specchi esterni
  const cv=(w,h,fn)=>{ const c=document.createElement('canvas'); c.width=w; c.height=h; fn(c.getContext('2d'),w,h); const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=4; return t; };
  const grain=(()=>{ const c=document.createElement('canvas'); c.width=c.height=128; const g=c.getContext('2d'); const d=g.createImageData(128,128); for(let i=0;i<d.data.length;i+=4){ const v=118+Math.random()*20; d.data[i]=d.data[i+1]=d.data[i+2]=v; d.data[i+3]=255; } g.putImageData(d,0,0); const t=new THREE.CanvasTexture(c); t.wrapS=t.wrapT=THREE.RepeatWrapping; t.repeat.set(6,6); return t; })();
  const M=(col,r,b=.4,o={})=>new THREE.MeshStandardMaterial({color:col,roughness:r,metalness:0,envMapIntensity:.55,bumpMap:grain,bumpScale:b,emissive:col,emissiveIntensity:.07,...o});
  const pl=M(0x403e3a,.9), pf=M(0x4d4a45,.84,.3), pl2=M(0x2b2a28,.82,.3), tr=M(0x3d3b37,.95,.6), hl=M(0x8d8a81,1,.8), cp=M(0x1e1d1b,1,1), lt=M(0x1b1b1b,.5,.6),
    dk=new THREE.MeshStandardMaterial({color:0x0c0c0d,roughness:.5,envMapIntensity:.4}), mt=new THREE.MeshStandardMaterial({color:0x9a9ea4,roughness:.35,metalness:.8});
  const add=o=>{ G.add(o); return o; };
  const box=(w,h,d,m,x,y,z,rx=0,ry=0,rz=0,r)=>{ const mn=Math.min(w,h,d); const o=new THREE.Mesh(mn>.012?new RoundedBoxGeometry(w,h,d,r!=null?4:2,r!=null?r:Math.min(.022,mn*.42)):new THREE.BoxGeometry(w,h,d),m); o.position.set(x,y,z); o.rotation.set(rx,ry,rz); return add(o); };
  const cyl=(r1,r2,h,m,x,y,z,rx=0,ry=0,rz=0,seg=14)=>{ const o=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,seg),m); o.position.set(x,y,z); o.rotation.set(rx,ry,rz); return add(o); };
  const beam=(a,b,w,t,m)=>{ const A=new V(...a), B=new V(...b), L=A.distanceTo(B); const o=new THREE.Mesh(new RoundedBoxGeometry(w,t,L,4,Math.min(w,t)*.46),m); o.position.copy(A).add(B).multiplyScalar(.5); o.lookAt(B); return add(o); };
  // profilo [z,y] estruso in larghezza da x0 a x0+w (le facce restano girate verso l'esterno)
  const ext=(pts,w,m,x0,bv=.012,cr=.03)=>{ const s=new THREE.Shape(), n=pts.length; for(let i=0;i<n;i++){ const P=pts[i], A=pts[(i+n-1)%n], B=pts[(i+1)%n], la=Math.hypot(A[0]-P[0],A[1]-P[1]), lb=Math.hypot(B[0]-P[0],B[1]-P[1]), r=Math.max(.001,Math.min(P[2]!=null?P[2]:cr,la*.45,lb*.45)); const ax=P[0]+(A[0]-P[0])/la*r, ay=P[1]+(A[1]-P[1])/la*r, bx=P[0]+(B[0]-P[0])/lb*r, by=P[1]+(B[1]-P[1])/lb*r; if(i===0) s.moveTo(ax,ay); else s.lineTo(ax,ay); s.quadraticCurveTo(P[0],P[1],bx,by); } s.closePath();
    let g=new THREE.ExtrudeGeometry(s,{depth:w,bevelEnabled:true,bevelSize:bv,bevelOffset:-bv,bevelThickness:bv,bevelSegments:4,curveSegments:6}); g.applyMatrix4(new THREE.Matrix4().set(0,0,1,x0, 0,1,0,0, 1,0,0,0, 0,0,0,1));
    const p=g.attributes.position.array, u=g.attributes.uv.array; for(let i=0;i<p.length;i+=9) for(let k=0;k<3;k++){ const t=p[i+3+k]; p[i+3+k]=p[i+6+k]; p[i+6+k]=t; } for(let i=0;i<u.length;i+=6) for(let k=0;k<2;k++){ const t=u[i+2+k]; u[i+2+k]=u[i+4+k]; u[i+4+k]=t; } g.deleteAttribute('normal'); g=toCreasedNormals(g,.9); return add(new THREE.Mesh(g,m)); };
  // rettangolo con gli angoli tondi (vetri degli specchi, mascherine)
  const rplane=(w,h,r)=>{ const s=new THREE.Shape(), x=-w/2, y=-h/2; s.moveTo(x+r,y); s.lineTo(x+w-r,y); s.quadraticCurveTo(x+w,y,x+w,y+r); s.lineTo(x+w,y+h-r); s.quadraticCurveTo(x+w,y+h,x+w-r,y+h); s.lineTo(x+r,y+h); s.quadraticCurveTo(x,y+h,x,y+h-r); s.lineTo(x,y+r); s.quadraticCurveTo(x,y,x+r,y); const g=new THREE.ShapeGeometry(s,5), p=g.attributes.position, uv=g.attributes.uv; for(let i=0;i<p.count;i++) uv.setXY(i,p.getX(i)/w+.5,p.getY(i)/h+.5); return g; };
  const decal=(w,h,tex,x,y,z,rx=0,ry=0)=>{ const o=new THREE.Mesh(rplane(w,h,.014),new THREE.MeshStandardMaterial({map:tex,roughness:.6,envMapIntensity:.3,emissive:0xffffff,emissiveMap:tex,emissiveIntensity:.12})); o.position.set(x,y,z); o.rotation.set(rx,ry,0); return add(o); };
  // i pezzi segnati "dash" sono la plancia di riserva: spariscono quando arriva la plancia modellata (asset/plancia.glb)
  const mark=(a,n=1)=>{ for(let i=a;i<G.children.length;i++) G.children[i].userData.dash=n; }; /* 1 plancia, 2 porte, 3 specchi, 4 montanti, 5 alette, 6 retrovisore */ let rvT; let d0=G.children.length;
  // ---- plancia: imbottitura scura sopra, fascia grigia verso chi guida, sotto-plancia fino al pavimento ----
  ext([[-.95,.47,0],[-.91,.553,.02],[-.6,.596,.1],[-.42,.6,.05],[-.368,.56,.035],[-.372,.5,.008],[-.95,.44,0]],1.57,pl,-.785);
  ext([[-.9,.505,0],[-.368,.505,.006],[-.34,.34,.035],[-.36,.29,.02],[-.9,.29,0]],1.56,pf,-.78);
  ext([[-.9,.3,0],[-.37,.3,.02],[-.44,.18,.06],[-.62,.02,.08],[-.74,-.36,0],[-.9,-.36,0]],1.56,pl2,-.78);
  box(1.25,.005,.055,dk,0,.563,-.83,-.115); // bocchette sbrinamento sotto il parabrezza
  // palpebra e fondo del quadro strumenti
  ext([[-.54,.597,.02],[-.5,.634],[-.45,.658],[-.39,.667],[-.348,.66,.022],[-.378,.615,.012],[-.36,.5,0],[-.54,.5,0]],.4,pl,-.58,.045);
  const gAng=-.155, gZ=y=>-.36-(y-.5)/.115*.018+.004;
  { const o=new THREE.Mesh(rplane(.44,.108,.03),new THREE.MeshStandardMaterial({color:0x070708,roughness:.4})); o.position.set(-.38,.557,gZ(.557)-.002); o.rotation.x=gAng; add(o); }
  const dial=(g,max,lab,small)=>{ const gr=g.createRadialGradient(128,128,10,128,128,124); gr.addColorStop(0,'#1b1d21'); gr.addColorStop(.88,'#0b0c0e'); gr.addColorStop(.93,'#55585e'); gr.addColorStop(1,'#1a1b1e'); g.fillStyle=gr; g.beginPath(); g.arc(128,128,126,0,7); g.fill(); g.strokeStyle='#ece7da'; g.fillStyle='#ece7da'; g.textAlign='center';
    if(small){ g.lineWidth=7; for(let i=0;i<=4;i++){ const a=(-150+i*30)*Math.PI/180; g.beginPath(); g.moveTo(128+Math.cos(a)*100,150+Math.sin(a)*100); g.lineTo(128+Math.cos(a)*78,150+Math.sin(a)*78); g.stroke(); } g.font='bold 40px sans-serif'; g.fillText(lab[0],40,196); g.fillText(lab[1],216,196); g.fillStyle=lab[2]; g.font='44px sans-serif'; g.fillText(lab[3],128,214); g.strokeStyle='#ff4a3a'; g.lineWidth=7; const a=lab[4]*Math.PI/180; g.beginPath(); g.moveTo(128,150); g.lineTo(128+Math.cos(a)*86,150+Math.sin(a)*86); g.stroke(); g.fillStyle='#222'; g.beginPath(); g.arc(128,150,14,0,7); g.fill(); return; }
    g.font='bold 24px sans-serif'; for(let i=0;i<=20;i++){ const a=(-225+i*13.5)*Math.PI/180, big=!(i%2); g.lineWidth=big?5:2; g.beginPath(); g.moveTo(128+Math.cos(a)*108,128+Math.sin(a)*108); g.lineTo(128+Math.cos(a)*(big?86:95),128+Math.sin(a)*(big?86:95)); g.stroke(); if(!(i%4)) g.fillText(Math.round(max*i/20),128+Math.cos(a)*64,137+Math.sin(a)*64); }
    g.fillStyle='#a39e94'; g.font='18px sans-serif'; g.fillText(lab,128,198); if(max>50){ g.fillStyle='#050505'; g.fillRect(88,158,80,22); g.fillStyle='#d8d2c4'; g.font='16px monospace'; g.fillText('187 432',128,175); } else { g.strokeStyle='#d8362a'; g.lineWidth=7; g.beginPath(); g.arc(128,128,104,(-225+16*13.5)*Math.PI/180,(-225+270)*Math.PI/180); g.stroke(); } };
  const gauge=(x,lab,max,r)=>{ const t=cv(256,256,g=>dial(g,max,lab,max===0)); const f=new THREE.Mesh(new THREE.CircleGeometry(r,40),new THREE.MeshBasicMaterial({map:t,toneMapped:false})); f.position.set(x,.557,gZ(.557)); f.rotation.x=gAng; add(f); if(!max) return null;
    const n=new THREE.Mesh(new THREE.PlaneGeometry(.0045,r*.86).translate(0,r*.36,0),new THREE.MeshBasicMaterial({color:0xff4a3a,toneMapped:false})); n.position.z=.002; f.add(n); const c=new THREE.Mesh(new THREE.CircleGeometry(r*.13,16),new THREE.MeshBasicMaterial({color:0x1a1a1c,toneMapped:false})); c.position.z=.003; f.add(c); return n; };
  const nS=gauge(-.435,'km/h',100,.051), nR=gauge(-.325,'giri x1000',5,.051); gauge(-.545,['E','F','#e8a33a','⛽',-62],0,.03); gauge(-.215,['C','H','#58a6e8','🌡',-105],0,.03);
  // ---- console centrale: bocchette, radio, clima; tunnel con leve e bracciolo ----
  ext([[-.86,.3,0],[-.36,.29,.02],[-.3,.05,.07],[-.1,-.02,.05],[.2,-.02,.03],[.24,.09,.03],[.72,.09,.03],[.72,-.36,0],[-.86,-.36,0]],.26,pl2,-.13,.025);
  { const t=cv(384,256,(g,W,H)=>{ g.fillStyle='#1b1a19'; g.fillRect(0,0,W,H); const rr=(x,y,w,h,r,c)=>{ g.fillStyle=c; g.fillRect(x,y,w,h); };
      for(const x of [14,214]){ rr(x,10,156,62,8,'#050505'); for(let i=0;i<5;i++) rr(x+6,17+i*11,144,6,2,'#26272a'); rr(x+70,10,14,62,3,'#101011'); } rr(178,22,28,38,5,'#0a0a0a'); g.fillStyle='#d8362a'; g.beginPath(); g.moveTo(192,30); g.lineTo(202,50); g.lineTo(182,50); g.fill();
      rr(14,84,356,74,6,'#060607'); rr(96,94,192,34,3,'#0e1a12'); g.fillStyle='#ff9a3a'; g.font='bold 26px monospace'; g.fillText('FM 101.4',104,120); g.font='12px sans-serif'; g.fillStyle='#8a8a86'; g.fillText('RIDOTTE FM',214,150); for(let i=0;i<6;i++) rr(100+i*31,134,26,14,2,'#1c1d20'); for(const x of [52,332]){ g.fillStyle='#17181a'; g.beginPath(); g.arc(x,120,26,0,7); g.fill(); g.strokeStyle='#3a3b40'; g.lineWidth=3; g.stroke(); }
      rr(14,170,356,76,6,'#0b0b0c'); for(let i=0;i<3;i++){ const x=78+i*114; g.strokeStyle=i===0?'#3d7fd0':i===1?'#b9b4a8':'#b9b4a8'; g.lineWidth=3; g.beginPath(); g.arc(x,210,33,Math.PI*.8,Math.PI*2.2); g.stroke(); if(i===0){ g.strokeStyle='#d0463d'; g.beginPath(); g.arc(x,210,33,Math.PI*1.5,Math.PI*2.2); g.stroke(); } g.fillStyle='#1d1e21'; g.beginPath(); g.arc(x,210,25,0,7); g.fill(); g.strokeStyle='#eee'; g.lineWidth=4; const a=[-2.2,-1.1,-.4][i]; g.beginPath(); g.moveTo(x+Math.cos(a)*8,210+Math.sin(a)*8); g.lineTo(x+Math.cos(a)*23,210+Math.sin(a)*23); g.stroke(); } });
    decal(.285,.19,t,0,.398,-.3495,-.168); }
  const vent=cv(128,128,g=>{ g.fillStyle='#1b1a19'; g.fillRect(0,0,128,128); g.fillStyle='#050505'; g.beginPath(); g.arc(64,64,60,0,7); g.fill(); g.fillStyle='#2a2b2e'; for(let i=0;i<6;i++) g.fillRect(14,22+i*16,100,7); g.fillStyle='#101011'; g.fillRect(58,6,12,116); });
  for(const x of [-.705,.705]){ const o=new THREE.Mesh(new THREE.CircleGeometry(.042,24),new THREE.MeshStandardMaterial({map:vent,roughness:.6})); o.position.set(x,.44,-.354); o.rotation.x=-.168; add(o); }
  // lato passeggero: maniglione sulla plancia e cassetto portaoggetti
  { cyl(.013,.013,.3,dk,.44,.455,-.325,0,0,Math.PI/2); for(const x of [.3,.58]) cyl(.013,.013,.04,dk,x,.455,-.342,Math.PI/2); box(.42,.004,.004,dk,.44,.4,-.3495,-.168); box(.42,.004,.004,dk,.44,.305,-.342); box(.06,.014,.008,dk,.44,.385,-.345,-.168); }
  mark(d0); nS.parent.userData.dash=0; nR.parent.userData.dash=0;
  // inclinometro sulla plancia, girato verso chi guida: rollio e pendenza veri del mezzo
  const incl=(()=>{ const P=new THREE.Group(); P.position.set(.02,.632,-.56); P.rotation.order='YXZ'; P.rotation.set(-.3,-.4,0); G.add(P); const b=new THREE.Mesh(new RoundedBoxGeometry(.2,.088,.06,4,.024),dk); P.add(b); const ft=new THREE.Mesh(new RoundedBoxGeometry(.16,.03,.07,3,.012),pl); ft.position.set(0,-.05,-.005); P.add(ft);
    const face=lab=>cv(128,128,g=>{ g.fillStyle='#0a0b0d'; g.beginPath(); g.arc(64,64,62,0,7); g.fill(); g.strokeStyle='#5a5d63'; g.lineWidth=3; g.stroke(); g.strokeStyle='#e8e2d4'; for(let d=-40;d<=40;d+=10){ for(const s0 of [0,Math.PI]){ const a=d*Math.PI/180+s0; g.lineWidth=d%20?2:4; g.beginPath(); g.moveTo(64+Math.cos(a)*58,64+Math.sin(a)*58); g.lineTo(64+Math.cos(a)*(d%20?51:46),64+Math.sin(a)*(d%20?51:46)); g.stroke(); } } g.strokeStyle='#d8362a'; g.lineWidth=4; for(const s0 of [0,Math.PI]) for(const d of [-35,35]){ const a=d*Math.PI/180+s0; g.beginPath(); g.arc(64,64,56,Math.min(a,a+Math.sign(d)*.14),Math.max(a,a+Math.sign(d)*.14)); g.stroke(); } g.fillStyle='#9a958c'; g.font='bold 13px sans-serif'; g.textAlign='center'; g.fillText(lab,64,118); });
    const sil=side=>cv(128,128,g=>{ g.fillStyle='#f0b429'; if(side){ g.fillRect(22,50,84,22); g.fillRect(44,34,50,18); g.fillStyle='#e8e2d4'; for(const x of [40,90]){ g.beginPath(); g.arc(x,76,13,0,7); g.fill(); } } else { g.fillRect(36,36,56,34); g.fillRect(44,24,40,14); g.fillStyle='#e8e2d4'; g.fillRect(30,58,14,28); g.fillRect(84,58,14,28); } g.fillStyle='#e8e2d4'; g.fillRect(4,62,14,3); g.fillRect(110,62,14,3); });
    const mk=(x,lab,side)=>{ const f=new THREE.Mesh(new THREE.CircleGeometry(.037,32),new THREE.MeshBasicMaterial({map:face(lab),toneMapped:false})); f.position.set(x,.002,.031); P.add(f); const n=new THREE.Mesh(new THREE.PlaneGeometry(.058,.058),new THREE.MeshBasicMaterial({map:sil(side),transparent:true,toneMapped:false,depthWrite:false})); n.position.z=.002; f.add(n); return n; };
    const r=[mk(-.049,'ROLLIO',0),mk(.049,'PENDENZA',1)]; r.P=P; r.body=[b,ft]; return r; })();
  // leva del cambio con cuffia e leva delle ridotte col pomello rosso
  d0=G.children.length; { cyl(.05,.07,.05,lt,.02,-.0,-.08,0,0,0,10); box(.018,.2,.018,mt,.02,.09,-.09,-.22); const k=new THREE.Mesh(new THREE.SphereGeometry(.031,14,10),dk); k.position.set(.02,.19,-.112); add(k); box(.014,.13,.014,mt,-.07,.04,.02,-.2); const k2=new THREE.Mesh(new THREE.SphereGeometry(.022,12,8),new THREE.MeshStandardMaterial({color:0xb03a1a,roughness:.5})); k2.position.set(-.07,.105,.007); add(k2); box(.2,.012,.3,lt,0,.096,.5); }
  mark(d0);
  // ---- parabrezza: montanti rivestiti, traversa, cielo chiaro, alette parasole, retrovisore ----
  for(const sd of [-1,1]){ d0=G.children.length; beam([sd*.795,.55,-.91],[sd*.755,1.18,-.2],.085,.06,tr); mark(d0,4); beam([sd*.815,.55,-.925],[sd*.775,1.18,-.215],.05,.05,dk); }
  box(1.52,.07,.11,tr,0,1.17,-.2); box(1.62,.03,1.7,hl,0,1.215,.6); box(1.5,.02,.03,dk,0,1.14,-.25);
  d0=G.children.length; for(const x of [-.38,.38]) box(.4,.014,.17,tr,x,1.19,-.08,.05); mark(d0,5);
  d0=G.children.length; { box(.022,.07,.022,dk,0,1.15,-.225); box(.25,.075,.03,dk,-.01,1.09,-.225,0,-.28,0,.014); const t=rvT=cv(64,32,(g,W,H)=>{ const gr=g.createLinearGradient(0,0,0,H); gr.addColorStop(0,'#aebfcc'); gr.addColorStop(.55,'#8fa1ab'); gr.addColorStop(.6,'#4d5a4c'); gr.addColorStop(1,'#2e3530'); g.fillStyle=gr; g.fillRect(0,0,W,H); }); const o=new THREE.Mesh(rplane(.225,.055,.012),new THREE.MeshBasicMaterial({map:t})); o.position.set(-.014,1.09,-.208); o.rotation.y=-.28; add(o); } mark(d0,6);
  // ---- porte: pannello fino a terra, cornice del vetro, bracciolo, maniglia, altoparlante; fuori lo specchio ----
  const spk=cv(128,128,g=>{ g.fillStyle='#262523'; g.fillRect(0,0,128,128); g.fillStyle='#0c0c0c'; g.beginPath(); g.arc(64,64,58,0,7); g.fill(); g.fillStyle='#2c2c2e'; for(let y=12;y<120;y+=9) for(let x=12;x<120;x+=9) if(Math.hypot(x-64,y-64)<52){ g.beginPath(); g.arc(x,y,2.2,0,7); g.fill(); } });
  const mirT=sd=>cv(64,48,(g,W,H)=>{ const gr=g.createLinearGradient(0,0,0,H); gr.addColorStop(0,'#b9c9d6'); gr.addColorStop(.5,'#93a7b3'); gr.addColorStop(.56,'#55604f'); gr.addColorStop(1,'#39382f'); g.fillStyle=gr; g.fillRect(0,0,W,H); g.fillStyle='rgba(20,20,22,.9)'; g.fillRect(sd<0?W*.62:0,H*.3,W*.38,H*.7); });
  for(const sd of [-1,1]){ box(.04,1,1.6,pf,sd*.815,.13,-.1); box(.075,.04,1.55,pl2,sd*.79,.628,-.1); d0=G.children.length; box(.03,.3,1.2,pl,sd*.79,.36,-.05); box(.09,.055,.52,pl2,sd*.765,.37,.12,0,0,0,.026); box(.06,.13,1.5,pl,sd*.79,.555,-.1,0,0,0,.028); box(.016,.026,.1,dk,sd*.772,.52,-.3); mark(d0,2); box(.05,.24,.9,cp,sd*.79,-.2,-.1);
    { const o=new THREE.Mesh(new THREE.CircleGeometry(.075,24),new THREE.MeshStandardMaterial({map:spk,roughness:.8})); o.position.set(sd*.793,.1,-.6); o.rotation.y=-sd*Math.PI/2; add(o).userData.dash=2; }
    box(.07,.06,.95,tr,sd*.765,1.18,.25); beam([sd*.815,.62,.68],[sd*.77,1.2,.66],.11,.08,tr);
    // specchio esterno sul triangolo della porta
    d0=G.children.length; box(.1,.03,.03,dk,sd*.87,.7,-.8); box(.2,.135,.07,dk,sd*1.01,.73,-.79,0,-sd*.22,0,.032); { const o=new THREE.Mesh(rplane(.168,.105,.026),new THREE.MeshBasicMaterial({map:mirT(sd)})); o.position.set(sd*1.002,.73,-.752); o.rotation.y=-sd*.22; add(o); } mark(d0,3); }
  // pavimento, parafiamma e chiusura dietro: da dentro non si vede mai il terreno
  box(1.66,.04,1.7,cp,0,-.38,-.1); box(1.66,.95,.04,cp,0,.1,-.93); box(1.66,1.6,.04,cp,0,.42,.76);
  for(const x of [-.38,.38]){ box(.5,.12,.5,lt,x,.02,.4); box(.5,.62,.1,lt,x,.36,.66,.12); }
  // ---- volante a quattro razze con piantone e devioluci ----
  const sw=new THREE.Group(); sw.position.set(-.38,.53,-.06); sw.rotation.x=-.45; G.add(sw);
  sw.add(new THREE.Mesh(new THREE.TorusGeometry(.186,.0195,14,56),lt));
  { const pad=new THREE.Mesh(new RoundedBoxGeometry(.175,.11,.06,4,.028),M(0x1b1b1c,.7,.5)); pad.position.z=.004; sw.add(pad); const cap=new THREE.Mesh(new RoundedBoxGeometry(.11,.06,.016,3,.007),M(0x222223,.6,.5)); cap.position.z=.034; sw.add(cap);
    for(const [a,l] of [[0,.11],[Math.PI,.11],[-Math.PI*.36,.1],[-Math.PI*.64,.1]]){ const sp=new THREE.Mesh(new RoundedBoxGeometry(l,.036,.022,3,.01),dk); sp.position.set(Math.cos(a)*.128,Math.sin(a)*.128,0); sp.rotation.z=a; sw.add(sp); } }
  d0=G.children.length; cyl(.052,.06,.3,dk,-.38,.456,-.213,-.45+Math.PI/2); for(const sd of [-1,1]){ cyl(.008,.008,.14,dk,-.38+sd*.12,.49,-.135,0,0,Math.PI/2+sd*.18,8); cyl(.013,.013,.03,dk,-.38+sd*.2,.502,-.135,0,0,Math.PI/2+sd*.18,8); }
  mark(d0);
  // cofano di riserva (solo se il modello 3D del mezzo non c'è)
  const hoodM=new THREE.MeshStandardMaterial({color:0x1d1e20,roughness:.45,metalness:.35,envMapIntensity:.9});
  const hood=new THREE.Mesh(new THREE.BoxGeometry(1.62,.06,1.2),hoodM); hood.position.set(0,.5,-1.5); hood.rotation.x=.08; G.add(hood);
  // i pezzi fermi con lo stesso materiale diventano un pezzo solo: l'abitacolo costa poche chiamate di disegno
  { G.updateMatrixWorld(true); const inv=new THREE.Matrix4().copy(G.matrixWorld).invert(), by=new Map(); for(const o of [...G.children]){ if(!o.isMesh||o===hood||o.children.length||o.material.map) continue; const g=(o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()); for(const k of Object.keys(g.attributes)) if(k!=='position'&&k!=='normal'&&k!=='uv') g.deleteAttribute(k); g.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv,o.matrixWorld)); const k=o.material.uuid+(o.userData.dash||''); if(!by.has(k)) by.set(k,{m:o.material,d:o.userData.dash,gs:[]}); by.get(k).gs.push(g); G.remove(o); o.geometry.dispose(); }
    for(const {m,d,gs} of by.values()){ const g=mergeGeometries(gs,false); if(!g) continue; /* luce finta dai vetri: chiaro in alto sotto il parabrezza, sempre più scuro verso i piedi */ const p=g.attributes.position, c=new Float32Array(p.count*3); for(let i=0;i<p.count;i++){ const y=p.getY(i), z=p.getZ(i); let k=.34+.66*sstep(-.25,.6,y); if(y>1) k=.72; else if(y>.5&&z<-.4) k=1.12; c[i*3]=c[i*3+1]=c[i*3+2]=k; } g.setAttribute('color',new THREE.BufferAttribute(c,3)); m.vertexColors=true; const o=new THREE.Mesh(g,m); if(d) o.userData.dash=1; G.add(o); } }
  G.traverse(o=>{ if(o.isMesh){ o.castShadow=false; o.receiveShadow=false; if(o.material.vertexColors&&!o.geometry.attributes.color){ o.material=o.material.clone(); o.material.vertexColors=false; } } }); /* i pezzi che si muovono (volante, inclinometro) non hanno la luce finta per vertice */
  // plancia modellata (Higgsfield: foto di riferimento GPT Image 2 -> Tripo H3.1, alleggerita a 28mila triangoli): si scarica la prima volta che entri in abitacolo
  // pezzi modellati (Higgsfield: foto di riferimento GPT Image 2 -> Tripo H3.1, alleggeriti): si scaricano la prima volta che entri in abitacolo; se uno non arriva resta il suo pezzo di riserva
  const glb=(f,fn)=>new GLTFLoader().loadAsync(ASSETB+f).then(g=>{ const m=g.scene; m.traverse(o=>{ if(o.isMesh){ o.castShadow=false; o.receiveShadow=false; const mm=o.material; mm.envMapIntensity=.5; mm.color.set(0xf3ece0); mm.metalness=0; mm.roughness=.9; mm.metalnessMap=mm.roughnessMap=null; } }); fn(m); }).catch(e=>console.error(f+': '+e));
  const hide=n=>{ for(const o of G.children) if(o.userData.dash===n) o.visible=false; };
  // un pezzo fatto per un lato va anche dall'altro, specchiato
  const both=m=>{ const A=new THREE.Group(); A.add(m); const B=new THREE.Group(); B.add(m.clone()); B.scale.x=-1; G.add(A,B); };
  let dashReq=false; const loadDash=()=>{ if(dashReq) return; dashReq=true;
    // superfici piatte: foto Higgsfield (tessuto del cielo, moquette, plastica goffrata) al posto della grana finta
    const tx=(f,rep,ms)=>new THREE.TextureLoader().load(TEXB+f,t=>{ t.colorSpace=THREE.SRGBColorSpace; t.wrapS=t.wrapT=THREE.RepeatWrapping; t.repeat.set(rep,rep); t.anisotropy=4; for(const [m,c] of ms){ m.map=t; m.bumpMap=t; m.bumpScale=.7; m.color.set(c); m.needsUpdate=true; } });
    tx('abit_cielo.jpg',7,[[hl,0xffffff]]); tx('abit_moquette.jpg',6,[[cp,0xd0d0d0]]); tx('abit_plastica.jpg',6,[[pf,0xffffff],[tr,0xd8d8d8],[pl2,0xa0a0a0]]);
    glb('plancia.glb',m=>{ m.scale.set(1.4,1.5,1.58); m.rotation.y=-Math.PI/2; m.position.set(0,.2625,-.466); G.add(m); hide(1);
      // strumenti veri sopra quelli dipinti nel modello, volante sul suo piantone, inclinometro sull'imbottitura
      const fS=nS.parent, fR=nR.parent; fS.position.set(-.503,.515,-.494); fR.position.set(-.35,.515,-.494); for(const f of [fS,fR]){ f.rotation.x=-.09; f.scale.setScalar(1.14); }
      sw.position.set(-.429,.482,-.25); incl.P.position.set(.04,.668,-.61); });
    glb('volante.glb',m=>{ m.scale.setScalar(.41); m.rotation.y=-Math.PI/2; for(const o of [...sw.children]) sw.remove(o); sw.add(m); });
    glb('porta.glb',m=>{ m.scale.set(.55,1.25,1.25); m.rotation.y=Math.PI; m.position.set(.747,.151,-.275); both(m); hide(2); });
    glb('specchio.glb',m=>{ m.scale.setScalar(.33); m.rotation.y=-Math.PI/2+.22; m.position.set(-1.005,.73,-.79); both(m); hide(3); });
    glb('montante.glb',m=>{ const A=new V(-.795,.55,-.91), B=new V(-.755,1.18,-.2), g=new THREE.Group(); g.position.copy(A).add(B).multiplyScalar(.5); g.lookAt(B); m.scale.set(.7,.7,.95); m.rotation.z=Math.PI+.52; g.add(m); both(g); hide(4); });
    glb('aletta.glb',m=>{ m.scale.setScalar(.42); m.rotation.x=1.33; m.position.set(.38,1.185,-.07); both(m); hide(5); });
    glb('retrovisore.glb',m=>{ const R=new THREE.Group(); R.position.set(-.01,1.105,-.22); R.rotation.y=-.28; m.scale.setScalar(.26); m.rotation.y=-Math.PI/2; R.add(m); const o=new THREE.Mesh(rplane(.225,.078,.02),new THREE.MeshBasicMaterial({map:rvT})); o.position.set(0,-.023,.0335); R.add(o); G.add(R); hide(6); });
    glb('inclinometro.glb',m=>{ m.scale.setScalar(.2); m.rotation.y=-Math.PI/2; for(const o of incl.body) incl.P.remove(o); incl.P.add(m); for(const n of incl) n.parent.position.z=.058; }); };
  return {G,sw,nS,nR,hood,loadDash,iR:incl[0],iP:incl[1],mats:[pl,pf,pl2,tr,hl,cp,lt]}; })();;
let first=true; const camPos=new THREE.Vector3(), camLook=new THREE.Vector3();
const st={pos:new V(),vel:new V(),q:new THREE.Quaternion(),w:new V(),steer:0,gear:'alta',spin:[0,0,0,0],comp:[0,0,0,0],contact:[0,0,0,0],slip:[0,0,0,0],dspin:[0,0,0,0],cp:[new V(),new V(),new V(),new V()],cn:[new V(),new V(),new V(),new V()],surf:'terra',time:0,running:false,s:0,done:false,stuckT:0,sink:0,water:0,dmg:{gomme:0,coppa:0,semiassi:0,carrozzeria:0},wsurf:['terra','terra','terra','terra'],bumpT:[0,0,0,0],rescues:0,mode:'drive',winch:null,paused:false};
let MASS=2100; const I=new V(4300,4400,2200), I0=I.clone(), K=20500, CD=3900;
const VEHS={terrano:{hood:1447704,tyre:'mt',n:'Terrano II Black Edition',sub:'nero, alzato, barra LED e gomme tassellate · modello 3D vero',price:0,sc:[1,1,1],mass:2100,p:1.05,col:null,model:'gabbah_terrano'},
 linus_terrano:{hood:1710618,tyre:'mt',n:'Terrano 2.7 TD',sub:'nero infangato, 2.7 TDi, gomme tassellate e fari sul portellone',price:900,sc:[1,1,1],mass:1950,p:1.02,col:null,model:'terrano_nero'},
 costa_terrano:{hood:10132896,tyre:'at',n:'Terrano grigio',sub:'argento con fascioni grigi, portapacchi e il Minion sulla ruota di scorta: affidabile, mai una rottura',price:800,sc:[1,1,1],mass:1900,p:.98,col:null,model:'terrano_grigio',tough:.85},
 purcello_pajero:{hood:10988205,tyre:'at',n:'Pajero Sport',sub:'argento, portapacchi con la ruota e fari LED: quello che ti tira fuori dal fango',price:1600,sc:[1,1,1],mass:2050,p:1.12,col:null,model:'pajero_sport'},
 linus_wrangler:{solidF:1,hood:7040624,tyre:'mt',lockF:true,n:'Wrangler Rubicon 37"',sub:'grigio, soft top, gomme da 37, verricello e barra LED: si arrampica ovunque',price:3800,sc:[1,1,1],mass:2100,p:1.25,col:null,model:'rubicon_grigio',lockR:true,lift:.04},
 giacu_wrangler:{solidF:1,hood:9420578,tyre:'mt',lockF:true,n:'Wrangler Rubicon verde acido',sub:'verde acido, hard top, barra LED, verricello e gomme da 37: il re delle pietraie',price:4500,sc:[1,1,1],mass:2050,p:1.3,col:null,model:'wrangler_verde',lockR:true,lift:.05},
 gusta_cherokee:{hood:1184274,tyre:'at',vk:1.08,n:'Grand Cherokee 4.0',sub:'ZJ 4.0 V6 nero, gomme AT: comodo, potente, va forte nel fango',price:2200,sc:[1,1,1],mass:1750,p:1.18,col:null,model:'zj_cherokee'},
 renard_sorento:{hood:8027520,tyre:'ht',vk:1.06,n:'Sorento',sub:'SUV comodo: bene sullo sterrato, nel fango profondo soffre',price:1200,sc:[1,1,1],mass:1950,p:1.02,col:null,model:'sorento_ref',lift:-.02},
 stefano_landcruiser:{solidF:1,hood:15000284,tyre:'mt',n:'Land Cruiser BJ',sub:'BJ bianco a 3 porte, verricello e gomme da fango: indistruttibile',price:3600,sc:[1,1,1],mass:1950,p:1.05,col:null,model:'bj_bianco',lockR:true,tough:.7},
 daniel_patrol:{solidF:1,hood:9058858,tyre:'at',vk:1.04,n:'Patrol mimetico',sub:'mimetico rosso: pesante, potentissimo, sospensioni lunghe',price:5200,sc:[1,1,1],mass:2600,p:1.45,col:null,model:'camo_patrol',tough:.75,lift:.03},
 terrano_serie:{hood:9080208,tyre:'ht',n:'Terrano Bull',sub:'grigio, bull bar e pedane: di serie, onesto e leggero. Da elaborare tutto',price:1200,sc:[1,1,1],mass:1800,p:.9,col:null,model:'terrano_serie'},
 xj_trial:{solidF:1,hood:1710618,tyre:'mt',n:'Jeepsy',sub:'nero opaco con riga arancio, presa d\'aria sul cofano e gomme tassellate: corto di passo e cattivo',price:2600,sc:[1,1,1],mass:1650,p:1.05,col:null,model:'xj_trial',tough:.9},
 samurai:{solidF:1,hood:15319589,tyre:'at',vk:0.85,n:'Samurai giallo',sub:'piccolo, leggerissimo, soft top e barra LED: passa dove gli altri si incastrano',price:1500,sc:[1,1,1],mass:1050,p:.56,col:null,model:'samurai'},
 pajero_corto:{hood:7035461,tyre:'at',n:'Pajero corto',sub:'tre porte infangato con taniche e portapacchi: corto, agile, robusto',price:2400,sc:[1,1,1],mass:1850,p:1.12,col:null,model:'pajero_corto',tough:.85},
 grenadier:{solidF:1,hood:3095340,tyre:'at',lockF:true,n:'Grenadier',sub:'verde scuro, telaio a longheroni e ponti rigidi: il fuoristrada moderno più duro',price:6000,sc:[1,1,1],mass:2650,p:1.45,col:null,model:'grenadier',lockR:true,tough:.7,lift:.02},
 base:{tyre:'ht',hide:1,n:'Ranger 2.5 TD',sub:'il tuo 4x4 di serie: onesto e robusto',price:0,sc:[1,1,1],mass:2100,p:1,col:null},
 grillo:{tyre:'at',vk:0.88,model:'jimny_verde',n:'Jimny 1.5',sub:'piccolo e leggero (in stile Jimny): stretto, galleggia nel fango, poco motore',price:1800,sc:[.88,.96,.82],mass:1200,p:.58,col:0xd8c23a},
 bisonte:{tyre:'at',hide:1,n:'Bisonte 110',sub:'squadrato all\'inglese (in stile Defender): più alto e più forte',price:3500,sc:[1.02,1.04,1.06],mass:2250,p:1.25,col:0x3d5a3a,lift:.03},
 orso:{tyre:'at',vk:1.04,model:'landcruiser_stock',n:'Orso 200',sub:'giapponese indistruttibile (in stile Land Cruiser): pesante, potente, bloccaggio dietro di serie',price:5500,sc:[1.08,1.06,1.1],mass:2500,p:1.5,col:0xe9e7e0,lockR:true,tough:.7}};
let VEH=VEHS.base, VS=[1,1,1]; const WH0=[ {x:-.82,z:-1.38},{x:.82,z:-1.38},{x:-.82,z:1.35},{x:.82,z:1.35} ]; let carRoot=null, bodyMat0=null;
let prevVeh=null, detVeh=null;
function vStats(v){ const M=v.model&&VMOD[v.model], rw=M?M.rw:.41, P=v.p, m=v.mass, t=v.tough||1;
  const c=x=>Math.max(1,Math.min(5,Math.round(x)));
  return [['Potenza',c(1+(P-.6)*4.5)],['Fango',c(1.2+({mt:1.2,at:.6,ht:0}[v.tyre||'ht'])+(m<1300?1.2:m<1900?.6:0)+(P/(m/2100)>1.1?.8:0)+(rw>.45?.4:0)-((v.lift||0)<0?.6:0))],['Pietraia',c(1.4+(v.lockF?1.2:0)+(rw>.46?1:0)+((v.lift||0)>0?.8:0)+({mt:.4,at:.2,ht:0}[v.tyre||'ht'])+(m<1300?.4:0))],['Velocità',c(1+(P/(m/2000))*2.1*(v.vk||1))],['Robustezza',c(2+(1-t)*9+(m>2300?.5:0))]]; }
function openVeh(k){ detVeh=k; const v=VEHS[k]; prevVeh=save.vehOwn[k]?null:k; if(save.vehOwn[k]){ save.veh=k; persist(); } applyUpgrades(); shA=.6; renderVeh(); $('#gar').classList.add('det'); }
function closeVeh(){ detVeh=null; $('#vdet').hidden=true; $('#gar').classList.remove('det'); renderGarage(); }
function renderVeh(){ const k=detVeh, v=VEHS[k], o=save.vehOwn[k], D=$('#vdet'); D.innerHTML=''; D.hidden=false;
  const M=v.model&&VMOD[v.model], rw=M?M.rw:.41;
  D.append(el('button','vx','✕')); D.lastChild.addEventListener('click',closeVeh);
  D.append(el('p','eyebrow',o?(save.veh===k?'In uso':'Nel tuo garage'):'In vendita · '+eur(v.price)), el('h2','',v.n), el('p','vsub',v.sub+'.'));
  const st=el('div','vstats'); for(const [n,x] of vStats(v)){ const r=el('div','vst'); r.append(el('span','',n)); const bar=el('i'); for(let q=0;q<5;q++) bar.append(el('u',q<x?'on':'')); r.append(bar); st.append(r); } D.append(st);
  const sp=el('div','vspec'); for(const [a,b] of [['Peso',Math.round(v.mass)+' kg'],['Motore','×'+v.p.toFixed(2).replace('.',',')],['Gomme','Ø '+Math.round(rw*200)+' cm · '+({mt:'M/T fango',at:'A/T',ht:'stradali'}[v.tyre||'ht'])],['Bloccaggi',v.lockF?'davanti e dietro':'dietro (anteriore in Elabora)'],['Assetto',(v.lift||0)>0?'rialzato':(v.lift||0)<0?'basso, da SUV':'normale'],['Resistenza ai danni',(v.tough||1)<1?'alta':'normale']]){ const r=el('div'); r.append(el('span','',a),el('b','',b)); sp.append(r); } D.append(sp);
  const bt=el('div','vbtn');
  if(o){ const u=el('button','big',save.veh===k?'✔ In uso · PARTI':'Usa questo'); u.addEventListener('click',()=>{ save.veh=k; persist(); applyUpgrades(); if(u.textContent.includes('PARTI')){ closeVeh(); $('#garGo').click(); } else renderVeh(); }); bt.append(u); }
  else { const pr=el('button','big','🏁 Prova gratis'); pr.addEventListener('click',()=>{ prevVeh=k; closeVeh(); $('#garGo').click(); }); const by=el('button','ghost',save.money>=v.price?'Compra · '+eur(v.price):'Servono '+eur(v.price)+' (hai '+eur(save.money)+')'); by.disabled=save.money<v.price;
    by.addEventListener('click',()=>{ if(save.money<v.price) return; save.money-=v.price; save.vehOwn[k]=true; save.veh=k; prevVeh=null; persist(); applyUpgrades(); auBurst(2400,.15,.2,'bandpass',4); toast('È tuo!',v.n); renderVeh(); }); bt.append(pr,by); }
  D.append(bt); D.append(el('p','vhint','↔ trascina sul mezzo per girarlo')); }
function applyVehicle(){ VEH=VEHS[prevVeh||save.veh]||VEHS.base; VS=VEH.sc; MASS=VEH.mass; I.copy(I0).multiplyScalar(MASS/2100);
  WH.forEach((w,i)=>{ w.x=WH0[i].x*VS[0]; w.z=WH0[i].z*VS[2]; delete w.vx; delete w.vz; });
  const MI=VEH.model?VMOD[VEH.model]:null; if(MI&&!MI.root&&!MI.fail){ loadVModel(VEH.model); if($('#over').hidden) toast('Arriva '+VEH.n,'carico il modello 3D…'); }
  curRoot=MI&&MI.root||null; for(const M of Object.values(VMOD)) if(M.root) M.root.visible=M.root===curRoot;
  if(curRoot){ curRoot.scale.setScalar(MI.k); curRoot.position.z=MI.dz; WH.forEach((w,i)=>{ w.vx=(i%2?1:-1)*MI.wx*MI.k; w.vz=(i<2?-MI.xf:-MI.xr)*MI.k+MI.dz; }); terrMat=null; } HOOK.set(0,-.25,-2.45*VS[2]);
  const isT=!!curRoot; if(carRoot) carRoot.visible=!isT;
  if(MI&&MI.rim&&wheels[0]&&wheels[0].userData.rimSty!==MI.rim) for(let i=0;i<4;i++){ const g=wheels[i]; if(!g||!g.userData.terr) continue; g.userData.spin.remove(g.userData.terr); const mm=makeWheel(i%2===1,MI.rim); g.userData.spin.add(mm); g.userData.terr=mm; g.userData.rimSty=MI.rim; }
  for(const g of wheels){ if(!g) continue; for(const o of g.userData.hero||[]){ o.visible=!isT; o.traverse(m=>{ if(m.isMesh&&/rim/i.test(m.name+(m.material&&m.material.name))){ if(!m.userData.m0){ m.userData.m0=m.material; m.userData.mT=m.material.clone(); m.userData.mT.color.set(0x161616); m.userData.mT.metalness=.4; m.userData.mT.roughness=.45; } m.material=isT?m.userData.mT:m.userData.m0; } }); } if(g.userData.terr) g.userData.terr.visible=!!isT; }
  if(carRoot) carRoot.scale.set(...VS); for(const m of bodyMats){ if(m.name==='MAT_body'&&m.userData.base){ m.userData.base.set(VEH.col==null?bodyMat0:VEH.col); m.color.copy(m.userData.base); } } setTimeout(applyStickers,60); }
/* adesivi: decalcomanie proiettate sulla carrozzeria del modello 3D (fiancata sinistra EDT, destra 4x4 Off-Road, cofano Ridotte Inserite) */
const STK={edt:{n:'Enduro Drinking Team',d:'sulla portiera sinistra',src:()=>'asset/stk_edt.webp',w:.78,h:.75,side:-1},off:{n:'4x4 Off-Road Piemonte',d:'sulla portiera destra',src:()=>LOGO4,w:.92,h:.68,side:1},ri:{n:'Ridotte Inserite',d:'sul cofano',src:()=>LOGORI,w:.86,h:.64,side:0}}, STK_PRICE=150, STKT={};
function stkTex(k){ if(STKT[k]) return STKT[k]; const t=new THREE.TextureLoader().load(STK[k].src()); t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=4; return STKT[k]=t; }
function applyStickers(){ try{ const R=curRoot; if(!R) return; const want=Object.keys(STK).filter(k=>save.stk&&save.stk[k]).join(','); if(R.userData.stkKey===want) return;
  R.children.filter(o=>o.userData.stk).forEach(o=>{ R.remove(o); o.geometry.dispose(); }); R.userData.stkKey=want; if(!want) return;
  car.updateMatrixWorld(true); const meshes=[]; R.traverse(o=>{ if(o.isMesh&&!o.userData.glass&&!o.userData.stk&&o.visible) meshes.push(o); }); if(!meshes.length) return;
  const inv=new THREE.Matrix4().copy(car.matrixWorld).invert(), bb=new THREE.Box3(); for(const m of meshes){ if(!m.geometry.boundingBox) m.geometry.computeBoundingBox(); bb.union(m.geometry.boundingBox.clone().applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv,m.matrixWorld))); }
  const sz=bb.getSize(new V()), ctr=bb.getCenter(new V()), rc=new THREE.Raycaster(), Rinv=new THREE.Matrix4().copy(R.matrixWorld).invert(), up=new V(0,1,0).applyQuaternion(car.getWorldQuaternion(new THREE.Quaternion()));
  for(const k of want.split(',')){ const S=STK[k]; let o,d; if(S.side){ o=new V(S.side*(sz.x*.5+1.5)+ctr.x,bb.min.y+sz.y*.5,ctr.z+sz.z*.04); d=new V(-S.side,0,0); } else { o=new V(ctr.x,bb.max.y+1.5,bb.min.z+sz.z*.16); d=new V(0,-1,0); }
    const ow=car.localToWorld(o.clone()), dw=d.clone().transformDirection(car.matrixWorld); rc.set(ow,dw); const hit=rc.intersectObjects(meshes,false)[0]; if(!hit||!hit.face) continue;
    const n=hit.face.normal.clone().transformDirection(hit.object.matrixWorld); if(n.dot(dw)>0) n.negate(); const m4=new THREE.Matrix4().lookAt(hit.point.clone().add(n),hit.point,S.side?up:new V(0,0,-1).transformDirection(car.matrixWorld)); const e=new THREE.Euler().setFromRotationMatrix(m4);
    const scale=R.getWorldScale(new V()).x||1, size=new V(S.w,S.h,.45).multiplyScalar(Math.max(.75,Math.min(1.25,sz.z/4.3)));
    const g=new DecalGeometry(hit.object,hit.point,e,size); g.applyMatrix4(Rinv); const mt=new THREE.MeshStandardMaterial({map:stkTex(k),transparent:true,alphaTest:.15,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,roughness:.55,metalness:0});
    const dm=new THREE.Mesh(g,mt); dm.userData.stk=k; dm.renderOrder=3; R.add(dm); } }catch(e){ errLog('adesivi: '+(e&&e.message||e),'applyStickers'); } }
let ENG={fa:8200,va:22,fl:17000,vl:7,eb:2600};
function applyUpgrades(){
  let fa=11000,va=22,fl=17000,vl=7,eb=2600;
  if(own('remap')){ fa*=1.12; va*=1.06; fl*=1.08; }
  if(own('turbo')){ fa*=1.15; fl*=1.1; va*=1.05; }
  if(own('v6')){ fa*=1.22; fl*=1.18; va*=1.08; }
  if(own('shortlow')){ fl*=1.3; vl=5.5; eb=3800; }
  applyVehicle(); fa*=VEH.p; fl*=VEH.p; va*=VEH.vk||1; if(!VEH.p) fa=8200; ENG={fa,va,fl,vl,eb};
  { const MI=VEH.model&&VMOD[VEH.model]; const brw=MI&&MI.root?(VEH.model==='terrano'?.44:MI.rw):0; RW=brw?(own('g33')?brw+.03:brw):(own('g33')?.445:.41); } LN=(own('lift')?.55:.5)+(VEH.lift||0);
  for(const g of wheels) if(g){ for(const o of g.userData.hero||[]) o.scale.setScalar(RW/.41); if(g.userData.terr) g.userData.terr.scale.set(TIRE_W*(own('g33')?1.08:1),RW,RW); }
  if(curRoot){ const MI=VMOD[VEH.model]; curRoot.position.y=(heroWY??(MOUNTY-LN+.12))-MI.cz*MI.k; curRoot.userData.by0=curRoot.position.y; }
  const isT2=VEH.model==='terrano'; rtt.visible=own('maggiolina'); ledMesh.visible=own('led')&&!isT2; winchMesh.visible=own('winch'); snorkMesh.visible=own('snorkel')&&!isT2; winchMesh.position.z=-2.44*VS[2]; snorkMesh.scale.set(...VS);
  fitAccessories();
}
// gli elaborati comprati si vedono sul mezzo: misuro la sagoma del modello (tetto, cofano, paraurti, fianchi) e ci monto sopra i pezzi
const accX=new THREE.Group(); car.add(accX);
function modelBB(M){ car.updateMatrixWorld(true); const inv=new THREE.Matrix4().copy(car.matrixWorld).invert(), m=new THREE.Matrix4(), v=new V(); const P=[];
  M.root.traverse(o=>{ if(!o.isMesh||o.userData.glass||!o.geometry.attributes.position) return; m.multiplyMatrices(inv,o.matrixWorld); const a=o.geometry.attributes.position; for(let i=0;i<a.count;i+=2){ v.fromBufferAttribute(a,i).applyMatrix4(m); P.push(v.x,v.y,v.z); } });
  if(!P.length) return null; let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9,z0=1e9,z1=-1e9; for(let i=0;i<P.length;i+=3){ x0=Math.min(x0,P[i]);x1=Math.max(x1,P[i]);y0=Math.min(y0,P[i+1]);y1=Math.max(y1,P[i+1]);z0=Math.min(z0,P[i+2]);z1=Math.max(z1,P[i+2]); }
  const N=40, L=z1-z0, top=new Array(N).fill(-1e9), side=new Array(N).fill(0); for(let i=0;i<P.length;i+=3){ const k=Math.min(N-1,Math.floor((P[i+2]-z0)/L*N)); if(P[i+1]>top[k]) top[k]=P[i+1]; if(P[i+1]>y0+(y1-y0)*.35&&P[i+1]<y0+(y1-y0)*.62) side[k]=Math.max(side[k],Math.abs(P[i])); }
  const hi=top.filter(t=>t>y0+(y1-y0)*.8).sort((a,b)=>a-b), roofY=hi.length?hi[Math.floor(hi.length*.5)]:y1-.1; let kf=0; while(kf<N-1&&top[kf]<roofY-.12) kf++; let kr=N-1; while(kr>0&&top[kr]<roofY-.12) kr--;
  const zAt=k=>z0+(k+.5)/N*L, kh=Math.max(0,kf-Math.round(.5/L*N)), hoodY=top[kh]>-1e8?top[kh]:top[Math.floor(N*.2)], hw=Math.max(...side.slice(Math.floor(N*.15),Math.floor(N*.85))) || x1*.9;
  const rf=zAt(kf), ym=(roofY+hoodY)/2; let px=0; for(let i=0;i<P.length;i+=3) if(Math.abs(P[i+2]-rf-.15)<.25&&P[i+1]>ym&&P[i+1]<roofY-.05) px=Math.max(px,Math.abs(P[i]));
  let rw=0, sw=0; const zm0=z0+L*.36, zm1=z0+L*.64, hh=y1-y0; for(let i=0;i<P.length;i+=3){ const x=Math.abs(P[i]), y=P[i+1], z=P[i+2]; if(y>roofY-.1&&z>rf&&z<zAt(kr)) rw=Math.max(rw,x); if(z>zm0&&z<zm1&&y>y0+hh*.12&&y<y0+hh*.32) sw=Math.max(sw,x); }
  return {x0,x1,y0,y1,z0,z1,roofY,roofF:rf,roofR:zAt(kr),hoodY,hw,px:px||hw*.85,rw:rw||hw*.8,sw:Math.min(sw||hw*.9,hw*.95),winY:roofY-(roofY-hoodY)*.35}; }
/* fari al posto giusto su ogni fuoristrada: cerca sul muso i punti più chiari della texture (i fanali) e ci mette luci e alone */
function findLamps(M,B){ if(M.hl!==undefined) return M.hl; car.updateMatrixWorld(true); const inv=new THREE.Matrix4().copy(car.matrixWorld).invert(), m=new THREE.Matrix4(), v=new V(); const C=[]; const cvs=document.createElement('canvas'), W=256; cvs.width=cvs.height=W; const cx=cvs.getContext('2d',{willReadFrequently:true});
  const yA=B.y0+(B.hoodY-B.y0)*.3, yB=B.hoodY+.04, zF=B.z0+Math.min(.45,(B.z1-B.z0)*.09);
  M.root.traverse(o=>{ if(!o.isMesh||!o.geometry.attributes.uv) return; const map=o.material&&o.material.map, im=map&&map.image; if(!im||!im.width) return; let D; try{ cx.clearRect(0,0,W,W); cx.drawImage(im,0,0,W,W); D=cx.getImageData(0,0,W,W).data; }catch(e){ return; }
    m.multiplyMatrices(inv,o.matrixWorld); const a=o.geometry.attributes.position, uv=o.geometry.attributes.uv; for(let i=0;i<a.count;i++){ v.fromBufferAttribute(a,i).applyMatrix4(m); if(v.z>zF||v.y<yA||v.y>yB||Math.abs(v.x)<.12) continue; let u=uv.getX(i)%1, w=uv.getY(i)%1; if(u<0)u+=1; if(w<0)w+=1; if(map.flipY!==false) w=1-w; const px=(Math.min(W-1,u*W|0)+Math.min(W-1,w*W|0)*W)*4; const r=D[px],g=D[px+1],b=D[px+2]; const sc=Math.min(r,g,b)+.25*(r+g+b)/3; C.push([sc,v.x,v.y,v.z]); } });
  if(C.length<12){ M.hl=null; return null; } C.sort((p,q)=>q[0]-p[0]); const top=C.slice(0,Math.max(6,C.length*.04|0)); if(top[0][0]<120){ M.hl=null; return null; }
  let sx=0,sy=0,sz=0,n=0; for(const t of top){ sx+=Math.abs(t[1]); sy+=t[2]; sz+=t[3]; n++; } M.hl={x:sx/n,y:sy/n,z:Math.min(sz/n,B.z0+.12)}; return M.hl; }
window.__lamps=()=>{ const M=VMOD[VEH.model]; return {m:VEH.model,hl:M&&M.hl,B:M&&M.root&&modelBB(M)}; };
function placeLamps(M,B){ const h=findLamps(M,B)||{x:Math.min(B.hw*.7,.75),y:B.y0+(B.hoodY-B.y0)*.62,z:B.z0+.04}; const hx=clamp(h.x,B.hw*.52,B.hw*.84), hy=clamp(h.y,B.y0+(B.hoodY-B.y0)*.45,B.hoodY-.06); h.y=hy; /* i fanali stanno verso l'esterno del muso, sotto il cofano */
  lights.L.forEach((l,i)=>{ const sd=i?1:-1; l.position.set(sd*hx,h.y,h.z-.05); l.target.position.set(sd*hx*1.5,h.y-1.4,h.z-24); });
  lights.glow.forEach((g,i)=>{ g.position.set((i?1:-1)*hx,h.y,h.z-.07); }); (lights.beam||[]).forEach((b,i)=>{ b.position.set((i?1:-1)*hx,h.y,h.z-.1); }); }
function fitAccessories(){ while(accX.children.length) accX.remove(accX.children[0]); const M=curRoot&&VMOD[VEH.model]; if(!M||!M.root) return; const B=modelBB(M); if(!B) return; placeLamps(M,B);
  const blk=new THREE.MeshStandardMaterial({color:0x151515,roughness:.55,metalness:.3}), stl=new THREE.MeshStandardMaterial({color:0x2b2d30,roughness:.4,metalness:.75});
  // barra LED sul bordo anteriore del tetto
  const H=M.has||[]; ledMesh.visible=own('led')&&!H.includes('led'); ledMesh.position.set(0,B.roofY+.07,B.roofF+.08); ledMesh.scale.set(Math.min(1.25,(B.hw*2-.3)/1.3),1,1);
  // maggiolina centrata sul tetto
  rtt.visible=own('maggiolina'); rtt.position.set(0,B.roofY+.02,(B.roofF+B.roofR)/2+.25); rtt.scale.setScalar(clamp((B.roofR-B.roofF)/2.1,.75,1.1));
  // verricello davanti al paraurti
  winchMesh.visible=own('winch'); winchMesh.position.set(0,B.y0+(B.hoodY-B.y0)*.42,B.z0+.06); winchMesh.scale.set(1,1,1);
  // snorkel sul montante destro: dal parafango sale lungo il parabrezza fino al tetto
  snorkMesh.visible=false; const SK=M.root.getObjectByName('V_SNORKEL'); if(SK) SK.visible=own('snorkel'); if(own('snorkel')&&!SK){ const xf=Math.min(B.hw-.02,B.px+.2), xp=B.px+.07, c=new THREE.CatmullRomCurve3([new V(xf,B.hoodY-.28,B.roofF-.85),new V(xf+.01,B.hoodY-.02,B.roofF-.62),new V((xf+xp)/2+.02,B.hoodY+.12,B.roofF-.3),new V(xp,B.roofY-.12,B.roofF+.12)]); const t=new THREE.Mesh(new THREE.TubeGeometry(c,16,.055,10),blk); const h=new THREE.Mesh(new THREE.BoxGeometry(.15,.16,.24),blk); h.position.set(xp,B.roofY-.03,B.roofF+.1); accX.add(t,h); }
  // protezioni sottoporta: tubo d'acciaio lungo i fianchi
  const sy=MOUNTY-LN+.198-(.41-RW)+.16; if(own('sliders')) for(const sd of [-1,1]){ const sx=B.sw-.02; const c=new THREE.CatmullRomCurve3([new V(sd*(sx-.1),sy+.05,M.xf*M.k*-1+.55+M.dz),new V(sd*sx,sy,M.xf*M.k*-1+.85+M.dz),new V(sd*sx,sy,-M.xr*M.k-.85+M.dz),new V(sd*(sx-.1),sy+.05,-M.xr*M.k-.55+M.dz)]); accX.add(new THREE.Mesh(new THREE.TubeGeometry(c,20,.035,8),stl)); }
  // paracoppa sotto il muso
  if(own('plate')){ const pl=new THREE.Mesh(new THREE.BoxGeometry(B.hw*1.1,.03,1),stl); pl.position.set(0,sy-.12,B.z0+.75); pl.rotation.x=-.12; accX.add(pl); }
  // tendalino: sacca arrotolata sul bordo destro del portapacchi; al campo si srotola verso il fuoco
  accX.userData.aw=null; if(own('tendalino')){ const zl=(B.roofR-B.roofF)*.75, zc=(B.roofF+B.roofR)/2, x=B.rw-.04, y=B.roofY+.06;
    const bag=new THREE.Mesh(new THREE.CylinderGeometry(.09,.09,zl,12).rotateX(Math.PI/2),new THREE.MeshStandardMaterial({color:0x2f3330,roughness:.8})); bag.position.set(x,y,zc); accX.add(bag);
    const piv=new THREE.Group(); piv.position.set(x,y,zc); accX.add(piv); const can=new THREE.Group(); piv.add(can);
    const tex=(()=>{ const c=document.createElement('canvas'); c.width=64; c.height=16; const g=c.getContext('2d'); g.fillStyle='#c9b48a'; g.fillRect(0,0,64,16); g.fillStyle='#a8925f'; for(let i=0;i<64;i+=8) g.fillRect(i,0,3,16); const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; return t; })();
    const cl=new THREE.Mesh(new THREE.PlaneGeometry(2.3,zl).rotateX(-Math.PI/2).translate(1.15,0,0),new THREE.MeshStandardMaterial({map:tex,roughness:.9,side:THREE.DoubleSide})); cl.rotation.z=-.08; can.add(cl);
    const gy=MOUNTY-LN+.198-(.41-RW)-RW, legs=new THREE.Group(), lm=new THREE.MeshStandardMaterial({color:0x9aa0a6,metalness:.7,roughness:.35}); for(const dz of [-zl/2+.05,zl/2-.05]){ const h=y-.18-gy; const l=new THREE.Mesh(new THREE.CylinderGeometry(.02,.02,h,6),lm); l.position.set(2.28,-.18-h/2,dz); legs.add(l); } piv.add(legs);
    accX.userData.aw={can,legs}; setAwning(cs&&cs.step<=1?0:accX.userData.awK??0); }
  accX.traverse(o=>{ if(o.isMesh) o.castShadow=true; }); }
function setAwning(k){ accX.userData.awK=k; const A=accX.userData.aw; if(!A) return; A.can.scale.x=Math.max(.001,k); A.can.visible=k>.01; A.legs.visible=k>.97; }
// punto sicuro dove rimettere il mezzo: piano, niente ostacoli, dossi, trincee o guadi
function safeOk(s,lv=0){ const z=zoneAt(s); if(!(lv?['terra','erba','ghiaia','sabbia','neve','roccia','fango']:['terra','erba','ghiaia','sabbia','neve']).includes(z.t)||z.cumulo||(z.humps&&(!lv||z.humps>.5))||(z.lane&&lv<2)) return false; if(typeof inFord==='function'&&inFord(s,lv?5:8)) return false; for(const o of OBST){ if(s>o.s-(lv?6:10)&&s<o.s+Math.max(3,o.len||3)+(lv?4:8)) return false; } const x=CX(s); return Math.abs(height(x-1,-s)-height(x+1,-s))<(lv?.45:.35)&&Math.abs(height(x,-s-2)-height(x,-s+2))<(lv?.8:.6); }
function safeSpot(s,fwd=40,back=15){ s=clamp(s,2,LEN-3); for(const [lv,f,b] of [[0,fwd,back],[1,fwd,back],[0,fwd+30,back+45],[1,fwd+30,back+45],[2,fwd+30,back+45],[1,LEN,LEN]]) for(let d=0;d<=f;d+=1){ if(s+d<LEN-2&&safeOk(s+d,lv)) return s+d; if(d<=b&&s-d>2&&safeOk(s-d,lv)) return s-d; } return s; }
function reset(s){
  s=clamp(s,2,LEN); const x=CX(s), z=-s, y=height(x,z)+1.3;
  st.pos.set(x,y,z); st.vel.set(0,0,0); st.w.set(0,0,0);
  const dx=CX(s+2)-CX(s-2); const yaw=Math.atan2(-dx,4);
  st.q.setFromEuler(new THREE.Euler(0,yaw,0)); st.steer=0; st.stuckT=0; first=true; st.sink=0; dropWinch();
}
const up=new V(),fw=new V(),rt=new V();
let revMode=false, brkT=0; const HOOK=new V(0,-.25,-2.45);

