// e125 (2026-12-01): what is one decision worth? For docs/DESIGN_minds_at_scale_v1_2026-12-01.md, section 5.
// The people do not move the ship, so a night's people can be run again over the same recorded physical night with ONE
// pivotal decision turned the other way (crowd/crowd.js: overrides), every other draw the same (common random numbers).
// The number of people whose fate differs (lost or not; on the boat deck or not; or the same but more than 5 minutes
// apart) is what that decision was worth. This is the label a mind-LOD selector should predict: spend a costlier mind
// where the answer matters. The scaffold's own selector (margin x log(1 + reach)) is scored against it.
//   node docs/research/experiments/e125_crowd_decision_worth.js [per scenario, default 60]
// It writes nothing. Output of 2026-12-01: results_2026-12-01/e125_crowd_decision_worth.txt
'use strict';
const path = require('path');
const S = require(path.join(__dirname, '..', '..', '..', 'tools', 'crowd_scenarios.js')), X = S.X;
const PER = +(process.argv[2] || 60), seed = 1912;
const all = [];
const rank = (v) => { const idx = v.map((x, i) => i).sort((a, b) => v[a] - v[b]), r = new Array(v.length); for (let i = 0; i < idx.length;) { let j = i; while (j + 1 < idx.length && v[idx[j + 1]] === v[idx[i]]) j++; for (let k = i; k <= j; k++) r[idx[k]] = 0.5 * (i + j); i = j + 1; } return r; };
const corr = (a, b) => { const n = a.length, ma = a.reduce((s, x) => s + x, 0) / n, mb = b.reduce((s, x) => s + x, 0) / n; let sab = 0, sa = 0, sb = 0; for (let i = 0; i < n; i++) { sab += (a[i] - ma) * (b[i] - mb); sa += (a[i] - ma) ** 2; sb += (b[i] - mb) ** 2; } return sa > 0 && sb > 0 ? sab / Math.sqrt(sa * sb) : 0; };
for (const name of ['stern', 'bow', 'fast', 'mid', 'port1']) {
  const w = S.world(name), pop = X.population(w.G, seed, {});
  const base = X.create(w.G, w.W, pop, {}); X.run(base, w.W.tEnd + X.DT);
  const f0 = X.fates(base), ds = base.decisions.slice().sort((a, b) => X.u01(seed, a.t, a.i, 77) - X.u01(seed, b.t, b.i, 77));
  const take = ds.filter(d => d.kind.startsWith('bridge')).concat(ds.filter(d => !d.kind.startsWith('bridge')).slice(0, PER));
  const t0 = Date.now();
  for (const d of take) {
    const ov = {}; ov[d.key] = 1 - d.choice;
    const st = X.create(w.G, w.W, pop, { overrides: ov }); X.run(st, w.W.tEnd + X.DT);
    all.push({ scen: name, kind: d.kind, key: d.key, t: d.t, score: d.score, reach: d.feats.reach, worth: X.differ(f0, X.fates(st), 300), nDec: st.decisions.length });
  }
  console.log(`${name.padEnd(6)} ${w.title}: ${base.decisions.length} pivotal decisions, ${take.length} turned and run again in ${((Date.now() - t0) / 1000).toFixed(0)} s (${((Date.now() - t0) / take.length).toFixed(0)} ms a night)`);
}
console.log('\nwhat a decision is worth: people (of 2,201) whose fate changes when it alone is turned the other way');
console.log('  kind             n    median   mean    max    share worth nothing');
const kinds = [...new Set(all.map(r => r.kind))];
for (const k of kinds) {
  const v = all.filter(r => r.kind === k).map(r => r.worth).sort((a, b) => a - b);
  console.log('  ' + k.padEnd(16) + String(v.length).padStart(3) + String(v[v.length >> 1]).padStart(9) + (v.reduce((s, x) => s + x, 0) / v.length).toFixed(1).padStart(8) + String(v[v.length - 1]).padStart(7) + ((v.filter(x => x === 0).length / v.length * 100).toFixed(0) + ' %').padStart(12));
}
const worth = all.map(r => r.worth), tot = worth.reduce((s, x) => s + x, 0);
const cap = (score, share) => { const idx = all.map((r, i) => i).sort((a, b) => score[b] - score[a]).slice(0, Math.max(1, Math.round(share * all.length))); return idx.reduce((s, i) => s + worth[i], 0) / tot; };
const sel = all.map(r => r.score), reach = all.map(r => Math.log(1 + r.reach)), byKind = all.map(r => (r.kind.startsWith('bridge') ? 2 : r.kind === 'duty' ? 1 : 0)), rnd = all.map((r, i) => X.u01(7, i, 3, 1));
console.log(`\n${all.length} decisions, ${tot} changed fates in all. A selector that sends the top share of decisions to a costlier mind catches this share of what was at stake:`);
console.log('  selector                              rank corr.   top 5 %   top 10 %   top 25 %');
for (const [nm, sc] of [['the scaffold\'s: margin x log(1 + reach)', sel], ['log(1 + reach) alone', reach], ['by kind (bridge, steward, passenger)', byKind], ['at random', rnd], ['the answer itself (best possible)', worth]]) {
  console.log('  ' + nm.padEnd(38) + corr(rank(sc), rank(worth)).toFixed(2).padStart(8) + (cap(sc, 0.05) * 100).toFixed(0).padStart(9) + ' %' + (cap(sc, 0.10) * 100).toFixed(0).padStart(9) + ' %' + (cap(sc, 0.25) * 100).toFixed(0).padStart(9) + ' %');
}
const top = all.slice().sort((a, b) => b.worth - a.worth).slice(0, 8);
console.log('\nthe eight decisions worth most:');
for (const r of top) console.log(`  ${r.scen.padEnd(6)} ${r.kind.padEnd(15)} at ${((r.t - S.T0) / 60).toFixed(1).padStart(6)} min   worth ${String(r.worth).padStart(5)}   reach ${String(r.reach).padStart(5)}   score ${r.score.toFixed(2)}`);
