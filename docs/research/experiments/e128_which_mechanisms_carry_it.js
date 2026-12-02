// e128 (2026-12-01): which mechanisms carry the night? For docs/DESIGN_minds_at_scale_v3_2026-12-01.md, section 4.
// One mechanism is taken away at a time (crowd/crowd.js, P's switches), every draw otherwise the same, and the people
// whose fate changes are counted (lost or not; on the boat deck or not; or the same but more than 5 minutes apart).
// A mechanism that changes nobody's night is detail the engine can forget; one that changes hundreds is load-bearing
// and is where the research notes and the costlier minds should go first.
//   node docs/research/experiments/e128_which_mechanisms_carry_it.js
// It writes nothing. Output of 2026-12-01: results_2026-12-01/e128_which_mechanisms_carry_it.txt
'use strict';
const path = require('path');
const S = require(path.join(__dirname, '..', '..', '..', 'tools', 'crowd_scenarios.js')), X = S.X;
const cuts = [
  ['parties: everyone alone', { noParty: 1 }],
  ['trust: every mouth believed alike', { flatTrust: 1 }],
  ['where: far water alarms as much as near', { flatWhere: 1 }],
  ['mood: only facts pass, no fright', { noMood: 1 }],
  ['the crowd: nobody is moved by others going', { noCrowd: 1 }],
  ['dressing: no delay before going up', { prep: 0 }],
  ['queues: stairs and decks of any width', { capStair: 1e9, capDeck: 1e9 }],
  ['curiosity: hardly anyone goes to look', { _noLook: 1 }],
  ['stewards never report, always rouse', { dutyReport: 0 }],
  ['stewards always report first', { dutyReport: 1 }],
  ['talk twice as slow', { talk: 1 / 60, partyTalk: 1 / 20 }],
  ['talk twice as fast', { talk: 1 / 15, partyTalk: 1 / 5 }],
  ['the telephones dead: the machinery spaces cannot tell the bridge', { phone: 1e9 }],
];
const names = ['stern', 'port1', 'bow'];
const worlds = names.map(n => S.world(n, { tEnd: 2.5 * 3600 }));
const run = (w, Pm) => { const pop = X.population(w.G, 1912, {}); const st = X.create(w.G, w.W, pop, { P: Pm }); X.run(st, w.W.tEnd); return st; };
const med = (st, w) => { const v = []; for (let i = 0; i < st.N; i++) if (st.pop.role[i] <= 2 && st.tUp[i] >= 0) v.push(st.tUp[i]); v.sort((a, b) => a - b); return v.length ? (v[v.length >> 1] - w.tHole) / 60 : NaN; };
const bases = worlds.map(w => run(w, {}));
console.log('one mechanism away, the same dice: people of 2,201 whose fate changes; and the passengers\' median minute on the boat deck (base: ' + bases.map((b, j) => names[j] + ' ' + med(b, worlds[j]).toFixed(1)).join(', ') + ')');
console.log('  ' + 'taken away'.padEnd(52) + names.map(n => (n + ' fates').padStart(13) + ' median'.padStart(8)).join(''));
for (const [label, Pm] of cuts) {
  const P2 = Object.assign({}, Pm); if (P2._noLook) { delete P2._noLook; }
  let line = '  ' + label.padEnd(52);
  worlds.forEach((w, j) => {
    const pm = Object.assign({}, P2); const st = (() => { if (Pm._noLook) { const pop = X.population(w.G, 1912, {}); const s = X.create(w.G, w.W, pop, { P: pm }); s.looks.fill(60); X.run(s, w.W.tEnd); return s; } return run(w, pm); })();
    line += String(X.differ(X.fates(bases[j]), X.fates(st), 300)).padStart(13) + med(st, w).toFixed(1).padStart(8);
  });
  console.log(line);
}
