async function loadCar(){
  const glb=Uint8Array.from(atob(TRUCK.split(',')[1]),c=>c.charCodeAt(0)).buffer;
  const gl=await new GLTFLoader().parseAsync(glb,'');
  const root=gl.scene; root.position.y=-COMY; car.add(root); makePurcello(gl.scene); carRoot=root;
  root.traverse(o=>{ if(o.isMesh){ o.castShadow=true; o.receiveShadow=true; } });
  const byName={}; root.traverse(o=>byName[o.name]=o);
  for(const [k,c] of [['HERO_headlight_L',0xfff3d0],['HERO_headlight_R',0xfff3d0],['HERO_taillight_L',0xff2a1a],['HERO_taillight_R',0xff2a1a]]){ const o=byName[k]; if(!o) continue; o.material=o.material.clone(); o.material.emissive=new THREE.Color(c); o.material.emissiveIntensity=0; (k.includes('head')?carLamps.head:carLamps.tail).push(o.material); }
  { const b=byName['HERO_body']; if(b&&b.material) bodyMat0=b.material.color.getHex(); }
  root.traverse(o=>{ if(o.isMesh&&o.material&&/body|flare|bumper/i.test(o.material.name+o.name)&&!bodyMats.includes(o.material)){ o.material.userData.base=o.material.color.clone(); bodyMats.push(o.material); } });
  const tags=['FL','FR','RL','RR'];
  tags.forEach((t,i)=>{ const w=byName['HERO_wheel_'+t], rim=byName['HERO_wheel_'+t+'_rim']; const g=new THREE.Group(); const sp=new THREE.Group(); g.add(sp); car.add(g);
    for(const o of [w,rim]){ if(!o) continue; o.userData.y0=o.getWorldPosition(new V()).y-car.position.y; o.position.set(0,0,0); sp.add(o); }
    g.userData.spin=sp; g.userData.hero=[w,rim].filter(Boolean); wheels[i]=g; if(i===0&&w) heroWY=w.userData.y0; });
  try{ const tp=TERRANO_P; TERRANO_P=null; const tb=await (tp||fetch(EMBASE+TERRANO)).then(r=>r.arrayBuffer()); const tg=await new GLTFLoader().parseAsync(tb,''); const T=tg.scene;
    const body=T.getObjectByName('T_BODY'); const tr=new THREE.Group(); tr.rotation.y=Math.PI/2; car.add(tr); tr.add(body); body.position.set(0,0,0); tr.visible=false; terrRoot=tr;
    body.traverse(o=>{ if(o.isMesh){ o.castShadow=true; o.receiveShadow=true; if(o.material){ o.material.envMapIntensity=.9; } } });
    // vetri: guscio trasparente scuro dentro i finestrini (il modello dalla foto li aveva vuoti)
    { const yb=.34, yt=.78, P=[[.9,yb,-.85],[.9,yb,.76],[-1.67,yb,.76],[-1.67,yb,-.85],[.63,yt,-.81],[.63,yt,.68],[-1.62,yt,.68],[-1.62,yt,-.81]], F=[[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]], pos=[];
      for(const f of F){ const [a,b,c,d]=f.map(i=>P[i]); pos.push(...a,...b,...c,...a,...c,...d); }
      const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.computeVertexNormals();
      const gm=new THREE.MeshPhysicalMaterial({color:0x16202a,roughness:.04,metalness:.1,transparent:true,opacity:.62,envMapIntensity:1.6,side:THREE.DoubleSide,depthWrite:false,clearcoat:1,clearcoatRoughness:.05});
      const glass=new THREE.Mesh(g,gm); glass.renderOrder=2; tr.add(glass); }
    // le 4 ruote si fanno dalla ruota di scorta del modello (è l'unica intera e tonda): asse lungo X come le ruote del gioco
    const bm=body.isMesh?body:body.children.find(o=>o.isMesh); const sg=spareGeo(bm.geometry); const smat=bm.material.clone(); smat.side=THREE.DoubleSide; VMOD.terrano.root=tr;
    for(let i=0;i<4;i++){ const mm=makeWheel(i%2===1); mm.visible=false; wheels[i].userData.spin.add(mm); wheels[i].userData.terr=mm; }
  }catch(e){ console.warn('terrano',e); errLog('Terrano 3D non caricato: '+(e&&e.message||e),'carTerrano'); }
}
let terrRoot=null, heroWY=null, terrMat=null, SPG=true, curRoot=null; const SPARE_R=1, TIRE_W=.31;
// ruota vera fatta a codice: gomma chiusa con tasselli sfalsati e spalla, cerchio nero a 6 razze con dadi. Raggio 1, larghezza 1 lungo X
const WHEELGEO=(()=>{ const P=[], A=[]; const prof=[[.66,-.5],[.86,-.5],[.95,-.47],[.99,-.4],[1,-.3],[1,.3],[.99,.4],[.95,.47],[.86,.5],[.66,.5]];
  const lathe=new THREE.LatheGeometry(prof.map(([r,x])=>new THREE.Vector2(r,x)),48); lathe.rotateZ(-Math.PI/2); const tire=[lathe];
  const lug=new THREE.BoxGeometry(.36,.075,.13); for(let i=0;i<32;i++){ const a=i/32*Math.PI*2; for(const sd of [-1,1]){ const g=lug.clone(); g.translate(sd*.2+(i%2?.05:-.05)*sd,1.02,0); g.rotateX(a+(sd>0?Math.PI/32:0)); tire.push(g); } }
  const sh=new THREE.BoxGeometry(.06,.1,.09); for(let i=0;i<24;i++){ const a=i/24*Math.PI*2; for(const sd of [-1,1]){ const g=sh.clone(); g.translate(sd*.47,.9,0); g.rotateX(a); tire.push(g); } }
  const rim=[]; const barrel=new THREE.CylinderGeometry(.66,.66,.9,32,1,true); barrel.rotateZ(Math.PI/2); rim.push(barrel);
  const face=new THREE.CylinderGeometry(.64,.64,.05,32); face.rotateZ(Math.PI/2); face.translate(-.32,0,0); rim.push(face);
  const hub=new THREE.CylinderGeometry(.2,.24,.16,20); hub.rotateZ(Math.PI/2); hub.translate(-.4,0,0); rim.push(hub);
  for(let i=0;i<6;i++){ const sp=new THREE.BoxGeometry(.08,.46,.12); sp.translate(-.37,.4,0); sp.rotateX(i/6*Math.PI*2); rim.push(sp); }
  for(let i=0;i<6;i++){ const n=new THREE.CylinderGeometry(.028,.028,.06,6); n.rotateZ(Math.PI/2); n.translate(-.48,.13,0); n.rotateX(i/6*Math.PI*2+.5); rim.push(n); }
  const lip=new THREE.TorusGeometry(.655,.03,6,40); lip.rotateY(Math.PI/2); lip.translate(-.45,0,0); rim.push(lip);
  const m=a=>mergeGeometries(a.map(g=>g.index?g.toNonIndexed():g).map(g=>{ for(const k of Object.keys(g.attributes)) if(k!=='position'&&k!=='normal') g.deleteAttribute(k); return g; }));
  return {tire:m(tire),rim:m(rim)}; })();
