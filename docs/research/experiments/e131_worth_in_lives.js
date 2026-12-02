// e131 (2026-12-01): with the boats joined, what is a decision worth in lives? For docs/DESIGN_minds_at_scale_v4_2026-12-01.md.
// As e125 and e128, on the engine with the boats (crowd/crowd.js, opts.boats): one pivotal decision turned, or one
// mechanism taken away, every other draw the same, on the nights whose bridge orders the boats. Counted: the people for
// whom "left her in a boat" changes either way (moved), and the net change in those who leave her (net).
// Before the boats, the order to abandon measured as worth nothing and nobody's last hour mattered (e125, e128).
//   node docs/research/experiments/e131_worth_in_lives.js [personal decisions per kind per night, default 25]
// It writes nothing. Output of 2026-12-01: results_2026-12-01/e131_worth_in_lives.txt
'use strict';
const path = require('path');
const S = require(path.join(__dirname, '..', '..', '..', 'tools', 'crowd_scenarios.js')), X = S.X;
const PER = +(process.argv[2] || 25), seed = 1912, names = ['bow', 'fast', 'mid4'];
const worlds = names.map(n => S.world(n));
const run = (w, o) => { const pop = X.population(w.G, seed, {}); const st = X.create(w.G, w.W, pop, Object.assign({ boats: S.PB }, o || {})); X.run(st, w.W.tEnd + X.DT); return st; };
const inBoat = (st) => { const b = new Uint8Array(st.N); for (let i = 0; i < st.N; i++) b[i] = st.status[i] === 3 ? 1 : 0; return b; };
const cmp = (a, b) => { let moved = 0, net = 0; for (let i = 0; i < a.length; i++) { if (a[i] !== b[i]) moved++; net += b[i] - a[i]; } return { moved, net }; };
const bases = worlds.map(w => run(w)), b0 = bases.map(inBoat);
console.log('the nights: ' + names.map((n, j) => `${n} (${worlds[j].W.founderK >= 0 ? 'founders ' + ((worlds[j].W.founderK * X.DT - S.T0) / 60).toFixed(0) + ' min' : 'floats'}; the boats ordered at ${((bases[j].bridge.abandon - S.T0) / 60).toFixed(1)} min; ${X.counts(bases[j]).boats} leave in boats)`).join('; '));

// ---- one decision turned
const all = []; const t0 = Date.now();
worlds.forEach((w, j) => {
  const ds = bases[j].decisions, pick = (k) => ds.filter(d => d.kind === k).sort((a, b) => X.u01(seed, a.i, 5, 9) - X.u01(seed, b.i, 5, 9));
  for (const d of pick('bridge:call').concat(pick('bridge:abandon'), pick('duty'), pick('leave').slice(0, PER), pick('part').slice(0, PER))) {
    const ov = {}; ov[d.key] = 1 - d.choice; const c = cmp(b0[j], inBoat(run(w, { overrides: ov })));
    all.push({ scen: names[j], kind: d.kind, t: d.t, moved: c.moved, net: c.net });
  }
});
console.log(`\none decision turned the other way, the same dice (${all.length} reruns in ${((Date.now() - t0) / 1000).toFixed(0)} s): people for whom "left her in a boat" changes, and the net change in those who leave her`);
console.log('  kind                                   n   moved: median   mean    max   moves nobody    net: mean   least   most');
const label = { 'bridge:call': 'the bridge: call the passengers', 'bridge:abandon': 'the bridge: to the boats', duty: 'a steward: report or rouse', leave: 'a passenger: leave without them', part: 'a woman: board or stay with him' };
for (const k of Object.keys(label)) {
  const v = all.filter(r => r.kind === k); if (!v.length) continue;
  const m = v.map(r => r.moved).sort((a, b) => a - b), n = v.map(r => r.net).sort((a, b) => a - b), mean = (a) => a.reduce((s, x) => s + x, 0) / a.length;
  console.log('  ' + label[k].padEnd(36) + String(v.length).padStart(4) + String(m[m.length >> 1]).padStart(14) + mean(m).toFixed(1).padStart(9) + String(m[m.length - 1]).padStart(7) + ((100 * m.filter(x => x === 0).length / m.length).toFixed(0) + ' %').padStart(13) + mean(n).toFixed(1).padStart(13) + String(n[0]).padStart(8) + String(n[n.length - 1]).padStart(7));
}
console.log('  the bridge\'s, each: ' + all.filter(r => r.kind.startsWith('bridge')).map(r => `${r.scen} ${r.kind.slice(7)} at ${((r.t - S.T0) / 60).toFixed(1)} min: moved ${r.moved}, net ${r.net}`).join('; '));

// ---- one mechanism away, or one of the boats' own numbers moved
const cuts = [
  ['the telephones dead', { phone: 1e9 }], ['stewards never report, always rouse', { dutyReport: 0 }], ['stewards always report first', { dutyReport: 1 }],
  ['parties: everyone alone', { noParty: 1 }], ['where: far water alarms as much as near', { flatWhere: 1 }], ['mood: only facts pass', { noMood: 1 }],
  ['queues: stairs and decks of any width', { capStair: 1e9, capDeck: 1e9 }], ['dressing: no delay', { prep: 0 }], ['talk twice as slow', { talk: 1 / 60, partyTalk: 1 / 20 }],
  ['one messenger only carries the orders', { maxMessengers: 1 }],
  ['at the boats: her slope persuades nobody', { boardSlope: 0 }], ['at the boats: having seen water persuades nobody', { boardSeen: 0 }], ['at the boats: a boat gone persuades nobody', { boardGone: 0 }],
  ['at the boats: twice as ready from the first', { boardBase: X.P.boardBase + Math.log(2) }], ['at the boats: no woman stays behind', { partP: 1 }], ['at the boats: no man tries the other side', { otherSide: 0 }],
];
console.log('\none mechanism away or one number moved, the same dice: moved, and net');
console.log('  ' + ''.padEnd(52) + names.map(n => (n + ' moved').padStart(12) + 'net'.padStart(7)).join(''));
for (const [nm, Pm] of cuts) console.log('  ' + nm.padEnd(52) + worlds.map((w, j) => { const c = cmp(b0[j], inBoat(run(w, { P: Pm }))); return String(c.moved).padStart(12) + String(c.net).padStart(7); }).join(''));
// the rule at the boats, both sides
console.log('\nthe rule at the boats, both sides alike (the night\'s own: starboard "first", port "only"): those who leave her');
for (const r of ['only', 'first', 'fill']) console.log('  ' + ('"' + r + '"').padEnd(10) + worlds.map((w, j) => { const pop = X.population(w.G, seed, {}), st = X.create(w.G, w.W, pop, { boats: S.PB }); st.boats.rule.S = st.boats.rule.P = r; X.run(st, w.W.tEnd + X.DT); return (names[j] + ' ' + X.counts(st).boats).padStart(12); }).join(''));
