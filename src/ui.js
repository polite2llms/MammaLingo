/* MammaLingo: screens and the study runner. */
(function () {
'use strict';
const app = document.getElementById('app'), tabs = document.getElementById('tabs');
let A = null, session = null;      // A is the course on screen: Italian or Croatian

function h(tag, attrs) {
  const e = document.createElement(tag);
  if (attrs) for (const k in attrs) {
    const v = attrs[k];
    if (v == null || v === false) continue;
    if (k === 'class') e.className = v;
    else if (k === 'html') e.innerHTML = v;
    else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), v);
    else e.setAttribute(k, v === true ? '' : v);
  }
  for (let i = 2; i < arguments.length; i++) add(e, arguments[i]);
  return e;
}
function add(e, c) {
  if (c == null || c === false) return;
  if (Array.isArray(c)) c.forEach(x => add(e, x));
  else e.append(c.nodeType ? c : document.createTextNode(String(c)));
}
const COUNT = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve'];
const plural = (n, one, many) => n + ' ' + (n === 1 ? one : (many || one + 's'));
const SPEAKER = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor"/><path d="M16 8.5a5 5 0 0 1 0 7M18.6 6a8.6 8.6 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';

const MIC = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';
function sayBtn(text, big) {
  if (!A.speech.usable()) return null;
  return h('button', {class: 'say' + (big ? ' big' : ''), type: 'button', 'aria-label': 'Hear it', title: 'Hear it', html: SPEAKER,
    onclick: ev => { ev.stopPropagation(); A.speech.say(text); }});
}
function slowBtn(text) {
  if (!A.speech.usable()) return null;
  return h('button', {class: 'slow', type: 'button', onclick: ev => { ev.stopPropagation(); A.speech.say(text, true); }}, 'Slowly');
}

/* ---------- shared pieces ---------- */
function conjTable(inf, hi, tn) {
  const w = A.VERB_WORD[inf], grid = h('div', {class: 'conj-grid'});
  const cells = tn ? A.tense(inf, tn).cells : A.conj(inf).map((f, i) => ({who: A.PRON[i], parts: A.formParts(inf, i), say: f}));
  cells.forEach((c, i) => {
    grid.append(h('button', {class: 'cell' + (hi === i ? ' hi' : ''), type: 'button', title: 'Hear it', onclick: () => A.speech.say(c.say)},
      h('span', {class: 'who'}, c.who), h('span', {class: 'form', lang: A.lang}, c.parts[0], h('b', null, c.parts[1]), c.parts[2])));
  });
  return h('div', {class: 'conj'},
    h('div', {class: 'conj-h'}, h('span', {class: 'conj-inf', lang: A.lang}, inf), w ? h('span', {class: 'conj-en'}, w.en) : null, tn ? h('span', {class: 'conj-tn'}, A.tenses[tn]) : null), grid);
}

/* The translation is as easy to spot as the word itself; what is in brackets stays small. */
function glossParts(en) { return en.split(/(\([^)]*\))/).filter(Boolean).map(t => t[0] === '(' ? h('small', null, t) : t); }
function entryCard(w, o) {
  o = o || {};
  const main = h('div', {class: 'entry-main'},
    o.head === false ? null : [h('div', {class: 'hw-row'}, h('span', {class: 'hw sm', lang: A.lang}, w.it), sayBtn(w.it)), h('p', {class: 'label'}, A.posLabel(w))],
    h('p', {class: 'gloss'}, glossParts(w.en)));
  const af = w.cls === 'a' ? A.adjForms(w) : null;
  if (af) main.append(h('p', {class: 'forms', lang: A.lang}, af.forms.join(' · ')),
    h('p', {class: 'forms-k'}, af.label));
  if (w.pos === 'ai') main.append(h('p', {class: 'forms-k'}, 'This one never changes its ending.'));
  const card = h('div', {class: 'entry'}, main);
  if (w.pic && A.opt('pics')) main.style.setProperty('--n', Math.max(...w.en.replace(/\([^)]*\)/g, '').split(' ').map(t => t.length)));      // letters in the longest word, which has to fit beside the picture
  if (w.pic && A.opt('pics')) card.append(h('div', {class: 'plate' + (w.cls === 'num' ? ' digits' : ''), 'aria-hidden': 'true'}, w.pic));
  if (w.sIt) {
    const parts = w.sIt.split(/\{[^}]*\}/);
    card.append(h('div', {class: 'entry-ex'},
      h('p', {class: 'ex', lang: A.lang}, parts[0], h('mark', null, w.target), parts[1] || '', ' ', sayBtn(w.sentence)),
      h('p', {class: 'ex-en'}, w.sEn)));
  }
  if (w.note) card.append(h('p', {class: 'tip'}, w.note));
  if (w.cls === 'v' && !A.L.noTable.has(w.it)) {
    const holder = h('div', {class: 'entry-conj'});
    const btn = h('button', {class: 'linkish', type: 'button', onclick: () => { holder.replaceChildren(conjTable(w.it)); btn.remove(); }}, 'Show all six forms');
    card.append(btn, holder);
  }
  return card;
}

function statusOf(w) {
  const lv = A.level(w.id);
  if (!lv) return {k: 'new', t: 'new'};
  if (A.isDue(w.id, Date.now())) return {k: 'due', t: 'due'};
  return lv >= 5 ? {k: 'known', t: 'known'} : {k: 'learning', t: 'learning'};
}
function wordRow(w, rerender) {
  const st = statusOf(w), more = h('div', {class: 'wmore', hidden: true});
  const btn = h('button', {class: 'wbtn', type: 'button', 'aria-expanded': 'false', onclick: () => {
    const open = more.hidden; more.hidden = !open; btn.setAttribute('aria-expanded', String(open));
    if (open && !more.firstChild) {
      const acts = h('div', {class: 'row'});
      if (A.level(w.id) < 5) acts.append(h('button', {class: 'btn quiet', type: 'button', onclick: () => { A.know(w.id); rerender(); }}, 'I know this one'));
      if (A.level(w.id) > 0) acts.append(h('button', {class: 'btn quiet', type: 'button', onclick: () => { A.forget(w.id); rerender(); }}, 'Start it over'));
      more.append(entryCard(w), acts);
    }
  }}, h('span', {class: 'w-it', lang: A.lang}, w.it), h('span', {class: 'w-en'}, w.en), h('span', {class: 'st st-' + st.k}, st.t));
  return h('li', {class: 'wrow'}, h('div', {class: 'wline'}, btn, sayBtn(w.it)), more);
}

