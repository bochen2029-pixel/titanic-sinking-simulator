# Minds at scale, v17: asking, a chosen person, and class as geography

Written 2026-12-01, about 23:40 CST, on the home PC, carrying on from the hand-off's "Next" (Bo: "proceed"). It adds to
v16, whose section 6 named these three in this order.

**New in the lane with this note:** five switches in the engine, all off by default (`P.asking`, `P.gates`,
`P.roundsOnOrder`, and population's `berths`; the ground's `plan`); `crowd/plan.js` (her plan, made from the room tables
by `tools/crowd_plan.js`); `X.story` and `tools/crowd_person.js`; the chosen person in the page (a click, a ring, a card
in the Run tab); new frames in `crowd/words.js`; `tools/crowd_talk.js` rewritten on the engine's own turns; e143; 50 test
rows and 12 in the page's suite, all passing [M]; `layout_site` passing with the card [M]. `dist/` is rebuilt
(`app.b5fa061f8f.js`). Nothing under `core/` is touched, and every unfitted night is the night before, to the fingerprint
[M: the five of the hand-off, and v16's own fitted night reproduced with the new switches off, 587170c8 and 684 in boats].
Tags: [M] measured this session, [R] read, [D] derived, [B] bet.

## 1. Asking as an event

**The record [R].** Mrs Ryerson's affidavit (US Senate Inquiry, Day 16; fetched and read this session,
https://titanicinquiry.org/USInq/AmInq16Ryerson01.php). Awake, she heard the engines stop, rang, and asked her steward
what was the matter: "There is talk of an iceberg, ma'am, and they have stopped, not to run into it." She told him to
keep her informed if there were any orders. About ten minutes after twelve "a passenger ran by and called out, 'Put on
your lifebelts and come up on the boat deck.' I said, 'Where did you get those orders?' He said, 'From the captain.'"
She went back at once, told her own to dress and roused her husband and children. So the question was put to a
passenger, not a steward (v16 had it loosely), and what decided her was the source he named.

**What was built** (`P.asking`). A turn of an exchange is an act of the engine: `asks` (who, of whom, about what), then
`is answered` (by whom, about what, how sure, at how many removes) or `is told it is nothing`. The one asked says what
he holds and no more.

- **A passenger given an order by another passenger asks where he had it.** If the teller carries the order (he had it
  from the crew), it passes as the crew's own word (`kSourced` 0.95, the crew's weight) and not as a stranger's (0.7).
  That is the whole of the change in the numbers: 0.9 becomes 0.86, which a person acts on, where it was 0.63, which
  they do not.
- **If the teller has it only on hearsay** it passes as talk, and the asker keeps a question for the next crewman by.
  A crewman who holds the order gives it; one who holds none says so, and the talk is worth half as much for his
  saying it (`deny`).
- **Someone uneasy asks a crewman by**, as before, but now a named crewman answers, and may give the order if he has it.
- Every claim also keeps whose mouth it came by (`st.via`), for the card of section 2.

**What it gives [M: e143, the fitted night of section 4, seeds 1912 / 7 / 42].**

| | Seed 1912 | Seed 7 | Seed 42 |
|---|---|---|---|
| Questions put, and by how many passengers | 2,776 by 892 | 2,325 by 933 | 1,578 by 717 |
| "What is the matter?" to a crewman | 1,588 | 1,453 | 1,086 |
| "Where did you get those orders?" to a passenger | 838 | 867 | 492 |
| "Is there such an order?" to a crewman | 350 | 5 | 0 |
| Passengers who hold the order firmly, with asking / without | 1,146 / 815 | 1,213 / 770 | 1,207 / 1,023 |
| Of them, had it from a passenger, with / without | 611 / 10 | 779 / 27 | 463 / 25 |
| Women who lived her sequence (told it is nothing; later a passenger names the crew; she goes for her own) | 4 | 3 | 0 |
| Left in boats, with / without | 715 / 708 | 700 / 703 | 641 / 647 |

- **It changes who holds the order, not how the night ends.** Between two and four hundred more passengers hold the
  order firmly, most of them having it from another passenger. The boats' totals move by less than the seeds differ.
- **A passenger who has it on hearsay almost never answers** (0, 2, 0): where someone carries the order, he is the one
  heard. The hearsay turn and the crewman's denial are held by a test set up by hand.
- **Her sequence is rare** (4, 3 and 0 women in a night), as it should be: it was one woman's.
- **The words.** `tools/crowd_talk.js` now chooses only whom to follow; each line it prints is written for a turn the
  engine made (`Wd.turn`). New frames: the question of source, the answer naming it, the question to a crewman, his
  denial. The guard holds: a passenger who had it at one remove may say "From the captain"; at two, "My steward told
  me: captain's orders"; on hearsay, "It is what I heard." Output: `results_2026-12-01/e143_crowd_talk_seed1912.txt`.

## 2. The chosen person, in the picture

