// e132 (2026-12-01): the crowd's mind: a table, a fitted formula, or a small network? For docs/DESIGN_minds_at_scale_v4_2026-12-01.md.
// e127 counted how many situations a table would need; it did not ask whether a night run off the table is the same
// night. Here a costly teacher is stood in for by the engine's own law (crowd/crowd.js, netRates: five inputs, three
// rates), which each student may question a set number of times, on damages other than the one it is then run on:
//   coarse table    one question per coarse situation (seatKey, coarse), the answer serving everyone who stands in it
//   fine table      one question per fine situation, backing off to the coarse answer, then to the mean answer
//   formula         ln(rate) linear in the five inputs, fitted to N answers (18 numbers)
//   network         5 inputs, 12 hidden (tanh), 3 outputs (111 weights), fitted to N answers
// Each student then sits in every passenger's seat for a whole night on a damage it never saw (opts.law), the same dice,
// with the boats. Scored: people whose fate differs from the teacher's night, beside what redrawing the passengers' dice
// alone changes (the floor: below it a student cannot be told from the teacher by any one person's night).
//   node docs/research/experiments/e132_the_crowds_mind_table_formula_network.js
// It writes nothing. Output of 2026-12-01: results_2026-12-01/e132_the_crowds_mind_table_formula_network.txt
'use strict';
const path = require('path');
const S = require(path.join(__dirname, '..', '..', '..', 'tools', 'crowd_scenarios.js')), X = S.X;
const all = ['stern', 'bow', 'port1', 'mid4', 'fast', 'mid'], held = ['bow', 'stern', 'port1'], seed = 1912;
const worlds = {}; for (const n of all) worlds[n] = S.world(n, { tEnd: 3 * 3600 });
const night = (w, o) => { const pop = X.population(w.G, seed, {}); const st = X.create(w.G, w.W, pop, Object.assign({ boats: S.PB }, o || {})); X.run(st, w.W.tEnd + X.DT); return st; };
const ln3 = (r) => [Math.log(r[0]), Math.log(r[1]), Math.log(r[2])];

// ---- the teacher's nights, watched: every question the law was asked, with the asker's situation keys (1 in 16 kept)
const seen = {}; let asked = 0;
for (const n of all) {
  const rows = []; let c = 0;
  night(worlds[n], { law: (x, rates, st, i) => { X.netRates(x, rates); asked++; if (X.u01(7, c++, i, 1) < 1 / 16) rows.push({ x: x.slice(), y: ln3(rates), kc: X.seatKey(st, i, true), kf: X.seatKey(st, i, false) }); } });
  seen[n] = rows;
}
console.log(`the teacher (the engine's own law) was asked ${asked} times on ${all.length} nights; one in sixteen kept: ${all.map(n => n + ' ' + seen[n].length).join(', ')}`);

// ---- the students
const D = 5, K = 3;
function fitLinear(tr) {
  const w = new Float64Array(K * (D + 1));
  for (let it = 0; it < 6000; it++) { const g = new Float64Array(K * (D + 1)); for (const r of tr) for (let k = 0; k < K; k++) { let p = w[k * (D + 1) + D]; for (let j = 0; j < D; j++) p += w[k * (D + 1) + j] * r.xs[j]; const e = p - r.y[k]; for (let j = 0; j < D; j++) g[k * (D + 1) + j] += e * r.xs[j]; g[k * (D + 1) + D] += e; } for (let q = 0; q < w.length; q++) w[q] -= 0.05 * g[q] / tr.length; }
  return (xs, out) => { for (let k = 0; k < K; k++) { let p = w[k * (D + 1) + D]; for (let j = 0; j < D; j++) p += w[k * (D + 1) + j] * xs[j]; out[k] = p; } };
}
function fitNet(tr, sd) {
  const H = 12, W1 = new Float64Array(H * D), b1 = new Float64Array(H), W2 = new Float64Array(K * H), b2 = new Float64Array(K);
  for (let q = 0; q < H * D; q++) W1[q] = (X.u01(sd, q, 1, 1) - 0.5); for (let q = 0; q < K * H; q++) W2[q] = (X.u01(sd, q, 2, 2) - 0.5) * 0.6;
  const mean = [0, 0, 0]; for (const r of tr) for (let k = 0; k < K; k++) mean[k] += r.y[k] / tr.length; for (let k = 0; k < K; k++) b2[k] = mean[k];
  const m = { W1: new Float64Array(H * D), b1: new Float64Array(H), W2: new Float64Array(K * H), b2: new Float64Array(K) }, v = { W1: new Float64Array(H * D), b1: new Float64Array(H), W2: new Float64Array(K * H), b2: new Float64Array(K) };
  const hid = new Float64Array(H), e = new Float64Array(K), lr = 0.01, B1 = 0.9, B2 = 0.999;
  for (let it = 1; it <= 4000; it++) {                // Adam, full batch
    const g = { W1: new Float64Array(H * D), b1: new Float64Array(H), W2: new Float64Array(K * H), b2: new Float64Array(K) };
    for (const r of tr) {
      for (let h = 0; h < H; h++) { let s = b1[h]; for (let j = 0; j < D; j++) s += W1[h * D + j] * r.xs[j]; hid[h] = Math.tanh(s); }
      for (let k = 0; k < K; k++) { let p = b2[k]; for (let h = 0; h < H; h++) p += W2[k * H + h] * hid[h]; e[k] = p - r.y[k]; g.b2[k] += e[k]; for (let h = 0; h < H; h++) g.W2[k * H + h] += e[k] * hid[h]; }
      for (let h = 0; h < H; h++) { let dh = 0; for (let k = 0; k < K; k++) dh += e[k] * W2[k * H + h]; dh *= 1 - hid[h] * hid[h]; g.b1[h] += dh; for (let j = 0; j < D; j++) g.W1[h * D + j] += dh * r.xs[j]; }
    }
    const P = { W1, b1, W2, b2 };
    for (const nm of ['W1', 'b1', 'W2', 'b2']) for (let q = 0; q < P[nm].length; q++) { const gq = g[nm][q] / tr.length; m[nm][q] = B1 * m[nm][q] + (1 - B1) * gq; v[nm][q] = B2 * v[nm][q] + (1 - B2) * gq * gq; P[nm][q] -= lr * (m[nm][q] / (1 - Math.pow(B1, it))) / (Math.sqrt(v[nm][q] / (1 - Math.pow(B2, it))) + 1e-8); }
  }
  return (xs, out) => { for (let h = 0; h < H; h++) { let s = b1[h]; for (let j = 0; j < D; j++) s += W1[h * D + j] * xs[j]; hid[h] = Math.tanh(s); } for (let k = 0; k < K; k++) { let p = b2[k]; for (let h = 0; h < H; h++) p += W2[k * H + h] * hid[h]; out[k] = p; } };
}
const SC = [4, 1, 1, 1, 1];                         // the inputs' scales: alarm 0..4, the rest about 0..1
const scale = (x) => x.map((v, j) => v / SC[j]);

