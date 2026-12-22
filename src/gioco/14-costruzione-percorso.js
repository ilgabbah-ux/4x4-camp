function buildWorld(id){ try{ garScene(false); }catch(e){}
  WGEN++; GLAMPS.length=0; disposeWorld(); setTrack(id); builtTrack=id; if(RAP&&RAP.ok) rapBuildWorld(); const neve=TR.theme==='neve';
  const RT=rng(11+id.length);
  // terreno
  { const cols=[]; { const far=save.q==='bassa'?70:230; for(let d=-330;d<-far;d+=20) cols.push(d); for(let d=-far;d<-70;d+=10) cols.push(d); } for(let d=-70;d<-10;d+=2.5) cols.push(d); { const dc=save.q==='alta'?.28:save.q==='media'?.34:.4; for(let d=-10;d<=10+1e-6;d+=dc) cols.push(+d.toFixed(2)); } for(let d=12.5;d<=70;d+=2.5) cols.push(d); { const far=save.q==='bassa'?70:230; for(let d=80;d<=far;d+=10) cols.push(d); for(let d=far+20;d<=330;d+=20) cols.push(d); }
    const rows=[]; for(let s=-200;s<-40;s+=10) rows.push(s); { const ds=save.q==='alta'?.3:save.q==='media'?.38:.5; for(let s=-40;s<=LEN+80;s+=ds) rows.push(+s.toFixed(3)); } for(let s=LEN+84;s<=LEN+330;s+=8) rows.push(s);
    const nc=cols.length, nr=rows.length, swA=new Float32Array(nc*nr*4), wtA=new Float32Array(nc*nr*2), pos=new Float32Array(nc*nr*3), col=new Float32Array(nc*nr*3), uv=new Float32Array(nc*nr*2);
    const TH=TR.theme, alp=TH==='alpino', WOOD=TR.theme!=='neve'&&!TR.flat&&(TH==='bosco'||TH==='castagni'), WOODC=TH==='castagni'?[.2,.26,.11]:[.19,.29,.13];
    const C=neve?{terra:[.62,.62,.64],neve:[.86,.89,.95],ghiaccio:[.55,.68,.8],roccia:[.5,.5,.52],erba:[.9,.93,.98],rut:[.5,.48,.47],dry:[.8,.85,.93],cliff:[.34,.35,.38]}
      :alp?{terra:[.55,.52,.47],ghiaia:[.6,.58,.54],roccia:[.5,.49,.47],neve:[.9,.92,.96],ghiaccio:[.62,.76,.86],galleria:[.26,.25,.24],erba:[.36,.41,.2],rut:[.47,.44,.4],dry:[.5,.46,.3],cliff:[.47,.43,.38],fango:[.3,.24,.18]}
      :TH==='militare'?{terra:[.66,.5,.32],sabbia:[.86,.64,.38],fango:[.3,.22,.13],fangoProf:[.22,.15,.08],roccia:[.55,.52,.46],erba:[.5,.49,.28],rut:[.45,.36,.24],dry:[.62,.57,.36],cliff:[.5,.46,.38]}
      :TH==='castagni'?{terra:[.52,.4,.27],fango:[.28,.19,.11],fangoProf:[.2,.13,.07],roccia:[.68,.66,.62],erba:[.27,.35,.14],rut:[.4,.3,.19],dry:[.45,.31,.16],cliff:[.5,.45,.38]}
      :{terra:[.56,.44,.29],fango:[.29,.2,.12],fangoProf:[.2,.13,.07],roccia:[.5,.47,.42],erba:[.3,.42,.17],rut:[.42,.31,.19],dry:[.47,.46,.24],cliff:[.44,.42,.38],sabbia:[.75,.66,.48],ghiaia:[.6,.58,.54]};
    let i=0;
    for(const s of rows){ const cx=CX(s), ob=OBB.get(Math.floor(s/4)); for(const d of cols){ const x=cx+d, z=-s; let y=baseH(x,z); if(ob&&Math.abs(d)<HALF+2) y=obsAdj(x,z,y,false); pos[i*3]=x; pos[i*3+1]=y; pos[i*3+2]=z; { let ux=x, uz=z; if(Math.abs(d)>3.5){ const e=1, gx=(baseH(x+e,z)-baseH(x-e,z))/(2*e), gz=(baseH(x,z+e)-baseH(x,z-e))/(2*e), g=Math.hypot(gx,gz); if(g>.35){ const k=sstep(.35,.9,g)*y/g; ux+=gx*k; uz+=gz*k; } } uv[i*2]=ux/2.5; uv[i*2+1]=uz/2.5; }
        const ad=Math.abs(d), n=fbm(x*.35,z*.35), n2=vnoise(x*1.7,z*1.7), nj=fbm(x*.22+7,z*.22-3);
        const zt=zoneAt(s+(nj-.5)*9).t, mud=isMud(zt);
        const onT=1-sstep(HALF-.6,HALF+1.6+(mud?1.2:0),ad+(nj-.5)*2.2);
        let tc=(C[zt==='acqua'?'terra':zt]||C.terra).slice(); const rutk=Math.exp(-Math.pow((ad-.85)/.32,2));
        if(!mud&&zt!=='ghiaccio'&&zt!=='galleria'&&zt!=='neve'&&rutk>.5) tc=C.rut.slice();
        if(mud){ const mp=sstep(.38,.62,fbm(x*.55,z*.55)+rutk*.35+(zt==='fangoProf'?.25:0)); tc=tc.map((v,j)=>lerp(lerp(C.terra[j],v,.55),v*(.8+.2*n2),mp)); }
        let gc=(n>.55?C.dry:C.erba).slice(); if(zt==='galleria') gc=[.3,.28,.26];
        let fldP=0; if(TR.flat&&ad>40){ /* pianura: campi coltivati a riquadri (arato, grano, mais, prato) oltre il bosco */ const fx=Math.floor((x+1000)/70), fz=Math.floor((z+1000)/90), hsh=(Math.sin(fx*12.9898+fz*78.233)*43758.5453)%1, ty=Math.floor(Math.abs(hsh)*4), rw=.93+.07*Math.sin((ty%2?x:z)*1.6);
          const FC=[[.42,.33,.22],[.72,.62,.36],[.36,.48,.2],[.42,.55,.26]][ty]; const k=sstep(40,52,ad); gc=gc.map((v,j)=>lerp(v,FC[j]*rw*(.94+.12*n2),k)); fldP=ty<2?k:0; }
        if(neve&&inFord(s,4)) gc=C.dry;
        if(alp&&s>LEN*(TR.id==='sommelier'?.4:.45)&&n>(TR.id==='sommelier'?.5:.58)) gc=[.9,.92,.96];
        if(alp&&s>LEN*.35) gc=gc.map((v,j)=>lerp(v,C.cliff[j],sstep(LEN*.35,LEN*.7,s)*.6));
        // pendii ripidi: roccia nuda
        let clf=0; if(ad>5){ const e=1.2, sl=Math.hypot(baseH(x+e,z)-baseH(x-e,z),baseH(x,z+e)-baseH(x,z-e))/(2*e); let k=sstep(.6,1.1,sl+(n-.5)*.4); if(WOOD&&ad>26){ const fk=sstep(26,64,ad); k*=1-fk*(1-sstep(1.5,2.3,sl))*(.72+.28*sstep(.5,.7,fbm(x*.045+9,z*.045-3))); const mc=WOODC, mv=.78+fbm(x*.06-5,z*.06+7)*.5; gc=gc.map((v,j)=>lerp(v,mc[j]*mv,fk*.55)); } /* nei boschi i pendii lontani sono macchia e prato con qualche affioramento: niente muraglie grigie sullo sfondo */ clf=k; gc=gc.map((v,j)=>lerp(v,C.cliff[j],k)); }
        if(mud&&ad<HALF+4.5){ const sp=sstep(.55,.75,vnoise(x*.9,z*.9))*(1-sstep(HALF,HALF+4.5,ad)); gc=gc.map((v,j)=>lerp(v,C.fango?C.fango[j]:C.terra[j],sp*.8)); }
        wtA[i*2+1]=sstep(.46,.6,fbm(x*.09+31,z*.09-17))*sstep(HALF+.4,HALF+2.5,ad);
        { const f=inFord(s,7); if(f&&!neve){ const wet=sstep(f[0]-7,f[0]-1,s)*sstep(f[1]+7,f[1]+1,s); wtA[i*2]=sstep(f[0]-3,f[0]-.5,s)*sstep(f[1]+3,f[1]+.5,s)*(1-sstep(HALF+2,HALF+6,ad)); gc=gc.map((v,j)=>lerp(v,[.33,.3,.22][j]*(.85+n2*.3),wet*.75)); tc=tc.map((v,j)=>lerp(v,[.36,.31,.24][j],wet*.6)); } }
        let c=[lerp(gc[0],tc[0],onT),lerp(gc[1],tc[1],onT),lerp(gc[2],tc[2],onT)];
        if(ad<HALF+2){ const L=ROCKB.get(Math.floor(s/4)); if(L){ let k=0; for(const b of L){ const dd=Math.hypot(x-b.x,z-b.z)/b.r; if(dd<1.9) k=Math.max(k,1-sstep(1,1.9,dd)); } if(k>0) c=c.map(v=>v*(1-.38*k)); } }
        let v=(.84+n2*.3)*1.18; const odl=y-baseH(x,z); if(ad<HALF+3){ const HH=(xx,zz)=>{ const b=baseH(xx,zz); return ob?obsAdj(xx,zz,b,false):b; }, ha=HH(x,z-.7), hb=HH(x,z+.7), hl=HH(x-.7,z), hr=HH(x+.7,z), sl=(ha-hb)/1.4, sx=(hr-hl)/1.4, cu=(ha+hb+hl+hr-4*y)/.49; v*=clamp(1-sl*2.1+sx*.8-cu*.55,.32,1.5); if(odl<-.04) v*=1-.45*Math.min(1,-odl/.45); else if(odl>.04) v*=1+.15*Math.min(1,odl/.4); }
        col[i*3]=c[0]*v; col[i*3+1]=c[1]*v; col[i*3+2]=c[2]*v;
        { // pesi delle texture vere: 0 terra/sabbia/neve, 1 fango, 2 sassi, 3 prato (o neve)
          const rd=[0,0,0,0]; if(mud) rd[1]=1; else if(zt==='roccia'||zt==='galleria'||(zt==='ghiaia'&&TR.theme!=='alpino')) rd[2]=1; else rd[0]=1; /* in alta quota il ghiaione è ghiaia vera (foto nuova), non lastre */
          if(mud){ const mp=sstep(.3,.6,fbm(x*.55,z*.55)+rutk*.4+(zt==='fangoProf'?.3:0)); rd[1]=mp; rd[0]=1-mp; }
          if(Math.abs(odl)>.05&&ad<HALF+1.5){ const k=Math.min(1,Math.abs(odl)/.2); const tg=odl<0?1:2; for(let q=0;q<4;q++) rd[q]=lerp(rd[q],q===tg?1:0,k); }
          const snowHi=alp&&s>LEN*(TR.id==='sommelier'?.4:.45)&&n>(TR.id==='sommelier'?.5:.58);
          const off=zt==='galleria'?[0,0,1,0]:[0,0,clf,1-clf]; if(fldP>0){ off[0]=fldP; off[3]=(1-clf)*(1-fldP); } if(snowHi){ off[3]=0; off[0]=0; off[2]=clf; off[3]=1-clf; }
          if(mud&&ad<HALF+4.5){ const sp=sstep(.55,.75,vnoise(x*.9,z*.9))*(1-sstep(HALF,HALF+4.5,ad)); off[1]=sp*.8; off[3]*=1-sp*.8; }
          for(let q=0;q<4;q++) swA[i*4+q]=lerp(off[q],rd[q],onT); }
        i++; } }
    { /* buche e cunette si vedono: il fondo delle conche si scurisce e si bagna di fango, le creste schiariscono (occlusione finta dalla curvatura) */
      const c0=cols.findIndex(d=>d>=-(HALF+3)), c1=cols.findIndex(d=>d>HALF+3); const Y=i2=>pos[i2*3+1];
      for(let r=3;r<nr-3;r++){ if(rows[r]<-5||rows[r]>LEN+60) continue; for(let c=Math.max(3,c0);c<Math.min(nc-3,c1);c++){ const k=r*nc+c, avg=(Y(k-3)+Y(k+3)+Y(k-3*nc)+Y(k+3*nc)+Y(k-2)+Y(k+2)+Y(k-2*nc)+Y(k+2*nc))*.125, cav=Y(k)-avg;
        if(Math.abs(cav)<.02) continue; const ao=clamp(1+cav*(cav<0?2.6:1.5),.35,1.25); col[k*3]*=ao; col[k*3+1]*=ao; col[k*3+2]*=ao;
        if(cav<-.1&&!neve){ const w=clamp((-cav-.1)/.25,0,1)*.75; for(let q=0;q<4;q++) swA[k*4+q]=lerp(swA[k*4+q],q===1?1:0,w); } } } }
    const idx=[]; for(let r=0;r<nr-1;r++) for(let c=0;c<nc-1;c++){ const a=r*nc+c,b=a+1,d2=a+nc,e=d2+1; idx.push(a,b,d2,b,e,d2); }
    const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.BufferAttribute(pos,3)); g.setAttribute('color',new THREE.BufferAttribute(col,3)); g.setAttribute('uv',new THREE.BufferAttribute(uv,2)); g.setAttribute('sw',new THREE.BufferAttribute(swA,4)); g.setAttribute('wt',new THREE.BufferAttribute(wtA,2)); g.setIndex(idx); g.computeVertexNormals();
    { /* normali e colori "lisciati" sulla maglia: da lontano il terreno usa questi, cosi' pietraie e pendii non fanno piu' la grana a quadretti (ogni cella illuminata in modo diverso) */ const K=2, blur=(src)=>{ const tmp=new Float32Array(src.length), dst=new Float32Array(src.length); for(let r=0;r<nr;r++) for(let c=0;c<nc;c++){ let x=0,y=0,z=0,n=0; for(let d=-K;d<=K;d++){ const cc=c+d; if(cc<0||cc>=nc) continue; const i=(r*nc+cc)*3; x+=src[i]; y+=src[i+1]; z+=src[i+2]; n++; } const o=(r*nc+c)*3; tmp[o]=x/n; tmp[o+1]=y/n; tmp[o+2]=z/n; } for(let r=0;r<nr;r++) for(let c=0;c<nc;c++){ let x=0,y=0,z=0,n=0; for(let d=-K;d<=K;d++){ const rr=r+d; if(rr<0||rr>=nr) continue; const i=(rr*nc+c)*3; x+=tmp[i]; y+=tmp[i+1]; z+=tmp[i+2]; n++; } const o=(r*nc+c)*3; dst[o]=x/n; dst[o+1]=y/n; dst[o+2]=z/n; } return dst; }; g.setAttribute('nS',new THREE.BufferAttribute(blur(g.attributes.normal.array),3)); g.setAttribute('cS',new THREE.BufferAttribute(blur(col),3)); }
    const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({vertexColors:true,map:groundMap,roughness:neve?.8:.96,metalness:0,envMapIntensity:.55}));
    { const N0n=TR.theme==='militare'?'sabbia':neve?'neve':TR.theme==='alpino'?'ghiaia2':'terra', N3n=neve?'neve':'erba';
      const T0=tex('t_'+N0n), T1=tex('t_fango'), T2=tex('t_sassi'), T3=tex('t_'+N3n);
      /* rilievo vero delle foto (normal map): solo con qualità media/alta, il telefono lento resta col rilievo leggero di prima */
      const NRM=save.q!=='bassa', nT=n=>{ const t=tex('n_'+n); t.colorSpace=THREE.NoColorSpace; return t; }, NK={terra:.8,sabbia:.6,neve:.35,ghiaia2:.7,fango:.9,sassi:1.15,erba:.55};
      const NN=NRM?[nT(N0n),nT('fango'),nT('sassi'),nT(N3n)]:[null,null,null,null]; const uNrm={value:0};
      if(NRM){ const chk=()=>{ if(NN.every(t=>t.userData.ok||(t.image&&t.image.width))) uNrm.value=1; else setTimeout(chk,400); }; chk(); }
      const SB=(TR.theme==='bosco'||TR.theme==='castagni')?1:0;
      terrU={uDbg:DBGT,uT5:{value:SB?tex('t_sottobosco'):null},uT6:{value:neve?null:tex('t_roccia_bagnata')},uSB:{value:SB},uN0:{value:NN[0]},uN1:{value:NN[1]},uN2:{value:NN[2]},uN3:{value:NN[3]},uNrm,uNK:{value:new THREE.Vector4(NK[N0n],NK.fango,NK.sassi,NK[N3n])},uBump:{value:neve?.25:.9},uO:UORG,uT4:{value:tex('t_parete')},uT0:{value:T0},uT1:{value:T1},uT2:{value:T2},uT3:{value:T3},uReady:{value:[T0,T1,T2,T3].every(t=>t.userData.ok)?1:0}};
      m.material.onBeforeCompile=sh=>{ Object.assign(sh.uniforms,terrU);
      sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 sw; attribute vec2 wt; attribute vec3 nS; attribute vec3 cS; uniform vec3 uO; varying vec2 vWT; varying vec4 vSW; varying vec3 vWP; varying vec3 vWN; varying vec4 vA,vB,vC,vD,vF; varying vec2 vE; varying float vDist;').replace('#include <color_vertex>','#include <color_vertex>\n float fSm=smoothstep(8.,28.,length((modelMatrix*vec4(position,1.0)).xyz-cameraPosition))*.9*step(.01,dot(nS,nS));\n#ifdef USE_COLOR\n vColor.rgb=mix(vColor.rgb,cS,fSm);\n#endif\n').replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\n objectNormal=normalize(mix(objectNormal,nS,fSm));').replace('#include <project_vertex>','#include <project_vertex>\n vSW=sw; vWT=wt; vec3 wp=(modelMatrix*vec4(transformed,1.0)).xyz; vWP=wp; vWN=normalize(mat3(modelMatrix)*objectNormal);\n vA=vec4(wp.xz/3.2-floor(uO.xz/3.2), wp.xz/2.6-floor(uO.xz/2.6)+vec2(.37,.11)); vB=vec4(wp.xz/4.0-floor(uO.xz/4.0), wp.xz/3.0-floor(uO.xz/3.0)); vC=vec4(wp.zy/4.0-floor(uO.zy/4.0), wp.xy/4.0-floor(uO.xy/4.0)); vD=vec4(wp.xz/2.5-floor(uO.xz/2.5), wp.zy/2.5-floor(uO.zy/2.5)); vE=wp.xy/2.5-floor(uO.xy/2.5); vF=vec4(wp.zy/37.0-floor(uO.zy/37.0), wp.xy/37.0-floor(uO.xy/37.0)); vDist=length(wp-cameraPosition);');
      sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D uT0,uT1,uT2,uT3,uT4,uT5,uT6,uN0,uN1,uN2,uN3; uniform float uSB; varying vec2 vWT; uniform float uReady; uniform float uDbg; uniform float uBump; uniform float uNrm; uniform vec4 uNK; varying vec4 vSW; varying vec3 vWP; varying vec3 vWN; varying vec4 vA,vB,vC,vD,vF; varying vec2 vE; varying float vDist; float gH=0.;\n#if __VERSION__ >= 300\n#define TG(s,uv,dx,dy) textureGrad(s,uv,dx,dy)\n#else\n#define TG(s,uv,dx,dy) texture2D(s,uv)\n#endif\n').replace('#include <map_fragment>',`
        /* le pendenze delle coordinate si calcolano QUI, fuori dagli if: dentro un ramo su molti telefoni sono indefinite e la roccia veniva a quadretti bianchi e neri */
        vec2 dCx=dFdx(vC.xy), dCy=dFdy(vC.xy), dC2x=dFdx(vC.zw), dC2y=dFdy(vC.zw), dVx=dFdx(vF.xy), dVy=dFdy(vF.xy), dV2x=dFdx(vF.zw), dV2y=dFdy(vF.zw), dBx=dFdx(vB.xy), dBy=dFdy(vB.xy), dB2x=dFdx(vB.zw), dB2y=dFdy(vB.zw), dAx=dFdx(vA.xy), dAy=dFdy(vA.xy), dA2x=dFdx(vA.zw), dA2y=dFdy(vA.zw);
        vec3 bw=pow(abs(normalize(vWN)),vec3(4.0)); bw/=bw.x+bw.y+bw.z;
        vec3 t0=texture2D(uT0,vA.xy).rgb, t1=texture2D(uT1,vA.zw).rgb, t3=texture2D(uT3,vB.xy).rgb;
        vec4 w=max(vSW,vec4(0.)); float ws=w.x+w.y+w.z+w.w+1e-4; w/=ws;
        vec3 t2=texture2D(uT2,vB.zw).rgb;
        if(w.z>.01&&bw.x+bw.z>.03){ float fr=smoothstep(30.,140.,vDist); vec3 rkX=TG(uT4,vC.xy,dCx,dCy).rgb, rkZ=TG(uT4,vC.zw,dC2x,dC2y).rgb; if(fr>.01){ rkX=mix(rkX,TG(uT4,vF.xy,dVx,dVy).rgb,fr); rkZ=mix(rkZ,TG(uT4,vF.zw,dV2x,dV2y).rgb,fr); }
          rkX*=mix(.72,1.2,TG(uT2,vF.xy,dVx,dVy).g); rkZ*=mix(.72,1.2,TG(uT2,vF.zw,dV2x,dV2y).g); if(fr>.3){ float mk=mix(1.,mix(.62,1.22,TG(uT4,vF.xy*.23+vF.zw*.11,dVx*.23+dV2x*.11,dVy*.23+dV2y*.11).r),fr); rkX*=mk*vec3(1.03,1.,.95); rkZ*=mk*vec3(1.03,1.,.95); } t2=t2*bw.y+rkX*bw.x+rkZ*bw.z; } /* pareti di roccia solo dove servono: meno lavoro per la scheda grafica del telefono */
        if(uSB>.5&&vWT.y>.02&&w.w>.02) t3=mix(t3,TG(uT5,vB.xy,dBx,dBy).rgb*1.25,vWT.y*.9); /* lettiera di foglie a chiazze sotto gli alberi */
        vec3 tc=t0*w.x+t1*w.y+t2*w.z+t3*w.w;
        tc*=mix(.84,1.13,texture2D(uT2,vB.zw*.137+vec2(.31,.17)).g); /* chiazze larghe: la foto del fondo non si ripete a scacchi */
        if(vWT.x>.02) tc=mix(tc,TG(uT6,vB.zw,dB2x,dB2y).rgb*1.5,vWT.x*.85); /* roccia bagnata nel letto dei guadi */ gH=dot(tc,vec3(.3,.5,.2))*(w.x*.6+w.y*.8+w.z*1.4+w.w*.4);
        vec3 old=vec3(1.); if(uReady<.5) old=(texture2D(map,vD.xy).rgb*bw.y+texture2D(map,vD.zw).rgb*bw.x+texture2D(map,vE).rgb*bw.z);
        vec3 tint=mix(vec3(1.),clamp(vColor*1.9,0.,1.4),.45);
        diffuseColor.rgb=mix(diffuseColor.rgb*old, tc*tint*diffuse, uReady);`).replace('#include <color_fragment>','if(uReady<.5) diffuseColor.rgb*=vColor;').replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n if(uReady>.5){ vec3 sx=dFdx(-vViewPosition), sy=dFdy(-vViewPosition); float bx=dFdx(gH), by=dFdy(gH); /* derivate fuori dal ramo sulla distanza */ if(vDist<42.){ vec3 R1=cross(sy,normal), R2=cross(normal,sx); float fd=dot(sx,R1); vec3 gr=sign(fd)*(bx*R1+by*R2); { float gl=length(gr), gm=abs(fd)*1.6; if(gl>gm) gr*=gm/gl; } /* rilievo mai oltre la superficie: niente puntini nei punti visti di taglio */ float fp=max(length(sx),length(sy)); /* metri di terreno dentro un punto dello schermo: quando il rilievo diventa piu fine del punto va spento, se no di taglio e da lontano la roccia al sole esce a righe bianche e nere */ float kb=uBump*(1.-smoothstep(12.,42.,vDist))*(1.-smoothstep(.02,.07,fp))*(1.-uDbg); if(uNrm>.5){ float kf=(1.-smoothstep(12.,34.,vDist))*(1.-smoothstep(.05,.16,fp))*(1.-uDbg); vec2 nq=(TG(uN0,vA.xy,dAx,dAy).xy*2.-1.)*w.x*uNK.x+(TG(uN1,vA.zw,dA2x,dA2y).xy*2.-1.)*w.y*uNK.y+(TG(uN2,vB.zw,dB2x,dB2y).xy*2.-1.)*w.z*bw.y*uNK.z+(TG(uN3,vB.xy,dBx,dBy).xy*2.-1.)*w.w*uNK.w; normal=normalize(normal+(viewMatrix*vec4(nq.x,0.,nq.y,0.)).xyz*kf*1.25); normal=normalize(abs(fd)*normal-gr*kb*.35); } else normal=normalize(abs(fd)*normal-gr*kb); } }').replace('#include <aomap_fragment>','#include <aomap_fragment>\n if(uReady>.5){ float ao=smoothstep(.12,.55,gH); reflectedLight.indirectDiffuse*=mix(.55,1.05,ao); reflectedLight.directDiffuse*=mix(.75,1.0,ao); }'); }; }
    /* terreno a fette lungo il percorso: il telefono disegna solo i pezzi che la telecamera vede */
    { const TG=new THREE.Group(); const RW_=96, cA=cols.findIndex(d=>d>=-10.01), cB=cols.findIndex(d=>d>10.01), cL=Math.max(0,cols.findIndex(d=>d>=-70.01)), cR=cols.findIndex(d=>d>70.01), CB=[[0,cL],[cL,cA],[cA,cB],[cB,cR<0?nc-1:cR],[cR<0?nc-1:cR,nc-1]]; const P=g.attributes.position.array;
      for(let r0=0;r0<nr-1;r0+=RW_) for(const [c0,c1] of CB){ if(c1<=c0) continue; const r1=Math.min(nr-1,r0+RW_); const I=new (nr*nc>65535?Uint32Array:Uint16Array)((r1-r0)*(c1-c0)*6); let k=0; let mnx=1e9,mny=1e9,mnz=1e9,mxx=-1e9,mxy=-1e9,mxz=-1e9;
        for(let r=r0;r<r1;r++) for(let c=c0;c<c1;c++){ const a=r*nc+c,b=a+1,d2=a+nc,e=d2+1; I[k++]=a;I[k++]=b;I[k++]=d2;I[k++]=b;I[k++]=e;I[k++]=d2; }
        for(let r=r0;r<=r1;r++) for(let c=c0;c<=c1;c++){ const o=(r*nc+c)*3, x=P[o],y=P[o+1],z=P[o+2]; if(x<mnx)mnx=x; if(x>mxx)mxx=x; if(y<mny)mny=y; if(y>mxy)mxy=y; if(z<mnz)mnz=z; if(z>mxz)mxz=z; }
        const g2=new THREE.BufferGeometry(); for(const k2 of ['position','normal','color','uv','sw','wt','nS','cS']) if(g.attributes[k2]) g2.setAttribute(k2,g.attributes[k2]); g2.setIndex(new THREE.BufferAttribute(I,1));
        g2.boundingBox=new THREE.Box3(new V(mnx,mny,mnz),new V(mxx,mxy,mxz)); g2.boundingSphere=g2.boundingBox.getBoundingSphere(new THREE.Sphere());
        const mc=new THREE.Mesh(g2,m.material); mc.receiveShadow=true; TG.add(mc); }
      world.add(TG); window.__terrain=TG; } }
  // fango lucido e ghiaccio a specchio sopra le zone
  for(const z of ZONES){ if(!isMud(z.t)) continue;
    const ds=[]; for(let d=-HALF-.8;d<=HALF+.8;d+=.3) ds.push(d); const P=[], A=[], U=[]; let nr=0;
    for(let s=z.a-2;s<=z.b+2;s+=.5,nr++){ const cx=CX(s); for(const d of ds){ const x=cx+d, zz=-s, ad=Math.abs(d); const rutk=Math.exp(-Math.pow((ad-.85)/.35,2));
        const ed=sstep(z.a-2,z.a+3,s)*sstep(z.b+2,z.b-3,s)*(1-sstep(HALF-.8,HALF+.6,ad+(fbm(x*.4,zz*.4)-.5)*1.4));
        const wet=sstep(.42,.6,fbm(x*.45+11,zz*.45)+rutk*.3+(z.t==='fangoProf'?.18:0))*ed;
        P.push(x,baseH(x,zz)+.025,zz); A.push(.16,.1,.05,wet*(z.t==='fangoProf'?.95:.85)); U.push(x/3-Math.floor(CX(z.a)/3),zz/3-Math.floor(-z.a/3)); } }
    const g=new THREE.BufferGeometry(), nc=ds.length, idx=[]; for(let r=0;r<nr-1;r++) for(let c=0;c<nc-1;c++){ const a=r*nc+c; idx.push(a,a+1,a+nc,a+1,a+nc+1,a+nc); }
    g.setAttribute('position',new THREE.Float32BufferAttribute(P,3)); g.setAttribute('color',new THREE.Float32BufferAttribute(A,4)); g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2)); g.setIndex(idx); g.computeVertexNormals();
    const mm=new THREE.Mesh(g,new THREE.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.1,metalness:0,normalMap:waterNrm,normalScale:new THREE.Vector2(.22,.22),transparent:true,depthWrite:false,envMapIntensity:1.05,polygonOffset:true,polygonOffsetFactor:-1}));
    mm.receiveShadow=true; world.add(mm); }
  // nevai e lastre di ghiaccio: uno strato vero che segue buche e solchi, con i bordi sfumati
  for(const z of ZONES){ if(z.t!=='ghiaccio'&&z.t!=='neve') continue; if(TR.theme==='neve'&&z.t==='neve') continue; const ice=z.t==='ghiaccio';
    const ds=[]; for(let d=-HALF-2.4;d<=HALF+2.4;d+=.35) ds.push(d); const P=[], C=[], U=[]; let nr=0; const ox=Math.floor(CX(z.a)/3), oz=Math.floor(-z.a/3);
    for(let s2=z.a-3;s2<=z.b+3;s2+=.5,nr++){ const cx=CX(s2); for(const d of ds){ const x=cx+d, zz=-s2, ad=Math.abs(d); const n=fbm(x*.5+3,zz*.5); const edge=sstep(z.a-3,z.a+2,s2)*sstep(z.b+3,z.b-2,s2)*(1-sstep(HALF+(ice?-.6:1),HALF+(ice?.4:2.4),ad+(n-.5)*1.6));
        const a2=clamp(edge*(ice?.85:1)*(ice?1:sstep(.25,.45,n+.3)),0,1); P.push(x,height(x,zz)+(ice?.025:.04),zz); C.push(1,1,1,a2); U.push(x/3-ox,zz/3-oz); } }
    const nc=ds.length, idx=[]; for(let r=0;r<nr-1;r++) for(let c=0;c<nc-1;c++){ const a=r*nc+c; idx.push(a,a+1,a+nc,a+1,a+nc+1,a+nc); }
    const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(P,3)); g.setAttribute('color',new THREE.Float32BufferAttribute(C,4)); g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2)); g.setIndex(idx); g.computeVertexNormals();
    const mt=ice?new THREE.MeshStandardMaterial({color:0xe6f2fa,map:tex('t_ghiaccio'),vertexColors:true,transparent:true,roughness:.08,metalness:.1,normalMap:waterNrm,normalScale:new THREE.Vector2(.12,.12),envMapIntensity:1.6,depthWrite:false})
               :new THREE.MeshStandardMaterial({color:0xf1f4f8,vertexColors:true,transparent:true,roughness:.8,envMapIntensity:.8,depthWrite:false,normalMap:waterNrm,normalScale:new THREE.Vector2(.35,.35)});
    const mm=new THREE.Mesh(g,mt); mm.receiveShadow=true; mm.renderOrder=1; world.add(mm); }
  for(const z of ZONES){ if(z.t!=='galleria') continue;
    const pts=[]; for(let s=z.a+2;s<=z.b-2;s+=1){ const cx=CX(s); for(const d of [-HALF+.2,HALF-.2]) pts.push(new THREE.Vector3(cx+d,baseH(cx+d,-s)+.02,-s)); }
    const g=new THREE.BufferGeometry(); const n=pts.length/2, p=new Float32Array(pts.length*3), u=new Float32Array(pts.length*2); pts.forEach((v,k)=>{p[k*3]=v.x;p[k*3+1]=v.y;p[k*3+2]=v.z; u[k*2]=v.x/3; u[k*2+1]=v.z/3;});
    const idx=[]; for(let k=0;k<n-1;k++){ const a=k*2; idx.push(a,a+1,a+2,a+1,a+3,a+2); }
    g.setAttribute('position',new THREE.BufferAttribute(p,3)); g.setAttribute('uv',new THREE.BufferAttribute(u,2)); g.setIndex(idx); g.computeVertexNormals();
    const ice=z.t==='ghiaccio';
    const mm=new THREE.Mesh(g,new THREE.MeshStandardMaterial({color:ice?0xc9e2f0:z.t==='galleria'?0x5a5144:z.t==='fangoProf'?0x2a1a0e:0x3d2a18,roughness:ice?.06:.22,metalness:ice?.1:.05,normalMap:waterNrm,normalScale:new THREE.Vector2(ice?.15:.5,ice?.15:.5),transparent:true,opacity:ice?.55:.86,envMapIntensity:ice?1.4:1}));
    mm.receiveShadow=true; world.add(mm); }
  // acqua dei guadi, increspata
  for(const f of FORDS.concat(PUDS.map(p=>Object.assign([...p],{pud:1})))){ // acqua solo dove il terreno sta sotto il pelo: niente lastre sospese sul vuoto
    // pelo dell'acqua che segue la pista (come la fisica: prima era una lastra piatta che sul pendio usciva dal guado), riva sfumata invece del taglio netto
    const sm=(f[0]+f[1])/2, wy=waterY(sm), P=[], U=[], I=[], C=[], ds=[], ss=[]; for(let d=-30;d<=30;d+=1) ds.push(d); for(let s=f[0]-6;s<=f[1]+6;s+=1) ss.push(s);
    const nc=ds.length, DP=[]; for(const s of ss){ const cx=CX(s), wl=f.pud?hsAt(s)-.36:waterY(s); for(const d of ds){ const x=cx+d, z=-s, dep=wl-height(x,z); DP.push(dep); P.push(x-CX(sm),wl-wy,z+sm); U.push(x/6-Math.floor(CX(sm)/6),z/6-Math.floor(-sm/6)); } }
    const used=new Uint8Array(P.length/3);
    for(let r=0;r<ss.length-1;r++) for(let c=0;c<nc-1;c++){ const a=r*nc+c, b=a+1, e=a+nc, q=e+1; let lo=0, deep=0; for(const k of [a,b,e,q]){ if(DP[k]>-.02) lo++; if(DP[k]>1.4) deep++; } if(lo>0&&deep===0&&Math.abs(ds[c])<(f.pud?HALF+3:HALF+6)){ I.push(a,b,e,b,q,e); used[a]=used[b]=used[e]=used[q]=1; } }
    for(let k=0;k<DP.length;k++){ const r=Math.floor(k/nc), c=k%nc; let edge=0; for(const [dr,dc] of [[-1,0],[1,0],[0,-1],[0,1]]){ const rr=r+dr, cc=c+dc; if(rr<0||cc<0||rr>=ss.length||cc>=nc||!used[rr*nc+cc]) edge=1; } const a=Math.min(1,Math.max(0,(DP[k]+.03)/.22))*(edge?.0:1)*(1-sstep(1.0,1.4,DP[k]))*(f.pud?1:1-sstep(HALF+1.5,HALF+5.5,Math.abs(ds[k%nc]))); if(f.pud){ const t=Math.min(1,Math.max(0,DP[k]/.24)), nn=vnoise(P[k*3]*.7+5,P[k*3+2]*.7); C.push(1.25-.5*t+nn*.12,1.18-.5*t+nn*.1,1.05-.45*t+nn*.08,Math.min(1,a*1.6)); } else C.push(1,1,1,a); }
    const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(P,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2)); g.setAttribute('color',new THREE.Float32BufferAttribute(C,4)); g.setIndex(I); g.computeVertexNormals();
    const fM=f.pud||TR.flat; /* la Pozza Ippo è acqua marrone di fango */ const mt=new THREE.MeshStandardMaterial({color:fM?0x6a4e30:0x3f6f78,roughness:fM?.04:.03,metalness:fM?.15:.1,transparent:true,opacity:fM?.93:.78,vertexColors:true,depthWrite:false,normalMap:waterNrm.clone(),normalScale:new THREE.Vector2(.45,.45),envMapIntensity:.75});
    mt.normalMap.repeat.set(1,1); mt.normalMap.needsUpdate=true; if(f.pud){ mt.normalScale.set(.18,.18); mt.envMapIntensity=1.25; } else { mt.normalScale.set(.3,.3); mt.envMapIntensity=1.3; mt.normalMap.repeat.set(.6,1.4); }
    const w=new THREE.Mesh(g,mt); w.position.set(CX(sm),wy,-sm); w.userData.flow=f.pud?0:1; world.add(w); waters.push(w);
    if(f.pud){ // riva di fango bagnato scuro e lucido intorno alla pozza, e foglie/pagliuzze a galla
      const R=[], RA=[], RI=[]; for(let k=0;k<DP.length;k++){ const dp=DP[k]; const x=P[k*3]+CX(sm), z=P[k*3+2]-sm; R.push(x,height(x,z)+.03,z); const rim=dp<0?Math.max(0,1-(-dp)/.16)*(vnoise(x*.8,z*.8)*.5+.6):(used[k]?0:1); RA.push(.12,.08,.04,Math.min(.82,rim*.85)); }
      for(let r=0;r<ss.length-1;r++) for(let c=0;c<nc-1;c++){ const a=r*nc+c; if(Math.abs(ds[c])<HALF+3&&(RA[a*4+3]+RA[(a+1)*4+3]+RA[(a+nc)*4+3]>.02)) RI.push(a,a+1,a+nc,a+1,a+nc+1,a+nc); }
      const rg=new THREE.BufferGeometry(); rg.setAttribute('position',new THREE.Float32BufferAttribute(R,3)); rg.setAttribute('color',new THREE.Float32BufferAttribute(RA,4)); rg.setIndex(RI); rg.computeVertexNormals();
      const rm=new THREE.Mesh(rg,new THREE.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.15,metalness:0,transparent:true,depthWrite:false,envMapIntensity:1,normalMap:waterNrm,normalScale:new THREE.Vector2(.25,.25),polygonOffset:true,polygonOffsetFactor:-1})); world.add(rm);
      const lg=new THREE.PlaneGeometry(.16,.07).rotateX(-Math.PI/2), lm=new THREE.MeshStandardMaterial({color:0x8a6a32,roughness:.7,side:THREE.DoubleSide}), li=new THREE.InstancedMesh(lg,lm,40); const M=new THREE.Matrix4(), Q=new THREE.Quaternion(), S=new THREE.Vector3(), Pv=new THREE.Vector3(); let n=0;
      for(let k=0;k<300&&n<40;k++){ const s2=f[0]+Math.random()*(f[1]-f[0]), d2=(Math.random()-.5)*(HALF*2), x=CX(s2)+d2, z=-s2, wl=hsAt(s2)-.36; if(height(x,z)>wl-.05) continue; M.compose(Pv.set(x,wl+.012,z),Q.setFromAxisAngle(new V(0,1,0),Math.random()*6),S.setScalar(.6+Math.random()*1.2)); li.setMatrixAt(n++,M); }
      li.count=n; world.add(li); }
    if(!f.pud){ const sg=new THREE.DodecahedronGeometry(1,0), sm2=new THREE.MeshStandardMaterial({color:0x8a8478,roughness:.6,flatShading:true}), im=new THREE.InstancedMesh(sg,sm2,140); const M=new THREE.Matrix4(), Q=new THREE.Quaternion(), S=new THREE.Vector3(), Pv=new THREE.Vector3(); let n=0;
      for(let k=0;k<400&&n<140;k++){ const ss=f[0]-2+Math.random()*(f[1]-f[0]+4), d=(Math.random()-.5)*(HALF*2+6), x=CX(ss)+d, z=-ss, gy=height(x,z); if(gy>wy-.08) continue; const r=.08+Math.pow(Math.random(),2)*.28; M.compose(Pv.set(x,gy+r*.3,z),Q.setFromEuler(new THREE.Euler(Math.random()*3,Math.random()*3,0)),S.set(r,r*.6,r)); im.setMatrixAt(n++,M); }
      im.count=n; world.add(im); } }
  // fondo che si riconosce: sassi sciolti sul ghiaione e nella pietraia, lastre di roccia affioranti, sassi sul bordo dei dirupi
  { const QN=save.q==='alta'?1:save.q==='media'?.6:.2, RS=rng(777), M=new THREE.Matrix4(), Q=new THREE.Quaternion(), S=new THREE.Vector3(), P=new THREE.Vector3(), col=new THREE.Color();
    const pebG=new THREE.OctahedronGeometry(1,0); pebG.scale(1,.55,1.25); const pebM=new THREE.MeshStandardMaterial({vertexColors:false,roughness:.9,flatShading:true});
    const NP=Math.round(7000*QN), peb=new THREE.InstancedMesh(pebG,pebM,NP); let n=0; const tone=TR.theme==='militare'?[.62,.56,.47]:TR.theme==='neve'?[.55,.56,.6]:[.52,.5,.47];
    for(const z of ZONES){ const dens=z.t==='ghiaia'?14:z.t==='roccia'?10:z.t==='terra'?1.2:0; if(!dens) continue; const cnt=Math.round((z.b-z.a)*dens*QN); for(let k=0;k<cnt&&n<NP;k++){ const ss=z.a+RS()*(z.b-z.a), d=(RS()*2-1)*(HALF+.6), x=CX(ss)+d, zz=-ss; const r=.035+Math.pow(RS(),2.2)*(z.t==='roccia'?.16:.1); if(Math.abs(Math.abs(d)-.85)<.25&&RS()<.7) continue;
        P.set(x,height(x,zz)+r*.2,zz); Q.setFromEuler(new THREE.Euler(RS()*.6,RS()*6.3,RS()*.6)); S.set(r,r,r); M.compose(P,Q,S); peb.setMatrixAt(n,M); const t=.75+RS()*.5; col.setRGB(tone[0]*t,tone[1]*t,tone[2]*t); peb.setColorAt(n,col); n++; } }
    peb.count=n; peb.castShadow=true; peb.receiveShadow=true; if(n) world.add(peb);
    // lastre di roccia affioranti nella pietraia (sottili: le senti sotto le gomme, la fisica è nel terreno)
    const slG=new THREE.BoxGeometry(1,1,1,2,1,2); { const pp=slG.attributes.position; for(let k=0;k<pp.count;k++){ pp.setX(k,pp.getX(k)*(1+(RS()-.5)*.25)); pp.setZ(k,pp.getZ(k)*(1+(RS()-.5)*.25)); } slG.computeVertexNormals(); }
    const NS=Math.round(700*QN), sl=new THREE.InstancedMesh(slG,new THREE.MeshStandardMaterial({roughness:.9,map:tex('t_sassi'),envMapIntensity:.6}),NS); n=0; /* lastre con la grana della roccia vera, non piastrelle lisce */
    for(const z of ZONES){ if(z.t!=='roccia') continue; const cnt=Math.round((z.b-z.a)*1.5*QN); for(let k=0;k<cnt&&n<NS;k++){ const ss=z.a+RS()*(z.b-z.a), d=(RS()*2-1)*(HALF+.3), x=CX(ss)+d, zz=-ss, nn=normalAt(x,zz); const w=.35+RS()*.6, l=.3+RS()*.5;
        Q.setFromUnitVectors(new V(0,1,0),nn).multiply(new THREE.Quaternion().setFromAxisAngle(new V(0,1,0),RS()*6.3)); const th=.07+RS()*.06; P.set(x,height(x,zz)-th*.25,zz); S.set(w,th,l); M.compose(P,Q,S); sl.setMatrixAt(n,M); const t=.75+RS()*.35; col.setRGB(t*.95,t*.93,t*.9); sl.setColorAt(n,col); n++; } }
    sl.count=n; sl.receiveShadow=true; sl.castShadow=true; if(n) world.add(sl);
    // dirupi: dove il terreno precipita a lato pista, fila di sassi sul ciglio e terra scura che si vede
    const edG=stoneGeo(1), NE=Math.round(1400*Math.max(.4,QN)), ed=new THREE.InstancedMesh(edG,rockSkin(new THREE.MeshStandardMaterial({roughness:.9,envMapIntensity:.35}),.8),NE); n=0;
    for(let ss=6;ss<LEN-4&&n<NE;ss+=1.3){ for(const sd of [-1,1]){ const cx=CX(ss), hs=hsAt(ss), drop=hs-baseH(cx+sd*(HALF+4),-ss); if(drop<1.3) continue; for(let q=0;q<2&&n<NE;q++){ const d=sd*(HALF+1.2+RS()*.9), x=cx+d, zz=-ss-RS(); const r=.16+RS()*.22; P.set(x,height(x,zz)+r*.2,zz); Q.setFromEuler(new THREE.Euler(RS()*3,RS()*3,RS()*3)); S.set(r*1.2,r*.7,r); M.compose(P,Q,S); ed.setMatrixAt(n,M); const t=.7+RS()*.35; col.setRGB(.52*t,.5*t,.47*t); ed.setColorAt(n,col); n++; } } }
    ed.count=n; ed.castShadow=true; ed.receiveShadow=true; if(n) world.add(ed); }
  // massi sul tracciato e massi decorativi
  { const mat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.92,flatShading:true,envMapIntensity:.45});
    { const RT2={value:tex('t_sassi')}, RT3={value:tex('t_parete')}; mat.onBeforeCompile=sh=>{ sh.uniforms.uRk=RT2; sh.uniforms.uRp=RT3; sh.uniforms.uO=UORG; sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nuniform vec3 uO; varying vec3 vRP; varying vec3 vRN;').replace('#include <project_vertex>','#include <project_vertex>\n vRP=(modelMatrix*vec4(transformed,1.0)).xyz-floor(uO/1.6)*1.6; vRN=normalize(mat3(modelMatrix)*objectNormal);');
      sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D uRk,uRp; varying vec3 vRP; varying vec3 vRN;').replace('#include <color_fragment>','#include <color_fragment>\n{ vec3 bw=pow(abs(vRN),vec3(4.)); bw/=bw.x+bw.y+bw.z; vec3 t=texture2D(uRp,vRP.zy/1.6).rgb*bw.x+texture2D(uRk,vRP.xz/1.6).rgb*bw.y+texture2D(uRp,vRP.xy/1.6).rgb*bw.z; float l=dot(t,vec3(.33)); diffuseColor.rgb*=mix(vec3(1.),t/max(.25,l)*.62+l*.55,.85)*1.25; }'); }; }
    const RR=rng(5);
    const TONES=TR.theme==='militare'?[[.5,.44,.36],[.42,.38,.33]]:TR.theme==='castagni'?[[.45,.44,.42],[.37,.365,.355],[.41,.39,.36]]:[[.24,.23,.22],[.2,.2,.21],[.29,.25,.21],[.33,.31,.28]];
    const rockGeo=r=>{ let g=new THREE.IcosahedronGeometry(r,r>.5?2:1); g.deleteAttribute('normal'); g.deleteAttribute('uv'); g=mergeVertices(g); const p=g.attributes.position, o1=RR()*50, o2=RR()*50, sq=.7+RR()*.35;
      for(let k=0;k<p.count;k++){ const x=p.getX(k), y=p.getY(k), z=p.getZ(k), L=Math.hypot(x,y,z)/r; const nx=x/(L*r), ny=y/(L*r), nz=z/(L*r);
        let f=.78+fbm(nx*1.6+o1,nz*1.6+ny*1.3+o2)*.5; const face=Math.floor((Math.atan2(nz,nx)+3.2)*1.4); f*=1-.06*(face%2);  // facce spaccate
        let yy=ny*f*sq; if(yy<-.25) yy=-.25-(yy+.25)*.25; p.setXYZ(k,nx*f*r,yy*r,nz*f*r); }
      g=g.toNonIndexed(); g.computeVertexNormals(); const P2=g.attributes.position, n=g.attributes.normal, c=new Float32Array(P2.count*3); const T=TONES[RR()*TONES.length|0], tv=.85+RR()*.3;
      for(let k=0;k<P2.count;k++){ const top=n.getY(k), y=P2.getY(k)/r, nn=vnoise(P2.getX(k)*3+o1,P2.getZ(k)*3+o2); let cc=T.map(v=>v*tv*(.85+nn*.3));
        if(y<-.05) cc=cc.map(v=>v*lerp(.45,1,clamp((y+.3)/.25,0,1)));  // base scura, umida
        if(top>.5&&!neve&&nn>.55) cc=lerp3(cc,[.36,.42,.2],.55);  // muschio
        if(top>.6&&neve) cc=[.9,.93,.98];
        if(top<.2&&top>-.2&&nn<.3) cc=cc.map(v=>v*1.25);  // spigoli chiari
        c[k*3]=cc[0]; c[k*3+1]=cc[1]; c[k*3+2]=cc[2]; }
      g.setAttribute('color',new THREE.BufferAttribute(c,3)); return g; };
    const lerp3=(a,b,t)=>a.map((v,i)=>lerp(v,b[i],t));
    const RG=[], DEC=[]; const put=(g,x,y,z,rx,ry,rz)=>{ g.applyMatrix4(new THREE.Matrix4().compose(new V(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz)),new V(1,1,1))); RG.push(g); };
    const rockGeo2=b=>{ const TS=[0,.22,.4,.55,.67,.77,.85,.91,.95,.98,1], NS=30, c0=Math.cos(b.phi), s0=Math.sin(b.phi), P=[], C=[], I=[]; const T=TONES[RR()*TONES.length|0], tv=.85+RR()*.3, o1=RR()*50;
      for(let i=0;i<=TS.length;i++){ for(let j=0;j<NS;j++){ const th=j/NS*Math.PI*2, Rt=1+b.a3*Math.cos(3*th+b.p3)+b.a5*Math.cos(5*th+b.p5), t=i<TS.length?TS[i]:1.04; const u=t*Rt*Math.cos(th)*b.r*b.ax, v=t*Rt*Math.sin(th)*b.r/b.ax, dx=u*c0-v*s0, dz=u*s0+v*c0;
          let y=i<TS.length?rockY(b,Math.min(t,.999),dx,dz):b.y0-.25; const nn=vnoise((b.x+dx)*3+o1,(b.z+dz)*3); if(i>0&&i<TS.length) y+=(nn-.5)*.05*b.r;
          P.push(b.x+dx,y,b.z+dz); const h=(y-b.y0)/(b.r*b.top+.01); let cc=T.map(q=>q*tv*(.82+nn*.36)); if(h<.25) cc=cc.map(q=>q*lerp(.5,1,h/.25)); if(i<5&&!neve&&nn>.6) cc=lerp3(cc,[.36,.42,.2],.5); if(i<5&&neve) cc=[.9,.93,.98]; if(i>=6&&i<=8&&nn<.35) cc=cc.map(q=>q*1.2); C.push(...cc); } }
      for(let i=0;i<TS.length;i++) for(let j=0;j<NS;j++){ const a=i*NS+j, b2=i*NS+(j+1)%NS, cc=(i+1)*NS+j, d=(i+1)*NS+(j+1)%NS; I.push(a,b2,cc,b2,d,cc); }
      let g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(P,3)); g.setAttribute('color',new THREE.Float32BufferAttribute(C,3)); g.setIndex(I); g=g.toNonIndexed(); g.computeVertexNormals(); return g; };
    for(const b of ROCKS) RG.push(rockGeo2(b));
    for(let k=0;k<110;k++){ const s=-20+RR()*(LEN+60), d=(RR()<.5?-1:1)*(5+RR()*26); if(inFord(s,8)&&Math.abs(d)<22) continue; if(s>LEN-12&&s<LEN+40&&Math.abs(d)<19) continue; const x=CX(s)+d, z=-s, r=.4+RR()*1.6;
      put(rockGeo(r),x,baseH(x,z)-r*.25,z,RR(),RR()*6,RR()); DEC.push([RG.pop(),x,Math.min(baseH(x-r,z),baseH(x+r,z),baseH(x,z-r),baseH(x,z+r))-r*.35,z,r*2.1,RR()*6.3,.75+RR()*.4]); }
    if(RG.length){ const m=new THREE.Mesh(mergeGeometries(RG),mat); m.castShadow=true; m.receiveShadow=true; world.add(m); } /* il Campo Trial non ha massi sulla pista: senza questo controllo il percorso non partiva */
    if(DEC.length&&save.q==='bassa'){ const fb=new THREE.Mesh(mergeGeometries(DEC.map(d=>d[0])),mat); fb.castShadow=fb.receiveShadow=true; world.add(fb); } else if(DEC.length){ const fb=new THREE.Mesh(mergeGeometries(DEC.map(d=>d[0])),mat); fb.castShadow=fb.receiveShadow=true; world.add(fb); let ok=0; const L=AIROCKS.map(()=>[]); DEC.forEach((d,i)=>L[i%L.length].push(d.slice(1))); Promise.all(AIROCKS.map((a,i)=>aiInst(world,a[0],neve?Math.min(1,a[1]+.25):a[1],L[i]))).then(r=>{ if(r.every(Boolean)&&fb.parent) world.remove(fb); }); }
    { // ceppi tagliati e tronchi caduti nel bosco ai lati della pista (modelli AI)
      const CP=[], TC=[]; for(let k=0;k<(neve?14:34);k++){ const s=8+RR()*(LEN-16), d=(RR()<.5?-1:1)*(HALF+3.2+RR()*16); if(inFord(s,10)) continue; if(s>LEN-14) continue; const x=CX(s)+d, z=-s; if(RR()<.55) CP.push([x,baseH(x,z)-.06,z,.55+RR()*.35,RR()*6.3,.8+RR()*.35]); else TC.push([x,baseH(x,z)-.12,z,2.2+RR()*1.6,RR()*6.3,1]); }
      const qk=save.q==='alta'?1:save.q==='media'?.55:0; const CPq=CP.slice(0,Math.round(CP.length*qk)), TCq=TC.slice(0,Math.round(TC.length*qk)); /* varianti: ceppo tagliato / ceppaia con radici / radice affiorante, tronco liscio / tronco coi rami */
      aiInst(world,'ceppo',.85,CPq.filter((_,i)=>i%3===0)); aiInst(world,'ceppaia',1.5,CPq.filter((_,i)=>i%3===1).map(a=>[a[0],a[1],a[2],a[3]*1.8,a[4],a[5]])); aiInst(world,'radice',1.3,CPq.filter((_,i)=>i%3===2).map(a=>[a[0],a[1]-.05,a[2],a[3]*1.6,a[4],a[5]*.6]));
      aiInst(world,'tronco',.9,TCq.filter((_,i)=>i%2===0)); aiInst(world,'tronco_rami',1.1,TCq.filter((_,i)=>i%2===1)); }
    // sassolini
    const sg=stoneGeo(0).clone().scale(.12,.12,.12); const pm=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.9,envMapIntensity:.35}); const im=new THREE.InstancedMesh(sg,pm,2600); const M=new THREE.Matrix4(), Q=new THREE.Quaternion(), S=new THREE.Vector3(), P=new THREE.Vector3(); let n=0;
    for(const z of ZONES){ const dens=z.t==='roccia'?20:z.t==='ghiaia'?8:z.t==='terra'?2.5:0; for(let k=0;k<(z.b-z.a)*dens&&n<2600;k++){ const s=z.a+RR()*(z.b-z.a), d=(RR()*2-1)*(HALF+.8), x=CX(s)+d; P.set(x,baseH(x,-s)+.03,-s); Q.setFromEuler(new THREE.Euler(RR()*3,RR()*3,0)); const sc=.45+Math.pow(RR(),2)*1.6; S.set(sc,sc*.65,sc); M.compose(P,Q,S); const g0=neve?.45:.14+RR()*.14; im.setColorAt(n,new THREE.Color(g0,g0*.96,g0*.9)); im.setMatrixAt(n++,M); } }
    im.count=n; im.receiveShadow=true; world.add(im); }
  // ostacoli: tronchi con corteccia e taglio chiaro, labbro di roccia sui gradini, fango nei canali
  { const bark=new THREE.MeshStandardMaterial({color:0x5a4330,roughness:1,map:groundMap}), cut=new THREE.MeshStandardMaterial({color:0xc9a06a,roughness:.9}), stone=new THREE.MeshStandardMaterial({color:0x6d6860,roughness:.95,flatShading:true}), mud=new THREE.MeshStandardMaterial({color:0x2c1d10,roughness:.25,transparent:true,opacity:.85});
    { // cartelli gialli a bordo pista prima di ogni ostacolo e pozza
      const TX={}, signT=t=>{ if(TX[t]) return TX[t]; const c=document.createElement('canvas'); c.width=c.height=128; const g=c.getContext('2d'); g.translate(64,64); g.rotate(Math.PI/4); g.fillStyle='#1a1a1a'; g.fillRect(-46,-46,92,92); g.fillStyle='#f2c230'; g.fillRect(-40,-40,80,80); g.rotate(-Math.PI/4); g.font='54px sans-serif'; g.textAlign='center'; g.textBaseline='middle'; g.fillText(PACE({t,big:0})[0],0,4); return TX[t]=new THREE.CanvasTexture(c); };
      const postM=new THREE.MeshStandardMaterial({color:0x6b5a44,roughness:.9}), postG=new THREE.CylinderGeometry(.05,.06,2,6);
      if(false) for(const o of OBST.concat(PUDS.map(f=>({s:f[0],t:'pud'})))){ const ss=o.s-5, sd=((Math.floor(o.s)%2)?1:-1), x=CX(ss)+sd*(HALF+.9), z=-ss, y=height(x,z);
        const p=new THREE.Mesh(postG,postM); p.position.set(x,y+1,z); p.castShadow=true; world.add(p);
        const sg=new THREE.Mesh(new THREE.PlaneGeometry(1.15,1.15),new THREE.MeshBasicMaterial({map:signT(o.t),transparent:true,side:THREE.DoubleSide,alphaTest:.1})); sg.position.set(x,y+2.1,z); sg.rotation.y=Math.atan2(CX(ss+1)-CX(ss-1),2)*-1; world.add(sg); } }
    // massi ai lati di ogni ostacolo: non si gira intorno, si passa sopra
    { const BR=rng(911), bl=[]; for(const o of OBST){ if(o.t==='pud') continue; const L=OLEN(o), hw=OLIM(o)+.85; for(let u=-1.5;u<=L+1.5;u+=1.6) for(const sd of [-1,1]){ const ss=o.s+u, x=CX(ss)+sd*(hw+1.15+BR()*.5), z=-ss; bl.push([x,z,.7+BR()*.55,BR()*6.3]); } }
      const put=(geo,mat)=>{ const im=new THREE.InstancedMesh(geo,mat,bl.length), M=new THREE.Matrix4(), Q=new THREE.Quaternion(); bl.forEach(([x,z,k,r],i)=>{ Q.setFromAxisAngle(new V(0,1,0),r); M.compose(new V(x,baseH(x,z)-.12*k,z),Q,new V(k,k*.85,k)); im.setMatrixAt(i,M); }); im.castShadow=true; im.receiveShadow=true; world.add(im); return im; };
      if(bl.length){ const tmp=put(new THREE.DodecahedronGeometry(.6,1),stone); const L=AIROCKS.map(()=>[]); bl.forEach(([x,z,k,r],i)=>L[i%L.length].push([x,Math.min(baseH(x-.6*k,z),baseH(x+.6*k,z),baseH(x,z-.6*k),baseH(x,z+.6*k))-.3*k,z,k*1.3,r,.8+(i%5)*.06])); Promise.all(AIROCKS.map((a,i)=>aiInst(world,a[0],neve?Math.min(1,a[1]+.25):a[1],L[i]))).then(r=>{ if(r.every(Boolean)&&tmp.parent) world.remove(tmp); }); } }
    // texture fatte a mano per gli ostacoli: corteccia con crepe e muschio, anelli del taglio, roccia stratificata
    const cvT=(w,h,f,rep)=>{ const c=document.createElement('canvas'); c.width=w; c.height=h; const g=c.getContext('2d'); f(g,w,h); const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; t.wrapS=t.wrapT=THREE.RepeatWrapping; t.anisotropy=4; return t; };
    const RT=rng(4242);
    const barkT=cvT(256,512,(g,w,h)=>{ g.fillStyle='#4a3626'; g.fillRect(0,0,w,h); for(let k=0;k<2600;k++){ const x=RT()*w, y=RT()*h, l=8+RT()*60; g.fillStyle=`rgba(${20+RT()*30|0},${14+RT()*20|0},${8+RT()*14|0},${.25+RT()*.5})`; g.fillRect(x,y,1+RT()*3,l); } for(let k=0;k<900;k++){ g.fillStyle=`rgba(${120+RT()*60|0},${95+RT()*45|0},${70+RT()*30|0},${.12+RT()*.25})`; g.fillRect(RT()*w,RT()*h,2+RT()*4,4+RT()*18); } for(let k=0;k<26;k++){ const x=RT()*w, y=RT()*h, r=6+RT()*26; const gr=g.createRadialGradient(x,y,0,x,y,r); gr.addColorStop(0,'rgba(88,112,40,.75)'); gr.addColorStop(1,'rgba(88,112,40,0)'); g.fillStyle=gr; g.fillRect(x-r,y-r,r*2,r*2); } });
    const ringT=cvT(256,256,(g,w,h)=>{ g.fillStyle='#c79a62'; g.fillRect(0,0,w,h); g.translate(w/2,h/2); for(let r=120;r>2;r-=3+RT()*4){ g.strokeStyle=`rgba(${110+RT()*30|0},${70+RT()*20|0},${35+RT()*15|0},${.35+RT()*.35})`; g.lineWidth=1+RT()*1.5; g.beginPath(); g.ellipse(0,0,r,r*(.94+RT()*.06),RT(),0,Math.PI*2); g.stroke(); } g.strokeStyle='rgba(60,35,15,.7)'; g.lineWidth=2; for(let k=0;k<4;k++){ const a=RT()*6.28; g.beginPath(); g.moveTo(0,0); g.lineTo(Math.cos(a)*(40+RT()*80),Math.sin(a)*(40+RT()*80)); g.stroke(); } g.strokeStyle='#3a2414'; g.lineWidth=10; g.beginPath(); g.arc(0,0,124,0,Math.PI*2); g.stroke(); });
    const strT=cvT(256,256,(g,w,h)=>{ g.fillStyle='#7a746a'; g.fillRect(0,0,w,h); let y=0; while(y<h){ const t=6+RT()*22, c=95+RT()*55|0; g.fillStyle=`rgb(${c},${c-6|0},${c-14|0})`; g.fillRect(0,y,w,t); g.fillStyle='rgba(30,28,25,.55)'; g.fillRect(0,y+t-2,w,1+RT()*2); y+=t; } for(let k=0;k<160;k++){ g.strokeStyle=`rgba(25,22,20,${.3+RT()*.4})`; g.lineWidth=1; g.beginPath(); let x=RT()*w, yy=RT()*h; g.moveTo(x,yy); for(let q=0;q<4;q++){ x+=(RT()-.5)*14; yy+=RT()*14; g.lineTo(x,yy); } g.stroke(); } for(let k=0;k<120;k++){ g.fillStyle=`rgba(${150+RT()*60|0},${160+RT()*50|0},${90+RT()*40|0},.35)`; g.beginPath(); g.arc(RT()*w,RT()*h,1+RT()*4,0,6.3); g.fill(); } });
    const BKT=tex('t_corteccia'), RGT=tex('t_anelli',false), GRT=tex('t_granito'); /* foto vere (Higgsfield): corteccia, anelli del taglio, granito coi licheni */
    const barkM=new THREE.MeshStandardMaterial({map:BKT,roughness:.95,bumpMap:BKT,bumpScale:2.5}), ringM=new THREE.MeshStandardMaterial({map:RGT,roughness:.85}), rockM=new THREE.MeshStandardMaterial({map:strT,roughness:.92,bumpMap:strT,bumpScale:3,side:THREE.DoubleSide,color:0xd8d4cc}), topRM=new THREE.MeshStandardMaterial({map:GRT,roughness:.9,bumpMap:GRT,bumpScale:2});
    const darkM=new THREE.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.35,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2});
    // punto dell'ostacolo: (u lungo pista, d di lato) → mondo
    const OP=(o,u,dd)=>{ const ss=o.s+u-dd*Math.tan(o.a); return [CX(ss)+dd,-ss]; };
    // velo che segue il terreno (fango scuro e bagnato dentro buche e canali)
    const overlay=(o,u0,u1,d0,d1,stp,colA)=>{ const P=[],C=[],I=[]; let nu=0, nd=0; for(let u=u0;u<=u1+1e-6;u+=stp){ nd=0; for(let dd=d0;dd<=d1+1e-6;dd+=stp){ const [x,z]=OP(o,u,dd), h=height(x,z); P.push(x,h+.018,z); const c=colA(u,dd,h-baseH(x,z)); C.push(c[0],c[1],c[2],c[3]); nd++; } nu++; }
      for(let a=0;a<nu-1;a++) for(let b=0;b<nd-1;b++){ const k=a*nd+b; I.push(k,k+1,k+nd,k+1,k+nd+1,k+nd); } const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(P,3)); g.setAttribute('color',new THREE.Float32BufferAttribute(C,4)); g.setIndex(I); g.computeVertexNormals(); const m=new THREE.Mesh(g,darkM); m.receiveShadow=true; world.add(m); };
    const chunk=(x,y,z,r,mat,flat)=>{ const m=new THREE.Mesh(new THREE.DodecahedronGeometry(r,1),mat); m.position.set(x,y,z); m.scale.set(1.1,flat||.6,1); m.rotation.set(Math.random(),Math.random(),Math.random()); m.castShadow=m.receiveShadow=true; world.add(m); return m; };
    const soilM=new THREE.MeshStandardMaterial({color:0x4a3522,roughness:1,flatShading:true});
    for(const o of OBST){ const cx=CX(o.s), cz=-o.s, ang=Math.atan2(CX(o.s+1)-CX(o.s-1),2);
      if(o.t==='log'){ // tronco vero: irregolare, corteccia con crepe, taglio con gli anelli, monconi dei rami
        const L=o.half*2, g=new THREE.Group(); const cg=new THREE.CylinderGeometry(o.r,o.r*1.07,L,20,14,true); { const pp=cg.attributes.position, o1=RT()*9; for(let k=0;k<pp.count;k++){ const x=pp.getX(k), y=pp.getY(k), z=pp.getZ(k), a=Math.atan2(z,x); const n=1+.06*Math.sin(a*3+o1+y*.8)+.04*Math.sin(a*7+y*2.3)+.03*(vnoise(a*2+o1,y*1.5)-.5)*2; pp.setX(k,x*n); pp.setZ(k,z*n); } cg.computeVertexNormals(); } cg.rotateZ(Math.PI/2);
        const bm=barkM.clone(); bm.map=BKT.clone(); bm.map.repeat.set(2,L/1.6); bm.bumpMap=bm.map; const c=new THREE.Mesh(cg,bm); g.add(c);
        for(const sd of [-1,1]){ const e=new THREE.Mesh(new THREE.CircleGeometry(o.r*(sd<0?1:1.07)*1.02,20).rotateY(sd*Math.PI/2),ringM); e.position.x=sd*L/2; e.rotation.x=RT()*6; g.add(e); }
        for(let i=0;i<4;i++){ const br=new THREE.Mesh(new THREE.CylinderGeometry(.025,.06,.3+RT()*.35,6),bm); const xx=(RT()<.5?-1:1)*(L/2-.3-RT()*(L/2-.5)), a=RT()*Math.PI*2; br.position.set(xx,Math.cos(a)*o.r*.95,Math.sin(a)*o.r*.95); br.rotation.set(a+Math.PI/2,0,(RT()-.5)*.6); g.add(br); }
        const x=cx+(o.off||0), AX=logAxis(o); g.position.set(x,AX[0],cz); g.rotation.order='YXZ'; g.rotation.y=-ang-o.a; g.rotation.z=Math.atan(AX[1]); g.traverse(m=>{ if(m.isMesh){ m.castShadow=true; m.receiveShadow=true; } }); world.add(g);
        for(let i=0;i<10;i++){ const dd=(RT()*2-1)*o.half, [xx,zz]=OP(o,(RT()<.5?-1:1)*(o.r+.05+RT()*.25),dd); chunk(xx,baseH(xx,zz)+.02,zz,.04+RT()*.05,soilM,.5); } }
      if(o.t==='step'){ // gradino di roccia: lastra stratificata con lo spigolo vivo, sopra roccia, sotto sassi caduti
        const W=o.half, P=[], U=[], I=[]; const face=(uTop,uBot,flip)=>{ const b0=P.length/3; let n=0; for(let dd=-W;dd<=W+1e-6;dd+=.22){ const jag=(vnoise(dd*2.1+o.s,o.s*.3)-.5)*.12; const [xt,zt]=OP(o,uTop+jag,dd), [xb,zb]=OP(o,uBot+jag,dd); const yt=height(xt,zt)+.01, yb=baseH(xb,zb)-.08; P.push(xt,yt,zt, xb,yb,zb); U.push(dd/1.4,yt*.9, dd/1.4,yb*.9); n++; } for(let k=0;k<n-1;k++){ const a=b0+k*2; if(flip) I.push(a,a+2,a+1,a+1,a+2,a+3); else I.push(a,a+1,a+2,a+1,a+3,a+2); } };
        face(.16,-.06,false); face(o.len-.05,o.len+.42,true);
        const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(P,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2)); g.setIndex(I); g.computeVertexNormals(); const m=new THREE.Mesh(g,rockM); m.castShadow=m.receiveShadow=true; world.add(m);
        { // piano della lastra: roccia che segue il terreno
          const Pt=[], Ut=[], It=[]; let nu=0, nd=0; for(let u=.14;u<=o.len+.02;u+=.3){ nd=0; for(let dd=-W;dd<=W+1e-6;dd+=.3){ const [x,z]=OP(o,u,dd); Pt.push(x,height(x,z)+.012,z); Ut.push(x/1.6,z/1.6); nd++; } nu++; } for(let a=0;a<nu-1;a++) for(let b=0;b<nd-1;b++){ const k=a*nd+b; It.push(k,k+1,k+nd,k+1,k+nd+1,k+nd); }
          const gt=new THREE.BufferGeometry(); gt.setAttribute('position',new THREE.Float32BufferAttribute(Pt,3)); gt.setAttribute('uv',new THREE.Float32BufferAttribute(Ut,2)); gt.setIndex(It); gt.computeVertexNormals(); const mt=new THREE.Mesh(gt,topRM); mt.receiveShadow=true; world.add(mt); }
        for(let i=0;i<9;i++){ const dd=(RT()*2-1)*W, [x,z]=OP(o,-.25-RT()*.6,dd); chunk(x,baseH(x,z)+.04,z,.08+RT()*.14,topRM,.55); } }
      if(o.t==='ditch'){ // canale di scolo: fondo di fango bagnato, sponde scure, pietre che lo bordano
        overlay(o,-o.w*1.05,o.w*1.05,-o.half-.8,o.half+.8,.2,(u,dd,dh)=>{ const k=Math.min(1,Math.max(0,-dh/.12)); return [.16,.11,.06,Math.min(.92,k*.95)*(1-sstep(o.half,o.half+.8,Math.abs(dd)))]; });
        const m=new THREE.Mesh(new THREE.PlaneGeometry(o.half*2+1,o.w*.9).rotateX(-Math.PI/2),mud); m.position.set(cx,baseH(cx,cz)-o.dep+.04,cz); m.rotation.y=-ang-o.a; world.add(m);
        for(const sd of [-1,1]) for(let dd=-o.half;dd<=o.half;dd+=.38+RT()*.15){ const [x,z]=OP(o,sd*(o.w+.08+RT()*.08),dd); chunk(x,baseH(x,z)+.02,z,.09+RT()*.08,rockM,.45); } }
      if(o.t==='vg'){ const m=new THREE.Mesh(new THREE.PlaneGeometry(.5,o.len).rotateX(-Math.PI/2),mud); const ss=o.s+o.len/2; m.position.set(CX(ss),baseH(CX(ss),-ss)-o.dep*.85,-ss); m.rotation.y=-Math.atan2(CX(ss+1)-CX(ss-1),2); world.add(m);
        overlay(o,-1,o.len+1,-o.w-.3,o.w+.3,.25,(u,dd,dh)=>{ const k=Math.min(1,Math.max(0,-dh/.18)); return [.2,.14,.08,k*.8]; }); }
      if(o.t==='camber'){ for(let u=0;u<o.len;u+=1.6){ const sd=-Math.sign(o.tilt), ss=o.s+u, x=CX(ss)+sd*(o.half+.4); chunk(x,height(x,-ss)-.05,-ss,.3+RT()*.2,rockM,.7); } }
      if(o.t==='twist'){ // buche del twist: fango scuro sul fondo e terra smossa sul bordo
        overlay(o,-3.5,4.5,-o.half-.4,o.half+.4,.22,(u,dd,dh)=>{ const k=Math.min(1,Math.max(0,-dh/.25)); return [.15,.1,.05,k*.9]; });
        for(const [uu,dd,sg] of TWP){ if(sg>0) continue; for(let q=0;q<8;q++){ const a=RT()*6.28, r=1.35+RT()*.35, [x,z]=OP(o,uu+Math.sin(a)*r/.62*.7,dd*.95*o.sd+Math.cos(a)*r); chunk(x,baseH(x,z)+.03,z,.06+RT()*.09,soilM,.5); } } } } }
  // pini (e collisioni coi tronchi vicini)
  TREES=[];
  if(TR.theme!=='militare'){ const N=Math.round((TR.theme==='alpino'?1300:2400)*QS[save.q].trees/2400), geo=TR.theme==='castagni'?leafGeometry():pineGeometry(neve);
    const im=new THREE.InstancedMesh(geo,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.9,flatShading:true,envMapIntensity:.5}),N);
    const M=new THREE.Matrix4(), Q=new THREE.Quaternion(), S=new THREE.Vector3(), P=new THREE.Vector3(), col=new THREE.Color(); let n=0;
    for(let k=0;k<N*3&&n<N;k++){ const s=-30+RT()*(LEN+100), side=RT()<.5?-1:1, d=side*(HALF+2.2+Math.pow(RT(),1.6)*60);
      if(inFord(s,6)&&Math.abs(d)<22) continue; if(s>LEN-12&&s<LEN+40&&Math.abs(d)<19) continue; if(s<36&&Math.abs(d)<17) continue; if(TR.peak&&s>LEN-24&&s<LEN+78&&Math.abs(d)<42) continue; /* in cima la radura è larga */
      if(TR.treeline&&s>LEN*TR.treeline+RT()*40) continue; if(TR.flat&&(d<-30||d>36)) continue; /* in pianura il bosco è una striscia: fuori ci sono campi */ if(zoneAt(s).t==='galleria'&&Math.abs(d)<12) continue; if(!TR.flat&&d>0&&Math.abs(s-TR.panoS)<120&&d<(TR.theme==='militare'?95:45)) continue; if(TR.panoS&&Math.abs(s-TR.panoS)<38&&Math.abs(d)<26) continue; /* radura al punto panoramico: il drone gira senza alberi davanti */
      const x=CX(s)+d, z=-s, y=baseH(x,z), h=(TR.theme==='castagni'?7:6)+RT()*10, r=TR.theme==='castagni'?h*(.45+RT()*.15):1.2+RT()*1.5+h*.04;
      M.compose(P.set(x,y-.15,z),Q.setFromEuler(new THREE.Euler(0,RT()*6,0)),S.set(r,h,r)); im.setMatrixAt(n,M);
      const TT=(STY[TR.id]||{}).tree; if(neve) col.setRGB(.92+RT()*.08,.94+RT()*.06,.96+RT()*.04); else if(TT==='larice') { if(RT()<.45) col.setHSL(.09+RT()*.05,.55+RT()*.2,.42+RT()*.12); else col.setHSL(.22+RT()*.08,.3+RT()*.2,.3+RT()*.12); } else if(TR.theme==='alpino') col.setHSL(.2+RT()*.1,.3+RT()*.2,.32+RT()*.14); else if(TR.id==='bassa') col.setHSL(.29+RT()*.06,.3+RT()*.2,.24+RT()*.12); else col.setHSL(.24+RT()*.1,.22+RT()*.22,.3+RT()*.16); im.setColorAt(n,col);
      if(Math.abs(d)<20) TREES.push({x,z,r:.22+r*.04});
      n++; }
    im.count=n; im.castShadow=true; im.receiveShadow=true; world.add(im);
    if(TR.theme!=='castagni'&&!TR.flat) swapToAsset(im,(STY[TR.id]||{}).tree==='larice'?'larice':'pino',1.9,neve?[1.25,1.3,1.35]:null); else swapToAsset(im,'latifoglia',1.9,[.9,1,.85]); } /* bosco di pianura: latifoglie (robinie, querce, pioppi), non pini */
  // bosco lontano: i pendii oltre la fascia della pista non restano nudi (solo sagome leggere, niente ombre né urti)
  if(TR.theme!=='militare'&&TR.theme!=='neve'&&!TR.flat&&save.q!=='bassa'){ const RF=rng(911+TR.id.length), cast=TR.theme==='castagni', N=Math.round((TR.theme==='alpino'?320:950)*QS[save.q].trees/2400);
    const im=new THREE.InstancedMesh(cast?leafGeometry():pineGeometry(false),new THREE.MeshStandardMaterial({vertexColors:true,roughness:.9,flatShading:true,envMapIntensity:.5}),N), M=new THREE.Matrix4(), Q=new THREE.Quaternion(), S=new THREE.Vector3(), P=new THREE.Vector3(), col=new THREE.Color(); let n=0;
    for(let k=0;k<N*5&&n<N;k++){ const s=-70+RF()*(LEN+200), side=RF()<.5?-1:1, d=side*(HALF+56+RF()*175);
      if(TR.treeline&&s>LEN*TR.treeline+RF()*40) continue; if(TR.peak&&s>LEN-24&&Math.hypot(d,Math.max(0,s-LEN-16))<48) continue; if(zoneAt(clamp(s,0,LEN)).t==='galleria') continue;
      const x=CX(s)+d, z=-s, y=baseH(x,z); if(Math.abs(baseH(x+2,z)-baseH(x-2,z))>6.4||Math.abs(baseH(x,z+2)-baseH(x,z-2))>6.4) continue; /* non sulle pareti verticali */
      const h=(cast?9:8)+RF()*11, r=cast?h*(.45+RF()*.15):1.4+RF()*1.6+h*.04;
      M.compose(P.set(x,y-.4,z),Q.setFromEuler(new THREE.Euler(0,RF()*6,0)),S.set(r,h,r)); im.setMatrixAt(n,M); col.setHSL(.24+RF()*.1,.22+RF()*.22,.26+RF()*.14); im.setColorAt(n,col); n++; }
    im.count=n; im.castShadow=false; im.receiveShadow=false; world.add(im);
    if(!cast) swapToAsset(im,(STY[TR.id]||{}).tree==='larice'?'larice':'pino',1.9,null); else swapToAsset(im,'latifoglia',1.9,[.85,.95,.8]); }
  /* Ristoro Trial Team: tettoia di lamiera, container bianco col murale, tavoli e sedie */
  if(TR.ristoro){ const rs=TR.ristoro*1.3, th=-Math.atan2(CX(rs+1)-CX(rs-1),2), G=new THREE.Group(); G.position.set(CX(rs),hsAt(rs)+.02,-rs); G.rotation.y=th; world.add(G); TR._rist=rs; { const pc=document.createElement('canvas'); pc.width=256; pc.height=384; const q=pc.getContext('2d'); q.fillStyle='rgba(0,0,0,0)'; q.fillRect(0,0,256,384); q.strokeStyle='rgba(245,240,225,.92)'; q.lineWidth=14; q.setLineDash([34,22]); q.strokeRect(14,14,228,356); q.setLineDash([]); q.fillStyle='rgba(245,240,225,.95)'; q.font='bold 86px Impact, Arial Black, sans-serif'; q.textAlign='center'; q.fillText('STOP',128,150); q.font='bold 96px sans-serif'; q.fillText('☕',128,290);
      const pt=new THREE.CanvasTexture(pc); pt.colorSpace=THREE.SRGBColorSpace; pt.anisotropy=4; const pad=new THREE.Mesh(new THREE.PlaneGeometry(4.2,6.3),new THREE.MeshStandardMaterial({map:pt,transparent:true,roughness:1,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4}));
      pad.rotation.x=-Math.PI/2; pad.position.set(CX(rs),hsAt(rs)+.06,-rs); pad.rotation.z=th; pad.renderOrder=2; world.add(pad); }
    const M=(c,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:.8,...o}), B=(w,h,d,m,x,y,z)=>{ const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m); b.position.set(x,y,z); b.castShadow=true; b.receiveShadow=true; G.add(b); return b; };
    // murale TRIAL TEAM 4X4
    const cv=document.createElement('canvas'); cv.width=1024; cv.height=440; const g=cv.getContext('2d'); g.fillStyle='#e9e7df'; g.fillRect(0,0,1024,440); g.strokeStyle='rgba(0,0,0,.08)'; for(let x=0;x<1024;x+=16){ g.beginPath(); g.moveTo(x,0); g.lineTo(x,440); g.stroke(); }
    g.fillStyle='#16181c'; g.font='bold 92px Impact, Arial Black, sans-serif'; g.fillText('TRIAL TEAM',300,120); g.font='bold 120px Impact, Arial Black, sans-serif'; g.fillText('4 X 4',560,300);
    g.fillStyle='#16181c'; g.fillRect(150,170,170,130); g.strokeStyle='#16181c'; g.lineWidth=10; g.strokeRect(160,110,150,70); g.fillStyle='#ffd400'; g.beginPath(); g.moveTo(185,215); g.lineTo(225,232); g.lineTo(195,240); g.fill(); g.beginPath(); g.moveTo(285,215); g.lineTo(245,232); g.lineTo(275,240); g.fill();
    g.fillStyle='#e9e7df'; for(let i=0;i<6;i++) g.fillRect(200+i*14,255,8,26); g.fillStyle='#6b4a3a'; g.strokeStyle='#16181c'; g.lineWidth=3; for(const cx of [95,375]) for(let r=0;r<7;r++) for(let c2=0;c2<3;c2++){ g.beginPath(); g.ellipse(cx-40+c2*40+(r%2)*10,190+r*32,18,11,.3,0,7); g.fill(); g.stroke(); }
    const mt=new THREE.CanvasTexture(cv); mt.anisotropy=4;
    const wallM=M(0xe8e6de), cont=B(2.4,2.6,7,wallM,11.2,1.3,0); 
    const mur=new THREE.Mesh(new THREE.PlaneGeometry(6.6,2.4),new THREE.MeshStandardMaterial({map:mt,roughness:.85})); mur.position.set(9.98,1.3,0); mur.rotation.y=-Math.PI/2; G.add(mur);
    B(2.6,.12,7.2,M(0x2a6a7a),11.2,2.66,0);
    // tettoia
    const poleM=M(0x6d4a30,{metalness:.4,roughness:.6}); for(const [px,pz] of [[4.2,-3.6],[4.2,3.6],[9.4,-3.6],[9.4,3.6]]) B(.1,2.6,.1,poleM,px,1.3,pz);
    const rf=B(5.8,.06,8,M(0x8a9196,{metalness:.5,roughness:.45}),6.8,2.7,0); rf.rotation.z=.06; B(5.9,.08,.12,M(0x2d6fb0),6.8,2.62,-4);
    // teli arrotolati sui pali
    for(const [px,pz] of [[4.2,-3.4],[4.2,1.5]]){ const t=new THREE.Mesh(new THREE.CylinderGeometry(.18,.22,2.2,8),M(0xb9b8a6)); t.position.set(px+.15,1.4,pz); G.add(t); }
    // tavoli rotondi, sedie e cassetta gialla
    const tabM=M(0xd9d6cc); for(const [tx,tz] of [[6.2,-1.6],[7.4,1.6]]){ const t=new THREE.Mesh(new THREE.CylinderGeometry(.75,.75,.05,20),tabM); t.position.set(tx,.78,tz); t.castShadow=true; G.add(t); B(.08,.76,.08,poleM,tx,.38,tz); }
    const chM=M(0x5d9a4a); for(const [cx,cz,r] of [[5.3,-1.1,.6],[7,-2.5,2],[8.3,1.1,-1],[6.6,2.6,3]]){ const c=new THREE.Group(); c.position.set(cx,0,cz); c.rotation.y=r; G.add(c); const sb=(w,h,d,x,y,z)=>{ const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),chM); b.position.set(x,y,z); b.castShadow=true; c.add(b); }; sb(.42,.04,.42,0,.45,0); sb(.42,.5,.04,0,.72,-.2); for(const [lx,lz] of [[-.18,-.18],[.18,-.18],[-.18,.18],[.18,.18]]) sb(.04,.45,.04,lx,.22,lz); }
    B(.6,.32,.42,M(0xf2c40f),7.6,.95,1.4); B(.5,.3,.35,M(0x1d1d1f),6,.95,-1.8);
    // lampioni del campo sportivo dietro
    for(const pz of [-14,12]){ B(.18,11,.18,M(0x9aa0a4,{metalness:.6}),15,5.5,pz); B(1.4,.5,.3,M(0xdddddd,{emissive:0x333333}),15,11,pz); }
    // cartello
    const sc=document.createElement('canvas'); sc.width=256; sc.height=96; const s2=sc.getContext('2d'); s2.fillStyle='#1a1a1a'; s2.fillRect(0,0,256,96); s2.fillStyle='#ffd400'; s2.font='bold 34px Arial Black, sans-serif'; s2.fillText('☕ RISTORO',14,44); s2.fillStyle='#fff'; s2.font='bold 22px Arial'; s2.fillText('fermati qui',60,80);
    const sg=new THREE.Mesh(new THREE.PlaneGeometry(1.6,.6),new THREE.MeshStandardMaterial({map:new THREE.CanvasTexture(sc)})); sg.position.set(2.6,1.6,-9); sg.rotation.y=.3; G.add(sg); B(.06,1.4,.06,poleM,2.6,.7,-9);
  }
  /* campi da calcio di Villastellone accanto al bosco della pista */
  if(TR.id==='trial'){ const c=document.createElement('canvas'); c.width=256; c.height=400; const g=c.getContext('2d');
    for(let i=0;i<10;i++){ g.fillStyle=i%2?'#3f7a33':'#478a3a'; g.fillRect(0,i*40,256,40); } g.strokeStyle='rgba(255,255,255,.9)'; g.lineWidth=3; g.strokeRect(8,8,240,384); g.beginPath(); g.moveTo(8,200); g.lineTo(248,200); g.stroke(); g.beginPath(); g.arc(128,200,34,0,7); g.stroke(); g.strokeRect(68,8,120,60); g.strokeRect(68,332,120,60); g.strokeRect(100,8,56,22); g.strokeRect(100,370,56,22);
    const pt=new THREE.CanvasTexture(c); pt.anisotropy=4; const pm=new THREE.MeshStandardMaterial({map:pt,roughness:.95,polygonOffset:true,polygonOffsetFactor:-2});
    for(const [fs,fd] of [[.22,-78],[.5,-80],[.74,-76]]){ const sC=LEN*fs, yaw=Math.atan2(CX(sC+1)-CX(sC-1),2); const x=CX(sC)+fd, z=-sC; const m=new THREE.Mesh(new THREE.PlaneGeometry(64,100),pm); m.rotation.set(-Math.PI/2,0,-yaw); m.position.set(x,baseH(x,z)+.08,z); m.receiveShadow=true; world.add(m);
      const gp=new THREE.MeshStandardMaterial({color:0xf2f2f2,roughness:.5}); for(const e of [-1,1]){ const go=new THREE.Group(); for(const [px,py,sx,sy] of [[-3.6,1.2,.12,2.44],[3.6,1.2,.12,2.44],[0,2.44,7.4,.12]]){ const b=new THREE.Mesh(new THREE.BoxGeometry(sx,sy,.12),gp); b.position.set(px,py,0); go.add(b); } go.position.set(x+Math.sin(yaw)*0,baseH(x,z),z); go.translateZ(0); go.rotation.y=-yaw; go.position.add(new V(-Math.sin(-yaw)*0,0,0)); const off=new V(0,0,e*49).applyAxisAngle(new V(0,1,0),-yaw); go.position.add(off); world.add(go); } } }
  /* quercia robusta subito dopo la Pozza dell'Ippopotamo: è l'albero buono per il verricello */
  for(const Z of ZONES) if(Z.ippo){ for(const sd of [1,-1]){ const sA=Z.b+5, x=CX(sA)+sd*5.6, z=-sA, y=baseH(x,z); const g=new THREE.Group();
      const tr=new THREE.Mesh(new THREE.CylinderGeometry(.26,.4,7.5,9),new THREE.MeshStandardMaterial({map:tex('t_corteccia'),roughness:.95})); tr.position.y=3.6; tr.castShadow=true; g.add(tr);
      const cm=new THREE.MeshStandardMaterial({color:0x3f5a2a,roughness:.9}); for(let k=0;k<5;k++){ const b=new THREE.Mesh(new THREE.IcosahedronGeometry(1.6+Math.random()*.8,1),cm); b.position.set((Math.random()-.5)*2.6,7.6+Math.random()*1.6,(Math.random()-.5)*2.6); b.castShadow=true; g.add(b); }
      g.position.set(x,y-.1,z); world.add(g); TREES.push({x,z,r:.34}); } }
  TREEB=new Map(); for(const t of TREES){ const k=Math.floor(-t.z/4); if(!TREEB.has(k)) TREEB.set(k,[]); TREEB.get(k).push(t); }
  // pioppi ai bordi del campo militare
  if(TR.theme==='militare'){ const geo=leafGeometry(); const N=380; const im=new THREE.InstancedMesh(geo,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.9,flatShading:true,envMapIntensity:.5}),N);
    const M=new THREE.Matrix4(), Q=new THREE.Quaternion(), S=new THREE.Vector3(), P=new THREE.Vector3(), col=new THREE.Color(); let n=0;
    for(let k=0;k<N*3&&n<N;k++){ const s=-30+RT()*(LEN+100), d=(RT()<.5?-1:1)*(18+RT()*45); const x=CX(s)+d, z=-s, h=8+RT()*7, w=h*(.36+RT()*.1); /* pioppi veri: alti e stretti ma con una chioma, non punte lisce */
      M.compose(P.set(x,baseH(x,z)-.1,z),Q.setFromEuler(new THREE.Euler(0,RT()*6,0)),S.set(w,h,w)); im.setMatrixAt(n,M); col.setHSL(.22+RT()*.06,.35,.38+RT()*.1); im.setColorAt(n++,col); }
    im.count=n; im.castShadow=true; world.add(im); swapToAsset(im,'latifoglia',1.9,[.92,1,.84]); /* stesse latifoglie in foto degli altri percorsi */
    /* alberelli giovani tra la pista e i pioppi (9-18 m): la brughiera della vauda non è un prato vuoto. Generatore di numeri a parte, così il resto del percorso non si sposta */
    { const R2=rng(4471), N2=save.q==='bassa'?40:90, i2=new THREE.InstancedMesh(leafGeometry(),new THREE.MeshStandardMaterial({vertexColors:true,roughness:.9,flatShading:true,envMapIntensity:.5}),N2); let m=0;
      for(let k=0;k<N2*4&&m<N2;k++){ const s=44+R2()*(LEN-90), d=(R2()<.5?-1:1)*(9+R2()*9); if(inFord(s,6)) continue; const x=CX(s)+d, z=-s, h=3.2+R2()*3, w=h*(.5+R2()*.14);
        M.compose(P.set(x,baseH(x,z)-.1,z),Q.setFromEuler(new THREE.Euler(0,R2()*6,0)),S.set(w,h,w)); i2.setMatrixAt(m,M); col.setHSL(.2+R2()*.07,.33,.36+R2()*.1); i2.setColorAt(m++,col); }
      i2.count=m; i2.castShadow=true; world.add(i2); swapToAsset(i2,'latifoglia',1.9,[.9,.98,.8]); } }
  addLandmarks();
  // cespugli ed erba
  if(!neve){
    const bg=new THREE.IcosahedronGeometry(1,1); const bm=new THREE.InstancedMesh(bg,new THREE.MeshStandardMaterial({color:0xffffff,roughness:.95,flatShading:true}),700);
    const M=new THREE.Matrix4(), Q=new THREE.Quaternion(), S=new THREE.Vector3(), P=new THREE.Vector3(), col=new THREE.Color(); let n=0;
    for(let k=0;k<2000&&n<700;k++){ const s=-20+RT()*(LEN+60), d=(RT()<.5?-1:1)*(HALF+1.3+Math.pow(RT(),1.4)*30); if(inFord(s,5)&&Math.abs(d)<20) continue; if(TR.treeline&&s>LEN*(TR.treeline+.15)) continue; if(zoneAt(s).t==='galleria') continue; if(s>LEN-12&&s<LEN+40&&Math.abs(d)<19) continue; const x=CX(s)+d, z=-s, r=.35+RT()*.8;
      M.compose(P.set(x,baseH(x,z)+r*.3,z),Q.setFromEuler(new THREE.Euler(0,RT()*6,0)),S.set(r*1.3,r*.8,r*1.2)); bm.setMatrixAt(n,M); col.setHSL(.2+RT()*.1,.3+RT()*.2,.1+RT()*.08); bm.setColorAt(n++,col); }
    bm.count=n; bm.castShadow=true; bm.receiveShadow=true; world.add(bm); if(!neve) swapToAsset(bm,'cespuglio',2.3,[.85,.95,.8],{sy:2.2,ty:-.36});
    if(!neve&&TR.theme!=='militare'){ const fm=new THREE.InstancedMesh(new THREE.BufferGeometry(),new THREE.MeshStandardMaterial(),420); let nf=0;
      for(let k=0;k<1600&&nf<420;k++){ const s=-10+RT()*(LEN+20), d=(RT()<.5?-1:1)*(HALF+.8+Math.pow(RT(),1.8)*9); if(inWet(s,4)) continue; if(zoneAt(s).t==='galleria') continue; if(s>LEN-12&&s<LEN+40&&Math.abs(d)<19) continue; const x=CX(s)+d, z=-s, h=.5+RT()*.6;
        M.compose(P.set(x,baseH(x,z)-.04,z),Q.setFromEuler(new THREE.Euler(0,RT()*6,0)),S.set(h,h,h)); fm.setMatrixAt(nf++,M); }
      fm.count=nf; fm.receiveShadow=true; world.add(fm); swapToAsset(fm,'felce',1,[.85,.95,.8]); }
    if(!neve&&TR.theme!=='militare'&&save.q!=='bassa'){ // fiori di campo e ciuffi a bordo pista
      const fc=document.createElement('canvas'); fc.width=128; fc.height=96; const g=fc.getContext('2d'); const RF=rng(9);
      for(let i=0;i<26;i++){ const x=8+RF()*112, h=30+RF()*55; g.strokeStyle=`hsl(${85+RF()*25},30%,${24+RF()*12}%)`; g.lineWidth=1.6; g.beginPath(); g.moveTo(x,96); g.quadraticCurveTo(x+(RF()-.5)*14,96-h*.5,x+(RF()-.5)*10,96-h); g.stroke(); }
      const pal=['#e9e6da','#d9c860','#a88fc4','#e9e6da','#cfa84a','#9fb6d6'];
      for(let i=0;i<7;i++){ const x=10+RF()*108, y=8+RF()*50, r=1.4+RF()*1.6, c=pal[i%pal.length]; for(let p=0;p<5;p++){ const a=p/5*6.283; g.fillStyle=c; g.beginPath(); g.arc(x+Math.cos(a)*r,y+Math.sin(a)*r,r*.75,0,6.283); g.fill(); } g.fillStyle='#b99432'; g.beginPath(); g.arc(x,y,r*.6,0,6.283); g.fill(); }
      const ftx=new THREE.CanvasTexture(fc); ftx.colorSpace=THREE.SRGBColorSpace;
      const fq=new THREE.PlaneGeometry(.7,.52); fq.translate(0,.25,0); const fq2=fq.clone(); fq2.rotateY(Math.PI/2); const fg=mergeGeometries([fq,fq2]); { const nn=fg.attributes.normal; for(let k=0;k<nn.count;k++) nn.setXYZ(k,0,1,0); }
      const FN=420, F=new THREE.InstancedMesh(fg,new THREE.MeshStandardMaterial({map:ftx,alphaTest:.5,side:THREE.DoubleSide,roughness:.9}),FN); let nf2=0;
      for(let k=0;k<FN*4&&nf2<FN;k++){ const s=-10+RT()*(LEN+20); if(inWet(s,3)) continue; const zt=zoneAt(s).t; if(zt==='galleria'||zt==='neve'||zt==='ghiaccio') continue; if(TR.treeline&&s>LEN*(TR.treeline+.1)&&RT()<.6) continue; const d=(RT()<.5?-1:1)*(HALF+.45+Math.pow(RT(),2)*5), x=CX(s)+d, z=-s, sc=.7+RT()*.7;
        M.compose(P.set(x,baseH(x,z)-.03,z),Q.setFromEuler(new THREE.Euler(0,RT()*6,0)),S.set(sc,sc*(.8+RT()*.5),sc)); F.setMatrixAt(nf2++,M); }
      F.count=nf2; F.receiveShadow=true; world.add(F);
      // sassi di bordo: quelli che la ruspa ha spinto ai lati
      const SG=stoneGeo(1).clone().scale(.22,.22,.22), SN=520, SM=new THREE.InstancedMesh(SG,rockSkin(new THREE.MeshStandardMaterial({color:0xffffff,roughness:.92,envMapIntensity:.35}),.8),SN); let ns=0;
      for(let k=0;k<SN*3&&ns<SN;k++){ const s=-10+RT()*(LEN+20); if(inWet(s,2)) continue; if(zoneAt(s).t==='galleria') continue; const d=(RT()<.5?-1:1)*(HALF+.15+RT()*1.6), x=CX(s)+d, z=-s, r=.4+Math.pow(RT(),2)*1.5;
        M.compose(P.set(x,baseH(x,z)+.02*r,z),Q.setFromEuler(new THREE.Euler(RT()*3,RT()*6,RT()*3)),S.set(r,r*(.5+RT()*.3),r*(.8+RT()*.4))); SM.setMatrixAt(ns,M); col.setHSL(.08+RT()*.05,.08+RT()*.08,.2+RT()*.16); SM.setColorAt(ns++,col); }
      SM.count=ns; SM.castShadow=true; SM.receiveShadow=true; world.add(SM); }
    const q=new THREE.PlaneGeometry(.75,.55); q.translate(0,.275,0); const q2=q.clone(); q2.rotateY(Math.PI/2); const gg=mergeGeometries([q,q2]);
    const nn=gg.attributes.normal; for(let k=0;k<nn.count;k++) nn.setXYZ(k,0,1,0);
    grassMat=new THREE.MeshStandardMaterial({map:grassTex,alphaTest:.45,side:THREE.DoubleSide,roughness:.95});
    grassMat.onBeforeCompile=sh=>{ sh.uniforms.uT=grassU; sh.uniforms.carP=carU; sh.vertexShader='uniform float uT; uniform vec4 carP;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n float ph=instanceMatrix[3].x*.7+instanceMatrix[3].z*.5; transformed.x+=sin(uT*1.8+ph)*.07*position.y/.55; transformed.z+=cos(uT*1.3+ph)*.05*position.y/.55;'+GBEND).replace('#include <common>','#include <common>\nvarying float vGD;').replace('#include <project_vertex>','#include <project_vertex>\n vGD=length(mvPosition.xyz);'); sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying float vGD;').replace('void main() {','void main() {\n if(vGD<3.2+fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)*1.6) discard;'); }; /* l\'erba davanti alla telecamera sparisce: niente più fili giganti che coprono tutto */
    const GN=QS[save.q].grass; const G=new THREE.InstancedMesh(gg,grassMat,Math.max(1,GN)); n=0;
    const dryG=TR.theme==='militare'||TR.theme==='alpino';
    for(let k=0;k<30000&&n<GN;k++){ const s=-20+RT()*(LEN+60), d=(RT()<.5?-1:1)*(HALF+.35+Math.pow(RT(),1.8)*24); if(inFord(s,3)&&Math.abs(d)<20) continue; { const zt0=zoneAt(s).t; if((zt0==='neve'||zt0==='ghiaccio')&&Math.abs(d)<HALF+3) continue; } if(TR.treeline&&s>LEN*.6&&RT()<.7) continue; if(zoneAt(s).t==='galleria') continue; const x=CX(s)+d, z=-s, sc=.6+RT()*.9;
      M.compose(P.set(x,baseH(x,z)-.03,z),Q.setFromEuler(new THREE.Euler(0,RT()*6,0)),S.set(sc,sc*(.7+RT()*.6),sc)); G.setMatrixAt(n,M); col.setHSL(dryG?.12+RT()*.07:.17+RT()*.13,dryG?.26:.24+RT()*.2,.4+RT()*.3); G.setColorAt(n++,col); }
    G.count=n; G.receiveShadow=true; world.add(G);
    if(GN>0){ const TN=Math.round(GN*.28), T2=new THREE.InstancedMesh(gg,grassMat,TN); let m=0;
      for(let k=0;k<TN*4&&m<TN;k++){ const s=20+RT()*(LEN-30), zt=zoneAt(s).t; if(!['terra','erba','fango','ghiaia'].includes(zt)) continue; if(inWet(s,4)) continue; const edge=RT()<.45, d=edge?(RT()<.5?-1:1)*(HALF-.3+RT()*.9):(RT()-.5)*.55; const x=CX(s)+d, z=-s, sc=.8+RT()*.7;
        M.compose(P.set(x,height(x,z)-.05,z),Q.setFromEuler(new THREE.Euler(0,RT()*6,0)),S.set(sc*.8,sc*(1.1+RT()*.7),sc*.8)); T2.setMatrixAt(m,M); col.setHSL(dryG?.12+RT()*.05:.19+RT()*.07,dryG?.32:.4,.42+RT()*.2); T2.setColorAt(m++,col); }
      T2.count=m; T2.receiveShadow=true; world.add(T2); }
  }
  { const pn=neve?'neve':TR.flat?'pianura':(TR.theme==='alpino'||TR.id==='colle')?'alpi':'colli'; HAZE.set({neve:0x7e8aa3,pianura:0x93a487,alpi:0x9cb0c8,colli:0x8f776c}[pn]); HAZEK=neve?0:pn==='alpi'?.6:.7; } /* la foschia prende la tinta del panorama fotografico che c'è dietro */
  if(TR.panoS){ const ps=TR.panoS, y=TR.theme==='militare'?hsAt(ps)-26:Math.min(hsAt(ps)-122,hsAt(Math.max(0,ps-420))-70), vt=tex('valle'); vt.wrapS=vt.wrapT=THREE.MirroredRepeatWrapping; vt.repeat.set(3.2,3.2); const vf=new THREE.Mesh(new THREE.PlaneGeometry(4000,4000).rotateX(-Math.PI/2),new THREE.MeshStandardMaterial({color:neve?0xdfe6ee:0xffffff,map:vt,roughness:1,envMapIntensity:.4})); { const k='valle'+neve+HAZE.getHexString(); vf.material.customProgramCacheKey=()=>k; } vf.material.onBeforeCompile=sh=>{ sh.uniforms.panoFog=panoFog; sh.fragmentShader='uniform float panoFog;\n'+sh.fragmentShader.replace('#include <fog_fragment>',''); if(neve) sh.fragmentShader=sh.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n diffuseColor.rgb=diffuse*mix(.3,1.05,smoothstep(.02,.4,dot(sampledDiffuseColor.rgb,vec3(.33)))); /* v192: valle innevata con boschi e campi, non un piano grigio */'); sh.fragmentShader=sh.fragmentShader.replace('#include <dithering_fragment>','#include <dithering_fragment>\n gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3('+(neve?'.07,.1,.18':HAZE.r.toFixed(3)+','+HAZE.g.toFixed(3)+','+HAZE.b.toFixed(3))+'),clamp(length(vViewPosition)/2600.,0.,.4));\n gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,panoFog);'); }; vf.position.set(CX(ps)+1700,y,-ps); /* fondovalle: foschia leggera e sua, non la nebbia della pista che lo faceva sembrare un lago grigio */ world.add(vf); world.userData.valle=vf; }
  // foschia nelle valli: veli bassi dove il terreno scende sotto la pista
  if(save.q!=='bassa'&&!neve){ const RM=rng(77+TR.id.length), mat=new THREE.MeshBasicMaterial({map:blobTex,color:TR.night?0x55606e:0xe8edf0,transparent:true,opacity:WX==='nebbia'||WX==='pioggia'?.42:.2,depthWrite:false,fog:true}); const mist=[]; 
    for(let k=0;k<400&&mist.length<26;k++){ const ss=RM()*LEN, d=(RM()<.5?-1:1)*(70+RM()*90), x=CX(ss)+d, z=-ss, h=baseH(x,z); if(h>hsAt(ss)-12) continue; /* veli di foschia solo lontano e in basso: vicino sembravano un lago piatto */ const sz=30+RM()*45, m=new THREE.Mesh(new THREE.PlaneGeometry(sz,sz*.7).rotateX(-Math.PI/2),mat); m.position.set(x,h+2+RM()*4,z); m.rotation.y=RM()*6; m.renderOrder=2; m.material=mat.clone(); m.userData.op=mat.opacity; world.add(m); mist.push(m); }
    world.userData.mist=mist;
  // raggi di sole tra gli alberi
    if(!TR.night&&TR.theme!=='militare'){ const c=document.createElement('canvas'); c.width=32; c.height=128; const g=c.getContext('2d'); const gr=g.createLinearGradient(0,0,0,128); gr.addColorStop(0,'rgba(255,240,200,0)'); gr.addColorStop(.35,'rgba(255,240,200,.9)'); gr.addColorStop(1,'rgba(255,240,200,0)'); g.fillStyle=gr; g.fillRect(0,0,32,128); const hg=g.createLinearGradient(0,0,32,0); hg.addColorStop(0,'rgba(0,0,0,1)'); hg.addColorStop(.5,'rgba(0,0,0,0)'); hg.addColorStop(1,'rgba(0,0,0,1)'); g.globalCompositeOperation='destination-out'; g.fillStyle=hg; g.fillRect(0,0,32,128);
      const tx=new THREE.CanvasTexture(c), sm=new THREE.MeshBasicMaterial({map:tx,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,fog:false}); const shafts=[];
      for(let i=0;i<9;i++){ const m=new THREE.Mesh(new THREE.PlaneGeometry(1.6+Math.random()*2.2,22),sm); m.userData.o=new V((Math.random()-.5)*26,0,-6-Math.random()*30); world.add(m); shafts.push(m); } world.userData.shafts=shafts; world.userData.shaftM=sm; } }
  // catene di montagne sullo sfondo: creste vere con canaloni, nevai e foschia, diverse per ogni zona del Piemonte
  { const ST=STY[TR.id]||STY.colle, RM=rng(3+TR.id.length); const hz=neve?new THREE.Color(0x1a2440):new THREE.Color(ST.haze||0xc9d6e2);
    { const pn=neve?'neve':TR.flat?'pianura':(TR.theme==='alpino'||TR.id==='colle')?'alpi':'colli', pt=tex('pan_'+pn+'.webp',false); pt.wrapS=THREE.RepeatWrapping; pt.repeat.set(3,1); pt.anisotropy=4; const R=950, H=340, y0=hsAt(LEN/2)-120;
      const cyl=new THREE.Mesh(new THREE.CylinderGeometry(R,R,H,96,1,true),new THREE.MeshBasicMaterial({map:pt,transparent:true,alphaTest:.02,side:THREE.BackSide,depthWrite:false,color:TR.night?0x47506a:0xf2f2f2})); cyl.material.onBeforeCompile=sh=>{ sh.uniforms.panoFog=panoFog; sh.fragmentShader='uniform float panoFog;\n'+sh.fragmentShader.replace('#include <fog_fragment>','gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,panoFog);'); }; /* v193: le montagne in foto prendono la stessa foschia di pendii e alberi */ cyl.position.set(CX(LEN/2),y0+H/2,-LEN/2); cyl.renderOrder=-1; cyl.frustumCulled=false; world.add(cyl); world.userData.pano=cyl; }
    for(const [R0,H0,amp,hzK,seed] of []){ if(!H0) continue;
      const NA=320, NR=7, P=[], C=[], I=[], cx=CX(LEN/2), cz=-LEN/2, rock=new THREE.Color(neve?0x3f4658:ST.rock||0x5f6b73), grassC=new THREE.Color(ST.slope||0x4f5f3c), snowC=new THREE.Color(neve?0xdfe6f2:0xf3f6fa);
      for(let a=0;a<=NA;a++){ const an=a/NA*Math.PI*2; let ridge=0, f=1, w=1; for(let o=0;o<5;o++){ const n=vnoise(an*3*f+seed*13.7,o*7.1+seed); ridge+=w*(1-Math.abs(n*2-1)); f*=2.15; w*=.5; } ridge=Math.pow(ridge/1.9,1.6);
        const dirB=ST.dir!=null?.55+.45*Math.max(0,Math.cos(an-ST.dir)):1, Hmax=H0*(.35+ridge)*dirB*amp*(1+.15*vnoise(an*9,seed));
        for(let r=0;r<=NR;r++){ const t=r/NR, rad=R0+(1-t)*R0*.35, gul=(vnoise(an*40+seed,t*3)-.5)*.18*t, h=Hmax*Math.pow(t,1.15)*(1+gul)-25; const x=cx+Math.cos(an)*rad, z=cz+Math.sin(an)*rad; P.push(x,h+hsAt(LEN/2)*.6,z);
          const sl=ST.snow!=null?ST.snow:.7, isSnow=t>.55&&h>H0*sl*(.85+vnoise(an*25,r)*.3), c=(isSnow?snowC:t<.4&&ST.slope?grassC:rock).clone(); if(!isSnow) c.multiplyScalar(.82+vnoise(an*60,t*5)*.36); c.lerp(hz,hzK+(1-t)*.15); C.push(c.r,c.g,c.b); } }
      for(let a=0;a<NA;a++) for(let r=0;r<NR;r++){ const q=a*(NR+1)+r; I.push(q,q+1,q+NR+1,q+1,q+NR+2,q+NR+1); }
      const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(P,3)); g.setAttribute('color',new THREE.Float32BufferAttribute(C,3)); g.setIndex(I); g.computeVertexNormals();
      const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({vertexColors:true,roughness:1,flatShading:true,fog:false,side:THREE.DoubleSide})); m.frustumCulled=false; world.add(m); }
    // il Monviso dal Mombracco: la piramide che si vede da tutto il Piemonte
    if(false&&ST.monviso){ const g=new THREE.ConeGeometry(150,330,5,8); const p=g.attributes.position, c=new Float32Array(p.count*3); for(let i=0;i<p.count;i++){ const y=p.getY(i), t=(y+165)/330; p.setX(i,p.getX(i)*(1+(vnoise(i*.7,3)-.5)*.25*(1-t))); const cc=new THREE.Color(t>.55?0xf2f5fa:0x5d6870); cc.lerp(hz,.35); c[i*3]=cc.r; c[i*3+1]=cc.g; c[i*3+2]=cc.b; } g.computeVertexNormals(); g.setAttribute('color',new THREE.BufferAttribute(c,3));
      const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({vertexColors:true,roughness:1,flatShading:true,fog:false})); m.position.set(CX(LEN)+260,hsAt(LEN)+70,-LEN-380); m.rotation.y=.4; world.add(m); } }
  sceneryFor(RT);
  // ometto di pietre in vetta
  if(TR.camp.mark==='cairn'||TR.camp.mark==='sommelier'){ const mat=rockSkin(new THREE.MeshStandardMaterial({color:0x8d887e,roughness:.95,envMapIntensity:.35}),1.1,.2), sV=LEN+4, x0=CX(sV)+8, y0=baseH(x0,-sV), RO=rng(23);
    /* v196: sassi piatti impilati con la roccia in foto (prima cinque poliedri grigi), e ci si gira intorno */
    const sasso=(x,y,z,r,h)=>{ const m=new THREE.Mesh(stoneGeo(2),mat); m.scale.set(r*(1+RO()*.2),h,r*(.85+RO()*.2)); m.rotation.y=RO()*6.3; m.position.set(x,y,z); m.castShadow=m.receiveShadow=true; world.add(m); };
    let y=y0; for(let k=0;k<8;k++){ const r=.68-k*.07, h=.27-k*.014; sasso(x0+(RO()-.5)*.12,y+h*.45,-sV+(RO()-.5)*.12,r,h); y+=h*1.02; }
    for(let k=0;k<6;k++){ const a=k/6*6.28+RO()*.5, X=x0+Math.cos(a)*.75, Z=-sV+Math.sin(a)*.75, r=.2+RO()*.14; sasso(X,baseH(X,Z)+r*.3,Z,r,r*.8); }
    addWall(x0,-sV,.6,.6,0); }
  // neve che cade
  if(neve){ const N=2200, g=new THREE.BufferGeometry(), p=new Float32Array(N*3); for(let i=0;i<N;i++){ p[i*3]=(Math.random()-.5)*60; p[i*3+1]=Math.random()*24; p[i*3+2]=(Math.random()-.5)*60; }
    g.setAttribute('position',new THREE.BufferAttribute(p,3)); snow=new THREE.Points(g,new THREE.PointsMaterial({color:0xffffff,size:.09,transparent:true,opacity:.85,depthWrite:false})); snow.frustumCulled=false; world.add(snow); }
  fogBase(); /* col sereno la foschia è leggera: le montagne lontane tengono il loro colore invece di diventare lastre grigie davanti al panorama */
  clearRuts(); envT=-9; skyNow=-1;
}
function fogBase(){ const neve=TR.theme==='neve'; scene.fog.near=neve?25:150; scene.fog.far=neve?150:TR.theme==='alpino'?1700:1500; } /* v193: vale anche quando si rifà lo stesso percorso, prima dal secondo giro la foschia tornava grigia e vicina */
const grassU={value:0}, carU={value:new THREE.Vector4(0,0,0,-1)};
const GBEND=`
 { vec2 ip=instanceMatrix[3].xz; vec2 v=ip-carP.xy; vec2 f=vec2(sin(carP.z),cos(carP.z)); float al=dot(v,f), ac=dot(v,vec2(-f.y,f.x));
   float ex=max(abs(al)-2.4,0.)+max(abs(ac)-1.05,0.); float k=1.-smoothstep(0.,1.1,ex);
   vec2 dir=normalize(v+vec2(.0001)); float hy=transformed.y; transformed.y*=1.-.82*k; transformed.x+=dir.x*k*hy*.9; transformed.z+=dir.y*k*hy*.9; }`;
/* ---------- Fuoristrada ---------- */
const car=new THREE.Group(); scene.add(car);
const wheels=[]; // mesh visive
const WH=[ {x:-.82,z:-1.38,f:1},{x:.82,z:-1.38,f:1},{x:-.82,z:1.35,f:0},{x:.82,z:1.35,f:0} ];
const carLamps={head:[],tail:[]}, bodyMats=[], MUDC=new THREE.Color(0x4a3420);
const COMY=.8, MOUNTY=.41-COMY+.22; let LN=.42, RW=.41;
