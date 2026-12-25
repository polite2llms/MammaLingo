/* MammaLingo: small helpers for text, shared by every language. */
'use strict';
const LANGS = {};          // each lang-*.js file adds itself here
const LESSONS = {};        // and each lessons-*.js file here
function clean(s) {
  return String(s).toLowerCase().replace(/[’`´‘]/g, "'").replace(/\.\.\.|…/g, ' ')
    .replace(/[.,!?;:–—"«»()]/g, ' ').replace(/\s+/g, ' ').trim();
}
function fold(s) { return clean(s).normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd'); }
function loose(s) { return fold(s).replace(/['\s]/g, ''); }
function esc(s) { return String(s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c])); }
function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function pickOne(a) { return a[Math.floor(Math.random() * a.length)]; }
function lev(a, b) {
  const m = a.length, n = b.length; if (!m) return n; if (!n) return m;
  let prev = Array.from({length: n + 1}, (_, j) => j);
  for (let i = 1; i <= m; i++) {
    const cur = [i];
    for (let j = 1; j <= n; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    prev = cur;
  }
  return prev[n];
}
function primary(en) { return en.split(';')[0].replace(/\(.*?\)/g, '').trim().toLowerCase(); }
const I = s => '<i>' + esc(s) + '</i>';
const dot = s => /[?!.]$/.test(s) ? ' ' : '. ';
