// crowd_boats.js: the people and the boats on each punched-hole night, one line a night (crowd/crowd.js with the boats
// reader's handling, core/readers/people.js). Minutes are after the holes open.
//   node tools/crowd_boats.js [seed]
'use strict';
const S = require('./crowd_scenarios.js'), X = S.X;
const seed = +(process.argv[2] || 1912), pad = (v, n) => String(v).padStart(n);
console.log('  night    she                call   to the boats  first boat  last boat  boats away  in boats  of places   women  children  men  crew    1st  2nd  3rd   below  went down  faults');
for (const name of ['none', 'mid', 'stern', 'port1', 'mid4', 'bow', 'fast']) {
  const w = S.world(name), pop = X.population(w.G, seed, {}), st = X.create(w.G, w.W, pop, { boats: w.PB });
  X.run(st, w.W.tEnd + X.DT);
  const min = (t) => (t < 0 || !(t < Infinity) ? '-' : ((t - w.tHole) / 60).toFixed(1)), Pb = st.boats, B = Pb.boats;
  const low = B.filter(b => b.tLower >= 0).map(b => b.tLower), away = B.filter(b => b.state === 'away' || b.state === 'floated');
  const n = (f) => { let k = 0; for (let i = 0; i < pop.N; i++) if (f(i)) k++; return k; }, inB = (f) => n(i => st.status[i] === 3 && f(i)) + '/' + n(f);
  const c = X.counts(st);
  console.log('  ' + name.padEnd(8) + (w.W.founderK >= 0 ? 'founders ' + min(w.W.founderK * X.DT) : 'afloat').padEnd(17) + pad(min(st.bridge.call), 6) + pad(min(st.bridge.abandon), 13) + pad(min(Math.min(...low, Infinity)), 12) + pad(min(Math.max(...low, -1)), 11) + pad(away.length, 12) + pad(c.boats, 10) + pad(away.reduce((s, b, k) => s + S.PB.BOATS[B.indexOf(b)].cap, 0), 11)
    + pad(inB(i => pop.role[i] <= 2 && !pop.sex[i] && !pop.child[i]), 10) + pad(inB(i => pop.child[i] === 1), 9) + pad(inB(i => pop.role[i] <= 2 && pop.sex[i] === 1 && !pop.child[i]), 8) + pad(inB(i => pop.role[i] > 2), 8)
    + pad(inB(i => pop.role[i] === 0), 9) + pad(inB(i => pop.role[i] === 1), 8) + pad(inB(i => pop.role[i] === 2), 8) + pad(c.lost, 7) + pad(c.down, 9) + pad(st.boatErr, 8));
}
