// crowd_plan.js: her plan as the people need it (crowd/plan.js), made from the room tables (data/rooms, R3).
//   node tools/crowd_plan.js            prints the two tables and says whether crowd/plan.js holds them
//   node tools/crowd_plan.js --write    writes them into crowd/plan.js between its markers
// Two tables, each by deck (Boat down to G), side (port, starboard) and the model's sixteen compartments:
//   QUARTERS  whose part of the ship a deck's space in one compartment on one side is: F first class, S second class,
//             T third class, W working spaces and crew, O open deck. By rule: the class whose named rows (R3 names a room
//             "First-class ...", "Second-class ...", "Third-class ...", or a stateroom) cover the most deck there; where
//             no row names a class, W. A row of kind 'crew' is W whatever class its men serve. Then the exceptions in
//             OVERRIDE, each with its reason: mostly cabins the table does not name by class.
//   BERTHS    the deck area of the rows of kind 'cabin' there, m2, where the quarter is a passengers' (for berthing the
//             invented people where her cabins were: crowd.js, population's opts.berths).
// The test (tools/crowd_tests.js) holds crowd/plan.js to what this prints.
'use strict';
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), dir = path.join(root, 'data', 'rooms');
const DECKS = [['Boat', 'Boat_deck'], ['A', 'A_deck'], ['B', 'B_deck'], ['C', 'C_deck'], ['D', 'D_deck'], ['E', 'E_deck'], ['F', 'F_deck'], ['G', 'G_deck']];
const classOf = (r) => { const n = r.name; if (r.kind === 'crew') return 'W'; if (/third[- ]class|steerage/i.test(n)) return 'T'; if (/second[- ]class/i.test(n) && !/second or third/i.test(n)) return 'S'; if (/first[- ]class|stateroom/i.test(n)) return 'F'; return null; };
// deck, side ('P', 'S' or 'PS'), compartments, the quarter, and why the rule's answer does not stand
const OVERRIDE = [
  ['Boat', 'PS', [4, 5, 6, 7, 8, 10, 11, 12], 'O', 'the boat deck: open deck, and no barrier on it was kept that night [bet]'],
  ['A', 'PS', [3, 9], 'F', 'the promenade and the corridors of A deck, which the table does not name by class'],
  ['A', 'PS', [12], 'F', 'the verandah and palm court and the promenade beside them (A-002, A-003, A-035, A-036), not named by class; the second-class stair only passes through (A-004)'],
  ['B', 'PS', [11], 'F', 'the a la carte restaurant, the Cafe Parisien and their galley (B-009 to B-011): first class, and not named so'],
  ['C', 'PS', [2], 'T', 'the forward well deck, the third class\'s open deck (C-071, C-072: their entrance from it); the crew\'s rooms under the forecastle cover more deck'],
  ['C', 'PS', [13], 'T', 'the after well deck, the third class\'s open deck; the second-class entrance house stands in it (C-011)'],
  ['D', 'PS', [10], 'W', 'the galley and the pantries (D-034, D-035): working spaces, named for the classes they serve'],
  ['E', 'P', [5, 6], 'W', 'Scotland Road and the stewards\' quarters beside it (E-SR1, E-045, E-046, E-063, E-064); only the foot of the first-class stair and its lifts are named by class there (E-049, E-050)'],
  ['E', 'P', [12], 'W', 'Scotland Road between bulkheads M and N (E-SR6), the crew\'s and the third class\'s way aft; the second-class entrance beside it is named by class (E-093)'],
  ['E', 'S', [3], 'F', 'first-class cabins E 1 to E 10 and E 200 to E 203 (E-033, E-034); the third-class stair beside them covers less'],
  ['E', 'S', [10], 'S', 'cabins E 69 to E 76 (E-082, E-083), which the table does not name by class [bet: second class; they were let to either]'],
  ['F', 'PS', [2, 3, 4], 'T', 'the forward cabins of F deck (F-009 to F-032), which the table does not name by class: third class, by the plans\' own layout of open berths and by where the third-class stairs lead [bet]'],
  ['F', 'P', [6], 'W', 'the third-class stewards\' and the bath attendants\' quarters (F-048, F-052); only the first-class stair\'s flight is named by class there'],
  ['F', 'P', [13], 'T', 'the third-class stairs from G deck come up through here (F-095), the only way up from the cabins below; the second-class cabins beside them (F-096) are then berthed by nobody [stand-in: a deck\'s space in one compartment on one side is one quarter]'],
  ['G', 'PS', [2], 'T', 'the forward cabins of G deck (G-013, G-014), not named by class [bet: third class]'],
  ['G', 'P', [3], 'T', 'cabins, port, between bulkheads D and C (G-021), not named by class [bet: third class]; the first-class baggage room beside them covers more deck'],
  ['G', 'S', [3], 'W', 'the first-class baggage room and the post office: working spaces'],
];
function tables() {
  const Q = {}, B = {}, auto = {};
  for (const [d, f] of DECKS) {
    const D = JSON.parse(fs.readFileSync(path.join(dir, f + '.json'), 'utf8'));
    const named = [0, 1].map(() => Array.from({ length: 16 }, () => ({ F: 0, S: 0, T: 0 }))), cabs = [];
    for (const r of D.rows) for (const p of (r.pieces || [])) { const c = classOf(r); if (c && c !== 'W') named[p.side][p.zone][c] += p.area; if (r.kind === 'cabin') cabs.push([p.side, p.zone, p.area, c]); }
    Q[d] = [0, 1].map(sd => named[sd].map(o => { const e = Object.entries(o).sort((a, b) => b[1] - a[1]); return e[0][1] > 0 ? e[0][0] : 'W'; }));
    auto[d] = Q[d].map(a => a.join(''));
    for (const [od, sides, zs, q] of OVERRIDE) if (od === d) for (const sd of [0, 1]) if (sides.includes('PS'[sd])) for (const z of zs) Q[d][sd][z] = q;
    // a cabin counts where its own class is the quarter's, or where the table does not name its class
    const cab = [new Float64Array(16), new Float64Array(16)]; for (const [sd, z, area, c] of cabs) if ('FST'.includes(Q[d][sd][z]) && (c === null || c === Q[d][sd][z])) cab[sd][z] += area;
    B[d] = [0, 1].map(sd => Array.from(cab[sd], (v) => Math.round(v)));
    Q[d] = Q[d].map(a => a.join(''));
  }
  return { Q, B, auto };
}
const text = (T) => `  const QUARTERS = {\n${DECKS.map(([d]) => `    ${(d + ':').padEnd(5)} ['${T.Q[d][0]}', '${T.Q[d][1]}'],`).join('\n')}\n  };\n  const BERTHS = {\n${DECKS.map(([d]) => `    ${(d + ':').padEnd(5)} [[${T.B[d][0].join(', ')}], [${T.B[d][1].join(', ')}]],`).join('\n')}\n  };`;
const A = '  // ---- made by tools/crowd_plan.js --write: do not edit by hand', Z = '  // ---- end of what tools/crowd_plan.js writes';
function baked() { const s = fs.readFileSync(path.join(root, 'crowd', 'plan.js'), 'utf8'), a = s.indexOf(A), z = s.indexOf(Z); return a < 0 || z < 0 ? null : s.slice(a + A.length, z).trim(); }
if (require.main === module) {
  const T = tables(), t = text(T);
  console.log('compartments:  0123456789012345      (0 the forepeak ... 15 the after peak); port, then starboard\n');
  for (const [d] of DECKS) console.log(`${d.padEnd(5)} by rule   ${T.auto[d][0]}  ${T.auto[d][1]}\n      stands    ${T.Q[d][0]}  ${T.Q[d][1]}`);
  console.log('\nthe exceptions:'); for (const o of OVERRIDE) console.log(`  ${o[0]} deck, ${o[1] === 'PS' ? 'both sides' : o[1] === 'P' ? 'port' : 'starboard'}, compartments ${o[2].join(', ')}: ${o[3]}. ${o[4]}`);
  const sum = { F: 0, S: 0, T: 0 }; for (const [d] of DECKS) for (const sd of [0, 1]) T.B[d][sd].forEach((v, z) => { if (v) sum[T.Q[d][sd][z]] += v; });
  console.log(`\ncabin deck area by class, m2: first ${sum.F}, second ${sum.S}, third ${sum.T}`);
  if (process.argv.includes('--write')) { const f = path.join(root, 'crowd', 'plan.js'), s = fs.readFileSync(f, 'utf8'), a = s.indexOf(A), z = s.indexOf(Z); if (a < 0 || z < 0) throw new Error('crowd/plan.js has no markers'); fs.writeFileSync(f, s.slice(0, a + A.length) + '\n' + t + '\n' + s.slice(z)); console.log('\nwritten into crowd/plan.js'); }
  else console.log('\ncrowd/plan.js ' + (baked() === t.trim() ? 'holds these tables' : 'does NOT hold these tables: node tools/crowd_plan.js --write'));
}
module.exports = { tables, text, baked, OVERRIDE, DECKS };