const TIREM=new THREE.MeshStandardMaterial({color:0x1d1c1b,roughness:.93,metalness:0}), DARKM=new THREE.MeshStandardMaterial({color:0x050505,roughness:1}), STUDM=new THREE.MeshStandardMaterial({color:0xb8bcc0,metalness:.8,roughness:.3});
const RIMGEO={}, RIMMAT={};
function rimGeo(t,n){ const k=t+n; if(RIMGEO[k]) return RIMGEO[k]; const m=a=>mergeGeometries(a.map(g=>g.index?g.toNonIndexed():g).map(g=>{ for(const kk of Object.keys(g.attributes)) if(kk!=='position'&&kk!=='normal') g.deleteAttribute(kk); return g; }));
  const rim=[], dark=[], stud=[]; const cyl=(r1,r2,h,seg)=>{ const g=new THREE.CylinderGeometry(r1,r2,h,seg); g.rotateZ(Math.PI/2); return g; };
  const barrel=new THREE.CylinderGeometry(.66,.66,.9,32,1,true); barrel.rotateZ(Math.PI/2); rim.push(barrel);
  const back=cyl(.62,.62,.03,28); back.translate(-.12,0,0); dark.push(back);
  const hub=cyl(.2,.24,.16,20); hub.translate(-.4,0,0); rim.push(hub);
  for(let i=0;i<6;i++){ const q=cyl(.03,.03,.06,6); q.translate(-.48,.13,0); q.rotateX(i/6*Math.PI*2+.5); stud.push(q); }
  if(t==='spoke'){ const face=cyl(.2,.2,.05,16); face.translate(-.32,0,0); rim.push(face); for(let i=0;i<n;i++){ const sp=new THREE.BoxGeometry(.1,.46,.14); sp.translate(-.37,.4,0); sp.rotateX(i/n*Math.PI*2); rim.push(sp); }
    const lip=new THREE.TorusGeometry(.655,.035,6,40); lip.rotateY(Math.PI/2); lip.translate(-.45,0,0); rim.push(lip); }
  else { // cerchio in ferro: disco pieno con i fori, piatto e robusto
    const face=cyl(.64,.64,.05,32); face.translate(-.33,0,0); rim.push(face); const ring=new THREE.TorusGeometry(.42,.035,6,32); ring.rotateY(Math.PI/2); ring.translate(-.37,0,0); rim.push(ring);
    for(let i=0;i<n;i++){ const h=cyl(.07,.07,.06,10); h.translate(-.36,.5,0); h.rotateX(i/n*Math.PI*2+.2); dark.push(h); }
    const lip=new THREE.TorusGeometry(.655,.04,6,40); lip.rotateY(Math.PI/2); lip.translate(-.45,0,0); rim.push(lip);
    if(t==='bead'){ const br=new THREE.TorusGeometry(.6,.05,6,40); br.rotateY(Math.PI/2); br.translate(-.47,0,0); dark.push(br); for(let i=0;i<20;i++){ const q=cyl(.022,.022,.05,6); q.translate(-.5,.6,0); q.rotateX(i/20*Math.PI*2); stud.push(q); } } }
  return RIMGEO[k]={rim:m(rim),dark:m(dark),stud:m(stud)}; }
