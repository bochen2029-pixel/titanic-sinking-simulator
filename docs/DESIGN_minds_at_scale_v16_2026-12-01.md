# Minds at scale, v16: who is awake and who is on deck, by mechanism

Written 2026-12-02, about 00:15 CST, on the home PC, on Bo's word ("yes start it now") and with a reading of the lane by
another model that Bo passed on (section 5). It adds to v15, whose section 4 said this could not be a search on a number.

**New in the lane with this note:** three switches in the engine, all off by default (`P.crewQuiet`, `P.uncoverOnWord`,
`P.callFirst`); six more entries in `FIT1912` (`crowd/designer.js`), none of them searched for; the six numbers at the
boats searched again (the same basin); `tools/crowd_timeline.js` counts visits; 43 test rows and 9 in the page's suite, all
passing [M]. `dist/` is rebuilt (`app.e64d7c1ebe.js`). Nothing under `core/` is touched, and every unfitted night is the
night before, to the fingerprint [M].
Tags: [M] measured this session, [R] read (the research note of v15), [D] derived, [B] bet.

## 1. Why they stayed on deck

The other model's question was the right one: not how fast people wake, but why nobody goes below again. Measured on the
fitted 1912 watch before this note: 1,315 passengers came up to the boat deck, 1 went below again, none turned in again.
Three things in the engine held them there, and a fourth sent them up too soon:

1. **Her slope was a standing alarm.** Any slope over one degree kept a person at "uneasy to concerned" for as long as it
   lasted, and she lists two degrees from the tenth minute on. Nobody could become calm, so nobody went below or to bed.
2. **Her early list was felt at once.** The model has her five degrees to starboard five minutes after the touch (as
   Hichens read it on the wheelhouse instrument [R]) and two at ten. People took those few minutes as her sinking.
3. **Everyone told everyone.** A crewman who had seen water told every passenger in earshot, and anyone made uneasy told
   the next. About 1,400 people had word of water within ten minutes.
4. **The passengers were called when the boats were ordered uncovered,** at twenty minutes, and the word reached nine in ten
   of them within eight minutes.

## 2. What was changed: four mechanisms, each the record's

| Mechanism | In the fitted set | The record [R] |
|---|---|---|
| Nobody is woken by her list | `tiltWake` 8 degrees (it was 3) | no witness was; "firm as an absence" |
| A slope tells a person something from 2.7 degrees, and only as it lasts | `tiltSee` 2.7 (it was 1); `sustain` 600 s (it was 180) | the fit at the boats and the boats reader's own both put it there; nobody reports her early list |
| The crew keep it from the passengers until they hold the bridge's order | `crewQuiet` 1 | stewards told those who asked that it was nothing (Beesley; Mrs Ryerson); crew reported upward |
| The boats are uncovered on the designer's word; the passengers are called once boats are cleared | `uncoverOnWord` 1, `callFirst` 4 | uncover about T+20 to T+25; first class roused T+35 to T+50; load T+45 to T+50 |

None of these is a searched number. `sustain` is the one bet among them: ten minutes is long enough to let the model's early
list pass (part of which is the fault in BACKLOG M9) and short against the slow trim that follows.

## 3. What it gives [M: three seeds; the bounds are a test row]

| | The record [R] | Seed 1912 | Seed 7 | Seed 42 | Before (v15), seed 1912 |
|---|---|---|---|---|---|
| Boats uncovered, min after the touch | 20 to 25 | 19.6 | 20.5 | 19.1 | 20.4 |
| The passengers called | 35 to 50 (first class) | 37.8 | 38.2 | 36.7 | 20.3 |
| The order reaches half the passengers | | 42 | 42 | 41 | 24 |
| The order to the boats | 45 to 50 | 41.2 | 43.7 | 39.9 | 42.0 |
| Passengers on the boat deck at 20 min | "a few, not many" | 98 | 131 | 108 | 625 |
| Passengers on the boat deck at 40 min | "a few"; "very few people up" | 191 | 221 | 225 | 1,310 |
| Asleep at 20 min, at 40 min | sleepers back in bed at 10 to 20 | 135, 551 | 122, 473 | 157, 390 | 0, 0 |
| Went below again; came up again | Beesley did both | 88; 88 | 142; 142 | 137; 137 | 1; 1 |
| Turned in again | at least nine named witnesses | 766 | 765 | 652 | 0 |
| Left in boats | 671 | 684 | 690 | 655 | 645 |
| In the first six boats, of 365 | 156 | 127 | 143 | 140 | 129 |
| The first boat lowered | 60 to 65 | 72 | 76 | 73 | 70 |
| Boats lowered | 18 | 18 | 18 | 18 | 19 |

The six numbers at the boats were searched again on this night (`tools/calibrate_crowd.js`, 76 nights): the cost went from
6.26 to 5.23 and the numbers hardly moved (her slope persuades between 2.67 and 3.86 degrees; having seen the water now
counts for nothing more). Pictures: `results_2026-12-01/e142_people_profile_40min.png` (forty minutes after the touch: her
people through all her decks, where v12's picture had them in one mass on the boat deck) and `e142_people_profile_15min.png`.

## 4. What is still wrong

- **The first boat is ten minutes late** (72 to 76 against 60 to 65). The passengers now reach the deck after the order
  to load, so the first boats wait for them. The record has them called a few minutes earlier than the model's bridge does.
- **Every sleeper is still woken once in the first ten minutes.** The record supports a majority at most (a weak tally:
  14 of 21). They now go back to bed, so the count asleep at twenty minutes is plausible, but the first waking is too wide.
- **The passengers are roused inside five minutes of one another.** The record has it over a quarter of an hour and by
  class: third class aft first, then second, then first. The lane has no class geography (the hand-off's oldest known
  wrong): no barred ways, no gates, and stewards' rounds that take seconds a cabin.
- **"A few" is not a number.** The test row holds under a quarter of the passengers on the boat deck at forty minutes. That
  bound is mine, made wide on purpose.

## 5. The other model's reading, and what was taken from it

- **"Investigate why people stay before tuning how fast they wake."** Taken, and it was the finding (section 1).
- **Count first visits, returns, repeat visits and boardings separately.** `tools/crowd_timeline.js` now does.
- **Beesley and Mrs Ryerson as tests.** Both patterns now occur: 88 to 142 passengers come up, go below and come up again;
  a passenger who asks a crewman is told it is nothing until he holds the order. Her question, "Where did you get those
  orders?", needs asking as an event of the engine, which is next.
- **Starve the browser and see that a delayed decision reaches the same step.** Right, and noted for the day the page's
  bridge has the wheel. Today it cannot arise: the page's people feed nothing back, and headless the order's time is the
  watch's own step whatever the people's pace (v9's replay row).
- **Measure more than the boat.** The Jacobian's fate was one bit, left in a boat. Time parted from one's own, and time
  spent acting on a stale word, are the next two columns.
- **Two first-boat estimates on one screen.** Still so (the page's boats line and the lane's): to settle at the next build.

## 6. Next

1. **Asking as an event** ("Where did you get those orders?"): a turn of an exchange is the engine's own act, and the answer's
   source and sureness decide what the asker does. Then the chosen person in the picture: what they saw, whom they
   believed, who waits below.
2. **Class as geography:** barred ways and gates on the walking graph from the room tables, rounds by section, so the
   rousing spreads over a quarter of an hour and the third class is where it was.
3. Then as the hand-off has it.
