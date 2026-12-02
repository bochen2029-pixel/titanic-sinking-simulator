# Minds at scale, v14: the fitted night in the page

Written 2026-12-01, about 22:45 CST, on the home PC, on Bo's word to proceed. It adds to v13, whose section 4 said the page
could not use the fit: the designer's sums stop a page for about eight seconds.

**New in the lane with this note:** `crowd/designer.js` (the designer's sums and the fitted set, shared by the tools and the
page; the sums can be worked a few steps at a time); the page's People now live the fitted night; `tools/people_site_test.js`
9 rows, `tools/crowd_tests.js` 41 rows, all passing [M]. `dist/` is rebuilt (`app.f01e159e86.js`). Nothing under `core/` is
touched, and every earlier night is the night before, to the fingerprint [M].

## 1. What was built

- **His sums are jobs.** `crowd/designer.js` holds what `tools/crowd_scenarios.js` held (the same arithmetic, with the model's
  own `pow`, `exp` and `log`, so a browser gives the same word as Node). A sum can be worked `n` steps of the model at a time:
  `need` says which sums a word would wait for, `want` begins them, `pump(n)` works them. `designer()` still does at once
  whatever is not done, so every tool is as it was [M: his word on the 1912 damage is 138.3625 min as before].
- **In the page they are worked between frames:** 250 steps of the model a frame (1,000 when the player is running the clock
  fast), begun as soon as he is on the bridge and told what is flooded, which is about a quarter of an hour of her time before
  his word is due.
- **The people wait for him; the model does not.** If the people reach the tick that needs a word whose sums are not done,
  they stop there. The rows of what they can perceive go on being written every five seconds, and when the sums are done the
  people catch up on them, 240 ticks a frame. At her own pace nothing is seen of this. Run fast, the people fall behind the
  ship for some seconds once, at his first word.
- **The night is the same however long the sums took** [M]: in the page, on the 1912 watch on its recorded orders, the boats
  are uncovered 20.4 min after the touch and ordered at 42.0, the people end at ffe4fdb5 on tick 1,892 with 1,042 in boats,
  exactly as headless with `S.fitted()`; gone back to minute 60 and played on, the same again; the watch's own fingerprint
  is the model's (0ae90224 at step 37,792).

## 2. What it leaves

- The people's own pace is still unfitted, and the picture still shows it: forty minutes after the touch 2,112 of 2,201 stand
  on the boat deck, although no boat is ordered until minute 42. Why, measured on that night: all 1,724 sleepers are awake
  within ten minutes (575 by the shock, 350 by the engines, 604 by her slope, about 190 by noise, knocks and their own kin),
  and 1,956 go to look.
- That needs the record, not my judgement. A research note is being written for it
  (`docs/research/RESEARCH_who_was_awake_and_on_deck_v1_2026-12-01.md`): who was asleep, who was woken by what, when each
  class was roused, how many were on deck when.
- The page's own boats line (the boats reader's) and the lane's boats still differ on one screen: the reader's first boat is
  away at 66.5 min, the lane's at 50.

## 3. Next

1. The people's pace, against the research note's numbers.
2. Then as the hand-off has it.
