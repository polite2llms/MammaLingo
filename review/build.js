/* Builds the page on which a native speaker checks the Croatian: node review/build.js writes review/index.html.
   flags.js holds the doubtful points and page.html the page. Answers are saved under the ids made here and in page.html, so never
   renumber anything: add new points as a new list at the end of flags.js. */
'use strict';
const {launch, serve, DIST} = require('../tests/helper.js'), fs = require('fs'), F = require('./flags.js');
(async () => { const server = await serve({'/': DIST}), b = await launch('chromium'), p = await b.newPage(); await p.goto(server.url); await p.selectOption('#lang', 'hr'); await p.waitForTimeout(200);
  const d = await p.evaluate(() => { const A = IPP, conjT = (v, tn) => '<p class="cj">' + (tn ? A.tense(v, tn).cells.map(c => [c.who, c.parts.join('')]) : A.conj(v).map((f, i) => [A.PRON[i], f])).map(c => c[0] + ' <b lang="hr">' + c[1] + '</b>').join(' · ') + '</p>';
    const strip = h => h.trim().replace(/<div data-conj="([^"]+)"(?: data-tense="(\w+)")?><\/div>/g, (m, v, tn) => '<p><b lang="hr">' + v + '</b></p>' + conjT(v, tn)).replace(/<i>/g, '<i lang="hr">').replace(/<div class="tablewrap">/g, '<div class="scroll">').replace(/<table class="gt">/g, '<table>').replace(/\n\s*/g, '').replace(/(^|[\s>(])-(?=\p{L})/gu, '$1\u2011');
    return {orders: A.ALL.filter(w => A.tilesOf(w)).flatMap(w => A.otherOrders(w, A.tilesOf(w))), units: A.UNITS.map(u => ({n: u.n, t: u.en || u.title, words: u.words.map(w => { const f = w.pos === 'v' ? A.conj(w.it).join(', ') : w.pos[0] === 'a' && A.adjForms(w) ? A.adjForms(w).forms.join(', ') : ''; return [w.it, w.en, w.sentence || '', w.sEn || '', w.note || '', f, w.cls === 'n' ? A.posLabel(w) : '']; })})),
      lessons: A.LESS.grammar.concat(A.LESS.verbs).map(l => ({id: l.id, t: l.title, hr: l.it, h: strip(l.html), q: (l.questions || []).map(q => [q.q, q.a, q.opts.filter(o => o !== q.a).join(' / '), q.why])}))}; });
  await b.close(); server.close(); const all = new Set(d.units.flatMap(u => u.words.map(w => w[0]))); const sents = new Map(d.units.flatMap(u => u.words.map(w => [w[2], w[0]])));
  // every flag must point at something real, and quote what the course really says
  const low = s => s.toLowerCase().replace(/[.?!,]/g, ''), orders = new Set(d.orders.map(low)); delete d.orders; let bad = 0; const say = m => { bad++; console.log('BAD', m); };
  const plain = h => h.replace(/<[^>]+>/g, ''), said = new Set([...sents.keys(), ...all]);
  F.forEach(g => g.items.forEach(x => {
    if (/^O:/.test(x.id)) { if (!orders.has(low(x.now))) say('order not accepted: ' + x.now); }
    else if (/^L:/.test(x.id)) { const l = d.lessons.find(l => l.id === x.id.slice(2).replace(/-\d$/, '')); if (!l) say('no lesson ' + x.id); else if (!(plain(l.h) + ' ' + l.q.flat().join(' ')).includes(x.now)) say('not in the lesson: ' + x.now); }
    else if (!all.has(x.id)) say('no word ' + x.id); else if (!said.has(x.now)) say('not in the word list: ' + x.now);
  }));
  console.log('words', all.size, 'units', d.units.length, d.units[0].t, 'lessons', d.lessons.length, 'questions', d.lessons.reduce((a, l) => a + l.q.length, 0), 'flags', F.map(g => g.items.length)); if (bad) process.exit(1);
  const js = o => JSON.stringify(o).replace(/</g, '\\u003c'); const out = fs.readFileSync(__dirname + '/page.html', 'utf8').replace('/*FLAGS*/', () => js(F)).replace('/*DATA*/', () => js(d).replace(/\{"n":/g, '\n{"n":').replace(/\{"id":/g, '\n{"id":')); fs.writeFileSync(__dirname + '/index.html', out); console.log('wrote review/index.html', (out.length / 1024).toFixed(0) + ' KB'); })().catch(e => { console.error(e); process.exit(1); });
