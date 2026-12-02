// crowd_talk.js: exchanges from two real nights, said aloud by a writer and a picker (crowd/words.js). No key, nothing sent.
// Every turn printed is the engine's own act (crowd/crowd.js with P.asking: the events 'asks', 'is answered' and 'is told
// it is nothing', each with who, of whom, about what, how sure and at how many removes). The tool chooses nothing but
// which person to follow. Every line printed is [appearance]; what passed between them is the typed claim.
//   node tools/crowd_talk.js [seed] [person on the 1912 watch, by number]
'use strict';
const S = require('./crowd_scenarios.js'), X = S.X, Wd = require('../crowd/words.js');
const seed = +(process.argv[2] || 1912), chosen = process.argv[3] === undefined ? -1 : +process.argv[3];
const who = (st, i) => { const p = st.pop, r = p.role[i]; return { crew: r > 2, cls: r > 2 ? 3 : r, man: p.sex[i] === 1 && !p.child[i], child: p.child[i] === 1, rough: r === X.ROLE.ENG || r === X.ROLE.DECK }; };
const label = (st, i) => X.seatView(st, i).who;
const TURN = new Set(['asks', 'is answered', 'is told it is nothing']);
// one turn of the engine's, said: the act and the claim are the event's; the writer writes, the guard refuses, the picker picks
function say(st, e, n, show) {
  const other = e.kind === 'asks' ? e.x.of : e.x.by, engines = st.beat > 0.3 ? (st.rev < -0.2 ? ['gone astern', 'going astern'] : Math.abs(st.rev) < 0.05 ? ['stopped', 'stopping'] : ['changed', 'changing her beat']) : null;
  const tn = Wd.turn(e.kind, e.x, { otherCrew: st.pop.role[other] > 2, engines, place: (z) => X.PLACE[z] });
  const from = tn.by === 'self' ? e.i : other, to = tn.by === 'self' ? other : e.i, claim = tn.claim;
  const ctx = { speaker: who(st, from), listener: who(st, to), claim, hurry: st.A[from] >= 3 ? 0.8 : st.A[from] >= 2 ? 0.5 : 0.2, view: X.seatText(X.seatView(st, from)) };
  const written = Wd.candidates(tn.act, ctx, seed + n), g = Wd.guard(written, claim), line = Wd.pick(g.ok, ctx, null, seed + n);
  console.log(`\n  ${n}. ${label(st, from)} -> ${label(st, to)}: ${tn.act.toUpperCase()} (${claim.subject}${claim.place ? ', ' + claim.place : ''}${claim.sure !== undefined ? `; held ${claim.sure.toFixed(2)} sure at ${claim.rem} remove${claim.rem === 1 ? '' : 's'}` : ''}). The engine's event: "${e.kind}"`);
  console.log(`     written ${written.length}; refused by the guard ${g.refused.length}${g.refused.length ? ' (such as: "' + g.refused[0].text + '")' : ''}`);
  if (show) for (const k of g.ok) console.log(`       ${k === line ? '>' : ' '} ${k.text}`);
  console.log(`     SAID: "${line ? line.text : '(nothing fits: silence)'}"`);
  return { ctx, ok: g.ok };
}
// the night stepped, each new event handed to `each` while the people stand as they stood when it happened
function live(w, opts, each, popOpts) {
  const pop = X.population(w.G, seed, popOpts || {}), st = X.create(w.G, w.W, pop, Object.assign({ boats: w.PB }, opts)); let seen = 0;
  while (st.k * X.DT <= w.W.tEnd + X.DT) { X.step(st); for (; seen < st.events.length; seen++) if (each(st, st.events[seen]) === false) return st; }
  return st;
}

// ---- 1. the quiet night, full astern: someone uneasy asks a crewman, who knows of nothing
{
  const w = S.watch('astern'); let n = 0, first = null, sent = null;
  live(w, { P: { asking: 1 } }, (st, e) => {
    if (!TURN.has(e.kind) || (first !== null && e.i !== first)) return true;
    if (first === null) { if (e.kind !== 'asks') return true; first = e.i; console.log(`1. ${w.title}. ${((st.t - w.tHole) / 60).toFixed(1)} min after the order, on ${X.seatView(st, e.i).where}.`); }
    const r = say(st, e, ++n, true); if (!sent) sent = r;
    return n < 2;
  });
  if (sent) console.log('\n     what a picking mind would be sent for turn 1 (nothing is sent): ' + JSON.stringify(Wd.request(sent.ctx.view, sent.ok)).slice(0, 420) + ' ...');
}
// ---- 2. the 1912 watch, the fitted night: one woman's exchanges, all of them, from the touch to the boat deck
{
  const w = S.watch('night1912'), opts = S.fitted(), isCrew = (st, j) => st.pop.role[j] > 2;
  let i = chosen;
  if (i < 0) {                                    // the first woman, travelling with others, who lives Mrs Ryerson's sequence: told it is nothing; later given the order by a passenger who, asked, names the crew
    const st = live(w, opts, () => true, S.POP1912), pop = st.pop;
    for (let p = 0; p < st.N && i < 0; p++) {
      if (pop.role[p] !== 0 || pop.sex[p] === 1 || pop.child[p] || pop.parties[pop.party[p]].mem.length < 2) continue;
      const mine = st.events.filter(e => e.i === p), t0 = mine.find(e => e.kind === 'is told it is nothing');
      const q = t0 && mine.find(e => e.kind === 'is answered' && e.x.kind === 'order' && !isCrew(st, e.x.by) && e.t > t0.t);
      if (q && mine.some(e => e.kind === 'goes for their own' && e.t >= q.t && e.t - q.t <= 600)) i = p;
    }
  }
  if (i < 0) console.log('\n2. nobody on this night lives that sequence (another seed will)');
  else {
    let n = 0, head = false;
    live(w, opts, (st, e) => {
      if (e.i !== i) return true;
      if (!head) { head = true; const pt = st.pop.parties[st.pop.party[i]]; console.log(`\n2. ${w.title}, the fitted night. Person ${i}: ${label(st, i)}, in a party of ${pt.mem.length}, berthed on ${X.FL[w.G.fl[st.pop.home[i]]]} deck.`); }
      const at = `T+${((e.t - w.tHole) / 60).toFixed(1)} min`;
      if (TURN.has(e.kind)) { console.log(`\n   [${at}, ${X.seatView(st, i).where}]`); say(st, e, ++n, e.kind === 'is answered' || (e.kind === 'asks' && e.x.s >= 16)); }
      else if (e.kind !== 'hears') console.log(`\n   [${at}] she ${e.kind === 'on the boat deck' ? 'is on the boat deck' : e.kind === 'into a boat' ? 'is put into a boat' : e.kind.replace('their own', 'her own')}${typeof e.x === 'string' ? ' (' + e.x + ')' : ''}`);
      return e.kind !== 'into a boat';
    }, S.POP1912);
  }
}
