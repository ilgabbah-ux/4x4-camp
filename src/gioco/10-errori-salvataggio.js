/* errori sui telefoni: i primi 10 diversi di ogni giorno finiscono nel foglio Errori della classifica (dalla v176) */
const ERRQ=[], ERRSEEN=new Set(); let errT=null;
function errLog(m,w){ try{ m=String(m||'').slice(0,300); const key=m.slice(0,120); if(!m||ERRSEEN.has(key)||ERRSEEN.size>=10) return; ERRSEEN.add(key);
  const d=new Date().toISOString().slice(0,10); let K={}; try{ K=JSON.parse(localStorage.getItem('ridotte-err')||'{}'); }catch(e){} if(K.d!==d) K={d,k:[]}; if(K.k.includes(key)) return; K.k.push(key); K.k=K.k.slice(-30); try{ localStorage.setItem('ridotte-err',JSON.stringify(K)); }catch(e){}
  let tr=''; try{ tr=save.track; }catch(e){} ERRQ.push({m,w:String(w||'').slice(0,160),t:tr}); clearTimeout(errT); errT=setTimeout(errSend,5000); }catch(e){} }
function errSend(){ try{ if(!ERRQ.length||!BOARD_URL) return; const list=ERRQ.splice(0), v=(document.body.innerHTML.match(/versione (\d+)/)||[])[1]||'?';
  fetch(BOARD_URL,{method:'POST',mode:'no-cors',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({action:'err',v,ua:navigator.userAgent.slice(0,120),name:(save&&save.name)||'',list})}).catch(()=>{}); }catch(e){} }
addEventListener('error',e=>errLog(e.message||'errore',(e.filename||'').split('/').pop()+':'+(e.lineno||0)+':'+(e.colno||0)));
addEventListener('unhandledrejection',e=>{ const r=e.reason; errLog('promessa: '+((r&&r.message)||r),r&&r.stack?String(r.stack).split('\n').slice(0,2).join(' | '):''); });
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';
import { Lensflare, LensflareElement } from 'three/addons/objects/Lensflare.js';
import { mergeGeometries, mergeVertices, toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { DecalGeometry } from 'three/addons/geometries/DecalGeometry.js';
const $=s=>document.querySelector(s);
const clamp=(v,a,b)=>v<a?a:v>b?b:v, lerp=(a,b,t)=>a+(b-a)*t, sstep=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t);};
function rng(seed){return()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
// rumore di valore 2D liscio
const NR=rng(7), PERM=new Float32Array(256*256).map(()=>NR());
function vnoise(x,y){const xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi;const g=(i,j)=>PERM[((i&255)<<8)|(j&255)];const u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf);return lerp(lerp(g(xi,yi),g(xi+1,yi),u),lerp(g(xi,yi+1),g(xi+1,yi+1),u),v);}
const fbm=(x,y)=>vnoise(x,y)*.55+vnoise(x*2.1,y*2.1)*.28+vnoise(x*4.3,y*4.3)*.17;

/* ---------- Salvataggio ---------- */
const KEY='camp3d-v1';
let save={money:400,own:{},dmg:{gomme:0,coppa:0,semiassi:0,carrozzeria:0},pressure:1,track:'colle',done:{},best:{},name:'',runs:0};
try{ const r=localStorage.getItem(KEY); if(r) save=Object.assign(save,JSON.parse(r)); }catch(e){}
function persist(){ try{ localStorage.setItem(KEY,JSON.stringify(save)); }catch(e){} }
const own=k=>!!save.own[k];
const hasSnork=()=>own('snorkel');
if(!save.gpx1){ save.gpx1=1; for(const k of ['colle','bassa']){ if(save.best) delete save.best[k]; try{ localStorage.removeItem('ghost_'+k); }catch(e){} } persist(); } /* v154: percorsi rifatti sulla traccia vera, tempi e fantasmi vecchi azzerati (le stelle restano) */
save.vehOwn=save.vehOwn||{base:true}; save.vehOwn.terrano=true; if(!save.terr1){ save.terr1=1; save.veh='terrano'; } save.veh=save.veh||'terrano'; if(save.vehOwn.bisonte&&!save.bisRef){ save.bisRef=1; save.money=(save.money||0)+3500; } if(save.veh==='base'||save.veh==='bisonte') save.veh='terrano'; save.meteo=save.meteo||'sereno'; if(save.voci==null) save.voci=true; if(!save.q) save.q=!matchMedia('(pointer:coarse)').matches?'alta':((navigator.deviceMemory||8)<4||(navigator.hardwareConcurrency||8)<=4)?'bassa':'media'; /* telefoni con poca memoria o pochi core partono in qualità bassa: grafica più fluida e prima apertura più leggera */
const QS={alta:{n:'Alta',pr:matchMedia('(pointer:coarse)').matches?1.6:2,sh:2048,grass:9000,trees:2400},media:{n:'Media',pr:1.5,sh:1024,grass:5000,trees:1700},bassa:{n:'Bassa',pr:1,sh:0,grass:0,trees:1000}};
const METEO={sereno:{n:'Sereno',ic:'☀️',k:1,txt:'compenso normale'},pioggia:{n:'Pioggia',ic:'🌧️',k:1.2,txt:'tutto più scivoloso · compenso +20%'},nebbia:{n:'Nebbia',ic:'🌫️',k:1.15,txt:'vedi poco lontano · +15%'},temporale:{n:'Temporale',ic:'⛈️',k:1.4,txt:'buio, pioggia e fulmini · +40%'},
 random:{n:'A sorpresa',ic:'🎲',k:1.1,txt:'lo scopri solo alla partenza · +10%'}};
let WX='sereno';

/* ---------- Tracciati ---------- */
