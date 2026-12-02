/*
 * The people aboard, first scaffold (docs/DESIGN_minds_at_scale_v1_2026-12-01.md). A library: it reads a RECORDED physical
 * night and never a sim, so nothing it does can move the model. Headless, deterministic, plain data.
 *
 *   ground(ship, doorOpen, plan)  the walking graph on the model's own deck slabs (core/readers/rooms.js: a deck's space in
 *                                 one watertight compartment on one side; 250 of them). plan (crowd/plan.js): whose
 *                                 quarters each slab is, where her cabins were, and where the barriers stand. With it
 *                                 population's opts.berths berths the people where her cabins were and gives the room
 *                                 stewards their sections, and P.gates keeps the barriers ("the gates", below)
 *   record(sim, stepFn, tEnd, G, stations, watch)
 *                                 the physical night as the people can perceive it, every DT seconds: water depth in each
 *                                 slab, her trim and list, her lights, when she founders. stepFn(sim) is the caller's own.
 *                                 watch: { over(sim), cues(sim) } for a night recorded from a watch (the model under way):
 *                                 cues gives { rev, kn, jolt, joltZone, steam, orders, warned }, kept as W.cue. With it
 *                                 the people also feel the engines' beat change and a shock, each by where they are; a
 *                                 fright with nothing behind it dies down (they are told it is nothing, go below again,
 *                                 turn in again); and the master, roused by his ship, comes to the bridge
 *   recorder(sim, stepFn, tEnd, G, stations, watch)
 *                                 the same recording made a row at a time: { W, need(k) }. create's opts.live takes it,
 *                                 and the night is then recorded as it is lived. With opts.conn the bridge's seat has the
 *                                 wheel and the engines: its answer may hold { ship: [{ type: 'helm' | 'telegraph', value }] },
 *                                 each order kept in st.orders and handed to opts.port(order), the caller's, which gives
 *                                 it to the watch through the watch's own log. The people's code holds no sim
 *                                 opts.lookout ({ eyes }): the call of ice is the people's own lookout's, by a chance per
 *                                 second that rises as the ice nears (sightStep), in place of the watch's sighting rule
 *   population(G, seed, opts)     2,201 synthetic people: class or crew department, sex, child, party, berth, awake or not
 *   create(G, W, pop, opts)       a night's state;  step(st);  run(st, tEnd). opts.boats: the boats reader
 *                                 (core/readers/people.js), whose own handling of the boats then takes the people who
 *                                 come forward on the boat deck, one by one ("the boats", below)
 *                                 opts.bridgeMind(view): a mind in the bridge's seat. It is asked only when what the bridge
 *                                 knows changes, and answers with standing orders until it changes again: a rate per
 *                                 second for each order not yet given ({ hands, call, abandon, sound }; one left out is
 *                                 the law's), and, with the boats, { rule: { S, P }, fill }. Null: the law's
 *                                 opts.designer(zones, obs): a mind in the seat of the man who knows what she will bear. At the
 *                                 first word of water the bridge sends for him; on the bridge he is told which
 *                                 compartments are known to be open to the sea, and after his sums answers
 *                                 { floats, minutes } (obs: how far she has settled, her slope, and the minutes since the first word of water). The bridge then holds or orders the boats on his word, not on its
 *                                 own count of compartments. Any function may sit there; the scenarios give the model itself
 *                                 opts.law(x, rates, st, i): a stand-in for the passengers' decision law (a table, a
 *                                 fitted formula, a network), given the same five inputs and filling the same three rates
 *   counts(st), fates(st)         what happened, as numbers
 *   NET, netRates(x), lawRates(x) the decision law of a passenger twice: as weights written by hand, and in plain words
 *
 * How a person works. Evidence raises an alarm level A in [0, 4]: 1 uneasy, 2 concerned (tells others), 3 believes she is in
 * danger, 4 has seen the water. It comes from what reaches THEM: water in their slab or the next, her slope, the lights,
 * what someone in the same slab says, a knock, what the people round them are doing. With nothing new it fades.
 * Each thing a person may do has a rate (per second of ship's time) that depends on that state; each rate runs a clock
 * (an exponential threshold drawn once, keyed by the night's seed, the person, the purpose and how many times it has
 * fired), and the clock fires when the rate's integral reaches the threshold. So a night is the same at any pace, and a
 * person untouched by a change draws the same numbers in both nights (common random numbers).
 * A few decisions are PIVOTAL and go through decide(): the place where a costlier mind (Jev, a language model) may be asked
 * instead of the law, where the answer is recorded, and where a rerun may override one answer to measure what it was worth.
 * Every event records its cause (the event that led to it), down to a physical cue: the leak test walks those chains.
 *
 * Every number in P is a [bet] until the research notes replace it. The arithmetic that must be the same in every engine
 * uses the model's own exp and log (C.exp, C.log) and integer hashing.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('../core/core.js'), require('../core/readers/rooms.js'));
  else root.TitanicCrowd = factory(root.TitanicCore, root.TitanicRooms);
})(typeof self !== 'undefined' ? self : this, function (C, R) {
  'use strict';
  const FL = ['below G', 'G', 'F', 'E', 'D', 'C', 'B', 'A', 'Boat'];
  const DT = 5;                                   // s: the people's tick (cues are read this often)
  const ROLE = { P1: 0, P2: 1, P3: 2, STEW: 3, DECK: 4, ENG: 5, OFF: 6 };
  const ROLE_NAME = ['first class', 'second class', 'third class', 'steward', 'deck crew', 'engine crew', 'officer'];
  // The packet. What passes between two people is a CLAIM: a subject, how sure, how many mouths it has passed through,
  // who first saw it, when, and where. Subjects 0 to 15: "there is water in compartment z"; 16: the bridge's order to
  // rouse the ship and go up; 17: the order to abandon her. A person keeps the best claim they hold on each subject.
  const NS = 18, S_CALL = 16, S_ABAN = 17, HELD = 0.8;   // a crewman acts on an order he holds at 0.8 or more
  const INT = { IDLE: 0, LOOK: 1, REGROUP: 2, UP: 3, ROUNDS: 4, REPORT: 5, MESSAGE: 6, HOME: 7, DONE: 8, INSPECT: 9, SUMMONED: 10 };

  // ---------------------------------------------------------------- keyed numbers (integers only: the same everywhere)
  function mix(h, x) { h = Math.imul(h ^ x, 0x9E3779B1); h ^= h >>> 15; h = Math.imul(h, 0x85EBCA77); h ^= h >>> 13; return h >>> 0; }
  function u01(seed, a, b, c) { let h = mix(seed >>> 0, a | 0); h = mix(h, b | 0); h = mix(h, c | 0); h = mix(h, 0x27D4EB2F); return (h + 0.5) / 4294967296; }

  // ---------------------------------------------------------------- the law's numbers [all bets]
  const P = {
    seeDepth: 0.05,          // m of water in a slab before anyone there calls it water
    blockDepth: 1.0,         // m: nobody walks into a slab this deep
    slowDepth: 0.3,          // m: wading
    lostDepth: 1.5, lostAsleep: 0.8, lostGrace: 30,   // m, m, s
    tiltSee: 1.0,            // deg from where she lay: a slope a person notices
    tiltWake: 3.0,           // deg: a slope that can wake a sleeper
    decayTau: 1200,          // s: alarm below 3.5 fades with nothing new
    talk: 1 / 30,            // per s, per teller in earshot (at most 3 count)
    kStranger: 0.7, kCrew: 0.9, kParty: 0.95,         // how much of a teller's alarm a listener takes
    partyTalk: 1 / 10,       // per s: one's own people
    wakeNoise: 1 / 180,      // per s, per alarmed person about (at most 5 count)
    wakeParty: 1 / 20, wakeKnock: 1 / 15, wakeWater: 1 / 20, wakeTilt: 1 / 120,
    crowdRate: 1 / 240,      // alarm per s when everyone round you is going up
    lookDwell: 120,          // s spent looking before going back
    patience: 1,             // scale on the "leave without them" rate
    partP: 0.75,             // a woman whose man may not come with her: goes, or stays with him
    boardBase: -9.0, boardSlope: 3.0, boardSeen: 1.5, boardGone: 1.0, boardDark: 1.0,   // ln of a rate per s: stepping forward to a boat (boardRate)
    boardFrom: 2, boardFull: 4,   // deg: the slope from which it begins to persuade, and at which it has its full weight
    boardMen: 0.5,           // a man comes forward this much more slowly where women and children go first
    otherSide: 1 / 600,      // per s: a man turned back where only women and children go tries the other side
    beatSee: 0.3,            // a change in the engines' beat this strong, where a person is, is noticed (1: full ahead to stop, felt aft and low)
    wakeBeat: 1 / 900, wakeShock: 1 / 10,   // per s, per unit of each: a sleeper woken by the engines' beat changing; by a shock
    swingSee: 0.002,         // rad/s: her head swinging this fast, a seaman knows a heel for a turn
    habit: 600,              // s: people get used to a new beat
    reassure: 1 / 60,        // per s: someone uneasy, with a crewman by who knows of nothing, is told so
    wakeBell: 1 / 45,        // per s, for 90 s: an engine order rings the telegraph on the bridge, heard there and in the officers' quarters
    turnIn: 1 / 300,         // per s: someone woken in the night, calm again and in their berth, goes back to sleep
    onHisWord: 1 / 60,       // per s: the order to the boats once the designer has said she is going
    sightR: 494,             // m: the range at which half of all lookouts, as he was that night, have seen the ice, closing at sightV [the model's own 1912 sighting in the watch's measure of range: night.rangeBells 494.3]
    sightV: 11.575,          // m/s: 22.5 knots
    sightN: 4,               // the chance per second of seeing it rises as (1 / range) to this power [bet]: a tenth see it by 925 m, nine tenths by 330 m
    crewQuiet: 0,            // 1: the crew keep it from the passengers. A crewman who knows of water tells his own (and reports it), but until he holds the bridge's order he tells no passenger, and a passenger who asks him is told it is nothing (0: anyone alarmed tells anyone, as before)
    asking: 0,               // 1: a turn of an exchange is the engine's own act ('asks', then 'is answered' or 'is told it is nothing'), and the answer decides what the asker holds. A passenger given an order by another passenger asks where he had it: if he carries it (he had it from the crew), it passes as the crew's own word (kSourced); if he has it on hearsay it passes as talk, and the asker will ask the next crewman by, who gives the order if he holds it and otherwise says he has none, which takes the talk down (deny). Someone uneasy asks a crewman by, as before, and may now be given the order by him (0: as before)
    ask: 1 / 45,             // per s: someone holding an order on hearsay, with a crewman by, asks him
    kSourced: 0.95,          // how much of an order passes from a passenger who, asked, can name the crew as his source (the crew's own weight)
    deny: 0.5,               // what is left of an order held on hearsay when a crewman says he has no such order
    gates: 0,                // 1: her barriers are kept (the ground's plan). A passenger berthed behind them may not pass a gate until it is opened: to the women and children when a crewman who holds the order to the boats stands at it, to all when the water is at it, when it is forced, or when no boat is left (0: no barriers, as before)
    gateWait: 600,           // s: what a kept gate is worth in walking, to someone choosing a way up: they go to an open one if it is nearer than this
    gateForce: 20,           // a gate is forced when this many who have seen the water themselves, and have word of the boats, stand waiting at it
    roundsOnOrder: 0,        // 1: a steward rouses his section on the bridge's order, or when the water is in his own section; water seen elsewhere he reports (0: half rouse on seeing water anywhere, and any steward sure of danger rouses, as before)
    callOnWord: 0,           // 1: while the designer is sent for and has not spoken, the bridge holds the call to the passengers as it holds the boats, and gives it on his word that she is going (0: the law's own rate, as before)
    uncoverOnWord: 0,        // 1: the boats are uncovered on the designer's word that she is going, before the passengers are called (0: on the call, as before)
    callFirst: 0,            // the call to the passengers is not given before this many boats are uncovered and cleared: they are called up to boats, not to an empty deck (0: as before)
    boatsFirst: 0,           // the order to the boats is not given before this many boats are swung out: there must be boats to go to (0: as before)
    connLag: 20,             // s: from the bridge's seat answering to its order reaching the wheel or the telegraph, where the answer names no time of its own
    sustain: 180,            // s: on a watch a slope counts with people as it lasts (a heel that comes and goes convinces nobody)
    reckon: 120,             // s: the designer's sums, once he is told what is flooded
    waitDesigner: 900,       // s: how long the bridge holds the boats for his word before it goes by its own count
    dutyReport: 0.5,         // a steward who has seen water and has no orders: report, or rouse
    leaveP: 0.7,             // when the patience clock fires: leave, or wait again
    callP: 0.85,             // when the bridge's clock fires: give the order, or hold
    roundBase: 20, roundPer: 3,   // s at a section, s more for each sleeper
    phone: 60,               // s for word from a machinery space to reach the bridge by telephone
    capStair: 12, capDeck: 30,    // people through one way in one tick
    crossT: 12, upT: 15, downT: 12, pace: 1.3,        // s, s, s, m/s
    prep: 180,               // s, mean: dressing and a lifebelt before going up (a third of it for someone already up)
    maxMessengers: 1e9, dropMessenger: -1,   // a study's knobs: how many men carry the bridge's order; one of them who never sets out
    noParty: 0, flatTrust: 0, flatWhere: 0, noMood: 0, noCrowd: 0,   // a study's switches: 1 takes that mechanism away
    safeAny: 2, safeBow: 4,  // compartments she is built to float with: any two, or the first four
  };

  // ---------------------------------------------------------------- the decision law of a passenger, as weights
  // Inputs x: [A, order, w, crowd, tilt10]: alarm 0..4; an order to go up heard from the crew (0 or 1); the water in
  // their own slab, m, cut at 1; the share of the people round them who are going up; her slope beyond rest, deg / 10.
  // One hidden layer of hinges, each a named fact; outputs the natural log of a rate per second for three acts.
  // Written by hand (weight-space programming in its plainest form): the law in words is lawRates below, and
  // tools/crowd_tests.js holds the two equal. It is the starting point for a network fitted to a table later.
  const NET = {
    inputs: ['alarm', 'order', 'water', 'crowd', 'tilt10'],
    hidden: ['alarm over 1', 'alarm over 2', 'alarm over 3', 'ordered', 'water here', 'others going', 'slope over 3 deg'],
    outputs: ['look', 'go up', 'leave without them'],
    W1: [[1, 0, 0, 0, 0], [1, 0, 0, 0, 0], [1, 0, 0, 0, 0], [0, 1, 0, 0, 0], [0, 0, 1, 0, 0], [0, 0, 0, 1, 0], [0, 0, 0, 0, 1]],
    b1: [-1, -2, -3, 0, 0, 0, -0.3],
    W2: [[1.5, -4.0, 0, 0, 0, 0, 0], [0, 2.2, 3.0, 2.5, 7.0, 2.5, 3.0], [0, 0, 2.0, 0, 7.0, 0, 2.0]],
    b2: [-5.0, -9.5, -7.5],
  };
  function netRates(x, out) {
    out = out || [0, 0, 0];
    const h = [0, 0, 0, 0, 0, 0, 0];
    for (let j = 0; j < 7; j++) { let s = NET.b1[j]; const w = NET.W1[j]; for (let i = 0; i < 5; i++) s += w[i] * x[i]; h[j] = s > 0 ? s : 0; }
    for (let k = 0; k < 3; k++) { let s = NET.b2[k]; const w = NET.W2[k]; for (let j = 0; j < 7; j++) s += w[j] * h[j]; out[k] = C.exp(s); }
    return out;
  }
  // the same law in words
  function lawRates(x) {
    const A = x[0], order = x[1], w = x[2], crowd = x[3], tilt = x[4];
    const over = (v, a) => (v > a ? v - a : 0);
    const look = -5.0 + 1.5 * over(A, 1) - 4.0 * over(A, 2);                       // curiosity: most when uneasy, gone when sure
    const up = -9.5 + 2.2 * over(A, 2) + 3.0 * over(A, 3) + 2.5 * over(order, 0) + 7.0 * over(w, 0) + 2.5 * over(crowd, 0) + 3.0 * over(tilt, 0.3);
    const leave = -7.5 + 2.0 * over(A, 3) + 7.0 * over(w, 0) + 2.0 * over(tilt, 0.3);
    return [C.exp(look), C.exp(up), C.exp(leave)];
  }
  // Stepping forward to a boat: what a person on the boat deck has to go on that she is really going. In words: hardly
  // anyone leaves a great lit ship for a small boat on an order alone (the base: one in four within the hour); a slope
  // plainly felt (from 2 degrees, full weight by 4), having seen the water oneself, a boat already gone from where one
  // stands (full weight at two), and the dark each make it likelier. It stands where the boats reader has her trim.
  function boardRate(Pm, tilt, seen, gone, dark) {
    const f = Pm.boardFrom, u = Pm.boardFull, sl = tilt > f ? (tilt > u ? 1 : (tilt - f) / (u - f)) : 0;
    return C.exp(Pm.boardBase + Pm.boardSlope * sl + Pm.boardSeen * seen + Pm.boardGone * (gone > 2 ? 1 : gone / 2) + Pm.boardDark * dark);
  }
  const sigmoid = (v) => 1 / (1 + C.exp(-v));
  // the bridge's law: what it knows (compartments reported wet, whether the count is growing, her slope on its own
  // inclinometer) into a rate for each order. A style, not a timetable: it reads no clock.
  function bridgeRates(S, past) {
    return { hands: (1 / 180) * sigmoid(2 * (S - 1)), call: (1 / 240) * sigmoid(2 * (S - 2)), abandon: (1 / 300) * sigmoid(3 * past - 1.5) };
  }

  // ---------------------------------------------------------------- the ground
  function ground(ship, doorOpen, plan) {
    const T = R.table(ship), n = T.list.length;
    const zone = new Int32Array(n), side = new Int32Array(n), fl = new Int32Array(n), foot = new Float64Array(n), high = new Float64Array(n);
    const at = new Int32Array(16 * 2 * 9).fill(-1);
    for (const s of T.list) {
      zone[s.id] = s.zone; side[s.id] = s.side; fl[s.id] = FL.indexOf(s.floor); foot[s.id] = s.foot; high[s.id] = s.foot > 0 ? s.vmax / s.foot : 2.5;
      at[(s.zone * 2 + s.side) * 9 + fl[s.id]] = s.id;
    }
    const node = (k, sd, f) => (k < 0 || k > 15 || f < 0 || f > 8 ? -1 : at[(k * 2 + sd) * 9 + f]);
    const nbr = Array.from({ length: n }, () => []), rev = Array.from({ length: n }, () => []);
    const add = (a, b, cost, kind) => { nbr[a].push({ to: b, cost, kind }); rev[b].push({ to: a, cost, kind }); };
    const len = ship.zones.map(z => z.len);
    for (let a = 0; a < n; a++) {
      const k = zone[a], sd = side[a], f = fl[a];
      const x = node(k, 1 - sd, f); if (x >= 0) add(a, x, P.crossT, 0);
      const up = node(k, sd, f + 1); if (up >= 0) add(a, up, P.upT, 1);
      const dn = node(k, sd, f - 1); if (dn >= 0) add(a, dn, P.downT, 2);
      for (const dk of [-1, 1]) {
        const o = node(k + dk, sd, f); if (o < 0) continue;
        const b = dk < 0 ? k - 1 : k, bh = C.BULKHEADS[b];        // the bulkhead between zones b and b + 1
        let open = f >= FL.indexOf(bh.top);                        // at and above its top deck the way is open
        if (!open && doorOpen && doorOpen[b]) for (const d of bh.doors) if ((d[0] === 'low' ? 0 : FL.indexOf(d[0])) === f) open = true;
        if (open) add(a, o, 0.5 * (len[k] + len[k + dk]) / P.pace, 3);
      }
    }
    const muster = []; for (let a = 0; a < n; a++) if (fl[a] === 8) muster.push(a);
    const G = { n, zone, side, fl, foot, high, nbr, rev, node, muster, bridge: node(4, 0, 8), zones: ship.zones.map(z => z.short) };
    // her plan: each slab's quarter (a letter of the plan's own), its cabins' deck area, and the gates: a way from a
    // quarter in plan.GATES.from into one in .to, barred to those berthed in one in .for
    if (plan) {
      const area = new Array(n).fill('W'), berth = new Float32Array(n), gates = [];
      for (let a = 0; a < n; a++) { const d = FL[fl[a]], q = plan.QUARTERS[d]; if (q) { area[a] = q[side[a]][zone[a]]; berth[a] = plan.BERTHS[d][side[a]][zone[a]]; } }
      for (let a = 0; a < n; a++) { let any = false; for (const e of nbr[a]) if (plan.GATES.from.includes(area[a]) && plan.GATES.to.includes(area[e.to])) { e.g = 1; any = true; } if (any) gates.push(a); }
      for (let b = 0; b < n; b++) for (const e of rev[b]) if (plan.GATES.from.includes(area[e.to]) && plan.GATES.to.includes(area[b])) e.g = 1;
      G.area = area; G.berth = berth; G.gates = gates; G.plan = plan;
    }
    return G;
  }

  // ---------------------------------------------------------------- the physical night, recorded
  // The recording is made a row at a time, on demand: need(k) carries the model to tick k and writes every row up to it.
  // The people's step reads only its own tick's row, never one ahead, so a night can be recorded as it is lived
  // (create's opts.live), and an order the people's bridge gives at tick k reaches the ship before row k + 1 is written.
  // W itself stays plain data. Until the night's end is met, W.rows is the room it was given and W.founderK is -1.
  function recorder(sim, stepFn, tEnd, G, stations, watch) {
    const rows = Math.floor(tEnd / DT) + 1, n = G.n;
    const depth = new Float32Array(rows * n), trim = new Float32Array(rows), list = new Float32Array(rows), light = new Float32Array(rows);
    const buf = new Float64Array(n), NB = stations ? stations.length : 0, drop = new Float32Array(rows * NB);
    const cue = watch ? { rev: new Float32Array(rows), kn: new Float32Array(rows), jolt: new Float32Array(rows), swing: new Float32Array(rows), joltZone: new Int8Array(rows), steam: new Float32Array(rows), orders: new Int16Array(rows), warned: new Uint8Array(rows), tel: new Int8Array(rows), wheel: new Float32Array(rows), clear: new Uint8Array(rows), bells: new Float32Array(rows), range: new Float32Array(rows) } : null;
    const done = () => sim.foundered || !!(watch && watch.over && watch.over(sim));
    const W = { dt: DT, n, rows, depth, trim, list, light, drop, NB, cue, founderK: -1, tEnd: (rows - 1) * DT };
    let k = 0;
    // write(): the next row from the model as it stands, for a caller that steps the model itself (the page); false once
    // her end is met or the room is used up. need(kTo): the model carried on by stepFn and every row up to kTo written
    const write = () => {
        if (k >= rows || W.founderK >= 0) return false;
        if (done()) { W.founderK = k; W.rows = k; W.tEnd = k * DT; return false; }
        if (cue) { const c = watch.cues(sim); cue.rev[k] = c.rev; cue.kn[k] = c.kn; cue.jolt[k] = c.jolt; cue.swing[k] = c.swing || 0; cue.joltZone[k] = c.joltZone; cue.steam[k] = c.steam; cue.orders[k] = c.orders; cue.warned[k] = c.warned ? 1 : 0; cue.tel[k] = c.tel || 0; cue.wheel[k] = c.wheel || 0; cue.clear[k] = c.clear ? 1 : 0; cue.bells[k] = c.bells || 0; cue.range[k] = c.range === undefined ? 1e9 : c.range; }
        R.waterOf(sim, null, buf);
        for (let a = 0; a < n; a++) { const d = G.foot[a] > 0 ? buf[a] / G.foot[a] : 0; depth[k * n + a] = d > G.high[a] ? G.high[a] : d; }
        trim[k] = sim.pitch * 180 / Math.PI; list[k] = sim.roll * 180 / Math.PI;
        light[k] = sim.plant ? sim.plant.lights : 1;
        if (NB) { const F = C.frameOf(sim); for (let b = 0; b < NB; b++) drop[k * NB + b] = C.worldZ(F, stations[b].x, stations[b].y, stations[b].z); }
        k++; return true;
    };
    const need = (kTo) => { while (k < rows && k <= kTo && W.founderK < 0) { while (sim.t < k * DT - 1e-9 && !done()) stepFn(sim); if (!write()) break; } };
    // adopt(W0, k0): take the first k0 rows of another recording of the same ship (a night gone back to: the page's scrub)
    const adopt = (W0, k0) => {
      k0 = Math.min(k0, rows, W0.rows); depth.set(W0.depth.subarray(0, k0 * n)); drop.set(W0.drop.subarray(0, k0 * NB));
      for (const key of ['trim', 'list', 'light']) W[key].set(W0[key].subarray(0, k0));
      if (cue && W0.cue) for (const key of Object.keys(cue)) cue[key].set(W0.cue[key].subarray(0, k0));
      k = k0;
    };
    return { W, need, write, adopt, get k() { return k; } };
  }
  // The lookout (opts.lookout: { eyes }). Seeing the ice is a chance per second that rises as it nears, a (eyes / r)^n, with
  // a such that at Pm.sightV half have seen it by Pm.sightR; a keyed exponential threshold as every other clock, so the
  // call comes at its own instant inside a tick, and a slower ship sees it farther off without being told to.
  // sightStep carries L = { H, E, t, r } over one tick in which the range went from r0 to r1, ending at time t1.
  function sightStep(L, r0, r1, t1, Pm, eyes) {
    if (!(r0 > 0 && r1 > 0 && r0 < 1e8)) return false;
    const n = Pm.sightN, a = Math.LN2 * (n - 1) * Pm.sightV * C.pow(Pm.sightR * eyes, n - 1), c = (r0 - r1) / DT;
    const h = c > 1e-6 ? a / ((n - 1) * c) * (C.pow(r1, 1 - n) - C.pow(r0, 1 - n)) : a * C.pow(r1, -n) * DT;
    if (L.H + h < L.E) { L.H += h; return false; }
    L.r = c > 1e-6 ? C.pow(C.pow(r0, 1 - n) + (L.E - L.H) * (n - 1) * c / a, 1 / (1 - n)) : r1;
    L.t = c > 1e-6 ? t1 - DT + (r0 - L.r) / c : t1;
    return true;
  }
  // when and how far off a lookout with these dice calls the ice on a recorded night ({ t: -1 } if never)
  function sight(W, seed, eyes, Pm) {
    const L = { H: 0, E: -C.log(u01(seed >>> 0, 0, 5, 0)), t: -1, r: -1 }; Pm = Pm || P;
    for (let k = 1; k < W.rows; k++) if (sightStep(L, W.cue.range[k - 1], W.cue.range[k], k * DT, Pm, eyes || 1)) break;
    return L;
  }
  // what a watch gives the people beyond water (core/night.js's sim: her engines, her way, the ice, the orders in its log).
  // n0: the revolutions she began with; KN: m/s in a knot, the caller's. The one place these are read off a watch
  function watchCues(n0, KN) {
    return (s) => {
      const m = s.mo, e = s.enc, w = s.night; let orders = 0; for (const o of w.log) if (o.type === 'helm' || o.type === 'telegraph') orders++;
      const hit = !!e && e.tLast >= 0 && s.t - e.tLast <= DT;                   // she is on the ice in this tick
      const set = m.setP + m.setS;                                              // where the telegraph stands, and the wheel
      return { rev: 0.5 * (m.nP + m.nS) / n0, kn: Math.sqrt(m.u * m.u + m.v * m.v) / KN, jolt: hit ? 1 : 0, swing: Math.abs(m.r), joltZone: s.openings.length ? C.zoneAt(s.openings[0].x) : 2, steam: s.plant ? s.plant.blow : 0, orders, warned: w.tBells >= 0, tel: set > 0 ? 1 : set < 0 ? -1 : 0, wheel: m.delCmd * 180 / Math.PI, clear: w.tClear >= 0, bells: w.tBells >= 0 ? s.t - w.tBells : 0, range: w.range };
    };
  }
  // the whole night recorded at once: the recorder run to its end
  function record(sim, stepFn, tEnd, G, stations, watch) { const r = recorder(sim, stepFn, tEnd, G, stations, watch); r.need(Infinity); return r.W; }

  // ---------------------------------------------------------------- the people [every share and place a bet]
  function population(G, seed, opts) {
    opts = opts || {};
    const evening = opts.hour === 'evening';
    const role = [], sex = [], child = [], party = [], home = [], node = [], awake = [], sec = [];
    const parties = [];
    let draws = 0; const u = () => u01(seed, 0x504F50, draws++, 0);
    const where = (floors, z0, z1, sides) => { const out = []; for (let a = 0; a < G.n; a++) if (floors.includes(G.fl[a]) && G.zone[a] >= z0 && G.zone[a] <= z1 && (!sides || sides.includes(G.side[a]))) out.push(a); return out; };
    const pick = (ids, w) => { w = w || ((a) => G.foot[a]); let tot = 0; for (const a of ids) tot += w(a); let r = u() * tot; for (const a of ids) { r -= w(a); if (r <= 0) return a; } return ids[ids.length - 1]; };
    const sizeOf = (r) => { const v = u(); const T = r === 0 ? [[1, .30], [2, .45], [3, .15], [4, .10]] : r === 1 ? [[1, .35], [2, .35], [3, .15], [4, .15]] : [[1, .45], [2, .20], [3, .10], [4, .10], [6, .10], [8, .05]]; let c = 0; for (const [s, p] of T) { c += p; if (v < c) return s; } return 1; };
    const berths = !!(opts.berths && G.area), inQ = (q) => { const out = []; for (let a = 0; a < G.n; a++) if (G.area[a] === q && G.berth[a] > 0) out.push(a); return out; };
    const wt = (a) => (berths ? G.berth[a] : G.foot[a]);
    const lounge = berths ? { 0: where([7], 7, 11), 1: where([6], 12, 12).concat(where([5], 12, 12)), 2: where([5], 14, 15).concat(where([4], 2, 2)) } : { 0: where([7], 9, 10), 1: where([6], 11, 12), 2: where([4], 2, 2).concat(where([5], 13, 13)) };
    const pax = (r, count, homes) => {
      let left = count;
      while (left > 0) {
        let s = sizeOf(r); if (s > left) s = left; left -= s;
        const h = pick(homes, wt), pid = parties.length, mem = [];
        for (let m = 0; m < s; m++) {
          const i = role.length, kid = s >= 3 && m >= 2 && u() < 0.7, male = kid ? u() < 0.5 : (m === 0 ? u() < (r === 2 ? 0.75 : 0.6) : u() < 0.25);
          role.push(r); sex.push(male ? 1 : 0); child.push(kid ? 1 : 0); party.push(pid); home.push(h); sec.push(null);
          const up = evening ? u() < 0.85 : (!kid && male && u() < 0.25) || u() < 0.06;
          awake.push(up ? 1 : 0);
          node.push(up && !kid && lounge[r].length && u() < (evening ? 0.5 : 0.7) ? pick(lounge[r]) : h);
          mem.push(i);
        }
        parties.push({ home: h, mem });
      }
    };
    // With her plan: each class's own men, women and children (plan.PEOPLE), berthed where her cabins were by their deck
    // area. How they travelled is a bet: every child with a woman (a man with them in about half the families); couples;
    // the rest alone or by twos. A party's first member is its woman, or its man where it has none
    const made = (r, homes, [M, Wn, Ch], pFather, pCouple, pPair) => {
      let m = M, w = Wn, c = Ch;
      const group = (men, women, kids) => {
        const h = pick(homes, wt), pid = parties.length, mem = [], who = []; for (let k = 0; k < women; k++) who.push(0); for (let k = 0; k < men; k++) who.push(1); for (let k = 0; k < kids; k++) who.push(2);
        for (const x of who) { const i = role.length, kid = x === 2, male = kid ? u() < 0.5 : x === 1;
          role.push(r); sex.push(male ? 1 : 0); child.push(kid ? 1 : 0); party.push(pid); home.push(h); sec.push(null);
          const up = (!kid && male && u() < 0.25) || u() < 0.06; awake.push(up ? 1 : 0);
          node.push(up && !kid && lounge[r].length && u() < 0.7 ? pick(lounge[r]) : h); mem.push(i); }
        parties.push({ home: h, mem });
      };
      while (c > 0) { const v = u(), kids = Math.min(c, v < 0.45 ? 1 : v < 0.75 ? 2 : v < 0.9 ? 3 : 4 + Math.floor(u() * 3)), wo = w > 0 ? 1 : 0, mn = m > 0 && (wo === 0 || u() < pFather) ? 1 : 0; c -= kids; w -= wo; m -= mn; group(mn, wo, kids); }
      for (let k = Math.round(Math.min(m, w) * pCouple); k > 0; k--) { m--; w--; group(1, 1, 0); }
      while (w > 0) { const two = w > 1 && u() < pPair ? 2 : 1; w -= two; group(0, two, 0); }
      while (m > 0) { const two = m > 1 && u() < pPair ? 2 : 1; m -= two; group(two, 0, 0); }
    };
    if (berths) { const PE = G.plan.PEOPLE, L = Object.keys(PE); made(ROLE.P1, inQ(L[0]), PE[L[0]], 0.5, 0.7, 0.3); made(ROLE.P2, inQ(L[1]), PE[L[1]], 0.5, 0.6, 0.3); made(ROLE.P3, inQ(L[2]), PE[L[2]], 0.6, 0.5, 0.3); }
    else {
    pax(ROLE.P1, 325, where([7, 6, 5, 4], 4, 10));
    pax(ROLE.P2, 285, where([4, 3, 2], 10, 13));
    pax(ROLE.P3, 247, where([4, 3, 2, 1], 1, 3));
    pax(ROLE.P3, 459, where([4, 3, 2, 1], 12, 15));
    }
    const paxHomes = Array.from(new Set(home)).sort((a, b) => G.zone[a] - G.zone[b] || G.fl[a] - G.fl[b] || G.side[a] - G.side[b]);
    const crew = (r, count, homes, upShare, posts) => {
      for (let j = 0; j < count; j++) {
        const i = role.length, up = u() < upShare, h = pick(homes);
        role.push(r); sex.push(1); child.push(0); party.push(parties.length); home.push(h); awake.push(up ? 1 : 0);
        node.push(up && posts ? pick(posts) : h); sec.push(null);
        parties.push({ home: h, mem: [i] });
      }
    };
    const firstStew = role.length;
    crew(ROLE.STEW, 494, where([3], 5, 11, [0]), 0.3, null);
    if (berths) {                                   // the room stewards of each quarter share its berths out, in order along her; the other stewards have no section
      let j = 0; const ST = G.plan.STEWARDS;
      for (const q of Object.keys(ST)) { const H = paxHomes.filter(a => G.area[a] === q), m = ST[q]; for (let k = 0; k < m && j < 494 && H.length; k++, j++) { const a0 = Math.floor(k * H.length / m), a1 = Math.max(a0 + 1, Math.floor((k + 1) * H.length / m)); sec[firstStew + j] = H.slice(a0, a1); if (awake[firstStew + j]) node[firstStew + j] = H[a0]; } }
      for (; j < 494; j++) sec[firstStew + j] = [];
    } else
    for (let j = 0; j < 494; j++) { const s0 = Math.floor(j * paxHomes.length / 494); sec[firstStew + j] = [paxHomes[s0], paxHomes[(s0 + 1) % paxHomes.length]]; if (awake[firstStew + j]) node[firstStew + j] = paxHomes[s0]; }
    crew(ROLE.ENG, 325, where([4, 3, 2, 1], 1, 2), 1 / 3, where([0], 4, 12));
    crew(ROLE.DECK, 58, where([5, 4], 1, 2), 0.2, [G.bridge].concat(where([8], 5, 8)));
    crew(ROLE.OFF, 8, [G.node(4, 1, 8)], 0, null);
    for (let j = 0, i = role.length - 8; j < 2; j++, i++) { awake[i] = 1; node[i] = G.bridge; }
    const N = role.length;
    return { N, seed, role: Int8Array.from(role), sex: Int8Array.from(sex), child: Int8Array.from(child), party: Int32Array.from(party), home: Int32Array.from(home), node0: Int32Array.from(node), awake0: Int8Array.from(awake), sec, parties, paxHomes, master: N - 1, designer: role.findIndex((r, i) => r === ROLE.P1 && sex[i] === 1 && !child[i]) };   // the master: the last officer, asleep in his cabin by the bridge
  }

  // ---------------------------------------------------------------- a night
  function create(G, W, pop, opts) {
    opts = opts || {};
    const N = pop.N;
    const st = {
      G, W, pop, N, seed: pop.seed, k: 0, t: 0, P: Object.assign({}, P, opts.P || {}), sd: null, keys: opts.keys ? new Map() : null, coarse: opts.keys ? new Map() : null,
      node: Int32Array.from(pop.node0), next: new Int32Array(N).fill(-1), arr: new Float64Array(N), moving: new Uint8Array(N),
      awake: Uint8Array.from(pop.awake0), A: new Float64Array(N), conf: new Float32Array(N * NS), hops: new Uint8Array(N * NS), org: new Int32Array(N * NS).fill(-1), tob: new Float32Array(N * NS), tgot: new Float32Array(N * NS).fill(-1), onode: new Int16Array(N * NS).fill(-1), gnode: new Int16Array(N * NS).fill(-1), via: new Int32Array(N * NS).fill(-1), doubt: new Uint8Array(N), wt: new Uint8Array(N), atGate: new Uint8Array(N), stayG: new Uint8Array(N), gate: new Uint8Array(G.n), intent: new Uint8Array(N), target: new Int32Array(N).fill(-1),
      status: new Uint8Array(N),                  // 0 aboard, 1 lost below, 2 went down with her, 3 in a boat
      first: new Uint8Array(N), looks: new Uint8Array(N), peak: new Uint8Array(N),   // has seen water themselves; times gone to look
      tWake: new Float64Array(N).fill(-1), tSure: new Float64Array(N).fill(-1), tUp: new Float64Array(N).fill(-1), tLost: new Float64Array(N).fill(-1),
      H: new Float64Array(N * 12), cnt: new Uint16Array(N * 12), lastEv: new Int32Array(N).fill(-1), wet: new Float64Array(N),
      dwell: new Float64Array(N), prep: new Float64Array(N), ready: new Uint8Array(N), idx: new Int32Array(N), due: new Float64Array(N).fill(-1), leftAlone: new Uint8Array(N), route: new Array(N).fill(null),
      events: [], decisions: [], overrides: opts.overrides || null, law: opts.law || null, minds: opts.minds || null, budget: opts.budget || 0, asked: 0,
      bridge: { known: new Float64Array(16).fill(-1), cf: new Float64Array(16), S: 0, hands: -1, call: -1, abandon: -1, grew: -1, H: [0, 0, 0, 0], cnt: [0, 0, 0, 0], lastEv: -1, sound: -1, soundBack: -1, master: -1, dz: 0, dCall: -1, dSent: -1, dKey: null, dDue: -1, verdict: null, verdicts: [], asks: 0, vkey: '', pol: null },
      rec: opts.live || null, conn: !!opts.conn, port: opts.port || null, orders: [],
      designer: opts.designer || null, bridgeMind: opts.bridgeMind || null, bridgeAnswers: [], inspected: new Uint8Array(N), tFelt: new Float64Array(N).fill(-1e9), told: new Float64Array(N).fill(-1e9), ordersSeen: 0, orderT: -1e9,
      version: 0, blocked: new Uint8Array(G.n), fields: new Map(), dcount: new Map(), edgeUse: new Map(),
      agg: { cnt: new Int32Array(G.n), awake: new Int32Array(G.n), tellers: new Int32Array(G.n), best: new Int32Array(G.n), tellP: new Int32Array(G.n), bestP: new Int32Array(G.n), up: new Int32Array(G.n), knock: new Int32Array(G.n), asleep: new Int32Array(G.n), calm: new Uint8Array(G.n), keeper: new Int32Array(G.n), wait: new Int32Array(G.n), waitWho: new Int32Array(G.n), crew: Array.from({ length: G.n }, () => []) },
    };
    // whose dice: by default everyone draws from the night's seed; a study may give the passengers, the stewards, the
    // other crew and the bridge seeds of their own, to see whose chances the night's outcome hangs on
    // the boats: the boats reader's own state and step, with nobody in its pools but those the people's engine puts
    // there, and none of its own clocks (it is never told of a touch, nor that the sea is in her: its two orders come
    // from the people's bridge)
    if (opts.boats && W.NB) {
      const PB = opts.boats, Pb = PB.fresh();
      for (const g of Pb.groups) { g.R[0] = g.R[1] = g.Q[0] = g.Q[1] = 0; }
      st.PB = PB; st.boats = Pb; st.bq = [0, 1, 2, 3].map(() => [[], []]); st.hp = [[], [], [], []]; st.boatErr = 0; st.near = new Int32Array(4); st.btar = {};
      st.boatOf = new Int8Array(N).fill(-1); st.queued = new Uint8Array(N); st.qg = new Int8Array(N); st.stay = new Uint8Array(N); st.wants = new Uint8Array(N); st.tBoat = new Float64Array(N).fill(-1);
      st.bobs = Pb.obs; st.bobs.dt = DT;
      st.bfit = { kLo: 0, kHi: 0, pace: PB.FIT.pace };
    }
    const sx = opts.seeds || {}, sd = new Uint32Array(N + 1);
    for (let i = 0; i < N; i++) { const r = pop.role[i]; sd[i] = (r <= ROLE.P3 ? sx.pax : r === ROLE.STEW ? sx.stew : sx.crew) >>> 0 || pop.seed >>> 0; }
    sd[N] = sx.bridge >>> 0 || pop.seed >>> 0; st.sd = sd;
    // the gates: who is berthed behind her barriers (1 a woman or a child, 2 a man; 0: free of them, as all the crew are)
    if (st.P.gates && G.area) for (let i = 0; i < N; i++) if (pop.role[i] <= ROLE.P3 && G.plan.GATES.for.includes(G.area[pop.home[i]])) st.wt[i] = pop.sex[i] === 1 && !pop.child[i] ? 2 : 1;
    if (opts.lookout) { st.lookout = { eyes: opts.lookout.eyes || 1 }; st.look = { H: 0, E: -C.log(u01(sx.lookout >>> 0 || sd[N], 0, 5, 0)), t: -1, r: -1, ev: -1 }; }
    return st;
  }
  const depthAt = (st, a) => st.W.depth[(st.k < st.W.rows ? st.k : st.W.rows - 1) * st.W.n + a];
  // A person's situation as a mind would be given it, cut coarse: who they are, where, how alarmed, what they hold and at
  // what remove, their own people, what those round them do, what the ship herself shows. Two people with one key are
  // asked the same question, so one answer (a distribution) serves both and each draws their own act from it.
  const CHOICES = new Set(['goes to look', 'goes up', 'goes for their own', 'leaves without them', 'follows', 'starts his rounds', 'goes to report', 'hears', 'gets the order', 'wakes', 'telephones', 'goes to the boats', 'stays with him', 'tries the other side']);
  function seatKey(st, i, coarse) {
    const G = st.G, pop = st.pop, a = st.node[i], q = i * NS, r = pop.role[i], mz = G.zone[a];
    let n = 0, near = 3, rem = 2;
    for (let z = 0; z < 16; z++) { const c = st.conf[q + z]; if (c < 0.5) continue; n++; const d = z > mz ? z - mz : mz - z, b = d === 0 ? 0 : d <= 2 ? 1 : 2; if (b < near) near = b; const h = st.hops[q + z] > 1 ? 2 : st.hops[q + z]; if (h < rem) rem = h; }
    const pt = pop.parties[pop.party[i]], party = pt.mem.length === 1 ? 0 : together(st, i) ? 1 : 2;
    const fl = G.fl[a], deck = fl < 3 ? 0 : fl < 5 ? 1 : fl < 8 ? 2 : 3, A = st.A[i] >= 4 ? 4 : Math.floor(st.A[i]);
    const o = st.conf[q + S_CALL], ord = o >= HELD ? 2 : o > 0 ? 1 : 0;
    const key = [r <= 2 ? r : r === ROLE.STEW ? 3 : r === ROLE.OFF ? 5 : 4, deck, A, near, ord, party];
    if (coarse) return key.join('.');
    const d = depthAt(st, a), up = st.agg.awake[a] > 1 ? st.agg.up[a] / st.agg.awake[a] : 0, tl = st.tilt || 0;
    key.push(d > st.P.seeDepth ? 1 : 0, st.conf[q + S_ABAN] >= HELD ? 1 : 0, n > 3 ? 3 : n, rem, pop.child[i], up < 0.1 ? 0 : up < 0.5 ? 1 : 2, tl < 1 ? 0 : tl < 3 ? 1 : tl < 8 ? 2 : 3, st.dark ? 1 : 0, st.intent[i]);
    return key.join('.');
  }
  function ev(st, kind, i, cause, x) {
    if (st.keys && i >= 0 && i < st.N && CHOICES.has(kind)) { const k = seatKey(st, i, false), c = seatKey(st, i, true); st.keys.set(k, (st.keys.get(k) || 0) + 1); st.coarse.set(c, (st.coarse.get(c) || 0) + 1); } st.events.push({ t: st.t, kind, i, node: i >= 0 && i < st.N ? st.node[i] : -1, cause: cause === undefined ? -1 : cause, x: x === undefined ? null : x }); return st.events.length - 1; }

  // one keyed exponential threshold per person, purpose and firing
  function clock(st, i, purpose, rate) {
    const q = i * 12 + purpose;
    st.H[q] += rate * DT;
    const E = -C.log(u01(st.sd[i], i, purpose, st.cnt[q]));
    if (st.H[q] < E) return false;
    st.H[q] = 0; st.cnt[q]++;
    return true;
  }

  // a pivotal decision: the law's own draw, or an override (a rerun's what-if, or a recorded answer), or a costlier mind
  function decide(st, kind, i, options, probs, feats) {
    const c = st.dcount.get(kind + ':' + i) || 0; st.dcount.set(kind + ':' + i, c + 1);
    const key = kind + ':' + i + ':' + c;
    const margin = 1 - Math.abs(probs[0] - probs[1]), score = margin * C.log(1 + (feats.reach || 0));
    let choice, tier = 0;
    if (st.overrides && key in st.overrides) { choice = st.overrides[key]; tier = -1; }
    else if (st.minds && st.asked < st.budget && score >= (st.minds.threshold || 0)) { choice = st.minds.ask({ key, kind, i, options, probs, feats, t: st.t }); tier = st.minds.tier || 1; st.asked++; }
    else choice = u01(st.sd[i], i, 0x444543 + c, kind.length + kind.charCodeAt(0)) < probs[0] ? 0 : 1;
    st.decisions.push({ key, t: st.t, kind, i, options, probs, choice, tier, score, feats });
    return choice;
  }

  // cheapest time from every slab to a set of slabs, over the ways open now (kept until the flooding changes them)
  // wt: for whom (create's st.wt). To someone berthed behind the barriers a kept gate costs Pm.gateWait more
  const admits = (g, wt) => g === 2 || (g === 1 && wt === 1);
  function field(st, key, targets, wt) {
    const full = key + (wt ? '|' + wt : '') + '@' + st.version;
    let f = st.fields.get(full); if (f) return f;
    const G = st.G; f = new Float64Array(G.n).fill(Infinity);
    const q = [];
    for (const a of targets) if (!st.blocked[a]) { f[a] = 0; q.push(a); }
    for (let h = 0; h < q.length; h++) {
      const w = q[h];
      if (st.blocked[w]) continue;                // nobody walks on through a slab the water has shut
      for (const e of G.rev[w]) { const v = e.to, d = f[w] + e.cost + (wt && e.g && !admits(st.gate[v], wt) ? st.P.gateWait : 0); if (d < f[v] - 1e-9) { f[v] = d; q.push(v); } }   // v -> w
    }
    if (st.fields.size > 4000) st.fields.clear();
    st.fields.set(full, f);
    return f;
  }
  function hop(st, i, f) {
    const G = st.G, a = st.node[i], wt = st.wt[i]; let best = -1, bd = Infinity, be = null, bk = false;
    for (const e of G.nbr[a]) { if (st.blocked[e.to]) continue; const kept = wt && e.g && !admits(st.gate[a], wt), d = e.cost + f[e.to] + (kept ? st.P.gateWait : 0); if (d < bd - 1e-9) { bd = d; best = e.to; be = e; bk = kept; } }
    if (best < 0 || !(bd < Infinity)) return false;
    if (bk) { st.atGate[i] = 1; return true; }      // the way they would go is barred: they wait at the gate
    // a gate open to her and not to him: a woman whose man stands kept beside her goes on, or stays with him (the same
    // choice as at a boat that will not take him). Whoever stays, stays until the gate is open to all; her children wait with her
    if (wt === 1 && be.g && st.gate[a] === 1 && !st.pop.child[i]) {
      if (st.stayG[i] === 0) { const pt = st.pop.parties[st.pop.party[i]]; st.stayG[i] = 1;
        if (!st.P.noParty && pt.mem.some(m => m !== i && !st.status[m] && st.wt[m] === 2 && st.node[m] === a) && decide(st, 'part', i, ['go', 'stay'], [st.P.partP, 1 - st.P.partP], { reach: pt.mem.length, A: st.A[i] }) === 1) { st.stayG[i] = 2; st.lastEv[i] = ev(st, 'stays with him', i, st.lastEv[i], 'at the gate'); } }
      if (st.stayG[i] === 2) { st.atGate[i] = 1; return true; }
    }
    const ek = a * 512 + best, used = st.edgeUse.get(ek) || 0, cap = be.kind === 1 || be.kind === 2 ? st.P.capStair : st.P.capDeck;
    if (used >= cap) return true;                 // a queue: wait a tick
    st.edgeUse.set(ek, used + 1);
    let slow = 1; const d = depthAt(st, best);
    if (d > st.P.slowDepth) slow *= 2;
    if (st.W.light[st.k < st.W.rows ? st.k : st.W.rows - 1] < 0.2) slow *= 1.6;
    if (st.tilt > 10) slow *= 1.5;
    const rho = st.agg.cnt[best] / (G.foot[best] || 1); if (rho > 1) slow *= rho > 4 ? 4 : rho;
    st.moving[i] = 1; st.next[i] = best; st.arr[i] = st.t + be.cost * slow;
    return true;
  }
  function goTo(st, i, target) { return st.node[i] === target ? true : hop(st, i, field(st, 'n' + target, [target], st.wt[i])); }
  function together(st, i) {
    if (st.P.noParty) return true;
    const pt = st.pop.parties[st.pop.party[i]], a = st.node[i];
    for (const j of pt.mem) { if (j === i || st.status[j] || st.intent[j] === INT.DONE || st.leftAlone[j]) continue; if (st.moving[j] || st.node[j] !== a || !st.awake[j]) return false; }
    return true;
  }
  // a claim taken up: kept only if surer than the one held (so hearing a thing twice from one mouth changes nothing)
  function learn(st, i, s, c, hops, org, tob, onode, via) {
    const q = i * NS + s;
    c = Math.fround(c);                         // the table keeps single precision: compare what will be kept
    if (!(c > st.conf[q] + 1e-6)) return false;
    st.conf[q] = c; st.hops[q] = hops > 255 ? 255 : hops; st.org[q] = org; st.tob[q] = tob; st.tgot[q] = st.t; st.onode[q] = onode; st.gnode[q] = i < st.N ? st.node[i] : -1; st.via[q] = via === undefined ? -1 : via;   // via: whose mouth it came by (-1: their own eyes, or the bridge's own voice)
    return true;
  }
  // i takes what b holds, each claim worth less by passing through one more mouth: kap by who b is to i
  function merge(st, i, b, kap, kOrder) {
    let got = 0; const qb = b * NS;
    for (let s = 0; s < NS; s++) { const c = st.conf[qb + s]; if (c > 0 && learn(st, i, s, c * (s >= 16 ? kOrder : kap), st.hops[qb + s] + 1, st.org[qb + s], st.tob[qb + s], st.onode[qb + s], b)) got++; }
    return got;
  }
  // what a person's claims amount to, as alarm: water told of counts for more the nearer it is to where they stand;
  // several compartments more than one; an order from the bridge more than any rumour
  function alarmOf(st, i) {
    const q = i * NS, mz = st.G.zone[st.node[i]]; let best = 0, sum = 0;
    for (let z = 0; z < 16; z++) { const c = st.conf[q + z]; if (c <= 0) continue; sum += c; const d = st.P.flatWhere ? 0 : z > mz ? z - mz : mz - z, a = c * (2.2 + 1.3 * (d >= 3 ? 0 : 1 - d / 3)); if (a > best) best = a; }
    if (sum > 1) best += 0.4 * (sum - 1);
    if (best > 3.4) best = 3.4;
    const o = Math.max(Math.min(3.2, 3.4 * st.conf[q + S_CALL]), Math.min(3.8, 3.8 * st.conf[q + S_ABAN]));
    return o > best ? o : best;
  }
  const carries = (st, i) => st.conf[i * NS + S_CALL] >= HELD;
  function raise(st, i, to, cause, kind, x) {
    if (to <= st.A[i] + 1e-9) return false;
    const was = st.A[i]; st.A[i] = to > 4 ? 4 : to;
    if (was < 3 && st.A[i] >= 3 && st.tSure[i] < 0) st.tSure[i] = st.t;
    const lvl = st.A[i] >= 3 ? 3 : st.A[i] >= 2 ? 2 : 0;       // an event the first time a person is concerned, and the first time sure
    if (lvl > st.peak[i] || (kind === 'sees water' && st.peak[i] < 4)) { st.peak[i] = kind === 'sees water' ? 4 : lvl; st.lastEv[i] = ev(st, kind, i, cause, x); }
    return true;
  }

  // ---- an exchange (Pm.asking). A turn is an act of the engine: 'asks' (x: { of, s }), then what the one asked says,
  // which is what he holds and no more: 'is answered' (x: { by, s, kind, sure, rem }) or 'is told it is nothing' (x: { by, s }).
  // s: -1 "what is the matter?"; S_CALL or S_ABAN "where did you get those orders?" / "is there such an order?"
  // j answers i's question (the event qe):
  //   he carries an order (holds it at HELD or more): he gives it, with its source. From a crewman it passes as it always
  //     did; from a passenger it now passes as the crew's word and not as a stranger's (kind 'order')
  //   he is a crewman who holds no order, and knows of nothing or keeps it to himself: it is nothing, and an order the
  //     asker held on hearsay is worth less for his saying so
  //   otherwise he says what he has heard, as talk (kind 'talk'); the asker, still unsure of an order, has a question
  //     for the next crewman by
  function answer(st, i, j, s, qe) {
    const Pm = st.P, pop = st.pop, crew = pop.role[j] >= ROLE.STEW, had = carries(st, i), qj = j * NS, qi = i * NS;
    const so = st.conf[qj + S_ABAN] >= HELD ? S_ABAN : st.conf[qj + S_CALL] >= HELD ? S_CALL : -1;
    const kap = Pm.flatTrust ? Pm.kCrew : pop.party[j] === pop.party[i] ? Pm.kParty : crew ? Pm.kCrew : Pm.kStranger;
    if (so >= 0) {
      merge(st, i, j, kap, crew ? 0.95 : Pm.kSourced);
      st.lastEv[i] = ev(st, 'is answered', i, qe, { by: j, s: so, kind: 'order', sure: st.conf[qj + so], rem: st.hops[qj + so] });
      if (!had && carries(st, i)) st.lastEv[i] = ev(st, 'gets the order', i, st.lastEv[i], j);
      raise(st, i, alarmOf(st, i), st.lastEv[i], 'hears', j); st.doubt[i] = carries(st, i) || pop.role[i] > ROLE.P3 ? 0 : so + 1;   // too many mouths from the bridge to be sure of: a question for the next crewman by
      return 'order';
    }
    if (crew && (Pm.crewQuiet || st.A[j] < 1.5)) {
      if (s >= 16 && st.conf[qi + s] > 0 && st.conf[qi + s] < HELD) st.conf[qi + s] = Math.fround(st.conf[qi + s] * Pm.deny);
      st.A[i] *= 0.5; st.told[i] = st.t; st.doubt[i] = 0;
      st.lastEv[i] = ev(st, 'is told it is nothing', i, qe, { by: j, s });
      return 'nothing';
    }
    let sb = s >= 16 ? s : -1, cb = sb >= 0 ? st.conf[qj + sb] : 0;   // what he has to say: of the order asked about, or else the surest thing he holds
    if (!(cb > 0)) for (let z = 0; z < NS; z++) if (st.conf[qj + z] > cb) { cb = st.conf[qj + z]; sb = z; }
    merge(st, i, j, kap, crew ? 0.95 : kap);
    st.lastEv[i] = ev(st, 'is answered', i, qe, { by: j, s: sb, kind: 'talk', sure: cb, rem: sb >= 0 ? st.hops[qj + sb] : 0 });
    raise(st, i, Math.max(alarmOf(st, i), Pm.noMood ? 0 : Math.min(2.4, 0.6 * kap * st.A[j])), st.lastEv[i], 'hears', j);
    if (s >= 16 && !carries(st, i) && pop.role[i] <= ROLE.P3) st.doubt[i] = s + 1;
    return 'talk';
  }
  // i puts a question to one of the crew standing by (a keyed draw among them)
  function askCrew(st, i, a, s, purpose) {
    const L = st.agg.crew[a], j = L[Math.floor(u01(st.sd[i], i, 0x41534B, st.cnt[i * 12 + purpose]) * L.length)];
    return answer(st, i, j, s, ev(st, 'asks', i, st.lastEv[i], { of: j, s }));
  }

  function step(st) {
    const G = st.G, W = st.W, Pm = st.P, N = st.N, pop = st.pop, g = st.agg;
    if (st.rec) st.rec.need(st.k);                  // a night recorded as it is lived: this tick's row is written now
    const row = st.k < W.rows ? st.k : W.rows - 1;
    st.t = st.k * DT;
    const gone = W.founderK >= 0 && st.k >= W.founderK;
    const tilt = Math.max(Math.abs(W.trim[row] - W.trim[0]), Math.abs(W.list[row] - W.list[0])); st.tilt = tilt;
    const dark = W.light[row] < 0.2; st.dark = dark;
    // what else the ship herself tells them, on a night recorded from a watch: the engines' beat against the one they are
    // used to (engines astern with way on shake her), and a shock, felt most near where it struck and low down
    let beat = 0, shock = 0, shockZ = 0;
    if (W.cue) {
      const rev = W.cue.rev[row];
      if (st.revRef === undefined) st.revRef = rev;
      beat = Math.abs(rev - st.revRef) + (rev < -0.2 && W.cue.kn[row] > 3 ? 0.5 : 0);
      st.revRef += (rev - st.revRef) * DT / Pm.habit;
      if (st.tiltS === undefined) st.tiltS = 0;
      st.tiltS += (tilt - st.tiltS) * DT / Pm.sustain;
      shock = W.cue.jolt[row]; shockZ = W.cue.joltZone[row]; st.beat = beat; st.rev = rev;
      if (shock && st.conn && st.struck === undefined) st.struck = st.t;   // the bridge feels her strike
      if (st.lookout && st.look.t < 0 && row > 0 && st.k < W.rows && sightStep(st.look, W.cue.range[row - 1], W.cue.range[row], st.t, Pm, st.lookout.eyes)) st.look.ev = ev(st, 'the lookout: three bells', -1, -1, Math.round(st.look.r));
      if (W.cue.orders[row] !== st.ordersSeen) { st.ordersSeen = W.cue.orders[row]; st.orderT = st.t; }   // the telegraph rings, or the wheel goes over
    }
    // the beat is felt most aft and low, over the engines and the shafts, and soonest by a seaman [bets]; a shock by how
    // many compartments off it struck
    const turning = !!W.cue && W.cue.swing[row] > Pm.swingSee;   // her head is swinging: to a seaman, and to the bridge that ordered it, her heel is the turn's
    const feel = (i, a) => (G.zone[a] >= 10 ? 1 : G.zone[a] >= 7 ? 0.6 : 0.35) * (G.fl[a] <= 3 ? 1 : G.fl[a] <= 6 ? 0.7 : 0.5) * (pop.role[i] >= ROLE.DECK ? 1.5 : 1);
    const shockAt = (a) => { const dz = Math.abs(G.zone[a] - shockZ); return (dz >= 7 ? 0.15 : 1 - dz / 8) * (G.fl[a] <= 3 ? 1 : G.fl[a] <= 6 ? 0.6 : 0.4); };
    if (gone) {
      if (st.boats && !st.boats.over) {             // a boat still at her davits goes with her, and those in it
        st.bobs.t = st.t; st.bobs.foundered = true; st.PB.tick(st.boats, st.bobs, st.bfit);
        for (let i = 0; i < N; i++) if (st.status[i] === 3 && st.boats.boats[st.boatOf[i]].state === 'lost') { st.status[i] = 2; st.tLost[i] = st.t; }
      }
      for (let i = 0; i < N; i++) if (!st.status[i]) { st.status[i] = 2; st.tLost[i] = st.t; }
      st.k++; return;
    }
    if (st.boats) st.near.fill(0);
    // the ways the water has shut
    let changed = false;
    for (let a = 0; a < G.n; a++) { const b = W.depth[row * W.n + a] >= Pm.blockDepth ? 1 : 0; if (b !== st.blocked[a]) { st.blocked[a] = b; changed = true; } }
    if (changed) st.version++;
    st.edgeUse.clear();
    // arrivals
    for (let i = 0; i < N; i++) if (st.moving[i] && st.arr[i] <= st.t && !st.status[i]) { st.node[i] = st.next[i]; st.moving[i] = 0; }
    // what each slab holds, as this tick began
    g.cnt.fill(0); g.awake.fill(0); g.tellers.fill(0); g.best.fill(-1); g.tellP.fill(0); g.bestP.fill(-1); g.up.fill(0); g.knock.fill(-1); g.asleep.fill(0); g.calm.fill(0);
    if (Pm.asking) for (let a = 0; a < G.n; a++) g.crew[a].length = 0;
    const gated = Pm.gates && !!G.gates; if (gated) { g.keeper.fill(-1); g.wait.fill(0); g.waitWho.fill(-1); }
    for (let i = 0; i < N; i++) {
      if (st.status[i]) continue; const a = st.node[i];
      g.cnt[a]++;
      if (!st.awake[i]) { g.asleep[a]++; continue; }
      g.awake[a]++;
      if (Pm.asking && pop.role[i] >= ROLE.STEW && !st.moving[i]) g.crew[a].push(i);   // a crewman here who can be asked
      if (gated) {
        if (pop.role[i] >= ROLE.STEW && !st.moving[i] && g.keeper[a] < 0 && st.conf[i * NS + S_ABAN] >= HELD) g.keeper[a] = i;   // a crewman here who holds the order to the boats
        if (st.atGate[i]) { st.atGate[i] = 0; if (st.first[i] && st.conf[i * NS + S_ABAN] >= 0.5) { g.wait[a]++; if (g.waitWho[a] < 0) g.waitWho[a] = i; } }   // someone kept waiting here who has seen the water and has word of the boats
      }
      if (pop.role[i] >= ROLE.STEW && (st.A[i] < 1.5 || (Pm.crewQuiet && !carries(st, i)))) g.calm[a] = 1;   // a crewman here who knows of nothing wrong (or, the crew keeping it to themselves, will say so)
      if (st.intent[i] === INT.UP) g.up[a]++;
      { const ci = carries(st, i) ? 1 : 0; if (st.A[i] >= 2 || ci) { g.tellers[a]++; const b = g.best[a]; if (b < 0 || st.A[i] + 2 * ci > st.A[b] + 2 * (carries(st, b) ? 1 : 0)) g.best[a] = i;
        // those a passenger hears: with the crew keeping it to themselves, not a crewman without the bridge's order
        if (!(Pm.crewQuiet && pop.role[i] >= ROLE.STEW && !ci)) { g.tellP[a]++; const bp = g.bestP[a]; if (bp < 0 || st.A[i] + 2 * ci > st.A[bp] + 2 * (carries(st, bp) ? 1 : 0)) g.bestP[a] = i; } } }
      if ((st.intent[i] === INT.ROUNDS || st.intent[i] === INT.MESSAGE) && !st.moving[i] && st.dwell[i] > st.t && g.knock[a] < 0) g.knock[a] = i;
    }
    // ---- the gates (Pm.gates). The men who keep them are not people of this engine [stand-in]: a gate hears the order
    // to the boats when a crewman who holds it stands there, and is then open to the women and children (to all, where
    // the rule at the boats is "fill her", or where there are no boats). It is open to all when the water is a foot deep
    // at it, when enough of those kept waiting there have seen the water themselves and have word of the boats (it is
    // forced), and when no boat is left to keep anyone for
    if (gated) {
      const Pb = st.boats, only = !!Pb && (Pb.rule.S !== 'fill' || Pb.rule.P !== 'fill'); let none = !!Pb && Pb.callT >= 0;
      if (none) for (let q = 0; q < 4 && none; q++) if (boatLeft(st, q)) none = false;
      if (none && !st.gatesFree) { st.gatesFree = 1; let ch = 0; for (const a of G.gates) if (st.gate[a] < 2) { st.gate[a] = 2; ch++; } if (ch) { st.version++; ev(st, 'the gates are thrown open', -1, st.bridge.lastEv, ch); } }
      else if (!none) for (const a of G.gates) {
        const was = st.gate[a]; if (was === 2) continue;
        if (W.depth[row * W.n + a] > Pm.slowDepth) { st.gate[a] = 2; ev(st, 'a gate is left to the water', g.waitWho[a], g.waitWho[a] >= 0 ? st.lastEv[g.waitWho[a]] : -1, a); }
        else if (g.wait[a] >= Pm.gateForce) { st.gate[a] = 2; ev(st, 'a gate is forced', g.waitWho[a], st.lastEv[g.waitWho[a]], g.wait[a]); }
        else if (g.keeper[a] >= 0 && was < (only ? 1 : 2)) { st.gate[a] = only ? 1 : 2; ev(st, 'a gate is opened', g.keeper[a], st.lastEv[g.keeper[a]], only ? 'to the women and children' : 'to all'); }
        if (st.gate[a] !== was) st.version++;
      }
    }
    const x5 = [0, 0, 0, 0, 0], rates = [0, 0, 0];
    for (let i = 0; i < N; i++) {
      if (st.status[i]) continue;
      const a = st.node[i], d = W.depth[row * W.n + a], r = pop.role[i];
      const tl = turning && r >= ROLE.STEW ? 0 : W.cue ? Math.min(tilt, st.tiltS) : tilt;
      // what her slope tells them: nothing new to someone lately told it is nothing, while it stays small (a watch only)
      const slope = tl > Pm.tiltSee && !(W.cue && tl < 5 && st.t - st.told[i] < Pm.habit) ? Math.min(3, 1 + 0.3 * tl) : 0;
      // lost: caught by the water
      if ((d >= Pm.lostDepth && !st.moving[i]) || (!st.awake[i] && d >= Pm.lostAsleep) || d >= 0.9 * G.high[a]) { st.wet[i] += DT; if (st.wet[i] >= Pm.lostGrace) { st.status[i] = G.fl[a] === 8 ? 2 : 1; st.tLost[i] = st.t; ev(st, G.fl[a] === 8 ? 'washed from the boat deck' : 'caught below', i, st.lastEv[i]); continue; } } else st.wet[i] = 0;
      if (st.moving[i]) continue;
      // ---- asleep: what can wake them
      if (!st.awake[i]) {
        let rate = 0, cause = -1, why = '';
        if (d > Pm.seeDepth) { rate += d > 0.4 ? 1 : Pm.wakeWater; why = 'water'; }
        if (tl > Pm.tiltWake) { rate += Pm.wakeTilt * (tl - Pm.tiltWake + 1); if (!why) why = 'slope'; }
        if (W.cue) { const c = beat * feel(i, a); if (c > Pm.beatSee) { rate += Pm.wakeBeat * c; if (!why) why = 'engines'; } if (shock) { rate += Pm.wakeShock * shock * shockAt(a); if (!why) why = 'shock'; } if (st.t - st.orderT < 90 && pop.role[i] >= ROLE.DECK && (a === G.bridge || a === G.node(4, 1, 8))) { rate += Pm.wakeBell; if (!why) why = 'the telegraph'; } }
        if (g.knock[a] >= 0) { rate += Pm.wakeKnock; if (!why) { why = 'knock'; cause = st.lastEv[g.knock[a]]; } }
        const pt = pop.parties[pop.party[i]];
        if (!Pm.noParty) for (const j of pt.mem) if (j !== i && !st.status[j] && st.awake[j] && st.node[j] === a && !st.moving[j] && st.A[j] >= 2) { rate += Pm.wakeParty; if (!why) { why = 'kin'; cause = st.lastEv[j]; } break; }
        if (g.tellers[a] > 0) { rate += Pm.wakeNoise * (g.tellers[a] > 5 ? 5 : g.tellers[a]); if (!why) { why = 'noise'; cause = st.lastEv[g.best[a]]; } }
        if (rate > 0 && clock(st, i, 1, rate)) { st.awake[i] = 1; st.tWake[i] = st.t; st.lastEv[i] = ev(st, 'wakes', i, cause, why); if (st.A[i] < 1) st.A[i] = 1; }
        continue;
      }
      // ---- awake: what they perceive themselves
      if (d > Pm.seeDepth) { if (st.A[i] < 4) { st.first[i] = 1; learn(st, i, G.zone[a], 1, 0, i, st.t, a); raise(st, i, 4, -1, 'sees water', a); } }
      else if (st.A[i] < 3.5) {
        for (const e of G.nbr[a]) if (e.kind !== 1 && W.depth[row * W.n + e.to] > Pm.seeDepth) { st.first[i] = 1; learn(st, i, G.zone[e.to], 1, 0, i, st.t, a); raise(st, i, 3.5, -1, 'sees water', e.to); break; }
      }
      if (slope) raise(st, i, slope, -1, 'feels the slope', tl);
      if (dark) raise(st, i, 2.5, -1, 'lights out', a);
      if (W.cue) {
        const c = beat * feel(i, a), was = st.A[i];
        if (c > Pm.beatSee && (c >= 2 || st.t - st.told[i] > Pm.habit) && raise(st, i, c >= 2 ? 2.1 : Math.min(1.9, 1 + 0.4 * c), -1, 'feels the engines change', a) && was < 1 && st.A[i] < 2 && st.t - st.tFelt[i] > Pm.habit) { st.tFelt[i] = st.t; st.lastEv[i] = ev(st, 'feels the engines change', i, -1, a); }
        if (shock) { const c2 = shock * shockAt(a), w2 = st.A[i]; if (c2 > 0.1 && raise(st, i, Math.min(2.2, 1 + 1.5 * c2), -1, 'feels a shock', a) && w2 < 1 && st.A[i] < 2) st.lastEv[i] = ev(st, 'feels a shock', i, -1, a); }
        // someone uneasy asks a crewman who knows of nothing wrong, and is told so
        if (st.A[i] >= 1 && st.A[i] < 2.5 && r <= ROLE.P3 && (Pm.asking ? g.crew[a].length > 0 : g.calm[a]) && clock(st, i, 8, Pm.reassure)) { if (Pm.asking) askCrew(st, i, a, -1, 8); else { st.A[i] *= 0.5; st.told[i] = st.t; st.lastEv[i] = ev(st, 'is told it is nothing', i, st.lastEv[i]); } }
      }
      // ---- what others give them
      const quiet = Pm.crewQuiet && r <= ROLE.P3, T = (quiet ? g.tellP[a] : g.tellers[a]) - (st.A[i] >= 2 || carries(st, i) ? 1 : 0), b = quiet ? g.bestP[a] : g.best[a];
      if (T > 0 && b >= 0 && b !== i && clock(st, i, 5, Pm.talk * (T > 3 ? 3 : T))) {
        const crewTold = pop.role[b] >= ROLE.STEW, kap = Pm.flatTrust ? Pm.kCrew : pop.party[b] === pop.party[i] ? Pm.kParty : crewTold ? Pm.kCrew : Pm.kStranger;
        const had = carries(st, i), so = st.conf[b * NS + S_ABAN] > st.conf[b * NS + S_CALL] ? S_ABAN : S_CALL;
        if (Pm.asking && r <= ROLE.P3 && !crewTold && !had && st.conf[b * NS + so] * (st.conf[b * NS + so] >= HELD ? Pm.kSourced : kap) > st.conf[i * NS + so] + 1e-6) answer(st, i, b, so, ev(st, 'asks', i, st.lastEv[b], { of: b, s: so }));   // an order from a passenger's mouth, surer than what they hold: "Where did you get those orders?"
        else {
        merge(st, i, b, kap, crewTold ? 0.95 : kap);                 // facts: the claims b holds
        if (!had && carries(st, i)) st.lastEv[i] = ev(st, 'gets the order', i, st.lastEv[b], b);
        raise(st, i, Math.max(alarmOf(st, i), Pm.noMood ? 0 : Math.min(2.4, 0.6 * kap * st.A[b])), st.lastEv[b], 'hears', b);   // and mood, which alone never makes anyone sure
        }
      }
      if (st.doubt[i]) { if (carries(st, i)) st.doubt[i] = 0; else if (g.crew[a].length > 0 && clock(st, i, 10, Pm.ask)) askCrew(st, i, a, st.doubt[i] - 1, 10); }   // an order held on hearsay: the next crewman by is asked
      { const pt = pop.parties[pop.party[i]]; if (pt.mem.length > 1 && !Pm.noParty) for (const j of pt.mem) if (j !== i && !st.status[j] && st.awake[j] && !st.moving[j] && st.node[j] === a && st.A[j] > st.A[i] + 0.3) { if (clock(st, i, 6, Pm.partyTalk)) { merge(st, i, j, Pm.kParty, Pm.kParty); raise(st, i, Math.max(alarmOf(st, i), Pm.kParty * st.A[j]), st.lastEv[j], 'hears', j); } break; } }
      const upShare = Pm.noCrowd ? 0 : g.awake[a] > 1 ? g.up[a] / g.awake[a] : 0;
      if (upShare > 0.3 && st.A[i] < 3) st.A[i] += Pm.crowdRate * upShare * DT;
      { const held = Math.max(slope, dark ? 2.5 : 0);    // what the ship herself still tells them
        if (st.A[i] < 3.5 && st.A[i] > held) { st.A[i] -= (st.A[i] - held) * DT / Pm.decayTau; } }
      // up on deck with nothing to keep them there (no order held, calm again): below again
      if (W.cue && st.intent[i] === INT.DONE && st.A[i] < 1 && st.conf[i * NS + S_CALL] <= 0 && st.conf[i * NS + S_ABAN] <= 0 && !(st.queued && st.queued[i])) { st.intent[i] = INT.HOME; st.lastEv[i] = ev(st, 'goes below again', i, st.lastEv[i]); }
      if (st.intent[i] === INT.DONE) { if (st.boats) onBoatDeck(st, i, a); continue; }
      // calm again: anyone woken in the night and in their own berth turns in again
      if (W.cue && st.A[i] < 0.5 && st.tWake[i] >= 0 && st.intent[i] === INT.IDLE && a === pop.home[i] && i !== pop.master && clock(st, i, 9, Pm.turnIn)) { st.awake[i] = 0; st.lastEv[i] = ev(st, 'turns in again', i, st.lastEv[i]); continue; }
      // the master, roused by his ship (her engines, a shock, the telegraph, the call for all hands), comes to the bridge
      if (W.cue && i === pop.master && st.bridge.master < 0 && st.A[i] >= 1) {
        if (st.node[i] !== G.bridge) { goTo(st, i, G.bridge); continue; }
        const B = st.bridge; B.master = st.t;
        B.lastEv = st.lastEv[i] = ev(st, 'the master comes to the bridge', i, st.lastEv[i], W.cue.orders[row] > 0 && !W.cue.warned[row] ? 'an order he was not told of' : 'roused');
        continue;
      }
      // ---- the crew's duties
      if (r === ROLE.OFF && st.intent[i] !== INT.MESSAGE && st.intent[i] !== INT.INSPECT && st.intent[i] !== INT.REPORT) continue;    // the officers are the bridge (below), unless one carries its order
      if (r === ROLE.ENG && st.first[i] && st.due[i] < 0 && st.intent[i] !== INT.REPORT) {
        if (!dark) { st.due[i] = st.t + Pm.phone; ev(st, 'telephones', i, st.lastEv[i]); } else st.intent[i] = INT.REPORT;
      }
      if (r === ROLE.DECK && st.first[i] && st.intent[i] === INT.IDLE && st.due[i] < 0) { st.intent[i] = INT.REPORT; st.due[i] = 0; st.lastEv[i] = ev(st, 'goes to report', i, st.lastEv[i]); }
      if (r === ROLE.STEW && st.intent[i] !== INT.ROUNDS && st.intent[i] !== INT.REPORT && st.idx[i] === 0) {
        if (carries(st, i)) { if (pop.sec[i].length) { st.intent[i] = INT.ROUNDS; st.lastEv[i] = ev(st, 'starts his rounds', i, st.lastEv[i], 'ordered'); } else { st.intent[i] = INT.UP; st.idx[i] = 99; st.lastEv[i] = ev(st, 'goes up', i, st.lastEv[i], 'ordered'); } }   // a steward with no section of cabins goes up
        else if (st.first[i] && st.due[i] < 0) {
          st.due[i] = 0;
          let sleepers = 0; for (const b of pop.sec[i]) sleepers += st.agg.asleep[b]; const unknown = st.bridge.known[G.zone[a]] < 0 ? 1 : 0;
          const c = Pm.roundsOnOrder ? (pop.sec[i].includes(a) ? 1 : 0) : !pop.sec[i].length ? 0 : decide(st, 'duty', i, ['report', 'rouse'], [Pm.dutyReport, 1 - Pm.dutyReport], { reach: sleepers + 200 * unknown, sleepers, unknown, A: st.A[i] });   // on his own section's water he rouses his people; a steward with no section reports
          if (c === 0) { st.intent[i] = INT.REPORT; st.lastEv[i] = ev(st, 'goes to report', i, st.lastEv[i]); }
          else { st.intent[i] = INT.ROUNDS; st.lastEv[i] = ev(st, 'starts his rounds', i, st.lastEv[i], 'his own'); }
        } else if (!Pm.roundsOnOrder && st.A[i] >= 3 && st.due[i] < 0) { st.due[i] = 0; st.intent[i] = INT.ROUNDS; st.lastEv[i] = ev(st, 'starts his rounds', i, st.lastEv[i], 'on word'); }
      }
      // ---- carrying out what they are about
      const it = st.intent[i];
      if (it === INT.REPORT) { if (goTo(st, i, G.bridge) && st.node[i] === G.bridge) deliver(st, i, 'reports'); else if (!st.moving[i]) st.intent[i] = INT.UP; continue; }
      if (it === INT.SUMMONED) {                  // sent for by the bridge: he goes to it, and stays
        if (st.node[i] !== G.bridge) { if (!goTo(st, i, G.bridge)) st.intent[i] = INT.UP; continue; }
        const B = st.bridge; if (B.dz < 2) { B.dz = 2; B.lastEv = st.lastEv[i] = ev(st, 'the designer is on the bridge', i, st.lastEv[i]); }
        continue;
      }
      if (it === INT.INSPECT) {                   // sent to sound her: along E deck, looking down into each compartment he passes
        const rt = st.route[i];
        if (st.idx[i] >= rt.length) { st.intent[i] = INT.REPORT; continue; }
        if (st.node[i] === rt[st.idx[i]]) {
          const z = G.zone[a]; let wet = false;     // [bet: water anywhere below E deck in the compartment he stands over is found]
          for (let fl = 0; fl <= 3 && !wet; fl++) for (let sd = 0; sd < 2; sd++) { const b = G.node(z, sd, fl); if (b >= 0 && W.depth[row * W.n + b] > Pm.seeDepth) { wet = true; break; } }
          if (wet) { st.first[i] = 1; if (learn(st, i, z, 1, 0, i, st.t, a)) raise(st, i, 4, -1, 'sees water', a); }
          st.idx[i]++;
        } else if (!goTo(st, i, rt[st.idx[i]])) st.idx[i]++;
        continue;
      }
      if (it === INT.MESSAGE) {
        const rt = st.route[i];
        if (st.idx[i] >= rt.length) { st.intent[i] = INT.UP; continue; }
        if (st.node[i] === rt[st.idx[i]]) { if (st.dwell[i] <= 0) st.dwell[i] = st.t + 60; else if (st.dwell[i] <= st.t) { st.idx[i]++; st.dwell[i] = 0; } }
        else if (!goTo(st, i, rt[st.idx[i]])) st.idx[i]++;
        continue;
      }
      if (it === INT.ROUNDS) {
        const sc = pop.sec[i];
        if (st.idx[i] >= sc.length) { st.intent[i] = INT.UP; st.idx[i] = 99; continue; }
        if (st.node[i] === sc[st.idx[i]]) { if (st.dwell[i] <= 0) st.dwell[i] = st.t + Pm.roundBase + Pm.roundPer * g.asleep[st.node[i]]; else if (st.dwell[i] <= st.t && g.asleep[st.node[i]] === 0) { st.idx[i]++; st.dwell[i] = 0; } else if (st.dwell[i] <= st.t) st.dwell[i] = st.t + 30; }
        else if (!goTo(st, i, sc[st.idx[i]])) st.idx[i]++;
        continue;
      }
      if (it === INT.UP) {
        if (G.fl[a] === 8) { st.intent[i] = INT.DONE; st.tUp[i] = st.t; ev(st, 'on the boat deck', i, st.lastEv[i]); continue; }
        if (!st.ready[i]) {                       // dressing, a lifebelt: unless the water is at their feet
          if (st.prep[i] === 0) st.prep[i] = st.t - C.log(u01(st.sd[i], i, 0x50524550, 0)) * Pm.prep * (st.tWake[i] >= 0 && r <= ROLE.P3 ? 1 : 0.33);
          if (st.prep[i] > st.t && d <= Pm.slowDepth) continue;
          st.ready[i] = 1;
        }
        hop(st, i, field(st, 'up', G.muster, st.wt[i]));
        continue;
      }
      if (it === INT.LOOK) { if (st.node[i] !== st.target[i]) { if (!goTo(st, i, st.target[i])) st.intent[i] = INT.HOME; } else if (st.dwell[i] <= 0) st.dwell[i] = st.t + Pm.lookDwell; else if (st.dwell[i] <= st.t) { st.dwell[i] = 0; st.intent[i] = st.A[i] >= 2.5 ? INT.IDLE : INT.HOME; } if (st.intent[i] === INT.LOOK) continue; }
      if (it === INT.HOME) { if (goTo(st, i, pop.home[i]) && st.node[i] === pop.home[i]) st.intent[i] = INT.IDLE; if (st.A[i] < 2.5) continue; }
      if (r >= ROLE.STEW && r !== ROLE.STEW && !carries(st, i) && st.A[i] < 3.5 && d <= Pm.slowDepth) continue;   // a man at his post stays till told or driven
      if (st.A[i] < 1) continue;
      // ---- a passenger's (or a freed man's) own choice: the law
      x5[0] = st.A[i]; x5[1] = Math.max(st.conf[i * NS + S_CALL], st.conf[i * NS + S_ABAN]); x5[2] = d > 1 ? 1 : d; x5[3] = upShare; x5[4] = tilt / 10;
      if (st.law) st.law(x5, rates, st, i); else netRates(x5, rates);   // the crowd's mind: the law, or whatever stands in its seat
      const pt = pop.parties[pop.party[i]], kid = pop.child[i] === 1 && !Pm.noParty;
      // those of one's own who are going: follow
      if (pt.mem.length > 1 && !Pm.noParty && st.intent[i] !== INT.REGROUP) for (const j of pt.mem) if (j !== i && !st.status[j] && st.node[j] === a && st.intent[j] === INT.UP) { st.intent[i] = INT.UP; st.lastEv[i] = ev(st, 'follows', i, st.lastEv[j], j); break; }
      if (st.intent[i] === INT.UP) continue;
      if (st.intent[i] === INT.REGROUP) {
        if (st.node[i] !== pop.home[i]) { if (!goTo(st, i, pop.home[i])) st.intent[i] = INT.UP; continue; }
        if (together(st, i)) { st.intent[i] = INT.UP; st.lastEv[i] = ev(st, 'goes up', i, st.lastEv[i], 'together'); continue; }
        if (!kid && clock(st, i, 4, Pm.patience * rates[2])) {
          const c = decide(st, 'leave', i, ['leave', 'wait'], [Pm.leaveP, 1 - Pm.leaveP], { reach: pt.mem.length, A: st.A[i], water: d });
          if (c === 0) { st.leftAlone[i] = 1; st.intent[i] = INT.UP; st.lastEv[i] = ev(st, 'leaves without them', i, st.lastEv[i]); }
        }
        continue;
      }
      if (kid && pt.mem.some(j => j !== i && !st.status[j] && !pop.child[j] && st.intent[j] !== INT.DONE)) continue;   // a child waits for its own
      if (st.intent[i] === INT.IDLE && st.A[i] < 2.5 && clock(st, i, 2, rates[0] / (1 << (st.looks[i] > 6 ? 6 : st.looks[i])))) {
        st.looks[i]++;                            // each look that finds nothing halves the wish to look again
        const opts = G.nbr[a].filter(e => (e.kind === 0 || e.kind === 3 || e.kind === 1) && !st.blocked[e.to] && !(st.wt[i] && e.g && !admits(st.gate[a], st.wt[i])));
        if (opts.length) { st.target[i] = opts[Math.floor(u01(st.sd[i], i, 0x4C4F4F, st.cnt[i * 12 + 2]) * opts.length)].to; st.intent[i] = INT.LOOK; st.dwell[i] = 0; ev(st, 'goes to look', i, st.lastEv[i], st.target[i]); }
        continue;
      }
      if (clock(st, i, 3, rates[1])) {
        if (pt.mem.length > 1 && !together(st, i)) { st.intent[i] = INT.REGROUP; st.lastEv[i] = ev(st, 'goes for their own', i, st.lastEv[i]); }
        else { st.intent[i] = INT.UP; st.lastEv[i] = ev(st, 'goes up', i, st.lastEv[i], carries(st, i) ? 'ordered' : 'own'); }
      }
    }
    // ---- telephones
    for (let i = 0; i < N; i++) if (st.due[i] > 0 && st.due[i] <= st.t && pop.role[i] === ROLE.ENG && !st.status[i]) { st.due[i] = 0; deliver(st, i, 'telephone'); }
    if (st.boats) boatsStep(st, row);
    bridge(st, turning ? 0 : tilt);
    st.k++;
  }

  // ---------------------------------------------------------------- the boats
  // The boats reader counts places and minutes and names nobody. Here it is given, each tick, how many stand in each
  // line on each quarter of the boat deck, and its own step does the rest: the hands uncover and swing out, its two
  // parties load and lower by its rates, a boat goes by its officer's rule. Whoever its counts took are then the people
  // at the head of those lines. What it had from a fit (a person comes forward as her trim grows) is the people's own
  // here: each comes forward on what has reached them (boardRate). Stand-ins, named: the two parties are the reader's
  // (they are not people of this engine, and hear the bridge's order at once: they are its officers); the hands uncover
  // every boat at the reader's pace whoever is there; anyone on the boat deck can see which quarters still have boats.
  // which quarter of the boat deck a slab is: starboard forward, starboard after, port forward, port after (the reader's)
  const quarter = (G, a) => (G.side[a] === 1 ? 0 : 2) + (G.zone[a] >= 9 ? 1 : 0);
  const boatLeft = (st, g) => { for (const bi of st.PB.WORK[g]) { const s = st.boats.boats[bi].state; if (s === 'covered' || s === 'cleared' || s === 'swungOut' || s === 'loading') return true; } return false; };
  const isMan = (pop, i) => pop.sex[i] === 1 && !pop.child[i];
  function enqueue(st, i, g, j) { st.queued[i] = 1; st.qg[i] = g; st.bq[g][j].push(i); }
  function unqueue(st, i) { const g = st.qg[i], L = st.queued[i] === 2 ? st.hp[g] : st.bq[g][isMan(st.pop, i) ? 1 : 0], k = L.indexOf(i); if (k >= 0) L.splice(k, 1); st.queued[i] = 0; }
  function toQuarters(st, i, mask) { const G = st.G; return hop(st, i, field(st, 'boats' + mask, st.btar[mask] || (st.btar[mask] = G.muster.filter(m => (mask >> quarter(G, m)) & 1)), st.wt[i])); }
  function onBoatDeck(st, i, a) {
    const G = st.G, pop = st.pop, Pb = st.boats, PB = st.PB, Pm = st.P, g = quarter(G, a), r = pop.role[i], man = isMan(pop, i);
    if (G.fl[a] !== 8) {                            // below again, on the way between the forward boats and the after ones
      let mask = 0; for (let q = 0; q < 4; q++) if (boatLeft(st, q)) mask |= 1 << q;
      if (mask) toQuarters(st, i, mask); else hop(st, i, field(st, 'up', G.muster, st.wt[i]));
      return;
    }
    let loading = false, gone = 0;
    for (const bi of PB.WORK[g]) { const s = Pb.boats[bi].state; if (s === 'loading') loading = true; else if (s === 'lowering' || s === 'away' || s === 'floated') gone++; }
    // a boat being filled where they stand is the order to the boats, seen
    if (loading && st.conf[i * NS + S_ABAN] < 0.9) { learn(st, i, S_ABAN, 0.9, 1, st.N, st.t, a); raise(st, i, alarmOf(st, i), st.bridge.lastEv, 'sees the boats filling', g); }
    if (!boatLeft(st, g)) {                         // no boat left on this quarter: leave its line and go where one is
      if (st.queued[i]) unqueue(st, i);
      let mask = 0; for (let q = 0; q < 4; q++) if (boatLeft(st, q)) mask |= 1 << q;
      if (mask) toQuarters(st, i, mask);
      return;
    }
    const rule = Pb.rule[PB.GROUPS[g].side], pt = pop.parties[pop.party[i]];
    if (st.queued[i] === 1 && man && rule === 'only' && boatLeft(st, g ^ 2) && clock(st, i, 0, Pm.otherSide)) {   // turned back here: he tries the other side
      unqueue(st, i); st.lastEv[i] = ev(st, 'tries the other side', i, st.lastEv[i], g ^ 2); toQuarters(st, i, 1 << (g ^ 2)); return;
    }
    if (st.stay[i] && !pt.mem.some(m => m !== i && !st.status[m] && isMan(pop, m) && st.node[m] === a)) st.stay[i] = 0;   // he is no longer by her
    if (st.queued[i] || st.stay[i]) return;
    if (r === ROLE.DECK || r === ROLE.OFF) { st.queued[i] = 2; st.qg[i] = g; st.hp[g].push(i); return; }   // a seaman on deck is a hand for the boats
    if (!man) st.near[g]++;                         // women and children standing by: the officer at a boat can see them
    if (Pb.callT < 0) return;                       // no order to the boats yet
    if (pop.child[i] && pt.mem.some(m => m !== i && !st.status[m] && !pop.child[m] && st.node[m] === a)) return;   // a child goes with its own, while one of them is by
    if (st.conf[i * NS + S_ABAN] < 0.5) return;
    if (!st.wants[i]) {
      if (!clock(st, i, 7, boardRate(Pm, st.tilt, st.first[i], gone, st.dark ? 1 : 0) * (man && rule !== 'fill' ? Pm.boardMen : 1))) return;
      st.wants[i] = 1;
      const from = st.lastEv[i] >= 0 ? st.lastEv[i] : st.bridge.lastEv;
      if (!man && !pop.child[i] && rule === 'only' && !Pm.noParty && pt.mem.some(m => m !== i && !st.status[m] && isMan(pop, m) && st.node[m] === a) && !pt.mem.some(m => pop.child[m] && !st.status[m] && st.node[m] === a)) {
        if (decide(st, 'part', i, ['board', 'stay'], [Pm.partP, 1 - Pm.partP], { reach: pt.mem.length, A: st.A[i] }) === 1) { st.wants[i] = 0; st.stay[i] = 1; st.lastEv[i] = ev(st, 'stays with him', i, from); return; }
      }
      st.lastEv[i] = ev(st, 'goes to the boats', i, from, g);
    }
    enqueue(st, i, g, man ? 1 : 0);
    if (!Pm.noParty) for (const m of pt.mem) if (m !== i && !st.status[m] && pop.child[m] && st.node[m] === a && !st.queued[m] && !st.moving[m]) enqueue(st, m, g, 0);
  }
  function board(st, i, bi) { if (i === undefined) { st.boatErr++; return; } st.queued[i] = 0; st.boatOf[i] = bi; st.status[i] = 3; st.tBoat[i] = st.t; ev(st, 'into a boat', i, st.lastEv[i] >= 0 ? st.lastEv[i] : st.bridge.lastEv, bi); }
  function boatsStep(st, row) {
    const Pb = st.boats, PB = st.PB, W = st.W, o = st.bobs, NB = W.NB;
    if (Pb.uncoverT < 0 && (st.bridge.call >= 0 || (st.P.uncoverOnWord && st.bridge.verdict && !st.bridge.verdict.floats))) { Pb.uncoverT = st.t; Pb.uncoverBy = 'officers'; ev(st, 'the boats are uncovered', -1, st.bridge.lastEv); }
    if (Pb.callT < 0 && st.bridge.abandon >= 0) Pb.callT = st.t;
    o.t = st.t; o.trim = W.trim[row]; o.list = W.list[row]; o.light = W.light[row] > 0;
    for (let b = 0; b < NB; b++) o.drop[b] = W.drop[row * NB + b];
    for (let g = 0; g < 4; g++) {
      for (const L of [st.bq[g][0], st.bq[g][1], st.hp[g]]) for (let k = L.length - 1; k >= 0; k--) if (st.status[L[k]]) { st.queued[L[k]] = 0; L.splice(k, 1); }   // washed from where they stood
      const Gp = Pb.groups[g]; Gp.Q[0] = st.bq[g][0].length; Gp.Q[1] = st.bq[g][1].length; Gp.R[0] = st.near[g]; Gp.R[1] = st.hp[g].length; Gp.credit[0] = Gp.credit[1] = 0;
    }
    const was = Pb.boats.map(b => [b.wc, b.men, b.state]);
    PB.tick(Pb, o, st.bfit);
    // who it was that the reader's counts took: in its own order (boat by boat; those loaded first, then her hands)
    for (let bi = 0; bi < NB; bi++) {
      const b = Pb.boats[bi], dd = PB.BOATS[bi], g = dd.g, dw = b.wc - was[bi][0], dm = b.men - was[bi][1];
      for (let k = 0; k < dw; k++) board(st, st.bq[g][0].shift(), bi);
      if (was[bi][2] === 'loading' && b.state === 'lowering') {
        const walk = (guess) => { let need = dd.man; const parts = []; for (let k = 0; k < 4 && need > 0; k++) { const q = (g + k) % 4, rr = Math.min(need, st.hp[q].length); need -= rr; const qq = Math.min(need, st.bq[q][1].length - (k === 0 ? guess : 0)); need -= qq; parts.push([q, rr, qq]); } return { n: dd.man - need, parts }; };
        let mload = dm, hands = null;
        for (let guess = 0; guess <= dm; guess++) { const w = walk(guess); if (w.n + guess === dm) { mload = guess; hands = w; break; } }
        for (let k = 0; k < mload; k++) board(st, st.bq[g][1].shift(), bi);
        if (hands) for (const [q, rr, qq] of hands.parts) { for (let k = 0; k < rr; k++) board(st, st.hp[q].shift(), bi); for (let k = 0; k < qq; k++) board(st, st.bq[q][1].shift(), bi); } else st.boatErr++;
        ev(st, 'boat lowered', -1, st.bridge.lastEv, bi);
      } else for (let k = 0; k < dm; k++) board(st, st.bq[g][1].shift(), bi);
    }
  }

  function deliver(st, i, how) {
    const B = st.bridge; let fresh = 0;
    for (let z = 0; z < 16; z++) { const c = st.conf[i * NS + z]; if (c > B.cf[z]) B.cf[z] = c; if (c >= 0.5 && B.known[z] < 0) { B.known[z] = st.t; fresh++; } }
    if (how === 'reports') { st.intent[i] = INT.IDLE; st.due[i] = 0; if (B.call >= 0) learn(st, i, S_CALL, 1, 0, st.N, B.call, st.G.bridge); if (B.abandon >= 0) learn(st, i, S_ABAN, 1, 0, st.N, B.abandon, st.G.bridge); }
    if (fresh) { B.grew = st.t; B.lastEv = ev(st, 'the bridge learns', i, st.lastEv[i], how); }
    if (st.inspected[i]) { st.inspected[i] = 0; if (B.soundBack < 0) B.soundBack = st.t; B.lastEv = ev(st, 'a sounding is back', i, st.lastEv[i] >= 0 ? st.lastEv[i] : B.lastEv, fresh); }
  }

  function bridge(st, tilt) {
    const B = st.bridge, G = st.G, Pm = st.P; let nz = 0, run = 0, best = 0, bow = true;
    for (let z = 0; z < 16; z++) { if (B.known[z] >= 0) { nz++; run++; if (run > best) best = run; if (z > 3) bow = false; } else run = 0; }
    if (tilt > 2 && B.tiltEv === undefined) B.tiltEv = B.lastEv = ev(st, 'the bridge reads her slope', -1, -1, tilt);
    const S = nz + (B.grew >= 0 && st.t - B.grew < 600 && nz > 1 ? 0.5 : 0) + (tilt > 5 ? 2 : tilt > 2 ? 1 : 0);
    B.S = S;
    const rowB = st.k < st.W.rows ? st.k : st.W.rows - 1, odd = !!st.W.cue && st.W.cue.orders[rowB] > 0 && !st.W.cue.warned[rowB] && nz === 0;   // the wheel or the engines ordered, with no ice called and no water known
    const ice = st.conn && !!st.W.cue && (st.lookout ? st.look.t >= 0 : !!st.W.cue.warned[rowB]);
    if (ice && st.lookout && B.iceEv === undefined) B.iceEv = B.lastEv = st.look.ev;   // with the conn, the lookout's call of ice is something the bridge knows
    const clr = ice && !!st.W.cue.clear[rowB];       // and that it is passed, or that she lies stopped by it
    if (S <= 0 && !odd && B.master < 0 && !ice) return;
    let past = (nz > 0 && bow ? nz - Pm.safeBow : best - Pm.safeAny) + (tilt > 10 ? 1 : 0);   // how far past what she is built to bear, by the bridge's own count
    let vtag = '';
    if (st.designer && st.pop.designer >= 0) {
      const d = st.pop.designer, alive = !st.status[d];
      if (B.dz === 0 && nz >= 1 && alive) {         // the first word of water: send for him. [stand-in: nobody walks; the word reaches him no sooner than a man could]
        const way = field(st, 'n' + st.node[d], [st.node[d]])[G.bridge];
        if (way < Infinity) { B.dz = 1; B.dSent = st.t; B.dCall = st.t + way; B.lastEv = ev(st, 'the bridge: send for the designer', -1, B.lastEv); }
      }
      if (B.dz === 1 && B.dCall >= 0 && st.t >= B.dCall && alive && !st.moving[d]) {
        B.dCall = -1; if (!st.awake[d]) { st.awake[d] = 1; st.tWake[d] = st.t; }
        if (st.A[d] < 2) st.A[d] = 2; st.intent[d] = INT.SUMMONED; st.lastEv[d] = ev(st, 'is sent for by the bridge', d, B.lastEv);
      }
      let key = ''; const zs = []; for (let z = 0; z < 16; z++) if (B.known[z] >= 0) { zs.push(z); key += z + ','; }
      if (B.dz === 2 && alive && st.node[d] === G.bridge && nz >= 1) {
        if (key !== B.dKey) { B.dKey = key; B.dDue = st.t + Pm.reckon; }             // told of a compartment he had not counted: his sums again
        else if (st.t >= B.dDue && (!B.verdict || B.verdict.key !== key)) {
          let first = Infinity; for (const z of zs) if (B.known[z] < first) first = B.known[z];
          let sink; if (st.W.NB) { const NB = st.W.NB, dr = st.W.drop, r1 = (st.k < st.W.rows ? st.k : st.W.rows - 1) * NB; sink = 0; for (let b = 0; b < NB; b++) sink += (dr[b] - dr[r1 + b]) / NB; }
          const v = st.designer(zs, { sink, tilt, minutes: (st.t - first) / 60, damage: B.verdict ? B.verdict.damage : undefined });   // and how far she has settled (the sea against her side), and how long since the first word
          B.verdict = { key, zones: zs, damage: v.damage || zs, floats: !!v.floats, minutes: v.minutes == null ? null : v.minutes, t: st.t }; B.verdicts.push(B.verdict);
          B.lastEv = st.lastEv[d] = ev(st, 'the designer gives his word', d, st.lastEv[d], v.floats ? 'she will float' : 'she is going' + (v.minutes == null ? '' : ', in about ' + Math.round(v.minutes / 10) * 10 + ' minutes'));
        }
      }
      const V = B.verdict && B.verdict.key === key ? B.verdict : null;
      if (V) { past = V.floats ? -1 : 2; vtag = V.floats ? '.vf' : '.vg'; }
      else if (B.dz >= 1 && alive && st.t - Math.max(B.dSent, B.grew) < Pm.waitDesigner) { if (past > 0) past = 0; vtag = '.vw'; }   // the boats wait for his word
    }
    // The bridge's seat is asked only when what it knows changes (a new report, the count growing or settled, her slope
    // passing a mark, an order given, a sounding out or back), and answers with standing orders: how urgently to give
    // each order not yet given, until its view changes again. With no mind in the seat the law answers.
    const grow = B.grew >= 0 && st.t - B.grew < 600 && nz > 1 ? 1 : 0, band = tilt > 10 ? 3 : tilt > 5 ? 2 : tilt > 2 ? 1 : 0;
    const vkey = nz + '.' + best + '.' + (bow ? 1 : 0) + '.' + grow + '.' + band + '.' + (B.hands >= 0 ? 1 : 0) + (B.call >= 0 ? 1 : 0) + (B.abandon >= 0 ? 1 : 0) + '.' + (B.sound < 0 ? 0 : B.soundBack < 0 ? 1 : 2) + (odd ? '.odd' : '') + (B.master >= 0 ? '.m' : '') + vtag + (ice ? '.ice' : '') + (clr ? '.clr' : '') + (st.conn && st.struck !== undefined ? '.hit' : '');
    if (vkey !== B.vkey) {
      B.vkey = vkey; B.asks++;
      if (st.bridgeMind) {
        const cq = st.W.cue, conn = st.conn && cq ? { iceCalled: ice, iceCalledAgo: ice ? (st.lookout ? st.t - st.look.t : cq.bells[rowB]) : null, icePassed: clr, struck: st.struck !== undefined, engines: cq.tel[rowB] > 0 ? 'ahead' : cq.tel[rowB] < 0 ? 'astern' : 'stopped', wheel: cq.wheel[rowB], making: cq.kn[rowB] } : null;   // what the bridge's own telegraph and wheel stand at, and her speed
        B.pol = st.bridgeMind({ conn, nz, run: best, bowOnly: bow && nz > 0, growing: grow === 1, tilt, S, past, hands: B.hands >= 0, call: B.call >= 0, abandon: B.abandon >= 0, sounding: B.sound < 0 ? 'none' : B.soundBack < 0 ? 'out' : 'back', unexplainedOrder: odd, masterOnBridge: B.master >= 0, designer: !st.designer ? 'none' : B.dz === 0 ? 'not sent for' : B.dz === 1 ? 'sent for' : 'on the bridge', verdict: vtag === '.vf' ? { floats: true } : vtag === '.vg' ? { floats: false, minutes: B.verdict.minutes } : null, view: bridgeView(st) }) || null;
        st.bridgeAnswers.push({ t: st.t, key: vkey, answer: B.pol });
        // The conn: the seat's orders to the wheel and the engines ({ ship: [{ type: 'helm' | 'telegraph', value, arg }] }),
        // each due Pm.connLag seconds on, or after its own { after }; one to the wheel or to the engines while another is
        // still on its way is not given. They leave here as plain data; the port (the caller's, which holds the watch) gives each to the
        // ship through the watch's own log, so that the ship answers and the night is still its seed and its log
        if (B.pol && B.pol.ship && st.conn) for (const o of B.pol.ship) if (o && (o.type === 'helm' || o.type === 'telegraph')) {
          const wh = o.when === 'touch' ? 'touch' : null, af = o.after === undefined ? (wh ? 0 : Pm.connLag) : Math.max(0, o.after);   // { when: 'touch' }: a standing order for the moment she strikes
          if (st.orders.some(q => q.type === o.type && (wh ? q.when === wh && q.value === o.value && q.after === af : !q.when && q.at > st.t))) continue;
          const ord = { t: st.t, k: st.k, at: wh ? null : st.t + af, when: wh, after: af, type: o.type, value: o.value, arg: o.arg };
          st.orders.push(ord);
          B.lastEv = ev(st, o.type === 'helm' ? 'the bridge: the wheel' : 'the bridge: to the engines', -1, B.lastEv, o.value);
          if (st.port) st.port(ord);
        }
        if (B.pol && st.boats) {
          const Pb = st.boats; let ch = false;
          if (B.pol.rule) for (const sd of ['S', 'P']) if (B.pol.rule[sd] && Pb.rule[sd] !== B.pol.rule[sd]) { Pb.rule[sd] = B.pol.rule[sd]; ch = true; }
          if (B.pol.fill && Pb.fill !== B.pol.fill) { Pb.fill = B.pol.fill; ch = true; }
          if (ch) B.lastEv = ev(st, 'the bridge: the rule at the boats', -1, B.lastEv, Pb.rule.S + '/' + Pb.rule.P);
        }
      }
    }
    if (S <= 0 && !B.pol) return;                   // with nothing reported and her slope as it was, the law gives no order
    const law = bridgeRates(S, past), pol = B.pol, own = (k) => pol && pol[k] !== undefined;
    const rt = pol ? { hands: own('hands') ? pol.hands : law.hands, call: own('call') ? pol.call : law.call, abandon: own('abandon') ? pol.abandon : law.abandon } : law, id = st.N;
    const fire = (j, rate) => { B.H[j] += rate * DT; const E = -C.log(u01(st.sd[id], id, j, B.cnt[j])); if (B.H[j] < E) return false; B.H[j] = 0; B.cnt[j]++; return true; };
    if (B.hands < 0 && fire(0, rt.hands)) { B.hands = st.t; ev(st, 'the bridge: all hands', -1, B.lastEv, S); turnOut(st); }
    if (Pm.callOnWord && vtag === '.vg' && !own('call') && rt.call < Pm.onHisWord) rt.call = Pm.onHisWord;
    const cleared = !Pm.callFirst || !st.boats || st.boats.boats.filter(x => x.state !== 'covered').length >= Pm.callFirst;
    if (B.call < 0 && cleared && !(Pm.callOnWord && vtag === '.vw') && fire(1, rt.call)) {
      let asleep = 0; for (let i = 0; i < st.N; i++) if (!st.status[i] && !st.awake[i]) asleep++;
      if (decide(st, 'bridge:call', id, ['call', 'hold'], [Pm.callP, 1 - Pm.callP], { reach: asleep, S, nz, tilt }) === 0) { B.call = st.t; if (B.hands < 0) { B.hands = st.t; turnOut(st); } B.lastEv = ev(st, 'the bridge: call the passengers', -1, B.lastEv, S); send(st); }
    }
    if (vtag === '.vg' && !own('abandon') && rt.abandon < Pm.onHisWord) rt.abandon = Pm.onHisWord;   // his word is acted on
    if (B.sound < 0 && own('sound') && pol.sound > 0 && fire(3, pol.sound)) sound(st);
    const ready = !Pm.boatsFirst || !st.boats || st.boats.boats.filter(x => x.state !== 'covered' && x.state !== 'cleared').length >= Pm.boatsFirst;
    if (B.abandon < 0 && ready && (past > 0 || own('abandon')) && fire(2, rt.abandon)) {
      if (decide(st, 'bridge:abandon', id, ['abandon', 'hold'], [Pm.callP, 1 - Pm.callP], { reach: st.N, S, past, tilt }) === 0) { B.abandon = st.t; B.lastEv = ev(st, 'the bridge: abandon ship', -1, B.lastEv, past); if (B.call < 0) { B.call = st.t; send(st); } else { for (let i = 0; i < st.N; i++) if (!st.status[i] && st.awake[i] && !st.moving[i] && st.node[i] === G.bridge) learn(st, i, S_ABAN, 1, 0, st.N, st.t, G.bridge); if (st.boats) send(st); } }
    }
  }
  // "Go below and see what she has taken": up to two men at hand go along E deck, one forward and one aft, look down
  // into each compartment as they pass over it, and come back to say what they saw with their own eyes
  function sound(st) {
    const G = st.G, pop = st.pop, here = [], next = G.node(4, 1, 8); let kept = 0;
    for (let i = 0; i < st.N; i++) if (!st.status[i] && st.awake[i] && !st.moving[i] && (st.node[i] === G.bridge || st.node[i] === next) && pop.role[i] >= ROLE.DECK && st.intent[i] !== INT.MESSAGE && st.intent[i] !== INT.INSPECT && !(st.queued && st.queued[i])) {
      if (pop.role[i] === ROLE.OFF && st.node[i] === G.bridge && kept < 2) { kept++; continue; }   // two stay on the bridge
      here.push(i);
    }
    if (!here.length) return false;
    const B = st.bridge, ways = [[4, 3, 2, 1, 0], [5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15]].map(l => l.map(k => G.node(k, 0, 3)).filter(a => a >= 0));
    B.sound = st.t; B.lastEv = ev(st, 'the bridge: sound the ship', -1, B.lastEv);
    for (let m = 0; m < 2 && m < here.length; m++) {
      const i = here[m];
      st.intent[i] = INT.INSPECT; st.idx[i] = 0; st.dwell[i] = 0; st.inspected[i] = 1; st.route[i] = here.length === 1 ? ways[0].concat(ways[1]) : ways[m];
      st.lastEv[i] = ev(st, 'goes to sound her', i, B.lastEv, here.length === 1 ? 'her whole length' : m ? 'aft' : 'forward');
    }
    return true;
  }
  // "All hands": the officers off watch, asleep next door to the bridge, are called (the next slab: a shout away)
  function turnOut(st) {
    const G = st.G, q = G.node(4, 1, 8);
    for (let i = 0; i < st.N; i++) if (!st.status[i] && st.node[i] === q && !st.moving[i] && st.pop.role[i] >= ROLE.DECK) { if (!st.awake[i]) { st.awake[i] = 1; st.tWake[i] = st.t; st.lastEv[i] = ev(st, 'wakes', i, st.bridge.lastEv, 'called'); } if (st.A[i] < 2) st.A[i] = 2; }
  }
  // the order leaves the bridge on foot: whoever is there carries it to the stewards' and the passengers' decks
  function send(st) {
    const G = st.G, pop = st.pop, here = [];
    const next = G.node(4, 1, 8);
    for (let i = 0; i < st.N; i++) if (!st.status[i] && st.awake[i] && !st.moving[i] && (st.node[i] === G.bridge || st.node[i] === next) && pop.role[i] >= ROLE.STEW && st.intent[i] !== INT.MESSAGE && !(st.queued && st.queued[i])) here.push(i);
    const posts = [];
    for (const f of [3, 4]) for (const k of [6, 9, 12, 2, 7, 10, 13, 5, 11, 1, 8, 14]) { const a = G.node(k, 0, f); if (a >= 0) posts.push(a); }
    let m = 0, kept = 0;
    for (const i of here) {
      learn(st, i, S_CALL, 1, 0, st.N, st.t, st.node[i]); if (st.bridge.abandon >= 0) learn(st, i, S_ABAN, 1, 0, st.N, st.bridge.abandon, st.node[i]); st.lastEv[i] = st.bridge.lastEv;   // given by voice where he stands
      if (pop.role[i] === ROLE.OFF && st.node[i] === G.bridge && kept < 2) { kept++; continue; }   // two stay on the bridge
      if (m >= st.P.maxMessengers) continue;
      if (m === st.P.dropMessenger) { m++; continue; }
      st.intent[i] = INT.MESSAGE; st.idx[i] = 0; st.dwell[i] = 0;
      st.route[i] = [posts[(3 * m) % posts.length], posts[(3 * m + 1) % posts.length], posts[(3 * m + 2) % posts.length]];
      ev(st, 'carries the order', i, st.bridge.lastEv, st.route[i][0]); m++;
    }
  }

  // ---------------------------------------------------------------- words with no key [appearance]
  // A claim said aloud by rule: what was seen, or how it was come by, and how sure. A language model, where there is
  // one, writes the sentence instead; the claim underneath is the same either way.
  const PLACE = ['the forepeak', 'number 1 hold', 'number 2 hold', 'number 3 hold', 'number 6 boiler room', 'number 5 boiler room', 'number 4 boiler room', 'number 3 boiler room', 'number 2 boiler room', 'number 1 boiler room', 'the engine room', 'the turbine room', 'the dynamo room', 'the after tunnel', 'the after hold', 'the after peak'];
  function say(st, i, s) {
    const q = i * NS + s, c = st.conf[q], h = st.hops[q], crew = st.pop.role[i] >= ROLE.STEW;
    if (!(c > 0)) return '';
    if (s === S_CALL) return h === 0 ? 'All passengers on deck with lifebelts on. Rouse them out.' : crew ? "Captain's orders: lifebelts on, and everyone up on deck." : c >= 0.6 ? 'A steward says we are to put on lifebelts and go up on deck.' : 'People are saying we should go up on deck.';
    if (s === S_ABAN) return h === 0 ? 'Women and children into the boats.' : crew ? 'The order is to the boats.' : 'They are putting people into the boats.';
    const where = PLACE[s];
    if (h === 0) return crew ? 'Water in ' + where + ', sir. I have seen it.' : 'There is water in ' + where + '. I saw it myself.';
    if (h === 1) return (crew ? 'A man who was there says there is water in ' : 'Someone who saw it says there is water in ') + where + '.';
    return c >= 0.4 ? 'They say she is making water in ' + where + '.' : 'There is talk of water ' + (s < 5 ? 'forward' : s > 10 ? 'aft' : 'amidships') + '. Nobody seems to know.';
  }

  // ---------------------------------------------------------------- the seat
  // What any mind is given when it sits in a person's place: who they are, where, what they perceive now, what they hold
  // and how they came by it, their own people, those round them. Nothing else: not the ship's name, not the hour of any
  // night, not where the water really is. The law, a table, Jev, a language model and the player all sit in the same
  // seat and answer from the same view, so one can take over from another at any tick and nothing shows.
  const DECK_WORD = ['the tank top', 'G deck', 'F deck', 'E deck', 'D deck', 'C deck', 'B deck', 'A deck', 'the boat deck'];
  const DOING = ['nothing in particular', 'gone to look', 'gone to find their own people', 'going up', 'on his rounds, rousing passengers', 'on his way to the bridge to report', 'carrying an order', 'going back to their berth', 'on the boat deck', 'gone below to sound the ship', 'sent for by the bridge'];
  function seatView(st, i) {
    const G = st.G, pop = st.pop, a = st.node[i], q = i * NS, r = pop.role[i], d = depthAt(st, a), tl = st.tilt || 0;
    const pt = pop.parties[pop.party[i]], withMe = pt.mem.filter(j => j !== i && !st.status[j] && st.node[j] === a && !st.moving[j]).length, alive = pt.mem.filter(j => j !== i && !st.status[j]).length;
    const sees = [];
    if (d > st.P.seeDepth) sees.push('water on the deck where they stand, about ' + (d < 0.3 ? 'ankle' : d < 0.8 ? 'knee' : 'waist') + ' deep');
    if (tl > st.P.tiltSee) sees.push('the deck slopes underfoot' + (tl > 5 ? ', steeply' : tl > 2.5 ? ', plainly' : ', a little'));
    if (st.dark) sees.push('the lights have gone out');
    if (st.beat > 0.5) sees.push(st.rev < -0.2 ? 'the engines are running astern and she shakes with it' : Math.abs(st.rev) < 0.05 ? 'the engines have stopped' : 'the beat of the engines has changed');
    const g = st.agg, up = g.awake[a] > 1 ? g.up[a] / g.awake[a] : 0;
    sees.push(g.cnt[a] <= 1 ? 'nobody else is about' : g.cnt[a] + ' people are here, ' + g.asleep[a] + ' of them asleep' + (up > 0.5 ? '; most of those awake are leaving for the upper decks' : up > 0.1 ? '; some are leaving for the upper decks' : ''));
    const holds = [];
    for (let s = 0; s < NS; s++) if (st.conf[q + s] > 0) holds.push({ subject: s < 16 ? 'water in ' + PLACE[s] : s === S_CALL ? 'order: everyone up' : 'order: abandon', words: say(st, i, s), sure: +st.conf[q + s].toFixed(2), removes: st.hops[q + s], minutesAgo: +((st.t - st.tgot[q + s]) / 60).toFixed(1) });
    const who = (pop.child[i] ? 'a child' : pop.sex[i] ? 'a man' : 'a woman') + ', ' + (r <= ROLE.P3 ? ROLE_NAME[r] + ' passenger' : r === ROLE.STEW ? 'a steward' : r === ROLE.OFF ? 'a ship\'s officer' : ROLE_NAME[r]);
    return {
      who, where: DECK_WORD[G.fl[a]] + ', near ' + PLACE[G.zone[a]], awake: !!st.awake[i],
      state: st.A[i] >= 4 ? 'has seen the water' : st.A[i] >= 3 ? 'believes the ship is in danger' : st.A[i] >= 2 ? 'is worried' : st.A[i] >= 1 ? 'is uneasy' : 'has no reason to think anything is wrong',
      sees, holds, own: alive === 0 ? 'travelling alone' : withMe === alive ? 'their party of ' + (alive + 1) + ' is together here' : (alive - withMe) + ' of their party of ' + (alive + 1) + ' are elsewhere',
      doing: DOING[st.intent[i]],
    };
  }
  // A person's night so far, for a card (the chosen person in the picture): what they perceived themselves, what they
  // hold and whose word it was, whom they asked and what they were told, what they did, and where their own people are.
  // Plain data and plain words, all of it the engine's: nothing here is a line anyone said (crowd/words.js writes those).
  const whoIs = (st, j) => { const pop = st.pop, r = pop.role[j]; return j === st.N ? 'the bridge' : r <= ROLE.P3 ? (pop.child[j] ? 'a child' : pop.sex[j] ? 'a man' : 'a woman') + ', ' + ROLE_NAME[r] : r === ROLE.STEW ? 'a steward' : r === ROLE.OFF ? "a ship's officer" : 'one of the ' + ROLE_NAME[r]; };
  const SAW = { 'sees water': 1, 'feels the slope': 1, 'lights out': 1, 'feels a shock': 1, 'feels the engines change': 1, 'sees the boats filling': 1 };
  function story(st, i) {
    const G = st.G, pop = st.pop, q = i * NS, a = st.node[i], v = seatView(st, i), at = (b) => DECK_WORD[G.fl[b]] + ', near ' + PLACE[G.zone[b]];
    const saw = [], turns = [], did = [];
    for (const e of st.events) {
      if (e.i !== i) continue; const x = e.x;
      if (SAW[e.kind]) saw.push({ t: e.t, what: e.kind === 'sees water' ? 'saw water' + (typeof x === 'number' && x >= 0 ? ' on ' + at(x) : '') : e.kind === 'feels the slope' ? 'felt her slope, ' + (+x).toFixed(1) + ' degrees' : e.kind === 'lights out' ? 'the lights went out' : e.kind === 'feels a shock' ? 'felt a shock' : e.kind === 'feels the engines change' ? 'felt the engines change' : 'saw a boat being filled' });
      else if (e.kind === 'wakes') saw.push({ t: e.t, what: 'was woken' + (x === 'water' ? ' by water' : x === 'slope' ? ' by her slope' : x === 'engines' ? ' by the engines' : x === 'shock' ? ' by a shock' : x === 'knock' ? ' by a knock at the door' : x === 'kin' ? ' by one of their own' : x === 'noise' ? ' by the noise of people about' : x === 'called' ? ' by the call for all hands' : x === 'the telegraph' ? ' by the telegraph' : '') });
      else if (e.kind === 'asks') turns.push({ t: e.t, what: 'asked ' + whoIs(st, x.of) + (x.s < 0 ? ' what was the matter' : pop.role[x.of] <= ROLE.P3 ? ' where he had the order' : ' whether there was such an order'), with: x.of });
      else if (e.kind === 'is answered') turns.push({ t: e.t, what: x.kind === 'order' ? 'was given the order by ' + whoIs(st, x.by) + ', who held it at ' + x.rem + (x.rem === 1 ? ' remove' : ' removes') + ' from the bridge' : 'was told what ' + whoIs(st, x.by) + ' had heard, and no more', with: x.by });
      else if (e.kind === 'is told it is nothing') turns.push({ t: e.t, what: 'was told it was nothing' + (x && x.by >= 0 ? ' by ' + whoIs(st, x.by) : ''), with: x ? x.by : -1 });
      else if (e.kind === 'hears') turns.push({ t: e.t, what: 'was made ' + (st.tSure[i] >= 0 && e.t >= st.tSure[i] ? 'sure' : 'uneasy') + ' by what ' + (typeof x === 'number' && x >= 0 ? whoIs(st, x) : 'someone') + ' said', with: typeof x === 'number' ? x : -1 });
      else if (e.kind === 'gets the order') did.push({ t: e.t, what: 'held the order to go up, from ' + (typeof x === 'number' && x >= 0 ? whoIs(st, x) : 'the bridge') });
      else did.push({ t: e.t, what: e.kind + (typeof x === 'string' ? ' (' + x + ')' : '') });
    }
    const believed = [];
    for (let s2 = 0; s2 < NS; s2++) { const c = st.conf[q + s2]; if (!(c > 0)) continue; const via = st.via[q + s2], org = st.org[q + s2];
      believed.push({ subject: s2 < 16 ? 'water in ' + PLACE[s2] : s2 === S_CALL ? 'the order to go up' : 'the order to the boats', sure: +c.toFixed(2), removes: st.hops[q + s2], minutesAgo: +((st.t - st.tgot[q + s2]) / 60).toFixed(1),
        from: via >= 0 ? whoIs(st, via) : st.hops[q + s2] === 0 && s2 < 16 ? 'their own eyes' : s2 >= 16 ? (st.hops[q + s2] === 0 ? "the bridge's own voice" : 'what they saw on deck') : 'their own eyes', fromId: via, first: org === st.N ? 'the bridge' : org === i ? 'themselves' : org >= 0 ? whoIs(st, org) : 'nobody known', firstId: org }); }
    const STATUS = ['aboard', 'lost below', 'went down with her', 'in a boat'], own = [];
    for (const j of pop.parties[pop.party[i]].mem) if (j !== i) { const b = st.node[j], aboard = st.status[j] === 0;
      own.push({ id: j, who: whoIs(st, j), status: STATUS[st.status[j]], awake: !!st.awake[j], where: aboard ? at(b) : null, here: aboard && b === a && !st.moving[j], below: aboard && G.fl[b] < G.fl[a], decks: aboard ? G.fl[a] - G.fl[b] : 0, doing: aboard ? (st.awake[j] ? DOING[st.intent[j]] : 'asleep') : null }); }
    const below = own.filter(o => o.below).length, apart = own.filter(o => o.status === 'aboard' && !o.here).length;
    return { id: i, who: v.who, where: v.where, status: STATUS[st.status[i]], awake: v.awake, state: v.state, doing: v.doing, sees: v.sees, saw, believed, turns, did, own, below, apart, leftAlone: !!st.leftAlone[i], boat: st.boatOf && st.boatOf[i] >= 0 ? st.boatOf[i] : -1 };
  }
  // the same as a block of plain words, third person, for a model's state
  function seatText(v, doing) {
    return [v.who + '. ' + (v.awake ? 'Awake' : 'Asleep') + ' on ' + v.where + '. ' + v.own.charAt(0).toUpperCase() + v.own.slice(1) + '.', 'Now: ' + v.sees.join('; ') + '.', v.holds.length ? 'What they have been told or have seen: ' + v.holds.map(h => '"' + h.words + '" (' + (h.removes === 0 ? 'own eyes' : h.removes === 1 ? 'from one who saw' : 'hearsay') + ', ' + h.minutesAgo + ' min ago)').join(' ') : 'They have been told nothing.', 'State of mind: ' + v.state + '. At the moment: ' + (doing || v.doing) + '.'].join('\n');
  }
  // the bridge's seat: what has been reported, by what, how long ago; her slope on its own instrument; orders given
  function bridgeView(st) {
    const B = st.bridge, known = [];
    for (let z = 0; z < 16; z++) if (B.known[z] >= 0) known.push('water reported in ' + PLACE[z] + ', ' + ((st.t - B.known[z]) / 60).toFixed(0) + ' min ago');
    let at = 0; for (let i = 0; i < st.N; i++) if (!st.status[i] && st.awake[i] && !st.moving[i] && st.node[i] === st.G.bridge && st.pop.role[i] >= ROLE.STEW) at++;
    return { who: 'the officer in command, on the bridge of a large passenger steamer at night', reports: known, slope: (st.tilt || 0) > 1 ? 'the inclinometer shows ' + st.tilt.toFixed(0) + ' degrees from where she lay' : 'she lies as she did', menAtHand: at, given: [B.hands >= 0 ? 'all hands called' : null, B.call >= 0 ? 'passengers called to the boat deck' : null, B.abandon >= 0 ? 'abandon ship ordered' : null].filter(Boolean) };
  }

  // a night recorded as it is lived ends one tick after her end is met, as a recorded night run to W.tEnd + DT does
  function run(st, tEnd) { const kEnd = Math.floor(tEnd / DT); while (st.k <= kEnd && !(st.rec && st.W.founderK >= 0 && st.k > st.W.founderK + 1)) step(st); return st; }

  // ---------------------------------------------------------------- readouts
  function counts(st) {
    const c = { aboard: 0, asleep: 0, uneasy: 0, concerned: 0, sure: 0, moving: 0, up: 0, lost: 0, down: 0, boats: 0 };
    for (let i = 0; i < st.N; i++) {
      if (st.status[i] === 1) { c.lost++; continue; } if (st.status[i] === 2) { c.down++; continue; } if (st.status[i] === 3) { c.boats++; continue; }
      c.aboard++; if (!st.awake[i]) { c.asleep++; continue; }
      if (st.intent[i] === INT.DONE) c.up++; if (st.moving[i]) c.moving++;
      if (st.A[i] >= 3) c.sure++; else if (st.A[i] >= 2) c.concerned++; else if (st.A[i] >= 1) c.uneasy++;
    }
    return c;
  }
  function fingerprint(st) {
    let h = 0x811C9DC5;
    for (const e of st.events) { h = mix(h, Math.round(e.t)); h = mix(h, e.i); h = mix(h, e.kind.length * 131 + e.kind.charCodeAt(0)); h = mix(h, e.node); }
    for (let i = 0; i < st.N; i++) { h = mix(h, st.node[i]); h = mix(h, st.status[i] * 16 + st.intent[i]); }
    return (h >>> 0).toString(16).padStart(8, '0');
  }
  // each person's fate as one number, for comparing two nights: where they ended and when
  function fates(st) { const f = new Float64Array(st.N * 2); for (let i = 0; i < st.N; i++) { f[2 * i] = st.status[i] === 1 ? 1 : st.status[i] === 3 ? 3 : st.tUp[i] >= 0 ? 2 : 0; f[2 * i + 1] = st.status[i] === 1 ? st.tLost[i] : st.status[i] === 3 ? st.tBoat[i] : st.tUp[i] >= 0 ? st.tUp[i] : 0; } return f; }
  function differ(a, b, slack) { let n = 0; for (let i = 0; i < a.length / 2; i++) if (a[2 * i] !== b[2 * i] || Math.abs(a[2 * i + 1] - b[2 * i + 1]) > (slack || 300)) n++; return n; }

  return { DT, FL, ROLE, ROLE_NAME, INT, seatKey, seatView, seatText, story, bridgeView, NS, S_CALL, S_ABAN, HELD, PLACE, say, alarmOf, learn, merge, answer, P, NET, netRates, lawRates, bridgeRates, boardRate, quarter, u01, ground, record, recorder, watchCues, sight, population, create, step, run, counts, fingerprint, fates, differ, depthAt };
});
