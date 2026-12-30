/* MammaLingo: a course in one language: its words, saved progress, review schedule, speech and question builders. */
const VOCAB = JSON.parse(document.getElementById('vocab').textContent);
let IPP = null;             // the course on screen, set by ui.js
/* L is one of the LANGS objects. In the word records, "it" is the word in the language being learned. */
function makeCourse(L) {
const LESS = L.lessons, RAW = VOCAB[L.code];
function splitArticle(s) {
  const low = s.toLowerCase();
  for (const a of L.arts) if (low.startsWith(a) && s.length > a.length) return {art: a.trim(), rest: s.slice(a.length)};
  return {art: '', rest: s};
}

/* ---------- vocabulary ---------- */
const WORDS = {}, ALL = [];
const UNITS = RAW.units.map((u, ui) => {
  const unit = {id: u.id, en: u.en, it: u.it, n: ui + 1, words: []};
  u.words.forEach(a => {
    const w = {id: a[0], pos: a[1], it: a[2], en: a[3], pic: a[4], sIt: a[5].replace(/\//g, ' '), sEn: a[6], note: a[7], unit: unit};
    w.cls = w.pos === 'num' ? 'num' : w.pos[0];
    w.gender = w.cls === 'n' ? w.pos[1] : '';
    w.plural = w.cls === 'n' && w.pos.length === 3;
    const m = /\{([^}]*)\}/.exec(w.sIt);
    w.target = m ? m[1] : '';
    w.sentence = w.sIt.replace(/[{}]/g, '');
    w.parts = a[5].indexOf('/') < 0 ? null : a[5].replace(/[{}]/g, '').split('/');   // the parts of the sentence that can change places
    const sp = w.cls === 'n' ? splitArticle(w.it) : {art: '', rest: w.it};
    w.art = sp.art; w.bare = sp.rest;
    unit.words.push(w); WORDS[w.id] = w; ALL.push(w);
  });
  return unit;
});
const UNIT_BY_ID = {}; UNITS.forEach(u => UNIT_BY_ID[u.id] = u);

const GENDER = {m: 'masculine', f: 'feminine', n: 'neuter'};
function posLabel(w) {
  if (w.cls === 'n') return 'noun · ' + GENDER[w.gender] + (w.plural ? ' plural' : '');
  return {v: L.isRefl(w.it) ? 'verb · reflexive' : 'verb', a: 'adjective', x: 'little word', p: 'phrase', num: 'number'}[w.cls];
}

/* ---------- verbs ---------- */
const {PRON, conj, verbInfo, formParts, verbWhy, adjForms} = L;
const VERBS = ALL.filter(w => w.cls === 'v');
const VERB_GROUPS = {}; L.groups.forEach(g => VERB_GROUPS[g] = []);
VERBS.map(w => w.it).concat(Object.keys(L.extraVerbs)).forEach(inf => { const g = L.verbGroup(inf); if (g) VERB_GROUPS[g].push(inf); });
const VERB_WORD = {}; VERBS.forEach(w => VERB_WORD[w.it] = w);
for (const inf in L.extraVerbs) VERB_WORD[inf] = {it: inf, en: L.extraVerbs[inf]};
for (const inf in L.tenseVerbs) VERB_WORD[inf] = {it: inf, en: L.tenseVerbs[inf]};
/* Past, future and conditional. L.tense gives a table of cells and a list of slots, the forms a drill asks for; null if the verb has none. */
const TENSE_VERBS = VERBS.map(w => w.it).concat(Object.keys(L.tenseVerbs)), TENSE_GROUPS = {};
for (const g in L.tenseGroups) { const [tn, has] = L.tenseGroups[g]; TENSE_GROUPS[g] = {tn: tn, infs: TENSE_VERBS.filter(inf => has(inf) && L.tense(inf, tn))}; }

/* ---------- saved progress ---------- */
const LS_KEY = L.key;          // every language keeps its own
const DEFAULTS = {pics: true, typing: true, autoplay: true, chime: true, newPer: 6, revPer: 20, rate: 0.9, voice: '', engine: 'device', mic: false};      // mic: has used the microphone, so has seen the note about it
function fresh() { return {v: 1, items: {}, verbs: {}, gram: {}, resetAt: 0, opts: {}}; }
let S = fresh();
try {
  const raw = localStorage.getItem(LS_KEY);
  if (raw) { const p = JSON.parse(raw); if (p && p.v === 1 && p.items) S = Object.assign(fresh(), p); }
  else for (const o of Object.values(LANGS)) {      // first time in this language: start from the settings chosen in the other one
    const q = o === L ? null : JSON.parse(localStorage.getItem(o.key) || 'null');
    if (q && q.opts) { S.opts = Object.assign({}, q.opts); ['voice', 'engine', 'rate'].forEach(k => delete S.opts[k]); break; }
  }
} catch (e) { /* storage unavailable: progress lasts for this visit only */ }
function opt(k) { return k in S.opts ? S.opts[k] : DEFAULTS[k]; }
function setOpt(k, v) { takeIn(); S.opts[k] = v; write(); }
let storageOK = true;
function write() { try { localStorage.setItem(LS_KEY, JSON.stringify(S)); storageOK = true; } catch (e) { storageOK = false; } }
/* Another tab may have saved something since this one was opened. Of every word and result the newer record counts, so no tab undoes the work of another. */
function takeIn() {
  let p = null; try { p = JSON.parse(localStorage.getItem(LS_KEY) || 'null'); } catch (e) { /* storage unavailable */ }
  if (!p || p.v !== 1 || !p.items) return false;
  if (p.opts && storageOK) S.opts = p.opts;
  return ['misc', 'verbs', 'items'].map(id => sync.absorb(id, p)).some(Boolean);
}
function saveLocal() { takeIn(); write(); }
function catchUp() { if (takeIn() && sync.onChange) sync.onChange(true); }
window.addEventListener('storage', ev => { if (ev.key === LS_KEY) catchUp(); });
window.addEventListener('pageshow', catchUp);
document.addEventListener('visibilitychange', () => { if (!document.hidden) catchUp(); });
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
function verbKey(inf, i, tn) { return inf + '|' + i + (tn ? '|' + tn : ''); }      // present-tense keys keep their old shape
function verbMark(inf, i, ok, tn) {
  const k = verbKey(inf, i, tn), r = Object.assign({c: 0, w: 0, t: 0}, S.verbs[k]);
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
  const json = JSON.stringify({v: 1, lang: L.code, items: S.items, verbs: S.verbs, gram: S.gram, resetAt: S.resetAt});
  return btoa(unescape(encodeURIComponent(json)));
}
function importCode(code) {
  let p; try { p = JSON.parse(decodeURIComponent(escape(atob(code.trim())))); } catch (e) { return 'That code could not be read. Paste the whole code, with nothing added.'; }
  if (!p || p.v !== 1 || typeof p.items !== 'object') return 'That does not look like a backup code from this page.';
  const from = LANGS[p.lang || 'it'];               // codes made before there was a second language are Italian
  if (from !== L) return 'That is a backup of your ' + (from ? from.name : 'other') + ' progress. Choose that language at the top of the page, then restore it there.';
  /* Asked for by hand, so what was erased since the code was made comes back too. */
  [p.items, p.verbs, p.gram].forEach(m => { for (const k in m) if (m[k] && !(m[k].t > S.resetAt)) m[k].t = S.resetAt + 1; });
  mergeMap(S.items, p.items || {}, S.resetAt); mergeMap(S.verbs, p.verbs || {}, S.resetAt); mergeMap(S.gram, p.gram || {}, S.resetAt);
  saveLocal(); UNITS.forEach(u => sync.mark('w-' + u.id)); sync.mark('verbs'); sync.mark('misc');
  return '';
}

/* ---------- finding words the learner already knows in a pasted list ---------- */
const flat = t => clean(t).replace(/'/g, ' ').replace(/[^\p{L}0-9 ]/gu, ' ').replace(/\s+/g, ' ').trim();
function formsOf(w) {
  const out = new Set();
  if (w.cls === 'n') { const b = clean(w.bare); out.add(flat(b)); L.nounForms(w).forEach(p => out.add(flat(p))); }
  else if (w.cls === 'v') {
    const v = verbInfo(w.it); out.add(flat(w.it)); out.add(flat(v.base));
    conj(v.base).forEach(f => { if (f.length >= 4 && !L.notProof.has(f)) out.add(flat(f)); });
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
  path(id) { return 'data/users/' + this.uid + '/' + L.sync + id; },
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
      const docs = {}; snap.docs.forEach(d => {                // other languages' records carry a prefix such as "hr-"
        const code = (/^([a-z]{2})-/.exec(d.id) || ['', ''])[0];
        if (d.exists && code === L.sync) docs[d.id.slice(code.length)] = d.data();
      });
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

/* ---------- speech: the device's own voice for this language ---------- */
const speech = {
  synth: ('speechSynthesis' in window && 'SpeechSynthesisUtterance' in window) ? window.speechSynthesis : null,
  voices: [], state: 'unknown', onChange: null, onNotice: null, claude: null, last: null, warned: false,
  load() {
    let v = []; try { v = this.synth.getVoices() || []; } catch (e) { /* ignore */ }
    if (!v.length) return;
    this.voices = v.filter(x => new RegExp('^' + L.code + '([-_]|$)', 'i').test(x.lang || ''));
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
      if (Array.isArray(langs) && langs.indexOf(L.code) < 0) return;
      this.claude = t; if (this.onChange) this.onChange();
    } catch (e) { /* not offered here */ }
  },
  engine() { if (!this.claude) return 'device'; if (this.state === 'none') return 'claude'; return opt('engine') === 'claude' ? 'claude' : 'device'; },
  usable() { return this.engine() === 'claude' || this.state !== 'none'; },
  score(v) { const n = v.name || ''; return (/natural|premium|enhanced|neural/i.test(n) ? 4 : 0) + (/google/i.test(n) ? 2 : 0) + (String(v.lang).replace('_', '-') === L.bcp ? 1 : 0); },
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
        this.claude.speak(t, {language: L.code, rate: slow ? 0.7 : 1}).catch(e => {
          const c = e && e.code; if (c === 'stopped' || c === 'no_gesture') return;
          note(c === 'rate_limited' ? 'rate' : c === 'not_granted' ? 'off' : 'fail');
        });
      } catch (e) { note('fail'); }
      return true;
    }
    if (!this.synth || this.state === 'none') return false;
    if (hearing.busy()) { hearing.free(() => this.say(text, slow, auto)); return true; }      // an iPhone that still listens must not hear a voice
    try {
      if (this.synth.speaking || this.synth.pending) this.synth.cancel();
      const u = new SpeechSynthesisUtterance(t);
      u.lang = L.bcp; const v = this.pick(); if (v) u.voice = v;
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
function play(notes) {
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return false;
  try {
    audio = audio || new AC();
    if (audio.state !== 'running') audio.resume().catch(() => { /* sound not allowed here */ });
    notes.forEach((freq, i) => {
      const osc = audio.createOscillator(), vol = audio.createGain(), t = audio.currentTime + 0.02 + i * 0.09;
      osc.type = 'triangle'; osc.frequency.value = freq;
      vol.gain.setValueAtTime(0.0001, t); vol.gain.exponentialRampToValueAtTime(0.18, t + 0.015); vol.gain.exponentialRampToValueAtTime(0.0001, t + 0.4);
      osc.connect(vol); vol.connect(audio.destination); osc.start(t); osc.stop(t + 0.42);
    });
    return true;
  } catch (e) { return false; }
}
/* Plays one of the chimes, never the same twice running. Returns how many milliseconds the voice should wait for it. */
function chime() {
  if (!opt('chime')) return 0;
  let k; do k = Math.floor(Math.random() * CHIMES.length); while (k === lastChime);
  lastChime = k; return play(CHIMES[k]) ? CHIMES[k].length * 90 + 250 : 0;
}
/* Speak now: one note, lower than any chime. */
function beep() { play([440]); }

/* ---------- questions ---------- */
function distractors(w, n, extra) {
  const p = primary(w.en), seen = new Set([p]), out = [];
  const ok = o => o.id !== w.id && o.cls === w.cls && clean(o.it) !== clean(w.it) && (!extra || extra(o));
  const take = list => { for (const o of shuffle(list.slice())) { if (out.length >= n) break; const k = primary(o.en); if (ok(o) && !seen.has(k)) { seen.add(k); out.push(o); } } };
  take(w.unit.words);
  if (out.length < n) take(ALL.filter(o => o.unit !== w.unit));
  return out;
}
function tilesOf(w) {
  const src = w.sentence || w.it;
  if (/–/.test(src)) return null;
  const t = src.replace(/\.\.\./g, '').split(/\s+/).map(x => x.replace(/[.,!?;:]+$/g, '')).filter(Boolean);
  if (t.length < 3 || t.length > 8) return null;
  if (!L.proper.has(t[0])) t[0] = t[0].charAt(0).toLowerCase() + t[0].slice(1);
  return t;
}
function extraTiles(w, tiles, n) {
  const used = new Set(tiles.map(loose)), out = [];
  const same = (a, b) => (L.also[a.id] || []).some(x => loose(x) === loose(b.it));
  distractors(w, n * 4, o => o.target && !/\s/.test(o.target) && !same(w, o) && !same(o, w)).forEach(o => {
    const t = L.proper.has(o.target) ? o.target : o.target.charAt(0).toLowerCase() + o.target.slice(1), k = loose(t);
    if (out.length < n && !used.has(k) && !L.noExtra.has(k)) { used.add(k); out.push(t); }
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
    if (out.length < n && !seen.has(k) && !/\.\.\./.test(src) && canDo(w, 'build')) { seen.add(k); out.push(w); }
  });
  take(shuffle(ALL.filter(w => level(w.id) > 0))); take(ALL.filter(w => !level(w.id)));
  return shuffle(out);
}
const TYPES_BY_LEVEL = [
  ['mc_it_en', 'listen_mc'], ['mc_it_en', 'listen_mc'], ['mc_en_it', 'cloze_mc', 'listen_mc'],
  ['cloze_mc', 'build', 'listen_build', 'type_it', 'mc_en_it'], ['type_it', 'listen_type', 'build', 'listen_build', 'cloze_type', 'cloze_mc']
];
/* A few example sentences are in the past or the future. They can be read, but are not asked for word by word yet. */
function tooSoon(w) { return L.later.has(w.id) && !presentKnown(); }
function canDo(w, type) {
  const voice = speech.usable(), typing = opt('typing');
  const longPhrase = clean(w.it).split(' ').length > 3;
  switch (type) {
    case 'listen_mc': return voice;
    case 'listen_type': return voice && typing && !longPhrase;
    case 'type_it': return typing && !longPhrase;
    case 'cloze_mc': return !!w.target;
    case 'cloze_type': return typing && !!w.target && clean(w.target) === clean(w.bare);
    case 'build': case 'say': case 'read': return !!tilesOf(w) && !tooSoon(w);
    case 'listen_build': return voice && !!tilesOf(w) && !tooSoon(w);
    default: return true;
  }
}
function chooseType(w, lvl) {
  const list = TYPES_BY_LEVEL[Math.min(4, Math.max(0, lvl))].filter(t => canDo(w, t));
  return list.length ? pickOne(list) : 'mc_en_it';
}
function easier(w) { return pickOne(['mc_it_en', 'mc_en_it']); }

function tip(w) { return w.note ? '<span class="tip">' + esc(w.note) + '</span>' : ''; }
function judgeTyped(given, w, expected) {
  const g = clean(given), e = clean(expected), gl = loose(given), el = loose(expected);
  if (!g) return {ok: false, why: 'The answer is ' + I(expected) + '.'};
  if (g === e) return {ok: true};
  if (gl === el) return {ok: true, soft: 'Right. Written out in full it is ' + I(expected) + ': ' + L.mind + '.'};
  const isHead = e === clean(w.it);
  if (isHead && (L.also[w.id] || []).some(a => loose(a) === gl)) return {ok: true, soft: 'Yes, that works too. This card is about ' + I(w.it) + '.'};
  if (isHead && w.cls === 'n' && w.art) {
    const bl = loose(w.bare), given2 = splitArticle(g);
    if (gl === bl) return {ok: true, soft: 'Right. Learn it together with its article: ' + I(w.it) + '.'};
    if (given2.art && loose(given2.rest) === bl) {
      if (given2.art === L.indefinite(w)) return {ok: true, soft: 'Right: that is "a". With "the" it is ' + I(w.it) + '.'};
      return {ok: false, why: 'Right noun, but the article is off. ' + I(cap(w.bare)) + ' is ' + (w.gender === 'm' ? 'masculine' : 'feminine') +
        (w.plural ? ' plural' : '') + ', and ' + L.artRule(w) + ': ' + I(w.it) + '.'};
    }
  }
  const other = ALL.find(o => o.id !== w.id && (loose(o.it) === gl || loose(o.bare) === gl));
  if (other && isHead) {
    if (primary(other.en) === primary(w.en)) return {ok: true, soft: I(cap(other.it)) + ' can also mean that. The word this card is about is ' + I(w.it) + '.'};
    return {ok: false, why: I(cap(other.it)) + ' means "' + esc(other.en) + '". The answer here is ' + I(expected) + '.'};
  }
  const undouble = s => s.replace(/(.)\1/g, '$1');
  const near = (a, b) => L.doubles && undouble(a) === undouble(b) ? 'double' : (a.length === b.length && a.slice(0, -1) === b.slice(0, -1)) ? 'last' : (b.length > 3 && lev(a, b) <= 2) ? 'close' : '';
  if (isHead && w.cls === 'n' && w.art && !near(gl, el)) {
    const kind = near(loose(splitArticle(g).rest), loose(w.bare));
    if (kind === 'double') return {ok: false, why: 'Almost. Check the double letters: ' + I(expected) + '. Italian holds a double consonant a little longer, and it can change the word.'};
    if (kind) return {ok: false, why: 'Close. The spelling is ' + I(expected) + '.'};
  }
  if (L.doubles && undouble(gl) === undouble(el)) return {ok: false, why: 'Almost. Check the double letters: ' + I(expected) + '. Italian holds a double consonant a little longer, and it can change the word.'};
  if (gl.length === el.length && gl.slice(0, -1) === el.slice(0, -1)) return {ok: false, why: 'Almost. Only the last letter is off: ' + I(expected) + '.'};
  if (el.length > 3 && lev(gl, el) <= 2) return {ok: false, why: 'Close. The spelling is ' + I(expected) + '.'};
  return {ok: false, why: 'The answer is ' + I(expected) + '.'};
}

/* Compares what speech recognition heard with a sentence, word by word: hit, near (one letter off) or miss. anyOrder: the other orders that
   are right count too. all: every word was heard. ok: every word was at least near. note: what to say when the learner is not there yet. */
const DIGITS = {}; ALL.forEach(w => { if (w.pos === 'num' && /^\d+$/.test(w.pic)) DIGITS[w.pic] = [clean(w.it)].concat(L.digits[w.pic] || []); });
function judgeSpoken(w, sol, full, heard, anyOrder) {
  const split = s => clean(s).split(/[\s']+/).filter(Boolean);
  const said = String(heard).replace(/(\d)\.(?=\d{3}\b)/g, '$1').replace(/€/g, ' € ').trim().split(/\s+/).filter(Boolean), got = said.flatMap((p, k) => split(p).map(x => ({x, k})));
  const same = (a, b) => a === b || (DIGITS[b] || []).includes(a) || (b === '€' && /^eur/.test(a)) || (b === 'km' && /^(k|ch)ilom/.test(a));
  const worth = (a, b) => same(a, b) ? 1 : a.length > 3 && lev(a, b) <= 1 ? 0.5 : 0;
  const align = order => {                             // the longest run of matching words, in order
    const want = order.flatMap((t, i) => split(t).map(x => ({x, i}))), T = [new Array(got.length + 1).fill(0)];
    want.forEach((a, i) => { T.push([0]); got.forEach((b, j) => { const v = worth(a.x, b.x); T[i + 1].push(Math.max(T[i][j + 1], T[i + 1][j], v ? T[i][j] + v : 0)); }); });
    const marks = order.map(() => 'hit'), words = said.map(() => ''), near = [];
    for (let i = want.length, j = got.length; i > 0;) {
      const v = j ? worth(want[i - 1].x, got[j - 1].x) : 0;
      if (v && T[i][j] === T[i - 1][j - 1] + v) { i--; j--; words[got[j].k] = v === 1 ? 'hit' : 'near'; if (v < 1) { near.unshift([got[j].x, want[i].x]); if (marks[want[i].i] === 'hit') marks[want[i].i] = 'near'; } }
      else if (j && T[i][j] === T[i][j - 1]) j--;
      else marks[want[--i].i] = 'miss';
    }
    return {score: T[want.length][got.length], marks, words, near};
  };
  let best = align(sol), other = false;
  if (anyOrder && best.marks.some(m => m !== 'hit')) L.orders(w, sol).forEach(o => { const b = align(o.split(' ')); if (b.score > best.score) { best = b; other = true; } });
  const n = best.marks.filter(m => m !== 'miss').length, not = !sol.some(t => clean(t) === L.not) && got.some(g => g.x === L.not);      // "not" turns the meaning round
  const ok = n === sol.length && !not, all = ok && !best.near.length;
  const jumbled = !ok && !not && sol.every(t => split(t).every(a => got.some(b => same(a, b.x))));
  const nearly = best.near.map(p => I(p[0]) + ' was heard for ' + I(p[1])).join(', ') + '.';
  return {ok, all, marks: best.marks, said: said.map((t, k) => ({t, as: best.words[k]})),
    note: not ? 'There is a ' + I(L.not) + ' too many.' : ok ? 'Almost: ' + nearly : jumbled ? 'All the words are there, but in an order that does not work.' : n + ' of ' + sol.length + ' words understood.',
    soft: [best.near.length ? 'Almost: ' + nearly : '', other ? 'Yes, that order works too. The example here is ' + I(full) + dot(full) : ''].filter(Boolean).join(' '),
    why: 'The sentence is ' + I(full) + dot(full) + (said.length ? 'What was heard: ' + I(said.join(' ')) + '.' : '')};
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
    q.mode = 'mc'; q.instr = 'How do you say it in ' + L.name + '?'; q.en = w.en; q.optLang = true;
    q.options = shuffle([{label: w.it, ok: true}].concat(distractors(w, 3).map(o => ({label: o.it, o: o}))));
    q.why = c => '"' + esc(w.en) + '" is ' + I(w.it) + dot(w.it) + (c && c.o ? I(cap(c.o.it)) + ' means "' + esc(c.o.en) + '".' : '');
  } else if (type === 'cloze_mc' || type === 'cloze_type') {
    q.cloze = w.sIt; q.clozeEn = w.sEn; q.instr = 'Fill the gap';
    const capd = /^\p{Lu}/u.test(w.target), fix = s => capd ? cap(s) : s.charAt(0).toLowerCase() + s.slice(1);
    if (type === 'cloze_mc') {
      q.mode = 'mc'; q.optLang = true;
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
    else { q.instr = 'Write it in ' + L.name; q.en = w.en; }
    q.check = g => judgeTyped(g, w, w.it);
  } else if (type === 'say' || type === 'read') {
    q.mode = 'speak'; q.solution = tilesOf(w); q.full = w.sentence || w.it;
    if (type === 'say') { q.instr = 'Say it in ' + L.name; q.en = w.sentence ? w.sEn : w.en; } else { q.instr = 'Read it aloud'; q.read = true; }
    q.check = heard => judgeSpoken(w, q.solution, q.full, heard, type === 'say');
  } else if (type === 'build' || type === 'listen_build') {
    const heard = type === 'listen_build';
    q.mode = 'build'; q.solution = tilesOf(w); q.full = w.sentence || w.it;
    q.extras = extras ? extraTiles(w, q.solution, extras) : [];
    if (heard) { q.instr = 'Build the sentence you hear'; q.say = q.full; q.audioOnly = true; }
    else { q.instr = 'Put the words in order'; q.en = w.sentence ? w.sEn : w.en; }
    q.check = seq => {
      const given = seq.map(clean).join(' ');
      if (given === q.solution.map(clean).join(' ')) return {ok: true};
      if (!heard && L.orders(w, q.solution).indexOf(given) >= 0) return {ok: true, soft: 'Yes, that order works too. The example here is ' + I(q.full) + dot(q.full)};
      let why = (heard ? 'You heard ' : 'The sentence is ') + I(q.full) + dot(q.full);
      if (!seq.length) return {ok: false, why: why};
      const stray = seq.find(x => q.extras.indexOf(x) >= 0);
      if (stray) return {ok: false, why: why + I(cap(stray)) + ' does not belong in it.'};
      let k = 0; while (k < seq.length && k < q.solution.length && clean(seq[k]) === clean(q.solution[k])) k++;
      if (k < q.solution.length) why += 'Yours went a different way at word ' + (k + 1) + ', which should be ' + I(q.solution[k]) + '. ';
      const isNot = x => clean(x) === L.not;
      if (q.solution.some(isNot) && seq.findIndex(isNot) !== q.solution.findIndex(isNot)) why += 'Remember that ' + L.not + ' goes straight before the verb.';
      return {ok: false, why: why};
    };
  }
  return q;
}

/* A question on a tense other than the present. */
function tenseQ(inf, i, typed, tn) {
  const t = L.tense(inf, tn), s = t.slots[i], ans = s.form, same = x => clean(x) === clean(ans);
  const q = {verb: inf, person: s.cell, tense: tn, instr: L.tenses[tn], en: VERB_WORD[inf].en, verbPrompt: {who: s.who, by: s.by, inf: inf}, answer: ans, say: null, after: ans};
  const whyFor = g => {
    const o = g && !same(g) ? t.slots.find(x => clean(x.form) === clean(g)) : null;
    return (o ? 'That is the ' + o.who + (o.by ? ' (' + o.by + ')' : '') + ' form. ' : '') + t.why(i);
  };
  if (typed) {
    q.mode = 'type';
    q.check = g => {
      const c = clean(g || ''), has = a => (a || []).some(x => clean(x) === c);
      if (same(g || '')) return {ok: true};
      if (has(s.alts)) return {ok: true, soft: L.altNote(ans)};
      if (has(s.near)) return {ok: true, soft: L.nearNote(ans, tn)};
      if (c && !t.slots.some(x => clean(x.form) === c) && [ans].concat(s.alts).some(x => loose(g) === loose(x))) return {ok: true, soft: 'Right. ' + L.mindShort + ': ' + I(ans) + '.'};
      return {ok: false, why: whyFor(g)};
    };
  } else {
    q.mode = 'mc'; q.optLang = true;
    const seen = new Set([clean(ans)]), ds = [];
    shuffle((t.wrong || t.slots.map(x => x.form)).slice()).forEach(x => { if (ds.length < 3 && !seen.has(clean(x))) { seen.add(clean(x)); ds.push({label: x}); } });
    q.options = shuffle([{label: ans, ok: true}].concat(ds));
    q.why = c => whyFor(c ? c.label : '');
  }
  return q;
}
function verbQ(inf, i, typed, tn) {
  if (tn) return tenseQ(inf, i, typed, tn);
  const forms = conj(inf), w = VERB_WORD[inf], ans = forms[i], v = verbInfo(inf);
  const q = {verb: inf, person: i, instr: 'Present tense', en: w ? w.en : '', verbPrompt: {who: PRON[i], inf: inf}, answer: ans, say: null, after: ans};
  const whyFor = given => {
    const g = clean(given || '');
    const j = forms.findIndex((f, k) => k !== i && clean(f) === g);
    let s = '';
    if (j >= 0) s = 'That is the ' + PRON[j] + ' form. ';
    else if (v.refl && g && loose(g) === loose(L.bareForm(ans))) return 'The verb is right, but a reflexive verb needs its little pronoun too: ' + I(ans) + '.';
    return s + verbWhy(inf, i);
  };
  if (typed) {
    q.mode = 'type';
    q.check = g => {
      if (clean(g) === clean(ans)) return {ok: true};
      if (g && loose(g) === loose(ans)) return {ok: true, soft: 'Right. ' + L.mindShort + ': ' + I(ans) + '.'};
      return {ok: false, why: whyFor(g)};
    };
  } else {
    q.mode = 'mc'; q.optLang = true;
    const others = shuffle(forms.map((f, k) => ({label: f, k: k})).filter(o => o.k !== i && clean(o.label) !== clean(ans)));
    const seen = new Set([clean(ans)]), ds = [];
    others.forEach(o => { if (ds.length < 3 && !seen.has(clean(o.label))) { seen.add(clean(o.label)); ds.push(o); } });
    q.options = shuffle([{label: ans, ok: true}].concat(ds));
    q.why = c => whyFor(c ? c.label : '');
  }
  return q;
}
function verbWeight(inf, i, tn) { const r = S.verbs[verbKey(inf, i, tn)]; if (!r) return 1.5; return Math.max(0.3, Math.min(4, (r.w * 2 + 1) / (r.c + 1))); }
function drillItems(group, n) {
  const pool = [], add = (inf, count, tn) => { for (let i = 0; i < count; i++) pool.push({inf: inf, i: i, tn: tn, wt: verbWeight(inf, i, tn) * Math.random()}); };
  if (group === 'tenses' || TENSE_GROUPS[group]) (group === 'tenses' ? Object.values(TENSE_GROUPS) : [TENSE_GROUPS[group]]).forEach(g => g.infs.forEach(inf => add(inf, L.tense(inf, g.tn).slots.length, g.tn)));
  else (group === 'all' ? [].concat(...Object.values(VERB_GROUPS)) : VERB_GROUPS[group]).forEach(inf => add(inf, 6));
  pool.sort((a, b) => b.wt - a.wt);
  const out = [], perVerb = {};
  for (const p of pool) { if (out.length >= n) break; perVerb[p.inf] = (perVerb[p.inf] || 0) + 1; if (perVerb[p.inf] <= 2) out.push(p); }
  return shuffle(out);
}
/* Results so far in one group of verbs. */
function verbScore(group) {
  let c = 0, w = 0; const g = TENSE_GROUPS[group];
  const add = k => { const r = S.verbs[k]; if (r) { c += r.c; w += r.w; } };
  (g ? g.infs : VERB_GROUPS[group]).forEach(inf => { const n = g ? L.tense(inf, g.tn).slots.length : 6; for (let i = 0; i < n; i++) add(verbKey(inf, i, g && g.tn)); });
  return {c: c, n: c + w};
}
/* Nothing asks about the past, future or conditional until the basics of the present are there:
   ENOUGH right answers in each basic group of verbs, or the learner says that they know the present already. */
const ENOUGH = 10, KNOWN = '_present';
function basics() { return L.basics.map(g => ({group: g, right: Math.min(ENOUGH, verbScore(g).c), of: ENOUGH})); }
function presentKnown() { return !!S.gram[KNOWN] || basics().every(b => b.right >= b.of); }
function markPresentKnown() { gramMark(KNOWN, 1, 1); }
/* After that, the grab bag asks only about tenses whose lesson has been practised. */
function metGroups() { return presentKnown() ? Object.keys(TENSE_GROUPS).filter(g => verbScore(g).n) : []; }
function grammarQ(item) {
  return {mode: 'mc', instr: 'Choose', gq: item.q, optLang: true,
    options: shuffle(item.opts.map(o => ({label: o, ok: o === item.a}))), why: () => esc(item.why), always: true, after: item.a};
}

return {L, lang: L.code, name: L.name, LESS, UNITS, UNIT_BY_ID, WORDS, ALL, VERBS, VERB_GROUPS, VERB_WORD, TENSE_VERBS, TENSE_GROUPS, tenses: L.tenses, tense: L.tense, PRON, GAPS, DAY, HOUR,
  S: () => S, opt, setOpt, storageOK: () => storageOK, sync, speech, chime, beep,
  esc, cap, shuffle, clean, posLabel, adjForms, conj, formParts, verbInfo,
  level, recOf, learn, know, knowSpread, findKnown, forget, gradeRight, gradeWrong, slip, counts, dueWords, isDue,
  verbMark, gramMark, resetAll, exportCode, importCode,
  makeQ, chooseType, easier, verbQ, drillItems, verbScore, metGroups, basics, presentKnown, markPresentKnown, grammarQ, tip, tilesOf, otherOrders: L.orders, sentenceWords, practiceWords};
}
