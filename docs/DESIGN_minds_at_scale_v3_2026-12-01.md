# Minds at scale, v3: what the night hangs on. Three small experiments and the architecture they point to

Written 2026-12-01 13:20 CST, on Bo's word of 13:08: think at the level of the architecture, and use small, fast experiments to find the direction before building further. It adds to v1 and v2, which stay as written.

**New in this lane since v2:** three experiments (`e126`, `e127`, `e128`), the seat view, and switches in the engine that take one mechanism away. The 16 test rows still pass and the night's fingerprint is unchanged by the additions [M].
Tags: [M] measured this session, [R] read, [D] derived, [B] bet.

## 1. The finding in one paragraph

A night aboard is carried by a **spine**: the few people and channels that take what someone has seen to those who can give orders, and take the orders back out. Everything else is a **crowd** that obeys the law of large numbers over a few hundred kinds of situation. Redrawing the chances of all 1,316 passengers moves the ship-wide timing by about a minute at most; redrawing the bridge's three clocks moves it by minutes [M]. Silencing the telephones from the machinery spaces changes 1,807 of 2,201 fates on one night; taking away crowd fright or stair queues changes none [M]. So the costly minds, the research and the modelling care belong on a few dozen seats, and the crowd needs a table, not minds. That is the shortcut, and it is measured, not assumed.

## 2. Whose dice? [M: `e126`, 12 redraws a group, the same people and the same recorded night]

Spread (standard deviation) of each ship-wide number when only one group's chances are redrawn:

| Night | Measure | Mean | Passengers only (1,316) | Stewards only (494) | Other crew only (383) | The bridge only |
|---|---|---|---|---|---|---|
| holes aft | the bridge calls the passengers (min) | 9.5 | 0.0 | 0.5 | 0.0 | 2.8 |
| holes aft | half the passengers hold the order (min) | 18.5 | 1.2 | 0.6 | 0.1 | 3.0 |
| one hole to port | the bridge calls (min) | 21.1 | 0.0 | 0.0 | 0.0 | 12.0 |
| one hole to port | passengers on the boat deck at 30 min | 922 | 69 | 33 | 33 | 492 |
| the 1912 damage | half the passengers hold the order (min) | 8.1 | 0.1 | 0.1 | 0.2 | 1.6 |

This is the micro-to-macro passage Bo described: one passenger's choice is chance; thirteen hundred of them are a curve. Where a quantity rests on thousands of independent draws it is nearly certain; where it rests on one man's clock it is not. **Fidelity is owed where the count is one.**

Twelve redraws is a small sample (each spread is good to about a fifth of itself), and "everyone redrawn" came out larger than the bridge alone, so the groups also interact. The ordering of the columns is not in doubt.

## 3. How many situations? [M: `e127`, six damages, three sets of people each]

Each time a person chooses, their situation is cut to a key. Asked once for a key, a mind's answer (a distribution) serves everyone who ever stands in it; each person then draws their own act.

| Key | What it holds | Distinct in 18 nights (147,000 choices) | A damage never seen: choices already covered |
|---|---|---|---|
| coarse | who, which decks, how alarmed, how near the known water, the order, their own people | 853, nearly flat by the end (15 new in the last four nights) | 91 to 99.8 % |
| fine | the same, and: water here, removes, child, the crowd round them, her slope, the dark, what they are doing | 12,981, still growing | 3 to 75 % |

So the cost of a costly mind for the whole crowd is the number of distinct situations, not of people or minutes: under a thousand at the coarse cut, once, for any damage. At the fine cut answers do not carry over to a new kind of night (holes aft in the dark: 3 %).

The design this forces is a **key that backs off and splits**: look up the fine key; if it has never been met, fall back to the coarse one. Split a coarse key into finer ones only where a mind, asked about several of its members, answers differently. The table then grows exactly where distinctions matter and nowhere else, which is the measured form of "which differences between two lives can be forgotten".

## 4. Which mechanisms carry it? [M: `e128`, one taken away, the same dice; fates changed of 2,201]

| Taken away | Holes aft | One hole to port | The 1912 damage |
|---|---|---|---|
| the telephones from the machinery spaces | 46 | **1,807** | 42 |
| stewards never report, always rouse | **1,154** | 0 | 8 |
| stewards always report first | 210 | 0 | 14 |
| where: far water alarms as much as near | 140 | 398 | 10 |
| parties: everyone alone | 325 | 88 | 33 |
| dressing: no delay before going up | 251 | 269 | 226 |
| trust: every mouth believed alike | 178 | 22 | 4 |
| curiosity: hardly anyone goes to look | 2 | 158 | 67 |
| the crowd: nobody moved by others going | 88 | 86 | 27 |
| talk twice as slow / twice as fast | 55 / 35 | 87 / 104 | 11 / 5 |
| mood: only facts pass, no fright | **0** | **0** | **0** |
| queues: stairs and decks of any width | **0** | **1** | **0** |

- **What carries the night is how news reaches authority and how orders leave it:** the lines, who is at each end, what a crewman does first. Which channel matters depends on where the water is, which is exactly why it cannot be scripted.
- **Second: the things that make people individuals in space:** their own party, how near the water is to them.
- **Not load-bearing here:** fright passing without facts, and congestion. Under this engine's guesses about stair width, at least; with boats and real stairs the queues may come back.