- **Choosing.** With the People shown, a click on a light chooses that person (the nearest light within 18 px; not while
  a damage tool is in hand). The card has "Choose someone" (a keyed draw among those aboard) and "Clear".
- **What is drawn [appearance].** A white ring on their point and smaller green rings on their own people still aboard.
- **The card** (the Run tab, "One of her people"; it shows only while the People are shown). Five parts, all from
  `X.story(st, i)`, the engine's own account: what they saw for themselves; whom they asked and what they were told;
  what they hold and whose word it is (from whom, at how many removes from whom, how sure); what they did; where their
  own people are and how many decks below. No line on it was said by anyone: the words of `crowd/words.js` are not used
  there.
- **Tests [M].** The card's story in the page is the story headless at the same tick, character for character; the ring
  rides the point; a click on a person's light chooses them. `tools/crowd_person.js` prints the same card headless.
- Picture: `results_2026-12-01/e144_people_chosen_70min.png`.
- Not built: the beam, the view from their eyes, the feed of lines near them.

## 3. Class as geography

**Her plan** (`crowd/plan.js`, by `tools/crowd_plan.js` from `data/rooms`). Each deck's space in one compartment on one
side is one quarter: first class, second, third, working spaces and crew, or open deck. The rule: the class whose named
rooms cover the most deck there. Seventeen exceptions are listed with their reasons, most of them cabins the tables do
not name by class [B where marked]. A test holds the file to the tables.

