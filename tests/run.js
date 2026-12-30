/* Runs every test, four at a time, and prints each one's result as it ends. Same words on the command line as for one test: it, hr, webkit. */
'use strict';
const {spawn} = require('child_process'), path = require('path'), args = process.argv.slice(2), langs = args.filter(a => /^(it|hr)$/.test(a)), rest = args.filter(a => !langs.includes(a));
const jobs = ['tenses', 'sentences', 'speaking', 'saving', 'words', 'languages', 'cards', 'claude'].flatMap(t => (langs.length ? langs : ['it', 'hr']).map(l => [t, l])), bad = [];
const work = async () => {
  for (let job; (job = jobs.shift());) await new Promise(done => {
    let out = ''; const c = spawn(process.execPath, [path.join(__dirname, job[0] + '.js'), job[1], ...rest]); [c.stdout, c.stderr].forEach(s => s.on('data', d => { out += d; }));
    c.on('close', code => { if (code) bad.push(job.join(' ')); console.log(out); done(); });
  });
};
Promise.all([1, 2, 3, 4].map(work)).then(() => { console.log(bad.length ? 'FAILED: ' + bad.join(', ') : 'EVERYTHING PASSED'); process.exitCode = bad.length ? 1 : 0; });
