# Minds at scale, v2: the packet, the tiers with and without a key, and which paths to take

Written 2026-12-01 12:50 CST. It adds to `DESIGN_minds_at_scale_v1_2026-12-01.md`, which stays as written. It answers Bo's questions of 12:27: what "respond" means with and without an AI key; how crowds were done before language models; what the smallest thing is that one person passes to another; how one rule can hold from two people to two thousand; how to mix the cheap and the costly within a budget; and which paths to go down.

**Built since v1, in this lane** (`C:\temp\titanic-wt-crowd`, branch `wt/crowd`): the packet (typed claims in place of an alarm number and a bitmask), words made by rule with no key, a tool that follows one piece of news through the ship, and four more test rows (16 in all, passing).
Tags: [M] measured this session, [R] read, [D] derived, [B] bet or from memory.

## 1. What "respond" means, tier by tier

Everything a person does is a typed act with a typed cause. Words are a rendering of it. So the night is complete with no key at all, and a key changes how it sounds before it changes what happens.

| You have | What is simulated | What you see and hear |
|---|---|---|
| **No key** | everything: all 2,201 people perceive, tell, wake, regroup, flee; the crew report and rouse; the bridge decides. About one second of computing a night [M] | marks moving on the ship; each person's state and why; sentences made by rule from the claim itself ("Water in the after tunnel, sir. I have seen it."), built today [M] |
| **A Jev key** | the same night. In addition: what the player says in free words is read into a typed act; and, if switched on, the few decisions that gate news to many are judged by Jev instead of drawn from the law | the same |
| **A language-model key** | the same night. In addition: the words of whoever the player stops and speaks to; a knot of people overheard; now and then a proposal nobody listed, checked by the simulator before it counts; and, if switched on, a named man (the captain, the designer) deciding with exactly what has reached him | speech in the person's own voice, marked as imagined, kept once said |

Two switches keep this honest:

- **"Minds may decide"**, off by default. Off: a key changes words only, and the night with a key is the night without one, to the bit. On: the recorded answers are part of the night, so it still replays without the key.
- **A budget** (calls a minute, by tier). The selector of section 6 spends it.

## 2. How it was done before language models

All from memory [B]; none re-read today.

| Lineage | The idea | What is taken here |
|---|---|---|
| The Sims (2000) | people have a few needs; objects and other people advertise what they offer; a conversation is a typed exchange (joke, flirt, insult) whose outcome is drawn from the two people's states; the gibberish is only sound | acts with rates from state; speech as typed acts first |
| SimCity; cellular crowds | most people are a count in a cell until something needs them | the slab's counts (who is awake, telling, going up) are the crowd |
| Boids (Reynolds 1987); social force (Helbing 1995, 2000); floor-field automata; ship evacuation codes (maritimeEXODUS, AENEAS) | bodies avoid, follow and jam; exits have flow limits; response time is a drawn delay | ways with capacities and queues, not body physics: enough for decks and stairs |
| Rumour and epidemic models (Daley and Kendall 1965); threshold models (Granovetter 1978) | news spreads by contact at a rate; people act when enough of those round them have | the hearing rate; "the share going up" as a cue |
| Gossip protocols in networks (Demers 1987) | each node pulls from a neighbour and keeps the newer; everyone converges without a centre | section 3: the same, with trust and decay |
| Façade (2005), Prom Week ("social physics"), Versu | social acts as rules over relationships; shared activities that offer moves | pivotal decisions; scenes |
| Left 4 Dead's director (2008) | one controller spends a fixed budget of intensity where the player will feel it | section 6: the same, for costly minds |

The cheap baseline is therefore not a fallback bolted on. It *is* the simulation. Jev and a language model are instruments laid over a few of its points.

## 3. The packet: the least that can pass between two people

**A claim** [built: `crowd/crowd.js`, `NS`, `learn`, `merge`, `alarmOf`]:

| Field | Meaning |
|---|---|
| subject | one of a closed list: "water in compartment z" (16 of them), "the bridge orders everyone up", "the bridge orders abandon" |
| sure | 0 to 1 |
| removes | how many mouths it has passed through; 0 is "I saw it" |
| origin, when, where | who first saw it, at what time, in which slab |

A person keeps the best claim they hold on each subject. That table is what they know; nothing else about the ship is theirs.

