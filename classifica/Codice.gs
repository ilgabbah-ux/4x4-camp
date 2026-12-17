// Ridotte Inserite · Classifica dei tempi (Google Apps Script, app web: Esegui come "Me", accesso "Chiunque").
// I tempi finiscono nel foglio "Ridotte Inserite · Classifica" (Drive → Progetti Claude → Gioco 4x4 - Ridotte Inserite).
// GET ?action=top                                   → migliori 10 per tracciato (un tempo per nome)
// GET ?action=add&name=..&track=..&time=..&resc=..&k=..  → salva il tempo e restituisce le classifiche
// Con &callback=nome risponde in JSONP (serve al gioco su GitHub Pages).
// Nomi protetti: il primo telefono che usa un nome lo prenota col suo codice (si salva solo l'impronta).
const SHEET_ID = '12tSdjeERZDV6F7AMwvkBH0At6aDu-ox54pbhGM0ENho';
const TRACKS = ['colle', 'bassa', 'lombardore', 'bandito', 'mares', 'mombracco', 'neve', 'jafferau', 'sommelier', 'trial', 'sp_gal', 'sp_bandito'];   // sp_: gare veloci (un tratto di circa un minuto, 60 m)
const MIN_TIME = { colle: 40, bassa: 40, lombardore: 40, bandito: 45, mares: 45, mombracco: 40, neve: 45, jafferau: 45, sommelier: 50, trial: 40, sp_gal: 8, sp_bandito: 8 };   // sotto questi secondi un giro non è credibile (gioco 3D)
const MAX_TIME = 3600;
// Percorsi rifatti sulla traccia GPS vera il 20/11/2026 (v151): i tempi fatti prima non contano più in classifica.
const SINCE = { colle: new Date('2026-11-20T11:30:00Z'), bassa: new Date('2026-11-20T11:30:00Z') };

