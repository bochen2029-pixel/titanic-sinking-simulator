// e134 (2026-12-01): what a question buys. For docs/DESIGN_minds_at_scale_v5_2026-12-01.md.
// The scarce thing now is not arithmetic but questions put to a costly mind. This counts, on whole nights with the boats,
// how many questions the passengers' decisions would take under each economy in turn, each a rung below the last:
//   1  everyone, every tick                              the naive way
//   2  only those with a choice before them              awake, alarmed, free to act: where the engine consults its law
//   3  only when that person's situation has changed     asked on events, the answer standing until the next
//   4  one answer for everyone in the same situation     a distribution, each drawing their own act (fine key, coarse key)
//   5  answers kept from other nights                    what is still new on a damage never seen (coarse key)
// and, for the bridge's seat, every tick against only when its view changes.
//   node docs/research/experiments/e134_what_a_question_buys.js
// It writes nothing. Output of 2026-12-01: results_2026-12-01/e134_what_a_question_buys.txt
'use strict';
const path = require('path');
const S = require(path.join(__dirname, '..', '..', '..', 'tools', 'crowd_scenarios.js')), X = S.X;
const names = ['bow', 'fast', 'stern', 'port1', 'mid4', 'mid'], out = {};
for (const n of names) {
  const w = S.world(n, { tEnd: 3 * 3600 }), pop = X.population(w.G, 1912, {});
  const last = new Array(pop.N).fill(''), fine = new Set(), coarse = new Set(); let calls = 0, changes = 0;
  const st = X.create(w.G, w.W, pop, { boats: S.PB, law: (x, rates, s, i) => { X.netRates(x, rates); calls++; const kf = X.seatKey(s, i, false); if (kf !== last[i]) { last[i] = kf; changes++; fine.add(kf); coarse.add(X.seatKey(s, i, true)); } } });
  X.run(st, w.W.tEnd + X.DT);
  out[n] = { ticks: st.k, naive: pop.N * st.k, calls, changes, fine: fine.size, coarse, bridge: st.bridge.asks, bridgeTicks: st.k };
}
const pad = (v, n) => String(v).padStart(n), num = (v) => v.toLocaleString('en-US');
console.log('questions to a mind for the passengers\' decisions in one whole night (2,201 aboard, 5 s ticks, with the boats), by economy');
console.log('  night      1 everyone, every tick   2 with a choice   3 on a change   4 one a situation: fine   coarse   5 new against the other five nights   the bridge: every tick   on a change');
const tot = [0, 0, 0, 0, 0, 0];
for (const n of names) {
  const o = out[n], lib = new Set(); for (const m of names) if (m !== n) for (const k of out[m].coarse) lib.add(k);
  let fresh = 0; for (const k of o.coarse) if (!lib.has(k)) fresh++;
  [o.naive, o.calls, o.changes, o.fine, o.coarse.size, fresh].forEach((v, j) => { tot[j] += v; });
  console.log('  ' + n.padEnd(8) + pad(num(o.naive), 25) + pad(num(o.calls), 18) + pad(num(o.changes), 16) + pad(num(o.fine), 26) + pad(num(o.coarse.size), 9) + pad(num(fresh), 38) + pad(num(o.bridgeTicks), 25) + pad(o.bridge, 14));
}
const m = tot.map(v => v / names.length);
console.log('  ' + 'mean'.padEnd(8) + pad(num(Math.round(m[0])), 25) + pad(num(Math.round(m[1])), 18) + pad(num(Math.round(m[2])), 16) + pad(num(Math.round(m[3])), 26) + pad(num(Math.round(m[4])), 9) + pad(num(Math.round(m[5])), 38));
console.log('  each rung against the one before: ' + [1, 2, 3, 4, 5].map(j => (m[j - 1] / Math.max(m[j], 1e-9)).toFixed(0) + ' x').join(', ') + '; from the first to the last: ' + num(Math.round(m[0] / Math.max(m[5], 1e-9))) + ' x');
// what it would cost [D]: a typed-decision call at the brainstorm's figure (about $11 for half a million), and a language-model call taken as half a cent [B]
const jev = 11 / 5e5, llm = 0.005, usd = (v) => (v >= 100 ? '$' + Math.round(v).toLocaleString('en-US') : v >= 1 ? '$' + v.toFixed(2) : v >= 0.01 ? (100 * v).toFixed(1) + ' cents' : (100 * v).toFixed(3) + ' cents');
console.log('\na night\'s bill at each rung (mean night) [derived from two assumed prices]: a typed decision at $' + jev.toFixed(6) + ', a language-model call at $' + llm.toFixed(3));
console.log('  rung                                      typed decision      language model');
['1 everyone, every tick', '2 with a choice before them', '3 on a change', '4 one a situation (fine)', '4 one a situation (coarse)', '5 new against other nights'].forEach((nm, j) => console.log('  ' + nm.padEnd(38) + pad(usd(m[j] * jev), 18) + pad(usd(m[j] * llm), 20)));
