/* Prints what the rules in a language file produce, for proofreading: node tests/print.js hr [verbs|tenses|adjectives|orders] */
'use strict';
const {launch, serve, DIST} = require('./helper.js'), [lang = 'hr', only] = process.argv.slice(2);
(async () => {
  const server = await serve({'/': DIST}), browser = await launch('chromium'), p = await browser.newPage(); await p.goto(server.url); await p.selectOption('#lang', lang); await p.waitForTimeout(200);
  const out = await p.evaluate(() => { const A = IPP; return {
    verbs: A.VERBS.map(w => w.it + ': ' + A.conj(w.it).join(', ')),
    tenses: A.TENSE_VERBS.flatMap(v => Object.keys(A.tenses).map(tn => [tn, A.tense(v, tn)]).filter(x => x[1]).map(([tn, t]) => `${v}, ${A.tenses[tn].toLowerCase()}: ` + t.slots.map(s => s.form).join(', '))),
    adjectives: A.ALL.filter(w => w.cls === 'a').map(w => (A.adjForms(w) || {forms: [w.it + ' (never changes)']}).forms.join(', ')),
    orders: A.ALL.filter(w => A.tilesOf(w)).map(w => [w.sentence || w.it, A.otherOrders(w, A.tilesOf(w))]).filter(x => x[1].length).map(x => x[0] + '\n    ' + x[1].join('\n    '))
  }; });
  for (const k in out) if (!only || only === k) console.log(`\n== ${k}: ${out[k].length}\n` + out[k].join('\n'));
  await browser.close(); server.close();
})().catch(e => { console.error(e); process.exit(1); });
