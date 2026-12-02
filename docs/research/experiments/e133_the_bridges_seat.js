// e133 (2026-12-01): the bridge's seat. For docs/DESIGN_minds_at_scale_v5_2026-12-01.md.
// The bridge is asked only when what it knows changes, and answers with standing orders (crowd/crowd.js, opts.bridgeMind).
// Five hand-written temperaments (tools/crowd_personas.js) sit in the seat on the same nights with the same dice. Shown:
// how many times the seat is asked in a night (what a costly mind there would cost), what each orders and when, and who
// leaves her. Two nights are also run with the telephones from the machinery spaces dead, where e131 had nobody leave:
// the new act, sending men below to sound her, is the bridge's own way round a dead line.
//   node docs/research/experiments/e133_the_bridges_seat.js
// It writes nothing. Output of 2026-12-01: results_2026-12-01/e133_the_bridges_seat.txt
'use strict';
const path = require('path');
const S = require(path.join(__dirname, '..', '..', '..', 'tools', 'crowd_scenarios.js')), X = S.X, { PERSONAS } = require(path.join(__dirname, '..', '..', '..', 'tools', 'crowd_personas.js'));
const pad = (v, n) => String(v).padStart(n);
const cases = [['bow', {}], ['fast', {}], ['mid4', {}], ['stern', {}], ['fast', { phone: 1e9 }], ['mid4', { phone: 1e9 }]];
const worlds = {}; let asksAll = [];
for (const [name, Pm] of cases) {
  const w = worlds[name] || (worlds[name] = S.world(name)), min = (t) => (t < 0 ? '-' : ((t - w.tHole) / 60).toFixed(1));
  console.log(`\n${name}: ${w.title}; she ${w.W.founderK >= 0 ? 'founders at ' + min(w.W.founderK * X.DT) + ' min' : 'floats'}${Pm.phone ? '; THE TELEPHONES DEAD' : ''}`);
  console.log('  in the seat                    asked   sounding out / back   compartments known   call   to the boats   first boat   leave in boats');
  for (const nm of Object.keys(PERSONAS)) {
    const pop = X.population(w.G, 1912, {}), st = X.create(w.G, w.W, pop, { boats: S.PB, P: Pm, bridgeMind: PERSONAS[nm] });
    X.run(st, w.W.tEnd + X.DT);
    const B = st.bridge, low = st.boats.boats.filter(b => b.tLower >= 0).map(b => b.tLower); asksAll.push(B.asks);
    console.log('  ' + nm.padEnd(28) + pad(B.asks, 8) + pad(min(B.sound) + ' / ' + min(B.soundBack), 22) + pad(Array.from(B.known).filter(v => v >= 0).length, 21) + pad(min(B.call), 7) + pad(min(B.abandon), 15) + pad(low.length ? min(Math.min(...low)) : '-', 13) + pad(X.counts(st).boats, 17));
  }
}
asksAll.sort((a, b) => a - b);
console.log(`\nthe seat was asked ${asksAll[0]} to ${asksAll[asksAll.length - 1]} times a night (median ${asksAll[asksAll.length >> 1]}) over ${asksAll.length} nights; asked every tick it would be about ${Math.round(3 * 3600 / X.DT)} times`);
