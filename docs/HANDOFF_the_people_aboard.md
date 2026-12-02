# Handoff: the people aboard (the crowd lane)

A living file. Whoever works this lane updates the section "State" before stopping. To resume in a new session, paste this one line:

> Read `C:\temp\titanic-wt-crowd\docs\HANDOFF_the_people_aboard.md` and carry on from its "Next".

**The lane's home is Bo's home PC** (the machine with `C:\Titanic_Sim`), since 2026-12-01 18:00, on Bo's word: "this will be the permanent home from now on". It is at the same path as on the laptop, but as a git repository of its own, with no `C:\code\titanic-sinking-simulator-main` behind it. The laptop's copy (`wt/crowd` at `8091d52`) is behind: nobody writes there without first taking the patches from here (the plan's section 4).

How the two machines stand and how the lane is carried between them: `docs/PLAN_two_machines_one_baseline_and_the_next_slices_v1_2026-12-01.md`. Never push from this repository: it holds six papers in the laptop's wording.

## What this is

Bo's Titanic simulator has the ship solved well enough (flooding, motion, plant, boats, break, fall). This lane adds the 2,201 people as individuals whose behaviour is **emergent, never scripted**: punch any holes (or none), give any orders, and what people perceive, tell each other, decide and do must follow from that night alone. The aim beyond Titanic is a reusable method for large social simulation that feels fully alive on a small budget of model calls, mixing old-school simulation (rates, graphs, counts) with typed decisions (Jev), language models (words), vision models (audits) and small networks, each only where it earns its place by measurement.

## Where everything is

- **Lane:** `C:\temp\titanic-wt-crowd`, branch `wt/crowd`, a git repository of its own (the commits live in this folder: if it is lost, they are lost). Its branch `laptop-main` is the laptop's main at join 25, on the public 0.3.0; its remote `public` is `C:\Titanic_Sim`, for fetching only. Never pushed. `C:\Titanic_Sim` itself is untouched. On the laptop one untracked brainstorm stayed behind (`docs/BRAINSTORM_the_people_aboard_v1_2026-12-01.md`).
- **Engine:** `crowd/crowd.js` (one file, outside `core/`, a library: it reads a RECORDED physical night and can never move the model). **Words:** `crowd/words.js` (a writer of candidate lines for a typed act, a guard, a picker; `tools/crowd_talk.js` prints two exchanges from real nights).
- **Tools:** `tools/crowd_tests.js` (the gate for this lane: must end `CROWD TESTS: PASS`), `crowd_run.js [scenario]` (one night as a table), `crowd_boats.js` (all nights, one line each), `crowd_news.js`, `crowd_seat.js` (what a mind would be sent), `crowd_scenarios.js` (`world(name)`: the punched-hole nights none mid mid4 bow stern fast port1, `bow` being the 1912 damage; `watch(name)`: nights recorded from the model under way, quiet astern stop hardover night1912 ice iceFar (the ice 1.85 km ahead at the start; `opts.kn`, `opts.lead`); `live(name)` and `conn(w)`: a watch recorded as the people live it, with its port), `crowd_watch.js [watch]` (a watch night as a table), `crowd_personas.js` (stand-in minds for the bridge: `PERSONAS`, and `CONN` for a seat with the wheel and the engines), `crowd_conn.js [astern|ice]` (the ship answering the bridge: two tables). **In the page:** `site/parts/90_people.js` (the button "People": 2,201 points of light through her hull; `TitanicApp.crowd.state()` and `.at(i)` for the suites), with `crowd/crowd.js` bundled by `tools/build_site.js`; its browser suite `tools/people_site_test.js` (must end `PEOPLE SITE TEST: PASS`; it needs `node_modules`, here a junction to `C:\Titanic_Sim\node_modules`, and `node tools/build_site.js` after any change to `crowd/crowd.js` or the part).
- **Design notes, in order:** `docs/DESIGN_minds_at_scale_v1 … v8_2026-12-01.md`. v5 is the conceptual frame (read it first); v4 has the network-or-code evidence and the boats; v6 the watch under the people; v7 and v8 the designer's seat (v8 also holds the "writer and picker" design for words); v9 the ship answering the bridge (the conn); v10 the night's Jacobian, the two-second window of the first order, and what carries to another vessel; v11 the lookout's dice, and section 4, a brainstorm on how the people might be drawn (Bo: "go with the lantern idea"); v12 its first step built, the far view in the page.
- **Experiments:** `docs/research/experiments/e125 … e134*.js`, outputs in `results_2026-12-01/`. Each writes nothing itself; outputs are saved by redirecting.
- **Scratch (not tracked):** `C:\temp\titanic-crowd-scratch\` holds one-off patch scripts; safe to delete.
- **Bo's maths tool:** `C:\code\abacus\` (see the main repo's `docs/ABACUS.md`). Not used in this lane yet.

## How the engine works, in ten lines

1. `ground()` makes a walking graph of the model's 250 deck slabs. `record()` runs the real core and keeps what people can perceive every 5 s: water depth per slab, trim, list, lights, each davit's height above the sea.
2. `population()` invents 2,201 people (class or department, sex, child, party, berth, awake). All shares are bets.
3. A person holds **claims** (18 subjects: water in compartment z; the order to rouse; the order to abandon), each with how sure, removes (mouths passed through), origin. Claims copy between people in the same slab, weaker each mouth, weighted by who speaks.
4. Evidence raises an alarm level A (0 to 4). Each possible act has a **rate**; a keyed exponential clock fires when the rate's integral passes its threshold. So a night is its seed, is the same at any pace, and two nights share random numbers (one changed thing is measured by rerunning).
5. Passengers choose by a small law (`netRates`: 5 cues in, 3 rates out; 66 hand-written weights equal to `lawRates` in words). `opts.law` puts any stand-in in that seat.
6. Crew have duties: engine crew telephone, deck crew walk up to report, stewards report or rouse their sections, messengers carry the bridge's orders on foot.
7. The **designer** (`opts.designer(zones)`, default `S.designer`: the flooding core run on the compartments he was told of) is sent for at the first word of water and says whether she floats; the bridge holds or orders the boats on his word. The **bridge** decides from what has reached it only (`bridge()`), asked afresh only when its view changes; `opts.bridgeMind` puts a mind in its seat and it answers with standing orders (rates), may send men to sound the ship and set the rule at the boats. With `opts.live` (a recorder: the watch recorded a row at a time, as the people live it) and `opts.conn` the seat also has the wheel and the engines: its orders (`ship: [{ type, value, after, when }]`) leave as plain data through `opts.port`, which the tool gives to the watch through the watch's own log (v9). With `opts.lookout` (`{ eyes }`) the call of ice is the people's own lookout's, a keyed chance that rises as the ice nears (`X.sight`; v11), in place of the watch's sighting rule.
8. **Pivotal decisions** go through `decide()`: recorded, replayable, overridable (one flipped = one counterfactual label).
9. **The boats:** `opts.boats` = the boats reader (`core/readers/people.js`, unchanged). Its step runs on the people standing in line on each quarter of the boat deck.
10. Every event records its cause. Tests walk the chains: nothing may change before someone could perceive a difference.

## Rules of the lane

- Run `node tools/crowd_tests.js` before any commit; put new behaviour behind a default that leaves existing nights identical to the fingerprint, and check it.
- No clock since the collision anywhere in `crowd.js` (a test greps for it). No rule may mention class to produce class outcomes.
- Measure before claiming: tag claims [M] measured, [R] read, [D] derived, [B] bet. Judge a stand-in mind by the night it produces, never by its error on questions (v4, the formula that emptied a floating ship).
- When pooling scores across held-out folds, rank within each fold (my `e130` mistake, corrected in v4).
- Do not push, deploy or post. Bo said to ignore GitHub and Reddit for now. Do not touch `core/` or the main checkout.
- Jev is NOT wired on this machine (no key in the environment; no code calls it). Everything so far is keyless. Sockets for it exist: `decide()` minds, `opts.law`, `opts.bridgeMind`, `tools/crowd_seat.js`.
- Bo's style: plain words, results first, be honest about what is a guess, say when you were wrong.

## The findings so far (all on this scaffold, under its guesses)

- **Spine and crowd.** Redrawing 1,316 passengers' dice moves ship-wide timing about a minute; redrawing the bridge's moves it by minutes (e126). One bridge decision moves 125 to 332 people's fate in the boats; a passenger's leave-or-wait a median of 0 (e131).
- **Channels carry the night:** telephones, stewards' first act, messengers. Fright without facts and queue width: nothing (e128, e131).
- **Selector = a lookup by kind of decision** (e130 rescored). **Crowd's law = a small fitted network beats tables** 3 to 12 times on an unseen damage, teacher being the engine's own law (e132).
- **The boats** produce part-empty port boats and full starboard ones from the rule alone; "fill her" takes all 1,178 places.

## Known wrongs

- Time scale far too fast (boats ordered at 9 to 12 min, all away by 93; the record: 45 and 145). Not fitted on purpose.
- Population invented (279 children; nothing keeps third class below).
- Space is 250 slabs, not rooms and stairs. Zone 9 has no boat-deck slab (people pass under via A deck).
- The engine ticks everyone every 5 s; it should wake people on events.
- On a watch the model heels 4.4 deg at the touch and the people take it at face value: the whole ship is awake in four minutes on the 1912 watch (the physics lane's early roll). Steam blowing off and rockets are recorded or known but not yet cues.

## State

**As of 2026-12-01 16:30 CST.** `crowd_tests`: 33 of 33 PASS (about 80 s; the designer's sums are the slow part). Nothing uncommitted after the commit "words by a writer and a picker"; nothing pushed.

**As of 2026-12-01 21:10 CST, on the home PC.** `crowd_tests`: 40 rows PASS (about 190 s); `people_site`: 8 rows PASS (about 50 s); `layout_site` PASS with the new button (60 states at 6 sizes); `clock_tests` and `build_site --check` PASS. Built since the lane came here: the ship answers the bridge (v9); the night's Jacobian, measured (v10); the lookout's dice (v11); the people in the page, the far view (v12). Nothing uncommitted; nothing pushed. The part is not yet in `tools/gate.js`'s list or in `CLAUDE.md`, and the full gate has not been run on this branch's `dist/` (v12, section 4).

**Carried to the home PC, 2026-12-01 18:00 CST,** from the archive made at 16:32. There: `crowd_tests` PASS in 117 s (Node 24.16.0), and the five boats-off fingerprints below with their event and tick counts are the laptop's to the bit. The lane is `wt/crowd` at `65e0750` (the laptop's `8091d52` as one commit; its tree is `ad1bfa33269a8db34b4bf0debae566f7d679b914`), then the plan, then slice 1.

Done, in order: scaffold (v1) -> claims (v2) -> spine and crowd, e126 to e128 (v3) -> e129, e130; the boats; e131, e132; the law's hook (v4) -> the bridge as a seat, sounding, personas; e133, e134 (v5) -> the watch under the people, the master; e135 (v6) -> the designer's seat, a slope that must last; e136 (v7) -> how long she has; e136b the wrong turn (v8, section 1) -> words by a writer and a picker: `crowd/words.js` (seven acts, about 110 frames, a guard that refuses a line nearer the source or surer than the claim held, a picker by rule with a socket for a mind), `tools/crowd_talk.js`; e137 (v8, section 2) -> the ship answers the bridge: `X.recorder`, `opts.live`, `opts.conn`, `opts.port`, the watch `ice`, `CONN`, `tools/crowd_conn.js`; e138 (v9) -> the night's Jacobian, e139; the window of the first order, e139b; `orders1912(delay)` in the personas (v10) -> the lookout: `opts.lookout`, `X.sight`, `P.sightR` / `sightV` / `sightN`, the watch `iceFar`; e140 (v11) -> the far view in the page: `site/parts/90_people.js`, the recorder's `write()` and `adopt()`, `X.watchCues`, `tools/people_site_test.js`; two pictures, e141 (v12).

Numbers to check a build against (seed 1912): boats off, presets: stern 8fae144f, bow bd72f069, port1 fdd2436f, mid4 86d6af1f, fast 92b907f3. Bow with boats, no mind, no designer: 1555b0fa. Watches with boats: quiet 99d7740a (0 events), astern 39e53a04, stop 2d8491af, hardover 1056b108, night1912 643f3d96. Lived with the conn: astern with the master countermanding, the people 195861af on the watch 16d867ee; `ice` with "the 1912 orders" in the seat, the watch 0ae90224 at step 37,792, the model's own 1912 watch. The Jacobian (e139): participation ratio 3.9 / 2.9 / 2.8 on the 1912 damage, six large holes and the 1912 watch; she is lost only if the first order comes 19.5 to 21.5 s after the lookout's call (e139b). The lookout (e140): half of lookouts call the ice by 497 m, a tenth by 898, nine tenths by 330; seed 1912's calls it at 118.394 s into `iceFar`, 513 m off; with the officer's order 20.5 s on, of 5,000 lookouts 31.5 % clear, 16.4 % holed along the side and afloat, 45.9 % stem into the ice and afloat, 6.1 % lost. In the page, the 1912 watch on its recorded orders: the people f31d675a at tick 493 (40 min after the touch) and 643f3d96 at tick 1892, her end, as headless. The question ladder: 4,279,845 -> 100,109 -> 11,634 -> 1,214 / 213 -> 29 a night (e134). The bridge's seat: asked 5 to 23 times a night (e133). With the designer: holes aft and four holes amidships, nobody leaves (were 1,005 and 864); bow, boats ordered at 8.1 min, 1,005 leave; his minutes left: fast 73 / 54 / 13 against 67 / 54 / 11 in truth; bow 88 / 15 / 5 against 151 / 78 / 26 (e136).

How the gating works (keep it): a watch's additions test `W.cue` (set only by `record(..., watch)`); the boats test `st.boats`; the designer tests `st.designer`; a mind on the bridge `st.bridgeMind`; the wheel and the engines `st.conn`; the people's own lookout `st.lookout`. So each earlier kind of night never changes; check with `C:\temp\titanic-crowd-scratch\fp.js` (prints the five boats-off fingerprints) after any edit to `crowd.js`. If the scratch folder is gone, the script is ten lines: for each of stern, bow, port1, mid4, fast: `S.world(name, { tEnd: 3 * 3600 })`, population seed 1912, `X.create(G, W, pop, {})`, run to `W.tEnd + X.DT`, print `X.fingerprint`. Clock purposes per person are 0 to 11 (0 other side, 1 wake, 2 look, 3 up, 4 patience, 5 talk, 6 party talk, 7 board, 8 reassure, 9 turn in; 10 and 11 free). Intents: 0 idle, 1 look, 2 regroup, 3 up, 4 rounds, 5 report, 6 message, 7 home, 8 done (on the boat deck), 9 inspect (sounding), 10 summoned (the designer). `words.js` reads nothing of the engine and writes nothing into it: a line is appearance, the claim is the truth.

Bo's rulings so far: the home PC is the lane's permanent home, and the two mains stay as they are until the next build (2026-12-01, 18:15); do not push; ignore GitHub and Reddit; C++ or JavaScript is my call (JavaScript for now); the heel at the touch: handle it whichever way stays dynamic and is not more trouble than it is worth (done on the people's side: a slope must last). Bo's brainstorms are prompts, not orders; answer them briefly in the next design note and take what fits (his "reverse Jev", a fast writer of candidate lines with Jev as picker, is v8 section 2 and `words.js`).

## Next (Bo: "proceed"; in order)

1. **Fit the time scale** (v12, section 3): forty minutes after the touch 2,117 of 2,201 stand on the boat deck, and the picture now shows it. The bridge's rates against the record (the boats at 45 min), then the people's. The page's own boats line and the lane's people disagree on one screen until this is done.
2. **More of the ship's orders through the port** (the watertight doors, the pumps: `Night.door`, `Night.pump`); **the officer of the watch as a person,** and the men berthed in her bow (v11, section 3).
3. **Asking as an event** in `crowd.js` (beside 'hears' and 'is told it is nothing'), so that every turn of an exchange in `crowd_talk.js` is the engine's own act and not the tool's choice; then lines for whoever stands near a chosen person, every tick, as a feed.
4. **Soundings carry depth** (a claim gets a magnitude), so the designer can share the damage out among compartments (he is short by half on the 1912 damage for want of it). **The bridge's rates** against the record (to the boats at 45 min).
5. **More seats** (pattern: `pop.master`, `pop.designer`): chief engineer. **The picture's next steps** (v12, section 5): the lines at the boats along the rail; news as light; a chosen person's card, beam and eyes. Then the part's row in `tools/gate.js`, its paragraph in `CLAUDE.md`, and one full gate.
6. Keyless leftovers: the swap; counts against people; steam and rockets as cues; a baked table of who can see or hear whom. With a Jev key: `e132` with Jev as teacher; the name test; a baked phrase bank.

Open questions for Bo, none blocking: what he makes of v11 section 4 (the people as lanterns, news as light, a beam for attention; the far view and the lines at the boats first); real names on seats (so far "the master" and "the designer", unnamed); whether to move this lane out of `C:\temp`.