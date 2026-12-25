/* MammaLingo: data, saved progress, review schedule, speech, conjugation, question builders. */
'use strict';
const IPP = (function () {
const LESS = window.LESSONS;
const RAW = JSON.parse(document.getElementById('vocab').textContent);

/* ---------- small helpers ---------- */
const ARTS = ["il ", "lo ", "la ", "i ", "gli ", "le ", "l'", "un ", "uno ", "una ", "un'"];
function splitArticle(s) {
  const low = s.toLowerCase();
  for (const a of ARTS) if (low.startsWith(a) && s.length > a.length) return {art: a.trim(), rest: s.slice(a.length)};
  return {art: '', rest: s};
}
function clean(s) {
  return String(s).toLowerCase().replace(/[’`´‘]/g, "'").replace(/\.\.\.|…/g, ' ')
    .replace(/[.,!?;:–—"«»()]/g, ' ').replace(/\s+/g, ' ').trim();
}
function fold(s) { return clean(s).normalize('NFD').replace(/[̀-ͯ]/g, ''); }
function loose(s) { return fold(s).replace(/['\s]/g, ''); }
function esc(s) { return String(s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c])); }
function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function pickOne(a) { return a[Math.floor(Math.random() * a.length)]; }
function lev(a, b) {
  const m = a.length, n = b.length; if (!m) return n; if (!n) return m;
  let prev = Array.from({length: n + 1}, (_, j) => j);
  for (let i = 1; i <= m; i++) {
    const cur = [i];
    for (let j = 1; j <= n; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    prev = cur;
  }
  return prev[n];
}
function primary(en) { return en.split(';')[0].replace(/\(.*?\)/g, '').trim().toLowerCase(); }
const I = s => '<i>' + esc(s) + '</i>';
const dot = s => /[?!.]$/.test(s) ? ' ' : '. ';

/* ---------- vocabulary ---------- */
const WORDS = {}, ALL = [];
const UNITS = RAW.units.map((u, ui) => {
  const unit = {id: u.id, en: u.en, it: u.it, n: ui + 1, words: []};
  u.words.forEach(a => {
    const w = {id: a[0], pos: a[1], it: a[2], en: a[3], pic: a[4], sIt: a[5], sEn: a[6], note: a[7], unit: unit};
    w.cls = w.pos === 'num' ? 'num' : w.pos[0];
    w.gender = w.cls === 'n' ? w.pos[1] : '';
    w.plural = w.cls === 'n' && w.pos.length === 3;
    const m = /\{([^}]*)\}/.exec(w.sIt);
    w.target = m ? m[1] : '';
    w.sentence = w.sIt.replace(/[{}]/g, '');
    const sp = w.cls === 'n' ? splitArticle(w.it) : {art: '', rest: w.it};
    w.art = sp.art; w.bare = sp.rest;
    unit.words.push(w); WORDS[w.id] = w; ALL.push(w);
  });
  return unit;
});
const UNIT_BY_ID = {}; UNITS.forEach(u => UNIT_BY_ID[u.id] = u);

function posLabel(w) {
  if (w.cls === 'n') return 'noun · ' + (w.gender === 'm' ? 'masculine' : 'feminine') + (w.plural ? ' plural' : '');
  return {v: /si$/.test(w.it) ? 'verb · reflexive' : 'verb', a: 'adjective', x: 'little word', p: 'phrase', num: 'number'}[w.cls];
}

/* ---------- adjectives ---------- */
const ICI = new Set(['simpatico', 'economico', 'antipatico', 'pubblico', 'classico', 'tipico', 'unico', 'pratico']);
function adjForms(w) {
  const a = w.it;
  if (w.pos === 'ai') return null;
  if (/e$/.test(a)) return {two: true, forms: [a, a.slice(0, -1) + 'i']};
  if (/o$/.test(a)) {
    const st = a.slice(0, -1); let mp = st + 'i', fp = st + 'e';
    if (/[cg]$/.test(st)) { fp = st + 'he'; mp = ICI.has(a) ? st + 'i' : st + 'hi'; }
    else if (/i$/.test(st)) { mp = st; }
    return {two: false, forms: [a, st + 'a', mp, fp]};
  }
  return null;
}

/* ---------- articles ---------- */
function artRule(w) {
  const n = fold(w.bare), vowel = /^[aeiou]/.test(n), impure = /^(s[^aeiou]|z|gn|ps|x|y)/.test(n);
  if (w.plural) {
    if (w.gender === 'f') return 'feminine plurals take le';
    return (vowel || impure) ? 'masculine plurals that start with a vowel, s + consonant or z take gli' : 'most masculine plurals take i';
  }
  if (w.gender === 'm') {
    if (vowel) return "masculine nouns that start with a vowel take l'";
    if (impure) return 'masculine nouns that start with s + consonant, z, gn or ps take lo';
    return 'masculine nouns that start with an ordinary consonant take il';
  }
  return vowel ? "feminine nouns that start with a vowel take l'" : 'feminine nouns that start with a consonant take la';
}
function indefinite(w) {
  const n = fold(w.bare), vowel = /^[aeiou]/.test(n), impure = /^(s[^aeiou]|z|gn|ps|x|y)/.test(n);
  if (w.plural) return '';
  if (w.gender === 'm') return impure ? 'uno' : 'un';
  return vowel ? "un'" : 'una';
}

/* ---------- verbs ---------- */
const PRON = ['io', 'tu', 'lui / lei', 'noi', 'voi', 'loro'];
const REFL = ['mi', 'ti', 'si', 'ci', 'vi', 'si'];
const ENDS = {are: ['o', 'i', 'a', 'iamo', 'ate', 'ano'], ere: ['o', 'i', 'e', 'iamo', 'ete', 'ono'], ire: ['o', 'i', 'e', 'iamo', 'ite', 'ono']};
const IRR = {
  essere: ['sono', 'sei', 'è', 'siamo', 'siete', 'sono'], avere: ['ho', 'hai', 'ha', 'abbiamo', 'avete', 'hanno'],
  andare: ['vado', 'vai', 'va', 'andiamo', 'andate', 'vanno'], fare: ['faccio', 'fai', 'fa', 'facciamo', 'fate', 'fanno'],
  stare: ['sto', 'stai', 'sta', 'stiamo', 'state', 'stanno'], dare: ['do', 'dai', 'dà', 'diamo', 'date', 'danno'],
  venire: ['vengo', 'vieni', 'viene', 'veniamo', 'venite', 'vengono'], dire: ['dico', 'dici', 'dice', 'diciamo', 'dite', 'dicono'],
  uscire: ['esco', 'esci', 'esce', 'usciamo', 'uscite', 'escono'], bere: ['bevo', 'bevi', 'beve', 'beviamo', 'bevete', 'bevono'],
  sapere: ['so', 'sai', 'sa', 'sappiamo', 'sapete', 'sanno'], potere: ['posso', 'puoi', 'può', 'possiamo', 'potete', 'possono'],
  volere: ['voglio', 'vuoi', 'vuole', 'vogliamo', 'volete', 'vogliono'], dovere: ['devo', 'devi', 'deve', 'dobbiamo', 'dovete', 'devono'],
  piacere: ['piaccio', 'piaci', 'piace', 'piacciamo', 'piacete', 'piacciono']
};
const ISC = new Set(['capire', 'finire', 'preferire', 'pulire', 'spedire']);
const NO_DRILL = new Set(['piacere', 'piovere']);

function verbInfo(inf) {
  const refl = /rsi$/.test(inf);
  const base = refl ? inf.slice(0, -2) + 'e' : inf;
  const end = base.slice(-3), stem = base.slice(0, -3);
  let kind = 'regular';
  if (IRR[base]) kind = 'irregular';
  else if (end === 'ire' && ISC.has(base)) kind = 'isc';
  else if (end === 'are' && /[cg]$/.test(stem)) kind = 'hard';
  else if (end === 'are' && /i$/.test(stem)) kind = 'istem';
  return {inf, refl, base, end, stem, kind};
}
function conj(inf) {
  const v = verbInfo(inf); let f;
  if (v.kind === 'irregular') f = IRR[v.base].slice();
  else if (v.kind === 'isc') f = ['isco', 'isci', 'isce', 'iamo', 'ite', 'iscono'].map(e => v.stem + e);
  else if (v.kind === 'hard') f = ['o', 'hi', 'a', 'hiamo', 'ate', 'ano'].map(e => v.stem + e);
  else if (v.kind === 'istem') f = ['o', '', 'a', 'amo', 'ate', 'ano'].map(e => v.stem + e);
  else f = ENDS[v.end].map(e => v.stem + e);
  return v.refl ? f.map((x, i) => REFL[i] + ' ' + x) : f;
}
/* Split a form into unchanged stem and ending, for highlighting. Irregulars come back whole. */
function formParts(inf, i) {
  const v = verbInfo(inf), form = conj(inf)[i];
  if (v.kind === 'irregular') return ['', form];
  const pre = v.refl ? REFL[i] + ' ' : '';
  let cut = v.stem.length;
  if (v.kind === 'istem' && (i === 1 || i === 3)) cut = v.stem.length - 1;
  return [pre + v.stem.slice(0, cut), form.slice(pre.length + cut)];
}
function verbWhy(inf, i) {
  const v = verbInfo(inf), forms = conj(inf), who = PRON[i];
  const pre = v.refl ? 'It is reflexive, so the pronoun ' + I(REFL[i]) + ' goes in front. ' : '';
  if (v.kind === 'irregular') return I(cap(inf)) + ' is irregular. The whole set: ' + I(forms.join(', ')) + '.';
  if (v.kind === 'isc') return I(cap(inf)) + ' is one of the -ire verbs that add -isc-, except with noi and voi: ' + I(forms.join(', ')) + '.';
  if (v.kind === 'hard' && (i === 1 || i === 3)) return pre + 'Verbs in -care and -gare add an h before i, so the sound stays hard: ' + I(forms[i]) + '.';
  if (v.kind === 'istem' && (i === 1 || i === 3)) return pre + 'The stem of ' + I(v.base) + ' already ends in i, so no second i is added: ' + I(forms[i]) + '.';
  const e = v.kind === 'hard' || v.kind === 'istem' ? ENDS.are[i] : ENDS[v.end][i];
  return pre + I(pre ? v.base : cap(v.base)) + ' is a regular -' + v.end + ' verb. Take off -' + v.end + ' and add <b>-' + e + '</b> for ' + who + ': ' + I(forms[i]) + '.';
}
const VERBS = ALL.filter(w => w.cls === 'v');
const VERB_GROUPS = {are: [], ere: [], ire: [], ea: ['essere', 'avere'], irr: [], refl: []};
VERBS.forEach(w => {
  if (NO_DRILL.has(w.it)) return;
  const v = verbInfo(w.it);
  if (v.refl) VERB_GROUPS.refl.push(w.it);
  else if (v.kind === 'irregular') { if (w.it !== 'essere' && w.it !== 'avere') VERB_GROUPS.irr.push(w.it); }
  else VERB_GROUPS[v.end].push(w.it);
});
const VERB_WORD = {}; VERBS.forEach(w => VERB_WORD[w.it] = w);

/* ---------- saved progress ---------- */
const LS_KEY = 'italiano-piano-piano.v1';
const DEFAULTS = {pics: true, typing: true, autoplay: true, chime: true, newPer: 6, revPer: 20, rate: 0.9, voice: '', engine: 'device'};
function fresh() { return {v: 1, items: {}, verbs: {}, gram: {}, resetAt: 0, opts: {}}; }
let S = fresh();
try {
  const raw = localStorage.getItem(LS_KEY);
  if (raw) { const p = JSON.parse(raw); if (p && p.v === 1 && p.items) S = Object.assign(fresh(), p); }
} catch (e) { /* storage unavailable: progress lasts for this visit only */ }
function opt(k) { return k in S.opts ? S.opts[k] : DEFAULTS[k]; }
function setOpt(k, v) { S.opts[k] = v; saveLocal(); }
let storageOK = true;
function saveLocal() { try { localStorage.setItem(LS_KEY, JSON.stringify(S)); storageOK = true; } catch (e) { storageOK = false; } }
function persist(docId) { saveLocal(); sync.mark(docId); }

const DAY = 864e5, HOUR = 36e5;
const GAPS = [0, 1, 3, 7, 14, 30, 60, 120];          // days until the next review, by level
function recOf(id) { return S.items[id] || null; }
function level(id) { const r = S.items[id]; return r ? r.b : 0; }
function put(id, patch) {
  const r = Object.assign({b: 0, d: 0, t: 0, n: 0, l: 0}, S.items[id], patch);
  r.t = Date.now(); S.items[id] = r; persist('w-' + WORDS[id].unit.id);
}
function learn(id) { if (!level(id)) put(id, {b: 1, d: Date.now() + 20 * HOUR}); }
function know(id) { put(id, {b: 5, d: Date.now() + GAPS[5] * DAY}); }
function forget(id) { put(id, {b: 0, d: 0, n: 0, l: 0}); }
/* Mark as known, with the first check spread over a range of days so a big batch does not all fall due at once. */
function knowSpread(id, lvl, minDays, maxDays) { put(id, {b: lvl, d: Date.now() + (minDays + Math.random() * (maxDays - minDays)) * DAY}); }
function gradeRight(id) {
  const r = S.items[id] || {b: 0, n: 0}, b = Math.min(7, r.b + 1);
  put(id, {b: b, d: Date.now() + GAPS[b] * DAY - 4 * HOUR, n: (r.n || 0) + 1});
}
function gradeWrong(id) {
  const r = S.items[id] || {b: 1, l: 0}, b = Math.max(1, r.b - 1);
  put(id, {b: b, d: Date.now() + 4 * HOUR, l: (r.l || 0) + 1});
}
function slip(id) { const r = S.items[id]; if (r) put(id, {d: Date.now() + 4 * HOUR, l: (r.l || 0) + 1}); }
function isDue(id, now) { const r = S.items[id]; return !!r && r.b > 0 && r.d <= now; }
function counts(words) {
  const now = Date.now(), c = {total: words.length, met: 0, due: 0, strong: 0};
  words.forEach(w => { const r = S.items[w.id]; if (r && r.b > 0) { c.met++; if (r.d <= now) c.due++; if (r.b >= 5) c.strong++; } });
  c.fresh = c.total - c.met; return c;
}
function dueWords(words) {
  const now = Date.now();
  return words.filter(w => isDue(w.id, now)).sort((a, b) => S.items[a.id].d - S.items[b.id].d);
}
function verbKey(inf, i) { return inf + '|' + i; }
function verbMark(inf, i, ok) {
  const k = verbKey(inf, i), r = Object.assign({c: 0, w: 0, t: 0}, S.verbs[k]);
  if (ok) r.c++; else r.w++; r.t = Date.now(); S.verbs[k] = r; persist('verbs');
}
function gramMark(id, right, total) {
  const old = S.gram[id];
  S.gram[id] = {best: Math.max(right, old && old.total === total ? old.best : 0), last: right, total: total, t: Date.now()};
  persist('misc');
}
function resetAll() {
  const opts = S.opts; S = fresh(); S.opts = opts; S.resetAt = Date.now(); saveLocal();
  UNITS.forEach(u => sync.mark('w-' + u.id)); sync.mark('verbs'); sync.mark('misc');
}
function exportCode() {
  const json = JSON.stringify({v: 1, items: S.items, verbs: S.verbs, gram: S.gram, resetAt: S.resetAt});
  return btoa(unescape(encodeURIComponent(json)));
}
function importCode(code) {
  let p; try { p = JSON.parse(decodeURIComponent(escape(atob(code.trim())))); } catch (e) { return 'That code could not be read. Paste the whole code, with nothing added.'; }
  if (!p || p.v !== 1 || typeof p.items !== 'object') return 'That does not look like a backup code from this page.';
  mergeMap(S.items, p.items || {}, S.resetAt); mergeMap(S.verbs, p.verbs || {}, S.resetAt); mergeMap(S.gram, p.gram || {}, S.resetAt);
  saveLocal(); UNITS.forEach(u => sync.mark('w-' + u.id)); sync.mark('verbs'); sync.mark('misc');
  return '';
}

/* ---------- finding words the learner already knows in a pasted list ---------- */
const ODD_PLURALS = {uovo: 'uova', braccio: 'braccia', dito: 'dita', uomo: 'uomini', mano: 'mani'};
const NOT_VERB_PROOF = new Set(['date', 'state', 'fate', 'costa', 'parte', 'porto', 'resto']);   // also English words or other Italian words
function plurals(b, gender) {
  if (ODD_PLURALS[b]) return [ODD_PLURALS[b]];
  if (/\s/.test(b) || /[àèéìòù]$/.test(b) || !/[aeio]$/.test(b)) return [];
  const st = b.slice(0, -1);
  if (/[cg]a$/.test(b)) return [st + 'he'];
  if (/[cg]o$/.test(b)) return [st + 'hi', st + 'i'];
  if (/io$/.test(b)) return [st, st + 'i'];
  if (/a$/.test(b)) return [gender === 'm' ? st + 'i' : st + 'e'];      // il problema, i problemi; la casa, le case
  return [st + 'i'];
}
const flat = t => clean(t).replace(/'/g, ' ').replace(/[^a-zà-ÿ0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
function formsOf(w) {
  const out = new Set();
  if (w.cls === 'n') { const b = clean(w.bare); out.add(flat(b)); if (!w.plural) plurals(b, w.gender).forEach(p => out.add(flat(p))); }
  else if (w.cls === 'v') {
    const v = verbInfo(w.it); out.add(flat(w.it)); out.add(flat(v.base));
    conj(v.base).forEach(f => { if (f.length >= 4 && !NOT_VERB_PROOF.has(f)) out.add(flat(f)); });
  } else if (w.cls === 'a') { out.add(flat(w.it)); const af = adjForms(w); if (af) af.forms.forEach(f => out.add(flat(f))); }
  else out.add(flat(w.it));
  out.delete('');
  return Array.from(out);
}
function findKnown(text) {
  const norm = flat(text), tokens = new Set(norm.split(' ')), hay = ' ' + norm + ' ';
  return ALL.filter(w => formsOf(w).some(f => f.indexOf(' ') < 0 ? tokens.has(f) : hay.indexOf(' ' + f + ' ') >= 0));
}

/* ---------- keeping progress in the viewer's Claude account, when the page is allowed to ---------- */
function mergeMap(local, remote, floor) {
  let changed = false;
  for (const k in remote) {
    const r = remote[k];
    if (!r || typeof r.t !== 'number' || r.t <= floor) continue;
    const l = local[k];
    if (!l || r.t > l.t) { local[k] = Object.assign({}, r); changed = true; }
  }
  return changed;
}
const sync = {
  db: null, uid: null, state: 'local', dirty: new Set(), busy: false, timer: null, onChange: null,
  path(id) { return 'data/users/' + this.uid + '/' + id; },
  build(id) {
    if (id === 'verbs') return {verbs: S.verbs};
    if (id === 'misc') return {gram: S.gram, resetAt: S.resetAt};
    const u = UNIT_BY_ID[id.slice(2)], items = {};
    if (u) u.words.forEach(w => { if (S.items[w.id]) items[w.id] = S.items[w.id]; });
    return {items: items};
  },
  absorb(id, data) {
    if (!data) return false;
    if (id === 'misc') {
      let ch = false;
      if (typeof data.resetAt === 'number' && data.resetAt > S.resetAt) {
        S.resetAt = data.resetAt; ch = true;
        [S.items, S.verbs, S.gram].forEach(m => { for (const k in m) if (!(m[k].t > S.resetAt)) delete m[k]; });
      }
      return mergeMap(S.gram, data.gram || {}, S.resetAt) || ch;
    }
    if (id === 'verbs') return mergeMap(S.verbs, data.verbs || {}, S.resetAt);
    return mergeMap(S.items, data.items || {}, S.resetAt);
  },
  behind(id, data) {
    const mine = this.build(id), theirs = data || {};
    if (id === 'misc' && (theirs.resetAt || 0) < S.resetAt) return true;
    const key = id === 'verbs' ? 'verbs' : id === 'misc' ? 'gram' : 'items';
    const a = mine[key] || {}, b = theirs[key] || {};
    for (const k in a) if (!b[k] || a[k].t > b[k].t) return true;
    return false;
  },
  async init() {
    try {
      if (!window.claude || typeof window.claude.use !== 'function') return;
      const [db, user] = await Promise.all([window.claude.use('db'), window.claude.use('user')]);
      if (!db || !user) return;
      const uid = await user.id();
      if (!uid) return;
      this.db = db; this.uid = uid;
      const snap = await Promise.race([db.collection('data/users/' + uid).get(),
        new Promise((_, no) => setTimeout(() => no({code: 'timeout'}), 10000))]);
      const docs = {}; snap.docs.forEach(d => { if (d.exists) docs[d.id] = d.data(); });
      let changed = this.absorb('misc', docs.misc);
      Object.keys(docs).forEach(id => { if (id !== 'misc' && this.absorb(id, docs[id])) changed = true; });
      const ids = UNITS.map(u => 'w-' + u.id).concat(['verbs', 'misc']);
      ids.forEach(id => { if (this.behind(id, docs[id])) this.dirty.add(id); });
      this.state = 'account';
      if (changed) saveLocal();
      if (this.onChange) this.onChange(changed);
      this.schedule();
    } catch (e) { this.state = 'local'; }
  },
  mark(id) { if (!id) return; this.dirty.add(id); this.schedule(); },
  schedule() { if (!this.db || this.busy || !this.dirty.size) return; clearTimeout(this.timer); this.timer = setTimeout(() => this.flush(), 1500); },
  async flush() {
    if (!this.db || this.busy) return;
    this.busy = true;
    while (this.dirty.size && this.db) {
      const id = this.dirty.values().next().value; this.dirty.delete(id);
      try {
        const ref = this.db.doc(this.path(id)), snap = await ref.get();
        if (snap.exists && this.absorb(id, snap.data())) saveLocal();
        await ref.set(JSON.parse(JSON.stringify(this.build(id))));
      } catch (e) {
        if (e && e.code === 'unavailable') { this.dirty.add(id); break; }
        this.db = null; this.state = 'local'; if (this.onChange) this.onChange(false); break;
      }
    }
    this.busy = false;
    if (this.dirty.size && this.db) { clearTimeout(this.timer); this.timer = setTimeout(() => this.flush(), 20000); }
  }
};

/* ---------- speech: the device's own Italian voice ---------- */
const speech = {
  synth: ('speechSynthesis' in window && 'SpeechSynthesisUtterance' in window) ? window.speechSynthesis : null,
  voices: [], state: 'unknown', onChange: null, onNotice: null, claude: null, last: null, warned: false,
  load() {
    let v = []; try { v = this.synth.getVoices() || []; } catch (e) { /* ignore */ }
    if (!v.length) return;
    this.voices = v.filter(x => /^it([-_]|$)/i.test(x.lang || ''));
    const s = this.voices.length ? 'ok' : 'none';
    if (s !== this.state) { this.state = s; if (this.onChange) this.onChange(); }
  },
  init() {
    if (!this.synth) { this.state = 'none'; return; }
    this.load();
    try { this.synth.addEventListener('voiceschanged', () => this.load()); } catch (e) { /* older Safari */ }
    let n = 0; const t = setInterval(() => { this.load(); if (++n > 10 || this.voices.length) clearInterval(t); }, 600);
  },
  /* Claude's own voice, where the page is allowed to use it: a second way to speak when the device voice is missing or stays silent. */
  async initClaude() {
    try {
      if (!window.claude || typeof window.claude.use !== 'function') return;
      const t = await window.claude.use('tts');
      if (!t) return;
      let langs; try { langs = t.languages ? await t.languages() : undefined; } catch (e) { langs = undefined; }
      if (Array.isArray(langs) && langs.indexOf('it') < 0) return;
      this.claude = t; if (this.onChange) this.onChange();
    } catch (e) { /* not offered here */ }
  },
  engine() { if (!this.claude) return 'device'; if (this.state === 'none') return 'claude'; return opt('engine') === 'claude' ? 'claude' : 'device'; },
  usable() { return this.engine() === 'claude' || this.state !== 'none'; },
  score(v) { const n = v.name || ''; return (/natural|premium|enhanced|neural/i.test(n) ? 4 : 0) + (/google/i.test(n) ? 2 : 0) + (/it[-_]IT/i.test(v.lang) ? 1 : 0); },
  pick() {
    const want = opt('voice');
    return this.voices.find(v => v.voiceURI === want) || this.voices.slice().sort((a, b) => this.score(b) - this.score(a))[0] || null;
  },
  /* auto: the page is speaking unprompted (a new card), not because a speaker button was tapped. */
  say(text, slow, auto) {
    const t = String(text).replace(/[{}]/g, '').replace(/\.\.\.|…/g, '').replace(/–/g, ' ').trim();
    const note = k => { if (this.onNotice) this.onNotice(k); };
    if (this.engine() === 'claude') {
      if (auto) return false;                       // Claude's voice only reads what was asked for
      try {
        this.claude.speak(t, {language: 'it', rate: slow ? 0.7 : 1}).catch(e => {
          const c = e && e.code; if (c === 'stopped' || c === 'no_gesture') return;
          note(c === 'rate_limited' ? 'rate' : c === 'not_granted' ? 'off' : 'fail');
        });
      } catch (e) { note('fail'); }
      return true;
    }
    if (!this.synth || this.state === 'none') return false;
    try {
      if (this.synth.speaking || this.synth.pending) this.synth.cancel();
      const u = new SpeechSynthesisUtterance(t);
      u.lang = 'it-IT'; const v = this.pick(); if (v) u.voice = v;
      u.rate = opt('rate') * (slow ? 0.65 : 1);
      let begun = false;
      u.onstart = u.onend = () => { begun = true; };
      u.onerror = ev => { begun = true; if (ev && (ev.error === 'interrupted' || ev.error === 'canceled')) return; if (!auto) note('device'); };
      this.last = u;                                // held so the browser cannot drop it mid-word
      if (!auto) setTimeout(() => { if (!begun && this.last === u && !this.warned) { this.warned = true; note('device'); } }, 4000);
      this.synth.speak(u); return true;
    } catch (e) { return false; }
  }
};

/* ---------- a short chime for a right answer, made on the spot so there is no sound file to load ---------- */
const CHIMES = [[523.25, 659.25, 783.99], [587.33, 739.99, 880], [659.25, 783.99, 1046.5], [783.99, 1046.5]];
let audio = null, lastChime = -1;
/* Plays one of the chimes, never the same twice running. Returns how many milliseconds the voice should wait for it. */
function chime() {
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!opt('chime') || !AC) return 0;
  try {
    audio = audio || new AC();
    if (audio.state !== 'running') audio.resume().catch(() => { /* sound not allowed here */ });
    let k; do k = Math.floor(Math.random() * CHIMES.length); while (k === lastChime);
    lastChime = k;
    CHIMES[k].forEach((freq, i) => {
      const osc = audio.createOscillator(), vol = audio.createGain(), t = audio.currentTime + 0.02 + i * 0.09;
      osc.type = 'triangle'; osc.frequency.value = freq;
      vol.gain.setValueAtTime(0.0001, t); vol.gain.exponentialRampToValueAtTime(0.18, t + 0.015); vol.gain.exponentialRampToValueAtTime(0.0001, t + 0.4);
      osc.connect(vol); vol.connect(audio.destination); osc.start(t); osc.stop(t + 0.42);
    });
    return CHIMES[k].length * 90 + 250;
  } catch (e) { return 0; }
}

/* ---------- questions ---------- */
function distractors(w, n, extra) {
  const p = primary(w.en), seen = new Set([p]), out = [];
  const ok = o => o.id !== w.id && o.cls === w.cls && clean(o.it) !== clean(w.it) && (!extra || extra(o));
  const take = list => { for (const o of shuffle(list.slice())) { if (out.length >= n) break; const k = primary(o.en); if (ok(o) && !seen.has(k)) { seen.add(k); out.push(o); } } };
  take(w.unit.words);
  if (out.length < n) take(ALL.filter(o => o.unit !== w.unit));
  return out;
}
const PROPER = new Set(['Marco', 'Anna', 'Luca', 'Maria', 'Roma', 'Firenze', 'Milano', 'Napoli', 'Natale', 'Internet', 'Paolo', 'Sara', 'Elena']);
function tilesOf(w) {
  const src = w.sentence || w.it;
  if (/–/.test(src)) return null;
  const t = src.replace(/\.\.\./g, '').split(/\s+/).map(x => x.replace(/[.,!?;:]+$/g, '')).filter(Boolean);
  if (t.length < 3 || t.length > 8) return null;
  if (!PROPER.has(t[0])) t[0] = t[0].charAt(0).toLowerCase() + t[0].slice(1);
  return t;
}
/* Time phrases that can open or close a sentence equally well. */
const MOVABLE = new RegExp('^(oggi|domani|stasera|martedi|giovedi|sabato|a volte|di solito|dopo cena|a colazione|questo mese' +
  '|(il|la) (mattina|pomeriggio|sera|notte|lunedi|venerdi|sabato|domenica|fine settimana)|ogni (giorno|mattina|sabato|domenica)' +
  "|(in |d')(primavera|estate|autunno|inverno)|ad? (gennaio|febbraio|marzo|aprile|maggio|giugno|luglio|agosto|settembre|ottobre|novembre|dicembre)" +
  '|alle (due|tre|quattro|cinque|sei|sette|otto|nove|dieci)|tra (un|dieci|quindici) minut[oi]|da (un mese|due anni|dieci anni))$');
/* Other good orders that no rule covers, by the word whose example sentence it is. */
const ALT_ORDER = {
  'bene.p': ['Grazie, sto bene'], 'forse.x': ['Domani forse piove'], 'spesso.x': ['Spesso andiamo al cinema', 'Andiamo al cinema spesso'],
  'viaggiare.v': ['Spesso viaggio per lavoro', 'Viaggio per lavoro spesso'], 'studiare.v': ['Studiamo insieme italiano'], 'il-letto.n': ['Vado presto a letto'],
  'nuovo.a': ['Ho una nuova macchina'], 'lungo.a': ['È un lungo viaggio'], 'piccolo.a': ['Abbiamo un piccolo cane'], 'grande.a': ['Roma è una grande città'],
  'serio.a': ['È un serio problema'], 'il-paese.n': ['Abito in un paese piccolo'], 'il-lavoro.n': ['Cerco un lavoro nuovo'], 'la-lingua.n': ["L'italiano è una lingua bella"],
  'il-quaderno.n': ['Scrivo le nuove parole nel quaderno', 'Scrivo nel quaderno le parole nuove']
};
function otherOrders(w, tiles) {
  const src = w.sentence || w.it, n = tiles.length, out = (ALT_ORDER[w.id] || []).map(clean);
  const please = /^[^,.!?;]+, per favore\W*$/i.test(src);
  if (/[,.!?;]\s/.test(src) && !please) return out;        // two clauses: a phrase cannot jump from one to the other
  const fits = (a, b) => { const s = fold(tiles.slice(a, b).join(' ')); return please ? s === 'per favore' : MOVABLE.test(s); };
  const swap = k => out.push(clean(tiles.slice(k).concat(tiles.slice(0, k)).join(' ')));
  for (let k = Math.min(3, n - 1); k > 0; k--) if (fits(0, k)) { swap(k); break; }
  for (let k = Math.min(3, n - 1); k > 0; k--) if (fits(n - k, n)) {
    if (k === 1 || !/^(è|fino)$/.test(clean(tiles[n - k - 1]))) swap(n - k);   // not "A dicembre Natale è", nor "Alle sei lavoro in ufficio fino"
    break;
  }
  return out;
}
/* Words that could slot into someone else's sentence and still be right, so they are never offered as extras. */
const NO_EXTRA = new Set(['io', 'tu', 'lui', 'lei', 'noi', 'voi', 'loro', 'che', 'cosa', 'quale']);
function extraTiles(w, tiles, n) {
  const used = new Set(tiles.map(loose)), out = [];
  const same = (a, b) => (ALSO[a.id] || []).some(x => loose(x) === loose(b.it));
  distractors(w, n * 4, o => o.target && !/\s/.test(o.target) && !same(w, o) && !same(o, w)).forEach(o => {
    const t = PROPER.has(o.target) ? o.target : o.target.charAt(0).toLowerCase() + o.target.slice(1), k = loose(t);
    if (out.length < n && !used.has(k) && !NO_EXTRA.has(k)) { used.add(k); out.push(t); }
  });
  return out;
}
/* Words to practise on their own: those already met, topped up from the next units in order. */
function practiceWords(n, skip) {
  const free = ALL.filter(w => skip.indexOf(w) < 0);
  return shuffle(free.filter(w => level(w.id) > 0)).concat(free.filter(w => !level(w.id))).slice(0, n);
}
/* The same, for words whose sentences can be built from tiles. */
function sentenceWords(n) {
  const seen = new Set(), out = [];
  const take = list => list.forEach(w => {
    const src = w.sentence || w.it, k = clean(src);
    if (out.length < n && !seen.has(k) && !/\.\.\./.test(src) && tilesOf(w)) { seen.add(k); out.push(w); }
  });
  take(shuffle(ALL.filter(w => level(w.id) > 0))); take(ALL.filter(w => !level(w.id)));
  return shuffle(out);
}
const TYPES_BY_LEVEL = [
  ['mc_it_en', 'listen_mc'], ['mc_it_en', 'listen_mc'], ['mc_en_it', 'cloze_mc', 'listen_mc'],
  ['cloze_mc', 'build', 'listen_build', 'type_it', 'mc_en_it'], ['type_it', 'listen_type', 'build', 'listen_build', 'cloze_type', 'cloze_mc']
];
function canDo(w, type) {
  const voice = speech.usable(), typing = opt('typing');
  const longPhrase = clean(w.it).split(' ').length > 3;
  switch (type) {
    case 'listen_mc': return voice;
    case 'listen_type': return voice && typing && !longPhrase;
    case 'type_it': return typing && !longPhrase;
    case 'cloze_mc': return !!w.target;
    case 'cloze_type': return typing && !!w.target && clean(w.target) === clean(w.bare);
    case 'build': return !!tilesOf(w);
    case 'listen_build': return voice && !!tilesOf(w);
    default: return true;
  }
}
function chooseType(w, lvl) {
  const list = TYPES_BY_LEVEL[Math.min(4, Math.max(0, lvl))].filter(t => canDo(w, t));
  return list.length ? pickOne(list) : 'mc_en_it';
}
function easier(w) { return pickOne(['mc_it_en', 'mc_en_it']); }

function tip(w) { return w.note ? '<span class="tip">' + esc(w.note) + '</span>' : ''; }
/* Other everyday words that are just as right for the same card. */
const ALSO = {
  'tra.x': ['fra'], 'che-cosa.x': ['cosa', 'che'], 'adesso.x': ['ora'], 'solo.x': ['soltanto', 'solamente'], 'qui.x': ['qua'], 'li.x': ['là'],
  'la-macchina.n': ["l'auto", 'auto', "l'automobile"], 'il-medico.n': ['il dottore', 'dottore'], 'la-faccia.n': ['il viso', 'viso'],
  'il-frigorifero.n': ['il frigo', 'frigo'], 'la-metropolitana.n': ['la metro', 'metro'], 'la-foto.n': ['la fotografia', 'fotografia'],
  'la-bicicletta.n': ['la bici', 'bici'], 'la-televisione.n': ['la tv', 'tv', 'la tivù'], 'il-cellulare.n': ['il telefonino', 'telefonino'],
  'la-cartina.n': ['la mappa', 'mappa'], 'l-albergo.n': ["l'hotel", 'hotel'], 'la-mamma.n': ['mamma'], 'il-papa.n': ['papà', 'il babbo', 'babbo'],
  'cominciare.v': ['iniziare'], 'il-soggiorno.n': ['il salotto', 'salotto'], 'la-zuppa.n': ['la minestra', 'minestra'], 'felice.a': ['contento']
};

function judgeTyped(given, w, expected) {
  const g = clean(given), e = clean(expected), gl = loose(given), el = loose(expected);
  if (!g) return {ok: false, why: 'The answer is ' + I(expected) + '.'};
  if (g === e) return {ok: true};
  if (gl === el) return {ok: true, soft: 'Right. Written out in full it is ' + I(expected) + ': mind the accents and apostrophes.'};
  const isHead = e === clean(w.it);
  if (isHead && (ALSO[w.id] || []).some(a => loose(a) === gl)) return {ok: true, soft: 'Yes, that works too. This card is about ' + I(w.it) + '.'};
  if (isHead && w.cls === 'n' && w.art) {
    const bl = loose(w.bare), given2 = splitArticle(g);
    if (gl === bl) return {ok: true, soft: 'Right. Learn it together with its article: ' + I(w.it) + '.'};
    if (given2.art && loose(given2.rest) === bl) {
      if (given2.art === indefinite(w)) return {ok: true, soft: 'Right: that is "a". With "the" it is ' + I(w.it) + '.'};
      return {ok: false, why: 'Right noun, but the article is off. ' + I(cap(w.bare)) + ' is ' + (w.gender === 'm' ? 'masculine' : 'feminine') +
        (w.plural ? ' plural' : '') + ', and ' + artRule(w) + ': ' + I(w.it) + '.'};
    }
  }
  const other = ALL.find(o => o.id !== w.id && (loose(o.it) === gl || loose(o.bare) === gl));
  if (other && isHead) {
    if (primary(other.en) === primary(w.en)) return {ok: true, soft: I(cap(other.it)) + ' can also mean that. The word this card is about is ' + I(w.it) + '.'};
    return {ok: false, why: I(cap(other.it)) + ' means "' + esc(other.en) + '". The answer here is ' + I(expected) + '.'};
  }
  const undouble = s => s.replace(/(.)\1/g, '$1');
  const near = (a, b) => undouble(a) === undouble(b) ? 'double' : (a.length === b.length && a.slice(0, -1) === b.slice(0, -1)) ? 'last' : (b.length > 3 && lev(a, b) <= 2) ? 'close' : '';
  if (isHead && w.cls === 'n' && w.art && !near(gl, el)) {
    const kind = near(loose(splitArticle(g).rest), loose(w.bare));
    if (kind === 'double') return {ok: false, why: 'Almost. Check the double letters: ' + I(expected) + '. Italian holds a double consonant a little longer, and it can change the word.'};
    if (kind) return {ok: false, why: 'Close. The spelling is ' + I(expected) + '.'};
  }
  if (undouble(gl) === undouble(el)) return {ok: false, why: 'Almost. Check the double letters: ' + I(expected) + '. Italian holds a double consonant a little longer, and it can change the word.'};
  if (gl.length === el.length && gl.slice(0, -1) === el.slice(0, -1)) return {ok: false, why: 'Almost. Only the last letter is off: ' + I(expected) + '.'};
  if (el.length > 3 && lev(gl, el) <= 2) return {ok: false, why: 'Close. The spelling is ' + I(expected) + '.'};
  return {ok: false, why: 'The answer is ' + I(expected) + '.'};
}

/* extras: how many words that do not belong to add to a sentence-building question. */
function makeQ(w, type, extras) {
  if (!canDo(w, type)) type = 'mc_en_it';
  const q = {word: w, type: type};
  if (type === 'mc_it_en' || type === 'listen_mc') {
    q.mode = 'mc';
    q.instr = type === 'listen_mc' ? 'Listen and choose the meaning' : 'What does this mean?';
    q.say = w.it; q.audioOnly = type === 'listen_mc'; q.it = w.it;
    q.options = shuffle([{label: w.en, ok: true}].concat(distractors(w, 3).map(o => ({label: o.en, o: o}))));
    q.why = c => (type === 'listen_mc' ? 'You heard ' + I(w.it) + ', which means "' + esc(w.en) + '". ' : I(cap(w.it)) + ' means "' + esc(w.en) + '". ') +
      (c && c.o ? '"' + esc(c.o.en) + '" is ' + I(c.o.it) + dot(c.o.it) : '');
  } else if (type === 'mc_en_it') {
    q.mode = 'mc'; q.instr = 'How do you say it in Italian?'; q.en = w.en; q.optLang = 'it';
    q.options = shuffle([{label: w.it, ok: true}].concat(distractors(w, 3).map(o => ({label: o.it, o: o}))));
    q.why = c => '"' + esc(w.en) + '" is ' + I(w.it) + dot(w.it) + (c && c.o ? I(cap(c.o.it)) + ' means "' + esc(c.o.en) + '".' : '');
  } else if (type === 'cloze_mc' || type === 'cloze_type') {
    q.cloze = w.sIt; q.clozeEn = w.sEn; q.instr = 'Fill the gap';
    const capd = /^[A-ZÀ-Ý]/.test(w.target), fix = s => capd ? cap(s) : s.charAt(0).toLowerCase() + s.slice(1);
    if (type === 'cloze_mc') {
      q.mode = 'mc'; q.optLang = 'it';
      const ds = distractors(w, 3, o => o.target && clean(o.target) !== clean(w.target));
      q.options = shuffle([{label: w.target, ok: true}].concat(ds.map(o => ({label: fix(o.target), o: o}))));
      q.why = c => 'The sentence needs ' + I(w.target) + (clean(w.target) === clean(w.bare) ? '' : ', from ' + I(w.it)) + ': "' + esc(w.en) + '". ' +
        (c && c.o ? I(c.label) + ' comes from ' + I(c.o.it) + ', "' + esc(c.o.en) + '".' : '');
    } else {
      q.mode = 'type'; q.answer = w.target;
      q.check = g => judgeTyped(g, w, w.target);
    }
  } else if (type === 'type_it' || type === 'listen_type') {
    q.mode = 'type'; q.answer = w.it;
    if (type === 'listen_type') { q.instr = 'Write what you hear'; q.say = w.it; q.audioOnly = true; }
    else { q.instr = 'Write it in Italian'; q.en = w.en; }
    q.check = g => judgeTyped(g, w, w.it);
  } else if (type === 'build' || type === 'listen_build') {
    const heard = type === 'listen_build';
    q.mode = 'build'; q.solution = tilesOf(w); q.full = w.sentence || w.it;
    q.extras = extras ? extraTiles(w, q.solution, extras) : [];
    if (heard) { q.instr = 'Build the sentence you hear'; q.say = q.full; q.audioOnly = true; }
    else { q.instr = 'Put the words in order'; q.en = w.sentence ? w.sEn : w.en; }
    q.check = seq => {
      const given = seq.map(clean).join(' ');
      if (given === q.solution.map(clean).join(' ')) return {ok: true};
      if (!heard && otherOrders(w, q.solution).indexOf(given) >= 0) return {ok: true, soft: 'Yes, that order works too. The example here is ' + I(q.full) + dot(q.full)};
      let why = (heard ? 'You heard ' : 'The sentence is ') + I(q.full) + dot(q.full);
      if (!seq.length) return {ok: false, why: why};
      const stray = seq.find(x => q.extras.indexOf(x) >= 0);
      if (stray) return {ok: false, why: why + I(cap(stray)) + ' does not belong in it.'};
      let k = 0; while (k < seq.length && k < q.solution.length && clean(seq[k]) === clean(q.solution[k])) k++;
      if (k < q.solution.length) why += 'Yours went a different way at word ' + (k + 1) + ', which should be ' + I(q.solution[k]) + '. ';
      if (q.solution.some(x => clean(x) === 'non') && seq.findIndex(x => clean(x) === 'non') !== q.solution.findIndex(x => clean(x) === 'non')) why += 'Remember that non goes straight before the verb.';
      return {ok: false, why: why};
    };
  }
  return q;
}

function verbQ(inf, i, typed) {
  const forms = conj(inf), w = VERB_WORD[inf], ans = forms[i], v = verbInfo(inf);
  const q = {verb: inf, person: i, instr: 'Present tense', en: w ? w.en : '', verbPrompt: {who: PRON[i], inf: inf}, answer: ans, say: null, after: ans};
  const whyFor = given => {
    const g = clean(given || '');
    const j = forms.findIndex((f, k) => k !== i && clean(f) === g);
    let s = '';
    if (j >= 0) s = 'That is the ' + PRON[j] + ' form. ';
    else if (v.refl && g && loose(g) === loose(ans.split(' ')[1])) return 'The verb is right, but a reflexive verb needs its pronoun in front: ' + I(ans) + '.';
    return s + verbWhy(inf, i);
  };
  if (typed) {
    q.mode = 'type';
    q.check = g => {
      if (clean(g) === clean(ans)) return {ok: true};
      if (g && loose(g) === loose(ans)) return {ok: true, soft: 'Right. Mind the accent: ' + I(ans) + '.'};
      return {ok: false, why: whyFor(g)};
    };
  } else {
    q.mode = 'mc'; q.optLang = 'it';
    const others = shuffle(forms.map((f, k) => ({label: f, k: k})).filter(o => o.k !== i && clean(o.label) !== clean(ans)));
    const seen = new Set([clean(ans)]), ds = [];
    others.forEach(o => { if (ds.length < 3 && !seen.has(clean(o.label))) { seen.add(clean(o.label)); ds.push(o); } });
    q.options = shuffle([{label: ans, ok: true}].concat(ds));
    q.why = c => whyFor(c ? c.label : '');
  }
  return q;
}
function verbWeight(inf, i) { const r = S.verbs[verbKey(inf, i)]; if (!r) return 1.5; return Math.max(0.3, Math.min(4, (r.w * 2 + 1) / (r.c + 1))); }
function drillItems(group, n) {
  const infs = group === 'all' ? [].concat(...Object.values(VERB_GROUPS)) : VERB_GROUPS[group];
  const pool = []; infs.forEach(inf => { for (let i = 0; i < 6; i++) pool.push({inf: inf, i: i, wt: verbWeight(inf, i) * Math.random()}); });
  pool.sort((a, b) => b.wt - a.wt);
  const out = [], perVerb = {};
  for (const p of pool) { if (out.length >= n) break; perVerb[p.inf] = (perVerb[p.inf] || 0) + 1; if (perVerb[p.inf] <= 2) out.push(p); }
  return shuffle(out);
}
function grammarQ(item) {
  return {mode: 'mc', instr: 'Choose', gq: item.q, optLang: 'it',
    options: shuffle(item.opts.map(o => ({label: o, ok: o === item.a}))), why: () => esc(item.why), always: true, after: item.a};
}

return {LESS, UNITS, UNIT_BY_ID, WORDS, ALL, VERBS, VERB_GROUPS, VERB_WORD, PRON, GAPS, DAY, HOUR,
  S: () => S, opt, setOpt, storageOK: () => storageOK, sync, speech, chime,
  esc, cap, shuffle, clean, posLabel, adjForms, conj, formParts, verbInfo,
  level, recOf, learn, know, knowSpread, findKnown, forget, gradeRight, gradeWrong, slip, counts, dueWords, isDue,
  verbMark, gramMark, resetAll, exportCode, importCode,
  makeQ, chooseType, easier, verbQ, drillItems, grammarQ, tip, tilesOf, otherOrders, sentenceWords, practiceWords};
})();
