# Minds at scale, v15: the people at the boats, against the record boat by boat

Written 2026-12-01, about 23:30 CST, on the home PC, on Bo's word to go on by my own recommendation. It adds to v13 and v14.

**New in the lane with this note:** a research note on who was awake and on deck
(`docs/research/RESEARCH_who_was_awake_and_on_deck_v1_2026-12-01.md`, by a subagent, every number tagged with its source);
`tools/calibrate_crowd.js`; six numbers of the law for stepping forward to a boat, fitted, in `FIT1912`
(`crowd/designer.js`); `P.boardFrom` and `P.boardFull` in the engine (2 and 4 by default: the law as it was, to the bit);
the lane's rows `crowd` and `people_site` in `tools/gate.js` and its bullet in `CLAUDE.md`; 42 test rows and 9 in the page's
suite, all passing [M]. `dist/` is rebuilt (`app.bc2669edca.js`). Nothing under `core/` is touched, and every unfitted night
is the night before, to the fingerprint [M].
Tags: [M] measured this session, [R] read (in the research note or the repository), [D] derived, [B] bet.

## 1. What the record gives [R: the research note, section 1; `core/readers/people.js`, BOATS[i].rec]

- Eighteen boats were lowered and two floated off. 671 people left in them by the modern boat-by-boat figures (652 by the
  Court's own deduction); 712 were saved in all.
- The first six boats, in the first half hour of launching, held 156 people in 365 places: 43 %. The nine lifeboats from
  T+100 on held 435 of 585: 74 %. That is the record's measure of disbelief, and of when it ended.
- The first boat, No. 7, was lowered 60 to 65 minutes after the touch with 28 in her.
- Nobody in the record was woken by her list. People who woke went back to bed for a quarter to half an hour. The boat
  deck held "a few passengers, not many" at 20 to 40 minutes.

## 2. What was fitted, and how [M: `node tools/calibrate_crowd.js`, 79 nights on three seeds, 7.5 min]

The people's law for stepping forward to a boat is one line: the log of a rate is a base, plus weights for her slope, for
having seen the water, for a boat already gone, and for the dark. It was a bet, and it was eager: every early boat left full.

It was fitted to the reader's own table of the eighteen boats, each boat's time counted within ten minutes and her load
within ten people, with the total within forty, on three seeds of the people's dice.

| | Base (log rate per second) | Her slope's weight | It begins to persuade at | Full weight at | Seen the water | A boat gone |
|---|---|---|---|---|---|---|
| The bet | -9 | 3.0 | 2 degrees | 4 degrees | 1.5 | 1.0 |
| Fitted | -12 | 3.5 | 2.7 degrees | 3.73 degrees | 0.31 | 0.125 |

In words: on the order alone hardly anyone steps forward (two in a hundred in an hour, where the bet had one in three);
what persuades is her slope, between 2.7 and 3.7 degrees. The boats reader's own fit, made last month on the same record with
a different model of the crowd, put the same change at 3.5 degrees. Two models agreeing on it is the firmest thing here.

## 3. What it gives [M: the same three seeds]

| | The record | Seed 1912 | Seed 7 | Seed 42 | Before (v13's night), seed 1912 |
|---|---|---|---|---|---|
| In the first six boats, of 365 places | 156 | 129 | 140 | 148 | 287 |
| In the nine lifeboats from T+100 on, of 585 | 435 | 406 | 450 | 364 | 582 |
| Left in boats in all | 671 | 645 | 696 | 666 | 1,042 |
| The first boat lowered, min | 60 to 65 | 70 | 72 | 72 | 50 |
| Boats lowered | 18 | 19 | 18 | 19 | 20 |
| Error boat by boat: time, min (rms) | | 14.8 | 14.7 | 14.7 | 32.8 |
| Error boat by boat: load, people (rms) | | 15.0 | 13.8 | 18.3 | 21.4 |

- **The numbers that were not fitted came with it:** on every seed one or two boats are never lowered and float off, as two
  did; the bridge's times are as in v13 (uncovered 19.3 to 20.7, ordered 40.2 to 44.0).
- **The fit is a basin, not a point.** A change in the fourth figure of one number moves the cost between 4.9 and 5.4 (it
  was 33.8 before): one person's dice can decide whether a boat waits for another dozen. More seeds would smooth it.

## 4. What is still wrong, and which way it leans

- **The first boat is seven to twelve minutes late** (70 to 72 against 60 to 65), and the first four go with about 20 where
  they had 25 to 36. The officers lower at three places in ten once nobody is waiting; the people are now a little too
  unwilling at the start. The base and the officers' own patience pull against each other here.
- **Boats 2 and 4 go half an hour early.** The record holds them for reasons the model does not have (No. 4 was lowered to
  A deck and waited there).
- **Who is awake and who is on deck is not fitted,** and the research note says plainly that it is wrong: nobody asleep at
  20 minutes, about 900 on the boat deck at 20 and 2,100 at 40, where the record has "a few passengers". The fit above makes
  them stand there and wait where before they boarded. The causes measured: all 1,724 sleepers are woken in ten minutes (the
  shock 575, the engines 350, her slope 604; with her slope's waking taken away, as the record asks, the engines wake those
  instead), and in that trial about 1,400 are told of water in ten minutes and about 1,500 go to look. The record has no count to fit these to. What it has is words and a few times: first class roused at 35 to 50
  minutes, third-class women and children sent up at 50, sleepers back in bed at 10 to 20.
- **So the next fit cannot be a search on a number.** It is a matter of mechanism: a sleeper woken by a jar who finds
  nothing wrong goes back to bed; news of water does not run the length of the ship in ten minutes; stewards rouse by class
  and by section on the bridge's call. The test row for it will be the record's words turned into bounds, for example fewer
  than a hundred passengers on the boat deck at 30 minutes.

## 5. In the page

The People button now shows this night. On the 1912 watch on its recorded orders the page's people end at 2a42de84 with 645
in boats, as headless. The page's own boats line (the boats reader's) and the lane's are closer than they were (the first boat
at 66.5 and 70.5) but are still two models on one screen.

## 6. The gate

`node tools/gate.js --no-browser` on this branch: 52 of 53 good in 17 min, no table stale. The one that failed is `package`
(the app's runtime packages are not installed as pinned: this machine's `node_modules` is October's, through a junction),
which is this machine's set-up and not the code. The browser suites other than `people_site` and `layout_site` have not
been run on this branch.

## 7. Next

1. Who is awake and who is on deck (section 4's last point): mechanisms first, the record's words as bounds.
2. Then as the hand-off has it.