function makeWheel(right,sty){ sty=sty||{t:'spoke',n:6,c:0x1b1c1e}; const G2=rimGeo(sty.t,sty.n||6); const rm=RIMMAT[sty.c]||(RIMMAT[sty.c]=new THREE.MeshStandardMaterial({color:sty.c,roughness:.42,metalness:.55}));
  const g=new THREE.Group(); const t=new THREE.Mesh(WHEELGEO.tire,TIREM), r=new THREE.Mesh(G2.rim,rm), d=new THREE.Mesh(G2.dark,DARKM), u=new THREE.Mesh(G2.stud,STUDM); t.castShadow=r.castShadow=true; g.add(t,r,d,u); if(right) g.rotation.y=Math.PI; g.userData.wheel=true; return g; }
// modelli 3D dei fuoristrada degli amici, fatti dalle loro foto (si caricano quando servono)
const VMOD={terrano:{r:.45,cz:-.69,xf:1.34,xr:-1.11,wx:.8,k:1.04},
 linus_wrangler:{r:.49,cz:.49,xf:1.38,xr:-1.14,yo:.96}, giacu_wrangler:{r:.49,cz:.49,xf:1.32,xr:-1.2,yo:.82}, purcello_pajero:{r:.41,cz:.41,xf:1.44,xr:-1.14,yo:.86},
 daniel_patrol:{r:.58,cz:.58,xf:1.45,xr:-1.4,yo:.96}, renard_sorento:{r:.42,cz:.42,xf:1.32,xr:-1.32,yo:.9}, stefano_landcruiser:{r:.48,cz:.481,xf:1.31,xr:-1.06,yo:.8},
 gusta_cherokee:{r:.454,cz:.454,xf:1.35,xr:-1.22,yo:.8}, costa_terrano:{r:.41,cz:.41,xf:1.32,xr:-1.2,yo:.78}, linus_terrano:{r:.41,cz:.41,xf:1.14,xr:-1.05,yo:.78},
 bj_bianco:{r:0.456,cz:0.456,xf:1.296,xr:-1.116,yo:0.926}, terrano_grigio:{r:0.395,cz:0.395,xf:1.323,xr:-1.089,yo:0.904}, terrano_nero:{r:0.435,cz:0.435,xf:1.224,xr:-1.101,yo:0.959},
 sorento_ref:{r:0.39,cz:0.39,xf:1.423,xr:-1.302,yo:0.966}, wrangler_verde:{r:0.525,cz:0.525,xf:1.299,xr:-1.101,yo:1.057}, rubicon_verde:{r:.49,cz:.49,xf:1.32,xr:-1.05,yo:.97}, rubicon_grigio:{r:0.515,cz:0.515,xf:1.219,xr:-1.331,yo:1.093}, grenadier:{r:0.44,cz:0.44,xf:1.487,xr:-1.451,yo:1.046}, samurai:{r:0.38,cz:0.38,xf:1.052,xr:-1.011,yo:0.839},
 pajero_sport:{r:0.4,cz:0.4,xf:1.375,xr:-1.3,yo:0.906}, pajero_corto:{r:0.385,cz:0.385,xf:1.334,xr:-1.003,yo:0.858}, jimny_verde:{r:0.378,cz:0.378,xf:1.189,xr:-1.048,yo:0.837},
 gabbah_terrano:{r:0.435,cz:0.435,xf:1.3,xr:-1.23,yo:0.87}, zj_cherokee:{r:0.42,cz:0.42,xf:1.326,xr:-1.262,yo:0.927}, camo_patrol:{r:0.505,cz:0.505,xf:1.343,xr:-1.182,yo:1.028},
 terrano_serie:{r:.365,cz:.365,xf:1.21,xr:-1.195,yo:.883}, xj_trial:{r:.38,cz:.38,xf:1.375,xr:-1.16,yo:.865}, jimny:{r:.452,cz:.45,xf:1.2,xr:-1.08,yo:.68}, landcruiser_stock:{r:.503,cz:.501,xf:1.58,xr:-1.2,yo:.85}};
{ const B=0x161718, S=0xb9bcc0; const RS={gabbah_terrano:{t:'steel',n:8,c:B},terrano_nero:{t:'steel',n:8,c:B},terrano_grigio:{t:'spoke',n:6,c:S},costa_terrano:{t:'spoke',n:6,c:S},pajero_sport:{t:'steel',n:8,c:B},pajero_corto:{t:'steel',n:8,c:0xc9b897},rubicon_grigio:{t:'bead',n:10,c:B},rubicon_verde:{t:'bead',n:10,c:B},wrangler_verde:{t:'bead',n:10,c:B},zj_cherokee:{t:'spoke',n:10,c:0x1c1d1f},sorento_ref:{t:'steel',n:8,c:B},bj_bianco:{t:'steel',n:8,c:B},camo_patrol:{t:'bead',n:10,c:B},jimny_verde:{t:'spoke',n:6,c:0x6e5c45},grenadier:{t:'steel',n:8,c:B},samurai:{t:'steel',n:6,c:B},terrano_serie:{t:'spoke',n:6,c:S},xj_trial:{t:'spoke',n:10,c:B},landcruiser_stock:{t:'steel',n:6,c:S}}; for(const [k,v] of Object.entries(RS)) if(VMOD[k]) VMOD[k].rim=v;
  const HAS={gabbah_terrano:['led'],wrangler_verde:['led']}; for(const [k,v] of Object.entries(HAS)) if(VMOD[k]) VMOD[k].has=v; }
