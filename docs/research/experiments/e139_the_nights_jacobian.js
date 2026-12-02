// e139 (2026-12-01): the night's Jacobian. For docs/DESIGN_minds_at_scale_v10_2026-12-01.md (v6 section 4; the plan's
// section 6). One column for every pivotal decision of a night, turned the other way on the same dice; one row for every
// person; an entry is the change in "left her in a boat" (+1, -1 or 0). Its singular values say how many independent ways
// the decisions of a night can move its people: the number of live minds a night is worth.
//   part 1: three nights (the 1912 damage and six large holes as punched-hole nights, the 1912 watch), every decision turned
//   part 2: the same matrix against the dice: the passengers' chances drawn again, as columns of their own
//   part 3: the one decision that is a time: the 1912 orders with the first of them sooner or later (the conn; each column
//           records the watch again)
//   node docs/research/experiments/e139_the_nights_jacobian.js [most personal decisions per kind per night, default all]
// It writes nothing. Output of 2026-12-01: results_2026-12-01/e139_the_nights_jacobian.txt
'use strict';
const path = require('path');
const tools = path.join(__dirname, '..', '..', '..', 'tools');
const S = require(path.join(tools, 'crowd_scenarios.js')), X = S.X, N = require(path.join(__dirname, '..', '..', '..', 'core', 'night.js'));
const { orders1912, DELAY_1912 } = require(path.join(tools, 'crowd_personas.js'));
const CAP = +(process.argv[2] || 1e9), seed = 1912;
const run = (w, o) => { const pop = X.population(w.G, seed, {}), st = X.create(w.G, w.W, pop, Object.assign({ boats: S.PB }, o || {})); X.run(st, w.W.tEnd + X.DT); return st; };
const inBoat = (st) => { const b = new Int8Array(st.N); for (let i = 0; i < st.N; i++) b[i] = st.status[i] === 3 ? 1 : 0; return b; };
const col = (a, b) => { const c = new Int8Array(a.length); for (let i = 0; i < a.length; i++) c[i] = b[i] - a[i]; return c; };
const sq = (c) => { let s = 0; for (let i = 0; i < c.length; i++) s += c[i] * c[i]; return s; }, net = (c) => { let s = 0; for (let i = 0; i < c.length; i++) s += c[i]; return s; };
const pad = (s, n) => String(s).padEnd(n), lpad = (s, n) => String(s).padStart(n);

// the eigenvalues of a symmetric matrix by Jacobi's rotations (plain arithmetic; D is a few hundred at most)
function eig(A) {
  const n = A.length, a = A.map(r => Float64Array.from(r));
  for (let sweep = 0; sweep < 60; sweep++) {
    let off = 0; for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) off += a[p][q] * a[p][q];
    if (off < 1e-18) break;
    for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) {
      if (Math.abs(a[p][q]) < 1e-300) continue;
      const th = (a[q][q] - a[p][p]) / (2 * a[p][q]), t = Math.sign(th || 1) / (Math.abs(th) + Math.sqrt(th * th + 1)), c = 1 / Math.sqrt(t * t + 1), s = t * c;
      for (let k = 0; k < n; k++) { const x = a[k][p], y = a[k][q]; a[k][p] = c * x - s * y; a[k][q] = s * x + c * y; }
      for (let k = 0; k < n; k++) { const x = a[p][k], y = a[q][k]; a[p][k] = c * x - s * y; a[q][k] = s * x + c * y; }
    }
  }
  return a.map((r, i) => Math.max(0, r[i])).sort((x, y) => y - x);
}
// what a set of columns says: the total moved, how few columns hold it, and how few directions
function spectrum(cols) {
  const D = cols.length, G = []; for (let p = 0; p < D; p++) { G.push(new Float64Array(D)); for (let q = 0; q <= p; q++) { let s = 0; const a = cols[p], b = cols[q]; for (let i = 0; i < a.length; i++) s += a[i] * b[i]; G[p][q] = s; G[q][p] = s; } }
  const ev = eig(G), tot = ev.reduce((s, x) => s + x, 0), s4 = ev.reduce((s, x) => s + x * x, 0);
  const need = (arr, share) => { let c = 0; for (let i = 0; i < arr.length; i++) { c += arr[i]; if (c >= share * tot - 1e-9) return i + 1; } return arr.length; };
  const norms = cols.map(sq).sort((x, y) => y - x);
  return { D, tot, sv: ev.map(Math.sqrt), dirs90: tot ? need(ev, 0.9) : 0, dirs99: tot ? need(ev, 0.99) : 0, pr: s4 ? tot * tot / s4 : 0, cols90: tot ? need(norms, 0.9) : 0, cols99: tot ? need(norms, 0.99) : 0, dead: norms.filter(x => x === 0).length };
}

