// crowd_tests.js: the people's scaffold (crowd/crowd.js), by causes. Every row sets a cause and judges what follows.
//   node tools/crowd_tests.js        (about a minute: it records seven physical nights)
// Every night here is run with the boats (the boats reader's handling, core/readers/people.js) unless a row says not.
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const S = require('./crowd_scenarios.js'), X = S.X, C = S.C;
const rows = []; let fail = 0;
const must = (name, ok, detail) => { if (!ok) fail++; rows.push(`${ok ? 'PASS' : 'FAIL'}  ${name}  [${detail}]`); };
const note = (name, detail) => rows.push(`in    ${name}  [${detail}]`);
const night = (w, seed, opts) => { const pop = X.population(w.G, seed, {}); const st = X.create(w.G, w.W, pop, Object.assign({ boats: S.PB }, opts || {})); X.run(st, w.W.tEnd + X.DT); return st; };
const keyOf = (e, dt) => `${Math.round(e.t - (dt || 0))}|${e.kind}|${e.i}|${e.node}`;
const PHYS = new Set(['sees water', 'feels the slope', 'lights out', 'the bridge reads her slope']);

// 1. the law as weights is the law in words
{
  let worst = 0, n = 0;
  for (let A = 0; A <= 4.001; A += 0.25) for (const o of [0, 1]) for (const w of [0, 0.2, 0.6, 1]) for (const c of [0, 0.5, 1]) for (const t of [0, 0.2, 0.31, 0.9, 2]) {
    const x = [A, o, w, c, t], a = X.netRates(x), b = X.lawRates(x);
    for (let k = 0; k < 3; k++) { const d = Math.abs(a[k] - b[k]) / b[k]; if (d > worst) worst = d; } n++;
  }
  must('the decision law written as weights equals the law in words', worst < 1e-12, `${n} states, 3 rates each; worst relative difference ${worst.toExponential(1)}; ${X.NET.W1.length * 5 + 7 + 3 * 7 + 3} weights`);
}

// 2. the recording reads the model and moves nothing in it
{
  const hash = (sim) => { const h = crypto.createHash('sha256'); h.update(Buffer.from(sim.vol.buffer)); h.update(String(sim.pitch) + sim.roll + sim.zO + sim.t); return h.digest('hex').slice(0, 12); };
  const Sys = require('../core/systems.js');
  const mk = () => { const ship = C.buildShip(), sim = C.createSim(ship, {}, { openings: [], coalListDeg: 2.0 }); Sys.attach(sim, {}); for (const o of S.SCEN.stern.holes()) C.addOpening(sim, o); return { ship, sim }; };
  const a = mk(); while (a.sim.t < 1800 - 1e-9) { C.step(a.sim); Sys.step(a.sim); }
  const b = mk(), G = X.ground(b.ship, b.sim.doorOpen); X.record(b.sim, (s) => { C.step(s); Sys.step(s); }, 1800, G);
  must('recording the night for the people leaves the model as it was', hash(a.sim) === hash(b.sim), `the model alone ${hash(a.sim)}; recorded as it ran ${hash(b.sim)}; at ${b.sim.t} s`);
}

const wNone = S.world('none', { tEnd: 3600 }), wStern = S.world('stern'), wBow = S.world('bow'), wFast = S.world('fast');

// 3. a quiet night
{ const st = night(wNone, 1912); const c = X.counts(st); must('a night with no damage: nobody stirs', st.events.length === 0 && c.moving === 0 && c.up === 0, `${st.events.length} events; ${c.asleep} asleep at the end as at the start`); }

// 4. the same night twice; another seed
{
  const a = night(wBow, 1912), b = night(wBow, 1912), c = night(wBow, 7);
  must('a night is its seed: the same twice, another with another seed', X.fingerprint(a) === X.fingerprint(b) && X.fingerprint(a) !== X.fingerprint(c), `${X.fingerprint(a)} twice; seed 7 gives ${X.fingerprint(c)}; ${a.events.length} events`);
  // 5. everyone is somewhere, once, and nobody outruns the ways
  const pop = X.population(wBow.G, 1912, {}), st = X.create(wBow.G, wBow.W, pop, { boats: S.PB });
  let bad = 0, fast = 0, minGap = Infinity; const last = new Float64Array(pop.N).fill(-1e9), at = Int32Array.from(st.node);
  while (st.k * X.DT <= wBow.W.tEnd) {
    X.step(st);
    let n = 0; for (let i = 0; i < pop.N; i++) { if (st.status[i] > 3 || st.node[i] < 0 || st.node[i] >= wBow.G.n) bad++; n++; if (st.node[i] !== at[i]) { const gap = st.t - last[i]; if (gap < 10) fast++; if (gap < minGap) minGap = gap; last[i] = st.t; at[i] = st.node[i]; } }
    if (n !== pop.N) bad++;
  }
  must('everyone is in one place at every tick, and nobody crosses two slabs faster than the ways allow', bad === 0 && fast === 0, `${pop.N} people, ${st.k} ticks; the shortest time between two slabs ${minGap} s (the shortest way is ${X.P.crossT} s)`);
  // 6. the recorded answers replay; a mind that answers the same changes nothing
  const ov = {}; for (const d of a.decisions) ov[d.key] = d.choice;
  const r = night(wBow, 1912, { overrides: ov });
  const m = night(wBow, 1912, { minds: { tier: 2, threshold: 0, ask: (q) => ov[q.key] }, budget: 1e9 });
  must('a night replays from its recorded decisions, and a costlier mind that gives the same answers gives the same night', X.fingerprint(r) === X.fingerprint(a) && X.fingerprint(m) === X.fingerprint(a) && m.asked === a.decisions.length, `${a.decisions.length} pivotal decisions; replayed ${X.fingerprint(r)}; asked of the mind ${m.asked}, ${X.fingerprint(m)}`);
}

// 6b. the crowd's own law is a seat too: a stand-in that answers as the law does gives the same night
{
  const a = night(wBow, 1912); let asked = 0;
  const b = night(wBow, 1912, { law: (x, rates) => { asked++; X.netRates(x, rates); } });
  must('a stand-in in the seat of the passengers\' law that answers as the law does gives the same night', X.fingerprint(a) === X.fingerprint(b) && asked > 10000, `asked ${asked} times in the night; ${X.fingerprint(b)} against ${X.fingerprint(a)}`);
}

