// e127 (2026-12-01): how many different situations does a night hold? For docs/DESIGN_minds_at_scale_v3_2026-12-01.md,
// section 3. Every time a person chooses (wakes, hears, goes to look, goes up, waits for their own, starts rounds,
// reports) their situation is cut to a key (crowd/crowd.js, seatKey: who, where, how alarmed, what they hold and at what
// remove, their own people, those round them, what the ship shows). A mind asked once for a key serves everyone who ever
// stands in it (KITE's "once per unique state", found during play instead of listed beforehand). So the cost of a costly
// mind is the number of DISTINCT keys, not of people or choices. This counts them, and asks how many of a new night's
// choices were already met on other nights.
//   node docs/research/experiments/e127_situation_vocabulary.js
// It writes nothing. Output of 2026-12-01: results_2026-12-01/e127_situation_vocabulary.txt
'use strict';
const path = require('path');
const S = require(path.join(__dirname, '..', '..', '..', 'tools', 'crowd_scenarios.js')), X = S.X;
const scen = ['stern', 'bow', 'mid', 'port1', 'fast', 'mid4'], seeds = [1912, 7, 31];
const nights = [];
for (const name of scen) {
  const w = S.world(name, { tEnd: 2.5 * 3600 });
  for (const seed of seeds) { const pop = X.population(w.G, seed, {}); const st = X.create(w.G, w.W, pop, { keys: true }); X.run(st, w.W.tEnd); nights.push({ name, seed, fine: st.keys, coarse: st.coarse }); }
}
const tot = (m) => { let s = 0; for (const v of m.values()) s += v; return s; };
console.log('one night each (seed 1912): choices made, distinct situations (fine key; coarse key), and choices per distinct situation');
for (const n of nights.filter(n => n.seed === 1912)) console.log(`  ${n.name.padEnd(6)} ${String(tot(n.fine)).padStart(6)} choices   ${String(n.fine.size).padStart(5)} fine (${(tot(n.fine) / n.fine.size).toFixed(1)} each)   ${String(n.coarse.size).padStart(4)} coarse (${(tot(n.coarse) / n.coarse.size).toFixed(0)} each)`);
// how concentrated: the share of choices covered by the commonest keys
{ const all = new Map(); for (const n of nights) for (const [k, v] of n.fine) all.set(k, (all.get(k) || 0) + v); const v = [...all.values()].sort((a, b) => b - a), T = v.reduce((s, x) => s + x, 0); let c = 0; const at = {}; v.forEach((x, i) => { c += x; for (const p of [0.5, 0.8, 0.9, 0.99]) if (at[p] === undefined && c >= p * T) at[p] = i + 1; });
  console.log(`\nall ${nights.length} nights together: ${T} choices in ${v.length} distinct fine situations; the commonest ${at[0.5]} cover half of all choices, ${at[0.8]} cover 80 %, ${at[0.9]} cover 90 %, ${at[0.99]} cover 99 %; ${v.filter(x => x === 1).length} situations were met once only`); }
// growth: nights added one by one (the vocabulary's curve), fine and coarse
{ const seenF = new Set(), seenC = new Set(); const row = []; let k = 0; for (const n of nights) { let fresh = 0; for (const key of n.fine.keys()) if (!seenF.has(key)) { seenF.add(key); fresh++; } for (const key of n.coarse.keys()) seenC.add(key); row.push(`${++k}: ${seenF.size} (+${fresh}) / ${seenC.size}`); }
  console.log('\nthe vocabulary as nights are added (night: fine so far (new this night) / coarse so far):\n  ' + row.join('   ')); }
// held out: a whole scenario never seen; what share of its choices fall in situations met on the other scenarios
console.log('\na damage never seen before: the share of its choices whose situation was already met on the other five damages (so a stored answer serves)');
for (const name of scen) {
  const F = new Set(), Cc = new Set(); for (const n of nights) if (n.name !== name) { for (const k of n.fine.keys()) F.add(k); for (const k of n.coarse.keys()) Cc.add(k); }
  let hf = 0, tf = 0, hc = 0, tc = 0, newF = 0; for (const n of nights.filter(n => n.name === name && n.seed === 1912)) { for (const [k, v] of n.fine) { tf += v; if (F.has(k)) hf += v; else newF++; } for (const [k, v] of n.coarse) { tc += v; if (Cc.has(k)) hc += v; } }
  console.log(`  ${name.padEnd(6)} fine ${(100 * hf / tf).toFixed(1).padStart(5)} % of ${tf} choices (${newF} new situations to ask about)   coarse ${(100 * hc / tc).toFixed(1).padStart(5)} %`);
}
// the same damage, other people: seeds 7 and 31 against 1912
{ let hf = 0, tf = 0; for (const name of scen) { const F = new Set(nights.find(n => n.name === name && n.seed === 1912).fine.keys()); for (const n of nights.filter(n => n.name === name && n.seed !== 1912)) for (const [k, v] of n.fine) { tf += v; if (F.has(k)) hf += v; } }
  console.log(`\nthe same damage with other dice: ${(100 * hf / tf).toFixed(1)} % of choices fall in situations already met on that damage's first night`); }