function sheet_(name, head) {
  const ss = SpreadsheetApp.openById(SHEET_ID);
  let s = ss.getSheetByName(name);
  if (!s) {
    s = name === 'Tempi' && ss.getSheets().length === 1 && ss.getSheets()[0].getLastRow() === 0 ? ss.getSheets()[0] : ss.insertSheet(name);
    s.setName(name);
    s.getRange(1, 1, 1, head.length).setValues([head]).setFontWeight('bold');
    s.setFrozenRows(1);
  }
  return s;
}
const times_ = () => sheet_('Tempi', ['Data', 'Nome', 'Tracciato', 'Tempo (s)', 'Spinte di Purcello']);
const names_ = () => sheet_('Nomi', ['Nome', 'Impronta codice', 'Dal']);
const errors_ = () => sheet_('Errori', ['Data', 'Versione', 'Errore', 'Dove', 'Telefono', 'Percorso', 'Nome']);
const ghosts_ = () => sheet_('Fantasmi', ['Tracciato', 'Nome', 'Tempo (s)', 'Mezzo', 'Passo (s)', 'Giro', 'Data']);   // un giro per percorso e per nome: il record di ognuno
function ghostTimes_() {   // per ogni percorso il tempo del fantasma più veloce (quello del primo)
  const s = ghosts_(), last = s.getLastRow(), out = {};
  if (last > 1) s.getRange(2, 1, last - 1, 3).getValues().forEach(r => { const t = String(r[0]), v = Number(r[2]); if (out[t] == null || v < out[t]) out[t] = v; });
  return out;
}
function ghostNames_() {   // per ogni percorso i fantasmi disponibili: { percorso: { nome: tempo } }
  const s = ghosts_(), last = s.getLastRow(), out = {};
  if (last > 1) s.getRange(2, 1, last - 1, 3).getValues().forEach(r => { const t = String(r[0]); (out[t] = out[t] || {})[String(r[1])] = Number(r[2]); });
  return out;
}
function hash_(k) { return Utilities.base64Encode(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, 'ridotte|' + k)).slice(0, 24); }
function clean_(t, n) { return String(t || '').replace(/[<>"'`\\]/g, '').replace(/\s+/g, ' ').trim().slice(0, n); }

function claim_(name, k) {
  const s = names_(), last = s.getLastRow(), key = name.toLowerCase();
  const rows = last > 1 ? s.getRange(2, 1, last - 1, 2).getValues() : [];
  const row = rows.find(r => String(r[0]) === key);
  if (row) return !!k && row[1] === hash_(k);
  if (!k) return false;
  s.appendRow([key, hash_(k), new Date()]);
  return true;
}

// Gara della settimana: ogni lunedì (UTC) cambia percorso, a giro su tutti e dieci. Il gioco usa la stessa formula.
const WEEK_TRACKS = ['colle', 'bassa', 'lombardore', 'bandito', 'mares', 'mombracco', 'neve', 'jafferau', 'sommelier', 'trial'];
const week_ = d => Math.floor((d.getTime() / 864e5 + 3) / 7);
const weekTrack_ = k => WEEK_TRACKS[((k % WEEK_TRACKS.length) + WEEK_TRACKS.length) % WEEK_TRACKS.length];
function weekBoard_(rows, k, max) {
  const tr = weekTrack_(k), best = {};
  rows.forEach(r => {
    const d = new Date(r[0]), n = String(r[1]), tm = Number(r[3]);
    if (String(r[2]) !== tr || !(tm > 0) || isNaN(d) || week_(d) !== k) return;
    const key = n.toLowerCase();
    if (!best[key] || tm < best[key].t) best[key] = { n, t: tm };
  });
  const list = Object.keys(best).map(x => best[x]).sort((a, b) => a.t - b.t).slice(0, max);
  return { k, tr, rows: list };
}

function boards_() {
  const s = times_(), last = s.getLastRow(), out = {};
  TRACKS.forEach(t => out[t] = []);
  if (last < 2) { const k = week_(new Date()); out._w = { k, tr: weekTrack_(k), rows: [] }; out._wp = { k: k - 1, tr: weekTrack_(k - 1), rows: [] }; out._g = ghostTimes_(); out._gn = ghostNames_(); return out; }
  const rows = s.getRange(2, 1, last - 1, 5).getValues();
  const best = {};
  rows.forEach(r => {
    const n = String(r[1]), t = String(r[2]), tm = Number(r[3]), rs = Number(r[4]) || 0;
    if (!out[t] || !(tm > 0)) return;
    if (SINCE[t] && !(new Date(r[0]) >= SINCE[t])) return;   // tempo fatto sul tracciato vecchio
    const key = t + '|' + n.toLowerCase();
    if (!best[key] || tm < best[key].t) best[key] = { n, t: tm, r: rs, tr: t };
  });
  Object.keys(best).forEach(k => out[best[k].tr].push({ n: best[k].n, t: best[k].t, r: best[k].r }));
  TRACKS.forEach(t => { out[t].sort((a, b) => a.t - b.t); out[t] = out[t].slice(0, 10); });
  const wk = week_(new Date());
  out._w = weekBoard_(rows, wk, 10);       // gara della settimana in corso
  out._wp = weekBoard_(rows, wk - 1, 3);   // podio della settimana scorsa (il gioco paga il premio)
  out._gn = ghostNames_();   // i fantasmi di tutti: il gioco fa scegliere quale inseguire
  out._g = ghostTimes_();   // per ogni percorso il tempo del fantasma salvato: il gioco sa se il suo record ce l'ha già
  return out;
}

function reply_(p, data) {
  const json = JSON.stringify(data);
  const cb = String(p.callback || '').replace(/[^\w$]/g, '');
  if (cb) return ContentService.createTextOutput(cb + '(' + json + ');').setMimeType(ContentService.MimeType.JAVASCRIPT);
  return ContentService.createTextOutput(json).setMimeType(ContentService.MimeType.JSON);
}

function doGet(e) {
  const p = (e && e.parameter) || {};
  try {
    if (p.action === 'add') {
      const name = clean_(p.name, 16), track = String(p.track || ''), time = Math.round(Number(p.time) * 10) / 10, resc = Math.max(0, Math.min(99, Math.round(Number(p.resc) || 0)));
      if (!name || TRACKS.indexOf(track) < 0 || !(time >= MIN_TIME[track] && time <= MAX_TIME)) return reply_(p, { error: 'dati non validi', boards: boards_() });
      const lock = LockService.getScriptLock(); lock.waitLock(10000);
      try {
        if (!claim_(name, String(p.k || ''))) return reply_(p, { error: 'nome già usato', taken: true, boards: boards_() });
        const ts = times_(), lr = ts.getLastRow(), n0 = Math.max(2, lr - 199);
        const recent = lr >= 2 ? ts.getRange(n0, 2, lr - n0 + 1, 3).getValues() : [];
        const dup = recent.some(r => String(r[0]).toLowerCase() === name.toLowerCase() && String(r[1]) === track && Math.abs(Number(r[2]) - time) < .05);
        if (!dup) ts.appendRow([new Date(), name, track, time, resc]);   // lo stesso tempo mandato due volte (rete lenta, invio ripetuto) si scrive una volta sola
      } finally { lock.releaseLock(); }
      return reply_(p, { ok: true, boards: boards_() });
    }
    if (p.action === 'ghost') {   // GET ?action=ghost&track=..[&name=..]  → il giro del record su quel percorso, o quello di un nome
      const s = ghosts_(), last = s.getLastRow(), track = String(p.track || ''), who = String(p.name || '').toLowerCase();
      const rows = last > 1 ? s.getRange(2, 1, last - 1, 6).getValues() : [];
      const mine = rows.filter(x => String(x[0]) === track);
      const r = who ? mine.find(x => String(x[1]).toLowerCase() === who) : mine.sort((a, b) => Number(a[2]) - Number(b[2]))[0];
      if (!r) return reply_(p, { none: true });
      return reply_(p, { n: String(r[1]), t: Number(r[2]), veh: String(r[3]), dt: Number(r[4]) || .5, f: String(r[5]).slice(1) });
    }
    return reply_(p, boards_());
  } catch (err) {
    return reply_(p, { error: String(err) });
  }
}

// POST {action:'ghost', name, k, track, time, veh, dt, f}: il giro del record personale (troppo lungo per un GET).
// Si accetta solo se il nome è di quel telefono, il tempo c'è davvero tra i tempi di quel nome ed è migliore del suo fantasma.
function doPost(e) {
  try {
    const p = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    if (p.action === 'err') {   // errori dai telefoni: al massimo 10 per invio e 3000 righe in tutto
      const s = errors_(); if (s.getLastRow() > 3000) return reply_({}, { ok: false, full: true });
      const list = (Array.isArray(p.list) ? p.list : []).slice(0, 10).map(x => [new Date(), clean_(p.v, 12), String(x.m || '').slice(0, 300), String(x.w || '').slice(0, 160), clean_(p.ua, 120), clean_(x.t, 20), clean_(p.name, 16)]);
      if (list.length) s.getRange(s.getLastRow() + 1, 1, list.length, 7).setValues(list);
      return reply_({}, { ok: true });
    }
    if (p.action !== 'ghost') return reply_({}, { error: 'azione sconosciuta' });
    const name = clean_(p.name, 16), track = String(p.track || ''), time = Math.round(Number(p.time) * 10) / 10;
    const veh = clean_(p.veh, 40), dt = Number(p.dt) === 1 ? 1 : .5, f = String(p.f || '');
    if (!name || TRACKS.indexOf(track) < 0 || !(time >= MIN_TIME[track] && time <= MAX_TIME) || f.length < 40 || f.length > 48000 || !/^[-0-9,;]+$/.test(f)) return reply_({}, { error: 'dati non validi' });
    const lock = LockService.getScriptLock(); lock.waitLock(10000);
    try {
      if (!claim_(name, String(p.k || ''))) return reply_({}, { error: 'nome già usato' });
      const tr = times_(), tl = tr.getLastRow(), key = name.toLowerCase();
      const trs = tl > 1 ? tr.getRange(2, 1, tl - 1, 5).getValues() : [];
      if (!trs.some(r => String(r[1]).toLowerCase() === key && String(r[2]) === track && Math.abs(Number(r[3]) - time) < .06)) return reply_({}, { error: 'tempo non trovato' });
      const s = ghosts_(), last = s.getLastRow();
      const rows = last > 1 ? s.getRange(2, 1, last - 1, 3).getValues() : [];
      const i = rows.findIndex(r => String(r[0]) === track && String(r[1]).toLowerCase() === key);   // il fantasma è per percorso e per nome
      if (i >= 0 && Number(rows[i][2]) <= time) return reply_({}, { ok: false, slower: true });
      const row = [track, name, time, veh, dt, 'g' + f, new Date()];   // 'g' davanti: il foglio non lo scambia per un numero o una formula
      if (i >= 0) s.getRange(i + 2, 1, 1, 7).setValues([row]); else s.appendRow(row);
    } finally { lock.releaseLock(); }
    return reply_({}, { ok: true });
  } catch (err) {
    return reply_({}, { error: String(err) });
  }
}
