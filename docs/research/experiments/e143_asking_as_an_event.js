// e143 (2026-12-01): asking as an event. For docs/DESIGN_minds_at_scale_v17_2026-12-01.md.
// With P.asking a turn of an exchange is the engine's own act: 'asks', then 'is answered' (kind 'order' or 'talk') or
// 'is told it is nothing'. This measures, on the 1912 watch with the fitted set, three seeds:
//   1. how many turns there are, of each kind, and who answered;
//   2. what an asker does after each kind of answer: the share who set about going up (go up, or go for their own)
//      within five and ten minutes of it; and how many passengers hold the order firmly, against the night without
//      asking, where an order from a passenger's mouth is taken as a stranger's word whoever he had it from;
//   3. Mrs Ryerson's night (her affidavit, US Day 16): awake, she asks a steward and is told it is nothing; later a
//      passenger gives her the order, she asks where he had it, he names the bridge, and she goes for her own. How many
//      women travelling with others live that sequence, and one of them event by event.
//   node docs/research/experiments/e143_asking_as_an_event.js [seeds, default 1912,7,42]
// It writes nothing. Output of 2026-12-01: results_2026-12-01/e143_asking_as_an_event.txt
'use strict';
const path = require('path');
const root = path.join(__dirname, '..', '..', '..');
const S = require(path.join(root, 'tools', 'crowd_scenarios.js')), X = S.X;
const seeds = (process.argv[2] || '1912,7,42').split(',').map(Number);
const w = S.watch('night1912'), tT = w.tHole, min = (t) => ((t - tT) / 60).toFixed(1);
const night = (seed, asking) => { const pop = X.population(w.G, seed, S.POP1912), st = X.create(w.G, w.W, pop, S.fitted({ boats: S.PB, P: Object.assign({}, S.FIT1912, { asking }) })); X.run(st, w.W.tEnd + X.DT); return st; };
const GO = new Set(['goes up', 'goes for their own', 'follows']);
// of the people in `who` (person -> time), the share who set about going up within m minutes of that time
const went = (st, who, m) => { const first = new Map(); for (const e of st.events) if (GO.has(e.kind) && who.has(e.i) && e.t >= who.get(e.i) && !first.has(e.i)) first.set(e.i, e.t); let n = 0; for (const [i, t] of who) if (first.has(i) && first.get(i) - t <= m * 60) n++; return who.size ? n / who.size : NaN; };
const pc = (v) => (isNaN(v) ? '   -' : (100 * v).toFixed(0).padStart(3) + ' %');