for(const M of Object.values(VMOD)){ if(!M.k) M.k=clamp(2.62/(M.xf-M.xr),.85,1.15); if(!M.wx) M.wx=M.yo-.15; M.dz=-.015+(M.xf+M.xr)/2*M.k; M.rw=clamp(M.r*M.k*.95,.38,.5); }
const DIRT={value:0}, WETM={value:0};
function mudPatch(m,geo){ if(!m||m.userData.mud) return; m.userData.mud=1; geo.computeBoundingBox(); const bb=geo.boundingBox, H=Math.max(.001,bb.max.y-bb.min.y); const uB={value:new THREE.Vector2(bb.min.y,1/H)}; m.onBeforeCompile=sh=>{ sh.uniforms.uDirt=DIRT; sh.uniforms.uB=uB; sh.uniforms.uWetM=WETM;
  sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vMP;').replace('#include <begin_vertex>','#include <begin_vertex>\nvMP=position;');
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform float uDirt; uniform float uWetM; uniform vec2 uB; varying vec3 vMP; float gMud=0.0; float mh(vec3 p){ return fract(sin(dot(floor(p),vec3(12.9898,78.233,37.719)))*43758.5453); } float mn(vec3 p){ vec3 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f); return mix(mix(mix(mh(i),mh(i+vec3(1,0,0)),f.x),mix(mh(i+vec3(0,1,0)),mh(i+vec3(1,1,0)),f.x),f.y),mix(mix(mh(i+vec3(0,0,1)),mh(i+vec3(1,0,1)),f.x),mix(mh(i+vec3(0,1,1)),mh(i+vec3(1,1,1)),f.x),f.y),f.z); }')
   .replace('#include <map_fragment>','#include <map_fragment>\n{ vec3 q=vMP*uB.y; float h=(vMP.y-uB.x)*uB.y; float n=mn(q*9.0)*.6+mn(q*27.0)*.4; float lvl=uDirt*.62; float k=smoothstep(lvl+.04,lvl-.16,h+(n-.5)*.22)*smoothstep(0.0,.12,uDirt); float sp=smoothstep(.83-uDirt*.12,.9-uDirt*.12,mn(q*55.0))*uDirt*.85*step(h,.75); k=clamp(max(k,sp),0.0,.92); gMud=k; diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.20,.14,.08)*(.75+n*.5)*(1.0-.38*uWetM),k); }')
   .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(mix(roughnessFactor,1.0,uDirt*.8),.18,gMud*uWetM);'); }; m.needsUpdate=true; }
const VBASE=/github\.io$/.test(location.hostname)?'veh/':'https://ilgabbah-ux.github.io/4x4-camp/veh/'; const EMBASE=VBASE.replace('veh/','');
async function loadVModel(name){ const M=VMOD[name]; if(!M||M.root||M.loading) return; M.loading=true;
  try{ const buf=await (await fetch(VBASE+name+'.glb')).arrayBuffer(); const g=await new GLTFLoader().parseAsync(buf,''); let body=g.scene.getObjectByName('V_BODY'); if(!body) body=g.scene;
    const tr=new THREE.Group(); tr.rotation.y=Math.PI/2; tr.add(body); body.position.set(0,0,0); body.traverse(o=>{ if(o.isMesh){ o.castShadow=true; o.receiveShadow=true; if(o.material){ o.material.envMapIntensity=1.15; if(name==='gabbah_terrano'||name==='terrano_nero'){ o.material.color.setScalar(.6); o.material.envMapIntensity=.75; } /* il nero resta nero anche sotto il cielo chiaro */ mudPatch(o.material,o.geometry); } } });
    if(M.glass){ const [yb,yt,xb0,xb1,wb,xt0,xt1,wt]=M.glass, P=[[xb1,yb,-wb],[xb1,yb,wb],[xb0,yb,wb],[xb0,yb,-wb],[xt1,yt,-wt],[xt1,yt,wt],[xt0,yt,wt],[xt0,yt,-wt]], F=[[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]], pos=[];
      for(const f of F){ const [a,b,c,d]=f.map(i=>P[i]); pos.push(...a,...b,...c,...a,...c,...d); }
      const gg=new THREE.BufferGeometry(); gg.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); gg.computeVertexNormals();
      const gl=new THREE.Mesh(gg,new THREE.MeshStandardMaterial({color:0x0b0f13,roughness:.15,metalness:0,transparent:true,opacity:.6,side:THREE.DoubleSide,depthWrite:false,envMapIntensity:.35})); gl.renderOrder=2; gl.userData.glass=1; body.add(gl); }
    tr.visible=false; car.add(tr); M.root=tr; if(name==='pajero_sport'){ const c=modelCarClone(name); if(c){ while(pur.children.length) pur.remove(pur.children[0]); pur.add(c); } } applyUpgrades(); placeFriendCars(); }
  catch(e){ console.warn('modello',name,e); errLog('modello '+name+' non caricato: '+(e&&e.message||e),'loadVModel'); M.fail=true; } M.loading=false; }
