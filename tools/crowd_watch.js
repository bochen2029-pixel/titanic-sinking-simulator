// crowd_watch.js: the people on a night recorded from a watch (the model under way: engines, wheel, ice), as a table.
//   node tools/crowd_watch.js [watch] [seed]      watches: quiet astern stop hardover night1912
// Minutes are after the order (ten minutes in), or after the touch on the 1912 watch.
'use strict';
const S = require('./crowd_scenarios.js'), X = S.X;
const name = process.argv[2] || 'astern', seed = +(process.argv[3] || 1912);
if (!S.WATCH[name]) { console.log('watches: ' + Object.keys(S.WATCH).join(' ')); process.exit(2); }
const w = S.watch(name), G = w.G, W = w.W, pop = X.population(G, seed, {}), st = X.create(G, W, pop, { boats: w.PB });
const pad = (v, n) => String(v).padStart(n), min = (t) => (t < 0 ? '-' : ((t - w.tHole) / 60).toFixed(1));
const part = (i) => (G.zone[pop.home[i]] <= 4 ? 0 : G.zone[pop.home[i]] <= 9 ? 1 : 2), asleep0 = [0, 0, 0];
for (let i = 0; i < pop.N; i++) if (pop.role[i] <= 2 && !pop.awake0[i]) asleep0[part(i)]++;
console.log(`${w.title}; ${pop.N} people; seed ${seed}; she ${W.founderK >= 0 ? 'is gone ' + min(W.founderK * X.DT) + ' min after' : 'steams on'}; recorded in ${w.ms} ms`);
console.log('\n  min   revs    kn   heel   asleep  uneasy  worried  sure  looking  on deck  in boats   woken so far, of the passengers asleep: forward / amidships / aft');
let next = 0; const ever = new Uint8Array(pop.N);
while (st.k * X.DT <= W.tEnd) {
  X.step(st);
  for (let i = 0; i < pop.N; i++) if (st.tWake[i] >= 0) ever[i] = 1;
  if (st.t >= next) {
    const r = Math.min(st.k, W.rows - 1), c = X.counts(st), wk = [0, 0, 0]; let look = 0;
    for (let i = 0; i < pop.N; i++) { if (pop.role[i] <= 2 && !pop.awake0[i] && ever[i]) wk[part(i)]++; if (!st.status[i] && st.intent[i] === X.INT.LOOK) look++; }
    console.log('  ' + pad(((st.t - w.tHole) / 60).toFixed(0), 4) + pad(W.cue.rev[r].toFixed(2), 7) + pad(W.cue.kn[r].toFixed(1), 6) + pad((W.list[r] - W.list[0]).toFixed(1), 7) + pad(c.asleep, 9) + pad(c.uneasy, 8) + pad(c.concerned, 9) + pad(c.sure, 6) + pad(look, 9) + pad(c.up, 9) + pad(c.boats, 10) + '     ' + wk.map((v, j) => (100 * v / asleep0[j]).toFixed(0) + ' %').join(' / '));
    next += st.t < w.tHole + 1800 ? 300 : 900;
  }
}
const kinds = {}; for (const e of st.events) kinds[e.kind] = (kinds[e.kind] || 0) + 1;
const B = st.bridge, mEv = st.events.find(e => e.kind === 'the master comes to the bridge');
console.log(`\nevents: ${Object.entries(kinds).sort((a, b) => b[1] - a[1]).map(([k, n]) => `${k} ${n}`).join('; ') || 'none'}`);
console.log(`the bridge: asked ${B.asks} times; the master on the bridge ${mEv ? min(mEv.t) + ' min (' + mEv.x + ')' : 'never'}; all hands ${min(B.hands)}; call ${min(B.call)}; to the boats ${min(B.abandon)}; boats uncovered ${st.boats.uncoverT >= 0 ? min(st.boats.uncoverT) : 'never'}; fingerprint ${X.fingerprint(st)}`);
