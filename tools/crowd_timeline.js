// crowd_timeline.js: the people's night on a watch against the record's times, for fitting the time scale
// (docs/DESIGN_minds_at_scale_v13_2026-12-01.md). One line a seed: when the bridge knew of each compartment, when it gave
// each order, when the boats went, how many stood on the boat deck at T+20, 40, 60, 90, and who left.
//   node tools/crowd_timeline.js [watch, default night1912] [seeds, default 1912,7,11,23] [P as name=value,name=value] [designer | fitted: the designer and S.FIT1912]
// The record (core/readers/people.js, its sources there): the order to uncover T+20 [read]; the call to the boats T+45
// [derived]; the first boat away T+66.5 (that reader's fit on the 1912 orders); the last about T+145.
'use strict';
const S = require('./crowd_scenarios.js'), X = S.X;
const name = process.argv[2] || 'night1912', seeds = (process.argv[3] || '1912,7,11,23').split(',').map(Number), Pm = Object.fromEntries((process.argv[4] || '').split(',').filter(Boolean).map(s => s.split('=')).map(([k, v]) => [k, +v])), fit = process.argv[5] === 'fitted', des = fit || process.argv[5] === 'designer'; if (fit) Object.assign(Pm, S.FIT1912, Pm);
const RECORD = { uncover: 20, boats: 45, first: 66.5, last: 145 };
const w = S.watch(name), tT = w.tHole, min = (t) => (t < 0 || t === undefined || t === null ? '  never' : ((t - tT) / 60).toFixed(1).padStart(7));
function timeline(seed, P, designer) {
  const pop = X.population(w.G, seed, {}), st = X.create(w.G, w.W, pop, Object.assign({ boats: S.PB, P: P || {} }, designer ? { designer: S.designer } : {}));
  const marks = [20, 40, 60, 90].map(m => tT + m * 60), up = [], asleep = [], paxUp = []; let mi = 0;
  const pax = (s) => { let n = 0; for (let i = 0; i < s.N; i++) if (!s.status[i] && s.pop.role[i] <= 2 && s.intent[i] === X.INT.DONE) n++; return n; };
  while (st.k * X.DT <= w.W.tEnd + X.DT) { X.step(st); if (mi < marks.length && st.t >= marks[mi]) { const c = X.counts(st); up.push(c.up); asleep.push(c.asleep); paxUp.push(pax(st)); mi++; } }
  // the visits: who came up, who went below again, who turned in again; and when the order to get up reached the passengers
  const n = (kind, f) => st.events.filter(e => e.kind === kind && (!f || f(e))).length, isPax = (e) => e.i >= 0 && pop.role[e.i] <= 2;
  const firstUp = new Set(), again = { n: 0 }; for (const e of st.events) if (e.kind === 'on the boat deck' && isPax(e)) { if (firstUp.has(e.i)) again.n++; else firstUp.add(e.i); }
  const got = st.events.filter(e => e.kind === 'gets the order' && isPax(e)).map(e => (e.t - tT) / 60).sort((a, b) => a - b), q = (p) => (got.length ? got[Math.min(got.length - 1, Math.floor(p * got.length))] : NaN);
  const visits = { came: firstUp.size, again: again.n, below: n('goes below again', isPax), turnedIn: n('turns in again', isPax), told: n('is told it is nothing'), order: [q(0.1), q(0.5), q(0.9)], ordered: got.length };
  const B = st.bridge, low = st.boats.boats.map(x => x.tLower).filter(t => t >= 0).sort((a, b) => a - b);
  const known = Array.from(B.known).map((t, z) => (t >= 0 ? z + '@' + ((t - tT) / 60).toFixed(0) : null)).filter(Boolean).join(' ');
  const tb = []; for (let i = 0; i < st.N; i++) if (st.status[i] === 3 && st.tBoat[i] >= 0) tb.push(st.tBoat[i]); tb.sort((a, b) => a - b);
  return { st, B, known, up, asleep, paxUp, visits, firstIn: tb.length ? tb[0] : -1, lastIn: tb.length ? tb[tb.length - 1] : -1, c: X.counts(st), uncover: st.boats.uncoverT, firstLow: low.length ? low[0] : -1, lastLow: low.length ? low[low.length - 1] : -1, lowered: low.length };
}
if (require.main === module) {
  console.log(`${w.title}: the touch at ${tT.toFixed(1)} s; she is handed to her fall ${((w.W.founderK * X.DT - tT) / 60).toFixed(1)} min after it. P = ${JSON.stringify(Pm)}${des ? ', the designer aboard' : ''}`);
  console.log(`the record: uncover T+${RECORD.uncover}, to the boats T+${RECORD.boats}, the first boat T+${RECORD.first}, the last about T+${RECORD.last}\n`);
  console.log('  seed   master   hands    call uncover   boats  first in a boat  last   lowered: first   last  n   on the boat deck at T+20/40/60/90   asleep at T+20   in boats   compartments known to the bridge (zone@min)');
  for (const seed of seeds) {
    const r = timeline(seed, Pm, des), B = r.B;
    console.log('  ' + String(seed).padStart(4) + min(B.master) + min(B.hands) + min(B.call) + min(r.uncover) + min(B.abandon) + min(r.firstIn).padStart(12) + min(r.lastIn).padStart(11) + min(r.firstLow).padStart(12) + min(r.lastLow).padStart(9) + String(r.lowered).padStart(4) + ('   ' + r.up.join(' / ')).padEnd(38) + String(r.asleep[0]).padStart(8) + String(r.c.boats).padStart(14) + '   ' + r.known);
    const v = r.visits; console.log('        passengers on the boat deck at T+20/40/60/90: ' + r.paxUp.join(' / ') + '; came up ' + v.came + ', went below again ' + v.below + ', came up again ' + v.again + ', turned in again ' + v.turnedIn + ', told it is nothing ' + v.told + '; asleep at T+20/40: ' + r.asleep[0] + ' / ' + r.asleep[1] + '; the order reached ' + v.ordered + ' passengers, a tenth by ' + v.order[0].toFixed(0) + ' min, half by ' + v.order[1].toFixed(0) + ', nine tenths by ' + v.order[2].toFixed(0));
  }
}
module.exports = { timeline, RECORD, w };
