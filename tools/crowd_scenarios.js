// crowd_scenarios.js: the physical nights the people's scaffold is run on (crowd/crowd.js). Each is the blank preset
// with holes punched by hand at a set time, stepped by the core and the plant as the page steps a preset, and recorded.
// Nothing here is the 1912 timetable except 'bow', which is the 1912 damage itself, opened late.
'use strict';
const path = require('path');
const root = path.join(__dirname, '..');
const C = require(path.join(root, 'core/core.js')), SC = require(path.join(root, 'core/scenarios.js')), Sys = require(path.join(root, 'core/systems.js'));
const X = require(path.join(root, 'crowd/crowd.js')), PB = require(path.join(root, 'core/readers/people.js')), Plan = require(path.join(root, 'crowd/plan.js'));   // her plan rides on every ground; nothing reads it unless a night asks (population's berths, P.gates)

const T0 = 600;                                   // s: ten quiet minutes first
const hole = (k, area, side, t) => Object.assign(SC.zoneHole(k, area, 3.0, side || 'starboard'), { tOpen: t === undefined ? T0 : t });
const SCEN = {
  none: { title: 'a quiet night: no damage', holes: () => [] },
  mid: { title: 'two holes amidships (boiler rooms 3 and 2), 0.1 m2 each', holes: () => [hole(7, 0.1), hole(8, 0.1)] },
  mid4: { title: 'four holes amidships (boiler rooms 4 to 1), 0.5 m2 each', holes: () => [6, 7, 8, 9].map(k => hole(k, 0.5)) },
  bow: { title: 'the 1912 damage along the starboard bow', holes: () => SC.icebergDamage(SC.CALIBRATED_AREA).map(o => Object.assign(o, { tOpen: T0 })) },
  stern: { title: 'three holes aft (electric room and both tunnels), 0.5 m2 each', holes: () => [12, 13, 14].map(k => hole(k, 0.5)) },
  fast: { title: 'six large holes amidships, 1.5 m2 each', holes: () => [5, 6, 7, 8, 9, 10].map(k => hole(k, 1.5)) },
  port1: { title: 'one hole to port amidships (boiler room 3), 0.6 m2', holes: () => [hole(7, 0.6, 'port')] },
};

// the recorded night of a scenario; extra: more holes; shift: seconds to move every hole later
function world(name, opts) {
  opts = opts || {};
  const ship = C.buildShip(), sim = C.createSim(ship, {}, { openings: [], coalListDeg: 2.0 });
  Sys.attach(sim, {});
  const holes = SCEN[name].holes().concat(opts.extra || []);
  for (const o of holes) { if (opts.shift) o.tOpen += opts.shift; C.addOpening(sim, o); }
  const G = X.ground(ship, sim.doorOpen, Plan);
  const t0 = Date.now();
  const W = X.record(sim, (s) => { C.step(s); Sys.step(s); }, opts.tEnd || 4 * 3600, G, PB.STATION);
  return { name, title: SCEN[name].title, ship, G, W, sim, holes, PB, ms: Date.now() - t0, tHole: T0 + (opts.shift || 0) };
}

// ---- the designer's sums and the fitted set: crowd/designer.js (shared with the page)
const D = require(path.join(root, 'crowd/designer.js')), designer = D.designer;

