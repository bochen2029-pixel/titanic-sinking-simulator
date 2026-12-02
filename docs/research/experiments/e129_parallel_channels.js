// e129 (2026-12-01): does one man matter less when there are more of him? For docs/DESIGN_minds_at_scale_v4_2026-12-01.md.
// The bridge's order leaves on foot with K messengers (crowd/crowd.js, P.maxMessengers). One of them is made never to set
// out (P.dropMessenger), every other draw the same, and the fates that change are counted. If what one messenger is
// worth falls about as 1/K, then "how many parallel channels carry this" is a count the engine already has, and the
// selector of where to spend a costlier mind can be arithmetic, not a network.
//   node docs/research/experiments/e129_parallel_channels.js
// It writes nothing. Output of 2026-12-01: results_2026-12-01/e129_parallel_channels.txt
'use strict';
const path = require('path');
const S = require(path.join(__dirname, '..', '..', '..', 'tools', 'crowd_scenarios.js')), X = S.X;
const Ks = [1, 2, 4, 8];
for (const name of ['port1', 'stern', 'mid4']) {
  const w = S.world(name, { tEnd: 2 * 3600 }), NS = X.NS;
  console.log(`\n${name}: ${w.title}`);
  console.log('  messengers   half the passengers hold the order (min)   one messenger fewer: fates changed, each   mean    x K');
  for (const seed of [1912]) for (const K of Ks) {
    const pop = X.population(w.G, seed, {});
    const run = (Pm) => { const st = X.create(w.G, w.W, pop, { P: Pm }); X.run(st, w.W.tEnd); return st; };
    const base = run({ maxMessengers: K }), f0 = X.fates(base);
    const ord = []; for (let i = 0; i < base.N; i++) if (pop.role[i] <= 2) ord.push(base.conf[i * NS + X.S_CALL] >= X.HELD ? base.tgot[i * NS + X.S_CALL] : 1e9); ord.sort((a, b) => a - b);
    const half = Math.min(120, (ord[ord.length >> 1] - w.tHole) / 60), sent = base.events.filter(e => e.kind === 'carries the order').length;
    const worth = []; for (let d = 0; d < Math.min(K, sent); d++) worth.push(X.differ(f0, X.fates(run({ maxMessengers: K, dropMessenger: d })), 300));
    const mean = worth.length ? worth.reduce((s, x) => s + x, 0) / worth.length : 0;
    console.log('  ' + String(Math.min(K, sent)).padStart(6) + half.toFixed(1).padStart(30) + ('  ' + worth.join(', ')).padStart(46) + mean.toFixed(0).padStart(8) + (mean * Math.min(K, sent)).toFixed(0).padStart(7));
  }
}
