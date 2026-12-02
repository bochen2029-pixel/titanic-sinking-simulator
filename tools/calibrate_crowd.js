// calibrate_crowd.js: the people at the boats against the record, boat by boat (docs/DESIGN_minds_at_scale_v15_2026-12-01.md).
// The record is the boats reader's own table (core/readers/people.js, BOATS[i].rec: when each boat was lowered, minutes
// after the touch, and how many were in her; its sources are there): eighteen boats lowered, 671 people.
// What is fitted: the people's law for stepping forward to a boat (crowd/crowd.js, boardRate): its base, the weight of her
// slope and where the slope begins to persuade and has its full weight, the weight of having seen the water and of a boat
// already gone. Everything else is the fitted bridge (crowd/designer.js, FIT1912) and the boats reader's own mechanics.
// The night: the 1912 watch on its recorded orders, the people's seeds given (the dice differ, the ship does not).
//   node tools/calibrate_crowd.js                 the search, from FIT1912 as it stands (about a quarter of an hour)
//   node tools/calibrate_crowd.js --check         no search: the cost of FIT1912 as it stands, boat by boat
//   node tools/calibrate_crowd.js --seeds 1912,7,42,11
//   node tools/calibrate_crowd.js --from boardBase=-11,boardSlope=5     begin the search (or the check) elsewhere
// It writes nothing: the numbers it prints go into crowd/designer.js's FIT1912 by hand, with this table in the commit.
'use strict';
const S = require('./crowd_scenarios.js'), X = S.X, PB = S.PB;
const args = process.argv.slice(2), check = args.includes('--check');
const seeds = (args.includes('--seeds') ? args[args.indexOf('--seeds') + 1] : '1912,7,42').split(',').map(Number);
const w = S.watch('night1912'), tT = w.tHole, REC = PB.BOATS.map((b, i) => ({ i, id: b.id, cap: b.cap, T: b.rec.T, n: b.rec.n })).filter(r => r.T !== null && r.n !== undefined).sort((a, b) => a.T - b.T);
const TOTAL = REC.reduce((s, r) => s + r.n, 0), endMin = (w.W.founderK * X.DT - tT) / 60;
const KEYS = ['boardBase', 'boardSlope', 'boardFrom', 'boardFull', 'boardSeen', 'boardGone'];
const STEP = { boardBase: 1, boardSlope: 1.5, boardFrom: 0.5, boardFull: 0.5, boardSeen: 0.75, boardGone: 0.5 };
const ok = (p) => p.boardFull >= p.boardFrom + 0.2 && p.boardFrom >= 1 && p.boardSlope >= 0 && p.boardSeen >= 0 && p.boardGone >= 0;
function night(seed, p) {
  const pop = X.population(w.G, seed, S.POP1912), st = X.create(w.G, w.W, pop, S.fitted({ boats: PB, P: Object.assign({}, S.FIT1912, p) }));
  X.run(st, w.W.tEnd + X.DT);
  const boats = REC.map(r => { const b = st.boats.boats[r.i]; return { id: r.id, T: b.tLower >= 0 ? (b.tLower - tT) / 60 : null, n: b.n }; });
  return { boats, total: X.counts(st).boats, uncover: (st.boats.uncoverT - tT) / 60, order: (st.bridge.abandon - tT) / 60 };
}
// the cost: each boat's time within 10 min and her load within 10 people count as one each; the total within 40
function cost(p) {
  let J = 0; const runs = seeds.map(s => night(s, p));
  for (const r of runs) {
    let j = 0; r.boats.forEach((b, k) => { const dT = ((b.T === null ? endMin : b.T) - REC[k].T) / 10, dn = (b.n - REC[k].n) / 10; j += dT * dT + dn * dn; });
    J += j / REC.length + ((r.total - TOTAL) / 40) ** 2;
  }
  return { J: J / seeds.length, runs };
}
const show = (p) => KEYS.map(k => k + ' ' + (+p[k].toFixed(5))).join(', ');
function table(p, c) {
  console.log('  boat  places | the record: lowered  aboard | ' + seeds.map(s => ('seed ' + s).padStart(14)).join(' |'));
  REC.forEach((r, k) => console.log('  ' + r.id.padEnd(6) + String(r.cap).padStart(6) + ' |' + String(r.T).padStart(20) + String(r.n).padStart(8) + ' | ' + c.runs.map(x => ((x.boats[k].T === null ? '-' : x.boats[k].T.toFixed(0)).padStart(7) + String(x.boats[k].n).padStart(7))).join(' |')));
  const six = (f) => REC.slice(0, 6).reduce((s, r, k) => s + f(r, k), 0), late = REC.map((r, k) => [r, k]).filter(([r]) => r.T >= 100 && r.cap >= 65);
  const lateRec = late.reduce((s, [r]) => s + r.n, 0), lateCap = late.reduce((s, [r]) => s + r.cap, 0);
  console.log('  the first six boats: the record ' + six(r => r.n) + ' of ' + six(r => r.cap) + ' places; ' + c.runs.map(x => six((r, k) => x.boats[k].n)).join(', '));
  console.log('  the ' + late.length + ' lifeboats from T+100 on: the record ' + lateRec + ' of ' + lateCap + '; ' + c.runs.map(x => late.reduce((s, [, k]) => s + x.boats[k].n, 0)).join(', '));
  console.log('  in boats in all: the record ' + TOTAL + '; ' + c.runs.map(x => x.total).join(', ') + '.  The first boat lowered: the record ' + REC[0].T + '; ' + c.runs.map(x => Math.min(...x.boats.filter(b => b.T !== null).map(b => b.T)).toFixed(0)).join(', '));
  const rms = (f) => c.runs.map(x => Math.sqrt(x.boats.reduce((s, b, k) => s + f(b, k) ** 2, 0) / REC.length).toFixed(1)).join(', ');
  console.log('  rms error by seed: time ' + rms((b, k) => (b.T === null ? endMin : b.T) - REC[k].T) + ' min; load ' + rms((b, k) => b.n - REC[k].n) + ' people.  The bridge: uncovered ' + c.runs.map(x => x.uncover.toFixed(1)).join(', ') + '; to the boats ' + c.runs.map(x => x.order.toFixed(1)).join(', '));
}