/* ---------- today ---------- */
function nextUnit() { return A.UNITS.find(u => A.counts(u.words).fresh > 0) || null; }
function nextDueText() {
  const now = Date.now(); let soon = Infinity; const items = A.S().items;
  for (const k in items) if (items[k].b > 0 && items[k].d > now && items[k].d < soon) soon = items[k].d;
  if (soon === Infinity) return '';
  const hrs = (soon - now) / A.HOUR;
  if (hrs < 1) return 'in less than an hour';
  if (hrs < 20) return 'in about ' + plural(Math.round(hrs), 'hour');
  const days = Math.round(hrs / 24);
  return days <= 1 ? 'tomorrow' : 'in ' + days + ' days';
}
function viewToday() {
  const c = A.counts(A.ALL), now = new Date(), hr = now.getHours(), nu = nextUnit();
  let dateIt = '';
  try { dateIt = new Intl.DateTimeFormat(A.L.bcp, {weekday: 'long', day: 'numeric', month: 'long'}).format(now); } catch (e) { /* no Intl */ }
  const out = [];
  out.push(h('p', {class: 'eyebrow', lang: A.lang}, dateIt, dateIt ? sayBtn(dateIt) : null), h('h1', {lang: A.lang}, A.L.greet(hr) + '.'));
  let lede;
  if (!c.met) lede = 'Start with a handful of words. Each one comes back for review just before you would forget it, and waits longer every time you get it right.';
  else if (c.due) lede = plural(c.due, 'word is', 'words are') + ' ready for review. You have met ' + c.met + ' of ' + c.total + ' so far.';
  else lede = 'Nothing is due right now' + (nextDueText() ? '. The next review is ' + nextDueText() : '') + '. You have met ' + c.met + ' of ' + c.total + ' words.';
  out.push(h('p', {class: 'lede'}, lede));
  const acts = h('div', {class: 'stack'});
  if (c.due) {
    const n = Math.min(c.due, A.opt('revPer'));
    acts.append(h('button', {class: 'btn primary wide', type: 'button', onclick: () => startReview(A.ALL)},
      h('span', null, 'Review ' + plural(n, 'word')), h('small', null, c.due > n ? 'the ' + n + ' most overdue of ' + c.due : 'due today')));
  }
  if (nu) {
    const k = Math.min(A.counts(nu.words).fresh, A.opt('newPer'));
    acts.append(h('button', {class: 'btn wide ' + (c.due ? 'second' : 'primary'), type: 'button', onclick: () => startLearn(nu)},
      h('span', null, 'Learn ' + plural(k, 'new word')), h('small', null, 'Unit ' + nu.n + ' · ' + nu.en)));
  }
  acts.append(h('button', {class: 'btn second wide', type: 'button', onclick: startGrabBag},
    h('span', null, 'Grab bag'), h('small', null, 'words, sentences, verbs and grammar, all mixed up')));
  out.push(acts);
  out.push(h('div', {class: 'doors'},
    h('a', {class: 'door', href: '#sentences'}, h('b', null, 'Sentences'), h('span', null, 'Build them word by word, or say them aloud')),
    h('a', {class: 'door', href: '#verbs'}, h('b', null, 'Verbs'), h('span', null, 'Present, past and future, with drills')),
    h('a', {class: 'door', href: '#grammar'}, h('b', null, 'Grammar'), h('span', null, COUNT[A.LESS.grammar.length] + ' short explanations, each with practice')),
    h('a', {class: 'door', href: '#words'}, h('b', null, 'All words'), h('span', null, A.ALL.length + ' words in ' + A.UNITS.length + ' units'))));
  if (!c.met) {
    out.push(h('section', {class: 'note'},
      h('h2', null, 'How this works'),
      h('p', null, 'You meet a few words at a time: hear each one, see its meaning with a picture, and read it in a sentence. Then you practise them in several ways.'),
      h('p', null, 'Words you find hard come back sooner. Words you know drift further apart. There are no points, streaks or timers, and nothing is lost if you skip a day.'),
      h('p', null, 'Coming from another course? Open a unit and choose "Sort the new words" to set aside what you already know, or paste a word list under Progress.'),
      A.speech.usable() ? h('p', null, 'No sound on an iPhone or iPad? Turn the volume up and set the ring/silent switch to ring.') : null));
  }
  return out;
}

/* ---------- sentences ---------- */
const MIC_NOTE = 'Your browser may send what you say to its maker, such as Apple, Google or Microsoft, to turn it into text. This page does not keep it.';
function viewSentences() {
  const voice = A.speech.usable();
  return [h('a', {class: 'back', href: '#today'}, '← Today'), h('h1', null, 'Sentences'),
    h('h2', null, 'Build'), h('p', null, 'Tap the ' + A.name + ' words in the right order. A couple of the words on offer do not belong.'),
    h('div', {class: 'stack'},
      h('button', {class: 'btn primary wide', type: 'button', onclick: () => startSentences('build', 'Sentences from English')},
        h('span', null, 'Build from English'), h('small', null, 'read it in English, put it together in ' + A.name)),
      voice ? h('button', {class: 'btn wide primary', type: 'button', onclick: () => startSentences('listen_build', 'Sentences by ear')},
        h('span', null, 'Build what you hear'), h('small', null, 'listen in ' + A.name + ', then put together what was said')) : null),
    voice ? null : h('p', {class: 'hint'}, 'Building what you hear needs a voice that speaks ' + A.name + ', and this device does not have one.'),
    h('h2', null, 'Speak'), h('p', null, hearing.usable() ? 'Say the sentence aloud, and see which words were understood.' : 'This browser cannot listen to you, so you say the sentence, hear it and compare for yourself.'),
    h('div', {class: 'stack'},
      h('button', {class: 'btn primary wide', type: 'button', onclick: () => startSentences('say', 'Speaking from English')},
        h('span', null, 'Say it in ' + A.name), h('small', null, 'read it in English, say it in ' + A.name)),
      h('button', {class: 'btn wide primary', type: 'button', onclick: () => startSentences('read', 'Reading aloud')},
        h('span', null, 'Read it aloud'), h('small', null, 'see the sentence in ' + A.name + ' and say it'))),
    hearing.usable() ? h('p', {class: 'hint'}, MIC_NOTE + ' It checks which words were understood, not your accent.') : null,
    hearing.report() ? h('button', {class: 'linkish', type: 'button', onclick: ev => {      // for as long as iPhones sometimes hear nothing
      const b = ev.currentTarget, done = ok => { b.textContent = ok ? 'Copied. Paste it into a message.' : 'Could not copy the log'; };
      try { navigator.clipboard.writeText(hearing.report()).then(() => done(true), () => done(false)); } catch (e) { done(false); }
    }}, 'Copy microphone log') : null,
    h('p', {class: 'hint'}, 'Ten sentences at a time, from words you have met. Until you have met enough, the rest come from the next units. This does not change your review schedule.')];
}

/* ---------- words ---------- */
function unitLine(u) {
  const c = A.counts(u.words), pct = Math.round(100 * c.met / c.total);
  return h('li', null, h('a', {class: 'idx', href: '#unit-' + u.id},
    h('span', {class: 'idx-n'}, u.n),
    h('span', {class: 'idx-t'}, h('b', null, u.en), h('span', {class: 'idx-it', lang: A.lang}, u.it)),
    h('span', {class: 'idx-c'}, c.met + ' / ' + c.total, c.due ? h('span', {class: 'st st-due'}, c.due + ' due') : null),
    h('span', {class: 'idx-bar', 'aria-hidden': 'true'}, h('span', {style: 'width:' + pct + '%'}))));
}
function viewWords() {
  const list = h('ol', {class: 'indice'}, A.UNITS.map(unitLine));
  const results = h('ul', {class: 'wlist', hidden: true});
  const input = h('input', {id: 'word-search', type: 'search', placeholder: 'Search in ' + A.name + ' or English', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false',
    oninput: () => {
      const q = A.clean(input.value).normalize('NFD').replace(/[̀-ͯ]/g, '');
      if (q.length < 2) { results.hidden = true; list.hidden = false; return; }
      const hit = A.ALL.filter(w => (A.clean(w.it) + ' ' + w.en.toLowerCase()).normalize('NFD').replace(/[̀-ͯ]/g, '').includes(q)).slice(0, 40);
      results.replaceChildren(...(hit.length ? hit.map(w => wordRow(w, () => input.dispatchEvent(new Event('input')))) : [h('li', {class: 'empty'}, 'No word matches that.')]));
      results.hidden = false; list.hidden = true;
    }});
  return [h('h1', null, 'Words'),
    h('p', {class: 'lede'}, A.ALL.length + ' words in ' + A.UNITS.length + ' units. Take them in order, or start wherever you like.'),
    h('label', {class: 'field', for: 'word-search'}, h('span', {class: 'sr'}, 'Search the words'), input), results, list];
}
function viewUnit(u) {
  const c = A.counts(u.words), out = [];
  out.push(h('a', {class: 'back', href: '#words'}, '← All units'),
    h('p', {class: 'eyebrow'}, 'Unit ' + u.n), h('h1', null, u.en), h('p', {class: 'sub-it', lang: A.lang}, u.it, ' ', sayBtn(u.it)),
    h('p', {class: 'lede'}, c.met + ' of ' + c.total + ' met' + (c.due ? ', ' + c.due + ' due for review' : '') + '.'));
  const acts = h('div', {class: 'stack'});
  if (c.fresh) acts.append(h('button', {class: 'btn primary wide', type: 'button', onclick: () => startLearn(u)},
    h('span', null, 'Learn ' + plural(Math.min(c.fresh, A.opt('newPer')), 'new word')), h('small', null, c.fresh + ' still new in this unit')));
  if (c.fresh > 1) acts.append(h('button', {class: 'btn second wide', type: 'button', onclick: () => startSort(u)},
    h('span', null, 'Sort the new words'), h('small', null, 'tap through them and set aside the ones you already know')));
  if (c.due) acts.append(h('button', {class: 'btn second wide', type: 'button', onclick: () => startReview(u.words)}, h('span', null, 'Review ' + plural(c.due, 'due word'))));
  if (c.met) acts.append(h('button', {class: 'btn second wide', type: 'button', onclick: () => startPractice(u.words.filter(w => A.level(w.id) > 0), u.en)},
    h('span', null, 'Extra practice'), h('small', null, 'does not change the review schedule')));
  out.push(acts);
  if (c.fresh) {
    const box = h('div', {class: 'inline-confirm'});
    const ask = h('button', {class: 'linkish', type: 'button', onclick: () => {
      box.replaceChildren(h('span', null, 'Mark all ' + c.fresh + ' new words here as known? '),
        h('button', {class: 'btn quiet', type: 'button', onclick: () => { u.words.forEach(w => { if (!A.level(w.id)) A.knowSpread(w.id, 5, 20, 45); }); route(); }}, 'Yes, mark them'),
        h('button', {class: 'btn quiet', type: 'button', onclick: () => box.replaceChildren(ask)}, 'Cancel'));
    }}, 'I already know this unit');
    box.append(ask); out.push(box);
  }
  out.push(h('ul', {class: 'wlist'}, u.words.map(w => wordRow(w, route))));
  return out;
}