// copia di un mezzo (per gli amici al campo e per Purcello che ti tira fuori): origine come la macchina del giocatore
function modelCarClone(name){ const M=VMOD[name]; if(!M||!M.root||!SPG) return null; const g=new THREE.Group(); const b=M.root.clone(true); b.children.filter(o=>o.userData.stk).forEach(o=>b.remove(o)); /* gli adesivi sono solo sul mezzo del giocatore */ b.visible=true; { const sk=b.getObjectByName('V_SNORKEL'); if(sk) sk.visible=true; } b.scale.setScalar(M.k);
  b.position.set(0,(heroWY??(MOUNTY-LN+.198))-M.cz*M.k,M.dz); g.add(b);
  const wr=M.rw; for(let i=0;i<4;i++){ const w=makeWheel(i%2===1,M.rim); w.scale.set(TIRE_W,wr,wr); w.position.set((i%2?1:-1)*M.wx*M.k,MOUNTY-LN+.198-(.41-wr),(i<2?-M.xf:-M.xr)*M.k+M.dz); w.castShadow=true; g.add(w); }
  g.traverse(o=>{ if(o.isMesh) o.castShadow=true; }); return g; }
function spareGeo(src){ const C=new V(0,.15,.04), P=src.attributes.position, I=src.index, keep=[]; const nT=I?I.count/3:P.count/3, id=t=>I?I.getX(t):t;
  const ok=j=>{ const x=P.getX(j), y=P.getY(j), z=P.getZ(j); return x<-1.84&&Math.hypot(y-C.y,z-C.z)<.41; };
  for(let t=0;t<nT;t++){ const a=id(t*3),b=id(t*3+1),c=id(t*3+2); if(ok(a)&&ok(b)&&ok(c)) keep.push(a,b,c); }
  const out=new THREE.BufferGeometry(); for(const name of ['position','normal','uv']){ const A=src.attributes[name]; if(!A) continue; const k=A.itemSize, arr=new Float32Array(keep.length*k); keep.forEach((j,q)=>{ for(let c=0;c<k;c++) arr[q*k+c]=A.array[j*k+c]; }); out.setAttribute(name,new THREE.BufferAttribute(arr,k)); }
  let xa=1e9,xb=-1e9; const p=out.attributes.position; for(let j=0;j<p.count;j++){ xa=Math.min(xa,p.getX(j)); xb=Math.max(xb,p.getX(j)); }
  out.translate(-(xa+xb)/2,-C.y,-C.z); return out; }