**The exchange is a pull.** When someone in earshot is telling, a listener takes that person's claims, each multiplied by trust (a crewman 0.9, one's own people 0.95, a stranger 0.7; an order from a crewman 0.95) and one remove further off, and keeps each only if surer than what they hold. Two people facing each other each pull from the other, so talk is two-way without a special case. The network analogy holds this far: it is distance-vector routing by gossip, with "sure" as the metric and "removes" as the hop count.

Where it stops being a router, and must:

- **Trust depends on who speaks to whom.** A router believes any neighbour.
- **The same words weigh differently by where the hearer stands.** Water in the after tunnel is alarm 3.15 to someone berthed over it and 1.98 to someone eleven compartments off, from the same steward [M: a test row].
- **Facts and mood travel separately.** A frightened person with no facts can make you concerned and never sure.
- **Two-way acts bind.** Ask and answer, order and acknowledgement, promise and release are pairs; a promise is a second kind of packet (who, to whom, what, until what) that sits in both people and changes later choices. Promises are in v1's design and not yet in the engine beyond a party's "wait for the others".

**Three layers, as in a network.**

| Layer | Reaches | Examples |
|---|---|---|
| The ship herself | everyone who can feel or see it, at once | her slope, the lights going, the engines stopping, a rocket. The wheel put over is here: it changes the ship, and the ship tells everyone |
| Earshot and sight | those in the same slab (later: the same room, the next landing) | talk, a knock, the sight of people leaving |
| A line | two fixed ends, while it works and both are manned | the telephones from the machinery spaces to the bridge; the engine telegraph |

**What the tests hold** [M]: hearing a thing twice from one mouth changes nothing; each remove makes it less sure and the words say so (three sentences from one claim: "Water in the after tunnel, sir. I have seen it." then "Someone who saw it says there is water in the after tunnel." then "They say she is making water in the after tunnel."); and on a whole night, of 8,150 claims held at second hand or more, none is held sooner than a person could have carried it there.

## 4. One piece of news, followed [M: `node tools/crowd_news.js stern`]

Three holes aft. Share of each group who hold "water in the after tunnel" as sure, and who hold the bridge's order:

| Minutes after | Stewards | First class | Second class | Third class |
|---|---|---|---|---|
| 5 | 2 % know / 0 % ordered | 0 / 0 | 21 / 0 | 16 / 0 |
| 15 | 7 / 11 | 16 / 39 | 43 / 11 | 41 / 32 |
| 30 | 89 / 89 | 87 / 97 | 92 / 65 | 64 / 63 |
| 60 | 94 / 90 | 90 / 98 | 92 / 65 | 80 / 63 |

Nobody wrote a rule about class. The people berthed near the holes learn of the water first, by their own eyes and their neighbours'; the order comes down from the bridge through the stewards and reaches first class first, because that is where the messengers and the stewards' sections are. Whether that matches any real night is unknown; the point is that it falls out of where people were and who walked where.

One first-class passenger berthed amidships, traced back cause by cause: a steward on G deck aft sees water at 0.1 min and goes to report; the bridge learns at 6.2 min; it calls the passengers at 10.0; another steward starts his rounds at 10.1; the passenger hears at 11.3 and goes up at 11.6. What that passenger holds about the water itself is four removes old: "There is talk of water aft. Nobody seems to know."

## 5. One rule from two people to two thousand

The merge keeps the surer claim. That is order-free (whoever speaks first, the result is the same), and repeat-free. Those two properties are what make it scale-free:

- **A group is a table too.** The claims held in a slab, counted by how sure, are a sufficient summary of that crowd for anyone walking in. A person entering pulls from it exactly as from one teller.
- **In a well-mixed place the same rule is the rumour equation.** With n people of whom I hold the claim and each listener hearing at rate b from up to three tellers: dI/dt = b min(I, 3) (n - I). So a deck nobody is looking at can be advanced as three numbers and turned back into individuals by keyed draws when someone needs them, with the head-count and the claim-count carried across exactly. At 2,201 this is not needed (individuals are already free); for a building of twenty thousand it is the level below.
- **Groups talk to groups through the people who walk between them.** There is no other channel, so nothing needs inventing at that scale.

## 6. Spending a budget: the orchestration

