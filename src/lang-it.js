/* MammaLingo: everything particular to Italian. The shared code in core.js and ui.js asks this object. */
LANGS.it = (function () {
/* ---------- adjectives ---------- */
const ICI = new Set(['simpatico', 'economico', 'antipatico', 'pubblico', 'classico', 'tipico', 'unico', 'pratico']);
function adjForms(w) {
  const a = w.it;
  if (w.pos === 'ai') return null;
  if (/e$/.test(a)) return {label: 'one · more than one', forms: [a, a.slice(0, -1) + 'i']};
  if (/o$/.test(a)) {
    const st = a.slice(0, -1); let mp = st + 'i', fp = st + 'e';
    if (/[cg]$/.test(st)) { fp = st + 'he'; mp = ICI.has(a) ? st + 'i' : st + 'hi'; }
    else if (/i$/.test(st)) { mp = st; }
    return {label: 'masc. · fem. · masc. plural · fem. plural', forms: [a, st + 'a', mp, fp]};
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
function verbGroup(inf) {
  if (NO_DRILL.has(inf)) return '';
  const v = verbInfo(inf);
  return v.refl ? 'refl' : v.kind === 'irregular' ? (inf === 'essere' || inf === 'avere' ? 'ea' : 'irr') : v.end;
}

/* ---------- past, future and conditional ---------- */
const PART = {essere: 'stato', fare: 'fatto', dire: 'detto', venire: 'venuto', bere: 'bevuto', conoscere: 'conosciuto', leggere: 'letto', scrivere: 'scritto', vedere: 'visto', prendere: 'preso', mettere: 'messo',
  vivere: 'vissuto', chiudere: 'chiuso', chiedere: 'chiesto', rispondere: 'risposto', perdere: 'perso', correre: 'corso', ridere: 'riso', scendere: 'sceso', aprire: 'aperto', offrire: 'offerto', spendere: 'speso'};
const WITH_ESSERE = new Set(['essere', 'andare', 'venire', 'stare', 'uscire', 'arrivare', 'tornare', 'entrare', 'partire', 'scendere', 'restare']);     // and every reflexive verb
const FUT = {essere: 'sar', avere: 'avr', fare: 'far', andare: 'andr', venire: 'verr', stare: 'star', dare: 'dar', dire: 'dir', potere: 'potr', volere: 'vorr', dovere: 'dovr', sapere: 'sapr', vedere: 'vedr', vivere: 'vivr', bere: 'berr'};
const FUT_ENDS = {fut: ['ò', 'ai', 'à', 'emo', 'ete', 'anno'], cond: ['ei', 'esti', 'ebbe', 'emmo', 'este', 'ebbero']};
const NO_TENSE = new Set(['piacere', 'piovere', 'costare']);
const WHO = [['io', 'a man speaking', 0, 'o'], ['io', 'a woman speaking', 0, 'a'], ['tu', 'to a man', 1, 'o'], ['tu', 'to a woman', 1, 'a'], ['lui', '', 2, 'o'], ['lei', '', 2, 'a'], ['noi', '', 3, 'i'], ['voi', '', 4, 'i'], ['loro', '', 5, 'i'], ['loro', 'all women', 5, 'e']];
function participle(base) { return PART[base] || base.slice(0, -3) + {are: 'ato', ere: 'uto', ire: 'ito'}[base.slice(-3)]; }
function futStem(base) {
  if (FUT[base]) return FUT[base];
  if (!/are$/.test(base)) return base.slice(0, -1);
  return base.slice(0, -3).replace(/([cg])$/, '$1h').replace(/([cg])i$/, '$1') + 'er';        // cercherò, mangerò, but studierò
}
const usesEssere = inf => /si$/.test(inf) || WITH_ESSERE.has(inf);
function tense(inf, tn) {
  if (NO_TENSE.has(inf)) return null;
  const v = verbInfo(inf), base = v.base, p = participle(base), pre = i => v.refl ? REFL[i] + ' ' : '';
  if (tn === 'part') {
    if (v.refl) return null;
    const st = base === 'bere' ? 'bev' : v.stem.replace(/i$/, ''), ok = new Set([p, 'veduto', 'perduto']);
    return {cells: [{who: 'participio', parts: ['', p, ''], say: p}], slots: [{who: '', by: '', form: p, cell: 0, alts: []}],
      wrong: [st + 'ato', st + 'uto', st + 'ito', conj(inf)[0]].filter(x => !ok.has(x)),
      why: () => PART[base] ? I(cap(base)) + ' has an irregular participle: ' + I(p) + '.' : 'Verbs in -' + v.end + ' change that ending to <b>-' + p.slice(-3) + '</b>: ' + I(base + ', ' + p) + '.'};
  }
  if (tn === 'past') {
    const be = usesEssere(inf), aux = IRR[be ? 'essere' : 'avere'], st = p.slice(0, -1), odd = PART[base] ? ' The participle of ' + I(base) + ' is irregular: ' + I(p) + '.' : '';
    const slots = be ? WHO.map(([who, by, i, e]) => ({who, by, cell: i, form: pre(i) + aux[i] + ' ' + st + e})) : PRON.map((w, i) => ({who: w.split(' ')[0], by: '', cell: i, form: aux[i] + ' ' + p}));
    slots.forEach(s => { s.alts = [s.who + ' ' + s.form]; });
    return {slots, cells: PRON.map((w, i) => ({who: w, parts: [pre(i), aux[i], ' ' + (!be ? p : i < 3 ? p + ' / ' + st + 'a' : st + 'i')], say: pre(i) + aux[i] + ' ' + (!be || i < 3 ? p : st + 'i')})),
      why: i => (!be ? I(cap(base)) + ' makes its past with ' + I('avere') + ', and the participle never changes: ' : I(cap(inf)) + (v.refl ? ' is reflexive, so it' : '') + ' makes its past with ' + I('essere') + ', and the participle agrees with the person: ') + I(slots[i].form) + '.' + odd};
  }
  const st = futStem(base), ends = FUT_ENDS[tn], forms = ends.map((e, i) => pre(i) + st + e);
  return {slots: PRON.map((w, i) => ({who: w.split(' ')[0], by: '', cell: i, form: forms[i], alts: [w.split(' ')[0] + ' ' + forms[i]]})),
    cells: PRON.map((w, i) => ({who: w, parts: [pre(i) + st, ends[i], ''], say: forms[i]})),
    why: i => (FUT[base] ? I(cap(base)) + ' has a stem of its own here, ' + I(st + '-') : 'The stem of ' + I(base) + ' here is ' + I(st + '-')) + '. Add <b>-' + ends[i] + '</b> for ' + PRON[i] + ': ' + I(forms[i]) + '.' +
      (i === 3 ? (tn === 'cond' ? ' With one m it would be the future.' : ' With two m\'s it would mean "we would".') : '')};
}

/* ---------- recognising words in a pasted list ---------- */
const ODD_PLURALS = {uovo: 'uova', braccio: 'braccia', dito: 'dita', uomo: 'uomini', mano: 'mani'};
const NOT_PROOF = new Set(['date', 'state', 'fate', 'costa', 'parte', 'porto', 'resto']);   // also English words or other Italian words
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

/* ---------- questions ---------- */
const PROPER = new Set(['Marco', 'Anna', 'Luca', 'Maria', 'Roma', 'Firenze', 'Milano', 'Napoli', 'Natale', 'Internet', 'Paolo', 'Sara', 'Elena']);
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
function orders(w, tiles) {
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
/* Other everyday words that are just as right for the same card. */
const ALSO = {
  'tra.x': ['fra'], 'che-cosa.x': ['cosa', 'che'], 'adesso.x': ['ora'], 'solo.x': ['soltanto', 'solamente'], 'qui.x': ['qua'], 'li.x': ['là'],
  'la-macchina.n': ["l'auto", 'auto', "l'automobile"], 'il-medico.n': ['il dottore', 'dottore'], 'la-faccia.n': ['il viso', 'viso'],
  'il-frigorifero.n': ['il frigo', 'frigo'], 'la-metropolitana.n': ['la metro', 'metro'], 'la-foto.n': ['la fotografia', 'fotografia'],
  'la-bicicletta.n': ['la bici', 'bici'], 'la-televisione.n': ['la tv', 'tv', 'la tivù'], 'il-cellulare.n': ['il telefonino', 'telefonino'],
  'la-cartina.n': ['la mappa', 'mappa'], 'l-albergo.n': ["l'hotel", 'hotel'], 'la-mamma.n': ['mamma'], 'il-papa.n': ['papà', 'il babbo', 'babbo'],
  'cominciare.v': ['iniziare'], 'il-soggiorno.n': ['il salotto', 'salotto'], 'la-zuppa.n': ['la minestra', 'minestra'], 'felice.a': ['contento']
};


return {
  code: 'it', name: 'Italian', bcp: 'it-IT', key: 'italiano-piano-piano.v1', sync: '', lessons: LESSONS.it,
  arts: ["il ", "lo ", "la ", "i ", "gli ", "le ", "l'", "un ", "uno ", "una ", "un'"], artRule, indefinite,
  done: 'Fatto.', right: 'Giusto!', greet: hr => hr < 13 ? 'Buongiorno' : hr < 18 ? 'Buon pomeriggio' : 'Buonasera', test: 'Buongiorno! Come stai?',
  voiceTip: 'On a Windows laptop, opening this page in Edge or Chrome usually provides one.',
  letters: ['à', 'è', 'é', 'ì', 'ò', 'ù'], mind: 'mind the accents and apostrophes', mindShort: 'Mind the accent', doubles: true, not: 'non',
  adjForms, PRON, conj, verbInfo, formParts, verbWhy, verbGroup, groups: ['are', 'ere', 'ire', 'ea', 'irr', 'refl'],
  isRefl: inf => /si$/.test(inf), bareForm: form => form.split(' ')[1], noTable: new Set(['piovere']), extraVerbs: {},
  tense, tenses: {part: 'Past participle', past: 'Past', fut: 'Future', cond: 'Conditional (would)'}, tenseVerbs: {},
  basics: ['are', 'ere', 'ire', 'ea'], later: new Set(['ieri.x']),
  tenseGroups: {part: ['part', () => true], past: ['past', inf => !usesEssere(inf)], pastE: ['past', usesEssere], fut: ['fut', () => true], cond: ['cond', () => true]},
  altNote: () => '', nearNote: () => '',
  nounForms: w => w.plural ? [] : plurals(clean(w.bare), w.gender), notProof: NOT_PROOF,
  digits: {1: ['un', 'una']},                 // other words that speech recognition may write as a number
  proper: PROPER, orders, noExtra: NO_EXTRA, also: ALSO
};
})();
