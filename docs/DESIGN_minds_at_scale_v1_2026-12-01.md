# Minds at scale: 2,201 people on any night she can have (design v1, with a working scaffold)

Written 2026-12-01 12:05 CST, on Bo's word of the same morning: the target is any sinking, not the 1912 one; the crux is how two thousand people in one hull interact coherently when a full mind for each is unaffordable; the shortcut itself may be a network; start building.

**Status: a scaffold is built and tested in this lane** (`C:\temp\titanic-wt-crowd`, branch `wt/crowd`, nothing committed). It lives outside `core/`, reads a recorded night and never a sim, so no fingerprint, reference or table of the model can move. It follows `docs/BRAINSTORM_the_people_aboard_v1_2026-12-01.md` (in the main checkout).
Tags: [M] measured this session, [R] read, [D] derived, [B] bet.

## 1. What runs today

| File | What |
|---|---|
| `crowd/crowd.js` | the engine: the walking graph on the model's 250 deck slabs; the recorder of a physical night; 2,201 synthetic people; perception, alarm, telling, parties, stewards' rounds, reports to the bridge, the bridge's orders; pivotal decisions through one gate; every event with its cause |
| `tools/crowd_scenarios.js` | physical nights made with the punch-hole tool's own call (`C.addOpening`) on an undamaged ship: holes amidships, aft, to one side, many and large; and the 1912 damage |
| `tools/crowd_run.js` | one night as a table |
| `tools/crowd_tests.js` | twelve rows, each a cause set and a result judged (section 7) |
| `docs/research/experiments/e125_crowd_decision_worth.js` | what one decision is worth, by running the people again with it turned (section 5) |

Five nights, the same 2,201 people (seed 1912), the holes opened ten minutes in [M: `node tools/crowd_run.js <name>`]:

| Night | The ship | First to see water | The bridge first hears | Calls the passengers | Orders abandon | Where berths are sure of danger first |
|---|---|---|---|---|---|---|
| no damage | afloat | never | never | never | never | nobody stirs: 0 events |
| two small holes amidships | lists 9 degrees for a while, floats | engine crew, 0.3 min | 1.3 min (telephone) | 5.1 min | never | amidships 3 min, the ends 5 to 8 |
| three holes aft | settles by the stern, floats; the lights fail | third class on G deck aft, 0.1 min | 1.1 min | 10.0 min | never | aft 2.3 min, forward 15.9 |
| the 1912 damage | founders at 157 min | third class on G deck forward, 0.1 min | 1.2 min | 4.7 min | 11.6 min | forward 2.7 min, aft 8.4 |
| six large holes amidships | founders at 74 min | engine crew, 0.1 min | 1.1 min | 4.1 min | 9.1 min | everyone inside a minute: she heels 21 degrees |

A night of people takes 0.4 to 1.1 seconds on this laptop [M]. Nothing above was told when to happen: the same code, the same people, different holes.

What the scaffold does not have: boats (people stop at the boat deck), rooms finer than a deck's slab, real berths, speech beyond "how alarmed and about where", and any research behind its numbers. Every constant in `P` is a bet.

## 2. The cost problem, stated exactly

Typed people are free: all 2,201, every five seconds, all night, is a second of one core [M]. So "mind LOD" is not about saving arithmetic. The scarce things are model calls:

| Who answers | Time | Money | Can everyone have it? |
|---|---|---|---|
| The law (a table, or 66 weights) | microseconds | none | yes, always |
| A stored table built by Jev offline (KITE's way) | microseconds | paid once, about $11 for half a million situations [D: the brainstorm] | yes |
| Jev, live | about 0.1 s [R: the vendor's figure in the estate's fact sheet] | about a fiftieth of a cent a thousand [R: KITE] | a few hundred a minute |
| A language model, one scene | seconds | cents | a few a minute |
| A language model holding one person's whole night | seconds a turn | a dollar or more a night [B] | a handful |

So the question is which decisions, of which people, at which moments, get the costlier answer, and how nobody can tell where the cheap answers were used.

## 3. Seven principles (the Nanite and DLSS parallels made exact)

1. **One person, authored once.** A person is one record at every level. The levels are *who answers a question about them*, never a cheaper copy of them. (Nanite: one mesh, the engine picks the cluster.)
2. **The unit of detail is a decision, not a person.** A captain doing paperwork needs nothing; a steward nobody is watching, choosing whether to report or to knock on doors, may be the most expensive question of the night.
3. **Two dials, never one.** *What a person decides* binds the world, so its level is set by what hangs on it, is recorded, and must not depend on the camera or the machine. *How it is shown* (words, gesture) is set by who is watching and costs the world nothing. A faster computer may give richer speech; it must never give a different motive.
4. **A scene, not pairs.** Many-to-many is paid for per knot of people who can hear each other, per party, per queue: one shared happening, then each person's own departure from it. The cost is the number of scenes, not the square of the people.
5. **Share the cause, keep the consequences.** One announcement is computed once; who heard it, who trusted it and who had promised to wait are each person's own.
6. **Words are generated late and then kept** (frame generation). The engine keeps typed keyframes: who told whom what, when, and what they took from it. The sentence itself is written only when someone is there to hear it, constrained by the keyframes on both sides, and from then on it is a fact and is never written again (the crew's parts already hold this rule, D102).
7. **The same night on any budget.** Every random draw is keyed to the seed, the person and the purpose, so untouched people draw the same numbers in two nights. Every answer from a costlier mind is recorded with the tick it took effect; a replay uses the record and needs no key.

## 4. How a person works in the scaffold

- **Alarm** A from 0 to 4: uneasy at 1, concerned at 2 (and telling others), sure of danger at 3, has seen water at 4. It rises with what reaches that person and fades over 20 minutes with nothing new, down to whatever the ship herself is still telling them (a slope, the dark).
- **Cues, by code from the recorded night at their own slab:** water there or in the next slab; her slope beyond where she lay; the lights; a teller in earshot (a stranger's word counts 0.7, a crewman's 0.9, one's own people 0.95); a steward's knock; the share of people round them who are going up.
- **Acts have rates, and rates run clocks.** Each act open to a person has a rate per second from the law; a threshold is drawn once (keyed); the act happens when the rate's running total reaches it. So nothing depends on the step, and the engine knows in advance how near each person is to acting.
- **The law is 66 weights written by hand** (`NET` in `crowd/crowd.js`): five inputs, seven named hinges ("alarm over 2", "water here", "ordered", "others going"...), three rates (look, go up, leave without them). The same law in plain words is beside it and a test holds the two equal to the last bit [M]. This is weight-space programming in its plainest form: a textbook rule written into a few units, which the Claude replication found is exactly what such written networks are [R: [cenrax](https://cenrax.github.io/weight-space-programming-claude/)]. Its use here: the hand law and the fitted network are the same object, so a table from Jev can later be fitted *into* it, and a person or a model can still read and edit a hinge.
- **Parties** regroup at their berth before going up, children wait for their adults, and a patience clock decides when someone leaves without the missing.
- **Crew.** An engine-room man who sees water telephones the bridge (60 s, while the lights hold) [B]. A deck hand walks to the bridge. A steward with orders rouses his section door by door; one who has seen water and has no orders chooses: report, or rouse.
- **The bridge** knows only what was reported and what its own inclinometer shows. Its orders have rates that rise with the number of compartments reported wet, whether that number is growing, and her slope; "abandon ship" needs the damage to pass what she was built to float with (any two compartments, or the first four) [R: the scenario cards' own words]. The order then leaves the bridge on foot. It reads no clock, so the same law gave "call at 10 min, never abandon" for three holes aft and "call at 4.7, abandon at 11.6" for the 1912 damage [M].

## 5. Where to spend a costlier mind: measured, and the scaffold's own guess is wrong

The people do not move the ship, so a night's people can be run again over the same recorded night with one decision turned the other way and every other draw unchanged. The people whose fate differs are what that decision was worth. 215 decisions on five nights, each turned and rerun [M: `e125`, about 1 s a rerun]:

| Decision | n | Median worth (people) | Mean | Max | Worth nothing |
|---|---|---|---|---|---|
| the bridge: call the passengers, or hold | 5 | 12 | 235 | 990 | 0 % |
| a steward: report, or rouse | 14 | 4 | 12 | 93 | 0 % |
| a passenger: leave without them, or wait | 194 | 0 | 0.9 | 59 | 83 % |
| the bridge: abandon, or hold | 2 | 0 | 0 | 0 | 100 % (nothing reads that order yet: no boats) |

1,509 changed fates in all. Sending the top tenth of decisions to a costlier mind catches this share of what was at stake:

| Selector | Top 5 % | Top 10 % | Top 25 % |
|---|---|---|---|
| the scaffold's own (how even the odds are, times the log of how many it reaches) | 10 % | 23 % | 25 % |
| the log of how many it reaches, alone | 19 % | 89 % | 90 % |
| by kind alone (bridge, then steward, then passenger) | 79 % | 89 % | 91 % |
| at random | 2 % | 3 % | 21 % |
| perfect | 93 % | 97 % | 100 % |

Read plainly:

- **What a decision is worth is extremely uneven.** A handful of decisions that gate news to many people carry almost everything; most personal choices change nobody else's night. That is why a small budget of costly minds can be enough, and it is the measured case for "mind LOD".
- **My hand-made selector is poor**, worse than sorting by kind. "How even the odds are" misleads: the bridge's call was nearly certain and still the most valuable thing to get right.
- **So the selector should be learned, and the labels are cheap:** one rerun, one second, one label. Ten thousand labels across seeds and nights is three hours of this laptop. The inputs are what the engine already has at the moment of decision (who the person can reach, how many of them are asleep or unaware, whether the bridge already knows, how fast the water is gaining). The bar it must clear is the "by kind" row.
- **The two dials come apart exactly here.** The 194 leave-or-wait choices are worth nothing to the ship and everything to a player standing beside that family. They get words when watched (dial two), not a costlier decision (dial one).

Caveat: these worths are the scaffold's, under its own bets, with no boats. The shape (a few gates, a long tail of nothing) is the finding; the numbers are not.

## 6. The design beyond the scaffold

**The gate.** Every pivotal decision already passes one function (`decide`): the law draws, or a recorded answer is replayed, or a mind is asked within a budget. A test shows a mind that gives the same answers gives the same night [M]. Wiring Jev or the app's language-model transport (`window.titanicMinds`) is a provider behind that function; nothing else changes.

**Asking ahead.** A mind's answer takes real seconds. Because each clock's threshold is known in advance, the engine can see a decision coming (its running total at, say, 70 % of the threshold) and ask early, so the answer is there when the moment arrives. Where it is not, the person hesitates for that long, in the fiction, and the tick is recorded.

**Scenes.** One call to a language model resolves a knot: the typed facts of everyone in earshot go in; typed turns come out (who says what kind of thing to whom, who agrees), then words if anyone is listening. Bystanders hear by the engine's own rules. A proposal nobody listed is accepted only if it is built from listed acts and the engine can check it.

**Walking in mid-conversation.** When the player reaches a group, the model is given the keyframes since the group formed and writes the last half-minute so that it arrives at the present state, then goes on live. Nothing it writes can change a keyframe already bound.

**The officers.** Their options must be wider than what was done in 1912: sound the ship, send a man, close or raise doors, pumps, counter-flood, slow or stop her, wireless, rockets, uncover, muster by station, the rule at the boats, abandon. Each is a rate from what the bridge knows, and each real order goes out through the watch's logged order path. The 1912 night fits the *style* (how much evidence these men wanted before each step), as one check among design knowledge and practice; it is never a list of what may be chosen. Through the gate, a costlier mind can be given the bridge with exactly the reports it has.

**Jev's table and the network.** As the brainstorm says: Jev fills a table of situations offline; a stronger model corrects effects on paired cases; the 66 weights are refitted to it, and grown only if a held-out test says the bigger law is better.

## 7. The tests that hold "not scripted" [M: `node tools/crowd_tests.js`, 30 s, all pass]

| Row | Result |
|---|---|
| the law as weights equals the law in words | 2,040 states, difference 0 |
| recording the night leaves the model as it was | the same hash with and without |
| no damage | 0 events, 1,725 still asleep |
| a night is its seed | the same twice; another seed, another night |
| one place each; nobody outruns the ways | 2,201 people, 2,881 ticks; shortest move 15 s |
| replay from recorded decisions; a mind giving the same answers | the same fingerprint, 52 decisions |
| the leak test: a second hole forward, 25 minutes after holes aft | nothing changes before the recorded nights differ; the first change is a third-class passenger on G deck forward seeing the water, 0.1 min after it opened; all 349 changed events trace back to something perceived |
| translation: the same holes 15 minutes later | 12,455 of 12,455 events found again, each 900 s later |
| the code names no hour | no touch, no founder time, no record in the source |
| the news starts where the water is | holes aft: aft 2.3 min, forward 15.9; holes forward: forward 2.7, aft 8.4 |

## 8. Next, in order

1. **The boats.** Join the people to `core/readers/people.js`'s boat handling, so reaching the deck in time means something and "abandon ship" is worth more than nothing.
2. **The selector, learned:** ten thousand labelled decisions, a small network against the "by kind" bar.
3. **The ground at room level** (`roomnet.js`, `places.js`), with stairs where they are, so a flooded passage can strand a corridor.
4. **The officers' wider options**, through the logged order path, on a watch.
5. **A provider behind the gate:** the app's language-model transport first (it exists), Jev when it is wired.
6. **The page:** people as marks on the damage diagram; a person's own account ("as she knew it"); figures in the walk.
7. **Research notes** to replace the bets: who slept where, how people respond and move, how officers of the time decided.

Landing it in `core/readers/` is a later step with its own cost: the kept set's tables carry a hash of every file there.

## 9. Not known, and one thing found

- **Jev is not wired on this machine** as far as a session can see: none of `TYPESAFE_API_KEY`, `JEV_API_KEY`, `JEV_BASE_URL`, `JEV_CONFIG` is set at process, user or machine scope [M: names only]. Nothing here needs it yet.
- Every rate and weight is a bet; the population is synthetic; the worths in section 5 will move when the boats come in.
- The model heels 9 degrees for half an hour from two 0.1 m2 holes in one side of boiler rooms 3 and 2, then rights herself [M]. The people take that slope at its word and it wakes the whole ship. Whether the heel is right is the physics lane's question.