// 6c. the bridge's seat: asked only when its view changes; a mind there answers with standing orders
{
  const { PERSONAS, replay } = require('./crowd_personas.js');
  const a = night(wBow, 1912), b = night(wBow, 1912, { bridgeMind: () => null });
  must('the bridge\'s seat: a mind that leaves every order to the law gives the same night, and is asked only when the bridge\'s view changes', X.fingerprint(a) === X.fingerprint(b) && b.bridgeAnswers.length === b.bridge.asks && b.bridge.asks < 40, `asked ${b.bridge.asks} times in a night of ${b.k} ticks; ${X.fingerprint(b)} against ${X.fingerprint(a)}`);
  const p = night(wFast, 1912, { bridgeMind: PERSONAS['waits for the sounding'] }), r = night(wFast, 1912, { bridgeMind: replay(p.bridgeAnswers) });
  must('  ... and a night with a mind in the seat replays from its recorded answers', X.fingerprint(p) === X.fingerprint(r) && X.fingerprint(p) !== X.fingerprint(night(wFast, 1912)), `${p.bridgeAnswers.length} answers; ${X.fingerprint(r)} against ${X.fingerprint(p)}; the law's own night is another`);
  // the telephones dead: the law's bridge hears nothing from below; one that sends men to sound her learns it from their eyes
  const dead = { phone: 1e9 }, n0 = night(wFast, 1912, { P: dead }), n1 = night(wFast, 1912, { P: dead, bridgeMind: PERSONAS['sounds her'] });
  const W = wFast.W, G = wFast.G; let untrue = 0, known = 0;
  for (let z = 0; z < 16; z++) if (n1.bridge.known[z] >= 0) { known++; const row = Math.min(W.rows - 1, Math.round(n1.bridge.known[z] / X.DT)); let wet = false; for (let a2 = 0; a2 < G.n; a2++) if (G.zone[a2] === z && W.depth[row * W.n + a2] > 0) wet = true; if (!wet) untrue++; }
  must('  ... and with the telephones dead, men sent below to sound her bring the bridge what they saw, and the boats are ordered on it', n0.bridge.abandon < 0 && X.counts(n0).boats === 0 && n1.bridge.soundBack - n1.bridge.sound > 300 && untrue === 0 && n1.bridge.abandon > n1.bridge.soundBack && X.counts(n1).boats > 0,
    `six large holes, no telephone: the law's bridge knows ${Array.from(n0.bridge.known).filter(v => v >= 0).length} compartments and ${X.counts(n0).boats} leave; sounding out at ${((n1.bridge.sound - S.T0) / 60).toFixed(1)} min, back at ${((n1.bridge.soundBack - S.T0) / 60).toFixed(1)}, ${known} compartments known, none of them dry; the boats ordered at ${((n1.bridge.abandon - S.T0) / 60).toFixed(1)} min, ${X.counts(n1).boats} leave`);
}

// 6d. the designer's seat: his mind is the model run on what he has been told
{
  const { PERSONAS } = require('./crowd_personas.js');
  const s0 = night(wStern, 1912, { bridgeMind: PERSONAS['sounds her'] }), s1 = night(wStern, 1912, { bridgeMind: PERSONAS['sounds her'], designer: S.designer });
  const v1 = s1.bridge.verdicts;
  must('the designer\'s seat: where the bridge\'s own count sends people off a ship that floats, his word holds the boats', X.counts(s0).boats > 500 && wStern.W.founderK < 0 && v1.length >= 1 && v1.every(v => v.floats) && s1.bridge.abandon < 0 && X.counts(s1).boats === 0,
    `three holes aft, she floats: a bridge that sounds her learns of the third compartment and ${X.counts(s0).boats} leave; with him, his word ${v1.map(v => 'at ' + ((v.t - S.T0) / 60).toFixed(1) + ' min on ' + v.zones.length + ' compartments: she will float').join('; ')}, and ${X.counts(s1).boats} leave`);
  const b1 = night(wBow, 1912, { designer: S.designer }), B = b1.bridge, on = b1.events.find(e => e.kind === 'the designer is on the bridge'), v = B.verdicts[0];
  const told = v && v.zones.every(z => B.known[z] >= 0 && B.known[z] <= v.t);
  must('  ... where she is going he says so, on nothing but what the bridge had been told, and the boats are ordered on his word', !!on && on.t - B.dSent >= 60 && !!v && !v.floats && v.t - on.t >= X.P.reckon - X.DT && told && B.abandon >= v.t && B.abandon - v.t < 600 && wBow.W.founderK >= 0,
    v ? `the 1912 damage: sent for at ${((B.dSent - S.T0) / 60).toFixed(1)} min, on the bridge at ${((on.t - S.T0) / 60).toFixed(1)}, his word at ${((v.t - S.T0) / 60).toFixed(1)} on ${v.zones.length} compartments: she is going (his sums, from how far she had settled, give her ${Math.round(v.minutes)} min more; she has ${((wBow.W.founderK * X.DT - v.t) / 60).toFixed(0)}); the boats ordered at ${((B.abandon - S.T0) / 60).toFixed(1)}; ${X.counts(b1).boats} leave` : 'no word');
}

// 7. the leak test: a second hole, later and elsewhere. The first thing anyone does differently must be something they
//    could perceive, at a place where the two recorded nights differ
{
  const t1 = S.T0 + 1500, w2 = S.world('stern', { extra: [S.hole(2, 0.5, 'starboard', t1)] });
  const a = night(wStern, 1912), b = night(w2, 1912);
  const A = new Set(a.events.map(e => keyOf(e)));
  const onlyB = b.events.filter(e => !A.has(keyOf(e)));
  // the first tick at which the two recorded nights differ at all
  let kDiff = -1; const n = wStern.W.n, rowsBoth = Math.min(wStern.W.rows, w2.W.rows);
  for (let k = 0; k < rowsBoth && kDiff < 0; k++) { if (Math.abs(wStern.W.trim[k] - w2.W.trim[k]) > 1e-6 || Math.abs(wStern.W.list[k] - w2.W.list[k]) > 1e-6 || wStern.W.light[k] !== w2.W.light[k]) kDiff = k; else for (let q = 0; q < n; q++) if (Math.abs(wStern.W.depth[k * n + q] - w2.W.depth[k * n + q]) > 1e-6) { kDiff = k; break; } }
  const first = onlyB[0], early = onlyB.filter(e => e.t < kDiff * X.DT).length;
  let physFirst = false, where = '';
  if (first) {
    const k = Math.round(first.t / X.DT);
    const dz = first.node >= 0 ? Math.abs(wStern.W.depth[k * n + first.node] - w2.W.depth[k * n + first.node]) : 0, dn = typeof first.x === 'number' && first.kind === 'sees water' ? Math.abs(wStern.W.depth[k * n + first.x] - w2.W.depth[k * n + first.x]) : 0;
    const dt = Math.abs(wStern.W.trim[k] - w2.W.trim[k]) + Math.abs(wStern.W.list[k] - w2.W.list[k]);
    physFirst = PHYS.has(first.kind) && (dz > 1e-6 || dn > 1e-6 || dt > 1e-6 || wStern.W.light[k] !== w2.W.light[k]);
    where = `"${first.kind}" by a ${X.ROLE_NAME[b.pop.role[first.i]] || 'bridge'} in ${first.node >= 0 ? w2.G.zones[w2.G.zone[first.node]] + ' ' + X.FL[w2.G.fl[first.node]] : 'the bridge'} at ${((first.t - t1) / 60).toFixed(1)} min after the second hole`;
  }
  // and every changed event traces back, cause by cause, to something perceived
  let rooted = 0, loose = 0;
  for (const e of onlyB) { let c = e, hops = 0; while (c.cause >= 0 && hops++ < 10000) c = b.events[c.cause]; if (PHYS.has(c.kind)) rooted++; else loose++; }
  must('the leak test: with a second hole elsewhere, nothing changes before the two nights differ', kDiff >= 0 && early === 0, `the recorded nights first differ at ${(kDiff * X.DT / 60).toFixed(1)} min (the hole opens at ${(t1 / 60).toFixed(0)}); events changed before that: ${early}`);
  must('  ... and the first thing anyone does differently is something they perceived where the nights differ', physFirst, where || 'no changed event');
  must('  ... and every changed event traces back, cause by cause, to something somebody perceived', onlyB.length > 0 && loose === 0, `${onlyB.length} changed events; ${rooted} rooted in a perception; ${loose} with no such root`);
}

