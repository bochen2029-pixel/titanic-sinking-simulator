# Plan: two machines, one baseline, and the lane's next slices

Written 2026-12-01, about 18:30 CST, on the second machine (the one with `C:\Titanic_Sim`), from the archive of the laptop's
crowd worktree (`titanic-crowd-winmerge-002.7z`, 16:32) and its session's log. Tags: [M] measured here, [R] read, [D] derived,
[B] bet.

## 1. What was found

The two machines do not hold the same Titanic, and neither is simply the later one. They parted on 24 November, at the release.

| Tree | Where | What it is |
|---|---|---|
| public 0.3.0, `51ad05e` | both (as the working `a3b8c6e`) | the release: join 24 and the five-men mend, six papers reworded [R] |
| public main, `cacf21c` | this machine, and GitHub | 0.3.0 and three text commits of 24 Nov, 18:20 to 18:55: the counts 4,852 and 485, User Guide 1.14.1, boiler room 1's place. 14 files [M] |
| the laptop's main, `2ce441e` | the laptop | 0.3.0 and join 25 (candidate 3, gated 15:20 to 16:43 on 24 Nov): her crushed bow closed, plain words on the order line, User Guide 1.15, M9 in the BACKLOG. 44 files, the six papers in the laptop's wording among them [M] |
| the crowd lane, `8091d52` | the laptop (`wt/crowd`) | the laptop's main and 45 new files of 1 December, 11:53 to 16:30. No existing file was changed [M] |

- **The model is the same on both.** Nothing under `core/`, `data/`, `out/` or `app/` differs between any of these trees [M]. The
  differences are the page (`site/app.js`, three parts), six suites, the guide, the README, CHANGELOG and BACKLOG, the link's picture.
- **The lane runs here as it ran there, to the bit.** `node tools/crowd_tests.js` ends `CROWD TESTS: PASS` (117 s on this
  machine, Node 24.16.0), and the five boats-off fingerprints with their event and tick counts are the laptop's: stern 8fae144f,
  bow bd72f069, port1 fdd2436f, mid4 86d6af1f, fast 92b907f3 [M].
- **The public main's corrections never reached the laptop,** and join 25 never reached the public. The note left for the laptop
  on 24 November (`C:\Titanic_Sim\_archive\2026-11-24_drive_0.3.0\for_the_laptop\README.txt`, two patches) said this would
  happen. The laptop's page and guide still say 4,408 columns (4,400 in the Evidence tab) [M].
- **Join 25 and the public corrections overlap.** A trial merge (base `51ad05e`; it wrote no branch and no file) conflicts in nine
  files: `CHANGELOG.md`, `README.md`, `site/index.template.html`, `dist/index.html`, `docs/guide/src/01-the-simulator.md`,
  `docs/guide/src/guide.json`, `tools/make_assets.js`, and both `og.png`. `BACKLOG.md` merges by itself [M].

What the archive did not carry: the laptop's git history (the worktree's `.git` was a pointer into
`C:\code\titanic-sinking-simulator-main`), so the lane's eleven commits are one here; the untracked
`docs/BRAINSTORM_the_people_aboard_v1_2026-12-01.md` of the laptop's main checkout; `C:\code\abacus`. This machine also has an old
copy of the working repository, `C:\titanic-sinking-simulator-main` (613 commits, to join 17 on 23 November): too old to help.

## 2. What was set up here, and what was left alone

- `C:\temp\titanic-wt-crowd` is the archive, unpacked at the laptop's own path, and now a git repository of its own:
  - `laptop-main` (`6c259ab`): the laptop's main as the lane was cut from it, on top of the public `51ad05e`;
  - `wt/crowd` (`65e0750`, then this plan): the lane. Its tree at `65e0750` is `ad1bfa33269a8db34b4bf0debae566f7d679b914`.
  - Its one remote, `public`, is `C:\Titanic_Sim`, for fetching only: its push address is a dead name. It must stay so. The six
    papers in the laptop's wording carry names the publishing step removes, and this repository holds them.
