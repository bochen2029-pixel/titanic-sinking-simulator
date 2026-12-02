// crowd_seat.js: what a mind would be given, and asked, at two moments of a night. Nothing is sent anywhere.
// The request shape is Jev's as the crew brainstorm records it (one call carrying a state and a set of questions; a
// choice returns one of the options given, with probabilities) [read: docs/BRAINSTORM_byok_living_crew_v1, section 3;
// not checked against the live service today].
//   node tools/crowd_seat.js [scenario] [seed]
'use strict';
const S = require('./crowd_scenarios.js'), X = S.X;
const name = process.argv[2] || 'stern', seed = +(process.argv[3] || 1912);
const w = S.world(name, { tEnd: 3600 }), pop = X.population(w.G, seed, {}), st = X.create(w.G, w.W, pop, {});
let shownDuty = false, shownBridge = false, shownPax = false, nDec = 0;
const show = (title, state, question, law) => {
  console.log('\n=== ' + title + ' (' + ((st.t - w.tHole) / 60).toFixed(1) + ' min after the holes)');
  console.log(state);
  console.log('--- the question, as a request (not sent):');
  console.log(JSON.stringify({ state, questions: { next: Object.assign({ type: 'choice' }, question) } }, null, 1).split('\n').map(l => '  ' + l).join('\n'));
  console.log('--- the law answers today: ' + law);
};
while (st.k * X.DT <= w.W.tEnd && !(shownDuty && shownBridge && shownPax)) {
  X.step(st);
  for (; nDec < st.decisions.length; nDec++) {
    const d = st.decisions[nDec];
    if (d.kind === 'duty' && !shownDuty) {
      shownDuty = true;
      show('a steward who has seen water and has no orders', X.seatText(X.seatView(st, d.i), 'he has this moment seen it') + '\nHe is responsible for the passengers berthed in his section, ' + d.feats.sleepers + ' of whom are asleep. He does not know whether the bridge has been told.',
        { instructions: 'What does this man do next?', criteria: { report: 'He goes at once to the bridge to report what he has seen.', rouse: 'He starts waking the passengers in his section.' } },
        `${d.options[0]} ${d.probs[0].toFixed(2)}, ${d.options[1]} ${d.probs[1].toFixed(2)}; drawn: ${d.options[d.choice]}`);
    }
    if (d.kind === 'bridge:call' && !shownBridge) {
      shownBridge = true; const v = X.bridgeView(st);
      show('the bridge, when its clock for calling the passengers falls due', `${v.who.charAt(0).toUpperCase() + v.who.slice(1)}. ${v.reports.join('; ') || 'Nothing has been reported'}. ${v.slope.charAt(0).toUpperCase() + v.slope.slice(1)}. ${v.menAtHand} men are at hand to carry orders. Orders already given: ${[st.bridge.hands >= 0 && st.bridge.hands < st.t ? 'all hands called' : null].filter(Boolean).join(', ') || 'none'}. The ship is built to float with any two compartments flooded.`,
        { instructions: 'What does he order now?', criteria: { call: 'Rouse the passengers and send them to the boat deck with lifebelts.', hold: 'Wait for more reports before disturbing the passengers.' } },
        `${d.options[0]} ${d.probs[0].toFixed(2)}, ${d.options[1]} ${d.probs[1].toFixed(2)}; drawn: ${d.options[d.choice]}`);
    }
  }
  if (!shownPax && st.t > w.tHole + 420) {
    const cand = []; for (let i = 0; i < st.N; i++) if (pop.role[i] <= 2 && st.awake[i] && !st.moving[i] && st.A[i] >= 2 && st.A[i] < 3 && st.intent[i] === X.INT.IDLE && !pop.child[i]) cand.push(i);
    if (cand.length) {
      shownPax = true; const i = cand[Math.floor(X.u01(seed, 5, cand.length, 2) * cand.length)], v = X.seatView(st, i);
      const x = [st.A[i], Math.max(st.conf[i * X.NS + X.S_CALL], st.conf[i * X.NS + X.S_ABAN]), Math.min(1, X.depthAt(st, st.node[i])), 0, (st.tilt || 0) / 10], r = X.netRates(x);
      show('a worried passenger with no orders (one of ' + cand.length + ' at this moment)', X.seatText(v),
        { instructions: 'What does this person do in the next few minutes?', criteria: { stay: 'Stays where they are and waits to be told.', look: 'Goes to find out what is happening.', up: 'Dresses and goes up toward the open decks.' } },
        `rates per minute: look ${(60 * r[0]).toFixed(3)}, go up ${(60 * r[1]).toFixed(3)}; situation key ${X.seatKey(st, i, true)} (coarse), ${X.seatKey(st, i, false)} (fine)`);
    }
  }
}
