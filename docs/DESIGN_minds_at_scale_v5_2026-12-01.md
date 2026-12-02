# Minds at scale, v5: what one question stands for

Written 2026-12-01 15:40 CST, on Bo's word of 15:31: think at the level of the whole problem (the umpires of the 1950s, the machines of the 1980s, the Apollo computer, SABRE, Carmack's square root, the Go masters), then start step 1 with whatever changes it needs. It adds to v1 to v4.

**New in the lane with this note:** the bridge is a seat that is asked only when its view changes and answers with standing orders; two new acts for it (send men below to sound her; set the rule at the boats); five hand-written temperaments to sit in it; experiments `e133` and `e134`; 25 test rows, all passing [M].
Tags: [M] measured this session, [R] read, [D] derived, [B] bet.

## 1. The thesis

Every era of simulation had one scarce thing and its craft was deciding what a unit of it should stand for. The 1950s umpire had minutes of his own judgement, so he ruled from tables and judged only what the tables could not. The 1980s had bytes, so a byte had to be a whole unit's state. Today arithmetic is free: a night of 2,201 people is a second. **The scarce thing now is a question put to a mind:** it costs money, it takes time, and it gives a different answer if asked twice. So the craft is the old one. *Make each question stand for as much as possible, and never ask the same one twice.*

Measured on six whole nights with the boats [M, `e134`]: how many questions the passengers' decisions take, each economy a rung below the last.

| Rung | What one question stands for | Questions a night (mean) | Gain on the rung above |
|---|---|---|---|
| 1 | one person, one tick (the naive way) | 4,279,845 | |
| 2 | one person with a choice actually before them | 100,109 | 43× |
| 3 | that person until their situation changes | 11,634 | 9× |
| 4 | everyone who is ever in that situation tonight | 1,214 fine, 213 coarse | 10× to 55× |
| 5 | everyone in that situation on any night (kept from five other damages) | 29 | 7× |

