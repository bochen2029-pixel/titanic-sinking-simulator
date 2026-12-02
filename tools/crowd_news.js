// crowd_news.js: how word of one thing travels. Who holds a claim, how surely and at how many removes, by who they are,
// as the night goes on; then one person's news traced back mouth by mouth to the man who saw it, in words made by rule.
//   node tools/crowd_news.js [scenario] [seed]
'use strict';
const S = require('./crowd_scenarios.js'), X = S.X;
const name = process.argv[2] || 'stern', seed = +(process.argv[3] || 1912);
const w = S.world(name, { tEnd: 2 * 3600 }), G = w.G, pop = X.population(G, seed, {}), st = X.create(G, w.W, pop, {});
const NS = X.NS, pad = (v, n) => String(v).padStart(n);
// the first compartment anyone sees water in is the subject followed
let subj = -1;
const groups = [['officers', [6]], ['deck and engine crew', [4, 5]], ['stewards', [3]], ['first class', [0]], ['second class', [1]], ['third class', [2]]];
console.log(`${w.title}; the holes open at ${w.tHole / 60} min. Share of each group holding the claim (sure, 0.5 or more) / the bridge's order (held at ${X.HELD} or more); mean removes from the eye that saw it`);
console.log('  min after   ' + groups.map(g => g[0].padStart(22)).join(''));
let next = w.tHole;
while (st.k * X.DT <= w.W.tEnd) {
  X.step(st);
  if (subj < 0) { const e = st.events.find(e => e.kind === 'sees water'); if (e) subj = G.zone[e.x]; }
  if (st.t >= next && subj >= 0) {
    const cells = groups.map(([, roles]) => { let n = 0, k = 0, o = 0, h = 0; for (let i = 0; i < st.N; i++) { if (!roles.includes(pop.role[i]) || st.status[i]) continue; n++; if (st.conf[i * NS + subj] >= 0.5) { k++; h += st.hops[i * NS + subj]; } if (st.conf[i * NS + X.S_CALL] >= X.HELD) o++; } return n ? `${(100 * k / n).toFixed(0)}% / ${(100 * o / n).toFixed(0)}%  ${k ? (h / k).toFixed(1) : '-'}`.padStart(22) : ''.padStart(22); });
    console.log('  ' + pad(((st.t - w.tHole) / 60).toFixed(0), 8) + '    ' + cells.join(''));
    next += st.t < w.tHole + 1800 ? 300 : 900;
  }
}
console.log(`\nthe claim followed: water in ${X.PLACE[subj]}. The bridge: first word of any water ${((Math.min(...Array.from(st.bridge.known).filter(v => v >= 0).concat([Infinity])) - w.tHole) / 60).toFixed(1)} min; call ${st.bridge.call >= 0 ? ((st.bridge.call - w.tHole) / 60).toFixed(1) + ' min' : 'never'}`);
// one passenger far from the water who came to hold the claim at two removes or more: the chain of events behind what they did
const far = []; for (let i = 0; i < st.N; i++) if (pop.role[i] <= 2 && st.hops[i * NS + subj] >= 2 && Math.abs(G.zone[pop.home[i]] - subj) >= 4 && st.tUp[i] >= 0) far.push(i);
if (far.length) {
  const i = far[Math.floor(X.u01(seed, 99, far.length, 1) * far.length)], q = i * NS + subj;
  console.log(`\none of ${far.length} passengers berthed four compartments or more away who heard of it at two removes or more and went up: a ${X.ROLE_NAME[pop.role[i]]} passenger berthed in ${G.zones[G.zone[pop.home[i]]]} on ${X.FL[G.fl[pop.home[i]]]} deck`);
  console.log(`  what they hold: "${X.say(st, i, subj)}" (sure ${st.conf[q].toFixed(2)}, ${st.hops[q]} removes, first seen by a ${X.ROLE_NAME[pop.role[st.org[q]]]} at ${((st.tob[q] - w.tHole) / 60).toFixed(1)} min, reached them at ${((st.tgot[q] - w.tHole) / 60).toFixed(1)} min)`);
  if (st.conf[i * NS + X.S_CALL] > 0) console.log(`  and of the order: "${X.say(st, i, X.S_CALL)}" (${st.conf[i * NS + X.S_CALL].toFixed(2)}, ${st.hops[i * NS + X.S_CALL]} removes)`);
  const mine = st.events.filter(e => e.i === i); const last = mine.filter(e => e.kind === 'goes up' || e.kind === 'follows' || e.kind === 'goes for their own')[0] || mine[mine.length - 1];
  const chain = []; let c = last, guard = 0; while (c && guard++ < 60) { chain.push(c); c = c.cause >= 0 ? st.events[c.cause] : null; }
  console.log('  why they went, traced back cause by cause:');
  for (const e of chain.reverse()) console.log(`    ${pad(((e.t - w.tHole) / 60).toFixed(1), 6)} min  ${e.i >= 0 && e.i < st.N ? (X.ROLE_NAME[pop.role[e.i]] + ' #' + e.i).padEnd(20) : 'the bridge'.padEnd(20)} ${e.kind}${e.node >= 0 ? '  (' + G.zones[G.zone[e.node]] + ', ' + X.FL[G.fl[e.node]] + ')' : ''}`);
}