/* ---------- verbs and grammar ---------- */
function verbStats(group) {
  const s = A.verbScore(group);
  return s.n ? Math.round(100 * s.c / s.n) + '% right of ' + s.n : '';
}
function lessonLine(l, i, base, score) {
  return h('li', null, h('a', {class: 'idx', href: '#' + base + l.id},
    h('span', {class: 'idx-n'}, i + 1),
    h('span', {class: 'idx-t'}, h('b', null, l.title), h('span', {class: 'idx-it', lang: A.lang}, l.it), h('span', {class: 'idx-s'}, l.summary)),
    h('span', {class: 'idx-c'}, score || '')));
}
function gramScore(l) { const g = A.S().gram[l.id]; return g ? 'best ' + g.best + ' / ' + g.total : ''; }
function allTables(inf) {
  const out = A.L.tenseVerbs[inf] ? [h('p', {class: 'hint'}, 'This verb is for finished actions, so it has no present tense for what is happening now.')] : [conjTable(inf)];
  Object.keys(A.tenses).forEach(tn => { const t = A.tense(inf, tn); if (t) out.push(conjTable(inf, null, tn)); });
  return out;
}
/* Shown in place of the practice buttons until the present is known. The lessons themselves can always be read. */
function notYet() {
  const box = h('div', {class: 'notyet'}), title = g => A.LESS.verbs.find(l => l.drill === g);
  const ask = h('button', {class: 'linkish', type: 'button', onclick: () => {
    ask.replaceWith(h('p', null, 'Open practice for the past, the future and “would” now?'), h('div', {class: 'row'},
      h('button', {class: 'btn quiet', type: 'button', onclick: () => { A.markPresentKnown(); route(); }}, 'Yes, open it'),
      h('button', {class: 'btn quiet', type: 'button', onclick: route}, 'Cancel')));
  }}, 'I already know the present tense');
  box.append(h('p', null, 'These lessons are open to read. Practice opens once you know the basics of the present: ' + A.basics()[0].of + ' right answers in each of the lessons below.'),
    h('ul', null, A.basics().map(b => h('li', null, h('a', {href: '#verbo-' + title(b.group).id}, title(b.group).title), h('span', null, b.right >= b.of ? 'done' : b.right + ' of ' + b.of)))), ask);
  return box;
}
function viewVerbs() {
  const sel = h('select', {id: 'verb-pick', onchange: () => { holder.replaceChildren(...(sel.value ? allTables(sel.value) : [])); }},
    h('option', {value: ''}, 'Choose a verb…'),
    A.TENSE_VERBS.filter(v => !A.L.noTable.has(v)).sort((a, b) => a.localeCompare(b, A.lang)).map(v => h('option', {value: v}, v + ' · ' + A.VERB_WORD[v].en)));
  const holder = h('div', null), base = A.LESS.verbs.filter(l => !l.tense), more = A.LESS.verbs.filter(l => l.tense);
  const list = (ls, from) => h('ol', {class: 'indice'}, ls.map((l, i) => lessonLine(l, from + i, 'verbo-', (l.drill && verbStats(l.drill)) || gramScore(l))));
  return [h('h1', null, 'Verbs'),
    h('p', {class: 'lede'}, 'Start with the present, then move on to the past and the future. Read a lesson, then drill it. Forms you miss come up more often.'),
    h('h2', null, 'The present'), list(base, 0),
    h('div', {class: 'stack'}, h('button', {class: 'btn primary wide', type: 'button', onclick: () => startDrill('all', 'Mixed verb drill')},
      h('span', null, 'Mixed present'), h('small', null, '12 forms from every group'))),
    h('h2', null, 'Past, future and “would”'), list(more, base.length),
    A.presentKnown() ? h('div', {class: 'stack'}, h('button', {class: 'btn primary wide', type: 'button', onclick: () => startDrill('tenses', 'Mixed tenses')},
      h('span', null, 'Mixed tenses'), h('small', null, '12 forms from the lessons above'))) : notYet(),
    h('h2', null, 'Look up a verb'),
    h('label', {class: 'field', for: 'verb-pick'}, h('span', {class: 'sr'}, 'Verb'), sel), holder];
}
function viewGrammar() {
  return [h('h1', null, 'Grammar'),
    h('p', {class: 'lede'}, 'Short explanations of the rules that the word exercises keep running into. Each ends with practice questions that tell you why.'),
    h('ol', {class: 'indice'}, A.LESS.grammar.map((l, i) => lessonLine(l, i, 'regola-', gramScore(l))))];
}
function viewLesson(l, kind) {
  const body = h('div', {class: 'lesson', html: l.html});
  body.querySelectorAll('[data-conj]').forEach(d => d.replaceWith(conjTable(d.getAttribute('data-conj'), null, d.getAttribute('data-tense'))));
  body.querySelectorAll('b, i').forEach(n => { n.childNodes.forEach(t => { if (t.nodeType === 3) t.nodeValue = t.nodeValue.replace(/-(?=\p{L})/gu, '\u2011').replace(/(\p{L})-/gu, '$1\u2011'); }); });
  body.querySelectorAll('i').forEach(i => {
    i.setAttribute('lang', A.lang);
    if (!A.speech.usable()) return;
    i.setAttribute('role', 'button'); i.setAttribute('tabindex', '0'); i.title = 'Hear it';
    const go = () => A.speech.say(i.textContent.replace(/→/g, ',').replace(/[-\u2011]/g, ''));
    i.addEventListener('click', go); i.addEventListener('keydown', ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); go(); } });
  });
  const open = !l.tense || A.presentKnown(), acts = open ? h('div', {class: 'stack'}) : notYet();
  if (open && l.drill) acts.append(h('button', {class: 'btn primary wide', type: 'button', onclick: () => startDrill(l.drill, l.title)},
    h('span', null, 'Practise these verbs'), h('small', null, verbStats(l.drill) || '12 forms')));
  if (open && l.questions) acts.append(h('button', {class: 'btn primary wide', type: 'button', onclick: () => startGrammar(l)},
    h('span', null, l.drill ? 'Practise with sentences' : 'Practise'), h('small', null, gramScore(l) || plural(l.questions.length, 'question'))));
  return [h('a', {class: 'back', href: kind === 'verb' ? '#verbs' : '#grammar'}, kind === 'verb' ? '← Verbs' : '← Grammar'),
    h('p', {class: 'eyebrow', lang: A.lang}, l.it), h('h1', null, l.title),
    A.speech.usable() ? h('p', {class: 'hint'}, 'Tap any ' + A.name + ' example to hear it.') : null, body, acts];
}

