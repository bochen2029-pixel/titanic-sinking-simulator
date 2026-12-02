# Minds at scale, v6: the watch under the people

Written 2026-12-01 15:55 CST, on Bo's word to go on to the next slices. It adds to v1 to v5.

**New in the lane with this note:** the people's night can be recorded from a real watch (the model under way, with engines, wheel and ice) and not only from a punched-hole preset; two cues beyond water (the engines' beat, a shock); a fright with nothing behind it dies down; the first named seat, the master; five watch nights in `tools/crowd_scenarios.js`; `tools/crowd_watch.js`; 29 test rows, all passing [M]. Everything new acts only on a watch recording: every preset night is the night before, to the fingerprint [M].
Tags: [M] measured this session, [R] read, [D] derived, [B] bet.

## 1. What was built

- **Cues from the ship under way.** The recorder keeps, every 5 s: shaft revolutions against those she began with, her speed, whether she is on the ice and where, how fast her head is swinging, the count of wheel and engine orders, and whether the lookout has called ice.
- **The engines' beat.** People notice a change from the beat they are used to, most aft and low over the engines and shafts, and get used to a new one in about ten minutes. Engines astern with way on shake her. It can wake a sleeper and make someone uneasy; only hard shaking makes anyone worried, and nothing in it makes anyone sure.
- **A shock** is felt by how many compartments off it struck, and how low.
- **A fright dies down.** Someone uneasy with a crewman by who knows of nothing is told so, and is not frightened again by the same thing. People who went up with nothing to keep them there go below again. Anyone woken, calm again and in their own berth, turns in again.
- **A turn is not a list.** While her head is swinging, a seaman reads her heel as the turn's, and so does the bridge that ordered it.
- **The master.** He sleeps by the bridge. An engine order rings the telegraph, which is heard there; roused by that, by her beat or by a shock, he comes to the bridge. If the wheel or engines were ordered with no ice called and no water known, the event says so ("an order he was not told of") and the bridge's seat is asked, because its view has changed.

## 2. What happens [M: `e135`, the same 2,201 people on each; minutes after the order]

| Watch | Sleepers woken: forward / amidships / aft | Asleep: before, least, end | Sure of danger, most seen | Up on deck, most seen | The master on the bridge | Any call, rounds or boat |
|---|---|---|---|---|---|---|
| quiet, full ahead | 0 / 0 / 0 % | 1,725, 1,725, 1,725 | 0 | 0 | never | none |
| the engines stopped | 3 / 3 / 33 % | 1,725, 1,442, 1,722 | 0 | 2 | never (he slept through the bell) | none |
| full astern ten minutes, then ahead | 38 / 35 / 96 % | 1,725, 568, 1,723 | 0 | 48 | 1.2 min | none |
| the wheel hard over five minutes | 100 / 100 / 100 % | 1,725, 261, 1,723 | 292 | 639 | 2.5 min | none |

Least and most are over the five-minute marks of `tools/crowd_watch.js`, except full astern's least asleep and its zero sure, which a test row takes over every tick.

- **The quiet night is quiet and the strange order is felt:** where the cue is strongest, by more people the stronger it is, and then it passes. Nobody wrote "full astern wakes the stern".
- **The order reaches the spine as something perceived.** The master is on the bridge in a minute or two, for a reason the engine can state.
- **The 1912 watch itself now runs with its people and boats** (the touch, the wheel, the engines stopped): 293 feel the shock, the master is on the bridge 0.6 min after the touch, 992 leave in boats, she is handed to the fall at 156.5 min. Nothing in it is fitted, and two things in it are wrong (section 3).

## 3. What these runs showed up

1. **The scaffold could not tell a turn from a list.** Before the fix a hard turn at 22 knots (4.5° of heel in the model) sent 1,535 people to the boat deck and 447 stewards on their rounds. The mend was not a number but a question of who knows what: a seaman knows a turn. The passengers still all wake, which is probably too many [B].
2. **The model's heel at the touch wakes the whole ship.** On the 1912 watch she heels 4.4° at the touch and lies at 2 to 3° after it; the people take that at face value and everyone is awake in four minutes, where the record has most passengers sleeping through it. This is the physics lane's known early roll, seen from the people's side. It will matter more than any social rate when the time scale is fitted.
3. **The bridge is on a knife edge.** The one rule about being told "it is nothing" moved the order to the boats on the 1912 watch from 31 to 85 minutes after the touch (the record: 45). The spine's decisions hang on which report arrives when; that is the same finding as v3 to v5, met by accident.

## 4. Notes on Bo's free associations of about 15:45, where they touch what is built

- **"How many distinct thoughts are there, and what can be prebaked?"** For decisions this is measured: 213 situations a night at the coarse cut, 1,214 at the fine one, 29 of them new against five other nights (v5); 853 and 12,981 over eighteen nights (v3). So "the top five thousand" is the right order of size and can be asked about once, offline. Quake baked two things, and both have a twin here. Its lightmaps are the answer per situation (the table, or v4's fitted network). Its table of what can be seen from where is who can see or hear whom between places, which follows from her plans alone and should be baked once from the rooms. What stays live is what Quake's moving lights were: tonight's water, tonight's orders, and the few hot seats.
- **Words can be baked the same way.** Rule-made sentences today are about a hundred templates. A bank of some thousands of lines, written once by a language model for each (situation, act, who is speaking, how sure), costs nothing at play and needs no key; a live model is then only for whoever the player stops and speaks to.
- **"Language model, typed, solver, typed, language model"** is v5's hourglass, and both ends exist as sockets: free text into a typed order above, typed events into words below. The solver in the middle is this engine.
- **Mood on several axes.** Decisions here run on one axis (alarm), and taking away fright-without-facts changed no fate (v3). So further axes of mood belong to expression (which line, what tone) until an experiment shows a decision that needs them.
- **The Jacobian.** What a decision is worth when turned is one column of the night's Jacobian: every person's fate against that one decision. The finding since v3 is that this matrix is very low in rank: a handful of hot seats carry it. A cheap keyless experiment follows: fill the matrix (decisions by people) and take its singular values. The number of large ones is the number of live minds worth paying for in a night.
- **"A thought as an embedding."** The seat's key is such an embedding, cut by hand; v4's network learned a smooth one. With a key, embedding the seat's view as text and clustering would give the cut from data instead of from me.

## 5. Next

1. **More seats on the spine,** each with its own view, now that orders are cues: the officer of the watch; the chief engineer at the other end of the telegraph and the telephone (he would ask why); the designer who says what she will bear.
2. **Let a spine order fork the physical night.** The bridge's seat can now be asked on a watch; its orders to the wheel and engines should go through the watch's own log so that the ship answers. The fork exists in the model (`Night.forecastOf`).
3. **The night's Jacobian** (section 4): keyless, an afternoon.
4. **The time scale,** with the physics lane's early heel named as its first obstacle.
5. **Show it in the page.**

## 6. Caveats

- Every strength and rate of the new cues is a bet: how far forward the beat carries, how many a shock wakes, how long a habit takes.
- The master slept through "stop" on this seed (a 90 s bell at one chance in 45 a second, and a faint beat forward). A master who certainly wakes when his engines stop is one line; I left the chance in and say so.
- The record's "most slept through it" is from memory, not re-read.
- A shock's place is taken from the first opening it makes, and from the bow if it makes none.
