/* Words: judging typed answers, every kind of question, learning, reviewing, importing a list, and backups. */
'use strict';
const {run, answer, next, has} = require('./helper.js');
/* What a learner might type: + is right, ~ is right with a remark, - is wrong. */
const TYPED = {
  it: {'il-cane.n': '+il cane|~cane|-la cane|~un cane|-il canne|-il gatto|-il cano|-hund', 'la-citta.n': "+la città|~la citta|~citta'", 'l-acqua.n': "+l'acqua|~l acqua|~lacqua|-la acqua|~acqua", 'lo-zio.n': '+lo zio|-il zio|~zio',
    'tra.x': '+tra|~fra', 'la-via.n': '~la strada', 'il-problema.n': '+il problema|-la problema', 'gli-occhiali.n': '+gli occhiali|-i occhiali', 'il-nonno.n': '-nono|~nonno'},
  hr: {'kuca.n': '+kuća|~kuca|-kuče|-kuhinja|-pas', 'caj.n': '+čaj|~caj|~ćaj', 'zivjeti.v': '+živjeti|~zivjeti|-živiti', 'rijec.n': '+riječ|~rijec|-riječi|-rječ', 'kovceg.n': '+kovčeg|~kofer', 'momcad.n': '+momčad|~tim'}
};
const VERBS = {
  it: {'andare|0': '+vado|-va|-ando', 'alzarsi|0': '+mi alzo|-alzo', 'potere|2': '+può|~puo', 'cercare|1': '+cerchi|-cerci', 'mangiare|3': '+mangiamo|-mangiiamo', 'capire|0': '+capisco|-capo', 'vestirsi|5': '+si vestono'},
  hr: {'raditi|0': '+radim|-radi|-radam', 'buditi se|0': '+budim se|-budim|-se budim', 'htjeti|0': '+hoću|~hocu|-ću', 'pisati|5': '+pišu|~pisu|-pisaju', 'moći|0': '+mogu|-možem'}
};
/* A list pasted from another course, and words of the list that it must find. */
const LIST = {
  it: ["ciao\thello\nragazzi\tboys\nmangio\tI eat\nl’acqua\tthe water\nbianche\twhite\namiche;uova;città;capisco;venerdì\n\"stanchi\",\"zii\"", ['ciao', 'mangiare', "l'acqua", 'la città', 'capire', 'lo zio']],
  hr: ['bok\thi\nkuća\thouse\nradim\tI work\nčitaju\tthey read\ncrveni;pas;voda\n"kava","ponedjeljak"', ['bok', 'kuća', 'raditi', 'čitati', 'pas', 'voda', 'kava', 'ponedjeljak']]
};
run('words', async T => {
  const p = await T.page(), ok = T.ok, met = () => p.evaluate(() => IPP.counts(IPP.ALL).met), click = async t => { await p.click(`button:has-text('${t}')`); await p.waitForTimeout(100); };

  const typed = await p.evaluate(([words, verbs]) => {
    const bad = []; const go = (make, all) => all.split('|').forEach(x => { const r = make().check(x.slice(1)), got = r.ok ? (r.soft ? '~' : '+') : '-'; if (got !== x[0]) bad.push([x, 'judged ' + got]); if (got === '-' && !r.why) bad.push([x, 'no explanation']); });
    for (const id in words) go(() => IPP.makeQ(IPP.WORDS[id], 'type_it'), words[id]);
    for (const k in verbs) { const [inf, i] = k.split('|'); go(() => IPP.verbQ(inf, Number(i), true), verbs[k]); }
    return bad;
  }, [TYPED[T.lang], VERBS[T.lang]]);
  ok(!typed.length, 'typed answers judged as expected', typed);

  const q = await p.evaluate(() => {
    const bad = [], seen = {};
    IPP.ALL.forEach(w => ['mc_it_en', 'mc_en_it', 'listen_mc', 'cloze_mc', 'cloze_type', 'type_it', 'listen_type', 'build', 'listen_build'].forEach(t => {
      try {
        const q = IPP.makeQ(w, t); seen[q.type] = (seen[q.type] || 0) + 1;
        if (q.mode === 'mc') { const l = q.options.map(o => IPP.clean(o.label)); if (l.length < 4 || new Set(l).size !== l.length || q.options.filter(o => o.ok).length !== 1) bad.push([w.id, t, l]); }
        else if (q.mode === 'type' && !q.check(q.cloze ? w.target : w.it).ok) bad.push([w.id, t, 'its own word refused']);
      } catch (e) { bad.push([w.id, t, String(e)]); }
    }));
    return {seen, bad: bad.slice(0, 8), self: IPP.ALL.filter(w => IPP.findKnown(w.it).indexOf(w) < 0).map(w => w.it)};
  });
  ok(!q.bad.length && Object.keys(q.seen).length === 9, 'every word makes every kind of question', q.bad.length ? q.bad : q.seen);

  // learn, then review
  await p.locator('main button').filter({hasText: /Learn \d+ new words/}).first().click(); let words = 0;
  const learn = async () => { let n = 0; while (!(await T.over(p)) && n++ < 200) { if (await has(p, "button:has-text('Show the meaning')")) { await click('Show the meaning'); await click('Learn this word'); words++; } else { const s = await answer(p, n % 5 !== 0); if (s.card) ok(false, 'learning: judged wrongly', s.card); await next(p); } } };
  await learn(); ok(await T.over(p) && words > 0 && await met() === words, 'learning new words, with some mistakes', {words});
  await p.evaluate(() => { const it = IPP.S().items; for (const k in it) it[k].d = Date.now() - 1000; }); const sum = () => p.evaluate(() => Object.values(IPP.S().items).reduce((n, r) => n + r.b, 0)), low = await sum();
  await T.go(p, '#today'); await p.locator('main button').filter({hasText: /^Review/}).first().click(); const r = await T.finish(p); ok(r.length === words && r.every(x => x.good) && await sum() > low, 'reviewing them all right raises their levels', {from: low, to: await sum()});

  // a whole unit, the search and a list from elsewhere
  const [unit, size] = await p.evaluate(() => [IPP.UNITS[5].id, IPP.UNITS[5].words.length]), counts = () => p.evaluate(u => IPP.counts(IPP.UNIT_BY_ID[u].words), unit);
  await T.go(p, '#unit-' + unit); await click('Sort the new words'); let n = 0; while (!(await T.over(p)) && n < 200) { await click('Show the meaning'); await click(n % 3 ? 'I knew it' : 'New to me'); n++; }
  ok(n === size && (await counts()).met === size - Math.ceil(size / 3), 'sorting a unit sets aside the words already known', await counts());
  await T.go(p, '#unit-' + unit); await click('I already know this unit'); await click('Yes, mark them'); ok((await counts()).met === size, 'marking a whole unit as known');
  await T.go(p, '#words'); await p.fill('#word-search', T.lang === 'it' ? 'citta' : 'kuca'); await p.waitForTimeout(100); const hits = await p.locator('.wlist:not([hidden]) .w-it').allTextContents(); ok(hits.includes(T.lang === 'it' ? 'la città' : 'kuća'), 'search works without accents', hits.slice(0, 4));
  const [list, want] = LIST[T.lang], found = await p.evaluate(t => IPP.findKnown(t).map(w => w.it), list); ok(want.every(w => found.includes(w)), 'a pasted list finds its words', want.filter(w => !found.includes(w)));
  const english = await p.evaluate(() => IPP.findKnown('The quick brown fox jumps over the lazy dog. I state the date and take a note.').map(w => w.it)); ok(english.length < 3, 'plain English finds next to nothing', english);
  ok(!q.self.length, 'every word finds itself', q.self);
  await p.evaluate(() => IPP.resetAll()); await T.go(p, '#progress'); await p.fill('#import-text', list); await click('Find matching words'); await p.locator('.checklist input').first().uncheck(); await p.locator('.import-result .btn.primary').click(); await p.waitForTimeout(200);
  ok(await met() === found.length - 1, 'importing it adds the words left ticked', {found: found.length, added: await met()});

  // backups
  const code = await p.evaluate(() => IPP.exportCode()), had = await met(); await T.go(p, '#progress'); await click('Erase all'); await click('Erase everything'); ok(await met() === 0, 'erasing progress');
  await p.evaluate(() => { IPP.S().resetAt = 0; }); await T.go(p, '#progress'); await p.fill('#backup', code); await click('Restore from the box'); ok(await met() === had, 'restoring it from a backup code'); await p.waitForTimeout(400); await p.reload(); await p.waitForTimeout(250); ok(await met() === had, 'and it is still there after a reload');
  const wide = await T.page({width: 1280, dark: true}); ok(!(await T.wide(wide)), 'fits a desktop screen'); await T.shot(wide, 'desktop-dark'); await T.shot(p, 'progress');
});