let p = {}; for (const k of KEYS) p[k] = S.FIT1912[k] !== undefined ? S.FIT1912[k] : X.P[k];
if (args.includes('--from')) for (const kv of args[args.indexOf('--from') + 1].split(',')) { const [k, v] = kv.split('='); if (!KEYS.includes(k)) throw new Error('not a fitted number: ' + k); p[k] = +v; }
let best = cost(p);
console.log(`the people at the boats against the record (${REC.length} boats lowered, ${TOTAL} people): the 1912 watch, seeds ${seeds.join(', ')}`);
console.log(`start: ${show(p)}; cost ${best.J.toFixed(3)}`); table(p, best);
if (!check) {
  const step = Object.assign({}, STEP); let evals = 1; const t0 = Date.now();
  for (let sweep = 1; sweep <= 7; sweep++) {
    let moved = false;
    for (const k of KEYS) for (const dir of [1, -1]) {
      const q = Object.assign({}, p); q[k] += dir * step[k]; if (!ok(q)) continue;
      const c = cost(q); evals++;
      if (c.J < best.J - 1e-9) { p = q; best = c; moved = true; break; }
    }
    console.log(`sweep ${sweep}: cost ${best.J.toFixed(3)} at ${show(p)} (${evals} nights x ${seeds.length} seeds, ${((Date.now() - t0) / 60000).toFixed(1)} min)`);
    if (!moved) for (const k of KEYS) step[k] /= 2;
  }
  console.log(`\nfound: ${show(p)}; cost ${best.J.toFixed(3)}`); table(p, best);
}
