/* On a word card the translation stands out: just below the size of the word, never as small as the example, and clear of the picture. */
'use strict';
const {run} = require('./helper.js');
run('cards', async T => {
  for (const width of [320, 375, 390, 430, 1000]) {
    const p = await T.page({width}), bad = [], small = new Set(); let n = 0;
    for (const u of await p.evaluate(() => IPP.UNITS.map(u => u.id))) {
      await p.evaluate(h => { location.hash = h; }, '#unit-' + u); await p.waitForTimeout(40);
      const r = await p.evaluate(() => {
        const out = {n: 0, bad: [], small: []}, px = (e, k) => parseFloat(getComputedStyle(e)[k]);
        document.querySelectorAll('.wbtn').forEach(b => b.click());
        document.querySelectorAll('.entry').forEach(e => {
          const card = document.createElement('section'); card.className = 'card'; document.querySelector('main').append(card);
          const word = document.createElement('span'); word.className = 'hw'; word.textContent = 'x'; card.append(word); const k = card.appendChild(e.cloneNode(true));
          for (const head of [true, false]) {                      // with the word above it in the entry, and as on a new word, where it is on the card
            if (!head) k.querySelectorAll('.hw-row, .label').forEach(x => x.remove());
            const g = k.querySelector('.gloss'), ex = k.querySelector('.ex'), pic = k.querySelector('.plate'), size = px(g, 'fontSize'), full = px(head ? k.querySelector('.hw') : word, 'fontSize');
            const range = document.createRange(); range.selectNodeContents(g); const right = Math.max(...[...range.getClientRects()].map(b => b.right)); out.n++;
            if (pic && right > pic.getBoundingClientRect().left) out.bad.push([g.textContent, 'touches the picture']);
            if (right > card.getBoundingClientRect().right) out.bad.push([g.textContent, 'leaves the card']);
            if (ex && size < px(ex, 'fontSize') * 1.2) out.bad.push([g.textContent, 'as small as the example', size]);
            if (size > full) out.bad.push([g.textContent, 'larger than the word', size, full]);
            if (size < full - 1.5) out.small.push(g.textContent);
          }
          card.remove();
        });
        return out;
      });
      n += r.n; bad.push(...r.bad); r.small.forEach(x => small.add(x));
    }
    T.ok(n > 1300 && !bad.length, `${width} px: ${n} cards, ${small.size} translations made smaller to fit`, bad.slice(0, 5));
  }
});