// ruota ricavata dal modello: trova l'asse vero (cerchio sul battistrada), tiene la metà bassa intera e la duplica girata di 180°, così gira tonda senza sfarfallare
function fixWheel(g){ g=g.index?g.toNonIndexed():g; const P=g.attributes.position, n=P.count;
  let ys=[],zs=[]; for(let i=0;i<n;i++){ ys.push(P.getY(i)); zs.push(P.getZ(i)); }
  let cy=(Math.min(...ys)+Math.max(...ys))/2, cz=(Math.min(...zs)+Math.max(...zs))/2, r=0;
  for(let it=0;it<3;it++){ const d=ys.map((y,i)=>Math.hypot(y-cy,zs[i]-cz)); const dm=Math.max(...d); const sel=[]; for(let i=0;i<n;i++) if(d[i]>dm*.86&&ys[i]<cy+dm*.2) sel.push(i);
    // cerchio ai minimi quadrati (Kasa)
    let Sx=0,Sy=0,Sxx=0,Syy=0,Sxy=0,Sxxx=0,Syyy=0,Sxyy=0,Sxxy=0; const N=sel.length; for(const i of sel){ const x=zs[i],y=ys[i]; Sx+=x;Sy+=y;Sxx+=x*x;Syy+=y*y;Sxy+=x*y;Sxxx+=x*x*x;Syyy+=y*y*y;Sxyy+=x*y*y;Sxxy+=x*x*y; }
    const A=N*Sxx-Sx*Sx, B=N*Sxy-Sx*Sy, C=N*Syy-Sy*Sy, D=.5*(N*Sxyy-Sx*Syy+N*Sxxx-Sx*Sxx), E=.5*(N*Sxxy-Sy*Sxx+N*Syyy-Sy*Syy), den=A*C-B*B; if(!N||Math.abs(den)<1e-12) break;
    cz=(D*C-B*E)/den; cy=(A*E-B*D)/den; r=Math.sqrt((Sxx-2*cz*Sx+N*cz*cz+Syy-2*cy*Sy+N*cy*cy)/N); }
  const cx=(()=>{ let a=1e9,b=-1e9; for(let i=0;i<n;i++){ const x=P.getX(i); a=Math.min(a,x); b=Math.max(b,x); } return (a+b)/2; })();
  g.translate(-cx,-cy,-cz);
  const keep=[]; const pos=g.attributes.position; for(let t=0;t<n;t+=3){ if(pos.getY(t)<=.01&&pos.getY(t+1)<=.01&&pos.getY(t+2)<=.01) keep.push(t); }
  const out=new THREE.BufferGeometry(); for(const name of Object.keys(g.attributes)){ const a=g.attributes[name], k=a.itemSize, arr=new Float32Array(keep.length*3*k*2); let o=0;
    for(const pass of [0,1]) for(const t of keep) for(let j=0;j<3;j++){ for(let c=0;c<k;c++){ let v=a.array[(t+j)*k+c]; if(pass&&(name==='position'||name==='normal')&&c>0) v=-v; arr[o++]=v; } }
    out.setAttribute(name,new THREE.BufferAttribute(arr,k)); }
  out.userData.r=r; return out; }
