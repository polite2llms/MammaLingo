/* The past, the future and the conditional, and keeping them back until the present is known. */
'use strict';
const {run, has, text} = require('./helper.js');
/* Forms written down by hand, since the rules cannot check themselves: the first form of the participle, the past (for a man), the future and "would". */
const KNOWN = {
  it: {parlare: 'parlato|ho parlato|parlerò|parlerei', essere: 'stato|sono stato|sarò|sarei', avere: 'avuto|ho avuto|avrò|avrei', andare: 'andato|sono andato|andrò|andrei', venire: 'venuto|sono venuto|verrò|verrei', fare: 'fatto|ho fatto|farò|farei', dire: 'detto|ho detto|dirò|direi',
    vedere: 'visto|ho visto|vedrò|vedrei', prendere: 'preso|ho preso|prenderò|prenderei', scrivere: 'scritto|ho scritto|scriverò|scriverei', leggere: 'letto|ho letto|leggerò|leggerei', bere: 'bevuto|ho bevuto|berrò|berrei', volere: 'voluto|ho voluto|vorrò|vorrei', capire: 'capito|ho capito|capirò|capirei',
    pagare: 'pagato|ho pagato|pagherò|pagherei', mangiare: 'mangiato|ho mangiato|mangerò|mangerei', studiare: 'studiato|ho studiato|studierò|studierei', alzarsi: '|mi sono alzato|mi alzerò|mi alzerei'},
  hr: {raditi: 'radio|radio sam|radit ću|radio bih', biti: 'bio|bio sam|bit ću|bio bih', 'ići': 'išao|išao sam|ići ću|išao bih', 'doći': 'došao|došao sam|doći ću|došao bih', 'naći': 'našao|našao sam|naći ću|našao bih', 'reći': 'rekao|rekao sam|reći ću|rekao bih', 'moći': 'mogao|mogao sam|moći ću|mogao bih',
    vidjeti: 'vidio|vidio sam|vidjet ću|vidio bih', voljeti: 'volio|volio sam|voljet ću|volio bih', htjeti: 'htio|htio sam|htjet ću|htio bih', jesti: 'jeo|jeo sam|jest ću|jeo bih', 'čitati': 'čitao|čitao sam|čitat ću|čitao bih', kupiti: 'kupio|kupio sam|kupit ću|kupio bih', 'buditi se': '|budio sam se|budit ću se|budio bih se'}
};
run('tenses', async T => {
  const p = await T.page(), ok = T.ok;
  const {lessons, names, asked} = await p.evaluate(() => { const t = IPP.LESS.verbs.filter(l => l.tense); return {lessons: t.map(l => ({id: l.id, drill: l.drill, questions: (l.questions || []).length})), names: Object.values(IPP.tenses), asked: t.flatMap(l => (l.questions || []).map(q => q.q))}; });
  const isTense = x => names.includes(x.instr) || asked.includes(x.gq), missed = s => s.filter(x => !x.good).slice(0, 2).map(x => x.card);
  const bags = async n => { const all = []; for (let i = 0; i < n; i++) { await T.go(p, '#today'); await p.click("button:has-text('Grab bag')"); all.push(await T.finish(p)); } return all; };

  const form = await p.evaluate(() => {
    const bad = []; IPP.LESS.verbs.concat(IPP.LESS.grammar).forEach(l => (l.questions || []).forEach(q => { if (q.opts.filter(o => o === q.a).length !== 1 || new Set(q.opts).size !== q.opts.length || !q.why) bad.push([l.id, q.q]); }));
    const ids = IPP.LESS.grammar.concat(IPP.LESS.verbs).map(l => l.id); if (new Set(ids).size !== ids.length) bad.push('two lessons share an id'); return bad;
  });
  ok(!form.length, 'every lesson question has its answer once among different options', form);

  const wrong = await p.evaluate(known => Object.entries(known).flatMap(([inf, l]) => l.split('|').map((want, i) => { const t = IPP.tense(inf, ['part', 'past', 'fut', 'cond'][i]); return [inf, want, t ? t.slots[0].form : '']; })).filter(x => x[1] !== x[2]), KNOWN[T.lang]);
  ok(!wrong.length, 'known forms come out right', wrong);
  const women = await p.evaluate(l => (l === 'hr' ? ['ići', 'vidjeti', 'moći', 'jesti'] : ['andare', 'venire']).map(v => IPP.tense(v, 'past').slots[1].form).join(', '), T.lang); ok(women === (T.lang === 'hr' ? 'išla sam, vidjela sam, mogla sam, jela sam' : 'sono andata, sono venuta'), 'and so do those for a woman', women);

  const e = await p.evaluate(() => {
    const A = IPP, C = A.clean, bad = []; let n = 0;
    for (const g in A.TENSE_GROUPS) { const {tn, infs} = A.TENSE_GROUPS[g]; infs.forEach(inf => { const t = A.tense(inf, tn); t.slots.forEach((s, i) => {
      const say = (what, x) => bad.push([inf, tn, i, what, x]), q = A.verbQ(inf, i, true, tn), alts = s.alts || [], near = s.near || []; n++;
      [s.form].concat(alts, near).forEach(x => { if (!q.check(x).ok) say('refused', x); });
      t.slots.map(x => x.form).concat(t.wrong || [], '').forEach(x => { if (C(x) !== C(s.form) && !alts.some(a => C(a) === C(x)) && q.check(x).ok) say('accepted', x); });
      if (!q.verbPrompt.who && tn !== 'part') say('does not say who');
      const m = A.verbQ(inf, i, false, tn), labels = m.options.map(o => C(o.label));
      if (m.options.filter(o => o.ok).length !== 1 || new Set(labels).size !== labels.length || labels.length < 3) say('options', labels);
      if (/undefined|null/.test(m.options.map(o => m.why(o)).join(''))) say('explanation');
    }); }); }
    return {forms: n, bad: bad.slice(0, 8)};
  });
  ok(!e.bad.length, 'every form of every verb judged correctly, typed and by choice', e);

  // someone new can read the lessons, and is asked nothing
  const locked = [];
  for (const l of lessons) { await T.go(p, '#verbo-' + l.id); if (await has(p, '.stack .btn') || !(await has(p, '.notyet'))) locked.push(l.id); }
  await T.go(p, '#verbs'); await T.shot(p, 'verbs-locked');
  ok(!locked.length && !(await has(p, "button:has-text('Mixed tenses')")) && await has(p, "button:has-text('Mixed present')"), 'someone new: lessons to read, no practice', locked);
  let g = (await bags(12)).flat(); ok(!g.some(isTense) && g.every(x => x.good), 'someone new: 12 grab bags without any past or future', g.filter(isTense).slice(0, 2));

  const other = await T.page(), steps = await other.evaluate(() => {
    const A = IPP, out = [A.presentKnown()], known = () => out.push(A.presentKnown());
    A.L.basics.forEach(gr => { for (let i = 0; i < 40; i++) A.verbMark(A.VERB_GROUPS[gr][0], i % 6, false); }); known();
    A.L.basics.forEach((gr, k) => { const v = A.VERB_GROUPS[gr]; for (let i = 0; i < 10; i++) { if (k === A.L.basics.length - 1 && i === 9) known(); A.verbMark(v[i % v.length], i % 6, true); } }); known(); return out;
  });
  ok(JSON.stringify(steps) === '[false,false,false,true]', 'practice opens at ten right answers in each basic lesson, and wrong ones do not count', steps);
  await T.go(p, '#verbo-' + lessons[0].id); await p.click("button:has-text('I already know the present tense')"); await p.click("button:has-text('Yes, open it')"); await p.waitForTimeout(80);
  ok(!(await has(p, '.notyet')) && await p.locator('.stack .btn').count() === 2, '"I already know the present tense" opens it');
  await p.reload(); await p.waitForTimeout(250); ok(await p.evaluate('IPP.presentKnown()'), 'and it stays open after a reload');
  await p.selectOption('#lang', T.lang === 'it' ? 'hr' : 'it'); ok(!(await p.evaluate('IPP.presentKnown()')), 'the other language is not opened with it'); await p.selectOption('#lang', T.lang);
  g = (await bags(6)).flat(); ok(!g.some(isTense), 'open but not practised yet: grab bags still leave them out');

  for (const [k, l] of lessons.entries()) {
    if (l.drill) { await T.go(p, '#verbo-' + l.id); await p.click("button:has-text('Practise these verbs')"); const s = await T.finish(p); ok(s.length === 12 && s.every(x => x.good && names.includes(x.instr)), l.id + ': drill', missed(s)); }
    await T.go(p, '#verbo-' + l.id); await p.click(`button:has-text('${l.drill ? 'Practise with sentences' : 'Practise'}')`); const s = await T.finish(p); ok(s.length === l.questions && s.every(x => x.good), l.id + ': questions', missed(s));
    if (k === 1) {
      const b = await bags(8), met = b.flat().filter(isTense), early = met.filter(x => [names[2], names[3]].includes(x.instr));
      ok(met.length && !early.length && b.every(s => s.filter(x => names.includes(x.instr)).length <= 2), 'grab bags now use the tenses practised so far, and no others', [...new Set(met.map(x => x.instr))]);
    }
  }
  await T.go(p, '#verbs'); await p.click("button:has-text('Mixed tenses')"); const s = await T.finish(p); ok(s.length === 12 && s.every(x => x.good), 'mixed tenses', missed(s));

  const code = await p.evaluate('IPP.exportCode()'), fresh = await T.page();
  ok(await fresh.evaluate(c => !IPP.importCode(c) && IPP.presentKnown() && IPP.metGroups().length > 3, code), 'a backup carries the results');
  await T.go(p, '#verbs'); const tables = []; for (const v of T.lang === 'hr' ? ['vidjeti', 'kupiti'] : ['vedere', 'piacere']) { await p.selectOption('#verb-pick', v); tables.push(await p.locator('main .conj').count()); }
  ok(JSON.stringify(tables) === (T.lang === 'hr' ? '[5,4]' : '[5,1]'), 'looking up a verb shows every tense it has', tables);
  for (const width of [390, 320]) {
    const q = await T.page({width}), bad = [];
    for (const l of lessons) { await T.go(q, '#verbo-' + l.id); if (await T.wide(q) || await q.evaluate(() => [...document.querySelectorAll('.conj .form')].some(f => f.scrollWidth > f.clientWidth + 1))) bad.push(l.id); await T.shot(q, l.id + '-' + width); }
    ok(!bad.length, `lessons fit a ${width} px screen`, bad);
  }
});
