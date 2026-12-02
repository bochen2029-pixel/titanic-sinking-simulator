// e140 (2026-12-01): the lookout's dice. For docs/DESIGN_minds_at_scale_v11_2026-12-01.md.
// e139b found that on the model's 1912 geometry she is lost only if the first order comes inside a window two seconds
// wide. When the order comes is the lookout's sighting and the officer's delay. With the people's own lookout
// (crowd/crowd.js, sight: a chance per second that rises as the ice nears) the sighting is a draw, so the night's outcome
// is a distribution. This measures it.
//   part 1: the map. The watch 'iceFar' (the 1912 ship, course and ice, the ice 1.85 km ahead at the start), the 1912 orders
//           by script with the first of them at T seconds into the watch, T every second and every quarter second round the
//           window. The model alone, to her end or five hours. (The model's own sighting is at T = 120; its order at 140.5.)
//   part 2: five thousand lookouts' sightings on that watch, each with the officer's delay added, read off the map.
//   node docs/research/experiments/e140_the_lookouts_dice.js
// It writes nothing. Output of 2026-12-01: results_2026-12-01/e140_the_lookouts_dice.txt
'use strict';
const path = require('path');
const root = path.join(__dirname, '..', '..', '..');
const S = require(path.join(root, 'tools', 'crowd_scenarios.js')), X = S.X, C = S.C, N = require(path.join(root, 'core', 'night.js'));
const spec = () => S.WATCH.iceFar.spec({});
const pad = (s, n) => String(s).padEnd(n), lpad = (s, n) => String(s).padStart(n);

// ---- part 1: the map
const outcome = (T) => {
  const script = [{ when: 'start', after: T, type: 'helm', value: -40 }, { when: 'touch', after: 0, type: 'helm', value: 'reverse' }, { when: 'touch', after: 60, type: 'telegraph', value: 'stop' }, { when: 'touch', after: 60, type: 'helm', value: 0 }];
  const sim = N.create(C.buildShip(), spec(), { script, readers: false }); N.sink(sim, 5 * 3600);
  const s = N.summary(sim), lost = N.over(sim);
  const kind = s.kind === 'miss' || s.kind === 'dented' ? 'clear' : s.headOn ? (lost ? 'stem, lost' : 'stem, afloat') : (lost ? 'side, lost' : 'side, afloat');
  return { T, kind, area: s.area || 0, zones: s.zones ? s.zones.length : 0, end: lost ? (sim.t - sim.night.tTouch) / 60 : null };
};
const Ts = []; for (let T = 100; T <= 168; T++) Ts.push(T); for (let T = 138.25; T < 143; T += 0.25) if (T !== Math.round(T)) Ts.push(T); Ts.sort((a, b) => a - b);
const t0 = Date.now(), map = Ts.map(outcome);
console.log('The map: the 1912 orders by script on the watch iceFar, the first of them T seconds into the watch (the model\'s sighting is at 120 s).');
console.log(`${map.length} watches of the model alone, each to her end or five hours (${((Date.now() - t0) / 1000).toFixed(0)} s).\n`);
console.log('  T, s   after the model\'s sighting   outcome          open, m2   compartments   her end, min after the touch');
let prev = '';
for (const m of map) { const edge = m.kind !== prev; if (edge || (m.T >= 138 && m.T <= 143)) console.log('  ' + lpad(m.T.toFixed(2), 6) + lpad((m.T - 120).toFixed(2) + ' s', 22) + '   ' + pad(m.kind, 16) + lpad(m.area.toFixed(2), 9) + lpad(m.zones, 15) + lpad(m.end === null ? '' : m.end.toFixed(1), 20)); prev = m.kind; }
console.log('  (rows between two printed rows of the same outcome are that outcome; every row inside 138 to 143 s is printed)');
const at = (T) => { if (T <= map[0].T) return map[0]; let j = 0; while (j + 1 < map.length && map[j + 1].T <= T) j++; return map[j]; };

// ---- part 2: the lookouts
const w = S.watch('iceFar', { tEnd: 300 }), KINDS = ['clear', 'side, afloat', 'side, lost', 'stem, afloat', 'stem, lost'], n = 5000;
console.log('\nFive thousand lookouts on that watch (their dice only differ), the officer\'s order `delay` seconds after the call, read off the map.');
console.log('eyes: the range at which he sees it, against the lookout as he was (1.0). Shares of nights, %.\n');
console.log('  ' + pad('lookout and officer', 44) + lpad('sighted at, m: 10 %', 20) + lpad('median', 8) + lpad('90 %', 7) + KINDS.map(k => lpad(k, 14)).join(''));
const row = (label, eyes, delay, fixed) => {
  const rs = [], cnt = {}; for (const k of KINDS) cnt[k] = 0;
  for (let s = 1; s <= n; s++) { const L = fixed === undefined ? X.sight(w.W, s, eyes) : { t: fixed, r: 494 }; rs.push(L.r); cnt[at(L.t < 0 ? 1e9 : L.t + delay).kind]++; }
  rs.sort((a, b) => b - a); const q = (p) => rs[Math.floor(p * n)].toFixed(0);
  console.log('  ' + pad(label, 44) + lpad(q(0.1), 20) + lpad(q(0.5), 8) + lpad(q(0.9), 7) + KINDS.map(k => lpad((100 * cnt[k] / n).toFixed(1), 14)).join(''));
};
row('the model\'s rule (494 m), order 20.5 s on', 1, 20.5, 120);
row('as he was, order 20.5 s on', 1, 20.5);
row('as he was, order 10 s on', 1, 10);
row('as he was, order 5 s on', 1, 5);
row('as he was, order 30 s on', 1, 30);
row('sees it a third farther off, order 20.5 s on', 4 / 3, 20.5);
row('sees it a fifth less far, order 20.5 s on', 0.8, 20.5);