/* ---------- bringing in words learned elsewhere ---------- */
let flash = '';
function importSection() {
  const area = h('textarea', {id: 'import-text', rows: '4', spellcheck: 'false', autocapitalize: 'off', placeholder: 'Paste ' + A.name + ' words, or any text that contains them'});
  const result = h('div', {class: 'import-result', role: 'status'});
  if (flash) { result.append(h('p', {class: 'fb good'}, flash)); flash = ''; }
  const file = h('input', {id: 'import-file', type: 'file', accept: '.txt,.csv,.tsv,.json,text/plain,text/csv,application/json', onchange: () => {
    const f = file.files && file.files[0]; if (!f) return;
    const r = new FileReader();
    r.onload = () => { area.value = String(r.result || ''); scan(); };
    r.onerror = () => result.replaceChildren(h('p', null, 'That file could not be read. Open it and paste its contents instead.'));
    r.readAsText(f);
  }});
  function scan() {
    if (!area.value.trim()) { result.replaceChildren(h('p', null, 'Paste a list first, or choose a file.')); return; }
    const hits = A.findKnown(area.value), fresh = hits.filter(w => !A.level(w.id));
    if (!hits.length) { result.replaceChildren(h('p', null, 'None of the ' + A.ALL.length + ' words here appear in that text. Check that it contains the ' + A.name + ' words themselves, spelled in full.')); return; }
    if (!fresh.length) { result.replaceChildren(h('p', null, plural(hits.length, 'word') + ' from that text ' + (hits.length === 1 ? 'is' : 'are') + ' in this tool, and you have already met ' + (hits.length === 1 ? 'it' : 'all of them') + '.')); return; }
    const boxes = [], list = h('div', {class: 'checklist'});
    const go = h('button', {class: 'btn primary', type: 'button', onclick: () => {
      const picked = boxes.filter(p => p[0].checked).map(p => p[1]); if (!picked.length) return;
      picked.forEach(w => A.knowSpread(w.id, 4, 3, 24));
      flash = 'Marked ' + plural(picked.length, 'word') + ' as known. They will come up for a short check over the next three weeks, a few each day. Any that have slipped go back into learning.';
      route(); const el = document.getElementById('import-text'); if (el) try { el.scrollIntoView({block: 'center'}); } catch (e) { /* older browsers */ }
    }});
    const count = () => { const n = boxes.filter(p => p[0].checked).length; go.textContent = n ? 'Mark ' + plural(n, 'word') + ' as known' : 'Nothing ticked'; go.disabled = !n; };
    A.UNITS.forEach(u => {
      const ws = fresh.filter(w => w.unit === u); if (!ws.length) return;
      list.append(h('p', {class: 'check-h'}, u.en));
      ws.forEach(w => {
        const id = 'imp-' + w.id.replace(/[^a-z0-9]/g, '-'), cb = h('input', {type: 'checkbox', id: id, checked: true, onchange: count});
        boxes.push([cb, w]);
        list.append(h('label', {class: 'tick', for: id}, cb, h('span', null, h('b', {lang: A.lang}, w.it), w.en)));
      });
    });
    count();
    result.replaceChildren(
      h('p', null, hits.length + ' of the ' + A.ALL.length + ' words here appear in your text, and ' + fresh.length + (fresh.length === 1 ? ' is' : ' are') + ' still new in this tool. Untick any you do not really know.'),
      list, h('div', {class: 'row'}, go, h('button', {class: 'btn quiet', type: 'button', onclick: () => { boxes.forEach(p => { p[0].checked = false; }); count(); }}, 'Untick all')));
  }
  return h('section', {class: 'import'},
    h('h2', null, 'Words you already know'),
    h('p', null, 'Coming from another course? Paste a list of the ' + A.name + ' words you have learned there, or any text that contains them. Translations and other clutter can stay in. The words that match this tool can then be marked as known in one go.'),
    h('label', {class: 'field', for: 'import-text'}, h('span', {class: 'sr'}, 'Your word list'), area),
    h('div', {class: 'row'}, h('button', {class: 'btn second', type: 'button', onclick: scan}, 'Find matching words'),
      h('label', {class: 'filepick', for: 'import-file'}, h('span', null, 'or choose a file: '), file)),
    result);
}

/* ---------- progress and options ---------- */
function viewProgress() {
  const c = A.counts(A.ALL), now = Date.now(), items = A.S().items, out = [];
  let tom = 0, week = 0;
  for (const k in items) { const r = items[k]; if (r.b > 0 && r.d > now) { if (r.d <= now + A.DAY) tom++; if (r.d <= now + 7 * A.DAY) week++; } }
  out.push(h('h1', null, 'Progress'),
    h('div', {class: 'stats'},
      h('div', null, h('b', null, c.met), h('span', null, 'words met')),
      h('div', null, h('b', null, c.strong), h('span', null, 'known well')),
      h('div', null, h('b', null, c.due), h('span', null, 'due now')),
      h('div', null, h('b', null, c.fresh), h('span', null, 'still new'))),
    h('p', {class: 'lede'}, c.met ? 'Coming up: ' + tom + ' more due by this time tomorrow, ' + week + ' within a week.' : 'Nothing here yet. It fills in as you learn.'),
    h('p', {class: 'hint'}, 'These numbers come from learning and reviewing words. Grab bags, sentences and extra practice do not change them.'));
  const hard = A.ALL.filter(w => A.level(w.id) > 0 && (items[w.id].l || 0) > 0).sort((a, b) => items[b.id].l - items[a.id].l).slice(0, 10);
  if (hard.length) out.push(h('h2', null, 'Words that keep slipping'),
    h('ul', {class: 'wlist'}, hard.map(w => wordRow(w, route))),
    h('div', {class: 'stack'}, h('button', {class: 'btn second wide', type: 'button', onclick: () => startPractice(hard, 'Words that keep slipping')}, h('span', null, 'Practise these'))));
  out.push(h('h2', null, 'By unit'), h('ol', {class: 'indice'}, A.UNITS.map(unitLine)));

  out.push(importSection());

  /* options */
  const sp = A.speech, voiceBox = h('div', {class: 'pref'});
  const eng = sp.engine();
  if (sp.claude && sp.state !== 'none') {
    const es = h('select', {id: 'opt-engine', onchange: () => { A.setOpt('engine', es.value); route(); }},
      h('option', {value: 'device', selected: eng === 'device'}, 'This device'), h('option', {value: 'claude', selected: eng === 'claude'}, "Claude's voice"));
    voiceBox.append(h('label', {for: 'opt-engine'}, 'Voice from'), es);
  }
  if (eng === 'claude') {
    voiceBox.append(h('p', {class: 'hint'}, (sp.state === 'none' ? 'This device has no voice for ' + A.name + ', so the page uses Claude\'s voice. ' : '') +
      'Claude\'s voice plays when you tap a speaker button, never by itself. The first time, you may be asked to turn sound on.'),
      h('button', {class: 'btn quiet', type: 'button', onclick: () => sp.say(A.L.test)}, 'Test the voice'));
  } else if (sp.state === 'none') {
    voiceBox.append(h('p', null, sp.synth ? 'This device has no voice for ' + A.name + ', so the listening parts are switched off. ' + A.L.voiceTip :
      'This browser cannot read text aloud, so the listening parts are switched off.'));
  } else {
    const vs = h('select', {id: 'opt-voice', onchange: () => A.setOpt('voice', vs.value)}, h('option', {value: ''}, 'Best available'),
      sp.voices.map(v => h('option', {value: v.voiceURI, selected: A.opt('voice') === v.voiceURI}, v.name)));
    const rs = h('select', {id: 'opt-rate', onchange: () => A.setOpt('rate', Number(rs.value))},
      [[0.75, 'Slower'], [0.9, 'Normal'], [1.05, 'Faster']].map(p => h('option', {value: p[0], selected: A.opt('rate') === p[0]}, p[1])));
    voiceBox.append(h('label', {for: 'opt-voice'}, A.name + ' voice'), vs, h('label', {for: 'opt-rate'}, 'Speed'), rs,
      h('button', {class: 'btn quiet', type: 'button', onclick: () => sp.say(A.L.test)}, 'Test the voice'),
      h('p', {class: 'hint'}, 'No sound on an iPhone or iPad? Turn the volume up and set the ring/silent switch to ring.' +
        (sp.claude ? ' If this screen still stays silent, choose Claude\'s voice above.' : ' If this screen still stays silent, open the page in Safari.')));
  }
  const tick = (key, text) => { const id = 'opt-' + key, cb = h('input', {type: 'checkbox', id: id, checked: A.opt(key), onchange: () => A.setOpt(key, cb.checked)}); return h('label', {class: 'tick', for: id}, cb, h('span', null, text)); };
  const pick = (key, label, vals) => { const id = 'opt-' + key, s = h('select', {id: id, onchange: () => A.setOpt(key, Number(s.value))}, vals.map(v => h('option', {value: v, selected: A.opt(key) === v}, v))); return [h('label', {for: id}, label), s]; };
  out.push(h('h2', null, 'Options'),
    h('div', {class: 'prefs'},
      h('div', {class: 'pref'}, tick('pics', 'Show a picture with the meaning'), tick('autoplay', 'Say ' + A.name + ' words aloud as they appear'), tick('chime', 'Play a sound when an answer is right'), tick('typing', 'Include questions where I type the answer')),
      h('div', {class: 'pref'}, pick('newPer', 'New words in one sitting', [4, 6, 8, 10]), pick('revPer', 'Most reviews in one sitting', [10, 20, 30, 50])),
      voiceBox));

  /* where progress lives: each language is kept, backed up and erased by itself */
  const acct = A.sync.state === 'account';
  const codeArea = h('textarea', {id: 'backup', rows: '3', spellcheck: 'false', placeholder: 'Paste a backup code here to restore it'});
  const msg = h('p', {class: 'hint', role: 'status'});
  out.push(h('h2', null, 'Where your ' + A.name + ' progress is kept'),
    h('p', null, acct ? 'In your Claude account. It follows you between the phone, the tablet and the laptop whenever you open this page signed in.' :
      (A.storageOK() ? 'In this browser, on this device. To carry it to another device, or to keep a safe copy, use a backup code.' :
        'This browser is not letting the page save anything, so progress lasts only until you close it. Copy a backup code before you leave.')),
    h('div', {class: 'row'},
      h('button', {class: 'btn quiet', type: 'button', onclick: () => {
        const code = A.exportCode(); codeArea.value = code; codeArea.select();
        const done = ok => { msg.textContent = ok ? 'Backup code copied. Keep it somewhere safe, such as a note to yourself.' : 'The code is in the box below. Select it and copy it.'; };
        try { navigator.clipboard.writeText(code).then(() => done(true), () => done(false)); } catch (e) { done(false); }
      }}, 'Copy a backup code'),
      h('button', {class: 'btn quiet', type: 'button', onclick: () => {
        if (!codeArea.value.trim()) { msg.textContent = 'Paste a backup code into the box first.'; return; }
        const err = A.importCode(codeArea.value); if (err) { msg.textContent = err; return; }
        route(); }}, 'Restore from the box')),
    h('label', {class: 'field', for: 'backup'}, h('span', {class: 'sr'}, 'Backup code'), codeArea), msg);
  const rbox = h('div', {class: 'inline-confirm'});
  const rask = h('button', {class: 'linkish danger', type: 'button', onclick: () => {
    rbox.replaceChildren(h('span', null, 'Erase all your ' + A.name + ' progress ' + (acct ? 'on every device' : 'on this device') + '? This cannot be undone. Your other language is not touched. '),
      h('button', {class: 'btn quiet danger', type: 'button', onclick: () => { A.resetAll(); route(); }}, 'Erase everything'),
      h('button', {class: 'btn quiet', type: 'button', onclick: () => rbox.replaceChildren(rask)}, 'Cancel'));
  }}, 'Erase all ' + A.name + ' progress and start again');
  rbox.append(rask); out.push(rbox);
  return out;
}