const LABEL = { 'bridge:call': 'the bridge: call the passengers', 'bridge:abandon': 'the bridge: to the boats', duty: 'a steward: report or rouse', leave: 'a passenger: leave without them', part: 'a woman: board or stay with him' };
const nights = [['the 1912 damage, punched', () => S.world('bow')], ['six large holes amidships', () => S.world('fast')], ['the watch of 14 April 1912', () => S.watch('night1912')]];
console.log('The night\'s Jacobian: every pivotal decision turned once, the same dice (seed ' + seed + '); an entry is the change in "left her in a boat".\n');
for (const [name, make] of nights) {
  const t0 = Date.now(), w = make(), base = run(w), b0 = inBoat(base), ds = base.decisions, byKind = {};
  for (const d of ds) (byKind[d.kind] = byKind[d.kind] || []).push(d);
  const picked = []; for (const k of Object.keys(byKind)) picked.push(...(k.startsWith('bridge') ? byKind[k] : byKind[k].slice().sort((a, b) => X.u01(seed, a.i, 5, 9) - X.u01(seed, b.i, 5, 9)).slice(0, CAP)));
  const cols = [], meta = [];
  for (const d of picked) { const ov = {}; ov[d.key] = 1 - d.choice; const c = col(b0, inBoat(run(w, { overrides: ov }))); cols.push(c); meta.push({ kind: d.kind, t: d.t, moved: sq(c), net: net(c) }); }
  const sp = spectrum(cols);
  console.log(`${name}: ${X.counts(base).boats} leave in boats; ${ds.length} pivotal decisions, ${picked.length} turned (${((Date.now() - t0) / 1000).toFixed(0)} s)`);
  console.log('  kind                                   n   moves nobody   moved: median    max    share of all that moved');
  for (const k of Object.keys(LABEL)) { const v = meta.filter(m => m.kind === k); if (!v.length) continue; const m = v.map(r => r.moved).sort((a, b) => a - b), s = m.reduce((x, y) => x + y, 0); console.log('  ' + pad(LABEL[k], 36) + lpad(v.length, 4) + lpad((100 * m.filter(x => x === 0).length / m.length).toFixed(0) + ' %', 14) + lpad(m[m.length >> 1], 16) + lpad(m[m.length - 1], 7) + lpad((100 * s / (sp.tot || 1)).toFixed(1) + ' %', 14)); }
  console.log(`  fates moved, summed over all columns: ${sp.tot.toFixed(0)}; columns that move nobody: ${sp.dead} of ${sp.D}`);
  console.log(`  columns holding 90 % of it: ${sp.cols90}; 99 %: ${sp.cols99}`);
  console.log(`  independent directions holding 90 % of it: ${sp.dirs90}; 99 %: ${sp.dirs99}; participation ratio ${sp.pr.toFixed(1)}`);
  console.log('  the largest singular values: ' + sp.sv.slice(0, 10).map(x => x.toFixed(1)).join('  '));
  const top = meta.map((m, j) => Object.assign({ j }, m)).sort((a, b) => b.moved - a.moved).slice(0, 6);
  console.log('  the six largest columns: ' + top.map(m => `${LABEL[m.kind]} at ${(m.t / 60).toFixed(1)} min (moved ${m.moved}, net ${m.net >= 0 ? '+' : ''}${m.net})`).join('; '));
  // part 2: the dice. The passengers' chances drawn again, six times: how many fates the dice alone move, and in how many directions
  const dice = []; for (let r = 1; r <= 6; r++) dice.push(col(b0, inBoat(run(w, { seeds: { pax: 7000 + r } }))));
  const sd = spectrum(dice), both = spectrum(cols.concat(dice));
  console.log(`  against the dice: six redraws of the passengers' chances move ${dice.map(sq).join(', ')} fates each, in ${sd.dirs90} directions of 6 (participation ${sd.pr.toFixed(1)});`);
  console.log(`    decisions and dice together: ${both.dirs90} directions hold 90 % (the decisions alone ${sp.dirs90})\n`);
}

// part 3: the decision that is a time
console.log('The decision that is a time: the 1912 orders from the people\'s bridge, the first of them (her head to port) sooner or later after the lookout\'s call.');
console.log('Each row lives the watch again (the conn). 20.5 s is the model\'s own 1912 watch.\n');
console.log(pad('the order after', 16) + '| ' + pad('what the ice did', 110) + '| ' + pad('the ship', 30) + '| in boats   lost   moved against 20.5 s');
const live = (d) => { const w = S.live('ice'), st = run(w, S.conn(w, { bridgeMind: orders1912(d) })); return { w, st }; };
const ref = live(DELAY_1912), r0 = inBoat(ref.st);
for (const d of [0, 5, 10, 14, 17, 19, 20.5, 22, 24, 27, 31, 36]) {
  const g = d === DELAY_1912 ? ref : live(d), nt = g.w.sim.night, c = X.counts(g.st), end = g.w.W.founderK >= 0;
  console.log(pad(d.toFixed(1) + ' s', 16) + '| ' + pad(N.verdict(g.w.sim).slice(0, 108), 110) + '| ' + pad(end ? 'breaks at ' + ((g.w.W.founderK * X.DT - nt.tTouch) / 60).toFixed(1) + ' min' : 'afloat four hours on', 30) + '| ' + lpad(c.boats, 8) + lpad(c.down + c.lost, 7) + lpad(sq(col(r0, inBoat(g.st))), 8));
}