// fari: due spot davanti, più la barra LED sul tetto se montata; alone visibile sui fanali
const lights={L:[],glow:[]};
for(const sx of [-.62,.62]){ const s=new THREE.SpotLight(0xfff1d6,0,70,.42,.55,1.2); s.position.set(sx*1.06,.2,-2.36); s.target.position.set(sx*1.6,-1.2,-24); car.add(s,s.target); lights.L.push(s);
  const gl=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:0xfff3dc,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true})); gl.scale.set(.7,.7,.7); gl.position.set(sx*1.06,.2,-2.34); gl.visible=false; car.add(gl); lights.glow.push(gl); }
const beamMat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,uniforms:{k:{value:0}},
  vertexShader:'varying float vL; varying vec3 vN,vV; void main(){ vL=uv.y; vec4 mv=modelViewMatrix*vec4(position,1.); vN=normalize(normalMatrix*normal); vV=normalize(-mv.xyz); gl_Position=projectionMatrix*mv; }',
  fragmentShader:'uniform float k; varying float vL; varying vec3 vN,vV; void main(){ float e=pow(abs(dot(vN,vV)),1.6); float a=pow(vL,1.7)*e*k*.22; gl_FragColor=vec4(vec3(1.,.95,.84)*a,a); }'});
for(const sx of [-.62,.62]){ const cg=new THREE.CylinderGeometry(.08,2.6,16,20,1,true); cg.translate(0,-8,0); cg.rotateX(Math.PI/2); cg.rotateX(-.07); const b=new THREE.Mesh(cg,beamMat); b.position.set(sx*1.06,.2,-2.4); b.visible=false; b.renderOrder=3; car.add(b); lights.beam=(lights.beam||[]).concat(b); }
const ledBar=new THREE.SpotLight(0xf4f7ff,0,95,.75,.6,1.1); ledBar.position.set(0,1.36,-.48); ledBar.target.position.set(0,-2,-26); car.add(ledBar,ledBar.target);
const moonFill=new THREE.PointLight(0xa8bcff,0,14,1.4); moonFill.position.set(0,3.6,3.8); car.add(moonFill); /* di notte una luce fredda di luna sul fuoristrada: altrimenti il nero sparisce nel buio */
const ledMesh=new THREE.Mesh(new THREE.BoxGeometry(1.3,.08,.1),new THREE.MeshStandardMaterial({color:0x222222,emissive:0xffffff,emissiveIntensity:0,roughness:.4})); ledMesh.position.set(0,1.36,-.46); ledMesh.visible=false; car.add(ledMesh);
// verricello sul paraurti e snorkel sul montante
const winchMesh=new THREE.Group(); { const dk=new THREE.MeshStandardMaterial({color:0x1d1d1d,roughness:.5,metalness:.5}); const drum=new THREE.Mesh(new THREE.CylinderGeometry(.11,.11,.5,14).rotateZ(Math.PI/2),dk); const mot=new THREE.Mesh(new THREE.CylinderGeometry(.09,.09,.2,12).rotateZ(Math.PI/2),new THREE.MeshStandardMaterial({color:0xb02a20,roughness:.4,metalness:.4})); mot.position.x=.35;
  const fair=new THREE.Mesh(new THREE.BoxGeometry(.22,.07,.04),new THREE.MeshStandardMaterial({color:0xaab0b4,metalness:.8,roughness:.3})); fair.position.z=-.12; const hk=new THREE.Mesh(new THREE.TorusGeometry(.05,.015,5,10),new THREE.MeshStandardMaterial({color:0xe0483a})); hk.position.set(0,-.05,-.16); winchMesh.add(drum,mot,fair,hk); }