**Her people on the fitted night** (population's `berths`).
- The record's own men, women and children in each class [R: British Report, Numbers Saved]: first 175, 144, 6;
  second 168, 93, 24; third 462, 165, 79. Before, the lane had 279 children and far too few men.
- Berthed where her cabins were, by their deck area. That puts 278 of the third class forward and 428 aft [D].
- How they travel is a bet: every child with a woman, a man with them in about half the families, couples, the rest
  alone or by twos.
- 79 stewards have a section of cabins to rouse: 35 first class, 30 second, 14 third [R: about 45 bedroom stewards and
  20 stewardesses counted in a crew list that leaves out 42 names; Hart's "about eight" for the after third class; the
  split is B]. The other 415 have none, and on the order they go up.

**Her barriers** (`P.gates`). A way from a third-class or working space into a first- or second-class one is a gate
to anyone berthed in third class [R: the Report, Third Class Passengers; Hart; Abelseth; Buckley].
- It opens **to the women and children** when a crewman who holds the order to the boats stands at it.
- It opens **to all** when the water is a foot deep at it, when twenty of those kept waiting there have seen the water
  and have word of the boats (it is forced), and when no boat is left.
- A woman whose man is kept at a gate open to her goes on, or stays with him: the same choice as at a boat.
- Someone kept waiting goes to an open gate if it is within ten minutes' walk.
- The men who keep the gates are not people of the engine [stand-in, as the boats' two parties are].

**The rounds** (`P.roundsOnOrder`). A steward rouses his section on the bridge's order, or when the water is in his own
section. Water seen elsewhere he reports. Before, half of the stewards who saw water anywhere roused their people, and
any steward sure of danger did.

**Tried and taken out.** A steward knocking up one sleeper at a time (30 s each). It changed nothing measurable: once
two or three people in a deck's space are roused, the rest are woken by their noise. The limit is the lane's oldest: a
space is a slab, not cabins behind doors.

## 4. What it gives on the 1912 watch [M: three seeds; minutes after the touch]

The six numbers at the boats were searched again on this night (`tools/calibrate_crowd.js`, three searches as the
mechanisms settled; the last, 71 nights: cost 9.86 to 6.94; v16's was 5.23 on v16's night). `reckon` went from 900 to
980 s, to keep the uncovering at twenty minutes with people who bring the bridge its first word about a minute sooner.

| | The record [R] | Seed 1912 | Seed 7 | Seed 42 | Before (v16), seed 1912 |
|---|---|---|---|---|---|
| Boats uncovered | 20 to 25 | 21.4 | 20.0 | 18.6 | 19.6 |
| The passengers called | 35 to 50 (first class) | 39.7 | 37.7 | 36.2 | 37.8 |
| The order reaches half the passengers | | 44 | 42 | 41 | 42 |
| The order to the boats | 45 to 50 | 43.0 | 43.2 | 39.4 | 41.2 |
| Passengers on the boat deck at 20 min | "a few, not many" | 6 | 0 | 0 | 98 |
| Passengers on the boat deck at 40 min | "a few"; "very few people up" | 25 | 43 | 53 | 191 |
| Asleep at 20 min, at 40 min | sleepers back in bed at 10 to 20 | 528, 887 | 537, 776 | 529, 680 | 135, 551 |
| Woken in the first ten minutes, of those asleep: first / second / third class | 14 of 21 witnesses; 7 of 8 in the bow | 45 / 45 / 69 % | 49 / 45 / 71 % | 54 / 48 / 70 % | 85 / 94 / 94 % |
| The first gate opened to the women and children | 45 to 50 (the after third class) | 44 | 45 | 41 | no gates |
| Third-class men still below the boat deck at 90 min | the after quarters' men kept below until about 130 | 302 | 282 | 287 | 0 |
| The first boat lowered | 60 to 65 | 61.0 | 62.5 | 52.7 | 72 |
| In the first six boats, of 365 | 156 | 142 | 162 | 118 | 127 |
| Left in boats | 652 to 671 | 715 | 700 | 641 | 684 |
| In boats: first / second / third class | saved 62 / 41 / 25 % | 47 / 63 / 35 % | 50 / 60 / 36 % | 44 / 61 / 30 % | 33 / 37 / 46 % |
| Women and children in boats, by class | saved 97 / 89 / 42 % | 90 / 98 / 92 % | 93 / 98 / 91 % | 90 / 98 / 84 % | 51 / 49 / 63 % |
| Men in boats, by class | saved 33 / 8 / 16 % | 10 / 38 / 5 % | 12 / 33 / 7 % | 4 / 36 / 2 % | 8 / 19 / 16 % |

The record's "saved" counts 41 to 60 people taken from the sea, whom the model's "in boats" leaves out. The "before"
column's shares are of v16's invented people, who were of other numbers.

- **Three of v16's four wrongs moved.** The first boat is on time on two seeds of three (it was ten minutes late). The
  first waking fell from nearly every sleeper to about half, more in the bow, which is what the weak tally says. The
  boat deck at forty minutes holds a few dozen passengers, not two hundred.
- **The after third class's men are where they were.** On seed 1912, 302 third-class men are below the boat deck from
  fifty minutes to the end, all of them aft (282 are berthed there): 198 in the after well deck, the rest on E and G
  decks under it, behind gates open only to the women and children. The class as a whole leaves in the smallest share, where before it
  left in the largest.
- **The forward men come up at forty to fifty minutes.** They wait in the forward well deck and the open space under
  it until F deck forward is a foot deep; the gates there are then left, and 152 of the 180 are on the boat deck by
  fifty minutes.
- Pictures: `e144_people_profile_40min.png`, `e144_people_profile_70min.png`.

## 5. What is still wrong

- **The third class's women and children leave as the others do** (84 to 92 % in boats; the record, saved: 42 %). The
  gates explain the men and not the women. The record's reasons are not in the engine: they would not leave the ship,
  their baggage or their men, and they did not know the way (Hart took two parties up by hand, the second at about 115
  minutes).
- **The second class's men leave in a third; the record has 8 %.** The second class musters at the after starboard
  boats, where the rule lets men in when no woman waits. The first class's men leave in a tenth; the record has a third.
- **The rousing is still inside five to seven minutes** from the first tenth of the passengers to the last, and in no
  order of class. The record has it over a quarter of an hour and the third class first. The engine has one call from
  the bridge; in the record each department's chief gave his own, at his own time.
- **The boats' times are worse than v16's** (rms 17 to 23 minutes against 16): the after port boats wait for women and
  go at 130 to 143 minutes, full, where the record has them at 100 to 130. The model lowers 19 or 20 boats; the record
  lowered 18 and floated two off.
- **A person may ask "what is the matter?" twenty times in forty minutes** (v16's reassurance, now visible on the card).
- The forward third class's men wait forward until the water opens the gates there, and few if any go aft; the record
  has many of them going aft along E deck with their baggage in the first ten minutes.
- No gate was forced on any of the three nights, and three women in a night stay with a man at a gate: both rules are
  built and neither is doing anything yet.

## 6. For Bo's ruling

The lane's rule is that no rule may mention class to produce class outcomes. The gates come close to it, and I would
rather it were ruled than assumed. What the engine holds is geography: each space has a quarter, each person a berth,
and a way from one kind of quarter into another is barred to people berthed in a third kind (`plan.GATES`, three
strings in the data file). The engine names no class. But the data names the third class, because the 1912 barriers
did. The other reading would be to bar ways by where a person is, not where they berth; that cannot work, since a
person let through a gate is then inside.

## 7. Relayed from the release session

`people=1` is now read from the part of the address after the `#`, as the page's other options are, and the page's
suite relies on it: nothing else in it turns the points on, and its first row holds them drawn.

## 8. Next

1. **Why the third class's women stayed:** belief at the gate and at the boat (the word "it is safer aboard" as a
   claim), their own people kept below, and the way up as something a steward has to show.
2. **The chiefs of departments as seats** (the pattern of `pop.master` and `pop.designer`): the chief third-class
   steward's own order at twenty to thirty minutes would give the record's order of rousing.
3. **Cabins behind doors**, the smallest step from slabs towards rooms, so that a round takes the time it took.
4. Then as the hand-off has it: more of the ship's orders through the port; soundings that carry depth.