/* ---------- study runner ---------- */
function run(spec) {
  session = {title: spec.title, steps: spec.steps, i: 0, right: 0, wrong: 0, missed: [], done: spec.done, kind: spec.kind, unit: spec.unit, total: spec.steps.filter(s => s.t === 'q').length};
  if (!session.steps.length) { session = null; return; }
  document.body.classList.add('in-session'); renderSession(); window.scrollTo(0, 0);
}
function endSession() { hearing.drop(); session = null; document.body.classList.remove('in-session'); route(); window.scrollTo(0, 0); }
function next() {
  hearing.drop(); session.i++;
  if (session.i >= session.steps.length) return renderSummary();
  renderSession(); window.scrollTo(0, 0);
}
function renderSession() {
  const s = session, step = s.steps[s.i];
  const top = h('div', {class: 'sess-top'},
    h('button', {class: 'linkish', type: 'button', onclick: endSession}, '← End'),
    h('span', {class: 'sess-title'}, s.title), h('span', {class: 'count'}, (s.i + 1) + ' of ' + s.steps.length));
  const bar = h('div', {class: 'bar', 'aria-hidden': 'true'}, h('span', {style: 'width:' + Math.round(100 * s.i / s.steps.length) + '%'}));
  app.replaceChildren(top, bar, step.t === 'intro' ? renderIntro(step) : step.t === 'sort' ? renderSort(step) : renderQ(step));
}
function renderIntro(step) {
  const w = step.w, card = h('section', {class: 'card'});
  const rest = h('div', {class: 'intro-rest'});
  const show = h('button', {class: 'btn primary wide', type: 'button', onclick: () => {
    rest.replaceChildren(entryCard(w, {head: false}), h('div', {class: 'stack'},
      h('button', {class: 'btn primary wide', type: 'button', onclick: () => { A.learn(w.id); next(); }}, h('span', null, 'Learn this word')),
      h('button', {class: 'btn second wide', type: 'button', onclick: () => {
        A.know(w.id); session.steps = session.steps.filter((x, k) => k <= session.i || x.w !== w); session.total = session.steps.filter(x => x.t === 'q').length; next();
      }}, h('span', null, 'I already know this'))));
    rest.querySelector('.btn').focus({preventScroll: true});
  }}, h('span', null, 'Show the meaning'));
  rest.append(show);
  card.append(h('p', {class: 'instr'}, 'New word'),
    h('div', {class: 'hw-row'}, h('span', {class: 'hw', lang: A.lang}, w.it), sayBtn(w.it), slowBtn(w.it)),
    h('p', {class: 'label'}, A.posLabel(w)), rest);
  if (A.opt('autoplay')) A.speech.say(w.it, false, true);
  return card;
}
function renderSort(step) {
  const w = step.w, card = h('section', {class: 'card'}), rest = h('div', {class: 'intro-rest'});
  const decide = knew => { if (knew) { A.knowSpread(w.id, 5, 20, 45); session.right++; } else session.wrong++; next(); };
  rest.append(h('button', {class: 'btn primary wide', type: 'button', onclick: () => {
    rest.replaceChildren(entryCard(w, {head: false}), h('div', {class: 'stack'},
      h('button', {class: 'btn primary wide', type: 'button', onclick: () => decide(true)}, h('span', null, 'I knew it')),
      h('button', {class: 'btn second wide', type: 'button', onclick: () => decide(false)}, h('span', null, 'New to me'))));
    rest.querySelector('.stack .btn').focus({preventScroll: true});
  }}, h('span', null, 'Show the meaning')));
  card.append(h('p', {class: 'instr'}, 'Do you know this one?'),
    h('div', {class: 'hw-row'}, h('span', {class: 'hw', lang: A.lang}, w.it), sayBtn(w.it), slowBtn(w.it)),
    h('p', {class: 'label'}, A.posLabel(w)), rest);
  if (A.opt('autoplay')) A.speech.say(w.it, false, true);
  return card;
}
function renderQ(step) {
  const q = step.make(), card = h('section', {class: 'card q'});
  let answered = false;
  card.append(h('p', {class: 'instr'}, q.instr));
  if (q.verbPrompt) card.append(h('div', {class: 'vp'}, q.verbPrompt.who ? h('span', {class: 'vp-who'}, h('span', {lang: A.lang}, q.verbPrompt.who), q.verbPrompt.by ? h('small', null, ' ' + q.verbPrompt.by) : null) : null,
    h('span', {class: 'hw', lang: A.lang}, q.verbPrompt.inf), h('span', {class: 'gloss'}, q.en)));
  else if (q.gq) card.append(h('p', {class: 'gq'}, q.gq));
  else if (q.cloze) {
    const parts = q.cloze.split(/\{[^}]*\}/);
    card.append(h('p', {class: 'cloze', lang: A.lang}, parts[0], h('span', {class: 'gap'}, ' '), parts[1] || ''), h('p', {class: 'ex-en'}, q.clozeEn));
  } else if (q.audioOnly) card.append(h('div', {class: 'listen'}, sayBtn(q.say, true), slowBtn(q.say)));
  else if (q.it) card.append(h('div', {class: 'hw-row'}, h('span', {class: 'hw', lang: A.lang}, q.it), sayBtn(q.it)));
  else if (q.en) card.append(h('p', {class: 'en-prompt'}, q.en));
  if (q.say && (q.audioOnly || A.opt('autoplay'))) A.speech.say(q.say, false, true);

  const zone = h('div', {class: 'zone'}), after = h('div', {class: 'after'});
  card.append(zone, after);

  function finish(res, chosen) {
    if (answered) return; answered = true;
    const ok = !!res.ok, wait = ok ? A.chime() : 0;
    if (!step.retry) { if (ok) session.right++; else { session.wrong++; if (q.word && session.missed.indexOf(q.word) < 0) session.missed.push(q.word); } }
    if (step.onAnswer) step.onAnswer(ok);
    if (!ok && step.again) session.steps.splice(Math.min(session.steps.length, session.i + 3), 0, step.again());
    let why = '';
    if (q.mode === 'mc') why = (ok && !q.always) ? '' : q.why(chosen);
    else why = ok ? (res.soft || '') : res.why;
    const fb = h('div', {class: 'fb ' + (ok ? 'good' : 'bad'), role: 'status'},
      h('p', {class: 'fb-h'}, h('span', {class: 'mark', 'aria-hidden': 'true'}, ok ? '✓' : '✗'), ok ? A.L.right : 'Not quite'),
      why ? h('p', {class: 'why', html: why}) : null);
    after.append(fb);
    if (q.word) after.append(entryCard(q.word, {head: !(q.type === 'mc_it_en')}));
    else if (q.verb && !(q.tense && A.tense(q.verb, q.tense).cells.length < 2)) after.append(conjTable(q.verb, q.person, q.tense));
    const go = h('button', {class: 'btn primary wide', type: 'button', onclick: next}, h('span', null, session.i + 1 >= session.steps.length ? 'Finish' : 'Continue'));
    after.append(go);
    after.querySelectorAll('.why i').forEach(i => i.setAttribute('lang', A.lang));
    const speakIt = q.word ? (q.type === 'mc_it_en' || q.type === 'listen_mc' ? '' : (q.cloze ? q.word.sentence : q.mode === 'build' || q.mode === 'speak' ? q.full : q.word.it)) : (q.verb ? q.answer : '');
    if (speakIt && A.opt('autoplay')) {
      if (wait) setTimeout(() => { if (card.isConnected) A.speech.say(speakIt, false, true); }, wait);
      else A.speech.say(speakIt, false, true);
    }
    go.focus({preventScroll: true});
    try { go.scrollIntoView({block: 'nearest', behavior: 'smooth'}); } catch (e) { /* older browsers */ }
  }

  if (q.mode === 'mc') {
    const list = h('ol', {class: 'opts'});
    q.options.forEach((o, k) => {
      const b = h('button', {class: 'optb', type: 'button', onclick: () => {
        if (answered) return;
        list.querySelectorAll('.optb').forEach((x, j) => { x.disabled = true; if (q.options[j].ok) x.classList.add('right'); });
        if (!o.ok) b.classList.add('wrong');
        finish({ok: !!o.ok}, o);
      }}, h('span', {class: 'k', 'aria-hidden': 'true'}, k + 1), h('span', {class: 't', lang: q.optLang ? A.lang : null}, o.label));
      list.append(h('li', null, b));
    });
    zone.append(list);
    step.keys = ev => { if (!answered && /^[1-9]$/.test(ev.key)) { const b = list.querySelectorAll('.optb')[Number(ev.key) - 1]; if (b) b.click(); } };
  } else if (q.mode === 'type') {
    const input = h('input', {id: 'answer', type: 'text', lang: A.lang, autocomplete: 'off', autocapitalize: 'off', autocorrect: 'off', spellcheck: 'false', enterkeyhint: 'done', 'aria-label': 'Your answer in ' + A.name});
    const accents = h('div', {class: 'accents', 'aria-label': 'Special letters'}, A.L.letters.map(ch =>
      h('button', {type: 'button', class: 'acc', onclick: () => {
        const a = input.selectionStart == null ? input.value.length : input.selectionStart, b = input.selectionEnd == null ? a : input.selectionEnd;
        input.value = input.value.slice(0, a) + ch + input.value.slice(b); input.focus(); input.setSelectionRange(a + 1, a + 1);
      }}, ch)));
    const submit = given => { input.disabled = true; form.querySelectorAll('button').forEach(b => b.disabled = true); const r = q.check(given); input.classList.add(r.ok ? 'right' : 'wrong'); finish(r); };
    const form = h('form', {class: 'typed', onsubmit: ev => { ev.preventDefault(); if (!answered && input.value.trim()) submit(input.value); }},
      input, accents, h('div', {class: 'row'},
        h('button', {class: 'btn primary', type: 'submit'}, 'Check'),
        h('button', {class: 'btn quiet', type: 'button', onclick: () => { if (!answered) submit(''); }}, 'Show me')));
    zone.append(form);
    setTimeout(() => { try { input.focus({preventScroll: true}); } catch (e) { /* ignore */ } }, 30);
  } else if (q.mode === 'speak') zone.append(...speakZone(q, card, finish, step.swap && (() => { hearing.drop(); session.steps[session.i] = step.swap(); renderSession(); })));
  else {
    const line = h('div', {class: 'line', lang: A.lang, 'aria-label': 'Your sentence'}), bank = h('div', {class: 'bank', lang: A.lang});
    const check = h('button', {class: 'btn primary', type: 'button', disabled: true, onclick: () => done(false)}, 'Check');
    const done = giveUp => {
      if (answered) return;
      const seq = giveUp ? [] : Array.from(line.children).map(x => x.textContent);
      card.querySelectorAll('.tile').forEach(t => t.disabled = true); check.disabled = true;
      const r = q.check(seq); line.classList.add(r.ok ? 'right' : 'wrong'); finish(r);
    };
    // Nothing in the bank may move while the sentence is built, so that words can be tapped quickly: a used word leaves its
    // place empty, and the line is as tall as the bank from the start, so that a second row of words does not push it down.
    A.shuffle(q.solution.concat(q.extras)).forEach(word => {
      const place = h('button', {class: 'tile', type: 'button', onclick: () => {
        if (answered || place.classList.contains('used')) return;
        const t = h('button', {class: 'tile', type: 'button', onclick: () => { if (!answered) { t.remove(); used(false); } }}, word);
        line.append(t); used(true);
      }}, word);
      const used = on => {
        place.classList.toggle('used', on); place.setAttribute('aria-disabled', String(on));
        check.disabled = line.children.length < (q.extras.length ? 1 : q.solution.length);
      };
      bank.append(place);
    });
    new ResizeObserver(() => { line.style.minHeight = bank.offsetHeight + 20 + 'px'; }).observe(bank);      // 20: the line's padding and border
    zone.append(line, bank, h('div', {class: 'row'}, check, h('button', {class: 'btn quiet', type: 'button', onclick: () => done(true)}, 'Show me')));
  }
  return card;
}
/* A sentence to say aloud. Nothing is marked wrong until the learner gives up: they can try as often as they like. Where the browser cannot
   listen, they compare for themselves. swap, in the grab bag: puts a question without speaking in its place. */