From first to last, about **147,000 times fewer**. At a typed-decision price of $0.000022 a question the night falls from $94 to under a tenth of a cent; at half a cent for a language-model call, from $21,399 to 15 cents [D: from the brainstorm's price, and an assumed one]. The bridge's seat: asked 5 to 23 times a night (median 12) where a tick-by-tick mind would be asked 2,160 times [M, `e133`].

Rungs 2 and 3 lose nothing. Rungs 4 and 5 lose what v4 measured: a coarse situation hides differences worth a factor of 1.6 to 2 in a rate, which is under the dice for any one person and so invisible to them, but must still be checked by the night it produces. The rung beyond 5, not on this table, is v4's: a small fitted function answers situations nobody ever asked about.

## 2. Six old ideas, each of which is already a part of the engine

**The umpire and the tables (Kriegsspiel, 1824 and 1876).** The first wargame ran on rules, tables and dice; it was slow and broke on cases nobody had tabled. Its reform replaced the tables with an experienced umpire's judgement; it was quick and only as good as the umpire. Neither had the third move: **write the umpire's ruling back into the table.** That is precedent, as courts keep it: the mind is the court of appeal, the table is the statute book, and most cases never reach court. It is also how a fast language runtime works: interpret the rare path, compile the common one, and keep a guard that sends a case back to the interpreter when the compiled answer stops fitting. Rung 5 is this. Its guard is v3's: split a situation when a mind, asked about several of its members, answers differently.

**Standing orders (mission command).** A commander does not send an order a second. He gives intent and conditions: "do this until that; call me if the other." A seat should be asked for a policy and the conditions under which to ask again, not for an act. Built today for the bridge in its plainest form: the answer is how urgently to give each order, and it stands until the view changes. Engineers call it event-triggered control. Rung 3 is this.

**The seat (SABRE, 1960).** American Airlines could not scale clerks holding seats in their heads, so the seat became a record and the clerk an agent at a terminal who holds nothing. Here a person is a seat: place, claims, promises, duty live there. A mind is whatever answers the seat's question from the seat's view, and keeps nothing between questions. So the law, a table, Jev, a language model and the player are interchangeable at any tick, a night replays from recorded answers, and the same test that catches an information leak catches a mind that knows too much.

**Temperature (the Go masters, and the mathematics that came out of their endgames).** A board near its end is a sum of small local fights. Most are cold: their value is a number and you add them up. A few are hot: who moves first there matters, and those are read out, hottest first. Positions that are equal and opposite are struck out before reading anything. In this engine a decision's temperature is what it is worth when turned (one rerun, one number: `e125`, `e131`). The crowd's seats are cold, so they add up to a curve (v3: redraw 1,316 passengers' dice and the ship-wide timing moves a minute). The spine's are hot (one bridge order: 125 to 332 people). And striking out the equal-and-opposite is exactly why one rerun gives a clean number: two nights on the same dice cancel everywhere except where the one changed thing reached.

**An error nobody can see (Carmack's square root).** The trick was not that the approximation was good; it was that the error fell below what the screen could show. The measure here is the dice: redrawing the passengers' own chances changes 410 to 809 individual fates (v4). **Any shortcut that changes fewer fates than that, and does not tip a spine decision, cannot be told from the full thing by anyone living one night in it.** That is the budget every approximation is held to: the table, the fitted network, counts instead of people, a coarser tick.

**The narrow waist (the hourglass).** The ship reaches the people only through **cues**: what can be perceived at a place (water here, her slope, the lights). The people reach the ship only through **orders**: the watch's own logged orders. Everything else on either side is free to change. This is why one recorded physical night carries thousands of social nights, why the people's layer cannot corrupt the physics, and why the method is not about a ship: put a hotel's or a festival's physics under the cue layer and its own orders on top, and the middle is the same engine.

## 3. The invariants: what "emergent, not scripted" means as tests

A scripted crowd breaks at least one of these; each is a test that can fail (rows exist for all but the last two parts noted).

1. **Locality of belief.** A person's belief changes only by something that reached them where they stood.
2. **A speed limit on news.** No claim is held sooner than its carrier could have brought it: a walker, a line with a man at each end, or the ship's own body, which tells everyone at once.
3. **News is copied, never made surer by copying.** Each mouth weakens it; the same source heard twice counts once.
4. **People are conserved.** Everyone is in exactly one place; nobody crosses the ship faster than the ways allow; a boat holds exactly the people who stepped into it.
5. **No clock.** Move the cause and everything moves with it; with no cause, nothing happens.
6. **Pace does not matter.** Rates and time, never ticks.
7. **Every act has a cause that ends in a perception**, and a night is its seed and its recorded answers.

These are to a crowd what conservation of mass and momentum are to the water. They are also the whole specification of a mind's interface: anything that respects them may sit in a seat.

## 4. Step 1 as built: the bridge's seat [M, `e133`; five temperaments on six nights, the same dice]

| Night | In the seat | Asked | Sounding out / back (min) | To the boats (min) | Leave in boats |
|---|---|---|---|---|---|
| the 1912 damage (founders 157) | the law | 19 | | 11.6 | 965 |
| | quick, and fill the boats | 19 | | 6.3 | 1,178 |
| | slow (a third as quick) | 19 | | 27.7 | 1,009 |
| six large holes (founders 74) | the law | 20 | | 9.1 | 790 |
| | waits for the sounding | 23 | 0.2 / 18.6 | 21.3 | 523 |
| holes aft (floats) | the law | 5 | | never | 0 |
| | sounds her | 8 | 5.8 / 14.6 | 24.4 | 1,005 |
| six large holes, telephones dead | the law | 10 | | never | 0 |
| | sounds her | 16 | 0.2 / 18.8 | 26.8 | 606 |

- **Character at the spine is worth hundreds of lives either way,** and not in one direction: waiting for certainty costs 267 on the fast night; on the 1912 damage a slow bridge loads fuller boats and 44 more leave than under the law.
- **Knowing more is not the same as deciding better.** On the holes-aft night the men sent below find a third compartment the bridge had not heard of; by its rule that is past what she is built to bear, and 1,005 people leave a ship that then floats.
- **Sounding is the bridge's own way round a dead line.** With the telephones dead nobody left in v4; a bridge that sends two men along E deck has six compartments reported in 19 minutes and 606 leave.
- The temperaments are a few lines each and are not portraits of anyone. What they show is that the seat carries character, in the form a real mind would answer in, at about a dozen questions a night.

## 5. A night with no damage, and orders that make no sense

Bo's two cases, and what each needs. Neither is built; today a night with no damage has nobody stir (a test row), which is the right rest state and not yet a living one.

- **Cues beyond water.** The ship tells people of more than flooding: the engines' beat stopping or reversing (felt most aft and low; it is what Beesley noticed), a hard turn's heel, the jolt, steam blowing off, ice on the well deck, rockets, boats being swung out. Each is a cue with a strength that depends on where a person is, and joins the same machinery as water. This needs the people's night recorded from a **watch** (the model with engines, helm and ice) and not from a preset.
- **A ripple that returns to rest.** The law already has the two halves: curiosity that halves with each look that finds nothing, and alarm that fades with nothing new. So full astern on a quiet night should wake some, send a few to look, have a steward asked who knows nothing, and die down. Tests: the ripple is strongest where the cue is, is bounded, returns to rest, and uncovers no boat.
- **An order is itself a cue.** The player's order reaches the ship through the log; it must also reach the spine as something perceived. An officer of the watch whose engines go astern for no reason he knows has a changed view, so his seat is asked, and one of his acts is to send for the captain. That closes the loop the hourglass leaves open, and it is where a mind is worth its price: a dozen questions, each one a moment a player would want to hear.

## 6. Where each kind of mind goes

| Tool | Its place | Calls a night |
|---|---|---|
| Plain code | water, walking, cues, claims, boats, bookkeeping; the law as every seat's fallback | all of it, a second |
| A small fitted network | the crowd's law, distilled from a teacher (v4) | none live |
| Jev (typed decisions) | filling the crowd's table offline; the spine's seats live; reading a player's free text into a typed order | a few dozen; 29 new situations |
| A language model | words for whoever the player stops; a spine seat's standing orders where character matters; proposing an act nobody listed, which the engine then checks | about a dozen a seat |
| A vision model, Jev over images | auditing offline what a person could see from where they stood | none live |
| Speech in and out | the player's own orders and the answers to them (already in the desktop build) | as spoken |

## 7. Next

1. **The watch under the people** (section 5): record cues from a real watch, add the engines' beat and the jolt, run the quiet night and the full-astern night. This is also what lets a spine order fork the physical night.
2. **More seats on the spine,** each with its own view: the officer of the watch, the captain (asleep until sent for), the chief engineer at the other end of the telephone, the designer who can say what she will bear (the holes-aft night shows why he matters).
3. **The time scale,** then, with the captain's test (needs a key).
4. **Show it in the page.**

## 8. Caveats

- Rungs 4 and 5 of the table assume an answer depends only on the situation's key; v4 measured what that costs. The prices are one figure from a brainstorm and one assumption.
- A sounding finds water anywhere below E deck in the compartment a man stands over [B], and only two men go.
- Every rate remains a bet; the time scale remains far too fast; the population is invented.
- The histories in section 2 are from memory and were not re-read.