// 8. translation: the same holes fifteen minutes later give the same night fifteen minutes later
{
  const sh = 900, w2 = S.world('stern', { shift: sh });
  const a = night(wStern, 1912), b = night(w2, 1912);
  const A = a.events.map(e => keyOf(e)), B = b.events.map(e => keyOf(e, sh));
  const tEnd = wStern.W.tEnd - sh, na = a.events.filter(e => e.t <= tEnd).length;
  let same = 0; const SB = new Set(B); for (let j = 0; j < na; j++) if (SB.has(A[j])) same++;
  must('no clock in the people: the same holes 15 minutes later give the same events 15 minutes later', na > 1000 && same === na, `${same} of ${na} events (those inside both recordings) found again, each ${sh} s later`);
}

// 9. the source reads no timetable
{
  const src = fs.readFileSync(path.join(__dirname, '..', 'crowd', 'crowd.js'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
  const hits = (src.match(/tTouch|founderT|tHole|1912|RECORD_|sim\.t\b(?!\s*<)/g) || []);
  must('the people\'s code names no hour of any night: no touch, no founder time, no record', hits.length === 0, hits.length ? hits.join(', ') : 'none of: tTouch, founderT, tHole, 1912, RECORD_, sim.t read as a clock');
}

// 9b. the packet: a claim
{
  const pop = X.population(wStern.G, 1912, {}), st = X.create(wStern.G, wStern.W, pop, {}), G = wStern.G, NS = X.NS;
  // a steward who saw water in the after tunnel (13); a stranger; two listeners berthed in 13 and in 2
  const stew = Array.from({ length: pop.N }, (v, i) => i).find(i => pop.role[i] === X.ROLE.STEW), pax = Array.from({ length: pop.N }, (v, i) => i).filter(i => pop.role[i] === X.ROLE.P3);
  const near = pax.find(i => G.zone[st.node[i]] === 13), far = pax.find(i => G.zone[st.node[i]] === 2), other = pax.find(i => i !== near && i !== far);
  X.learn(st, stew, 13, 1, 0, stew, 0, st.node[stew]);
  const g1 = X.merge(st, near, stew, X.P.kCrew, 0.95), g2 = X.merge(st, near, stew, X.P.kCrew, 0.95);
  X.merge(st, far, stew, X.P.kCrew, 0.95); X.merge(st, other, near, X.P.kStranger, X.P.kStranger);
  const aNear = X.alarmOf(st, near), aFar = X.alarmOf(st, far);
  must('a claim heard twice from one mouth is heard once', g1 === 1 && g2 === 0, `first hearing took ${g1} claim, the second ${g2}`);
  must('the same word counts for more the nearer the water is to the hearer', aNear >= 3 && aFar < 2.3 && aNear > aFar, `a steward's word of water in the after tunnel: alarm ${aNear.toFixed(2)} to someone berthed over it, ${aFar.toFixed(2)} to someone eleven compartments away`);
  must('each mouth it passes through makes it less sure, and the words say so', st.conf[other * NS + 13] < st.conf[near * NS + 13] && st.hops[other * NS + 13] === 2 && X.say(st, stew, 13) !== X.say(st, near, 13) && X.say(st, near, 13) !== X.say(st, other, 13),
    `"${X.say(st, stew, 13)}" (1.00) -> "${X.say(st, near, 13)}" (${st.conf[near * NS + 13].toFixed(2)}) -> "${X.say(st, other, 13)}" (${st.conf[other * NS + 13].toFixed(2)})`);
  // on a whole night: nobody holds news sooner than someone could have carried it to where they got it
  const full = night(wStern, 1912), cost = (from) => { const d = new Float64Array(G.n).fill(Infinity); d[from] = 0; const q = [from]; for (let h = 0; h < q.length; h++) for (const e of G.nbr[q[h]]) if (d[q[h]] + e.cost < d[e.to] - 1e-9) { d[e.to] = d[q[h]] + e.cost; q.push(e.to); } return d; };
  const memo = new Map(); let held = 0, early = 0, worst = Infinity, down = 0;
  for (let i = 0; i < full.N; i++) for (let s = 0; s < NS; s++) {
    const q = i * NS + s; if (!(full.conf[q] > 0) || full.hops[q] === 0) continue; held++;
    const o = full.onode[q], g = full.gnode[q]; if (o < 0 || g < 0) continue;
    if (!memo.has(o)) memo.set(o, cost(o));
    const slack = (full.tgot[q] - full.tob[q]) - memo.get(o)[g]; if (slack < -1e-6) early++; if (slack < worst) worst = slack;
  }
  must('nobody outruns the news: no claim is held sooner than a person could have carried it there', held > 1000 && early === 0, `${held} claims held at second hand or more; none early; the tightest arrived ${worst.toFixed(0)} s after the soonest a walker could`);
  void down;
}

// 9c. the boats
{
  const PB = S.PB, NB = PB.BOATS.length, G = wBow.G;
  let detail = [], ok = true, early = 0, off = 0, far = 0, farBad = 0, boarded = 0;
  for (const [w, seed] of [[wBow, 1912], [wBow, 7], [wFast, 1912]]) {
    const st = night(w, seed), n = new Int32Array(NB), by = [0, 0, 0, 0];
    for (let i = 0; i < st.N; i++) { by[st.status[i]]++; if (st.status[i] === 3) n[st.boatOf[i]]++; else if (st.boatOf[i] >= 0 && st.status[i] !== 2) ok = false; }
    let over = 0, unequal = 0, lostIn = 0;
    st.boats.boats.forEach((b, k) => { if (b.n > PB.BOATS[k].cap) over++; const held = b.state === 'lost' ? 0 : b.n; if (held !== n[k]) unequal++; if (b.state === 'lost') lostIn += b.n; });
    if (over || unequal || st.boatErr || by[0] || by[0] + by[1] + by[2] + by[3] !== st.N) ok = false;
    detail.push(`${w.name} seed ${seed}: ${by[3]} in ${st.boats.boats.filter(b => b.state === 'away' || b.state === 'floated').length} boats, ${by[1]} caught below, ${by[2]} went down with her (${lostIn} of them in a boat still at her davits); boats over their places ${over}, boats whose count is not their people ${unequal}, faults ${st.boatErr}`);
    for (const e of st.events) if (e.kind === 'into a boat') {
      boarded++; if (e.t < st.bridge.abandon || st.bridge.abandon < 0) early++;
      if (G.fl[e.node] !== 8) off++;
      else if (X.quarter(G, e.node) !== PB.BOATS[e.x].g) { far++; if (Math.abs(e.t - st.boats.boats[e.x].tLower) > 1e-9) farBad++; }
    }
  }
  must('the boats: everyone ends in one place (a boat, below, or gone with her), and each boat holds exactly the people put in it', ok, detail.join('; '));
  must('  ... nobody is in a boat before the bridge orders it, or from anywhere but the boat deck', boarded > 500 && early === 0 && off === 0 && farBad === 0, `${boarded} people into boats on three nights; before the order ${early}; not from the boat deck ${off}; from another quarter of the deck ${far}, each a hand taken to man her as she was lowered (the boats reader's rule)`);
  // a night with no order to the boats: the people do what they did before there were boats
  const a = night(wStern, 1912), b = night(wStern, 1912, { boats: null });
  const ka = a.events.filter(e => e.kind !== 'the boats are uncovered').map(e => keyOf(e)), kb = b.events.map(e => keyOf(e));
  must('  ... and where the bridge never orders the boats, nobody leaves her and the night is the night without boats', a.bridge.abandon < 0 && X.counts(a).boats === 0 && a.boats.boats.every(x => x.tLower < 0) && ka.length === kb.length && ka.every((k, j) => k === kb[j]), `three holes aft, she floats: ${X.counts(a).boats} in boats, ${a.boats.boats.filter(x => x.state !== 'covered').length} of 20 boats uncovered and swung out on the bridge's call; ${kb.length} events, the same with the boats and without (the order to uncover aside)`);
  // the order to the boats is worth lives now: held back once, on the night she goes fastest
  const f0 = night(wFast, 1912), key = f0.decisions.find(d => d.kind === 'bridge:abandon').key, ov = {}; ov[key] = 1;
  const f1 = night(wFast, 1912, { overrides: ov });
  must('  ... and the bridge\'s order to the boats decides who lives: held back once, fewer leave her', f1.bridge.abandon > f0.bridge.abandon && X.counts(f1).boats < X.counts(f0).boats, `six large holes, she founders ${((wFast.W.founderK * X.DT - S.T0) / 60).toFixed(0)} min after them: ordered at ${((f0.bridge.abandon - S.T0) / 60).toFixed(1)} min, ${X.counts(f0).boats} leave in boats; held once, ordered at ${((f1.bridge.abandon - S.T0) / 60).toFixed(1)} min, ${X.counts(f1).boats}`);
  // who the rule lets in: the same night with every boat under "women and children only", and with "fill her"
  const rule = (r) => { const pop = X.population(wFast.G, 1912, {}), st = X.create(wFast.G, wFast.W, pop, { boats: S.PB }); st.boats.rule.S = st.boats.rule.P = r; X.run(st, wFast.W.tEnd + X.DT); let men = 0, asHand = 0; for (let i = 0; i < st.N; i++) if (st.status[i] === 3 && pop.role[i] <= 2 && pop.sex[i] === 1 && !pop.child[i]) { men++; if (Math.abs(st.tBoat[i] - st.boats.boats[st.boatOf[i]].tLower) < 1e-9) asHand++; } return { n: X.counts(st).boats, men, asHand }; };
  const only = rule('only'), fill = rule('fill');
  must('  ... and the rule at the boats decides who: "women and children only" on both sides against "fill her"', only.men === only.asHand && fill.men > 3 * only.men && fill.n > only.n, `"only": ${only.n} leave in boats, ${only.men} men passengers among them, all ${only.asHand} taken at the lowering to man a boat short of seamen (the boats reader's rule); "fill her": ${fill.n}, ${fill.men}`);
}

// 9d. the watch under the people: nights recorded from the model under way, with no ice near and no damage
{
  const asleep = (st) => X.counts(st).asleep, share = (st, f) => { let n = 0, w = 0; for (let i = 0; i < st.N; i++) if (st.pop.role[i] <= 2 && !st.pop.awake0[i] && f(st.G.zone[st.pop.home[i]])) { n++; if (st.tWake[i] >= 0) w++; } return w / n; };
  const quiet = (st) => st.bridge.call < 0 && st.bridge.hands < 0 && st.boats.uncoverT < 0 && X.counts(st).boats === 0 && !st.events.some(e => e.kind === 'starts his rounds' || e.kind === 'gets the order' || e.kind === 'sees water');
  const wq = S.watch('quiet'), q = night(wq, 1912);
  must('a quiet watch, full ahead all night: nobody stirs', q.events.length === 0 && asleep(q) === 1725, `${q.events.length} events in ${(wq.W.tEnd / 60).toFixed(0)} min at ${wq.W.cue.kn[0].toFixed(1)} knots; ${asleep(q)} asleep at the end as at the start`);
  const wa = S.watch('astern'), a = night(wa, 1912), a0 = X.population(wa.G, 1912, {}).awake0.reduce((s, v) => s + (v ? 0 : 1), 0);
  const fwd = share(a, z => z <= 4), aft = share(a, z => z >= 10), peak = (() => { const pop = X.population(wa.G, 1912, {}), st = X.create(wa.G, wa.W, pop, { boats: S.PB }); let lo = 1e9, hi = 0; while (st.k * X.DT <= wa.W.tEnd) { X.step(st); const c = X.counts(st); if (c.asleep < lo) lo = c.asleep; if (c.sure > hi) hi = c.sure; } return { lo, hi }; })();
  const mEv = a.events.find(e => e.kind === 'the master comes to the bridge');
  must('full astern on a quiet night, and ahead again: a fright that is strongest aft, convinces nobody, touches no boat, and dies down', aft > 2 * fwd && fwd > 0 && peak.hi === 0 && quiet(a) && peak.lo < a0 - 500 && asleep(a) >= a0 - 5,
    `of the passengers asleep, woken: ${(100 * fwd).toFixed(0)} % berthed forward, ${(100 * aft).toFixed(0)} % aft; ${a0} asleep before, ${peak.lo} at the least, ${asleep(a)} at the end; sure of danger at any time: ${peak.hi}; no call, no rounds, no boat uncovered`);
  must('  ... and an order nobody on the bridge can account for brings the master to it, and the bridge\'s seat is asked', !!mEv && mEv.t - S.T0 < 600 && mEv.x === 'an order he was not told of' && a.bridge.asks >= 1 && a.bridge.asks < 10, mEv ? `the telegraph rings at 0; the master is on the bridge at ${((mEv.t - S.T0) / 60).toFixed(1)} min ("${mEv.x}"); the seat asked ${a.bridge.asks} times in the night` : 'he never came');
  const wh = S.watch('hardover'), h = night(wh, 1912); let crewUp = 0, bySlope = 0; for (const e of h.events) if (e.kind === 'wakes' && h.pop.role[e.i] > 2) { crewUp++; if (e.x === 'slope') bySlope++; }
  must('the wheel hard over at full speed: her people feel the heel, her crew know it for a turn, and it dies down', quiet(h) && bySlope === 0 && share(h, z => true) > 0.01 && asleep(h) >= a0 - 40, `a heel of ${Math.max(...Array.from(wh.W.list).map(v => Math.abs(v - wh.W.list[0]))).toFixed(1)} deg for five minutes; passengers woken: ${(100 * share(h, z => true)).toFixed(0)} %; crew off watch woken by the heel: ${bySlope} (by the stir among the passengers: ${crewUp}); ${asleep(h)} of ${a0} asleep again at the end; no call, no rounds, no boat uncovered`);
  const w12 = S.watch('night1912'), n12 = night(w12, 1912), tT = w12.tHole, m = (v) => (v < 0 ? 'never' : ((v - tT) / 60).toFixed(1) + ' min');
  note('the watch of 14 April 1912 itself, its own orders, the people and the boats on it (nothing fitted)', `shock felt: ${n12.events.filter(e => e.kind === 'feels a shock').length} events; the master on the bridge ${m(n12.bridge.master)}; call ${m(n12.bridge.call)}; to the boats ${m(n12.bridge.abandon)}; ${X.counts(n12).boats} leave in boats; she is handed to the fall at ${m(w12.W.founderK * X.DT)}`);
}

// 9f. the ship answers the bridge: a watch recorded as it is lived, the bridge's seat having the wheel and the engines
{
  const { CONN } = require('./crowd_personas.js'), N = require('../core/night.js');
  const eq = (x, y, m) => { for (let i = 0; i < m; i++) if (x[i] !== y[i]) return false; return true; };
  const rowSame = (a, b, k) => { const n = a.n, NB = a.NB; for (let j = 0; j < n; j++) if (a.depth[k * n + j] !== b.depth[k * n + j]) return false; for (let j = 0; j < NB; j++) if (a.drop[k * NB + j] !== b.drop[k * NB + j]) return false; for (const key of ['trim', 'list', 'light']) if (a[key][k] !== b[key][k]) return false; if (a.cue) for (const key of Object.keys(a.cue)) if (a.cue[key][k] !== b.cue[key][k]) return false; return true; };
  const firstDiff = (a, b) => { const m = Math.min(a.rows, b.rows); for (let k = 0; k < m; k++) if (!rowSame(a, b, k)) return k; return a.rows === b.rows ? -1 : m; };
  const lived = (name, mind, more) => { const w = S.live(name, more), st = night(w, 1912, S.conn(w, { bridgeMind: CONN[mind] })); return { w, st }; };
  // 1. with no order given, living the watch is the watch recorded whole
  const names = ['quiet', 'astern', 'stop', 'hardover'], got = names.map(nm => { const whole = S.watch(nm), a = night(whole, 1912), b = lived(nm, 'gives no order'); return { nm, a: X.fingerprint(a), b: X.fingerprint(b.st), rec: firstDiff(whole.W, b.w.W), whole, none: b }; });
  must('a watch recorded as the people live it, no order given from their bridge, is the watch recorded whole', got.every(g => g.a === g.b && g.rec === -1), got.map(g => `${g.nm} ${g.a} against ${g.b}`).join('; ') + '; every row of each recording the same');
  // 2. the people's bridge giving the 1912 orders itself: the model's own 1912 watch
  const w12 = S.watch('night1912'), ice = lived('ice', 'the 1912 orders'), lg = (s) => JSON.stringify(s.night.log.map(o => [o.k, o.type, o.value]));
  must('  ... and a bridge that gives the 1912 orders itself, on the lookout\'s call, has the model\'s own 1912 watch, to the bit', N.fingerprint(ice.w.sim) === N.fingerprint(w12.sim) && ice.w.sim.night.k === w12.sim.night.k && lg(ice.w.sim) === lg(w12.sim) && firstDiff(ice.w.W, w12.W) === -1 && ice.st.orders.length === 4,
    `the watch ${N.fingerprint(ice.w.sim)} at step ${ice.w.sim.night.k} against ${N.fingerprint(w12.sim)} at ${w12.sim.night.k}; ${ice.st.orders.length} orders from the seat, asked ${ice.st.bridge.asks} times in the night; the same log, the same ${w12.W.rows} rows`);
  // 3. the order nobody can account for, countermanded by the master when he comes
  const base = got[1], cm = lived('astern', 'the master countermands'), o1 = cm.st.orders[0], kOrd = o1 ? Math.floor(o1.at / X.DT) : -1, dRec = firstDiff(base.whole.W, cm.w.W);
  const evKey = (e) => e.t + '|' + e.kind + '|' + e.i + '|' + e.node, before = (st, t) => st.events.filter(e => e.t < t).map(evKey).join('\n');
  const astern = (W) => { let n = 0; for (let k = 0; k < W.rows; k++) if (W.cue.tel[k] < 0) n++; return n * X.DT / 60; }, wokenFwd = (st) => { let n = 0, k = 0; for (let i = 0; i < st.N; i++) if (st.pop.role[i] <= 2 && !st.pop.awake0[i] && st.G.zone[st.pop.home[i]] <= 4) { n++; if (st.tWake[i] >= 0) k++; } return k / n; };
  must('the ship answers the bridge: the master, come to it on an order he was not told of, puts her ahead again, and she goes ahead', !!o1 && cm.st.orders.length === 1 && o1.type === 'telegraph' && cm.w.sim.night.log.some(o => o.type === 'telegraph' && o.value === 'full ahead' && Math.abs(o.t - o1.at) < 0.26) && astern(cm.w.W) < 0.5 * astern(base.whole.W) && wokenFwd(cm.st) < wokenFwd(base.none.st),
    o1 ? `his order ${((o1.t - S.T0)).toFixed(0)} s after the telegraph rang, at the engines ${((o1.at - S.T0)).toFixed(0)} s after; astern ${astern(cm.w.W).toFixed(1)} min where the script alone left her ${astern(base.whole.W).toFixed(1)}; passengers berthed forward woken ${(100 * wokenFwd(cm.st)).toFixed(0)} % against ${(100 * wokenFwd(base.none.st)).toFixed(0)} %` : 'no order was given');
  must('  ... and nothing in the ship or the people differs before his order reaches the engines', !!o1 && dRec > kOrd && before(cm.st, o1.t) === before(base.none.st, o1.t), `the recordings first differ at row ${dRec} (his order is due in row ${kOrd}); events before his order: ${cm.st.events.filter(e => e.t < (o1 ? o1.t : 0)).length}, the same in both nights`);
  // 4. an ordered night is its seed and its log
  const again = S.watch('astern', { log: cm.w.sim.night.log }), re = night(again, 1912, { conn: true, bridgeMind: CONN['the master countermands'] });
  must('  ... and the ordered night is its seed and its log: the watch replayed from its log alone gives the same recording and the same people', firstDiff(again.W, cm.w.W) === -1 && X.fingerprint(re) === X.fingerprint(cm.st) && N.fingerprint(again.sim) === N.fingerprint(cm.w.sim), `${cm.w.sim.night.log.length} orders in the watch's log; the people ${X.fingerprint(re)} against ${X.fingerprint(cm.st)}; the watch ${N.fingerprint(again.sim)} against ${N.fingerprint(cm.w.sim)}`);
  // 5. the ice: what twenty seconds are worth (one seed, stand-ins, nothing fitted)
  const quick = lived('ice', 'her head to port, at once'), slow = lived('ice', 'her head to port');
  note('the same wheel order at the lookout\'s call and 20.5 s after it', `at once: ${N.verdict(quick.w.sim)}, ${X.counts(quick.st).boats} leave in boats; after 20.5 s: ${N.verdict(slow.w.sim).split(',')[0]}, ${X.counts(slow.st).boats} leave in boats, ${X.counts(slow.st).down + X.counts(slow.st).lost} lost`);
}

// 9g. the lookout: the call of ice is the people's own, a chance that rises as the ice nears
{
  const { orders1912 } = require('./crowd_personas.js'), N = require('../core/night.js');
  const far = S.watch('iceFar', { tEnd: 300 }), slow = S.watch('iceFar', { tEnd: 900, kn: 11.25, lead: 300 });
  const median = (W) => { const rs = []; for (let s = 1; s <= 400; s++) rs.push(X.sight(W, s, 1).r); rs.sort((a, b) => a - b); return rs[200]; };
  const mFast = median(far.W), mSlow = median(slow.W);
  must('the lookout: half of four hundred lookouts have called the ice by about the range the model\'s own rule calls it at, and a ship at half the speed is given more room, unasked', Math.abs(mFast - 494) < 40 && mSlow > 1.15 * mFast, `the median range of the call at 22.5 knots ${mFast.toFixed(0)} m (the model's rule: 494); at 11.25 knots ${mSlow.toFixed(0)} m`);
  const lw = S.live('iceFar'), st = night(lw, 1912, S.conn(lw, { lookout: { eyes: 1 }, bridgeMind: orders1912(20.5) })), L = X.sight(far.W, 1912, 1), o = lw.sim.night.log[0];
  must('  ... and on a night lived with him his call comes at its own instant, the bridge is asked on it, and the wheel goes over 20.5 s after it', st.look.t === L.t && st.look.t % X.DT !== 0 && !!o && o.type === 'helm' && o.t - (L.t + 20.5) >= 0 && o.t - (L.t + 20.5) < 0.2501 && st.events.some(e => e.kind === 'the lookout: three bells'),
    `called at ${L.t.toFixed(3)} s, ${L.r.toFixed(0)} m off (the model's rule: 120 s, 494 m); the wheel over at ${o ? o.t : '-'} s; ${N.verdict(lw.sim).split('.')[0]}`);
}

// 9h. the time scale: the bridge's night against the record's times, by two rules of cause and one fitted number
{
  const TL = require('./crowd_timeline.js'), R = TL.RECORD, tT = TL.w.tHole, m = (t) => (t - tT) / 60, seeds = [1912, 7, 42];
  const fit = seeds.map(s => TL.timeline(s, S.FIT1912, true, S.POP1912)), was = TL.timeline(1912, {}, false);
  // the record boat by boat (the boats reader's own table): the first six lowered, and all eighteen
  const REC = S.PB.BOATS.map((x, i) => ({ i, T: x.rec.T, n: x.rec.n, cap: x.cap })).filter(r => r.T !== null && r.n !== undefined).sort((p, q) => p.T - q.T), total = REC.reduce((s, r) => s + r.n, 0);
  const six = (r) => REC.slice(0, 6).reduce((s, x) => s + r.st.boats.boats[x.i].n, 0), six0 = REC.slice(0, 6).reduce((s, x) => s + x.n, 0), cap6 = REC.slice(0, 6).reduce((s, x) => s + x.cap, 0);
  const ok = fit.every(r => Math.abs(m(r.uncover) - R.uncover) < 3 && Math.abs(m(r.B.abandon) - R.boats) < 6 && r.lowered >= 18 && Math.abs(m(r.lastLow) - R.last) < 12);
  must('the time scale: with the designer aboard, the call waiting for his word and the boats ordered once there are boats to go to, the bridge\'s night on the 1912 watch keeps the record\'s times on every seed', ok,
    seeds.map((s, j) => `seed ${s}: uncover ${m(fit[j].uncover).toFixed(1)}, to the boats ${m(fit[j].B.abandon).toFixed(1)}, the last boat lowered ${m(fit[j].lastLow).toFixed(1)}, ${fit[j].lowered} lowered`).join('; ') + `; the record: ${R.uncover}, ${R.boats}, about ${R.last}, 18 lowered and two floated off; before, seed 1912: ${m(was.uncover).toFixed(1)}, ${m(was.B.abandon).toFixed(1)}, ${m(was.lastLow).toFixed(1)}`);
  must('  ... and the people at the boats keep the record\'s loads: the first six boats go part-empty, and about as many leave her as did', fit.every(r => Math.abs(r.c.boats - total) < 80 && six(r) < 0.55 * cap6) && six(was) > 0.7 * cap6,
    seeds.map((s, j) => `seed ${s}: ${six(fit[j])} of ${cap6} places in the first six, ${fit[j].c.boats} in boats in all`).join('; ') + `; the record: ${six0} of ${cap6}, ${total}; before, seed 1912: ${six(was)}, ${was.c.boats}`);
  // who is awake and who is on deck: the record has words and a few times, not counts (the research note); the bounds
  // are those words made wide. "A few passengers, not many" on the boat deck at 40 min: under a quarter of them. People
  // who woke went back to bed. First class was roused at 35 to 50 min.
  const v = fit.map(r => r.visits), nPax = 1316;
  must('  ... and who is awake and who is on deck keeps the record\'s words: few passengers on the boat deck at 40 min, sleepers back in their berths, some who went up gone below again, the passengers roused at 35 to 50 min',
    fit.every((r, j) => r.paxUp[1] < nPax / 4 && r.asleep[0] >= 50 && r.asleep[1] >= 200 && v[j].below >= 5 && v[j].again >= 5 && v[j].turnedIn >= 200 && v[j].order[1] >= 35 && v[j].order[1] <= 50) && was.paxUp[1] > nPax / 2 && was.visits.turnedIn < 20,
    seeds.map((s, j) => `seed ${s}: ${fit[j].paxUp[1]} passengers on the boat deck at 40 min, ${fit[j].asleep[0]} asleep at 20 and ${fit[j].asleep[1]} at 40, ${v[j].below} went below again and ${v[j].again} came up again, ${v[j].turnedIn} turned in again, the order reached half the passengers by ${v[j].order[1].toFixed(0)} min`).join('; ') + `; before, seed 1912: ${was.paxUp[1]} on the boat deck at 40 min, ${was.asleep[1]} asleep, ${was.visits.below} below again, ${was.visits.turnedIn} turned in again`);
  note('what is still off', seeds.map((s, j) => `seed ${s}: the first boat lowered ${m(fit[j].firstLow).toFixed(1)} min (the record: 60 to 65)`).join('; ') + '; of those asleep, woken in the first ten minutes: ' + seeds.map((s, j) => fit[j].cls.map(c => Math.round(100 * c.woke10 / c.asleep0) + ' %').join(' / ')).join('; ') + ' (first / second / third class; the record: 14 of 21 witnesses, 7 of 8 in the bow); the order reaches a tenth of the passengers and nine tenths of them ' + seeds.map((s, j) => (v[j].order[2] - v[j].order[0]).toFixed(0)).join(', ') + ' min apart (the record: over a quarter of an hour, the third class first and the first class last)');
  // 9i. asking as an event (v17): on the fitted night a turn of an exchange is the engine's own act
  const PERCEIVED = new Set(['sees water', 'feels the slope', 'lights out', 'feels a shock', 'feels the engines change', 'wakes']);
  const ex = fit.map(r => {
    const st = r.st, pop = st.pop, E = st.events, isPax = (j) => pop.role[j] <= 2; let turns = 0, bad = 0, weak = 0, loose = 0, sourced = 0, hers = 0;
    for (const e of E) {
      if (e.kind === 'asks') { let c = e, h = 0; while (c.cause >= 0 && h++ < 1e5) c = E[c.cause]; if (!PERCEIVED.has(c.kind)) loose++; }
      if (e.kind !== 'is answered' && e.kind !== 'is told it is nothing') continue;
      turns++; const q = E[e.cause]; if (!q || q.kind !== 'asks' || q.i !== e.i || q.t !== e.t || q.x.of !== e.x.by) bad++;
      if (e.kind === 'is answered' && e.x.kind === 'order') { if (!(e.x.sure >= X.HELD)) weak++; if (isPax(e.x.by)) sourced++; }
    }
    // Mrs Ryerson's sequence: a woman travelling with others, told by a crewman that it is nothing; later given the order by
    // a passenger who, asked, names the crew; she goes for her own within ten minutes
    for (let i = 0; i < st.N; i++) {
      if (!isPax(i) || pop.sex[i] === 1 || pop.child[i] || pop.parties[pop.party[i]].mem.length < 2) continue;
      const mine = E.filter(e => e.i === i), t0 = mine.find(e => e.kind === 'is told it is nothing'), a = t0 && mine.find(e => e.kind === 'is answered' && e.x.kind === 'order' && isPax(e.x.by) && e.t > t0.t);
      if (a && mine.some(e => e.kind === 'goes for their own' && e.t >= a.t && e.t - a.t <= 600)) hers++;
    }
    return { turns, bad, weak, loose, sourced, hers };
  });
  must('asking is an act: on the fitted night every answer follows a question put to the one who gives it, no order is given by one who does not hold it, and every question goes back, cause by cause, to something somebody perceived', ex.every(x => x.turns > 1000 && x.bad === 0 && x.weak === 0 && x.loose === 0),
    seeds.map((sd, j) => `seed ${sd}: ${ex[j].turns} answers, ${ex[j].bad} without their question, ${ex[j].weak} orders given by one who held none, ${ex[j].loose} questions with no perception behind them`).join('; '));
  must('  ... and "Where did you get those orders?" "From the captain": women travelling with others, told at first that it is nothing, are given the order by a passenger who can name the crew, and go for their own (Mrs Ryerson, US Senate Inquiry, Day 16; not on every night, as hers was one woman\'s)', ex.every(x => x.sourced >= 50) && ex.reduce((s, x) => s + x.hers, 0) >= 3,
    seeds.map((sd, j) => `seed ${sd}: ${ex[j].sourced} orders passed between passengers on a named source, ${ex[j].hers} women lived her sequence`).join('; '));
}
// 9k. class as geography (v17): her plan from the room tables, her people berthed where her cabins were, her barriers kept
{
  const CP = require('./crowd_plan.js'), Plan = S.Plan, TL = require('./crowd_timeline.js'), w = TL.w, G = w.G, tT = w.tHole;
  must('her plan (crowd/plan.js: whose quarters each deck\'s space is, and where her cabins were) is what the room tables give, by the rule and its listed exceptions', CP.baked() === CP.text(CP.tables()).trim(), `${CP.OVERRIDE.length} exceptions, each with its reason (node tools/crowd_plan.js prints them)`);
  const pop = X.population(G, 1912, S.POP1912), L = Object.keys(Plan.PEOPLE), cnt = L.map(() => [0, 0, 0]); let stray = 0, secs = 0, secStray = 0;
  for (let i = 0; i < pop.N; i++) if (pop.role[i] <= 2) { cnt[pop.role[i]][pop.child[i] ? 2 : pop.sex[i] ? 0 : 1]++; const h = pop.home[i]; if (G.area[h] !== L[pop.role[i]] || !(G.berth[h] > 0)) stray++; }
  for (let i = 0; i < pop.N; i++) if (pop.sec[i] && pop.sec[i].length) { secs++; const q = G.area[pop.sec[i][0]]; if (pop.sec[i].some(a => G.area[a] !== q || !(G.berth[a] > 0))) secStray++; }
  must('  ... and on the fitted night her people are the record\'s men, women and children class by class, each berthed in a cabin of their own class, and the room stewards\' sections lie each in one class\'s cabins', L.every((q, r) => cnt[r].join() === Plan.PEOPLE[q].join()) && stray === 0 && secs === Object.values(Plan.STEWARDS).reduce((a, b) => a + b, 0) && secStray === 0,
    `men, women, children: first ${cnt[0].join(', ')}; second ${cnt[1].join(', ')}; third ${cnt[2].join(', ')}; berthed outside their own class's cabins ${stray}; ${secs} room stewards with a section, ${secStray} of them astray`);
  // the barriers, tick by tick: nobody berthed behind them sets out through a gate that is not open to them
  const st = X.create(G, w.W, pop, S.fitted({ boats: S.PB })), from = new Int32Array(pop.N).fill(-1), to = new Int32Array(pop.N).fill(-1), PG = Plan.GATES; let through = [0, 0], barred = 0, behind = 0, firstOpen = -1, menBelow = -1, wcBelow = -1;
  for (let i = 0; i < pop.N; i++) if (st.wt[i]) behind++;
  while (st.k * X.DT <= w.W.tEnd + X.DT) {
    X.step(st);
    for (let i = 0; i < pop.N; i++) if (st.wt[i]) {   // a new step set out on in this tick: from where, to where, and how the gate there stood
      if (!st.moving[i]) { from[i] = -1; continue; } const a = st.node[i], b = st.next[i]; if (a === from[i] && b === to[i]) continue; from[i] = a; to[i] = b;
      if (PG.from.includes(G.area[a]) && PG.to.includes(G.area[b])) { const g = st.gate[a]; if (g === 2 || (g === 1 && st.wt[i] === 1)) through[st.wt[i] - 1]++; else barred++; }
    }
    if (firstOpen < 0 && st.gate.some(v => v === 1)) firstOpen = st.t;
    if (menBelow < 0 && st.t >= tT + 100 * 60) { menBelow = 0; wcBelow = 0; for (let i = 0; i < pop.N; i++) if (!st.status[i] && st.wt[i] && G.fl[st.node[i]] < 8) { if (st.wt[i] === 2) menBelow++; else wcBelow++; } }
  }
  const B = st.bridge, share = (r, f) => { let n = 0, k = 0; for (let i = 0; i < pop.N; i++) if (pop.role[i] === r && f(i)) { n++; if (st.status[i] === 3) k++; } return k / n; }, wc = (i) => pop.sex[i] === 0 || pop.child[i] === 1, man = (i) => !wc(i);
  const sw = [0, 1, 2].map(r => share(r, wc)), sm = [0, 1, 2].map(r => share(r, man)), pc = (v) => Math.round(100 * v) + ' %';
  must('her barriers are kept: nobody berthed behind them sets out through a gate that is not open to them; the gates open to the women and children when the order to the boats reaches them, and the men are kept below', barred === 0 && through[0] > 50 && firstOpen > B.abandon && firstOpen - B.abandon < 900 && menBelow > 100 && wcBelow < menBelow / 4,
    `${behind} berthed behind the barriers; through a gate: ${through[0]} women and children, ${through[1]} men; set out through a kept gate ${barred}; the order to the boats ${((B.abandon - tT) / 60).toFixed(1)} min after the touch, the first gate opened to the women and children at ${((firstOpen - tT) / 60).toFixed(1)} (the record: the women and children of the after third class passed up at 45 to 50); at 100 min ${menBelow} of the men and ${wcBelow} of the women and children are still below the boat deck`);
  const all = [0, 1, 2].map(r => share(r, () => true));
  must('  ... and who leaves her follows from where they were berthed and from the rule at the boats: of the third class a smaller share than of the first or the second, and of its men the smallest share of all', all[2] < all[0] && all[2] < all[1] && sm[2] < sm[0] && sm[2] < sm[1] && sm[2] < Math.min(...sw),
    `in boats: first class ${pc(all[0])}, second ${pc(all[1])}, third ${pc(all[2])} (the record, saved: 62 %, 41 %, 25 %); of the men: ${pc(sm[0])}, ${pc(sm[1])}, ${pc(sm[2])} (33 %, 8 %, 16 %)`);
  note('what the barriers do not explain', `of the women and children, in boats: first ${pc(sw[0])}, second ${pc(sw[1])}, third ${pc(sw[2])}; the record, saved: 97 %, 89 %, 42 %. Once a gate is open to them the third class's women and children come up and leave as the others do; the record's reasons for their loss (they would not leave the ship, their baggage or their men; they did not know the way) are not in the engine. The second class's men leave in a larger share than the record's`);
}
// 9j. the answer decides: four exchanges set up by hand
{
  const pop = X.population(wStern.G, 1912, {}), st = X.create(wStern.G, wStern.W, pop, { P: { asking: 1, crewQuiet: 1 } }), NS = X.NS, CALL = X.S_CALL, all = Array.from({ length: pop.N }, (v, i) => i);
  const seenP = new Set(), pax = all.filter(i => pop.role[i] === X.ROLE.P1 && !seenP.has(pop.party[i]) && seenP.add(pop.party[i])), stew = all.find(i => pop.role[i] === X.ROLE.STEW), [carrier, asker, vague, other] = pax;
  const c = (i) => st.conf[i * NS + CALL];
  X.learn(st, carrier, CALL, 0.9, 2, st.N, 0, st.node[carrier]); X.learn(st, vague, CALL, 0.5, 4, st.N, 0, st.node[vague]);
  const a1 = X.answer(st, asker, carrier, CALL, -1), c1 = c(asker);
  const a2 = X.answer(st, other, vague, CALL, -1), c2 = c(other), d2 = st.doubt[other];
  const a3 = X.answer(st, other, stew, CALL, -1), c3 = c(other), d3 = st.doubt[other];
  X.learn(st, stew, CALL, 1, 0, st.N, 0, st.node[stew]);
  const a4 = X.answer(st, other, stew, CALL, -1), c4 = c(other);
  must('the answer decides what the asker holds: an order from a passenger who can name the crew is held as the crew\'s; one he has on hearsay is talk, and leaves a question; a crewman who has no such order takes the talk down; one who has it gives it',
    a1 === 'order' && c1 >= X.HELD && Math.abs(c1 - 0.9 * X.P.kSourced) < 1e-6 && a2 === 'talk' && c2 < X.HELD && Math.abs(c2 - 0.5 * X.P.kStranger) < 1e-6 && d2 === CALL + 1 && a3 === 'nothing' && Math.abs(c3 - c2 * X.P.deny) < 1e-6 && d3 === 0 && a4 === 'order' && c4 >= X.HELD && st.via[other * NS + CALL] === stew,
    `held 0.90 by a passenger who had it from a steward: "${a1}", the asker holds ${c1.toFixed(2)} (a stranger's word would leave ${(0.9 * X.P.kStranger).toFixed(2)}, below the ${X.HELD} a person acts on); held 0.50 on hearsay: "${a2}", ${c2.toFixed(2)}, a question kept; a steward with no order: "${a3}", ${c3.toFixed(2)}; the steward given the order: "${a4}", ${c4.toFixed(2)}`);
}
// 9e. words by a writer and a picker: the line may not say more than the claim holds
{
  const Wd = require('../crowd/words.js'), stew = { crew: true, cls: 3, man: true, child: false }, lady = { crew: false, cls: 0, man: false, child: false };
  const subj = { tell: 'water', ask: 'none', reassure: 'none', order: 'call', refuse: 'none', promise: 'none', acknowledge: 'none' };
  let least = 1e9, same = true;
  for (const act of Wd.ACTS) { const ctx = { speaker: act === 'ask' || act === 'refuse' ? lady : stew, listener: act === 'ask' || act === 'refuse' ? stew : lady, claim: { subject: subj[act], place: 'number 1 hold', sure: 1, rem: 0 }, hurry: 0.8 }; const a = Wd.candidates(act, ctx, 5), b = Wd.candidates(act, ctx, 5); if (new Set(a.map(k => k.text)).size < least) least = new Set(a.map(k => k.text)).size; if (a.map(k => k.text).join('|') !== b.map(k => k.text).join('|')) same = false; }
  must('the writer gives ten or more different lines for each of its seven acts, the same for the same seed', Wd.ACTS.length === 7 && least >= 10 && same, `${Wd.ACTS.join(', ')}; the fewest for any act: ${least}`);
  const ctx = { speaker: stew, listener: lady, claim: { subject: 'water', place: 'number 1 hold', sure: 0.63, rem: 2 }, hurry: 0.5 }, all = Wd.candidates('tell', ctx, 9, 99), g = Wd.guard(all, ctx.claim);
  const first = Wd.guard(all, { sure: 1, rem: 0 }), said = Wd.pick(g.ok, ctx, null, 9), byMind = Wd.pick(g.ok, ctx, () => 1, 9);
  must('  ... and no line that is let through sounds nearer the source or surer than the claim the speaker holds', g.ok.length >= 2 && g.refused.length >= 3 && g.ok.every(k => k.rem >= 2 && k.sure <= 0.68) && first.refused.length === 0 && g.ok.includes(said) && byMind === g.ok[1],
    `water in number 1 hold, held at 0.63 at two removes: ${all.length} written, ${g.refused.length} refused (such as "${g.refused[0].text}"), said: "${said.text}"; held by his own eyes, none refused; a picking mind's choice is taken as given`);
}

// 10. different nights, different people
{
  const a = night(wStern, 1912), b = night(wBow, 1912);
  const med = (st, zs) => { const v = []; for (let i = 0; i < st.N; i++) if (st.pop.role[i] <= 2 && zs.includes(st.G.zone[st.pop.home[i]]) && st.tSure[i] >= 0) v.push(st.tSure[i] - S.T0); v.sort((p, q) => p - q); return v.length ? v[v.length >> 1] / 60 : NaN; };
  const sa = [med(a, [12, 13, 14]), med(a, [1, 2, 3])], sb = [med(b, [12, 13, 14]), med(b, [1, 2, 3])];
  must('the news starts where the water is: holes aft reach the after berths first, holes forward the forward berths first', sa[0] < sa[1] && sb[1] < sb[0], `holes aft: berths aft sure at ${sa[0].toFixed(1)} min, forward at ${sa[1].toFixed(1)}; holes forward: forward ${sb[1].toFixed(1)}, aft ${sb[0].toFixed(1)}`);
  note('the bridge on the two nights', `holes aft: call ${((a.bridge.call - S.T0) / 60).toFixed(1)} min, abandon ${a.bridge.abandon < 0 ? 'never (she floats)' : ((a.bridge.abandon - S.T0) / 60).toFixed(1)}; the 1912 damage: call ${((b.bridge.call - S.T0) / 60).toFixed(1)}, abandon ${b.bridge.abandon < 0 ? 'never' : ((b.bridge.abandon - S.T0) / 60).toFixed(1)}`);
}

console.log(rows.join('\n'));
console.log((fail ? 'FAIL' : 'PASS') + ': crowd: ' + rows.filter(r => r.startsWith('PASS')).length + ' rows hold' + (fail ? ', ' + fail + ' do not' : ''));   // the gate's verdict line (tools/gate.js)
console.log(fail ? `\nCROWD TESTS: FAIL (${fail})` : '\nCROWD TESTS: PASS');
process.exit(fail ? 1 : 0);