const NOT_HEARD = {
  silent: 'Nothing was heard. Try again, a little louder.',
  denied: 'This page may not use the microphone. Allow it in the browser\u2019s settings; on an iPhone, also turn on Dictation under Settings, General, Keyboard. Until then, say it and compare for yourself.',
  offline: 'Listening needs the internet, and there is no connection. Say it and compare for yourself.',
  unsupported: 'This browser cannot listen to this language. Say it and compare for yourself.',
  failed: 'The browser could not listen. Say it and compare for yourself.'
};
function speakZone(q, card, finish, swap) {
  const line = h('p', {class: 'spoken', lang: A.lang}), status = h('p', {class: 'heard', role: 'status'}), row = h('div', {class: 'row'}), model = q.read && A.speech.usable() ? sayBtn(q.full) : null;
  const quietly = swap ? h('button', {class: 'linkish', type: 'button', onclick: swap}, 'Can\u2019t speak now') : null, hint = hearing.usable() && !A.opt('mic') ? h('p', {class: 'hint'}, MIC_NOTE) : null;
  const btn = (text, go, main) => h('button', {class: 'btn ' + (main ? 'primary' : 'quiet'), type: 'button', onclick: go}, text);
  const say = (html, on) => { status.innerHTML = html; status.classList.toggle('on', !!on); };
  const mark = (t, as) => h('span', {class: as || null}, t);
  const end = res => { say(''); [quietly, hint].forEach(x => x && x.remove()); row.replaceChildren(); if (model) model.disabled = false; finish(res); };
  let quiet = 0;
  /* Reading aloud, the words of the sentence light up; otherwise what was heard is shown. Missed words are marked once the turn is over. */
  const paint = (r, over) => {
    let k = 0; const words = q.read ? q.full.split(/\s+/).map(t => ({t, as: /\p{L}/u.test(t) && r ? r.marks[k++] : ''})) : r ? r.said : [];
    line.replaceChildren(...words.flatMap(x => [mark(x.t, x.as === 'miss' && !over ? '' : x.as), ' ']));
  };
  const showMe = () => btn('Show me', () => { hearing.drop(); end(q.check('')); });
  const speakBtn = text => { const b = btn(text, start, true); b.classList.add('mic'); b.insertAdjacentHTML('afterbegin', MIC); return b; };
  const alone = text => {
    say(text);
    row.replaceChildren(btn(A.speech.usable() ? 'Hear it' : 'See it', () => {
      line.textContent = q.full; A.speech.say(q.full); say('Did you say it like that?');
      row.replaceChildren(btn('Yes', () => end({ok: true}), true), btn('Not yet', () => end(q.check(''))));
    }, true));
  };
  const start = () => {
    A.setOpt('mic', true); if (hint) hint.remove();
    paint(null); say('Getting ready\u2026'); if (model) model.disabled = true;
    const turn = hearing.listen(A.L.bcp, {
      beep: A.beep, ready: () => say('Listening\u2026', true),
      words: text => { const r = q.check(text); paint(r); if (r.all) turn.done(); },
      end: (how, text) => {
        if (!card.isConnected) return; if (model) model.disabled = false;
        const r = q.check(text); if (r.all) return end(r);
        if (text) { quiet = 0; paint(r, true); say(r.note); return row.replaceChildren(speakBtn('Try again'), r.ok ? btn('Close enough', () => end(r)) : showMe()); }
        paint(null);
        if (how !== 'silent' && how !== 'done') return alone(NOT_HEARD[how] || NOT_HEARD.failed);
        say(NOT_HEARD.silent); row.replaceChildren(speakBtn('Try again'), ++quiet > 1 ? btn('Compare for myself', () => alone('Say it aloud, then hear it.')) : showMe());
      }
    });
    row.replaceChildren(btn('I\u2019m done', () => turn.done()));
  };
  paint(null);
  if (hearing.usable()) row.append(speakBtn('Speak'), showMe()); else alone('Say it aloud, then hear it.');
  return [model ? h('div', {class: 'read-row'}, line, model) : line, status, row, quietly, hint].filter(Boolean);
}
function renderSummary() {
  const s = session, out = [];
  if (s.done) s.done(s);
  out.push(h('p', {class: 'eyebrow'}, s.title), h('h1', {lang: A.lang}, A.L.done));
  if (s.kind === 'sort') out.push(h('p', {class: 'lede'}, s.right + ' set aside as known, ' + s.wrong + ' left to learn.' +
    (s.right ? ' The known ones come back for a check in three to six weeks, spread over different days.' : '')));
  else if (s.total) out.push(h('p', {class: 'lede'}, s.right + ' of ' + (s.right + s.wrong) + ' right at the first try.' + (s.kind === 'learn' ? ' These words come back for review tomorrow.' :
    s.kind === 'review' ? ' Everything you got right now waits longer before it returns.' : '')));
  else out.push(h('p', {class: 'lede'}, 'Nothing new to practise in that set.'));
  if (s.missed.length) out.push(h('h2', null, 'Worth another look'), h('ul', {class: 'wlist'}, s.missed.map(w => wordRow(w, () => {}))));
  const c = A.counts(A.ALL), nu = nextUnit(), acts = h('div', {class: 'stack'});
  session = null; document.body.classList.remove('in-session');
  if (c.due) acts.append(h('button', {class: 'btn second wide', type: 'button', onclick: () => startReview(A.ALL)}, h('span', null, 'Review ' + plural(Math.min(c.due, A.opt('revPer')), 'word'))));
  if (s.kind === 'sort' && s.unit && A.counts(s.unit.words).fresh) acts.append(h('button', {class: 'btn second wide', type: 'button', onclick: () => startLearn(s.unit)},
    h('span', null, 'Learn ' + plural(Math.min(A.counts(s.unit.words).fresh, A.opt('newPer')), 'new word')), h('small', null, 'Unit ' + s.unit.n + ' · ' + s.unit.en)));
  if (nu && s.kind === 'learn') acts.append(h('button', {class: 'btn second wide', type: 'button', onclick: () => startLearn(nu)}, h('span', null, 'Learn more new words'), h('small', null, 'Unit ' + nu.n + ' · ' + nu.en)));
  acts.append(h('button', {class: 'btn primary wide', type: 'button', onclick: () => { if (location.hash && location.hash !== '#today') location.hash = '#today'; else route(); window.scrollTo(0, 0); }}, h('span', null, 'Done for now')));
  app.replaceChildren(...out, acts); window.scrollTo(0, 0);
}