for (const seed of seeds) {
  const a = night(seed, 1), b = night(seed, 0), pop = a.pop, isCrew = (j) => pop.role[j] >= X.ROLE.STEW;
  console.log(`\n==== seed ${seed}: the 1912 watch, the fitted set. With asking ${X.fingerprint(a)}, ${a.events.length} events, ${X.counts(a).boats} in boats; without ${X.fingerprint(b)}, ${b.events.length} events, ${X.counts(b).boats} in boats`);
  // ---- 1. the turns
  const asks = a.events.filter(e => e.kind === 'asks'), n = (f) => asks.filter(f).length;
  const ans = a.events.filter(e => e.kind === 'is answered'), nothing = a.events.filter(e => e.kind === 'is told it is nothing');
  console.log(`1. turns: ${asks.length} questions by ${new Set(asks.map(e => e.i)).size} passengers. "What is the matter?" to a crewman ${n(e => e.x.s < 0)}; "Where did you get those orders?" to a passenger ${n(e => e.x.s >= 16 && !isCrew(e.x.of))}; "Is there such an order?" to a crewman ${n(e => e.x.s >= 16 && isCrew(e.x.of))}`);
  const k = (f) => ans.filter(f).length;
  console.log(`   answers: the order, from a crewman who holds it ${k(e => e.x.kind === 'order' && isCrew(e.x.by))}; the order, from a passenger who can name the crew ${k(e => e.x.kind === 'order' && !isCrew(e.x.by))}; talk, from a passenger who has it on hearsay ${k(e => e.x.kind === 'talk' && !isCrew(e.x.by))}; talk from a crewman ${k(e => e.x.kind === 'talk' && isCrew(e.x.by))}; "it is nothing" ${nothing.length}, of them to someone holding an order on hearsay ${nothing.filter(e => e.x && e.x.s >= 16).length}`);
  // ---- 2. what the asker does on each answer (first such answer a person has, while not yet on their way)
  const firstOf = (evs) => { const m = new Map(); for (const e of evs) if (!m.has(e.i)) m.set(e.i, e.t); return m; };
  const sourced = firstOf(ans.filter(e => e.x.kind === 'order' && !isCrew(e.x.by))), talk = firstOf(ans.filter(e => e.x.kind === 'talk' && !isCrew(e.x.by) && e.x.s >= 16));
  const crewGave = firstOf(ans.filter(e => e.x.kind === 'order' && isCrew(e.x.by))), denied = firstOf(nothing.filter(e => e.x && e.x.s >= 16));
  for (const i of sourced.keys()) talk.delete(i);
  console.log('2. the share who set about going up after the answer:                         within 5 min   within 10 min   people');
  for (const [name, m] of [['the order, a passenger naming the crew ("From the captain")', sourced], ['the order, from a crewman asked', crewGave], ['talk: a passenger who has it on hearsay', talk], ['"I have no such order" from a crewman', denied]])
    console.log('   ' + name.padEnd(76) + pc(went(a, m, 5)).padStart(8) + pc(went(a, m, 10)).padStart(15) + String(m.size).padStart(11));
  const got = (st) => { const v = st.events.filter(e => e.kind === 'gets the order' && pop.role[e.i] <= 2), byPax = v.filter(e => pop.role[e.x] <= 2).length; return `${v.length} passengers hold the order firmly, ${byPax} of them from a passenger`; };
  console.log(`   with asking: ${got(a)}; without: ${got(b)}`);
  // ---- 3. Mrs Ryerson's night
  const story = []; let nR = 0;
  for (let i = 0; i < a.N; i++) {
    if (pop.role[i] > 2 || pop.sex[i] === 1 || pop.child[i] || pop.parties[pop.party[i]].mem.length < 2) continue;
    const mine = a.events.filter(e => e.i === i);
    const t0 = mine.find(e => e.kind === 'is told it is nothing'), q = mine.find(e => e.kind === 'is answered' && e.x.kind === 'order' && !isCrew(e.x.by) && t0 && e.t > t0.t), go = q && mine.find(e => e.kind === 'goes for their own' && e.t >= q.t && e.t - q.t <= 600);
    if (t0 && q && go) { nR++; if (pop.role[i] === 0 && !story.length) story.push(i); }
  }
  console.log(`3. her night: ${nR} women travelling with others were first told by a crewman that it was nothing, later given the order by a passenger who, asked, named the crew, and went for their own within ten minutes of that`);
  if (story.length) {
    const i = story[0], pt = pop.parties[pop.party[i]];
    console.log(`   one of them, ${X.seatView(a, i).who}, in a party of ${pt.mem.length}, berthed on ${X.FL[w.G.fl[pop.home[i]]]} deck:`);
    for (const e of a.events.filter(e => e.i === i)) {
      const x = e.x, wh = (j) => (pop.role[j] <= 2 ? X.ROLE_NAME[pop.role[j]] + ' passenger' : pop.role[j] === X.ROLE.STEW ? 'steward' : pop.role[j] === X.ROLE.OFF ? 'ship\'s officer' : 'man of the ' + X.ROLE_NAME[pop.role[j]]);
      const more = e.kind === 'asks' ? ` a ${wh(x.of)}: ${x.s < 0 ? '"What is the matter?"' : pop.role[x.of] <= 2 ? '"Where did you get those orders?"' : '"Is there such an order?"'}` : e.kind === 'is answered' ? ` by a ${wh(x.by)}: ${x.kind === 'order' ? 'the order, held ' + x.sure.toFixed(2) + ' sure at ' + x.rem + ' removes from the bridge' : 'talk, held ' + x.sure.toFixed(2) + ' sure'}` : e.kind === 'is told it is nothing' && x ? ` by a ${wh(x.by)}` : typeof x === 'string' ? ` (${x})` : '';
      console.log(`     T+${min(e.t).padStart(5)}  ${e.kind}${more}`);
    }
  }
}
