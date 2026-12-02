# Minds at scale, v9: the ship answers the bridge

Written 2026-12-01, about 19:00 CST, on the second machine, on Bo's word to build slice 1 as the plan designed it
(`docs/PLAN_two_machines_one_baseline_and_the_next_slices_v1_2026-12-01.md`, section 6). It adds to v1 to v8.

**New in the lane with this note:** a watch can be recorded as the people live it; the bridge's seat can have the wheel and
the engines, and what it orders goes to the ship through the watch's own log; a new watch, `ice` (the 1912 ship, course and ice,
and no order but the bridge's own); stand-ins for the conn in `tools/crowd_personas.js`; `tools/crowd_conn.js`; 38 test rows, all
passing [M]. Every night that existed before is the night before, to the fingerprint [M].
Tags: [M] measured this session, [R] read, [D] derived, [B] bet.

## 1. What was built

- **The recording is made a row at a time** (`X.recorder`: `{ W, need(k) }`). `X.record` is the recorder run to its end, so nothing
  recorded before has moved. The people's step reads only its own tick's row, so with `opts.live` it asks for that row as it
  goes, and the watch is five seconds behind the people at most, never ahead.
- **The conn** (`opts.conn`). The seat's answer may hold `ship: [{ type: 'helm' | 'telegraph', value, after, when }]`.
  - An order is due `after` seconds on (`P.connLag`, 20 s [B], where the answer names none).
  - `when: 'touch'` makes it a standing order for the moment she strikes.
  - One order to the wheel, or to the engines, is on its way at a time.
- **The port is the tool's, not the engine's.** `crowd.js` still holds no sim: an order leaves it as plain data (`st.orders`) and
  is handed to `opts.port`. In `tools/crowd_scenarios.js` the port puts it among the watch's scripted orders still to come, so it
  is given on the model's own quarter-second step and logged by `Night.act`. The night is then its seed and its log, as the
  model's own rule has it.
- **What the seat is shown** (`view.conn`): whether ice has been called and how long ago, whether it is passed, whether she has
  struck, where the telegraph and the wheel stand, her speed. A stand-in needs no memory: an order once given shows on the
  instruments. With the conn, the lookout's call is itself a change of the bridge's view, so the seat is asked on it.

## 2. What it shows [M: `e138`, seed 1912, the same 2,201 people on every row]

**The order nobody can account for.** Full astern ten minutes into a quiet watch.

| The bridge | Astern for | Slowest | Passengers woken, forward / aft | Fewest asleep |
|---|---|---|---|---|
| gives no order (the script puts her ahead after ten minutes) | 10.0 min | 0.1 kn | 38 % / 96 % | 568 |
| the master countermands when he comes | 1.5 min | 9.6 kn | 6 % / 82 % | 1,002 |

He is on the bridge 70 s after the telegraph rings and his order is at the engines 20 s later. Nothing in the ship or the people
differs before that, and the whole night replays from the watch's log.

**The ice of 14 April 1912 ahead.** The same ship, speed, course, ice and lookout. The order is due 20.5 s after the call (the
model's 1912 delay) unless the row says otherwise.

| The bridge | What the ice did | The ship | Leave in boats | Lost |
|---|---|---|---|---|
| gives no order | stem into the ice, bow crushed 22 m, two compartments open | afloat four hours on | 0 | 1 |
| the 1912 orders | 0.98 m2 along the starboard side, the forepeak to boiler room 5 | breaks at 156.5 min | 988 | 1,213 |
| her head to port; struck, the wheel amidships and stop | 1.05 m2, nine compartments (her stern swings in) | breaks at 156.4 min | 1,055 | 1,146 |
| her head to port, at once | clear by 81 m | afloat | 0 | 0 |
| her head to port, the engines stopped | 0.36 m2, six compartments | afloat four hours on | 943 | 0 |
| her head to port, full astern | 0.34 m2, six compartments | afloat four hours on | 915 | 0 |
| full astern, the wheel as it was | stem into the ice, bow crushed 18 m, two compartments | afloat four hours on | 0 | 0 |
| her head to starboard | 0.57 m2 along the port side, boiler room 3 to the engine room | afloat four hours on | 1,057 | 0 |

- **The second row is the model's own 1912 watch, to the bit:** the same watch fingerprint (0ae90224 at step 37,792), the same
  log, the same 1,890 rows, and the same people's night as on the watch recorded with its own script (call at 4.6 min, the boats
  at 85.4, 988 leave). The people's bridge gave the four orders itself, the last three as standing orders for the touch. That is
  the check that the conn adds nothing of its own to the ship.
- **Twenty seconds are the night.** The same wheel order at the call misses by 81 m.
- **The people's five-second tick is too coarse for the ice.** My first form gave the wheel's second order on the tick after the
  touch, 4.9 s late: she was holed in eight compartments and lasted 186.8 min. A standing order for the touch is what a bridge
  does, and it is exact.
- **Three rows have people leave a ship that is afloat four hours later** (943, 915, 1,057). No designer was aboard on these
  rows. "Afloat four hours on" is where the recording ends, not a finding that she floats.

## 3. What is not right yet

- Every row is one seed, the stand-ins are mine, and no rate is fitted. The bridge still orders the boats at 85 min on the 1912
  orders (the record: 45).
- The seat has only the wheel and the engines. The watertight doors, the pumps and the wireless are orders of the same log
  (`Night.door`, `Night.pump`, the readers') and would go through the same port.
- A watch lived this way holds its orders in the watch; a rerun with one order changed must record again from the start (about
  8 s for four hours). `Night.forecastOf` would fork it from the order's step. The Jacobian needs that only if reruns get dear.
- The watch's readers are off (`readers: false`), as on every recorded night of the lane: the people's boats are the lane's own.

## 4. Thoughts for Bo, from building it

- **The reaction is the hot decision, and it is a time, not a choice.** Every bridge above that turned at 20.5 s was holed; the
  one that turned at once was not. So what the seat on the bridge is worth is mostly how long it takes to answer. A language
  model's own latency (seconds) is of the size that matters here. That argues for the split the lane already has: a fast typed
  mind for the order, words afterwards.
- **Standing orders are the cheap form of foresight.** One question at the lookout's call bought four orders, three of them for
  a moment that had not come. A seat that can answer "and if she strikes, then" is asked less and acts on time. The same form
  fits "if the designer says she is going, then".
- **The lookout is a seat too.** The call of ice is the model's own sighting rule. A man in the nest with his own eyes, awake or
  not, with or without glasses, is the first place the people could change the encounter, before the bridge has anything to
  decide.

## 5. Next

The hand-off's order stands, less its first item: (1) the night's Jacobian, now with the bridge's orders to the ship among its
columns; (2) asking as an event, then a feed of lines; (3) soundings that carry depth, and the bridge's rates against the
record; (4) more seats (the officer of the watch, the lookout, the chief engineer), and the page.