function wordStep(w, type, ctx) {
  const step = {t: 'q', w: w, retry: !!ctx.retry, make: () => A.makeQ(w, type, ctx.extras)};
  step.onAnswer = ok => {
    if (ctx.retry || ctx.practice) return;
    if (ctx.review) { if (ok) A.gradeRight(w.id); else A.gradeWrong(w.id); }
    else if (ctx.learn && !ok) A.slip(w.id);
  };
  step.again = () => ctx.extras ? wordStep(w, type, {retry: true, extras: ctx.extras}) : wordStep(w, A.easier(w), {retry: true});
  if (ctx.spoken) step.again = ctx.retry ? null : () => wordStep(w, type, {retry: true, spoken: true, swap: ctx.swap});      // once more is enough
  if (ctx.swap) step.swap = () => wordStep(w, 'build', {practice: true, retry: ctx.retry, extras: 2});
  return step;
}
function startLearn(unit) {
  const words = unit.words.filter(w => !A.level(w.id)).slice(0, A.opt('newPer')), steps = [];
  for (let i = 0; i < words.length; i += 3) {
    const grp = words.slice(i, i + 3);
    grp.forEach(w => steps.push({t: 'intro', w: w}));
    A.shuffle(grp.slice()).forEach(w => steps.push(wordStep(w, 'mc_it_en', {learn: true})));
  }
  A.shuffle(words.slice()).forEach(w => steps.push(wordStep(w, 'mc_en_it', {learn: true})));
  A.shuffle(words.slice()).forEach(w => steps.push(wordStep(w, A.chooseType(w, 3), {learn: true})));
  run({title: 'New words · ' + unit.en, kind: 'learn', steps: steps});
}
function startSort(unit) {
  const words = unit.words.filter(w => !A.level(w.id));
  run({title: 'Sorting · ' + unit.en, kind: 'sort', unit: unit, steps: words.map(w => ({t: 'sort', w: w}))});
}
function startReview(words) {
  const due = A.dueWords(words).slice(0, A.opt('revPer'));
  run({title: 'Review', kind: 'review', steps: A.shuffle(due).map(w => wordStep(w, A.chooseType(w, A.level(w.id)), {review: true}))});
}
function startPractice(words, title) {
  const set = A.shuffle(words.slice()).slice(0, 20);
  run({title: 'Practice · ' + title, kind: 'practice', steps: set.map(w => wordStep(w, A.chooseType(w, 1 + Math.floor(Math.random() * 4)), {practice: true}))});
}
const sentenceStep = (w, type, swap) => wordStep(w, type, type === 'say' || type === 'read' ? {practice: true, spoken: true, swap: swap} : {practice: true, extras: 2});
function startSentences(type, title) {
  run({title: title, kind: 'sentences', steps: A.sentenceWords(10).map(w => sentenceStep(w, type))});
}
function verbStep(p, retry) {
  return {t: 'q', retry: retry, make: () => A.verbQ(p.inf, p.i, A.opt('typing') && !retry, p.tn),
    onAnswer: ok => { if (!retry) A.verbMark(p.inf, p.i, ok, p.tn); }, again: () => verbStep(p, true)};
}
function grammarStep(item) { return {t: 'q', make: () => A.grammarQ(item)}; }
function startDrill(group, title) {
  run({title: title, kind: 'drill', steps: A.drillItems(group, 12).map(p => verbStep(p, false))});
}
/* Three rounds of one question from each area, in a new order every round and never the same area twice running. */
function startGrabBag() {
  const rounds = 3, sents = A.sentenceWords(rounds), steps = [];
  const wordType = w => { let t; do t = A.chooseType(w, 1 + Math.floor(Math.random() * 4)); while (/build/.test(t)); return t; };   // sentences have their own turn
  const kinds = A.shuffle(['build', A.speech.usable() ? 'listen_build' : 'build', hearing.usable() ? pickOne(['say', 'read']) : 'build']);      // one to say aloud
  const verbs = A.drillItems('all', rounds), met = A.shuffle(A.metGroups());      // up to two of the three from tenses already practised
  met.slice(0, 2).forEach((g, k) => { verbs[k] = A.drillItems(g, 1)[0]; });
  const areas = [
    A.practiceWords(rounds, sents).map(w => wordStep(w, wordType(w), {practice: true})),
    sents.map((w, i) => sentenceStep(w, kinds[i], true)),
    verbs.map(p => verbStep(p, false)),
    A.shuffle([].concat(...A.LESS.grammar.concat(A.LESS.verbs).filter(l => !l.tense || A.S().gram[l.id]).map(l => l.questions || []))).slice(0, rounds).map(grammarStep)
  ];
  let last = null;
  for (let r = 0; r < rounds; r++) {
    const order = A.shuffle(areas.slice());
    if (order[0] === last) order.push(order.shift());
    order.forEach(a => steps.push(a[r])); last = order[order.length - 1];
  }
  run({title: 'Grab bag', kind: 'mixed', steps: steps});
}
function startGrammar(l) {
  const qs = A.shuffle(l.questions.slice()).slice(0, 10);
  run({title: l.title, kind: 'grammar', steps: qs.map(grammarStep),
    done: s => A.gramMark(l.id, s.right, s.right + s.wrong)});
}