- `C:\temp\titanic-crowd-scratch\` is the laptop's scratch folder (`fp.js` and the patch scripts), with the worktree's old `.git`
  pointer kept as `laptop_worktree_git_pointer.txt`.
- `C:\temp\titanic-session-002\conversation.md` is the laptop session's words without its tool calls (229 KB of 3.9 MB).
- Left alone: `C:\Titanic_Sim` (nothing written, staged or fetched into it), the two archives in `C:\`, the old copy.

## 3. The two mains: what to do, and when (Bo's call; nothing is done)

**Recommended: do not hold the lane for it.** The lane touches no file that either main changed, so it sits equally well on
either. Reconcile the mains once, on the laptop, where the history and the gate are, before the next thing is published.

How, when Bo says:

1. On the laptop's main, `git am --3way` the two patches of 24 November. Expect the nine conflicts above, not a clean apply: the
   note tested them on `da384d1`, and join 25 has since reworded the same sentences.
2. Settle each by one rule: **join 25's words, the public's figures.**
   - The counts: both are right. 485 paths on the 1912 damage are join 25's 286 and its 199 that hold until the sea breaks them.
     Keep join 25's sentence and add the total. Columns: 4,852 everywhere (the page's head, the Evidence tab, the guide's chapter 10,
     and the comment in `site/parts/55_girder.js`, which both sides still have wrong).
   - The CHANGELOG keeps both sections: join 25, then "After the release".
   - `guide.json`: neither 1.15 nor 1.14.1 is the merged text. Build 1.16 from it.
   - `og.png` and `dist/`: made again by `tools/make_assets.js` and `node tools/build_site.js`, never merged by hand.
3. `node tools/gate.js`, then the publishing step with its rewording of the six papers, as on 24 November.

The public main's "left for the next build" list (the clock's "11:60 pm", "Still aboard" short by the 120 in boats at the davits,
the app's self-test at 225 %) and join 25's M9 (her roll at the touch) belong to that same build.

## 4. Keeping two machines level from now on

- **One writer at a time.** The lane is worked on one machine until it is carried to the other.
- **Carry history, not folders.** From the laptop: `git -C C:\code\titanic-sinking-simulator-main bundle create crowd.bundle main wt/crowd`,
  then here `git fetch <the bundle>`. That brings the real commits, which a zip of a worktree cannot.
- **From here back to the laptop:** `git format-patch 65e0750..wt/crowd`, then `git am` on the laptop's `wt/crowd`.
- **The check that the two are level,** to run once on the laptop: `git rev-parse 8091d52^{tree}` must print
  `ad1bfa33269a8db34b4bf0debae566f7d679b914`. If it does, the patches apply exactly. If it does not, something was uncommitted
  when the archive was made, and `git diff 8091d52` there against this tree says what.

## 5. Where the lane stopped

After "words by a writer and a picker" (16:30): 33 test rows, nothing uncommitted. Bo's last word was "proceed to next". The
hand-off's Next, unchanged: (1) a spine order forks the physical night; (2) the night's Jacobian; (3) asking as an event, then a
feed of lines; (4) soundings that carry depth, and the bridge's rates against the record; (5) more seats, and the page.

## 6. The next slices, as I would build them

### Slice 1: the ship answers the bridge

Today the physical night is recorded whole, then the people live on the recording. So an order from the people's bridge can
change nothing. Two ways to mend it:

- **Record in step (recommended).** The people's step reads only its own tick's row of the recording, never one ahead [M: every
  read of `W` in `crowd.js` is at `st.k`]. So the watch can be stepped five seconds at a time just before the people's tick, and
  an order the bridge's seat gives at tick k goes into the watch before row k + 1 is recorded. No fork, no splice.
- **Fork and record again** (the hand-off's wording: `Night.forecastOf`, then re-record). Needed only for a rerun that changes one
  order of a night already played. It is the Jacobian's tool, not the night's.

The design, keeping the lane's first rule (`crowd.js` never holds a sim):

1. `record` gains a form that gives its rows on demand: `X.recorder(sim, stepFn, G, stations, watch)` with `row(k)`. `record` as it
   is becomes "the recorder run to the end", so every night recorded today is the same to the fingerprint.
2. The seat's orders leave `crowd.js` as plain data: `st.orders.push({ t, type: 'helm' | 'telegraph', value, cause })`, from two
   new acts of the bridge's seat. The law's bridge gives none, so no existing night moves.
3. `tools/crowd_scenarios.js` owns the port between them: after each people's tick it gives new orders to the watch through
   `Night.helm` and `Night.telegraph`, so each is in the watch's own log. An ordered night is then its seed and its log, and the
   model's own replay rule holds.
4. The first use, on Bo's own case: a stand-in master who, come to the bridge on "an order he was not told of", countermands it.
   Full astern is answered by full ahead when he arrives, not ten minutes later by the script.

Its test rows:
- recorded in step with no order given, each of the five watches has today's fingerprint;
- an ordered night replays from the watch's log alone: the same recording, the same people's night;
- nothing in the physical night differs before the order's tick, and no person acts differently before they could perceive it;
- the countermanded night differs from the scripted one after the master's order, and the stern's fright is shorter.

Named risks: the watch's hand-over (`Night.over`) must end the recorder as it ends `record` today. An order that moves the ship
moves the cues by the next tick, so the bridge can chatter: its seat stays "asked only when its view changes". On a night with
ice, an order before the touch changes the encounter itself. That is wanted, and is the first place a people's decision can save
or sink her, so its first run gets a table of its own.

### Slice 2: the night's Jacobian

Columns: every pivotal decision of a night (118 on the 1912 damage with boats) and every answer of the bridge's seat (19), each
flipped once on the same dice. Rows: the 2,201 people's fates. About 140 reruns of 1.2 s on a recorded night [D]. The singular
values come from the small Gram matrix by plain iteration, in a tool, with no library. Output: how many directions carry nine
tenths of the change, on three nights (the 1912 damage, six large holes, the 1912 watch), and which seats they are. After slice
1 the orders to the ship are columns too, each by a fork.

### Slices 3 and 4

As the hand-off has them: asking becomes an event of the engine, so every turn of an exchange is the engine's own act; then lines
for whoever stands near a chosen person. Then a claim gets a magnitude (a sounding's depth), so the designer can share the damage
out, and the bridge's rates are set against the record's 45 minutes.

### Three things the repository already has that the lane does not use yet

- **Real people for first class.** `data/rooms/occupants_1912.json` (the Cave list) and `core/readers/cabins.js` put names in
  staterooms. The lane's population is invented; first class need not be.
- **Rooms, doors and walks.** `core/readers/roomnet.js` (rooms joined by the doors the plans name) and `core/readers/places.js`
  (named places and walked metres between them) answer the known wrong "space is 250 slabs, not rooms and stairs".
- **The heel at the touch is partly a known fault.** BACKLOG M9 (join 25): the ice's side force is counted twice in her roll,
  20.9 degrees where once gives 12.9. The lane worked round it on the people's side; when M9 is mended the people's rule
  "a slope must last" should be measured again, not assumed.

## 7. What Bo decides

1. **Where the lane lives now.** Here until further word (then section 4's patches carry it back), or the laptop stays its home
   and this copy is for reading.
2. **The two mains:** leave them until the next build (recommended), or reconcile now on the laptop.
3. **Slice 1 as designed** (recorded in step, the port in the tool), or the hand-off's fork first.