## 5. The architecture these point to

1. **Three things flow on one graph of the ship.** Water (kept; flows by head through openings). People (kept; flow by intent along ways). News (copied, not kept; flows by contact, weakening). The water reshapes the graph, the news moves the people, and the people carry the news. The flooding core already is the first; the scaffold is the other two.
2. **The skeleton is the truth; everything else is a rendering of it.** The skeleton is the typed events with their causes, the same everywhere whether watched or not. Words, faces and small motions are drawn late from the skeleton where someone is looking, and kept once drawn.
3. **The seat.** A person is a seat: everything lasting about them (place, claims, promises, duty) lives there. A mind is whatever answers the seat's question from the seat's view: the law, a stored table, Jev, a language model, or the player. Minds keep nothing between questions. So any mind can take over any seat at any tick and nothing shows; the same test that catches an information leak catches a mind that knows too much. Built today as `seatView`, `seatText`, `bridgeView`, and printed as the request a mind would get by `node tools/crowd_seat.js` (nothing is sent).
4. **Spine and crowd.** Spine seats (the bridge's men, whoever stands at a line's end, messengers, stewards at a choice, the named figures) are few, and each may have a costlier mind. Crowd seats answer from the table of section 3. The boundary is not a list: a seat is on the spine while what it decides gates many others through few parallel channels, which the engine can count.
5. **Worth is measured, then learned.** One rerun with one decision turned is one label (v1, v2). Sections 2 to 4 say the labels will be predictable from structure; a small network is the fallback if they are not.
6. **The crowd is a reaction network, and that mathematics is already written.** People in states, acts with rates, clocks that fire when a rate's running total passes a keyed threshold: this is exact stochastic simulation as chemists do it, and it brings its tools with it: the passage to smooth equations for large counts, hybrid methods that keep individuals only where counts are small, sensitivity by coupled reruns with common random numbers [B: named from memory; Gillespie, Kurtz, Anderson]. It is the rigorous form of "from the quantum to the Newtonian" and the route to twenty thousand people, not needed for two.

## 6. Jev, corrected

Bo recalled Jev already wired here for the lookout. What is on this laptop [M]: Jev appears in this repository's brainstorms and backlog only (`docs/BRAINSTORM_byok_living_crew_v1_2026-11-23.md` has the lookout and the AI officers as a design, with the request's shape); no file under `app/`, `site/`, `core/` or `tools/`, on any local or remote-tracking branch, calls it; the same for `C:\fathom`, `C:\code\subsim` and the Titanic backups folder. What is built with a key is the language-model "ask the bridge" and the Deepgram voice. If the lookout was built, it is on another machine or in a tree not on this one.

It fits the seat exactly, and cheaply: a seat's view is the state; the acts open to it are a choice's options; the answer is a distribution to draw from. `tools/crowd_seat.js` prints that request for a steward, a passenger and the bridge. Section 3 bounds the bill: under a thousand questions covers the crowd; the spine asks a few dozen a night.

## 7. The next small experiments, in order of what they would settle

| # | Experiment | Settles | Needs |
|---|---|---|---|
| 1 | **The swap.** Hand a random twentieth of the seats, mid-night, to a second mind that returns the law's own answers; then to one that differs slightly | that minds are truly interchangeable at the seat, and how far a small difference in a crowd seat spreads against one in a spine seat | nothing |
| 2 | **Redundancy.** One, two, four, eight parallel channels to the bridge and out of it | whether worth falls as one over the number of channels, so that the selector can be a count and not a network | nothing |
| 3 | **Counts against people.** One deck advanced as numbers by the rumour equation, beside the same deck as individuals | where the smooth law holds and where it breaks (parties? messengers?) | nothing |
| 4 | **The captain's test.** Give the bridge's seat, minute by minute, exactly what the 1912 bridge had been told (the reports reader has it), and ask a mind what it orders | whether a persona's style can be fitted on the one night on record and then trusted on others | a key |
| 5 | **Does the key split?** Ask a mind about ten members of one coarse situation | where the table must grow | a key |
| 6 | **The name test.** The same seat views with and without the ship's name | how much a model's hindsight leaks into its judgement | a key |
| 7 | **Eyes.** A rendered view from a person's eye height, read by a vision model, against the engine's own sightline | whether "saw the water" and "saw the boat go" are right | a key, the walk view |

Experiments 1 to 3 can be run now and each is an afternoon.

## 8. What this changes in the recommended paths (v2, section 8)

- **Seats and the bridge's wider options move up to first**, with the boats: sections 2 and 4 say that is where the night is decided.
- **The channels deserve the research first:** the telephones and who answered them, the stewards' standing orders, how an order left the bridge. Not crowd pressure on the stairs.
- **The crowd's table before any network:** the coarse key with back-off is enough to start, and it tells where to refine.
- **Mood can stay out; queues can stay simple** until the boats or real stairs say otherwise.

## 9. Caveats

- Every number here is this scaffold's, under its own guesses, without boats. The pattern (a spine and a crowd) is what the three experiments agree on; no single figure should be quoted as a fact about the ship.
- The key's features were chosen by hand. A different cut would give different counts; the hundredfold gap between coarse and fine would remain.
- Taking a mechanism away is a blunt test: "mood changes nothing" means it changes nothing beside facts that travel as fast, not that fright is unreal.
