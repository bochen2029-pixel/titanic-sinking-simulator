// e130 (2026-12-01): a small network, or a formula? For docs/DESIGN_minds_at_scale_v4_2026-12-01.md.
// The job: at the moment of a pivotal decision, from what the engine knows then, rank decisions by what they are worth
// (the people whose fate changes if it alone is turned), so that the few costly minds go where they matter. Labels are
// made as in e125: one rerun, one label. Four rankers are scored on damages they never saw (each damage held out in turn):
//   by kind      three numbers: the mean worth of each kind of decision on the other damages
//   formula      kind's mean x log(1 + reach)                                   (reach: who the decision gates news to)
//   linear       a ridge regression on eleven features
//   network      eleven inputs, eight hidden units, one output (105 weights), trained by gradient descent
//   node docs/research/experiments/e130_selector_network_or_formula.js [leave decisions per night, default 20]
// It writes nothing. Output of 2026-12-01: results_2026-12-01/e130_selector_network_or_formula.txt
'use strict';
const path = require('path');
const S = require(path.join(__dirname, '..', '..', '..', 'tools', 'crowd_scenarios.js')), X = S.X;
const PER = +(process.argv[2] || 20), scen = ['stern', 'bow', 'mid', 'port1', 'fast', 'mid4'], seeds = [1912, 7, 31];
const rows = []; const t0 = Date.now();
for (const name of scen) {
  const w = S.world(name, { tEnd: 2 * 3600 });
  for (const seed of seeds) {
    const pop = X.population(w.G, seed, {}), base = X.create(w.G, w.W, pop, {}); X.run(base, w.W.tEnd);
    const f0 = X.fates(base), ds = base.decisions.filter(d => d.kind !== 'bridge:abandon');
    const leave = ds.filter(d => d.kind === 'leave').sort((a, b) => X.u01(seed, a.i, 5, 9) - X.u01(seed, b.i, 5, 9)).slice(0, PER);
    for (const d of ds.filter(d => d.kind !== 'leave').concat(leave)) {
      const ov = {}; ov[d.key] = 1 - d.choice; const st = X.create(w.G, w.W, pop, { overrides: ov }); X.run(st, w.W.tEnd);
      const F = d.feats, k = d.kind === 'bridge:call' ? 0 : d.kind === 'duty' ? 1 : 2;
      rows.push({ scen: name, kind: k, worth: X.differ(f0, X.fates(st), 300), reach: F.reach || 0,
        x: [k === 0 ? 1 : 0, k === 1 ? 1 : 0, k === 2 ? 1 : 0, Math.log(1 + (F.reach || 0)), Math.log(1 + (F.sleepers || 0)), F.unknown || 0, (F.S || 0) / 4, (F.tilt || 0) / 10, (F.A || 0) / 4, F.water || 0, 1 - Math.abs(d.probs[0] - d.probs[1])] });
    }
  }
}
console.log(`${rows.length} decisions turned and rerun on ${scen.length} damages x ${seeds.length} sets of people, in ${((Date.now() - t0) / 1000).toFixed(0)} s; ${rows.reduce((s, r) => s + r.worth, 0)} changed fates in all; by kind: ` + ['the bridge\'s call', 'a steward\'s duty', 'leave or wait'].map((n, k) => { const v = rows.filter(r => r.kind === k); return `${n} ${v.length} (mean ${(v.reduce((s, r) => s + r.worth, 0) / (v.length || 1)).toFixed(1)})`; }).join(', '));
const y = (r) => Math.log(1 + r.worth), D = 11;
const rank = (v) => { const idx = v.map((x, i) => i).sort((a, b) => v[a] - v[b]), r = new Array(v.length); for (let i = 0; i < idx.length;) { let j = i; while (j + 1 < idx.length && v[idx[j + 1]] === v[idx[i]]) j++; for (let k = i; k <= j; k++) r[idx[k]] = 0.5 * (i + j); i = j + 1; } return r; };
const corr = (a, b) => { const n = a.length, ma = a.reduce((s, x) => s + x, 0) / n, mb = b.reduce((s, x) => s + x, 0) / n; let sab = 0, sa = 0, sb = 0; for (let i = 0; i < n; i++) { sab += (a[i] - ma) * (b[i] - mb); sa += (a[i] - ma) ** 2; sb += (b[i] - mb) ** 2; } return sa > 0 && sb > 0 ? sab / Math.sqrt(sa * sb) : 0; };
function fitLinear(tr) {                          // ridge, by gradient descent (small, plain)
  const w = new Float64Array(D + 1);
  for (let it = 0; it < 4000; it++) { const g = new Float64Array(D + 1); for (const r of tr) { let p = w[D]; for (let j = 0; j < D; j++) p += w[j] * r.x[j]; const e = p - y(r); for (let j = 0; j < D; j++) g[j] += e * r.x[j]; g[D] += e; } for (let j = 0; j <= D; j++) w[j] -= 0.02 * (g[j] / tr.length + (j < D ? 1e-3 * w[j] : 0)); }
  return (r) => { let p = w[D]; for (let j = 0; j < D; j++) p += w[j] * r.x[j]; return p; };
}
function fitNet(tr, seed) {                       // 11 -> 8 (tanh) -> 1, full-batch gradient descent with momentum
  const H = 8, W1 = new Float64Array(H * D), b1 = new Float64Array(H), W2 = new Float64Array(H); let b2 = 0;
  for (let i = 0; i < H * D; i++) W1[i] = (X.u01(seed, i, 1, 1) - 0.5) * 0.6; for (let h = 0; h < H; h++) W2[h] = (X.u01(seed, h, 2, 2) - 0.5) * 0.6;
  const v = { W1: new Float64Array(H * D), b1: new Float64Array(H), W2: new Float64Array(H), b2: 0 }, lr = 0.03, mom = 0.9, hid = new Float64Array(H);
  for (let it = 0; it < 3000; it++) {
    const g1 = new Float64Array(H * D), gb1 = new Float64Array(H), g2 = new Float64Array(H); let gb2 = 0;
    for (const r of tr) {
      let p = b2; for (let h = 0; h < H; h++) { let s = b1[h]; for (let j = 0; j < D; j++) s += W1[h * D + j] * r.x[j]; hid[h] = Math.tanh(s); p += W2[h] * hid[h]; }
      const e = p - y(r); gb2 += e;
      for (let h = 0; h < H; h++) { g2[h] += e * hid[h]; const dh = e * W2[h] * (1 - hid[h] * hid[h]); gb1[h] += dh; for (let j = 0; j < D; j++) g1[h * D + j] += dh * r.x[j]; }
    }
    const n = tr.length;
    for (let i = 0; i < H * D; i++) { v.W1[i] = mom * v.W1[i] - lr * (g1[i] / n + 1e-3 * W1[i]); W1[i] += v.W1[i]; }
    for (let h = 0; h < H; h++) { v.b1[h] = mom * v.b1[h] - lr * gb1[h] / n; b1[h] += v.b1[h]; v.W2[h] = mom * v.W2[h] - lr * (g2[h] / n + 1e-3 * W2[h]); W2[h] += v.W2[h]; }
    v.b2 = mom * v.b2 - lr * gb2 / n; b2 += v.b2;
  }
  return (r) => { let p = b2; for (let h = 0; h < H; h++) { let s = b1[h]; for (let j = 0; j < D; j++) s += W1[h * D + j] * r.x[j]; p += W2[h] * Math.tanh(s); } return p; };
}
const score = {}; const add = (nm, te, f) => { (score[nm] = score[nm] || []).push({ s: te.map(f), w: te.map(r => r.worth) }); };   // one list a held-out damage
for (const held of scen) {
  const tr = rows.filter(r => r.scen !== held), te = rows.filter(r => r.scen === held);
  const mk = [0, 1, 2].map(k => { const v = tr.filter(r => r.kind === k); return v.length ? v.reduce((s, r) => s + r.worth, 0) / v.length : 0; });
  add('by kind (3 numbers)', te, (r) => mk[r.kind]);
  add('formula: kind x log(1 + reach)', te, (r) => mk[r.kind] * Math.log(2 + r.reach));
  add('linear (12 weights)', te, fitLinear(tr));
  const nets = [1, 2, 3].map(s => fitNet(tr, s)); add('network (105 weights), mean of 3', te, (r) => (nets[0](r) + nets[1](r) + nets[2](r)) / 3);
  add('at random', te, (r) => 0);
  add('the answer itself', te, (r) => r.worth);
}
console.log('\nscored only on damages each ranker never saw: rank correlation with the true worth, and the share of all changed fates caught by sending the top share of decisions to a costlier mind');
console.log('  ranker                               rank corr.   top 2 %   top 5 %   top 10 %   top 20 %');
// Each held-out damage is ranked on its own and the top share taken within it (a ranker's scores from two folds are not on
// one scale: pooled, as the first run of 2026-12-01 did, a leave-one-out mean is highest for the damage whose own
// decisions are worth least, and the three-number ranker read 2 % at the top 2 %). Equal scores are ordered at random,
// the share the mean of 200 such orders.
for (const nm of Object.keys(score)) {
  const folds = score[nm], tot = folds.reduce((a, F) => a + F.w.reduce((x, y) => x + y, 0), 0), T = 200;
  const cap = (p) => { let sum = 0; for (const F of folds) for (let q = 0; q < T; q++) { const idx = F.s.map((v, i) => i).sort((x, y) => F.s[y] - F.s[x] || X.u01(q, x, 9, 9) - X.u01(q, y, 9, 9)); sum += idx.slice(0, Math.max(1, Math.round(p * F.s.length))).reduce((x, i) => x + F.w[i], 0) / T; } return sum / tot; };
  const rc = folds.reduce((a, F) => a + corr(rank(F.s), rank(F.w)), 0) / folds.length;
  console.log('  ' + nm.padEnd(36) + rc.toFixed(2).padStart(8) + [0.02, 0.05, 0.10, 0.20].map(p => ((100 * cap(p)).toFixed(0) + ' %').padStart(10)).join(''));
}
