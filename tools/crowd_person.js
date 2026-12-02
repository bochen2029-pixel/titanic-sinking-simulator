// crowd_person.js: one person's night, as the chosen person's card in the page shows it (crowd/crowd.js, story): what
// they saw themselves, whom they believed, whom they asked, what they did, and where their own people are.
//   node tools/crowd_person.js [person, default: the first woman who lives Mrs Ryerson's sequence] [minutes after the touch, default 45] [seed, default 1912] [watch, default night1912]
// The night is the fitted one (crowd/designer.js). Everything printed is the engine's; no line here was said by anyone.
'use strict';
const S = require('./crowd_scenarios.js'), X = S.X;
const arg = process.argv, at = +(arg[3] || 45), seed = +(arg[4] || 1912), w = S.watch(arg[5] || 'night1912'), tT = w.tHole;
const night = (tEnd) => { const pop = X.population(w.G, seed, S.POP1912), st = X.create(w.G, w.W, pop, S.fitted({ boats: S.PB })); X.run(st, tEnd); return st; };
let i = arg[2] === undefined || arg[2] === '-' ? -1 : +arg[2];
if (i < 0) {
  const st = night(w.W.tEnd + X.DT), pop = st.pop;
  for (let p = 0; p < st.N && i < 0; p++) {
    if (pop.role[p] > 2 || pop.sex[p] === 1 || pop.child[p] || pop.parties[pop.party[p]].mem.length < 2) continue;
    const mine = st.events.filter(e => e.i === p), t0 = mine.find(e => e.kind === 'is told it is nothing'), a = t0 && mine.find(e => e.kind === 'is answered' && e.x.kind === 'order' && pop.role[e.x.by] <= 2 && e.t > t0.t);
    if (a && mine.some(e => e.kind === 'goes for their own' && e.t >= a.t && e.t - a.t <= 600)) i = p;
  }
  if (i < 0) i = 0;
}
const st = night(tT + at * 60), s = X.story(st, i), m = (t) => 'T+' + ((t - tT) / 60).toFixed(1).padStart(5);
console.log(`${w.title}, the fitted night, seed ${seed}, ${at} min after the touch. Person ${i}: ${s.who}.`);
console.log(`${s.status === 'aboard' ? (s.awake ? 'Awake' : 'Asleep') + ' on ' + s.where : s.status}. ${s.state.charAt(0).toUpperCase() + s.state.slice(1)}; ${s.doing}.`);
console.log('\nNow: ' + s.sees.join('; ') + '.');
console.log('\nWhat they saw themselves:'); for (const e of s.saw) console.log(`  ${m(e.t)}  ${e.what}`); if (!s.saw.length) console.log('  nothing');
console.log('\nWhom they asked, and what they were told:'); for (const e of s.turns) console.log(`  ${m(e.t)}  ${e.what}`); if (!s.turns.length) console.log('  nobody');
console.log('\nWhat they hold, and whose word it is:'); for (const b of s.believed) console.log(`  ${b.subject}: ${b.sure.toFixed(2)} sure, from ${b.from}${b.removes ? ' (' + b.removes + (b.removes === 1 ? ' remove' : ' removes') + ' from ' + b.first + ')' : ''}, ${b.minutesAgo} min ago`); if (!s.believed.length) console.log('  nothing');
console.log('\nWhat they did:'); for (const e of s.did) console.log(`  ${m(e.t)}  ${e.what}`); if (!s.did.length) console.log('  nothing yet');
console.log('\nTheir own people:'); for (const o of s.own) console.log(`  ${o.who}: ${o.status === 'aboard' ? (o.here ? 'with them' : 'on ' + o.where + (o.below ? ' (' + o.decks + (o.decks === 1 ? ' deck' : ' decks') + ' below)' : '')) + ', ' + o.doing : o.status}`); if (!s.own.length) console.log('  travelling alone');
if (s.own.length) console.log(`  ${s.below ? s.below + ' of them below' : 'none of them below'}${s.leftAlone ? '; went on without them' : ''}`);
