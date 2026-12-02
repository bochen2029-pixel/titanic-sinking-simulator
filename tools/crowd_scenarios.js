// crowd_scenarios.js: the physical nights the people's scaffold is run on (crowd/crowd.js). Each is the blank preset
// with holes punched by hand at a set time, stepped by the core and the plant as the page steps a preset, and recorded.
// Nothing here is the 1912 timetable except 'bow', which is the 1912 damage itself, opened late.
'use strict';
const path = require('path');
const root = path.join(__dirname, '..');
const C = require(path.join(root, 'core/core.js')), SC = require(path.join(root, 'core/scenarios.js')), Sys = require(path.join(root, 'core/systems.js'));
const X = require(path.join(root, 'crowd/crowd.js')), PB = require(path.join(root, 'core/readers/people.js'));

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
  const G = X.ground(ship, sim.doorOpen);
  const t0 = Date.now();
  const W = X.record(sim, (s) => { C.step(s); Sys.step(s); }, opts.tEnd || 4 * 3600, G, PB.STATION);
  return { name, title: SCEN[name].title, ship, G, W, sim, holes, PB, ms: Date.now() - t0, tHole: T0 + (opts.shift || 0) };
}

// ---- the designer's sums (crowd/crowd.js, opts.designer): the model itself, run on what he has been told and nothing
// else. Each compartment he knows to be open to the sea is given one hole, low on one side, in an undamaged ship, and the
// core is stepped until she founders or four hours pass; how far she has settled (the sea's height against her boat deck's
// edge, the mean of the boats' stations) is kept minute by minute. He does not know how badly she is holed, so he does
// the sum for three sizes of hole and takes the size by which she would have settled, so long after the first word of
// water, as far as she has (between two sizes, in proportion). Her slope was tried first and misleads: early on it
// measures how lopsided the flooding is, not how much (results: e136b). Whether she floats is
// the firm part of his answer; his minutes are as good as that one reading. Kept by set of compartments and size.
const AREAS = [0.3, 1, 3], sums = new Map();
function sumsFor(zones, area) {
  const key = zones.join(',') + '@' + area; if (sums.has(key)) return sums.get(key);
  const ship = C.buildShip(), sim = C.createSim(ship, {}, { openings: [], coalListDeg: 2.0 }); Sys.attach(sim, {});
  for (const k of zones) { try { C.addOpening(sim, Object.assign(SC.zoneHole(k, area, 3.0, 'starboard'), { tOpen: 0 })); } catch (e) { /* a compartment the presets cannot hole */ } }
  const ST = PB.STATION, mean = () => { const F = C.frameOf(sim); let s = 0; for (const p of ST) s += C.worldZ(F, p.x, p.y, p.z); return s / ST.length; };
  const h0 = mean(), sink = [0], wetAt = new Array(16).fill(Infinity); let next = 60;
  while (sim.t < 4 * 3600 && !sim.foundered) {
    C.step(sim); Sys.step(sim);
    if (sim.t >= next) { sink.push(h0 - mean()); for (let z = 0; z < 16; z++) if (wetAt[z] === Infinity) { let vz = 0; for (let n = z * 4; n < z * 4 + 4; n++) vz += C.spaceWater(sim, n); if (vz > 10) wetAt[z] = sim.t / 60; } next += 60; }
  }
  const v = { floats: !sim.foundered, minutes: sim.foundered ? sim.t / 60 : null, sink, wetAt };
  sums.set(key, v); return v;
}
// obs: { sink: how far she has settled, m; minutes: since the bridge first knew of water; damage: the compartments his
// last word took as holed }. Water reported where his last sums already had it by now is her flooding on as he said it
// would, and changes only how fast; water where his sums had none is damage he did not know of.
function designer(zones, obs) {
  let damage = zones.slice();
  if (obs && obs.damage) { const said = sumsFor(obs.damage, AREAS[1]).wetAt; damage = obs.damage.slice(); for (const z of zones) if (!damage.includes(z) && !(said[z] <= obs.minutes + 10)) damage.push(z); damage.sort((p, q) => p - q); }
  const runs = AREAS.map(ar => sumsFor(damage, ar)); let j = 1, w = 0;
  if (obs && obs.minutes >= 1 && obs.sink !== undefined) {
    const tl = runs.map(r => r.sink[Math.min(Math.round(obs.minutes), r.sink.length - 1)]);
    if (obs.sink <= tl[0]) j = 0; else if (obs.sink >= tl[2]) j = 2; else { j = obs.sink < tl[1] ? 0 : 1; w = (obs.sink - tl[j]) / Math.max(1e-9, tl[j + 1] - tl[j]); }
  }
  const lo = runs[j], hi = runs[Math.min(j + 1, 2)], near = w < 0.5 ? lo : hi, area = AREAS[j] * Math.pow(AREAS[Math.min(j + 1, 2)] / AREAS[j], w);
  if (near.floats) return { floats: true, minutes: null, area, damage };
  const ml = lo.floats ? hi.minutes : lo.minutes, mh = hi.floats ? lo.minutes : hi.minutes;
  return { floats: false, minutes: Math.max(5, Math.exp((1 - w) * Math.log(ml) + w * Math.log(mh)) - (obs ? obs.minutes : 0)), area, damage };   // what is left of her, from now
}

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
  const G = X.ground(ship, sim.doorOpen), n0 = Math.abs(sim.mo.nP) || 1, KN = Mo.KN || 1852 / 3600;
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
// The bridge's night as the record has it (docs/DESIGN_minds_at_scale_v13_2026-12-01.md): the designer aboard, two rules of
// cause and one fitted number. The rules (crowd/crowd.js, off by default): the call to the passengers waits for the
// designer's word (callOnWord); the order to the boats waits for boats to go to (boatsFirst: any number from 3 to 14 gives
// the same night, since the fourteen lifeboats are worked side by side). The number: his tour of inspection (reckon), set
// so that on the 1912 watch the boats are uncovered 20 min after the touch, the record's time (core/readers/people.js).
// waitDesigner only has to outlast it. When the boats are ordered and when the last is away then follow, unfitted.
// It lives here and not in the engine: the people's code names no night.
const FIT1912 = { callOnWord: 1, boatsFirst: 4, reckon: 900, waitDesigner: 3000 };
const fitted = (more) => Object.assign({ designer, P: Object.assign({}, FIT1912) }, more || {});
module.exports = { SCEN, T0, world, hole, C, SC, X, PB, WATCH, watch, live, conn, FIT1912, fitted, designer };
