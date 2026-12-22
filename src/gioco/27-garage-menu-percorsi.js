const el=(t,cls,txt)=>{ const e=document.createElement(t); if(cls) e.className=cls; if(txt!=null) e.textContent=txt; return e; };
function toGarage(){ document.body.classList.remove('drv'); shS=-1; if(prevVeh&&!(st.running||campMode)){}  if(rec) rec.r.stop(); WX='sereno'; if(cs) clearCamp(); st.running=false; hideRunUI(); $('#gar').hidden=false; renderGarage(); auSilence(); }
function auSilence(){ if(!AC) return; if(engS) engS.out.gain.setTargetAtTime(0,AC.currentTime,.05); for(const n of [eng,turbo,rush,suck,AC.gravel,AC.sizz,AC.win]) if(n) auSet(n,0,.05); if(eng) eng.g2.gain.setTargetAtTime(0,AC.currentTime,.05); musicStop(); }
function broken(){ return Object.keys(DMGN).filter(k=>save.dmg[k]>=100); }
function unmount(k){ if(!own(k)) return; for(const [k2,u2] of Object.entries(UPG)) if(u2.req===k&&own(k2)) unmount(k2); save.own[k]=false; save.money+=UPG[k].price; persist(); applyUpgrades(); }
function renderGarage(){
  $('#garM').textContent=eur(save.money); const T=TRACKS[save.track]; $('#garGoS').textContent='la tua uscita: '+T.name+(T.night?' · notturna':'')+' · '+METEO[save.meteo].ic+' '+METEO[save.meteo].n+' · '+VEHS[prevVeh||save.veh].n+(prevVeh?' (giro di prova)':'');
  document.querySelectorAll('.tabs button').forEach(b=>b.classList.toggle('on',b.dataset.t===garTab));
  const L=$('#garList'); L.innerHTML='';
  if(garTab==='mezzo'||garTab==='campo'||garTab==='elabora'){
    if(garTab==='mezzo'){ L.append(el('p','howto','Tocca un fuoristrada per aprire la sua scheda: lo vedi girare a 360°, ci sono tutte le caratteristiche e puoi provarlo gratis.')); L.append(el('p','sec','I fuoristrada'));
      const grid=el('div','vgrid'); for(const [k,v] of Object.entries(VEHS)){ if(v.hide) continue; const cur=(prevVeh||save.veh)===k, o=save.vehOwn[k]; const c=el('button','vcard'+(cur?' sel':'')+(o?' own':''));
        if(v.model&&VMOD[v.model]&&v.model!=='terrano'){ const im=document.createElement('img'); im.decoding='async'; im.alt=v.n; im.onerror=()=>im.replaceWith(el('i','vph','🚙')); im.src=VBASE+'thumbs/'+v.model+'.webp'; c.append(im); } else c.append(el('i','vph','🚙'));
        c.append(el('b','',v.n), el('small','',save.veh===k?'✔ In uso':o?'Tuo':eur(v.price))); c.addEventListener('click',()=>openVeh(k)); grid.append(c); }
      L.append(grid);
      const gb=el('button','big','⚙️ Elabora il mezzo: motore, snorkel, rialzo, gomme…'); gb.style.fontSize='17px'; gb.addEventListener('click',()=>{ garTab='elabora'; renderGarage(); $('#gar').scrollTop=0; }); L.append(gb); }
    else if(garTab==='elabora'){ L.append(el('p','howto',`Gomme montate: ${TYRE_NAME[tyreKey()]}. I pezzi valgono per tutti i mezzi, si vedono sul fuoristrada e cambiano davvero come si guida. Puoi smontarli quando vuoi: ti ridanno tutti i soldi.`));
      const tot=Object.entries(UPG).filter(([k,u])=>u.cat==='mezzo'&&own(k)).reduce((a,[k,u])=>a+u.price,0); if(tot){ const rb=el('button','big ghost','↺ Smonta tutto e riprendi '+eur(tot)); rb.addEventListener('click',()=>{ for(const [k,u] of Object.entries(UPG)) if(u.cat==='mezzo'&&own(k)) unmount(k); auThud(.5); renderGarage(); }); L.append(rb); }
      L.append(el('p','sec','Adesivi')); save.stk=save.stk||{}; save.stkOwn=save.stkOwn||{};
      for(const [k,S] of Object.entries(STK)){ const it=el('div','item hasIc'), im=el('img','upIc'); im.src=S.src(); im.alt=''; im.style.objectFit='contain'; it.append(im,el('h3','',S.n),el('p','',`Adesivo ${S.d}. Si vede sui fuoristrada 3D.`)); const b=el('button','buy'), o=save.stkOwn[k], on=save.stk[k];
        b.textContent=o?(on?'✔ Attaccato · togli':'Riattacca'):'Compra · '+eur(STK_PRICE); if(on) b.classList.add('own'); if(!o&&save.money<STK_PRICE) b.disabled=true;
        b.addEventListener('click',()=>{ if(!save.stkOwn[k]){ if(save.money<STK_PRICE) return; save.money-=STK_PRICE; save.stkOwn[k]=1; save.stk[k]=1; toast('🏷️ Adesivo attaccato',S.n+' '+S.d); } else save.stk[k]=!save.stk[k]; persist(); auThud(.3); applyStickers(); renderGarage(); }); it.append(b); L.append(it); } }
    else L.append(el('p','howto','Si parte col kit base: amaca, accetta, acciarino e brace. Gli attrezzi migliori allargano la zona buona delle barre al campo.'));
    let grp='';
    if(garTab!=='mezzo') for(const [k,u] of Object.entries(UPG)){ if(u.cat!==(garTab==='elabora'?'mezzo':garTab)) continue;
      if(u.g!==grp){ grp=u.g; L.append(el('p','sec',grp)); }
      const it=el('div','item'+(IMGS['ic_'+k]?' hasIc':'')); if(IMGS['ic_'+k]){ const im=el('img','upIc'); im.src=IMGS['ic_'+k]; im.alt=''; it.append(im); } it.append(el('h3','',u.name));
      const b=el('button','buy'); const o=own(k), lockd=u.req&&!own(u.req);
      if(o){ b.textContent='Smonta · +'+eur(u.price); b.classList.add('own','sell'); b.addEventListener('click',()=>{ unmount(k); auThud(.3); renderGarage(); }); if(k==='winch'){ const pv=el('button','buy prv','🎓 Prova'); pv.addEventListener('click',()=>winchTrial()); it.append(pv); } }
      else if(lockd){ b.textContent='Serve prima'; b.disabled=true; }
      else { b.textContent=eur(u.price); if(save.money<u.price) b.disabled=true; b.addEventListener('click',()=>{ if(save.money<u.price) return; save.money-=u.price; save.own[k]=true; persist(); auBurst(2400,.15,.2,'bandpass',4); renderGarage(); if(k==='winch'&&!save.winchTut) winchOffer(); }); }
      it.append(b, el('p','',u.desc+(lockd?` Serve: ${UPG[u.req].name}.`:'')), el('span','fx',u.fx)); L.append(it); }
  }
  if(garTab==='officina'){
    { const d=Math.round((save.dirt||0)*100); const it=el('div','item'); it.append(el('h3','',`🧽 Lavaggio · fango ${d}%`)); const b=el('button','buy'); b.textContent=d?'Lava 25 €':'Pulito'; b.disabled=!d||save.money<25; if(!d) b.classList.add('own'); b.addEventListener('click',()=>{ save.money-=25; save.dirt=0; st.dirt=0; DIRT.value=0; persist(); auBurst(5000,1.2,.2,'highpass',.6); renderGarage(); }); it.append(b,el('p','','Idropulitrice e spazzolone: il fango resta attaccato da un\'uscita all\'altra. Sporco fa più figo nelle foto, pulito si vende meglio.')); L.append(it); }
    const br=broken(); L.append(el('p','howto',br.length?'Prima di ripartire devi riparare quello che è rotto.':'I danni restano da un\'uscita all\'altra: un mezzo malconcio si rompe prima.'));
    let totC=0;
    for(const [k,[nm,eu]] of Object.entries(DMGN)){ const v=Math.round(save.dmg[k]||0), c=v*eu; totC+=c;
      const it=el('div','item'); it.append(el('h3','',`${nm} · ${v}%`)); const b=el('button','buy'); const part=save.money<c&&save.money>=eu; b.textContent=v?(part?`Ripara ${Math.floor(save.money/eu)}% · ${eur(Math.floor(save.money/eu)*eu)}`:`Ripara ${eur(c)}`):'A posto'; b.disabled=!v||save.money<eu; if(!v) b.classList.add('own');
      b.addEventListener('click',()=>{ const pts=Math.min(v,Math.floor(save.money/eu)); if(pts<=0) return; save.money-=pts*eu; save.dmg[k]=Math.max(0,v-pts); persist(); auThud(.4); renderGarage(); });
      const bar=el('div','dbar'); const i=el('i'); i.style.setProperty('--v',v+'%'); i.style.setProperty('--c',v>70?'var(--rosso)':v>40?'#e8b13c':'var(--ok)'); bar.append(i); it.append(b,bar); L.append(it); }
    const brk=broken(); if(brk.length&&save.money<brk.reduce((a,k)=>a+Math.round(save.dmg[k])*DMGN[k][1],0)){
      const b=el('button','big repFree','🔧 Alla buona da Purcello · gratis'); b.addEventListener('click',()=>{ for(const k of Object.keys(DMGN)) if(save.dmg[k]>40) save.dmg[k]=40; persist(); auThud(.5); toast('Sistemato con fil di ferro','Purcello rimette in sesto il mezzo: tutti i pezzi tornano almeno al 60%. Guida piano!'); renderGarage(); });
      L.append(el('p','howto','Non hai abbastanza soldi per riparare: Purcello ti sistema il mezzo alla buona, gratis: tutti i pezzi tornano almeno al 60%.')); L.append(b); }
    if(totC){ const b=el('button','big repPay',`Ripara tutto come nuovo · ${eur(totC)}`); b.disabled=save.money<totC; b.style.opacity=b.disabled?.5:1; b.addEventListener('click',()=>{ if(save.money<totC) return; save.money-=totC; for(const k in DMGN) save.dmg[k]=0; persist(); auThud(.5); renderGarage(); }); L.append(b); }
    L.append(el('p','sec','Pressione gomme alla partenza'));
    const sg=el('div','seg'); [['2,4 bar','sterrato veloce'],['1,6 bar','il giusto'],['1,0 bar','fango e sassi']].forEach(([a,b2],i)=>{ const bt=el('button',save.pressure===i?'on':''); bt.append(a,el('small','',b2)); bt.addEventListener('click',()=>{ save.pressure=i; persist(); renderGarage(); }); sg.append(bt); }); L.append(sg);
    L.append(el('p','howto',own('comp')?'Col compressore cambi pressione anche sul tracciato, da fermo.':'Sul tracciato puoi solo sgonfiare, da fermo. Per rigonfiare serve il compressore.'));
  }
  if(garTab==='tracciati'){
    L.append(el('p','sec','Scegli il percorso'));
    { /* cartoline dei percorsi: foto, stelle e premio; si scorrono di lato */ const row=el('div','trkRow'); let selEl=null;
      for(const T of UNL.map(k=>TRACKS[k])){ const lk=T.locked&&T.locked(); const c=el('button','trkCard'+(save.track===T.id?' sel':'')+(lk?' lk':'')); if(IMGS['trk_'+T.id]) c.style.backgroundImage=`url(${IMGS['trk_'+T.id]})`;
        c.innerHTML=`<span class="tN">${T.name}${T.night?' 🌙':''}${weekOpen(T.id)?' 🏁':''}</span><span class="tS">${starsTxt(T.id)}</span><span class="tR">${lk?'🔒 '+(T.needSt?T.needSt+' ★':'bloccato')+(T.buy?' o '+eur(T.buy):''):eur(T.reward)}</span>`;
        c.addEventListener('click',()=>{ if(lk){ const pv=TRACKS[UNL[UNL.indexOf(T.id)-1]], pr=T.buy||0;
            if(pr&&c.dataset.ask&&Date.now()-c.dataset.ask<6000&&save.money>=pr){ save.money-=pr; (save.bought=save.bought||{})[T.id]=1; save.track=T.id; persist(); auBurst(2400,.15,.2,'bandpass',4); toast('🔓 '+T.name+' sbloccato','pagato '+eur(pr)+' · è il tuo prossimo giro'); renderGarage(); renderBoard(); return; }
            c.dataset.ask=Date.now(); toast('🔒 '+T.name+' è bloccato',(T.needSt?`si apre finendo ${pv?pv.name:'il percorso prima'} o con ${T.needSt} stelle (ne hai ${totStars()})`:'si sblocca finendo Lombardore')+(pr?(save.money>=pr?` · oppure tocca ancora per sbloccarlo subito con ${eur(pr)}`:` · oppure sbloccalo con ${eur(pr)} (ne hai ${eur(save.money)})`):''),6000); c.animate([{transform:'translateX(0)'},{transform:'translateX(-7px)'},{transform:'translateX(7px)'},{transform:'translateX(0)'}],{duration:260}); return; } save.track=T.id; persist(); renderGarage(); renderBoard(); });
        row.append(c); if(save.track===T.id) selEl=c; }
      L.append(row); if(selEl) requestAnimationFrame(()=>selEl.scrollIntoView({inline:'center',block:'nearest'}));
      const T=TRACKS[save.track]; const it=el('div','item sel'); it.append(el('h3','',T.name+(T.night?' · notturna':'')), el('p','',T.sub+(T.gpx?`. Curve e pendenze dalla traccia GPS vera: ${String(T.gpx.km).replace('.',',')} km, da ${T.gpx.q[0]} a ${T.gpx.q[1]} m`:'')+`. Compenso ${eur(T.reward)}.`), (()=>{ const f=el('span','fx',`${starsTxt(T.id)} · `+(save.best[T.id]?`record ${fmtT1(save.best[T.id])} · `:'')+`obiettivo ⏱️ ${fmtT1(parT(T))} · 🥇 ${fmtT1(parT(T)*.82)}`); return f; })()); L.append(it); }
    { const D=dailyInfo(), done=(save.daily||{})[D.key]; const db=el('button','big daily'); db.innerHTML=`🗓️ Sfida del giorno<small>${TRACKS[D.track].name} · ${METEO[D.meteo].ic} ${METEO[D.meteo].n}${done?' · tuo tempo '+fmtT1(done):''}</small>`; db.addEventListener('click',()=>{ save.track=D.track; save.meteo=D.meteo; persist(); dailyGo=D.key; $('#garGo').click(); }); L.append(db, el('p','howto','Stesso percorso e stesso meteo per tutti oggi: si gareggia sul tempo, nella classifica del giorno.')); }
    L.append(el('p','sec','⏱️ Gara veloce · un minuto, aperta a tutti'));
    for(const [k,P] of Object.entries(SPRINTS)){ const rows=(boardData&&boardData[k])||[], it=el('div','item'); it.append(el('h3','',P.name),el('p','',`${P.sub} · ${TRACKS[P.tr].name}`+(save.spBest&&save.spBest[k]?` · tuo record ${fmtT1(save.spBest[k])}`:'')+(rows[0]?` · 1º ${rows[0].n} ${fmtT1(rows[0].t)}`:''))); const b=el('button','buy','Gioca ›'); b.addEventListener('click',()=>sprintStart(k)); it.append(b); L.append(it); } /* v182: in alto e non più in fondo alla pagina */
    L.append(el('p','sec','Come vuoi giocare')); { const sg=el('div','seg'); sg.style.gridTemplateColumns='1fr 1fr'; for(const [v,n,d] of [[false,'🚙 Guida + campo','si sale e poi festa in vetta'],[true,'🏁 Solo guida','arrivi in vetta e finisce lì']]){ const bt=el('button',!!save.onlyDrive===v?'on':''); bt.append(n,el('small','',d)); bt.addEventListener('click',()=>{ save.onlyDrive=v; persist(); renderGarage(); }); sg.append(bt); } L.append(sg); }
    { const qb=el('button','ghost','🎵 Solo gioco musicale'); qb.addEventListener('click',()=>quickCamp('festa')); const qc=el('button','ghost','🎉 Vai subito al campo base'); qc.addEventListener('click',()=>quickCamp()); L.append(qb,qc, el('p','howto','Senza guidare: «Solo gioco musicale» ti porta dritto alla sfida di ballo con gli amici; «Vai subito al campo» parte dalla cena in poi.')); }
    L.append(el('p','sec','Meteo della prossima uscita')); { const sg=el('div','seg'); sg.style.gridTemplateColumns='repeat(3,1fr)'; for(const [k,m] of Object.entries(METEO)){ const bt=el('button',save.meteo===k?'on':''); bt.append(m.ic+' '+m.n,el('small','',m.txt.split('·').pop().trim())); bt.addEventListener('click',()=>{ save.meteo=k; persist(); renderGarage(); }); sg.append(bt); } L.append(sg); L.append(el('p','howto',METEO[save.meteo].ic+' '+METEO[save.meteo].txt+'.')); }
    L.append(el('p','sec',`Classifica · ${TRACKS[save.track].name}`));
    const bd=el('div','board'); bd.id='board'; L.append(bd);
    const nk=el('div','nick'); const inp=el('input'); inp.id='nick'; inp.maxLength=16; inp.placeholder='Il tuo nome in classifica'; inp.value=save.name||''; const sv=el('button','', 'Salva');
    sv.addEventListener('click',()=>{ save.name=cleanNick(inp.value); persist(); inp.value=save.name; sv.textContent=save.name?'Salvato':'Tolto'; setTimeout(()=>sv.textContent='Salva',1200); renderBoard(); flushScores(); }); nk.append(inp,sv); L.append(nk);
    { const cp=el('p','muted'); cp.style.cssText='font-size:13px;margin:8px 0 4px'; cp.innerHTML='Codice di questo telefono: <b style="letter-spacing:1px;user-select:all">'+CODE+'</b> · ti serve per usare lo stesso nome su un altro telefono.'; const ck=el('div','nick'); const ci=el('input'); ci.id='codeIn'; ci.maxLength=8; ci.placeholder='Codice di un altro telefono'; ci.autocapitalize='off'; ci.autocomplete='off'; ci.spellcheck=false; const cb=el('button','','Usa'); cb.addEventListener('click',()=>{ if(!ci.value.trim()) return; if(setCode(ci.value)){ ci.value=''; toast('Codice impostato','ora scrivi il tuo nome e premi Salva: i tempi vanno sullo stesso nome',5200); renderGarage(); } else toast('Codice non valido','sono 8 lettere e numeri, lo leggi in Percorsi sull\'altro telefono',4200); }); ck.append(ci,cb); if((save.best||{})[save.track]){ const sh=el('button','ghost','📲 Sfida un amico su '+TRACKS[save.track].name); sh.style.cssText='width:100%;margin:6px 0 2px'; sh.addEventListener('click',()=>shareChallenge(save.track)); L.append(sh); }
      { const G=(boardData&&boardData._gn&&boardData._gn[save.track])||{}, me=(save.name||'').toLowerCase(), names=Object.keys(G).filter(n=>n.toLowerCase()!==me).sort((a,b)=>G[a]-G[b]);
        if(names.length){ L.append(el('p','sec','👻 Fantasma da inseguire su '+TRACKS[save.track].name)); const sg=el('div','seg'); sg.style.gridTemplateColumns='repeat(auto-fit,minmax(90px,1fr))'; save.ghPick=save.ghPick||{}; const cur=save.ghPick[save.track]||'';
          for(const [v,n] of [['','Il primo'],...names.map(x=>[x,x+' · '+fmtT1(G[x])])]){ const bt=el('button',cur===v?'on':''); bt.append(n); bt.addEventListener('click',()=>{ save.ghPick[save.track]=v; persist(); renderGarage(); }); sg.append(bt); } L.append(sg); } }
      L.append(cp,ck); }
    renderBoard();
  }
}
document.querySelectorAll('.tabs button').forEach(b=>b.addEventListener('click',()=>{ garTab=b.dataset.t; renderGarage(); $('#gar').scrollTop=0; }));
$('#garGo').addEventListener('click',()=>{ if(!save.name&&!preAsked&&!practiceGo&&!prevVeh){ preStart(); return; } if(TOUCH&&!save.ctlMode&&!practiceGo){ ctlPick(()=>$('#garGo').click()); return; } auInit(); askSensors(); tilt.seen=0; const br=broken(); if(br.length){ garTab='officina'; renderGarage(); $('#gar').scrollTop=0; toast('Mezzo rotto: '+br.map(k=>DMGN[k][0].toLowerCase()).join(', '),'riparalo qui in officina (se non hai soldi c\'è la riparazione alla buona)'); return; }
  const T=TRACKS[save.track]; if(T.locked&&T.locked()&&!practiceGo&&!(sprintGo&&SPRINTS[sprintGo]&&SPRINTS[sprintGo].tr===save.track)&&!(save.chal&&save.chal.id===save.track)){ save.track='colle'; } practiceGo=false;
  let spg=sprintGo; sprintGo=null; if(spg&&SPRINTS[spg]&&SPRINTS[spg].tr!==save.track) spg=null;
  $('#gar').hidden=true; $('#load').textContent=''; startRun(); calibrate();
  if(spg){ const P=SPRINTS[spg]; reset(safeSpot(P.a)); st.time=0; st.sprint={id:spg,a:P.a,b:P.b,t0:0}; toast('⏱️ Gara veloce: '+P.name,`traguardo tra ${Math.round(P.b-P.a)} m · il tempo parte adesso`,4500); }
  else toast(TRACKS[save.track].name,TRACKS[save.track].night?'notturna: accendi i fari, piano sul ghiaccio':'gas col pulsante verde, sterzo inclinando'); });

