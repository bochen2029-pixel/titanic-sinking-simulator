// crowd_run.js: one night of the people's scaffold on a punched-hole scenario, as a table.
//   node tools/crowd_run.js [scenario] [seed] [evening] [noboats]      scenarios: none mid mid4 bow stern fast port1
'use strict';
const S = require('./crowd_scenarios.js'), X = S.X;
const name = process.argv[2] || 'mid', seed = +(process.argv[3] || 1912), hour = process.argv[4] === 'evening' ? 'evening' : 'night';
if (!S.SCEN[name]) { console.log('scenarios: ' + Object.keys(S.SCEN).join(' ')); process.exit(2); }
const w = S.world(name), G = w.G, W = w.W;
const pop = X.population(G, seed, { hour });
const st = X.create(G, W, pop, process.argv.includes('noboats') ? {} : { boats: w.PB });
const pad = (v, n) => String(v).padStart(n), min = (t) => (t < 0 ? '   -' : ((t - w.tHole) / 60).toFixed(1));
console.log(`${w.title}; the holes open at ${w.tHole / 60} min; ${pop.N} people (${hour}); seed ${seed}`);
console.log(`the ship: ${W.founderK >= 0 ? 'founders ' + min(W.founderK * X.DT) + ' min after the holes' : 'still afloat after ' + (W.tEnd / 60).toFixed(0) + ' min'}; recorded in ${w.ms} ms`);
console.log('\n  min after  trim   list  asleep uneasy concern  sure  moving  boat deck  in boats  lost   bridge knows');
const t0 = Date.now(); let next = 0;
const rowAt = (k) => (k < W.rows ? k : W.rows - 1);
while (st.k * X.DT <= W.tEnd + X.DT) {
  if (st.k * X.DT >= next) {
    const c = X.counts(st), r = rowAt(st.k), B = st.bridge;
    const kn = []; for (let z = 0; z < 16; z++) if (B.known[z] >= 0) kn.push(G.zones[z]);
    console.log('  ' + pad(((st.k * X.DT - w.tHole) / 60).toFixed(0), 8) + pad((W.trim[r] - W.trim[0]).toFixed(1), 7) + pad((W.list[r] - W.list[0]).toFixed(1), 7) + pad(c.asleep, 8) + pad(c.uneasy, 7) + pad(c.concerned, 8) + pad(c.sure, 6) + pad(c.moving, 8) + pad(c.up, 11) + pad(c.boats, 10) + pad(c.lost + c.down, 6) + '   ' + (kn.join(' ') || '-'));
    next += st.k * X.DT < w.tHole + 3600 ? 300 : 900;
  }
  X.step(st);
}
const ms = Date.now() - t0, c = X.counts(st), B = st.bridge;
console.log(`\nthe people's night: ${st.k} ticks in ${ms} ms; ${st.events.length} events; ${st.decisions.length} pivotal decisions; fingerprint ${X.fingerprint(st)}`);
console.log(`the bridge: first word ${min(Math.min(...Array.from(B.known).filter(v => v >= 0).concat([Infinity])))} min; all hands ${min(B.hands)}; call the passengers ${min(B.call)}; abandon ship ${min(B.abandon)}`);
const firstOf = (kind) => { const e = st.events.find(e => e.kind === kind); return e ? `${min(e.t)} min (${X.ROLE_NAME[pop.role[e.i]] || 'the bridge'}, ${e.i >= 0 && e.i < pop.N ? G.zones[G.zone[e.node]] + ' ' + X.FL[G.fl[e.node]] : ''})` : 'never'; };
console.log(`first to see water: ${firstOf('sees water')}; first woken: ${firstOf('wakes')}; first to go up: ${firstOf('goes up')}; first rounds: ${firstOf('starts his rounds')}`);
// how the news spread: the median minute at which the passengers berthed in each compartment were sure of danger
const byZone = Array.from({ length: 16 }, () => []), never = new Array(16).fill(0), lostZ = new Array(16).fill(0);
for (let i = 0; i < pop.N; i++) { if (pop.role[i] > 2) continue; const z = G.zone[pop.home[i]]; if (st.tSure[i] >= 0) byZone[z].push(st.tSure[i]); else never[z]++; if (st.status[i] === 1) lostZ[z]++; }
const med = (a) => { if (!a.length) return -1; a.sort((p, q) => p - q); return a[a.length >> 1]; };
console.log('\npassengers by the compartment they sleep in: median minutes after the holes until sure of danger (never; caught below)');
console.log('  ' + G.zones.map((z, k) => (byZone[k].length + never[k] ? `${z} ${min(med(byZone[k]))} (${never[k]}; ${lostZ[k]})` : '')).filter(Boolean).join('   '));
const kinds = {}; for (const e of st.events) kinds[e.kind] = (kinds[e.kind] || 0) + 1;
console.log('\nevents: ' + Object.entries(kinds).sort((a, b) => b[1] - a[1]).map(([k, n]) => `${k} ${n}`).join('; '));
const dk = {}; for (const d of st.decisions) { const key = d.kind + ' -> ' + d.options[d.choice]; dk[key] = (dk[key] || 0) + 1; }
console.log('pivotal decisions: ' + (Object.entries(dk).map(([k, n]) => `${k} ${n}`).join('; ') || 'none'));
console.log(`at the end: ${c.boats} in the boats, ${c.up} on the boat deck, ${c.aboard - c.up} elsewhere aboard, ${c.lost} caught below, ${c.down} went down with her`);
if (st.boats) {
  const Pb = st.boats, PB = st.PB, who = PB.BOATS.map(() => [0, 0, 0, 0, 0, 0, 0]);   // women, children, men passengers, crew; first, second, third class
  for (let i = 0; i < pop.N; i++) if (st.boatOf[i] >= 0) { const q = who[st.boatOf[i]], r = pop.role[i]; q[r > 2 ? 3 : pop.child[i] ? 1 : pop.sex[i] ? 2 : 0]++; if (r <= 2) q[4 + r]++; }
  console.log(`\nthe boats: uncovered ${min(Pb.uncoverT)} min, loading ordered ${min(Pb.callT)} min; rule starboard "${Pb.rule.S}", port "${Pb.rule.P}"; attribution faults ${st.boatErr}`);
  console.log('  boat  side  state     loading  lowered  aboard of places   women children  men  crew   1st  2nd  3rd');
  Pb.boats.forEach((b, i) => { const d = PB.BOATS[i], q = who[i]; console.log('  ' + d.id.padEnd(6) + d.side.padEnd(6) + b.state.padEnd(9) + pad(min(b.tLoad), 8) + pad(min(b.tLower), 9) + pad(b.n, 8) + pad(d.cap, 10) + pad(q[0], 8) + pad(q[1], 9) + pad(q[2], 5) + pad(q[3], 6) + pad(q[4], 6) + pad(q[5], 5) + pad(q[6], 5)); });
  const tot = (f) => { let n = 0; for (let i = 0; i < pop.N; i++) if (f(i)) n++; return n; }, inB = (f) => tot(i => st.status[i] === 3 && f(i));
  const line = (nm, f) => `${nm} ${inB(f)} of ${tot(f)}`;
  console.log('in the boats: ' + [line('women', i => pop.role[i] <= 2 && !pop.sex[i] && !pop.child[i]), line('children', i => pop.child[i] === 1), line('men passengers', i => pop.role[i] <= 2 && pop.sex[i] === 1 && !pop.child[i]), line('crew', i => pop.role[i] > 2), line('first class', i => pop.role[i] === 0), line('second', i => pop.role[i] === 1), line('third', i => pop.role[i] === 2)].join('; '));
}
