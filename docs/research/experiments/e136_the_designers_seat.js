// e136 (2026-12-01): the designer's seat. For docs/DESIGN_minds_at_scale_v7_2026-12-01.md.
// The bridge's own rule counts compartments ("any two, or the first four"), and on two of the scaffold's nights it sends
// people away from a ship that floats. A man who knows what she will bear is now a seat: sent for at the first word of
// water, he is told on the bridge which compartments are known to be open to the sea, and answers after his sums. His
// mind here is the flooding model itself, run on exactly what he has been told (tools/crowd_scenarios.js, designer).
// The same nights and dice, without him and with him; and with a bridge that also sends men below to sound her.
//   node docs/research/experiments/e136_the_designers_seat.js
// It writes nothing. Output of 2026-12-01: results_2026-12-01/e136_the_designers_seat.txt
'use strict';
const path = require('path');
const S = require(path.join(__dirname, '..', '..', '..', 'tools', 'crowd_scenarios.js')), X = S.X, { PERSONAS } = require(path.join(__dirname, '..', '..', '..', 'tools', 'crowd_personas.js'));
const pad = (v, n) => String(v).padStart(n);
for (const name of ['stern', 'mid4', 'port1', 'bow', 'fast']) {
  const w = S.world(name), min = (t) => (t < 0 ? '-' : ((t - w.tHole) / 60).toFixed(1));
  console.log(`\n${name}: ${w.title}; in truth she ${w.W.founderK >= 0 ? 'founders at ' + min(w.W.founderK * X.DT) + ' min' : 'floats'}`);
  console.log('  the bridge                         the designer: sent for / on the bridge   to the boats   leave in boats   his word, each time the bridge knew more');
  for (const [nm, mind, des] of [['the law', null, false], ['the law, with the designer', null, true], ['sounds her', PERSONAS['sounds her'], false], ['sounds her, with the designer', PERSONAS['sounds her'], true]]) {
    const pop = X.population(w.G, 1912, {}), t0 = Date.now(), st = X.create(w.G, w.W, pop, { boats: S.PB, bridgeMind: mind, designer: des ? S.designer : null });
    X.run(st, w.W.tEnd + X.DT);
    const B = st.bridge, on = st.events.find(e => e.kind === 'the designer is on the bridge');
    const left = (v) => (w.W.founderK >= 0 ? ((w.W.founderK * X.DT - v.t) / 60).toFixed(0) : 'n/a');
    const words = B.verdicts.map(v => `${min(v.t)} min, ${v.zones.length} known, ${v.damage.length} holed: ${v.floats ? 'floats' : 'going, ' + Math.round(v.minutes) + ' min left by his sums (in truth ' + left(v) + ')'}`).join('; ');
    console.log('  ' + nm.padEnd(32) + pad(des ? min(B.dSent) + ' / ' + (on ? min(on.t) : '-') : '', 22) + pad(min(B.abandon), 26) + pad(X.counts(st).boats, 17) + '   ' + (words || (des ? 'none' : '')) + (des ? `   [${((Date.now() - t0) / 1000).toFixed(0)} s]` : ''));
  }
}
