/* Did a change alter anything it should not have? Compares every word, form and question of two builds, using the same random numbers.
     git show HEAD:dist/index.html > /tmp/before.html
     node tests/compare.js /tmp/before.html [it|hr]                                                                        */
'use strict';
const {launch, serve, DIST} = require('./helper.js'), path = require('path');
const [before, ...rest] = process.argv.slice(2); if (!before) { console.error('Which build should this be compared with?'); process.exit(2); }
const grab = () => {
  let s = 12345; Math.random = () => { s = (s * 1103515245 + 12345) & 0x7fffffff; return s / 0x7fffffff; };
  const A = IPP, plain = x => JSON.parse(JSON.stringify(x, (k, v) => k === 'unit' ? undefined : v)), out = {errors: []}; if (A.markPresentKnown) A.markPresentKnown();
  const safe = (id, f) => { try { return f(); } catch (e) { out.errors.push(id + ': ' + e); return 'error'; } };
  const judge = (q, tries) => q.mode === 'mc' ? q.options.map(o => [o.label, !!o.ok, q.why(o)]) : tries.map(t => q.check(t));
  out.words = A.ALL.map(w => [w.id, w.it, w.en, w.pic, w.sentence, w.sEn, w.note, A.posLabel(w)]);
  out.verbs = A.VERBS.map(w => [w.it, A.conj(w.it)]); out.groups = Object.entries(A.VERB_GROUPS);
  out.adjectives = A.ALL.filter(w => w.cls === 'a').map(w => [w.it, (A.adjForms(w) || {}).forms]);
  out.lessons = A.LESS.grammar.concat(A.LESS.verbs).map(l => [l.id, l]);
  out.questions = A.ALL.flatMap(w => ['mc_it_en', 'mc_en_it', 'listen_mc', 'listen_type', 'type_it', 'cloze_mc', 'cloze_type', 'build', 'listen_build'].map(t => [w.id + ' ' + t, safe(w.id + ' ' + t, () => { const q = A.makeQ(w, t, 2); return [q, judge(q, q.mode === 'type' ? [w.it, w.it.slice(1), w.bare, 'zzz'] : [q.solution, (q.solution || []).slice().reverse(), []])]; })]));
  out.present = A.VERBS.flatMap(w => [0, 1, 2, 3, 4, 5].flatMap(i => [false, true].map(typed => [w.it + ' ' + i + (typed ? ' typed' : ''), safe(w.it, () => { const q = A.verbQ(w.it, i, typed); return [q, judge(q, ['x', A.conj(w.it)[i], A.conj(w.it)[(i + 1) % 6]])]; })])));
  out.tenses = Object.entries(A.TENSE_GROUPS || {}).flatMap(([g, {tn, infs}]) => infs.map(inf => [inf + ' ' + g, safe(inf, () => { const t = A.tense(inf, tn); return [t.cells, t.slots, t.slots.map((x, i) => t.why(i))]; })]));
  return plain(out);
};
(async () => {
  const server = await serve({'/before': path.resolve(before), '/after': DIST}), browser = await launch('chromium'); let changed = 0;
  for (const lang of rest.length ? rest : ['it', 'hr']) {
    const got = [];
    for (const page of ['before', 'after']) { const p = await browser.newPage(); await p.goto(server.url + page); await p.selectOption('#lang', lang); await p.waitForTimeout(200); got.push(await p.evaluate(grab)); await p.close(); }
    const [a, b] = got; console.log('== ' + lang); for (const g of got) if (g.errors.length) { changed++; console.log(`ERRORS in ${g === a ? 'the old' : 'the new'} build: ${g.errors.length}, such as ${g.errors[0]}`); }
    for (const k of Object.keys(b).filter(k => k !== 'errors')) {
      const x = new Map(a[k].map(r => [r[0], JSON.stringify(r)])), y = new Map(b[k].map(r => [r[0], JSON.stringify(r)]));
      const diff = [...y.keys()].filter(i => x.has(i) && x.get(i) !== y.get(i)), added = [...y.keys()].filter(i => !x.has(i)), gone = [...x.keys()].filter(i => !y.has(i)); if (diff.length + added.length + gone.length) changed++;
      console.log(`${k}: ${y.size}, ` + (diff.length + added.length + gone.length ? `${diff.length} changed, ${added.length} new, ${gone.length} gone` : 'all the same')); diff.slice(0, 5).forEach(i => console.log('   was ' + x.get(i).slice(0, 220) + '\n   now ' + y.get(i).slice(0, 220))); added.concat(gone).slice(0, 5).forEach(i => console.log('   ' + (y.has(i) ? 'new ' : 'gone ') + i));
    }
  }
  await browser.close(); server.close(); console.log(changed ? 'Something differs. Check that every difference is one you meant.' : 'Nothing differs.');
})().catch(e => { console.error(e); process.exit(1); });
