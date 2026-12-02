# Minds at scale, v4: a network or plain code, measured; and the boats joined

Written 2026-12-01 15:10 CST, on Bo's question of about 13:20: would a small neural network (trained, or written by hand) be useful against a coded algorithm, and then go on to whatever is best next. It adds to v1 to v3, which stay as written; where it corrects them it says so.

**New in this lane since v3:** the boats (the people now leave her, one by one, through the boats reader's own handling); a hook that lets any mind stand in for the passengers' law; four experiments (`e129` to `e132`); 22 test rows, all passing [M].
Tags: [M] measured this session, [R] read, [D] derived, [B] bet.

## 1. The answer in one paragraph

A small network earns exactly one place so far, and it is not the one I expected. **As the crowd's decision law, distilled from a costlier teacher, a 111-weight network asked 100 to 300 questions reproduces the teacher's night on a damage it never saw three to twelve times more closely than a table asked 370 to 2,600** [M, `e132`]. **As the selector of where to spend costly minds it loses to three numbers** [M, `e130`]. A network written by hand is a formula in another notation: worth having as the container a fit can later refill, worth nothing as intelligence. Everything else (water, walking, who can hear whom, the claims, the boats, the bridge's bookkeeping) is plain code and should stay so. C or C++ is a question of throughput, not of method, and throughput is not yet the constraint: a night of 2,201 people is about one second in JavaScript [M].

## 2. Where each kind of machinery belongs

| Job | Best form | Evidence |
|---|---|---|
| Water, pose, lights | the core, as it is | not in question |
| Walking, ways shut by water, queues | shortest-time fields on the graph, in code | exact, cached, 0 fates hang on queue width [M, `e128`] |
| What passes between people | the claim (subject, sure, removes, origin), in code | 5 test rows hold it |
| The boats' handling | the boats reader's own step, fed real people | section 4 |
| **The crowd's law** (look, go up, leave without them: three rates) | **a small fitted network over the seat's raw cues**, with the hand-written law as its start and its fallback | `e132`, section 3 |
| The selector: which decisions get a costly mind | a lookup by kind of decision (three numbers), later by seat | `e130`, section 3 |
| The spine's decisions (the bridge, a steward at a choice) | a costly mind per decision (Jev, a language model, the player), the law as fallback | 125 to 332 people moved by one of them [M, `e131`] |
| Words | rule-made sentences; a language model where someone is listening | v2 |
| "Could they see it?" | geometry in code; a vision model to audit it offline | not started |

The rule behind the table: **a network is a distillate.** It earns a place only where there is a teacher too costly to ask live, inputs too many or too continuous for a table to cover, and a need for the answer offline, at once and replayable. Without a teacher there is nothing to distil and the hand-written law is the whole of it.

## 3. The two measurements

### The crowd's law [M: `e132`]

The engine's own law stood in for a costly teacher. Each student questioned it a set number of times on five damages, then sat in every passenger's seat for a whole night on a sixth, with the same dice and the boats. Fates changed of 2,201 against the teacher's own night:

| Student | Questions | 1912 damage | Holes aft | One hole to port | Error in a rate |
|---|---|---|---|---|---|
| (the teacher itself, passengers' dice redrawn) | | 809 | 539 | 410 | 0 |
| coarse table, one question a situation | 372 to 426 | 426 | 367 | 282 | a factor of 1.6 to 2 |
| fine table, backing off to coarse | 2,258 to 2,639 | 454 | 356 | 262 | 1.6 to 2.2 |
| formula, linear in the five cues (18 numbers) | 300 | 193 | 216 | 198 | 1.2 to 1.4 |
| network, 5-12-3 (111 weights) | 100 | 97 | 31 | 105 | 1.07 to 1.2 |
| network | 300 | 91 | 35 | 48 | 1.05 to 1.13 |
| network | 3,000 | 81 | 14 | 28 | 1.04 to 1.09 |

- **Every student is under the dice.** Redrawing the passengers' own chances changes more fates than any of them. To one person's night, none can be told from the teacher. This is v3's law of large numbers again.
- **The tables do not improve with more questions.** A finer key is met less often on a new damage (v3: 3 to 75 % covered), so it falls back to the coarse answer. A table is as good as its hand-chosen key and no better.
- **The linear formula tipped the spine.** At 100 and at 3,000 questions it had 1,001 people abandon a ship that floats (holes aft): its passengers moved a little differently, one more compartment was reported, and the bridge's count crossed its line. Its error in a rate was the same as on the budgets where nothing happened. **So a stand-in mind is judged by the night it produces, never by its error on questions.** The harness for that now exists.
- **Correction to v3**, which said "the crowd gets a table before any network". On this evidence the crowd's law should be a small smooth function of the raw cues, with the table's categorical cut (who, where, the order, their party) as inputs to it and not as a key.

The weakness of this test is plain: the teacher is my own smooth law, which a small network is the right shape to copy. A real teacher (Jev over a whole seat view) may be lumpier, which favours tables or trees. What is settled is the method and the yardstick; which student wins must be re-run when there is a real teacher.

### The selector [M: `e130`, rescored]

374 decisions turned and rerun on six damages and three populations (without the boats); each ranker scored on damages it never saw, each damage ranked on its own:

| Ranker | Rank correlation | Top 2 % | Top 5 % | Top 10 % | Top 20 % |
|---|---|---|---|---|---|
| by kind of decision (3 numbers) | 0.78 | 31 % | 34 % | 92 % | 96 % |
| kind × log(1 + reach) | 0.41 | 36 % | 39 % | 91 % | 97 % |
| linear (12 weights) | 0.41 | 35 % | 39 % | 92 % | 97 % |
| network (105 weights) | 0.40 | 23 % | 25 % | 90 % | 97 % |
| at random | 0.00 | 3 % | 4 % | 10 % | 20 % |
| the answer itself | 1.00 | 41 % | 43 % | 96 % | 98 % |

Three numbers are within four points of the best possible at the top tenth; the network is behind them at every cut. **The selector is a lookup.**

**Correction to commit `b99e5ed`,** whose message says the network led inside the top 2 % (54 % against 2 %). That was a fault in my scoring: scores from different held-out damages were pooled into one ranking, and a leave-one-out mean is highest for the damage whose own decisions are worth least. I first took it for a tie-break fault, tested that, and was wrong; the pooled ranking was the cause [D, from the script; the rescored table is the evidence].

### Redundancy [M: `e129`]

One messenger fewer out of K. On two nights what one is worth falls about as 1/K (holes aft: mean × K of 404 to 621; four holes amidships: 75, 76, 76, then 2). On the third it is a threshold: one hole to port gives 466 with one messenger, then 8 and 1,698 with two, then about 7 each with four. So "how many parallel channels" is a useful count but not a law; the selector should keep the kind and add the count, and the knife-edges are found only by rerunning.

## 4. The boats [M]

**How they are joined.** The boats reader (`core/readers/people.js`) counts places and minutes and names nobody. Its own step now runs inside the people's night, unchanged, with nobody in its pools but the people standing in line on each quarter of the boat deck. Whoever its counts take are the people at the head of those lines. Its two orders come from the people's bridge (uncover on the call to the passengers; load on the order to abandon), and it is never told of a touch. The one thing it had from a fit to 1912, a person coming forward as her trim grows, is replaced by each person's own evidence (`boardRate`: her slope as they feel it, water they saw themselves, a boat already gone from where they stand, the dark).

**What comes out, nobody having written it:**

| Night | She | To the boats | First / last boat away | Leave in boats | Women | Children | Men passengers | Crew |
|---|---|---|---|---|---|---|---|---|
| no damage; two small holes; holes aft; one hole to port | floats | never | none | 0 | | | | |
| four holes amidships | floats | 9.1 min | 17.5 / 148 | 864 | 336 of 532 | 242 of 279 | 94 of 505 | 192 of 885 |
| the 1912 damage | founders 157 | 11.6 | 19.7 / 93 | 965 | 462 | 275 | 68 | 160 |
| six large holes | founders 74 | 9.1 | 17.2 / 73 | 790 | 362 | 249 | 39 | 140 |

- On the 1912 damage the port boats ("women and children only") go at 15 to 40 of 65 while the starboard ones ("first") go full with men and crew in them. That is the rule working on who is standing there.
- 25 women of 83 asked stay with their men. A man turned back to port tries the other side.
- Four holes amidships: the bridge orders the boats and 864 leave a ship that then floats. Its count of reported compartments crossed its line; the hull did not.
- With every boat under "fill her" all 1,178 places are taken on the 1912 damage; under "only" on both sides, 790 [M, `e131`].

**Tests (5 new rows; a sixth holds the law's hook).** Everyone ends in exactly one place and each boat holds exactly the people put in it, on three nights. Nobody boards before the order or from anywhere but the boat deck. With no order to the boats the night is the night without boats, event for event. With the boats off the engine is the engine before them, to the fingerprint on five nights [M, checked once, not a row]. Holding the order back once costs 126 lives on the fastest night. The rule decides who.

**Stand-ins, named.** The two loading parties are the reader's and are not people of this engine. The hands uncover every boat at the reader's pace whoever is there. Anyone on the boat deck knows which quarters still have boats.

## 5. What a decision is worth now, in lives [M: `e131`, 161 reruns on the three nights with boats]

| Decision | n | People for whom "left in a boat" changes: median | Max | Net lives: mean | Range |
|---|---|---|---|---|---|
| the bridge: to the boats | 3 | 200 | 332 | −35 | −126 to +19 |
| the bridge: call the passengers | 3 | 77 | 128 | −29 | −82 to +31 |
| a steward: report or rouse | 5 | 34 | 190 | +7 | −1 to +17 |
| a woman: board or stay with him | 75 | 1 | 41 | −2.5 | −40 to +11 |
| a passenger: leave without them | 75 | 0 | 8 | 0.0 | −1 to +2 |

Before the boats the order to abandon measured as worth nothing. The spine-and-crowd pattern holds and is now priced in lives. One mechanism away, net lives on the fastest night: the telephones dead −790 (nobody leaves: the bridge never learns enough to order it); her slope persuading nobody −79; a boat gone persuading nobody −123; everyone alone −133; fright without facts 0; queues 0.

## 6. C or C++

Not now, and not for this reason. A night of people is 1.0 to 1.2 s for three hours of ship's time: about four million person-ticks a second in plain JavaScript, typed arrays, integer hashing [M]. A port would be mechanical and, by the repository's own rule, must change nothing. It becomes worth doing for a search over orders (ten thousand nights), ten times the people, or a phone at full pace. Two changes of method would buy more first: wake a person only when something reaches them (most are asleep, waiting or done at any tick), and advance crowd seats as counts where v3's experiment 3 says the smooth law holds.

## 7. Recommended next, in order

1. **Named seats and a wider bridge** (was first with the boats in v3; the boats are done). The largest effects measured are three bridge decisions. The bridge's seat needs more options than three orders (send a man to sound her, ask the engine room, the rule at the boats, a side to load from), each a typed act.
2. **The time scale.** The scaffold's bridge orders the boats 9 to 12 minutes after the holes and every boat is away by 93 minutes on the 1912 damage; the record has 45 and 145. Nothing here is fitted, and it should not be until item 1 gives the bridge something to deliberate with. The captain's test (v3, experiment 4; needs a key) is the right instrument.
3. **Show it in the page:** people as marks coloured by what they hold, the boats filling. No key needed.
4. **The first real teacher.** With a Jev key: ask about 300 seat views, fit the network, run `e132` again with Jev as the teacher, and run the name test. Under a cent at the price in the brainstorm [D].
5. **The swap and counts against people** (v3's experiments 1 and 3), both keyless.

## 8. Caveats

- Every rate is a bet and the population is invented (279 children against the record's far fewer; no barrier or habit keeps third class below). The share of third class who leave in boats here (455 of 706 on the 1912 damage) is the scaffold's, not the night's.
- `e131`'s bridge rows are three decisions each. The ordering of kinds is solid; the means are not.
- "The telephones dead" also leaves the engine-room men not walking up to say so. It measures the channel as the scaffold has it.
- "Twice as ready at the boats" costs 100 lives on the fastest night and saves 126 on another. I have not traced why; it may be the officer's rule lowering a boat early when nobody is waiting.
- `e132`'s teacher is the engine's own law (section 3).
