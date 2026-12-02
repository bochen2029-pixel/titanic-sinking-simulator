# Minds at scale, v12: the people in the page, the far view

Written 2026-12-01, about 21:00 CST, on the home PC, on Bo's word: "go with the lantern idea, move it up". It adds to v11,
whose section 4 is the whole idea; this is its first step, the far view.

**New in the lane with this note:** `site/parts/90_people.js` (a button, "People", in the page's display row);
`crowd/crowd.js` bundled into the page by `tools/build_site.js`; the recorder's `write()` and `adopt()`; `X.watchCues`;
`tools/people_site_test.js`, 8 rows, all passing; `crowd_tests` 40 rows, all passing [M]. `dist/` is rebuilt
(`app.b101894aac.js`). Nothing under `core/` is touched.

## 1. What it is

Her 2,201 people as points of light through her hull, each on their own deck in their own compartment. Dim blue asleep,
pale awake, straw uneasy, amber concerned, red sure of danger; no light once they have left her. They ride the ship's own
frame, so they trim and list with her. Pictures of the 1912 watch: `results_2026-12-01/e141_people_profile_2min30.png` (two
and a half minutes after the touch: 900 still asleep, the forward decks already straw and red) and
`e141_people_quarter_7min.png`.

## 2. How it is joined to the page

- **The engine runs beside the model, in the page.** Every five seconds of her time the part writes one row of what her people
  can perceive (the recorder's `write()`, on the model as the page has stepped it) and the people take one tick on it.
- **It reads and feeds nothing back.** The people's bridge has no wheel in the page (no `conn`); its orders move people only.
- **The people in the page are the people headless, to the fingerprint** [M]: on the 1912 watch on its recorded orders,
  f31d675a at tick 493 and 643f3d96 at her end, the hand-off's own number for `night1912`; the watch's fingerprint is the
  model's (0ae90224 at step 37,792) with the part running.
- **Going back.** The people's night is a function of the rows and the seed, so the part keeps no history of its own: at a
  scrub it takes the rows already lived (`adopt()`) and brings the people up to that minute again (under two seconds at the
  night's end). Played on, they end as before [M].
- **What is the engine's and what is [appearance].** The engine's: who is in which deck slab, awake or asleep, how alarmed,
  aboard or gone. Appearance: where in the slab a point stands (a hash of the person and the slab, inside her shell at that
  height), its colour and size, the glide between two places.

## 3. What the pictures show, and what they show up

- The waking of the ship is seen: it starts forward and low and spreads aft and up in a few minutes.
- **It shows the lane's known wrong plainly:** forty minutes after the touch 2,117 of 2,201 stand on the boat deck. The time
  scale is far too fast (the hand-off's first known wrong), and the picture makes that impossible to miss. Fitting the
  bridge's and the people's rates to the record is now worth more than it was.
- The page's own boats line (the boats reader's, fitted to the record) and the lane's people disagree on the same screen: at
  forty minutes the page says no boat is away, and at ninety the lane's people have 80 in boats. One of the two must be
  retired from the page before this is shown to anyone; the honest order is to fit the lane first.

## 4. Not done

- The middle and near views of v11 section 4 (lanterns with bands and halos, the beam, silhouettes, the chosen person's card),
  and the lines at the boats.
- The part is not in `tools/gate.js`'s list, has no paragraph in `CLAUDE.md`, and the User Guide does not know it. `dist/` is
  this branch's own; the full gate has not been run on it. Run so far: `people_site`, `crowd_tests`, `clock_tests`,
  `build_site --check`, and `layout_site` (60 states at 6 sizes with no fault, with the new button in the display row): all pass.
- On a phone it draws the same 2,201 points; no lighter form yet.
- After her break the points go with the ship's own drawing (the page hides her for her fall).

## 5. Next for the picture, in order

1. Fit the time scale (the bridge's rates against the record's 45 minutes to the boats), so the picture is of a night that
   could have been.
2. The lines at the boats, drawn along the rail by quarter.
3. News as light: first-hand sharp, hearsay hazy (the claims are already in the people's state).
4. A chosen person: the card, then the beam and the view from their eyes.
