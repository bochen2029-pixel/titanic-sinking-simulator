// e126 (2026-12-01): whose dice does the night hang on? For docs/DESIGN_minds_at_scale_v3_2026-12-01.md, section 2.
// The same people on the same recorded night, with the chances redrawn for one group only (the passengers; the
// stewards; the other crew; the bridge), everything else held. If redrawing 1,316 passengers' chances barely moves
// the ship-wide numbers while redrawing the bridge's three clocks moves them a great deal, then the large crowd is a
// law of large numbers and the few are where a costlier mind belongs.
//   node docs/research/experiments/e126_whose_dice.js [replicates, default 12]
// It writes nothing. Output of 2026-12-01: results_2026-12-01/e126_whose_dice.txt
'use strict';
const path = require('path');
const S = require(path.join(__dirname, '..', '..', '..', 'tools', 'crowd_scenarios.js')), X = S.X;
const R = +(process.argv[2] || 12), base = 1912;
const sdev = (v) => { const m = v.reduce((s, x) => s + x, 0) / v.length; return Math.sqrt(v.reduce((s, x) => s + (x - m) * (x - m), 0) / (v.length - 1)); };
const mean = (v) => v.reduce((s, x) => s + x, 0) / v.length;
for (const name of ['stern', 'port1', 'bow']) {
  const w = S.world(name, { tEnd: 2 * 3600 }), pop = X.population(w.G, base, {}), NS = X.NS;
  const measure = (seeds) => {
    const st = X.create(w.G, w.W, pop, { seeds }); X.run(st, w.W.tEnd);
    const ord = [], sure = []; let up30 = 0, up60 = 0, npax = 0;
    for (let i = 0; i < st.N; i++) {
      if (pop.role[i] > 2) continue; npax++;
      ord.push(st.conf[i * NS + X.S_CALL] >= X.HELD ? st.tgot[i * NS + X.S_CALL] : 1e9); sure.push(st.tSure[i] >= 0 ? st.tSure[i] : 1e9);
      if (st.tUp[i] >= 0 && st.tUp[i] <= w.tHole + 1800) up30++; if (st.tUp[i] >= 0 && st.tUp[i] <= w.tHole + 3600) up60++;
    }
    ord.sort((a, b) => a - b); sure.sort((a, b) => a - b);
    const cap = (t) => Math.min(120, (t - w.tHole) / 60);
    return [cap(st.bridge.call < 0 ? 1e9 : st.bridge.call), cap(ord[npax >> 1]), cap(sure[npax >> 1]), up30, up60];
  };
  const names = ['the bridge calls (min)', 'half the passengers hold the order (min)', 'half the passengers sure (min)', 'passengers on the boat deck at 30 min', 'passengers on the boat deck at 60 min'];
  const groups = [['everyone', (s) => ({ pax: s, stew: s + 1, crew: s + 2, bridge: s + 3 })], ['the 1,316 passengers only', (s) => ({ pax: s })], ['the 494 stewards only', (s) => ({ stew: s })], ['the 383 other crew only', (s) => ({ crew: s })], ['the bridge only', (s) => ({ bridge: s })]];
  const t0 = Date.now(), res = groups.map(([, mk]) => { const rows = []; for (let r = 0; r < R; r++) rows.push(measure(mk(5000 + 17 * r))); return rows; });
  console.log(`\n${name}: ${w.title} (${R} redraws a group, ${((Date.now() - t0) / 1000).toFixed(0)} s). Mean, then the spread (standard deviation) when only that group's chances are redrawn`);
  console.log('  ' + 'measure'.padEnd(42) + 'mean'.padStart(7) + groups.map(g => g[0].padStart(27)).join(''));
  for (let m = 0; m < names.length; m++) console.log('  ' + names[m].padEnd(42) + mean(res[0].map(r => r[m])).toFixed(1).padStart(7) + res.map(rows => sdev(rows.map(r => r[m])).toFixed(1).padStart(27)).join(''));
}
