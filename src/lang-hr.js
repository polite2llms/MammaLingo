/* MammaLingo: everything particular to Croatian. The shared code in core.js and ui.js asks this object. */
LANGS.hr = (function () {
/* ---------- verbs ---------- */
const PRON = ['ja', 'ti', 'on / ona', 'mi', 'vi', 'oni / one'];
/* The ja form of every verb. Its ending, -am, -im or -em, decides the other five. */
const JA = {};
('imati imam,morati moram,znati znam,gledati gledam,slušati slušam,hodati hodam,kuhati kuham,čekati čekam,pjevati pjevam,igrati igram,sviđati sviđam,plaćati plaćam,' +
 'vraćati vraćam,pitati pitam,odgovarati odgovaram,čitati čitam,uzimati uzimam,stavljati stavljam,zatvarati zatvaram,otvarati otvaram,spavati spavam,dobivati dobivam,' +
 'trebati trebam,završavati završavam,birati biram,nastavljati nastavljam,padati padam,vježbati vježbam,tuširati tuširam,odmarati odmaram,zabavljati zabavljam,' +
 'osjećati osjećam,sjećati sjećam,zaboravljati zaboravljam,rezervirati rezerviram,mijenjati mijenjam,plivati plivam,isprobavati isprobavam,objašnjavati objašnjavam,' +
 'ostavljati ostavljam,svirati sviram,koštati koštam,' +
 'raditi radim,dolaziti dolazim,izlaziti izlazim,voljeti volim,misliti mislim,nositi nosim,živjeti živim,govoriti govorim,učiti učim,tražiti tražim,nalaziti nalazim,' +
 'ulaziti ulazim,vidjeti vidim,gubiti gubim,trčati trčim,silaziti silazim,polaziti polazim,častiti častim,pratiti pratim,čistiti čistim,prelaziti prelazim,' +
 'trošiti trošim,buditi budim,oblačiti oblačim,voziti vozim,koristiti koristim,provoditi provodim,' +
 'ići idem,jesti jedem,piti pijem,razumjeti razumijem,davati dajem,kazati kažem,poznavati poznajem,zvati zovem,pisati pišem,prati perem,plesati plešem,stizati stižem,' +
 'počinjati počinjem,pomagati pomažem,kupovati kupujem,zarađivati zarađujem,stanovati stanujem,prodavati prodajem,smijati smijem,vjerovati vjerujem,čuti čujem,' +
 'slati šaljem,skretati skrećem,ustajati ustajem,ostajati ostajem,susretati susrećem,putovati putujem,posjećivati posjećujem'
).split(',').forEach(p => { const [inf, ja] = p.split(' '); JA[inf] = ja; });
const ENDS = {am: ['am', 'aš', 'a', 'amo', 'ate', 'aju'], im: ['im', 'iš', 'i', 'imo', 'ite', 'e'], em: ['em', 'eš', 'e', 'emo', 'ete', 'u']};
const IRR = {
  'biti': ['sam', 'si', 'je', 'smo', 'ste', 'su'], 'htjeti': ['hoću', 'hoćeš', 'hoće', 'hoćemo', 'hoćete', 'hoće'], 'moći': ['mogu', 'možeš', 'može', 'možemo', 'možete', 'mogu'],
  'ne biti': ['nisam', 'nisi', 'nije', 'nismo', 'niste', 'nisu'], 'ne htjeti': ['neću', 'nećeš', 'neće', 'nećemo', 'nećete', 'neće'],
  'nemati': ['nemam', 'nemaš', 'nema', 'nemamo', 'nemate', 'nemaju']
};
const NO_DRILL = new Set(['sviđati se', 'nalaziti se', 'padati', 'koštati']);     // hardly ever used for I, you or we

function verbInfo(inf) {
  const refl = / se$/.test(inf), base = inf.replace(/ se$/, ''), ja = JA[base];
  if (IRR[base]) return {inf, refl, base, kind: 'irregular'};
  if (!ja) throw new Error('No present tense for ' + inf);
  return {inf, refl, base, ja, kind: ja.slice(-2), stem: ja.slice(0, -2)};
}
function conj(inf) {
  const v = verbInfo(inf);
  return v.kind === 'irregular' ? IRR[v.base].slice() : ENDS[v.kind].map(e => v.stem + e + (v.refl ? ' se' : ''));
}
function formParts(inf, i) {
  const v = verbInfo(inf);
  return v.kind === 'irregular' ? ['', IRR[v.base][i]] : [v.stem, ENDS[v.kind][i], v.refl ? ' se' : ''];
}
function verbWhy(inf, i) {
  const v = verbInfo(inf), forms = conj(inf);
  if (v.kind === 'irregular') return I(cap(inf)) + ' is irregular. The whole set: ' + I(forms.join(', ')) + '.';
  const changed = v.base.slice(0, -2) !== v.ja.slice(0, -1);
  return I(cap(inf)) + ' is an -' + v.kind + ' verb: ' + I(PRON[0] + ' ' + v.ja) + '. For ' + PRON[i] + ' the ending is <b>-' + ENDS[v.kind][i] + '</b>: ' + I(forms[i]) + '.' +
    (changed ? ' The stem is not the one in the dictionary form, so learn the two together: ' + I(v.base + ', ' + v.ja) + '.' : '');
}
function verbGroup(inf) {
  if (NO_DRILL.has(inf)) return '';
  const v = verbInfo(inf);
  return v.refl ? 'refl' : v.kind === 'irregular' ? 'irr' : v.kind;
}

/* ---------- past, future and conditional ---------- */
/* The participle, for a man and for a woman. The other forms follow the woman's. */
const PART = {'ići': 'išao išla', 'moći': 'mogao mogla', 'jesti': 'jeo jela', 'doći': 'došao došla', 'otići': 'otišao otišla', 'reći': 'rekao rekla', 'naći': 'našao našla', 'pojesti': 'pojeo pojela'};
function participle(base) {
  if (PART[base]) return PART[base].split(' ');
  return [/jeti$/.test(base) ? base.slice(0, -4) + 'io' : base.slice(0, -2) + 'o', base.slice(0, -2) + 'la'];     // vidio, vidjela; radio, radila
}
const AUX = {past: IRR.biti, fut: ['ću', 'ćeš', 'će', 'ćemo', 'ćete', 'će'], cond: ['bih', 'bi', 'bi', 'bismo', 'biste', 'bi']};
/* Who is asked about in a drill: pronoun, who that is, which of the six persons, which form of the participle. */
const WHO = [['ja', 'a man speaking', 0, 0], ['ja', 'a woman speaking', 0, 1], ['ti', 'to a man', 1, 0], ['ti', 'to a woman', 1, 1], ['on', '', 2, 0], ['ona', '', 2, 1], ['mi', '', 3, 3], ['vi', '', 4, 3], ['oni', '', 5, 3], ['one', '', 5, 4]];
/* The second verb of each pair: the action seen as done. They have no present tense for what is happening now. */
const DONE = {
  'kupiti': 'to buy (done, once)', 'doći': 'to come (done, once)', 'otići': 'to leave; to go away (done, once)', 'reći': 'to say (done, once)', 'dati': 'to give (done, once)', 'uzeti': 'to take (done, once)',
  'pročitati': 'to read (to the end)', 'napisati': 'to write (to the end)', 'popiti': 'to drink (all of it)', 'pojesti': 'to eat (all of it)', 'početi': 'to begin (done, once)', 'završiti': 'to finish (done, once)',
  'vratiti se': 'to come back (done, once)', 'zaboraviti': 'to forget (done, once)', 'naći': 'to find (done, once)', 'ostati': 'to stay (done, once)'
};
function tense(inf, tn) {
  if (NO_DRILL.has(inf) || /^ne/.test(inf)) return null;
  const refl = / se$/.test(inf), base = inf.replace(/ se$/, ''), [m, f] = participle(base), st = f.slice(0, -1), P = [m, f, st + 'o', st + 'i', st + 'e'];
  if (tn === 'part') return refl ? null : {
    cells: ['on', 'ona', 'ono', 'oni', 'one'].map((w, i) => ({who: w, parts: ['', P[i], ''], say: P[i]})),
    slots: ['on', 'ona', 'ono', 'oni', 'one'].map((w, i) => ({who: w, by: '', form: P[i], cell: i, alts: []})),
    why: i => I(cap(base)) + ' gives ' + I(P.join(', ')) + '. It agrees with whoever did it. For ' + ['a man', 'a woman', 'something neuter, such as ' + I('dijete')  + ',', 'several people', 'several women'][i] + ' it is ' + I(P[i]) + '.'
  };
  const aux = AUX[tn], long = tn === 'fut' ? base : null, short = tn === 'fut' ? base.replace(/ti$/, 't') : null;       // radit ću, but doći ću
  /* In the past, je disappears next to se: Ana se odmarala. */
  const join = (p, i) => refl && tn === 'past' && i === 2 ? p + ' se' : p + ' ' + aux[i] + (refl ? ' se' : '');
  const tail = (p, i) => (refl && tn === 'past' && i === 2 ? 'se ' : aux[i] + (refl ? ' se ' : ' ')) + p;
  const slot = (who, by, i, p) => ({who, by, cell: i, form: join(short || p, i), alts: [who + ' ' + tail(long || p, i), tail(long || p, i)], near: long && long !== short ? [join(long, i)] : refl && tn === 'past' && i === 2 ? [p + ' se je', who + ' se je ' + p, 'se je ' + p] : []});
  const slots = tn === 'fut' ? PRON.map((w, i) => slot(w.split(' ')[0], '', i, '')) : WHO.map(([who, by, i, k]) => slot(who, by, i, P[k]));
  const both = i => short || (i < 3 ? m + ' / ' + f : P[3]), gone = i => refl && tn === 'past' && i === 2;
  const cells = PRON.map((w, i) => ({who: w, parts: [both(i) + ' ', gone(i) ? '' : aux[i], refl ? (gone(i) ? 'se' : ' se') : ''], say: join(short || (i < 3 ? m : P[3]), i)}));
  const list = I(aux.join(', '));
  return {cells, slots, why: i => {
    const s = slots[i], seLine = refl ? ' Here se comes last' + (gone(s.cell) ? ', and je drops out beside it' : '') + '.' : '';
    if (tn === 'fut') return 'The future is the dictionary form plus ' + list + '. ' + (long === short ? 'Verbs in -ći stay whole: ' : 'In front of the short word, -ti loses its i: ') + I(s.form) + '. With the pronoun first it is ' + I(s.alts[0]) + '.' + seLine;
    return (tn === 'past' ? 'The past is the participle plus ' : 'The conditional is the participle plus ') + list + '. ' + (s.cell < 3 ? 'A man is ' + I(m) + ', a woman ' + I(f) : s.who === 'one' ? 'Several women are ' + I(P[4]) : 'Several people are ' + I(P[3])) + ': ' + I(s.form) + '.' + seLine;
  }};
}

/* ---------- adjectives ---------- */
/* Most adjectives in -an lose the a when an ending is added. These change in some other way. */
const STEMS = {mali: 'mal', dobar: 'dobr', hrabar: 'hrabr', topao: 'topl', nizak: 'nisk', kratak: 'kratk', težak: 'tešk', bolestan: 'bolesn'};
function adjForms(w) {
  if (w.pos === 'ai') return null;
  const a = w.it, st = STEMS[a] || (/[^aeiou]an$/.test(a) ? a.slice(0, -2) + 'n' : a);
  return {label: 'masc. · fem. · neuter · masc. plural', forms: [a, st + 'a', st + (/[čćšžđj]$/.test(st) ? 'e' : 'o'), st + 'i']};
}

/* ---------- word order ---------- */
/* Croatian lets the parts of a sentence change places, but these short words must stay in second position. */
const SECOND = new Set('sam si je smo ste su se mi ti mu joj nam vam im me te ga ju ih nas vas ću ćeš će ćemo ćete bih li'.split(' '));
const PREP = new Set('u na s sa od do iz za po pod kod kroz uz bez iznad ispod ispred iza između pokraj nakon nasuprot zbog'.split(' '));
const isSecond = p => p.split(' ').every(x => SECOND.has(x));
function shuffles(a) { return a.length < 2 ? [a] : a.flatMap((x, i) => shuffles(a.filter((_, k) => k !== i)).map(r => [x].concat(r))); }
/* Every good order of a sentence. Its parts are marked with slashes in the word list; a question keeps its first part in front. */
function orders(w, tiles) {
  const src = w.sentence || w.it, out = new Set(), said = tiles.map(clean).join(' ');
  const put = (first, second, rest) => {
    out.add([first, second].concat(rest).filter(Boolean).join(' '));
    const words = first.split(' ');                                  // Moj pas je mali, but also: Moj je pas mali
    if (second && words.length > 1 && !PREP.has(words[0]) && words[0] !== 'ne') out.add([words[0], second, words.slice(1).join(' ')].concat(rest).filter(Boolean).join(' '));
  };
  if (w.parts) {
    const parts = w.parts.map(clean), free = parts.filter(p => !isSecond(p)), second = parts.filter(isSecond).join(' ');
    const lead = /\?$/.test(src) ? free.splice(0, 1) : [];
    shuffles(free).forEach(o => {
      if (o[o.length - 1] === 'ima') return;                          // "there is" does not come last: not Ovdje dobar kafić ima
      const all = lead.concat(o); put(all[0], second, all.slice(1)); });
  } else if (tiles.length > 3 && !/[,.!?;]\s/.test(src)) {
    const t = tiles.map(clean); let k = 2; while (k < t.length && SECOND.has(t[k])) k++;
    if (k > 2 && !SECOND.has(t[1]) && t[0] !== 'ne' && t[1] !== 'da') put(t.slice(0, 2).join(' '), t.slice(2, k).join(' '), t.slice(k));
  }
  if (/^[^,.!?;]+, molim\.$/i.test(src)) out.add('molim ' + said.replace(/ molim$/, ''));
  out.delete(said);
  return Array.from(out);
}

/* ---------- questions ---------- */
/* Other everyday words that are just as right for the same card. */
const ALSO = {
  'vrlo.x': ['jako'], 'kada.x': ['kad'], 'sada.x': ['sad'], 's.x': ['sa'], 'nikad.x': ['nikada'], 'skoro.x': ['gotovo'], 'stolac.n': ['stolica'], 'hladnjak.n': ['frižider'],
  'trgovina.n': ['dućan'], 'avion.n': ['zrakoplov'], 'zracna-luka.n': ['aerodrom'], 'lijecnik.n': ['doktor'], 'rajcica.n': ['paradajz', 'pomidor'], 'racunalo.n': ['kompjuter', 'kompjutor'],
  'supruga.n': ['žena'], 'muz.n': ['suprug'], 'kci.n': ['kćer', 'kćerka'], 'kemijska-olovka.n': ['kemijska'], 'kostati.v': ['stajati'], 'zivjeti.v': ['stanovati'], 'kilogram.n': ['kila', 'kilo'],
  'ljekarna.n': ['apoteka'], 'pogreska.n': ['greška'], 'tisucu.num': ['tisuća'], 'dva.num': ['dvije'], 'lampa.n': ['svjetiljka'], 'ogledalo.n': ['zrcalo'], 'stepenice.n': ['stube'],
  'momcad.n': ['ekipa', 'tim'], 'poklon.n': ['dar'], 'fotografija.n': ['slika', 'foto'], 'zivjeli.p': ['na zdravlje'], 'zdravo.p': ['bok'],
  'bok.p': ['bog', 'ćao'], 'kovceg.n': ['kofer'], 'plan-grada.n': ['karta grada'], 'ucitelj.n': ['nastavnik']
};
/* The simplest changes of ending, enough to recognise a word in a pasted list. */
function nounForms(w) {
  const b = clean(w.it), st = b.slice(0, -1), out = w.target ? [w.target] : [];
  if (w.plural) return out;
  return out.concat(w.gender === 'f' && /a$/.test(b) ? [st + 'e', st + 'u'] : w.gender === 'n' ? [st + 'a'] : []);
}

return {
  code: 'hr', name: 'Croatian', bcp: 'hr-HR', key: 'mammalingo.hr.v1', sync: 'hr-', lessons: LESSONS.hr,
  arts: [], artRule: () => '', indefinite: () => '',
  done: 'Gotovo.', right: 'Točno!', greet: hr => hr < 11 ? 'Dobro jutro' : hr < 18 ? 'Dobar dan' : 'Dobra večer', test: 'Dobar dan! Kako ste?',
  voiceTip: 'iPhones and iPads have one built in. On a computer, try opening this page in Microsoft Edge.',
  letters: ['č', 'ć', 'đ', 'š', 'ž'], mind: 'mind the letters č, ć, đ, š and ž', mindShort: 'Mind the marks on the letters', doubles: false, not: 'ne',
  adjForms, PRON, conj, verbInfo, formParts, verbWhy, verbGroup, groups: ['am', 'im', 'em', 'irr', 'refl'],
  isRefl: inf => / se$/.test(inf), bareForm: form => form.split(' ')[0], noTable: new Set(),
  extraVerbs: {'ne biti': 'not to be', 'nemati': 'not to have', 'ne htjeti': 'not to want'},
  tense, tenses: {part: 'Participle', past: 'Past', fut: 'Future', cond: 'Conditional (would)'}, tenseVerbs: DONE,
  basics: ['am', 'im', 'em', 'irr'], later: new Set(['jucer.x', 'mozda.x']),
  tenseGroups: {part: ['part', () => true], past: ['past', () => true], fut: ['fut', () => true], cond: ['cond', () => true]},
  altNote: form => 'That is the order after the pronoun. On its own it is ' + I(form) + '.', nearNote: (form, tn) => tn === 'past' ? 'You will hear that too. The textbook form leaves out je: ' + I(form) + '.' : 'It is said that way, but written ' + I(form) + ': the i drops in front of the short word.',
  nounForms, notProof: new Set(),
  proper: new Set(['Marko', 'Ana', 'Anin', 'Luka', 'Zagreb', 'Dubrovnik', 'Varaždin', 'Hvar', 'Plitvička', 'Božić']),
  digits: {1: ['jedna', 'jedno', 'jednu', 'jednog'], 2: ['dvije', 'dvoje'], 1000: ['tisuća']},      // other words that speech recognition may write as a number
  orders, noExtra: new Set('ja ti on ona ono mi vi oni one tko što koji koje to ovo'.split(' ')), also: ALSO
};
})();
