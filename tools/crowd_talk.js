// crowd_talk.js: two moments from two real nights, said aloud by a writer and a picker (crowd/words.js). No key, nothing sent.
// The acts and claims are the engine's own: the night is stepped until the event happens, and the two people in it are
// then read as they stand. Every line printed is [appearance]; what was passed between them is the typed claim.
//   node tools/crowd_talk.js [seed]
'use strict';
const S = require('./crowd_scenarios.js'), X = S.X, Wd = require('../crowd/words.js');
const seed = +(process.argv[2] || 1912);
const who = (st, i) => { const p = st.pop, r = p.role[i]; return { crew: r > 2, cls: r > 2 ? 3 : r, man: p.sex[i] === 1 && !p.child[i], child: p.child[i] === 1, rough: r === X.ROLE.ENG || r === X.ROLE.DECK }; };
const label = (st, i) => X.seatView(st, i).who;
const claimOf = (st, i, s) => ({ sure: st.conf[i * X.NS + s], rem: st.hops[i * X.NS + s] });
function turn(st, n, from, to, act, claim, hurry, show) {
  const ctx = { speaker: who(st, from), listener: who(st, to), claim, hurry, view: X.seatText(X.seatView(st, from)) };
  const written = Wd.candidates(act, ctx, seed + n), g = Wd.guard(written, claim), line = Wd.pick(g.ok, ctx, null, seed + n);
  console.log(`\n  ${n}. ${label(st, from)} -> ${label(st, to)}: ${act.toUpperCase()}${claim.subject !== 'none' ? ' (' + claim.subject + (claim.place ? ', ' + claim.place : '') + (claim.sure !== undefined ? `; held ${claim.sure.toFixed(2)} sure at ${claim.rem} remove${claim.rem === 1 ? '' : 's'}` : '') + ')' : ''}`);
  console.log(`     written ${written.length}; refused by the guard ${g.refused.length}${g.refused.length ? ' (such as: "' + g.refused[0].text + '")' : ''}`);
  if (show) for (const k of g.ok) console.log(`       ${k === line ? '>' : ' '} ${k.text}`);
  console.log(`     SAID: "${line ? line.text : '(nothing fits: silence)'}"`);
  return { ctx, ok: g.ok };
}
function until(w, test) {
  const pop = X.population(w.G, seed, {}), st = X.create(w.G, w.W, pop, { boats: w.PB }); let seen = 0;
  while (st.k * X.DT <= w.W.tEnd) { X.step(st); for (; seen < st.events.length; seen++) { const hit = test(st, st.events[seen]); if (hit) return { st, e: st.events[seen], hit }; } }
  return null;
}

// ---- 1. the quiet night, full astern: someone uneasy asks a crewman who knows of nothing
{
  const w = S.watch('astern');
  const m = until(w, (st, e) => { if (e.kind !== 'is told it is nothing') return null; for (let j = 0; j < st.N; j++) if (st.pop.role[j] === X.ROLE.STEW && !st.status[j] && st.awake[j] && st.node[j] === st.node[e.i] && st.A[j] < 1.5) return { crew: j }; return null; });
  const st = m.st, i = m.e.i, j = m.hit.crew, how = st.rev < -0.2 ? ['gone astern', 'going astern'] : Math.abs(st.rev) < 0.05 ? ['stopped', 'stopping'] : ['changed', 'changing her beat'];
  console.log(`1. ${w.title}. ${((st.t - w.tHole) / 60).toFixed(1)} min after the order, on ${X.seatView(st, i).where}. The engine's own event: "${m.e.kind}".`);
  const a = turn(st, 1, i, j, 'ask', { subject: 'engines', how: how[0], how2: how[1], sure: 0.9, rem: 0 }, 0.2, true);
  turn(st, 2, j, i, 'reassure', { subject: 'none' }, 0.1, true);
  turn(st, 3, i, j, 'acknowledge', { subject: 'none' }, 0.1, false);
  console.log('\n     what a picking mind would be sent for turn 1 (nothing is sent): ' + JSON.stringify(Wd.request(a.ctx.view, a.ok)).slice(0, 420) + ' ...');
}
// ---- 2. the 1912 damage: a steward on his rounds gives the order, and is asked what he knows
{
  const w = S.world('bow');
  const m = until(w, (st, e) => { if (e.kind !== 'gets the order' || !(st.pop.role[e.i] <= 2) || !(e.x >= 0) || st.pop.role[e.x] !== X.ROLE.STEW || st.pop.child[e.i]) return null; let z = -1, c = 0; for (let s = 0; s < 16; s++) if (st.conf[e.x * X.NS + s] > c && st.hops[e.x * X.NS + s] >= 1) { c = st.conf[e.x * X.NS + s]; z = s; } return z >= 0 ? { z } : null; });
  const st = m.st, i = m.e.i, j = m.e.x, z = m.hit.z;
  console.log(`\n2. ${w.title}. ${((st.t - w.tHole) / 60).toFixed(1)} min after the holes, on ${X.seatView(st, i).where}. The engine's own event: "${m.e.kind}".`);
  turn(st, 1, j, i, 'order', Object.assign({ subject: 'call' }, claimOf(st, j, X.S_CALL)), 0.8, true);
  turn(st, 2, i, j, 'ask', { subject: 'none' }, 0.5, false);
  turn(st, 3, j, i, 'tell', Object.assign({ subject: 'water', place: X.PLACE[z] }, claimOf(st, j, z)), 0.8, true);
  turn(st, 4, i, j, 'acknowledge', { subject: 'none' }, 0.6, false);
}