winchMesh.position.set(0,-.66,-2.44); car.add(winchMesh); winchMesh.visible=false;
const snorkMesh=new THREE.Group(); { const m=new THREE.MeshStandardMaterial({color:0x151515,roughness:.6}); const tube=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(.97,-.45,-1.7),new THREE.Vector3(.99,-.1,-1.25),new THREE.Vector3(.97,.25,-.82),new THREE.Vector3(.92,.42,-.72)]),12,.055,8),m); const head=new THREE.Mesh(new THREE.BoxGeometry(.14,.16,.22),m); head.position.set(.92,.48,-.75); snorkMesh.add(tube,head); }
car.add(snorkMesh); snorkMesh.visible=false;
// maggiolina sul tetto: guscio a cuneo che si apre dal davanti, telo sotto
const rtt=new THREE.Group(); rtt.position.set(0,1.32,.5); car.add(rtt); rtt.visible=false;
{ const shell=new THREE.MeshStandardMaterial({color:0x2a2c2e,roughness:.45,metalness:.2});
  const base=new THREE.Mesh(new THREE.BoxGeometry(1.4,.14,1.62),shell); base.position.y=.07; base.castShadow=true; rtt.add(base);
  const lidP=new THREE.Group(); lidP.position.set(0,.14,.81); rtt.add(lidP);
  const lid=new THREE.Mesh(new THREE.BoxGeometry(1.42,.1,1.64),shell); lid.position.set(0,.05,-.82); lid.castShadow=true; lidP.add(lid);
  // telo: due triangoli ai lati e il rettangolo davanti, alto 1 al muso e 0 sul retro (si scala in altezza)
  const W=.68, Lz=1.6, z0=.8, z1=z0-Lz; const P=[-W,0,z0, -W,0,z1, -W,1,z1,  W,0,z0, W,1,z1, W,0,z1,  -W,0,z1, W,0,z1, W,1,z1,  -W,0,z1, W,1,z1, -W,1,z1];
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(P,3)); g.computeVertexNormals();
  const tela=new THREE.Mesh(g,new THREE.MeshStandardMaterial({color:0x6b7a4a,roughness:.9,side:THREE.DoubleSide})); tela.position.y=.14; tela.scale.y=.001; rtt.add(tela);
  rtt.userData={lidP,tela}; }
// fuoristrada blu di Purcello, copia di quello del giocatore
const pur=new THREE.Group(); pur.visible=false; scene.add(pur);
function makePurcello(src){ const c=src.clone(true); c.position.y=-COMY; c.traverse(o=>{ if(o.isMesh){ o.castShadow=true; if(o.material&&o.material.name==='MAT_body'){ o.material=o.material.clone(); o.material.color.set(0x1f4f6a); } } }); pur.add(c); }
const strop=new THREE.Mesh(new THREE.TubeGeometry(new THREE.LineCurve3(new THREE.Vector3(),new THREE.Vector3(0,0,1)),1,.035,6),new THREE.MeshStandardMaterial({color:0xf2c12e,roughness:.6})); strop.visible=false; scene.add(strop);
const cable=new THREE.Mesh(new THREE.TubeGeometry(new THREE.LineCurve3(new THREE.Vector3(),new THREE.Vector3(0,0,1)),1,.02,5),new THREE.MeshStandardMaterial({color:0x9aa1a6,metalness:.8,roughness:.35})); cable.visible=false; scene.add(cable);
const strap=new THREE.Mesh(new THREE.TorusGeometry(.32,.05,6,18),new THREE.MeshStandardMaterial({color:0xe0483a,roughness:.7})); strap.rotation.x=Math.PI/2; strap.visible=false; scene.add(strap);
/* ---------- Fisica ---------- */
const V=THREE.Vector3;
