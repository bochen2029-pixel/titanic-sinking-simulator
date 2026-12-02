/*
 * Her plan as the people need it (docs/DESIGN_minds_at_scale_v17_2026-12-01.md, section 4): whose part of the ship each
 * deck's space is, where her cabins were, where the barriers stood, and how many room stewards served each part. Data
 * only: crowd/crowd.js's ground(ship, doorOpen, plan) takes it, and the engine itself names no class.
 *
 *   QUARTERS, BERTHS   made from the room tables (data/rooms) by tools/crowd_plan.js, which says how and lists the
 *                      exceptions with their reasons. By deck, then port and starboard, then the sixteen compartments
 *   GATES              the barriers: a way from a space of the kinds in `from` into one of the kinds in `to` is barred to
 *                      a passenger berthed in a space of the kinds in `for`. In 1912 the third class's quarters were shut
 *                      off from the first and second classes' by gates and doors, as the immigration law required; the
 *                      working alleyway on E deck was theirs to walk [read: British Report, Third Class Passengers;
 *                      Hart, BI 9950, 10152; Abelseth and Buckley, US Day 13: the research note of v15, section 7]
 *   PEOPLE             the men, women and children of each class [read: the British Report, Numbers Saved: first class
 *                      175, 144 and 6; second 168, 93 and 24; third 462, 165 and 79], and how they travelled [bets, in
 *                      crowd.js's population: each child with a woman, a man with them in about half the families;
 *                      couples; the rest alone or by twos]
 *   STEWARDS           the stewards who each have a section of cabins to rouse. First and second class: about 45 bedroom
 *                      stewards and 20 stewardesses [read: counted in a crew list that leaves out 42 names, GG Archives],
 *                      shared between the two classes by their passengers [bet]. Third class: "about eight room
 *                      stewards" roused the after quarters [read: Hart, BI 10214]; forward in the same proportion [bet]
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.TitanicPlan = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  // ---- made by tools/crowd_plan.js --write: do not edit by hand
  const QUARTERS = {
    Boat: ['WWWWOOOOOWOOOWWW', 'WWWWOOOOOWOOOWWW'],
    A:    ['WWWFFFFFFFFFFWWW', 'WWWFFFFFFFFFFWWW'],
    B:    ['WWWFFFFFFFFFSSWW', 'WWWFFFFFFFFFSSWW'],
    C:    ['WWTFFFFFFFFFSTTT', 'WWTFFFFFFFFFSTTT'],
    D:    ['WWTTFFFFFFWSSSTT', 'WWTTFFFFFFWSSSTT'],
    E:    ['WWTTWWWTTWWWWTTT', 'WWTFFFFFFFSSSSTT'],
    F:    ['WWTTTWWTTWWSSTTT', 'WWTTTWFTTTWSSSTT'],
    G:    ['WWTTWWWWWWWWWTTW', 'WWTWWWWWWWWWWTTW'],
  };
  const BERTHS = {
    Boat: [[0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]],
    A:    [[0, 0, 0, 0, 90, 84, 16, 0, 0, 0, 21, 0, 0, 0, 0, 0], [0, 0, 0, 0, 90, 84, 16, 0, 0, 0, 21, 0, 0, 0, 0, 0]],
    B:    [[0, 0, 0, 19, 159, 162, 68, 173, 196, 104, 169, 0, 0, 0, 0, 0], [0, 0, 0, 19, 159, 162, 68, 173, 196, 104, 169, 0, 0, 0, 0, 0]],
    C:    [[0, 0, 0, 55, 142, 138, 127, 181, 195, 104, 169, 123, 0, 0, 0, 0], [0, 0, 0, 55, 142, 138, 79, 181, 173, 73, 146, 89, 0, 0, 0, 0]],
    D:    [[0, 0, 0, 0, 143, 92, 0, 0, 0, 0, 0, 0, 0, 150, 0, 27], [0, 0, 0, 0, 143, 92, 0, 0, 0, 0, 0, 0, 0, 150, 0, 27]],
    E:    [[0, 0, 0, 8, 0, 0, 0, 0, 0, 0, 0, 0, 0, 107, 78, 9], [0, 0, 0, 28, 122, 135, 140, 165, 163, 104, 119, 156, 145, 99, 78, 9]],
    F:    [[0, 0, 101, 76, 149, 0, 0, 0, 0, 0, 0, 107, 150, 0, 134, 21], [0, 0, 101, 116, 150, 0, 0, 0, 0, 0, 0, 106, 142, 110, 134, 21]],
    G:    [[0, 0, 111, 79, 0, 0, 0, 0, 0, 0, 0, 0, 0, 168, 125, 0], [0, 0, 111, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 168, 125, 0]],
  };
  // ---- end of what tools/crowd_plan.js writes
  const GATES = { from: 'TW', to: 'FS', for: 'T' };
  const STEWARDS = { F: 35, S: 30, T: 14 };
  const PEOPLE = { F: [175, 144, 6], S: [168, 93, 24], T: [462, 165, 79] };
  return { QUARTERS, BERTHS, GATES, STEWARDS, PEOPLE, DECKS: ['Boat', 'A', 'B', 'C', 'D', 'E', 'F', 'G'] };
});
