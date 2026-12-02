# Minds at scale, v8: how long she has, and words by a writer and a picker

Written 2026-12-01 16:24 CST, on Bo's "proceed to next" and his brainstorm of 16:15 (a "reverse Jev": a fast writer of a dozen candidate lines, and Jev to pick among them). It adds to v1 to v7.

**New in the lane with this note:** the designer now says how long she has, from how far she has settled, and tells new damage from flooding he already expected; one wrong turn on the way, kept as a result. 33 test rows pass; earlier nights are the nights before, to the fingerprint [M].
Tags: [M] measured this session, [R] read, [D] derived, [B] bet.

## 1. How long she has [M: `e136`; the wrong turn in `e136b`]

In v7 his "she is going" was firm and his minutes were not (51 where she lasted 157), because he assumed one size of hole. Three steps since:

1. **Fit the size to her slope: worse.** 37 minutes where she had 151 on the 1912 damage; 144 where she had 67 on six holes amidships. Early on, her slope measures how lopsided the flooding is, not how much there is: one side holed forward lists her at once; six holes amidships hardly tilt her.
2. **Fit the size to how far she has settled** (the sea's height against her boat deck's edge, the mean of the boats' stations, so that list and trim cancel). That measures the water aboard directly.
3. **Tell new damage from flooding he expected.** His own sums say which compartments will be wet by when. Water reported where his sums already had it changes only his estimate of how fast; water where they had none is damage he did not know of.

His words against the truth, minutes she has left at the moment he speaks:

| Night | At his first word | Second | Third |
|---|---|---|---|
| six large holes amidships | 73 (in truth 67) | 54 (54) | 13 (11) |
| the 1912 damage | 88 (151) | 15 (78) | 5 (26) |

Where the damage is what he must assume (the same in each compartment he was told of) he is within about a tenth, three times running. On the 1912 damage he says about half, every time, and for a reason he cannot mend from the bridge: the real damage is very unequal (boiler room 5 is barely holed), and one reading of how far she has settled cannot tell him how it is shared. Soundings of each compartment's depth could. From memory, and not re-read: the designer on the night is said to have given her an hour to an hour and a half, where she lasted two hours forty.

The lesson for the method is the same as v4's formula and v6's turn: **what a seat is told decides more than how cleverly it reckons.** The second step changed one observable and moved the error from a factor of two either way to a tenth.

## 2. Bo's brainstorm: a writer of lines, and a picker

The idea: games ship canned dialogue trees because writing is the costly part. Jev can already pick a line; if something fast and cheap could write a dozen candidate lines for any moment, a writer and a picker together would give two characters a live conversation with no language model in the loop.

**I think this is right, and the engine's shape makes it easier than it sounds, for one reason: here the words cannot change the night.** What passes between two people is decided before any word: a typed act (tell, ask, reassure, order, refuse, promise), about a typed claim (which compartment, how sure, at what remove), between two typed seats. The line only says it. So a writer cannot say anything false about the world even when it writes badly; the worst a bad line can be is flat. That removes the reason dialogue was canned (a wrong line breaks the plot) and leaves only taste, which is exactly what a picker is for.

**The writer need not be a model at all.** Three writers, cheapest first, all feeding the same picker:

| Writer | How it makes a dozen candidates | Cost at play | Key |
|---|---|---|---|
| a grammar | the act and claim fill slots in a few frames, crossed with who is speaking (a steward, a stoker, a first-class woman), how sure, how hurried: tens of variants from a hundred parts | none | none |
| a baked bank | a language model writes, once and offline, some thousands of lines indexed by (act, subject, speaker, mood); play looks them up (v6: Quake's lightmaps) | none | none |
| a small live writer | the "reverse Jev" proper: a small model that takes the seat's view and the last few events and emits a dozen short lines | a small call | yes |

Old research has a name for the first two, overgenerate and rank; what is new is a picker good and cheap enough to rank by character and moment, which is Jev's job as it stands. `crowd.js` already has the first writer's seed (`say()`: one claim into different words by remove and speaker) and the picker's socket (a seat's view is a state, the candidates are a choice's options).

**Three things the engine already gives such a pair, and one thing to guard.**

- **What the speaker sees needs no camera.** The seat's view is already typed ("water on the deck where they stand, about knee deep"; "the engines have stopped"). A writer with eyes would be reading back what the engine wrote down. Vision earns its place in checking that view against the rendered scene, offline.
- **What the speaker remembers is already an append-only tape:** every event has its cause, and each claim records where and from whom it came. The last few dozen of a person's own events are the context.
- **A conversation is a short chain of typed acts,** each chosen by the engine's own law or a picker (ask, answer, ask again, thank). Two characters talking is the same loop twice, and it costs nothing when nobody is listening because the acts happen either way and only the lines are skipped.
- **The guard:** a line once spoken to the player must be kept and shown again, never written again (the repository's own rule for the crew's words), and a candidate that asserts more than its claim holds (surer, nearer the source) must be refused before the picker sees it. The second is checkable because the claim is typed.

**Built, the same afternoon [M: `e137`; `crowd/words.js`, `tools/crowd_talk.js`; no key, nothing sent].** A grammar writer for seven acts (tell, ask, reassure, order, refuse, promise, acknowledge), a guard, a picker by rule with the socket for a mind, and the request a picking mind would be sent. The tool steps a real night until the engine's own event happens and has the two people in it speak as they then stand:

- *Full astern on a quiet night; a second-class man on F deck over the turbine room, and a steward who knows of nothing.* "Why have the engines changed?" / "Engineers' business, I expect, sir. Nothing for the passengers." / "Very good, my man."
- *The 1912 damage, 5.3 minutes after the holes; a steward on his rounds and a first-class woman on A deck.* "You are wanted on deck, madam, with your lifebelt. Dress warmly. There is no time to lose." / "What has happened?" / "I had it from one who saw it, ma'am: water in number 1 hold." / "I understand. Thank you for telling me plainly."

In the second, the steward holds the water at one remove. Fourteen lines were written and six refused by the guard, among them "Water in number 1 hold. I have seen it." He cannot say what he does not hold, and that is checked before any picker sees the lines. About a hundred and ten frames give fourteen or more candidates an act; which act is spoken at a moment is still chosen by the tool for the second and later turns, and should be the engine's (an "asks" event beside "hears").

## 3. Next

1. **A spine order forks the physical night** (v6).
2. **The night's Jacobian** (v6): keyless.
3. **Asking as an event** in the engine, so that every turn of an exchange is the engine's own act; **a baked bank** of lines once there is a key.
4. **Soundings carry depth,** so the designer can share the damage out; **the bridge's rates** against the record.
5. More seats; show it in the page.

## 4. Caveats

- His three sizes of hole (0.3, 1 and 3 m²) and the ten minutes of grace in "already expected" are bets.
- "How far she has settled" is read exactly from the recording; nobody is shown going to read it.
- Each figure in section 1 is one night on one seed.
