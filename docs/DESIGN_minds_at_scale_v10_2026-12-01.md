# Minds at scale, v10: the night's Jacobian

Written 2026-12-01, about 19:30 CST, on the home PC, on Bo's word to proceed. It adds to v1 to v9.

**New in the lane with this note:** `e139` (the night's Jacobian on three nights, the dice beside it, and the one decision that
is a time) and `e139b` (that decision in quarter seconds). No engine file changes. `tools/crowd_personas.js` gains
`orders1912(delay)`. 38 test rows, all passing [M].
Tags: [M] measured this session, [R] read, [D] derived, [B] bet.

## 1. What was measured

A matrix for each night: one column for every pivotal decision, turned the other way on the same dice; one row for each of the
2,201 people; an entry is the change in "left her in a boat" (+1, -1, 0). Its singular values say in how many independent ways
the night's decisions can move its people.

| | The 1912 damage, punched | Six large holes | The 1912 watch |
|---|---|---|---|
| Pivotal decisions, each turned once | 118 | 224 | 101 |
| Columns that move nobody | 43 | 189 | 64 |
| Fates moved, summed over all columns | 632 | 550 | 324 |
| Columns holding 90 % of that | 29 | 10 | 16 |
| Independent directions holding 90 % | 10 | 4 | 8 |
| Participation ratio (how many directions carry it, weighing each by its size) | 3.9 | 2.9 | 2.8 |
| The largest column | a steward's first report, 190 | the bridge: to the boats, 200 | the bridge: to the boats, 185 |
| One redraw of the passengers' dice moves | 212 to 259 | 293 to 319 | 139 to 156 |

By kind, on the 1912 watch: the bridge's order to the boats is 57 % of everything that moved (185 fates, 179 fewer leave when it
is held once); 76 women's "board or stay with him" together are 18 %; 20 passengers' "leave without them" together are 6 %.

## 2. What it says

- **A night is worth about three or four live minds.** That is the participation ratio on all three nights, and it does not
  grow with the number of decisions: the fast night has twice the decisions and fewer directions.
- **Where they sit:** the bridge's two orders to the people (call, to the boats), and the first stewards to report. Those few
  columns are the large singular values. The rest of the 100 to 200 decisions are a long tail of ones and twos.
- **"Moved" and "net" are different things, and only the bridge has net.** A steward's first report moves 190 people and
  changes the number who leave by 12: it changes who, not how many. The bridge's order to the boats, held once, changes how
  many by 126 and 179. One redraw of the passengers' dice moves as many people as the largest decision does. So a mind is
  worth paying for where its decision has a net, and the dice already cover the rest.
- **This agrees with e126 and e131** (spine and crowd), now as one number for each night in place of a list of cases.

## 3. The decision that is a time [M: `e139` part 3, `e139b`]

The 1912 orders from the people's bridge, with only the delay of the first order changed. Each row lives the watch again.

| Her head to port, after the lookout's call | What the ice did | The ship | Lost |
|---|---|---|---|
| 0 s, 5 s | clear by 57 m, 30 m | afloat | 0 |
| 10 s to 19 s | holed aft of the bow, 0.05 to 0.88 m2 | afloat six hours on (18 s and 19 s; four hours on for the others) | 0 |
| 19.5 s | 0.87 m2, No. 3 hold and aft | breaks at 265.7 min | 1,158 |
| 20 s to 21.5 s | 0.98 to 1.21 m2, from the forepeak or No. 1 hold | breaks at 107 to 164 min | 1,161 to 1,213 |
| 22 s to 36 s | stem into the ice, bow crushed 4 to 22 m | afloat | 0 |

- **In this model she is lost only if the order comes between about 19.5 and 21.5 s after the call: a window two seconds wide.**
  `core/night.js` says the 1912 timing was near the worst; this is how narrow the worst is.
- **This one column is larger than the whole matrix of section 1.** Outside the window nobody is lost: 1,213 lives, and on
  most rows all 988 boat fates, since no boat is ordered. All 101 decisions of the people on the 1912 watch, summed, move 324
  fates, and the largest of them 179 lives.
- So the order of worth is: the wheel and the engines, then the bridge's orders to the people, then the stewards' first acts,
  then everyone else. A budget of live minds should be spent in that order.
- A caution on reading it: the model's ice is one berg of one shape at one place. The window's width is this geometry's, and
  the physics lane's note calls the encounter a knife edge (e14, e17). It is a finding about the model, shown through the
  people's bridge, not a claim about the night.

## 4. On Bo's remark: a starship

Nothing in the method names a liner. What it needs from any vessel is four things, and each is already a seam here:

1. **A physical model that can be stepped and asked what a place is like** (here: water, slope, light, the engines' beat). On a
   starship: pressure, air, gravity, power, heat, by compartment.
2. **A recorder that turns that into what a person in a place can perceive,** a row at a time (`X.recorder`).
3. **Seats with typed views and typed orders,** asked only when their view changes, answering with standing orders
   (`bridge()`, `opts.bridgeMind`, the conn).
4. **A port through which orders reach the vessel's own log,** so a night is its seed and its log (`opts.port`).

The crowd's law, the claims that pass from mouth to mouth, the question ladder and this Jacobian do not know what the vessel
is. What would have to be made again is the ground (her decks), the cues, and the roles. The finding most likely to carry over
is the one above: a few seats hold nearly all the consequence, and the scarce thing is their time to answer.

## 5. What is not right yet

- One seed, one population, on each night. The singular values of another seed will differ in the tail; the head is the claim.
- A column is a decision turned once, not a derivative: turning it changes which later decisions arise.
- The fate is one bit (left in a boat). Time of waking, of reaching the deck, or of death are other matrices, not measured.
- The dice's net was not printed. On the two population seeds the tests run, 965 and 971 leave on the 1912 damage.
- "Afloat four hours on" in `e139` part 3 is where the recording ends. `e139b` ran six hours and found one row (19.5 s) that
  breaks at 265.7 min, so a four-hour row is not a finding that she floats.

## 6. Next

1. **The lookout and the officer of the watch as seats** (v9 section 4). The window above makes the time from sighting to order
   the most valuable thing in the night; today it is one number in a stand-in.
2. **More of the ship's orders through the port:** the watertight doors and the pumps.
3. **Asking as an event,** then a feed of lines near a chosen person.
4. **Soundings that carry depth,** and the bridge's rates against the record (the boats at 45 min).
5. **The page.**