Measured again on the engine with claims [M: `e125`, 180 decisions on five nights, each turned and rerun]:

| Decision | n | Mean people affected | Max | Affect nobody |
|---|---|---|---|---|
| the bridge: call, or hold | 5 | 244 | 1,162 | 0 % |
| a steward: report, or rouse | 14 | 26 | 194 | 0 % |
| a passenger: leave without them, or wait | 159 | 0.2 | 5 | 93 % |

The top tenth of decisions carries 96 to 98 % of everything at stake, by any sensible ranking. **A correction to v1:** there my hand-made selector looked poor (23 % caught in its top tenth). On the engine with claims it catches 96 %, the same as sorting by kind; only at the top twentieth is it still worse (18 % against 78 %). Five bridge decisions is a small sample and one of them is 72 % of the total, so the ranking of selectors is not settled. The concentration is, in both runs.

The controller, as an algorithm:

1. **Candidates.** Every pivotal decision passes one gate. Because each clock's threshold is known ahead, a decision is a candidate from the moment its running total passes 70 % of the threshold: before it is due.
2. **Worth.** An estimate of how many people's nights turn on it: now, who it gates news to; later, a small network trained on reruns (one rerun, one second, one label).
3. **Spend.** Each tier has a bucket of calls a minute. The candidates are served in order of worth for cost; the rest take the law's draw.
4. **Late answers.** If the answer is not back when the decision falls due, the person hesitates for that long, in the fiction; past a limit the law draws.
5. **Record.** The answer and the tick it took effect are written down. A replay reads them.
6. **Words are a separate queue**, fed by what the player can see and hear, never by worth. A family's quarrel on a landing costs nothing unless the player is on that landing.

With "minds may decide" off, steps 2 to 5 are idle and only step 6 runs.

## 7. Key people

Today the bridge is one mind at one place. Next it should be seats, each a person with a place, as the presence design already lists: the captain, the officer of the watch, the designer, the chief engineer, the wireless operators, the chief steward and purser. What changes when news reaches one of them rather than a passenger:

- **Authority:** their word starts at full trust and their orders are a subject of their own.
- **Options:** each seat has acts nobody else has (the captain: muster, abandon, the wireless; the engineer: pumps, doors; the designer: a verdict, "she has an hour", which is itself a claim that travels).
- **They must be reached.** A steward who knows and cannot find the captain has changed nothing. That is the measured worth of "report, or rouse".

## 8. Recommendation: the paths, in order

| # | Path | Why now | Size |
|---|---|---|---|
| 1 | **The boats.** Join the people to the existing boat handling so that reaching the deck in time decides who leaves | until then nobody's fate depends on the last hour, and "abandon ship" measures as worth nothing | M |
| 2 | **Show it in the page.** People as marks on the damage diagram, coloured by what they know; click one for what they hold, in rule-made words, and why; the news table as a panel | it is the proof to the eye, needs no key, and is what makes a punched hole feel inhabited | M |
| 3 | **Seats and the wider bridge** (section 7), on a real watch, with orders through the logged path | the largest worths are here; it replaces the reports reader's fixed minutes with people who walk | L |
| 4 | **Promises and scenes** in the engine: the second packet; one resolution per knot of people | this is where interpersonal texture comes from, still with no key | M |
| 5 | **A language model behind the gate, words only**, in the walk: stop anyone and speak; walk in on a knot | the first use of a key, on the transport the app already has | M |
| 6 | **The learned selector, asking ahead, "minds may decide"** | only worth it once 1 and 3 have made the worths real | M |
| 7 | **Rooms and stairs** in place of slabs; **research notes** in place of bets; **Jev's table** fitted into the law | accuracy, after the mechanism is whole | L |

What I would not do: run individuals on a language model; build body-contact crowd physics; tune anything to the 1912 night before the boats are in; add the mean-field level of section 5 for a ship of this size.

## 9. Still bets, and one bug the tests found

- Every rate, trust weight and threshold. The population and where it sleeps. The bridge's law.
- A test caught a real fault today: claims were kept in single precision and compared in double, so the same word heard twice counted twice. Fixed, and held by a row.
- The scenario table of v1 moved a little with the claims (for one hole to port: the order reached only 36 people until the bridge was given messengers of its own). The shape of each night held.