/* ---------- routing ---------- */
function route() {
  if (session) { renderSession(); return; }
  const name = (location.hash || '#today').slice(1);
  let view, tab = 'today';
  if (name === 'words') { view = viewWords(); tab = 'words'; }
  else if (name.indexOf('unit-') === 0 && A.UNIT_BY_ID[name.slice(5)]) { view = viewUnit(A.UNIT_BY_ID[name.slice(5)]); tab = 'words'; }
  else if (name === 'sentences') view = viewSentences();
  else if (name === 'verbs') { view = viewVerbs(); tab = 'verbs'; }
  else if (name.indexOf('verbo-') === 0 && A.LESS.verbs.find(l => l.id === name.slice(6))) { view = viewLesson(A.LESS.verbs.find(l => l.id === name.slice(6)), 'verb'); tab = 'verbs'; }
  else if (name === 'grammar') { view = viewGrammar(); tab = 'grammar'; }
  else if (name.indexOf('regola-') === 0 && A.LESS.grammar.find(l => l.id === name.slice(7))) { view = viewLesson(A.LESS.grammar.find(l => l.id === name.slice(7)), 'grammar'); tab = 'grammar'; }
  else if (name === 'progress') { view = viewProgress(); tab = 'progress'; }
  else view = viewToday();
  app.replaceChildren(...view.filter(Boolean));
  tabs.querySelectorAll('a').forEach(a => { if (a.getAttribute('href') === '#' + tab) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
}
window.addEventListener('hashchange', () => { hearing.drop(); if (session) { session = null; document.body.classList.remove('in-session'); } route(); window.scrollTo(0, 0); });
document.addEventListener('keydown', ev => {
  if (!session || ev.metaKey || ev.ctrlKey || ev.altKey) return;
  const step = session.steps[session.i];
  if (step && step.keys && !(ev.target && /INPUT|TEXTAREA|SELECT/.test(ev.target.tagName))) step.keys(ev);
});
let toastTimer = null;
function notice(kind) {
  const text = kind === 'rate' ? "Claude's voice needs a short pause. Try again in a moment." :
    kind === 'off' ? 'Reading aloud is switched off for this page. You can turn it back on in the page\'s Permissions menu.' :
    kind === 'fail' ? 'The voice did not play that time. Try once more.' :
    'Heard nothing? On an iPhone or iPad, turn the volume up and set the ring/silent switch to ring. ' +
      (A.speech.claude ? "If it stays silent, choose Claude's voice under Progress, Options." : 'If it stays silent on this screen, open the page in Safari.');
  let t = document.getElementById('toast');
  if (!t) { t = h('button', {id: 'toast', type: 'button', role: 'status', onclick: () => { t.hidden = true; }}); document.body.append(t); }
  t.textContent = text; t.hidden = false;
  clearTimeout(toastTimer); toastTimer = setTimeout(() => { t.hidden = true; }, 12000);
}

/* ---------- languages ---------- */
const courses = {}, LANG_KEY = 'mammalingo.lang', picker = document.getElementById('lang');
/* A course is built the first time it is chosen, then kept, so going back and forth is instant. */
function course(code) {
  if (courses[code]) return courses[code];
  const c = courses[code] = makeCourse(LANGS[code]);
  const idle = () => A === c && !session;
  c.speech.onChange = () => { if (idle()) route(); };
  c.speech.onNotice = notice;
  c.sync.onChange = changed => { if (idle() && (changed || location.hash === '#progress')) route(); };
  c.speech.init(); c.speech.initClaude(); c.sync.init();
  return c;
}
function useLanguage(code) {
  const from = A, here = (location.hash || '#today').slice(1);
  A = IPP = course(code); picker.value = code;
  if (!from) return;
  try { localStorage.setItem(LANG_KEY, code); } catch (e) { /* storage unavailable: the choice lasts for this visit */ }
  hearing.drop(); try { window.speechSynthesis.cancel(); } catch (e) { /* no speech here */ }
  /* Stay in the same place: unit 5 leads to unit 5. Lessons differ, so those go back to their list. */
  const u = here.indexOf('unit-') === 0 ? from.UNIT_BY_ID[here.slice(5)] : null;
  const to = u && A.UNITS[u.n - 1] ? 'unit-' + A.UNITS[u.n - 1].id : here.indexOf('verbo-') === 0 ? 'verbs' : here.indexOf('regola-') === 0 ? 'grammar' : here;
  if (to !== here) history.replaceState(null, '', '#' + to);
  session = null; document.body.classList.remove('in-session'); route(); window.scrollTo(0, 0);
}
Object.values(LANGS).forEach(L => picker.append(h('option', {value: L.code}, L.name)));
picker.addEventListener('change', () => useLanguage(picker.value));
let first = null;
try { first = localStorage.getItem(LANG_KEY); } catch (e) { /* storage unavailable */ }
useLanguage(LANGS[first] ? first : 'it');
route();
})();