// ---- nights recorded from a watch (core/night.js: the model under way, with her engines, her wheel and the ice), so that
// the people have more to go on than water. 'quiet' and the three after it have no ice within reach and no damage.
const N = require(path.join(root, 'core/night.js')), Mo = require(path.join(root, 'core/motion.js'));
const far = () => Object.assign(N.historic(), { lead: 1e7 });                 // the same ship and course, the ice a season away
const at = (after, type, value) => ({ when: 'start', after, type, value });
const WATCH = {
  quiet: { title: 'a quiet watch: full ahead, no ice, no order', spec: far, script: () => [] },
  astern: { title: 'no ice, no damage: full astern ten minutes in, full ahead again ten minutes later', spec: far, script: () => [at(T0, 'telegraph', 'full astern'), at(T0 + 600, 'telegraph', 'full ahead')] },
  stop: { title: 'no ice, no damage: the engines stopped ten minutes in, and left stopped', spec: far, script: () => [at(T0, 'telegraph', 'stop')] },
  hardover: { title: 'no ice, no damage: the wheel hard over ten minutes in, amidships five minutes later', spec: far, script: () => [at(T0, 'helm', 40), at(T0 + 300, 'helm', 0)] },
  night1912: { title: 'the watch of 14 April 1912, with its own orders', spec: () => N.historic(), auto: true },
  // the same ship, course and ice, and nobody's orders: what is done about the ice is the people's bridge's to do
  ice: { title: 'the ice of 14 April 1912 ahead, and no order but the bridge\'s own', spec: () => N.historic(), script: () => [], long: true },
  // the same, the watch begun two minutes before the model's sighting (the ice 1.85 km ahead), so that a lookout of the
  // people's own has room to see it sooner or later than the model's rule; opts.kn: her speed; opts.lead: seconds before it
  iceFar: { title: 'the same ice, 1.85 km ahead when the watch begins', spec: (o) => Object.assign(N.historic(o && o.kn), { lead: (o && o.lead) || 120 }), script: () => [], long: true },
};
// opts.log: the orders of a night already lived (its watch's own log), given again on their steps in place of the script.
// The watch is opened and not yet stepped: { rec } writes its rows on demand (X.recorder), { port } gives an order of the
// people's bridge to the ship through the watch's own log. tHole is read when asked, since a touch may be yet to come.
function open(name, opts) {
  opts = opts || {};
  const sc = WATCH[name], ship = C.buildShip();
  const sim = N.create(ship, sc.spec(opts), opts.log ? { script: opts.log.map(o => ({ k: o.k, type: o.type, value: o.value, arg: o.arg })), readers: false } : sc.auto ? { auto: true, readers: false } : { script: sc.script(), readers: false });
  const G = X.ground(ship, sim.doorOpen, Plan), n0 = Math.abs(sim.mo.nP) || 1, KN = Mo.KN || 1852 / 3600;
  const cues = X.watchCues(n0, KN);
  const rec = X.recorder(sim, N.step, opts.tEnd || (sc.auto || sc.long ? 4 * 3600 : 5400), G, PB.STATION, { over: (s) => N.over(s), cues });
  // an order due now is given now; one due later joins the watch's scripted orders still to come, and is given on the
  // model's own step at its time (to the quarter second, where the people's tick is five); so does a standing order for
  // the moment she strikes ({ when: 'touch' })
  const port = (o) => {
    if (o.type !== 'helm' && o.type !== 'telegraph') throw new Error('the port takes the wheel and the engines only: ' + o.type);
    const w = sim.night;
    if (o.when === 'touch' || o.at > sim.t + 1e-9) { w.script = (w.script || []).concat([o.when === 'touch' ? { when: 'touch', after: o.after, type: o.type, value: o.value, arg: o.arg } : { when: 'start', after: o.at, type: o.type, value: o.value, arg: o.arg }]); const d = new Uint8Array(w.script.length); if (w.did) d.set(w.did); w.did = d; }
    else N.act(sim, o.type, o.value, o.arg);
  };
  return { name, title: sc.title, ship, G, W: rec.W, rec, port, sim, PB, get tHole() { return sc.auto || sc.long ? sim.night.tTouch : T0; } };
}
// the whole watch recorded at once, as before
function watch(name, opts) {
  const t0 = Date.now(), w = open(name, opts); w.rec.need(Infinity);
  return { name, title: w.title, ship: w.ship, G: w.G, W: w.W, sim: w.sim, PB, ms: Date.now() - t0, tHole: w.tHole };
}
// the watch recorded as the people live it, the bridge's seat having the wheel and the engines: pass conn(w) to X.create
function live(name, opts) { return open(name, opts); }
const conn = (w, more) => Object.assign({ live: w.rec, conn: true, port: w.port }, more || {});
// the bridge's night as the record has it (crowd/designer.js, FIT1912; v13): the designer aboard, and the fitted set
const FIT1912 = D.FIT1912, POP1912 = D.POP1912;   // POP1912: population's options on the fitted night (her people berthed where her cabins were)
const fitted = (more) => Object.assign({ designer, P: Object.assign({}, FIT1912) }, more || {});
module.exports = { SCEN, T0, world, hole, C, SC, X, PB, Plan, WATCH, watch, live, conn, FIT1912, POP1912, fitted, designer };
