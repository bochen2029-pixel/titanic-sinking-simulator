/*
 * The designer's sums (crowd/crowd.js, opts.designer; docs/DESIGN_minds_at_scale_v7, v8 and v14): the model itself, run on
 * what he has been told and nothing else. Each compartment he knows to be open to the sea is given one hole, low on one
 * side, in an undamaged ship, and the core is stepped until she founders or four hours pass; how far she has settled (the
 * sea's height against her boat deck's edge, the mean of the boats' stations) is kept minute by minute. He does not know
 * how badly she is holed, so he does the sum for three sizes of hole and takes the size by which she would have settled,
 * so long after the first word of water, as far as she has (between two sizes, in proportion). Her slope was tried first
 * and misleads: early on it measures how lopsided the flooding is, not how much (results: e136b). Whether she floats is
 * the firm part of his answer; his minutes are as good as that one reading. Kept by set of compartments and size.
 *
 * A sum is a job that can be worked a few steps at a time, so that a page can do them between its frames (about eight
 * seconds of sums for one word, too long for one frame) and a tool can do them at once:
 *   designer(zones, obs)   his word, { floats, minutes, area, damage }. Whatever sums it needs and has not are done at once
 *   need(zones, obs)       the sums that word would need and that are not done: [] when designer() would not wait
 *   want(zones, obs)       start them
 *   pump(n)                work the sums begun, n steps of the model in all; returns how many are still to finish
 * The same word comes out whichever way the sums were worked.
 *
 * FIT1912: the bridge's night as the record has it (docs/DESIGN_minds_at_scale_v13_2026-12-01.md), for crowd.js's opts.P,
 * with the designer aboard. Two rules of cause (crowd/crowd.js, off by default): the call to the passengers waits for his
 * word (callOnWord); the order to the boats waits for boats to go to (boatsFirst: any number from 3 to 14 gives the same
 * night, since the fourteen lifeboats are worked side by side). One fitted number: his tour of inspection (reckon), set so
 * that on the 1912 watch the boats are uncovered 20 min after the touch, the record's time (core/readers/people.js).
 * waitDesigner only has to outlast it. Then six numbers of the people at the boats, fitted boat by boat (v15, at FIT1912
 * below). It lives here and not in the engine: the people's code names no night.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('../core/core.js'), require('../core/scenarios.js'), require('../core/systems.js'), require('../core/readers/people.js'));
  else root.TitanicDesigner = factory(root.TitanicCore, root.TitanicScenarios, root.TitanicSystems, root.TitanicPeople);
})(typeof self !== 'undefined' ? self : this, function (C, SC, Sys, PB) {
  'use strict';
  const AREAS = [0.3, 1, 3], sums = new Map(), jobs = new Map();
  const keyOf = (zones, area) => zones.join(',') + '@' + area;
  function start(zones, area) {
    const ship = C.buildShip(), sim = C.createSim(ship, {}, { openings: [], coalListDeg: 2.0 }); Sys.attach(sim, {});
    for (const k of zones) { try { C.addOpening(sim, Object.assign(SC.zoneHole(k, area, 3.0, 'starboard'), { tOpen: 0 })); } catch (e) { /* a compartment the presets cannot hole */ } }
    const ST = PB.STATION, mean = () => { const F = C.frameOf(sim); let s = 0; for (const p of ST) s += C.worldZ(F, p.x, p.y, p.z); return s / ST.length; };
    return { key: keyOf(zones, area), sim, mean, h0: mean(), sink: [0], wetAt: new Array(16).fill(Infinity), next: 60 };
  }
  // n steps of the model at most; the steps taken. The sum is done, and kept, when she founders or four hours pass
  function work(job, n) {
    const sim = job.sim; let did = 0;
    while (did < n && sim.t < 4 * 3600 && !sim.foundered) {
      C.step(sim); Sys.step(sim); did++;
      if (sim.t >= job.next) { job.sink.push(job.h0 - job.mean()); for (let z = 0; z < 16; z++) if (job.wetAt[z] === Infinity) { let vz = 0; for (let m = z * 4; m < z * 4 + 4; m++) vz += C.spaceWater(sim, m); if (vz > 10) job.wetAt[z] = sim.t / 60; } job.next += 60; }
    }
    if (!(sim.t < 4 * 3600 && !sim.foundered)) { sums.set(job.key, { floats: !sim.foundered, minutes: sim.foundered ? sim.t / 60 : null, sink: job.sink, wetAt: job.wetAt }); jobs.delete(job.key); }
    return did;
  }
  const begin = (zones, area) => { const key = keyOf(zones, area); if (!sums.has(key) && !jobs.has(key)) jobs.set(key, start(zones, area)); return key; };
  function sumsFor(zones, area) { const key = begin(zones, area); if (!sums.has(key)) work(jobs.get(key), Infinity); return sums.get(key); }
  // the compartments he takes as holed. Water reported where his last sums already had it by now is her flooding on as he
  // said it would, and changes only how fast; water where his sums had none is damage he did not know of
  function damageOf(zones, obs, said) {
    if (!(obs && obs.damage)) return zones.slice();
    const damage = obs.damage.slice(); for (const z of zones) if (!damage.includes(z) && !(said[z] <= obs.minutes + 10)) damage.push(z); damage.sort((p, q) => p - q);
    return damage;
  }
  // obs: { sink: how far she has settled, m; minutes: since the bridge first knew of water; damage: the compartments his
  // last word took as holed }
  function designer(zones, obs) {
    const damage = damageOf(zones, obs, obs && obs.damage ? sumsFor(obs.damage, AREAS[1]).wetAt : null);
    const runs = AREAS.map(ar => sumsFor(damage, ar)); let j = 1, w = 0;
    if (obs && obs.minutes >= 1 && obs.sink !== undefined) {
      const tl = runs.map(r => r.sink[Math.min(Math.round(obs.minutes), r.sink.length - 1)]);
      if (obs.sink <= tl[0]) j = 0; else if (obs.sink >= tl[2]) j = 2; else { j = obs.sink < tl[1] ? 0 : 1; w = (obs.sink - tl[j]) / Math.max(1e-9, tl[j + 1] - tl[j]); }
    }
    const lo = runs[j], hi = runs[Math.min(j + 1, 2)], near = w < 0.5 ? lo : hi, area = AREAS[j] * C.pow(AREAS[Math.min(j + 1, 2)] / AREAS[j], w);
    if (near.floats) return { floats: true, minutes: null, area, damage };
    const ml = lo.floats ? hi.minutes : lo.minutes, mh = hi.floats ? lo.minutes : hi.minutes;
    return { floats: false, minutes: Math.max(5, C.exp((1 - w) * C.log(ml) + w * C.log(mh)) - (obs ? obs.minutes : 0)), area, damage };   // what is left of her, from now
  }
  // the sums that word needs: his last sums first (they say which compartments are new damage), then the three sizes
  function wanted(zones, obs) {
    if (obs && obs.damage) { const k = keyOf(obs.damage, AREAS[1]); if (!sums.has(k)) return [[obs.damage, AREAS[1]]]; }
    const damage = damageOf(zones, obs, obs && obs.damage ? sums.get(keyOf(obs.damage, AREAS[1])).wetAt : null);
    return AREAS.filter(ar => !sums.has(keyOf(damage, ar))).map(ar => [damage, ar]);
  }
  const need = (zones, obs) => wanted(zones, obs).map(([z, ar]) => keyOf(z, ar));
  const want = (zones, obs) => wanted(zones, obs).map(([z, ar]) => begin(z, ar));
  function pump(n) { for (const job of Array.from(jobs.values())) { if (n <= 0) break; n -= work(job, n); } return jobs.size; }
  const FIT1912 = {
    callOnWord: 1, boatsFirst: 4, reckon: 980, waitDesigner: 3000,   // reckon: 900 until v17, whose people (the record's own, where her cabins were) bring the bridge its first word about a minute sooner
    // who is awake and who is on deck (v16; the record: docs/research/RESEARCH_who_was_awake_and_on_deck_v1_2026-12-01.md).
    // Four mechanisms, each the record's, and no number searched for:
    //   nobody was woken by her list (tiltWake: above any slope she has before her last minutes);
    //   a slope tells a person something from 2.7 degrees, where the fit at the boats below puts it (tiltSee), and only
    //   as it lasts: a list that comes and goes inside ten minutes is not felt as her sinking (sustain);
    //   the crew keep it from the passengers until they hold the bridge's order (crewQuiet);
    //   the boats are uncovered on the designer's word, and the passengers are called once boats are cleared: they are
    //   called up to boats, not to an empty deck (uncoverOnWord, callFirst: any number from 3 to 14 gives the same night)
    tiltWake: 8, tiltSee: 2.7, sustain: 600, crewQuiet: 1, uncoverOnWord: 1, callFirst: 4,
    // asking is an act (v17): a passenger given an order by a passenger asks where he had it, and takes it as the crew's
    // word if he can name them ("Where did you get those orders?" "From the captain": Mrs Ryerson, US Senate Inquiry, Day 16)
    asking: 1,
    // class as geography (v17): her barriers are kept (crowd/plan.js), and a steward rouses his section on the bridge's
    // order or on water in his own section, and not on word of water elsewhere
    gates: 1, roundsOnOrder: 1,
    // the people at the boats (v15; node tools/calibrate_crowd.js, its table in the commit): the law for stepping forward to a
    // boat, fitted to the record boat by boat (when each of the eighteen was lowered and how many were in her:
    // core/readers/people.js, BOATS[i].rec). In words: on the order alone hardly anyone steps forward (two in a hundred
    // in an hour); her slope persuades between 2.7 and 3.9 degrees, where the boats reader's own fit has it; having seen
    // the water and a boat already gone count for little. Searched again after v16's mechanisms (the same basin)
    boardBase: -10.125, boardSlope: 3.875, boardFrom: 3.16875, boardFull: 4.04375, boardSeen: 0.125, boardGone: 0.5625,
  };
  // the fitted night's people (crowd.js, population's options): berthed where her cabins were (crowd/plan.js), the room
  // stewards with their sections (v17)
  const POP1912 = { berths: 1 };
  return { AREAS, designer, sumsFor, need, want, pump, pending: () => jobs.size, done: () => sums.size, FIT1912, POP1912 };
});