const fmt = (v, n) => String(v).padStart(n);
console.log('\neach student run for a whole night in every passenger\'s seat, on a damage it was never asked about; fates changed of 2,201 against the teacher\'s night (and the change in those who leave in boats)');
console.log('  student               questions' + held.map(h => (h + ': fates').padStart(15) + 'boats'.padStart(7) + 'rate err'.padStart(10)).join(''));
const lines = {}, order = [];
const put = (nm, q, h, cell) => { const k = nm + '|' + q; if (!lines[k]) { lines[k] = { nm, q: {}, cells: {} }; order.push(k); } lines[k].q[h] = q; lines[k].cells[h] = cell; };
for (const h of held) {
  const w = worlds[h], train = [].concat(...all.filter(n => n !== h).map(n => seen[n])), test = seen[h];
  const base = night(w), f0 = X.fates(base), nb = X.counts(base).boats;
  const score = (law) => {                          // law(x, out): natural logs of the three rates
    const out = [0, 0, 0]; let err = 0;
    for (const r of test) { law(r.x, out, r.kc, r.kf); err += (Math.abs(out[0] - r.y[0]) + Math.abs(out[1] - r.y[1]) + Math.abs(out[2] - r.y[2])) / 3; }
    const st = night(w, { law: (x, rates, s, i) => { law(x, out, null, null, s, i); rates[0] = Math.exp(out[0]); rates[1] = Math.exp(out[1]); rates[2] = Math.exp(out[2]); } });
    return fmt(X.differ(f0, X.fates(st), 300), 15) + fmt((X.counts(st).boats - nb >= 0 ? '+' : '') + (X.counts(st).boats - nb), 7) + fmt((err / test.length).toFixed(2), 10);
  };
  // the floor: the teacher itself, the passengers' dice redrawn
  { const st = night(w, { seeds: { pax: 77 } }); put('the teacher, passengers\' dice redrawn', '-', h, fmt(X.differ(f0, X.fates(st), 300), 15) + fmt((X.counts(st).boats - nb >= 0 ? '+' : '') + (X.counts(st).boats - nb), 7) + fmt('0.00', 10)); }
  // tables: one question at each key's first member
  const tc = new Map(), tf = new Map(), mean = [0, 0, 0];
  for (const r of train) { if (!tc.has(r.kc)) tc.set(r.kc, r.y); if (!tf.has(r.kf)) tf.set(r.kf, r.y); for (let k = 0; k < 3; k++) mean[k] += r.y[k] / train.length; }
  const look = (tab, key) => tab.get(key);
  put('coarse table', 'one a key', h, score((x, out, kc, kf, s, i) => { const y = look(tc, kc || X.seatKey(s, i, true)) || mean; out[0] = y[0]; out[1] = y[1]; out[2] = y[2]; })); lines['coarse table|one a key'].q[h] = tc.size;
  put('fine table, backing off', 'one a key', h, score((x, out, kc, kf, s, i) => { const y = look(tf, kf || X.seatKey(s, i, false)) || look(tc, kc || X.seatKey(s, i, true)) || mean; out[0] = y[0]; out[1] = y[1]; out[2] = y[2]; })); lines['fine table, backing off|one a key'].q[h] = tf.size;
  // fitted students at set budgets: the first N of a fixed shuffle of the teacher's answers
  const sh = train.map((r, q) => [X.u01(11, q, 3, 3), r]).sort((a, b) => a[0] - b[0]).map(p => ({ xs: scale(p[1].x), y: p[1].y }));
  for (const N of [30, 100, 300, 1000, 3000]) {
    const tr = sh.slice(0, N), lin = fitLinear(tr), net = fitNet(tr, 5);
    put('formula (18 numbers)', N, h, score((x, out) => lin(scale(x), out)));
    put('network (111 weights)', N, h, score((x, out) => net(scale(x), out)));
  }
}
for (const k of order) { const L = lines[k], q = held.map(h => L.q[h]); console.log('  ' + L.nm.padEnd(38).slice(0, 22 + 16).padEnd(38).slice(0, 22) + fmt(q.every(v => v === q[0]) ? q[0] : q.join('/'), 20 - (L.nm.length > 22 ? 0 : 0)) + held.map(h => L.cells[h]).join('') + (L.nm.length > 22 ? '   (' + L.nm + ')' : '')); }
console.log('\nrate err: mean absolute error in ln(rate) over the held-out night\'s questions (0.69 is a factor of two)');
