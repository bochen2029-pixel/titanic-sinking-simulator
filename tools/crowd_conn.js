// crowd_conn.js: the ship answers the bridge. A watch is recorded as the people live it (tools/crowd_scenarios.js, live),
// and the people's bridge has the wheel and the engines (crowd/crowd.js, opts.conn): what its seat orders goes to the
// ship through the watch's own log, and the people then live on the night those orders made.
//   node tools/crowd_conn.js            both tables
//   node tools/crowd_conn.js astern     the order nobody can account for, with and without a master who countermands it
//   node tools/crowd_conn.js ice        the ice of 14 April 1912 ahead, and five bridges
'use strict';
const S = require('./crowd_scenarios.js'), X = S.X, N = require('../core/night.js');
const { CONN } = require('./crowd_personas.js');
const which = process.argv[2] || 'both', SEED = 1912;
const night = (w, opts) => { const pop = X.population(w.G, SEED, {}), st = X.create(w.G, w.W, pop, Object.assign({ boats: S.PB }, opts || {})); let lo = 1e9, up = 0; while (st.k * X.DT <= w.W.tEnd + X.DT && !(w.W.founderK >= 0 && st.k > w.W.founderK + 1)) { X.step(st); const c = X.counts(st); if (c.asleep < lo) lo = c.asleep; if (c.up > up) up = c.up; } st.least = lo; st.mostUp = up; return st; };
const min = (s) => (s / 60).toFixed(1), pad = (s, n) => String(s).padEnd(n), lpad = (s, n) => String(s).padStart(n);
const woken = (st, f) => { let n = 0, k = 0; for (let i = 0; i < st.N; i++) if (st.pop.role[i] <= 2 && !st.pop.awake0[i] && f(st.G.zone[st.pop.home[i]])) { n++; if (st.tWake[i] >= 0) k++; } return (100 * k / n).toFixed(0) + ' %'; };
const said = (st, t0) => st.orders.length ? st.orders.map(o => (o.type === 'helm' ? 'wheel ' : '') + o.value + (o.when ? ' ' + o.after + ' s after the touch' : ' at ' + (o.at - t0).toFixed(1) + ' s')).join('; ') : 'none';

if (which === 'both' || which === 'astern') {
  console.log('Full astern ten minutes into a quiet watch, by an order nobody on the bridge can account for (seed ' + SEED + ').');
  console.log('The script puts her ahead again ten minutes later. With the conn, the master may do it himself when he comes.\n');
  console.log(pad('the bridge', 26) + lpad('astern for', 11) + lpad('slowest', 9) + lpad('woken fwd', 11) + lpad('aft', 6) + lpad('least asleep', 14) + lpad('most on deck', 14) + '  the bridge\'s own orders (s after the first order)');
  for (const p of ['gives no order', 'the master countermands']) {
    const w = S.live('astern'), st = night(w, S.conn(w, { bridgeMind: CONN[p] })), cue = w.W.cue; let ast = 0, slow = 1e9;
    for (let k = 0; k < w.W.rows; k++) { if (cue.tel[k] < 0) ast++; if (cue.kn[k] < slow) slow = cue.kn[k]; }
    const mEv = st.events.find(e => e.kind === 'the master comes to the bridge');
    console.log(pad(p, 26) + lpad(min(ast * X.DT) + ' min', 11) + lpad(slow.toFixed(1) + ' kn', 9) + lpad(woken(st, z => z <= 4), 11) + lpad(woken(st, z => z >= 10), 6) + lpad(st.least, 14) + lpad(st.mostUp, 14) + '  ' + said(st, S.T0) + (mEv ? ' (the master on the bridge at ' + (mEv.t - S.T0).toFixed(0) + ' s)' : ''));
  }
  console.log('');
}

if (which === 'both' || which === 'ice') {
  console.log('The ice of 14 April 1912 ahead: the same ship, speed, course, ice and lookout, the same 2,201 people (seed ' + SEED + ').');
  console.log('What is done about it is the bridge\'s seat\'s: asked at the people\'s first tick after the lookout\'s call, its order due 20.5 s after the call');
  console.log('(the model\'s 1912 delay) unless the row says otherwise. Nothing is fitted.\n');
  const line = (name, w, st) => {
    const nt = w.sim.night, tB = nt.tBells, tT = nt.tTouch, B = st.bridge, c = X.counts(st), end = w.W.founderK >= 0;
    const m = (v) => v < 0 ? 'never' : min(v - (tT >= 0 ? tT : tB));
    console.log(pad(name, 40) + '| ' + pad(said(st, tB), 122) + '| ' + pad(N.verdict(w.sim), 96) + '| ' + pad(end ? 'handed to her fall ' + min(w.W.founderK * X.DT - tT) + ' min after the touch' : 'still afloat ' + min(w.W.tEnd - (tT >= 0 ? tT : tB)) + ' min on, where the recording ends', 44) + '| call ' + pad(m(B.call), 6) + ' boats ' + pad(m(B.abandon), 6) + '| ' + lpad(c.boats, 5) + ' in boats, ' + lpad(c.down + c.lost, 5) + ' lost, ' + lpad(c.aboard, 5) + ' aboard');
  };
  console.log(pad('the bridge', 40) + '| ' + pad('its orders (due, s after the lookout\'s call)', 122) + '| ' + pad('what the ice did', 96) + '| ' + pad('the ship', 44) + '| the people (min after the touch, or the call of ice)');
  for (const p of ['gives no order', 'the 1912 orders', 'her head to port', 'her head to port, at once', 'her head to port, the engines stopped', 'her head to port, full astern', 'full astern, the wheel as it was', 'her head to starboard']) {
    const w = S.live('ice'), st = night(w, S.conn(w, { bridgeMind: CONN[p] })); line(p, w, st);
  }
  { const w = S.watch('night1912'), st = night(w, {}); line('(the 1912 orders, as the model has them)', w, st); }
}
