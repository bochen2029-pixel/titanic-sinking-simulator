# Titanic Sinking Simulator

The sinking of RMS Titanic, computed, not animated. A flooding model of her 64 spaces, calibrated against the record
of 1912, runs under a page where you stand the watch of 14 April 1912. What you order decides what the ice does to
her; the model decides how she sinks, where she breaks and how her pieces fall to the bed.

**The physics and the people check each other.** Role play of the people of 1912 has no ground truth of its own, and
a sinking computed alone has nobody in it. Here the witnesses check the model: it is calibrated against what they saw,
and the Evidence tab sets the 1912 night beside them, row by row. The model checks the men: every order goes through
the watch's own log and the ship then does only what she can (no one turns her tighter than she turns), and a man
played by a language model knows only what has reached him. Today five men can answer the captain (Murdoch, Moody,
Boxhall, Hichens, and Andrews while he is on the bridge), in the desktop app with a key of your own; Bell, the chief
engineer, cannot be spoken to yet. Where a man can be as the water rises is not built yet. Everyone else aboard is
counted by the boats' model, and, as an experiment new in 0.4.0, followed one by one: 2,201 synthetic people who act
only on what reaches them ([the people aboard](#the-people-aboard-an-experiment)).

**Early access, a work in progress.** The core loop is playable: stand the watch, meet the ice, follow her to her
end, then go back and try another way. Expect rough edges, and expect things to change.

**Play now:** [https://bochen.xyz/titanic/](https://bochen.xyz/titanic/), in a desktop browser. It is made for a
large screen first; phones work, on a smaller stage.

**Download:** the app for Windows, from
[the latest release](https://github.com/bochen2029-pixel/titanic-sinking-simulator/releases/latest)
([how to run it](#the-app-for-windows)).

<img alt="The 1912 watch three seconds after the lookout's bells: the ship seen from astern with the berg ahead on her course line, the Bridge with its wheel and telegraph at lower left, the Run tab on the right" src="docs/guide/img/watch-bells.jpg" width="100%">

*The 1912 watch three seconds after the lookout's bells: the berg is ahead on her course line, and the wheel and the
telegraph are yours.*

## The night in pictures

The watch of 14 April on the orders of the night, as this model reconstructs them. Her water, her trim, her list and
her break are the model's; what is drawn for the eye is said in each caption.

| | |
|---|---|
| <img alt="RMS Titanic under way at night, seen from off her starboard bow: her lit ports, her masthead and green side lights, a black sea" src="docs/readme/underway-night.webp" width="100%"> | <img alt="Three seconds after the touch: the iceberg against her starboard bow, and a red line along her side where the plating is dented and torn" src="docs/readme/touch.webp" width="100%"> |
| **11:39 pm.** The Night look: the clear, moonless, flat-calm night of the record, as the page draws it. | **11:40 pm.** Three seconds after the touch. The red line marks her plating as the ice works along it: 0.98 m² of seams open in all. |
| <img alt="X-ray view from off her starboard bow at 12:20 am: the forward compartments filling with water, steam blowing from three funnels" src="docs/readme/flood-0020.webp" width="100%"> | <img alt="At night from off her starboard side: a rocket bursting high above the ship, its light on the sea" src="docs/readme/rocket.webp" width="100%"> |
| **12:20 am,** X-ray view. Twelve thousand tonnes of sea are in her, and some steam still blows from her funnels. | **12:46 am.** The first rocket. Its burst and its light are drawn for the eye; its time follows the record. |
| <img alt="At 1:05 am from a lifeboat lying off her port beam: the lit ship down by the head, her ports reflected in the sea" src="docs/readme/boat-0105.webp" width="100%"> | <img alt="At 2:05 am in the Night look: her forecastle going under, her ports and decks still lit" src="docs/readme/night-0205.webp" width="100%"> |
| **1:05 am.** The eye of someone in a boat, lying 300 m off her port beam. | **2:05 am.** Her lights are the dynamos' output, section by section of her circuits, not a clock. |
| <img alt="Eleven seconds after the break: her stern settling back, her bow going down steeply from the break" src="docs/readme/break-11.webp" width="100%"> | <img alt="The stern at rest on the sea bed, with the surveyed wreck's outline in brass beside it" src="docs/readme/rest-stern.webp" width="100%"> |
| **2:16 am.** Eleven seconds after the model's break, drawn solid. The model cuts her clean; how she tore is not modelled. | **At rest,** 3,800 m down. The wreck as surveyed is laid on the bed in brass, about the model's own point under the break. |

| | | |
|---|---|---|
| <img alt="Under water off her starboard quarter at full speed: the rudder, the starboard wing screw and the centre screw" src="docs/readme/screws.webp" width="100%"> | <img alt="From above, thirty-seven seconds after the touch: her turn written in white water, the berg astern" src="docs/readme/turn.webp" width="100%"> | <img alt="Inside her on E deck four minutes after the touch, looking forward along the deck lines" src="docs/readme/walk.webp" width="100%"> |
| Her screws turn with the model's shafts. | Her wake is computed from her own hull and path. | Walking E deck at 11:44 pm. Rooms are not drawn yet. |

These eleven pictures were taken from 0.3.0; the 1912 night is the same in 0.4.0. The film of the whole night, and
more, is on [the project page](https://bochen.xyz/titanic/).

## Your first minute

1. **Take the watch.** On the Run tab, under *Start here*, choose *Take the watch*, or open
   [https://bochen.xyz/titanic/#night=1912](https://bochen.xyz/titanic/#night=1912). You are on her bridge at
   11:39 pm, at 22½ knots on course 266°. Until she has passed the ice the clock runs at real time, so your reaction
   time is real. *Watch the 1912 orders*, beside it, plays the night as it was ordered instead.
2. **Wait for the bells.** Three bells ring from the crow's nest, and the Bridge gives the ice's range and bearing.
   A browser plays sound only after your first click or key.
3. **Give an order.** Put the wheel over with *Hard to port* or *Hard to starboard* (or the keys A and D), ring the
   telegraph (or the up and down arrow keys), or type the order in words under *Orders to the bridge*: "hard
   a-starboard and full astern". Helm orders are the 1912 tiller orders unless you switch them: "hard a-starboard"
   turns her head to port.
4. **Watch her answer.** She is slow: the rudder needs water moving past it. She clears the ice, is dented, has seams
   opened along her side, or runs her stem into it, and the Run tab says which.
5. **Run the night on.** Choose *60×* or *900×* on the Run tab. Reports reach the bridge, the boats are lowered, the
   wireless calls for help, and the line under the readouts forecasts her end.
6. **See how she ends.** On a watch she breaks where her own loads first reach what her hull can bear, and is handed
   to her fall there: her two pieces go down to the bed (choose *10×* before her end to watch them). A card says what
   happened, and *Copy a link to this watch* gives an address that replays it.
7. **Go back and try another way.** Drag the *Back to* bar under the speed buttons (or press the comma key) to any
   minute already played, and give another order there. *This night again* repeats the same berg; *Another night*
   draws a new one.

The User Guide, in [docs/guide/](docs/guide/) as PDF and HTML, takes each step further.

## The app for Windows

The same simulator as a portable app for Windows 10 or later, 64-bit, from
[the latest release](https://github.com/bochen2029-pixel/titanic-sinking-simulator/releases/latest):

1. Download `Titanic-win-x64-<version>-<commit>.zip` and unzip the whole folder (in Explorer: right-click the zip,
   then "Extract All..."). `Titanic.exe` cannot run from inside the zip.
2. Run `Titanic.exe` in the unzipped folder. There is no installer, and it needs no administrator rights. To remove
   it, delete the folder.

The app is not signed, so Windows SmartScreen may stop its first run with "Windows protected your PC". Choose "More
info", then "Run anyway", but only if you trust where the zip came from. The `.sha256` file published beside the zip
gives its SHA-256, and `certutil -hashfile <the zip> SHA256` prints the one of the zip you have, to compare.

What the app adds over the page: it keeps her settings in a `data` folder beside it, it needs no browser, and only
the app has the optional crew features below. The `README.txt` in its folder says more.

## The crew's minds and voices

### No key is needed

Everything in the simulator works with no key and no account. On a watch you are the captain: type an order as you
would say it ("hard a-starboard", "stop", "close the watertight doors") and the man whose duty it is answers and
carries it out: the quartermaster, the officer at the telegraph, the officer of the watch or the junior officer. Tick
**Hear the bridge** and your own PC's voices speak their lines aloud. Nothing is sent anywhere.

### Optional, in the desktop app only, with keys of your own

| What it adds | What you bring | Who is called, and with what | What it costs |
|---|---|---|---|
| **The crew's minds.** The men on the bridge answer your questions in words a language model writes for them, in character. Each such line is marked "imagined": they are never the men's recorded words | A key from Anthropic (Claude), OpenAI, Google (Gemini) or Cerebras. Or no key, with a model running on your own PC (LM Studio, Ollama) | That one provider, with your question and what the bridge has been told, when you ask the bridge something or a report reaches it | Your provider's price per answer. The app counts a run's questions and tokens and stops at your limits (200 questions and 300,000 tokens unless you change them) |
| **Deepgram's voices.** Each man speaks in a voice of his own | A Deepgram key | Deepgram, with the text of each line a man says | Deepgram's price per character (0.045 US dollars per 1,000 characters when read on 2026-11-23). A run sends at most 40,000 characters unless you raise it |

<!-- PUSH TO TALK: to show this row, delete the blank line above this comment and the comment's first and last
lines, so that the row follows the table's last row.
| **Speak to the bridge.** Hold Space and say your order | The same Deepgram key | Deepgram, with the sound of what you say, only while you hold the key | Deepgram's price per minute heard (0.0061 US dollars a minute when read on 2026-11-23). A run sends at most 30 minutes unless you raise it |
-->

- **Each is off every time the app starts.** Before one goes on, the app asks you in a message box of its own,
  naming who will be called and with what. F1 (About) says what is on.
- **A key is yours.** You type it into the app once. It is kept on your PC, encrypted by Windows for your user
  account, and sent only to the provider it belongs to. The app never shows it again, logs it nowhere, and "Forget"
  removes it.
- **The men know only what has reached the bridge:** a report, an order, their own eyes. Never the water you can see
  in X-ray, and nothing of how the night ends.
- **The web page has none of them:** a web page cannot keep a key safely.
- Nothing here has a subscription or an account of ours: you pay your own provider, if you choose to use one.

<!-- PUSH TO TALK: to show this point, delete the blank line above this comment and the comment's first and last
lines, so that the point joins the list above.
- **What you say** is sent only while you hold the key. Neither the sound nor the words are kept on your PC, and the
  app asks Deepgram to leave your voice out of its programme for improving its models.
-->

Deepgram's prices above were read on its price list on 2026-11-23, and prices change. No language model's price is
given here: they differ by provider and model. Asked ten questions with a real Anthropic key (Claude Opus 5.5)
through the app's own code, the men gave ten usable answers, in about two seconds and for about one US cent each; that
was a script on 2026-11-24, not the app's window, and no other provider has been tried on a real key. It found one
wrong fact, about the watertight doors, to be mended in the next build. What a whole night costs is not yet known. With
your own Deepgram key,
the desktop app can speak the officers' lines in seven of Deepgram's voices; the app's requests have been checked
against Deepgram's service with a real key (every voice answered), but hearing them played in the app on a real key
has not yet been tried.

## The people aboard (an experiment)

New in 0.4.0, and unfinished. Press **People** in the view bar and her 2,201 people show as points of light through
her hull, each on their own deck in their own compartment: dim asleep, pale awake, straw uneasy, amber concerned, red
sure of danger. No key is needed and no language model is involved.

<img alt="Her whole length from the side in X-ray, five minutes after the touch: points of light on every deck, straw coloured along her length and red in the bow" src="docs/readme/people-2345.webp" width="100%">

*11:45 pm, five minutes after the touch, on the 1912 orders. Straw is uneasy. Red is sure of danger, and it begins in
the bow, where the water is. 683 people are still asleep.*

<img alt="The same view at 12:20 am: fewer lights lit, the forward compartments filling with water" src="docs/readme/people-0020.webp" width="100%">

*12:20 am. More people are asleep than at 11:45: 886. The crew know, and keep it from the passengers until the bridge
orders otherwise; those who woke and found nothing wrong have turned in again. Of the 143 people on the boat deck,
118 are crew.*

<img alt="The same view at 12:50 am: the boat deck red with people along its whole length, lights still below in her after end" src="docs/readme/people-0050.webp" width="100%">

*12:50 am. The order to the boats came at 12:23, and 1,698 people stand on the boat deck. Still below, aft: 302
third-class men on this run, behind barriers open only to the women and children.*

<img alt="The simulator's whole screen at 12:50 am with People on: the ship from the side with her people as lights, and in the Run tab the card of one of them, a third-class man" src="docs/readme/ui-people.webp" width="100%">

*The same moment, with one light clicked: a third-class man in the after well deck. A steward's knock woke him at
12:25, he had the order a minute later, and the woman he travels with is on the boat deck. No line on a card was said
by anyone: it is the model's own account of a synthetic person.*

- **Each person acts only on what reaches them:** water where they stand, the slope under their feet, the engines'
  beat changing, a shock, what someone near them says, an order from the bridge. News passes from mouth to mouth and
  is less sure at each remove. Nothing is scripted and nothing in the people reads a clock: punch other holes, or
  none, and another night follows. On a quiet night nobody stirs; put the engines full astern and the stern wakes,
  finds nothing wrong and goes back to bed.
- **Their bridge decides on what has reached it.** It sends for the designer, whose judgement is the flooding model
  itself, run on the compartments he has been told of and nothing else. On two damages that leave her afloat, where a
  bridge that only counted compartments sent about a thousand people to the boats, his word keeps them aboard.
- **The crew keep it from the passengers** until they hold the bridge's order, and a passenger who asks is told it is
  nothing. People who wake and find nothing wrong go below again, and many turn in again.
- **People ask.** A passenger told by another passenger to put on a lifebelt asks where he had the order, and acts on
  it if he names the crew, as Mrs Ryerson did. A question and its answer are acts of the model, not decoration.
- **Class is geography.** On the 1912 night the people are the record's own numbers of men, women and children in
  each class, berthed where her cabins were on the deck plans. The ways from the third class's quarters into the
  others are barred to those berthed there, and open to the women and children when a crewman brings the order to
  the boats, and to all when the water reaches them.
- **Click a light** and that person's card shows what they saw for themselves, whom they asked and what they were
  told, what they hold and whose word it is, what they did, and where their own people are.
- **On the 1912 night** (three seeds of the people's dice, the same ship): the boats are uncovered 19 to 21 minutes
  after the collision, the passengers called at 36 to 40 and the boats ordered at 39 to 43, where the record has 20
  to 25, 35 to 50 and 45 to 50. A few dozen passengers stand on the boat deck at 40 minutes. The first boat is lowered
  at 53 to 62 minutes (the record: 60 to 65). The first six boats leave with 118 to 162 people in their 365 places
  (156 did), and 641 to 715 people leave in boats (652 to 671 did). About 290 third-class men are still below the
  boat deck at 90 minutes, nearly all of them aft, behind barriers open only to the women and children. Two things
  were fitted to the record to get there: how long the designer's inspection takes, and how readily people step
  forward to a boat, boat by boat. The rest are mechanisms the record gives, and one guess (how long a slope must
  last before it is felt).

What it is not:

- **The people are synthetic.** Their numbers by class and sex are the record's, but no named person is among them,
  and who travels with whom is a guess.
- **It gets the classes only partly right.** The third class leaves in the smallest share, as it did. But its women
  and children leave as readily as the others (84 to 92 % in boats, where 42 % were saved), second-class men leave
  in a third (8 % were saved), and first-class men in a tenth (a third were). Why the third class's women stayed is
  not in the model.
- **The passengers are roused inside five to seven minutes** of one another and in no order of class, where the
  record has it over a quarter of an hour, the third class first.
- **The boats' own times are rough:** the after port boats go about half an hour late, and 19 or 20 boats are lowered
  where 18 were and two floated off.
- **Two models of the boats are on one screen.** The boats line over the stage is the older model, which counts
  places and is fitted to the launch record; the people have boats of their own. They can differ by some minutes.
- **Nothing the people do feeds back into the ship** in the page. Headless, their bridge can be given the wheel and
  the engines (`tools/crowd_conn.js`); in the page it cannot.
- **Every figure is from three seeds** of one synthetic population.

Two findings about the model came out of it. A night's outcome hangs on three or four decisions, nearly all of them
the bridge's: each passenger's own choices move almost nobody else. And on this model's 1912 ice she is lost only if
the first helm order comes within a window about two seconds wide, 19.5 to 21.5 seconds after the lookout's call:
sooner and she clears it or is holed where she can bear it, later and her stem takes it and she floats. Give the
lookout dice of his own and the night of 1912 is about one night in sixteen. Those are this model's answers on one
berg of one shape, not verdicts on the night.

The engine is `crowd/crowd.js`; its notes are `docs/DESIGN_minds_at_scale_v1` to the latest, and what the record
gives for who was awake and on deck is `docs/research/RESEARCH_who_was_awake_and_on_deck_v1_2026-12-01.md`.

## What is modelled, and what is not

The model works, a quarter of a second at a time:

- **Flooding** through 64 spaces (16 watertight compartments, each split port and starboard, above and below E deck),
  joined on the 1912 damage by 485 water paths: 286 (the holes in her shell, the watertight doors, the openings in her
  decks and the tops of her bulkheads) and 199 more that hold until the sea breaks them: her windows, sidelights,
  outer doors and domes.
- **How she floats:** her rise and fall, her trim and her list, as one rigid body, from her drafts on the night.
- **How she handles:** her turning and her stopping, fitted to the trial record of the three sister ships.
- **The iceberg:** a body of ice she can miss, graze, dent or run her stem into. The contact makes the damage; no
  hole is painted on.
- **Her machinery:** coal, the fires in six boiler rooms, steam, two engines and a turbine, the steering engines, the
  dynamos and her lights, the watertight doors and the bilge pumps. Each fails when water reaches it, and what
  depends on it fails after it. The doors and the pumps take your orders.
- **The rest of the night,** followed without changing it: the reports that reach the bridge, late and in words; the
  twenty boats, uncovered, filled and lowered; the wireless, the rockets and the other ships.
- **Her strength along her length,** and the onset of the break: the first moment her own loads reach what her hull
  could bear, somewhere along her.
- **Her fall to the bed,** as a first model: her bow and her stern as two bodies of their own, carried 3,790 m down,
  with the wreck as surveyed laid beside them.

What it does not do, or does only roughly:

- **The break is a cut.** On a watch the flooding stops on the first step her loads reach her strength, and she is
  cut clean in two there for her fall. How her hull tore is not modelled. The engine has a joint between the two
  pieces that bends and tears before it lets go, but it is a what-if, and no default run uses it.
- **Where and when she breaks.** She breaks where her own loads first reach what her hull can bear: in the model
  that is at about 7 degrees of trim, over boiler room 2, at 2:16 am on the 1912 orders. The wreck parted over boiler
  room 1, which begins about 5 metres farther aft (the research note centres her break about 12 metres aft of the
  model's); the published analyses put her angle then at 10 to 17 degrees or more; and nothing was tuned to close the
  gap.
- **The fall is a first model.** Each piece carries its air as one pocket; the air in her space by space is still to
  come. On the 1912 orders both pieces land upright, as the wreck's do, but the bow lands farther from the break than
  the wreck's bow lies. Handed over at the founder flag instead (a damage preset, or a watch's what-if), she goes
  down far by the head and on her beam ends, and on the 1912 damage her bow lands upside down. The pieces dive fast
  and then fall flat at a steady 8 to 9 m/s; the height of that first dive is the least certain part of the fall.
- **No trapped air while she floats,** except under a grand staircase's dome.
- **The decks above E deck are one space** in each compartment: water that comes in at a window is at once on the
  decks under it, where in the ship it had to find a stairwell first.
- **Speed reaches the holes only roughly.** The damage presets lie stopped, and only the 1912 damage among them is
  pumped.
- **A flooded ship under power is too fast.** Her resistance stays the intact hull's while her mass grows, so with
  water aboard and her engines turning she makes more way than she would have.
- **A crushed bow** changes neither her resistance nor her handling.
- **Her list** to port late in the night falls short of Halpern's reconstruction from the witnesses, and her list to
  starboard just after the collision is smaller than the 5 degrees the captain read on the commutator, as Hichens
  reported it.
- **Her roll at the touch is too large.** On the 1912 orders the model rolls her to about 21 degrees to starboard eight
  seconds after she touches the ice, and to about 10 degrees to port within the minute. The accounts speak of a jar and
  a grinding of a few seconds, and nothing at all for some sleepers. Part of it is a fault found on 24 November: the
  ice's side force is counted twice in her roll. Counted once, the peak is about 13 degrees, and the damage is the
  same. The mend is to be the first change to the model after this release.
- **Her stern's last minutes.** After the break the page's stern is under within 44 seconds, nearly level. Witnesses
  described the stern rising on end; in the model it never does.
- **The boats' model counts people and names nobody.** The boats move places and minutes. They are fitted to the launch
  record as a whole: 11 of the 18 boats go within ten minutes of it, and the other seven go early, boat No. 4 by 47
  minutes and No. 2 by 39 (`node tools/people_tests.js`). The people drawn by the People button are another model, an
  experiment beside it ([above](#the-people-aboard-an-experiment)).
- **Every outcome is an estimate.** Several inputs are informed guesses with a physical meaning (the strength of her
  plating, the berg's mass, the force at which a bow crushes, how her engineers worked the pumps, how readily people
  came forward to the boats), and the code labels each one a bet.

**The Carpathia question.** Could orders after the ice have kept her up until Carpathia came? A search over the orders
the model takes has found none that would. Its best night delays the break by about 5 minutes, and it is past no target on any
of the 79 versions of the model it was tried on, whether the target is the night as it went, the distress call made
at once, or the call made at once and five miles made toward Carpathia
([the result](docs/research/RESULT_carpathia_search_v5_2026-11-23.md)). That is this model's answer, not a verdict
on the night.

## Sources

Each number in the model is meant to name its source, or to say that it is a guess, in the research notes in
[docs/research/](docs/research/); one that does neither is a fault worth reporting. [`SOURCES.md`](SOURCES.md) lists the sources, as does the User Guide's Reference
chapter (chapter 11). The main kinds:

- the British and American inquiries of 1912: their testimony and their findings;
- Halpern's eyewitness reconstruction of her trim and list (2023);
- Hackett and Bedford's opening areas, compartment by compartment (RINA, 1996; tabled in JOM, 1998), which share the
  ice's damage out along her;
- the trial record of Olympic, Titanic and Britannic; *The Shipbuilder* of 1911, and *Engineering* of 1910 and 1914;
- the survey of the wreck, for where her pieces lie;
- her rooms: the deck plans drawn by Bruce Beveridge for *Titanic: The Ship Magnificent* (The History Press, 2008),
  as published by Encyclopedia Titanica, read on the page into tables of facts (which room, on which deck, in which
  compartment, where and how big). 28 of the 572 rows were checked against *The Shipbuilder*'s plate of 1911; the
  others rest on the plans alone. No drawing is reproduced;
- who was booked into the first-class staterooms: the Cave list of 1912, transcribed from the Nova Scotia Archives'
  scan of the original.

## Licence

MIT: see [LICENSE](LICENSE). The MIT licence covers the code. The tables under `data/` record facts, each credited to
its source ([SOURCES.md](SOURCES.md)), and whoever reuses them should carry those credits. What the simulator
includes from others, and under what terms, is in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md): three.js and the
fonts in the page, Electron and Anthropic's SDK in the app, and the terms under which the deck plans and the Cave list
are used.

## Faults and ideas

Open an issue at
[https://github.com/bochen2029-pixel/titanic-sinking-simulator/issues](https://github.com/bochen2029-pixel/titanic-sinking-simulator/issues).
What helps most:

- the watch's link: *Copy a link to this watch*, on the card at the end of a watch, gives an address that replays
  your night (in the app it copies the part after the `#`);
- what you ran it on: the browser and its version, or in the app the text of About (F1);
- what you saw, and what you expected.

## Not affiliated

This simulator is not affiliated with or endorsed by any other Titanic project, game or film, and it uses no other
project's drawings or assets. Its ship is drawn from the model's own numbers and from sourced tables of facts. Her
rooms' positions and names were read from the deck plans drawn by Bruce Beveridge for Titanic: The Ship Magnificent
(The History Press, 2008), as published by Encyclopedia Titanica. No drawing is reproduced, and any error in the
tables is ours.

---

## For developers: the model in detail

This part is for those who want to run the model, check it or change it. The User Guide is the full account: its
chapters 4 to 8 show the bridge, a watch and what follows the ice; chapter 10 ("How the model works, briefly") says what
the model computes, and chapter 9 ("The evidence") how it is checked against the record. Its tables and pictures are
made from the model's own outputs, and `node tools/guide_check.js` fails when the two drift apart.
[`CLAUDE.md`](CLAUDE.md) holds the conventions and the rules a working session starts from,
[`CHANGELOG.md`](CHANGELOG.md) what changed and when, and `docs/research/` the sources of its numbers and which of them
are guesses. The developer's record kept here until 23 November, with the figures of the model as it stood then, is now
[a dated record](docs/history/README_developer_record_2026-10-08_to_2026-11-23.md).

> The physics comes first. A headless core in plain JavaScript (`core/`) computes her flooding, her motion, her plant
> and her fall. The page and the app draw snapshots of its state, and give their orders through the watch's log. The
> core runs the 1912 night with no page at all, and a night replays bit for bit from its seed and its orders.

### Run it

- **The page:** [https://bochen.xyz/titanic/](https://bochen.xyz/titanic/), or build it yourself (below).
- **Headless,** with Node 18 or later and nothing to install:

| Command | What it does |
|---|---|
| `node tools/night_run.js 1912 auto sink` | the 1912 watch on its reconstructed orders, through the ice to her end |
| `node tools/titanic.js` | the 1912 damage preset as a table, against the eyewitness trim and list |
| `node tools/validate.js` | the validation cases (`out/validate.txt`) |
| `node tools/ledger_tests.js` | every row of the observation ledger, read against the 1912 damage preset (`out/ledger_1912.txt`) |
| `node tools/strength_tests.js` | her strength along her length, and the onset of the break (`out/strength_tests.txt`) |
| `node tools/fall_trials.js` | her fall to the bed: the free body's trials against closed forms and the wreck (`out/fall_trials.txt`) |
| `node tools/ensemble.js --jobs 2` | the kept set's members through the 1912 preset and the watch: their bands (`out/ensemble_1912.json`) |
| `node tools/record_night.js 1912 auto` | the watch step by step, as numbers for Blender or Unreal |

### Build it: the page, the guide and the app

- **The page.** `node tools/build_site.js` (`npm run build:site`) writes `dist/`, a static site with content-hashed
  assets, three.js and the fonts vendored, strict headers and an installable manifest; it works without
  `node_modules`. `node tools/build_site.js --check` says whether `dist/` is current, and `npm run serve` serves it at
  http://127.0.0.1:8080/. `wrangler.toml` publishes `dist/` as a Cloudflare static-assets Worker (`npm run deploy`).
  The public address is named in one place, `homepage` in `package.json`.
- **The User Guide.** Its chapters are Markdown in `docs/guide/src/`. `node tools/guide_shots.js` retakes its pictures
  from `dist/`, and `node tools/build_guide.js` writes its HTML and prints its PDF with headless Edge or Chrome.
  `docs/guide/README.md` says how to edit it.
- **The app.** `node tools/package_app.js` packages `release/Titanic-win-x64/` from the current `dist/` and the pinned
  Electron, which it copies (nothing is downloaded), and `node tools/app_test.js` is its self-test; its runtime
  packages come from `npm install --omit=dev --ignore-scripts`. CLAUDE.md says how its channels to the page are kept.

### How it is checked: the gate

`node tools/gate.js` (`npm run gate`) runs every suite and gives each one line. The headless suites run side by side
and the browser suites (headless Edge or Chrome) in turn, each within a deadline. A line says PASS, FAIL, or STALE when
a table the suite writes no longer matches the one tracked in `out/`. It takes about an hour on a laptop.
`--quick` runs the fast headless suites in about half a minute, `--only a,b` the ones named, and `--list` names them
all. Nothing goes to `main` before `GATE: PASS`.

- **Frozen references.** A change must not move these unless it means to, and says so in its commit:
  `out/seams_reference.json` (the core at rest, bit for bit), `out/headway_reference.json` (the ship under way),
  `out/golden_titanic.json` (the 1912 damage preset's trace) and the 1912 watch's fingerprint, held by
  `tools/systems_tests.js`. CLAUDE.md says when each may move.
- **One night, one result.** A watch is its seed and its orders, and it replays bit for bit on one engine. The model
  computes its own sine, cosine and ten other functions, and every power in `core/core.js`: fdlibm's routines in plain
  arithmetic, equal to Node's on every input tried (`tools/engine_tests.js`). So a watch leans on no engine's library
  for them, and the app's self-test holds the 1912 watch's fingerprint in the app to Node's.

### How it is calibrated, and what it is checked against

- **The history match.** Her uncertain inputs were calibrated together against an observation ledger of the 1912
  record: the ice's opening, the flows over and through her decks and bulkheads, the bunker's burst head and the
  others named in `tools/history_match.js`. Of 4,000 versions tried, 30 that pass the record's tests are kept
  (`out/kept_1912.json`), and one of them, member C, is the model's defaults. They sample what the record does not rule
  out, and are not the whole of it. CLAUDE.md says how the match was run. A few
  constants are fitted in their own files, each named there: the berg's place on the 1912 night and the encounter's
  area constant (so that the contact makes the record's damage), the boats' and the reports' own fits, and the hull's
  weight curve.
- **The ledger** is `RECORD_1912` in `core/scenarios.js`. Each row is one thing one witness saw, with its source.
  `node tools/ledger_tests.js` reads every row against the 1912 damage preset: 12 of its 26 rows lie inside their
  bands at this commit (`out/ledger_1912.txt`).
- **The kept set's bands** (`out/ensemble_1912.json`), to the minute, since a change in a last bit moves the model's
  times by seconds:
  - On the 1912 damage preset she founders 152 to 178 minutes after the touch across the 30 members; member C at
    2:25:42 am.
  - On the 1912 watch her own loads first reach her strength 147 to 164 minutes after the touch; member C at 2:16:28
    am. There the watch ends and her fall begins.
  - From the times witnesses gave for other moments, the break the wreck shows came between about 2:15 and 2:19, and
    she was gone at 2:20. Some survivors saw her break; her second and third officers, Lightoller and Pitman, said
    she went down whole.
- **The Evidence tab** (the guide's chapter 9) plots a run's trim, list and water against Halpern's reconstruction,
  with the kept set's bands, and lists every ledger row with its witness, its source and the model's reading.

<img alt="The Evidence tab at 2:09 am on the 1912 damage: the run's trim, list and water in blue, the forecast dashed, and the eyewitness reconstruction in gold" src="docs/guide/img/evidence.png" width="100%">

*The Evidence tab at 2:09 am on the 1912 damage: the run blue, the forecast dashed, Halpern's reconstruction gold.*

- **The validation cases** (`node tools/validate.js`; the figures are `out/validate.txt`'s at this commit). The fit
  keeps each verdict the record gives. The two cases whose sources disagree are reported and do not bind it:

| Case | Record | Model |
|---|---|---|
| Four forward compartments open | Wilding: she floats | afloat at 8 h, 2.04° by the head |
| Five forward compartments open | Wilding: she sinks | founders after 2 h 54 min |
| Olympic and HMS Hawke, 1911 | she reached port | afloat at 8 h, 0.74° by the stern |
| Britannic, 1916 (approximated, her ports open) | sank in about 55 min | founders after 59 min |
| Britannic, the same damage with her ports shut | designed to float with six compartments flooded | afloat at 8 h, 7.17° |
| Titanic's damage without boiler room 5's seam | Wilding: she still sinks, more slowly | founders after 3 h 14 min |
| Titanic, every bulkhead to D deck | Wilding: no help | founders after 3 h 04 min |
| Titanic, every bulkhead to B deck (reported) | divided, on nearby cases: the Court's report, afloat if No. 4 boiler room stayed dry; Wilding, lost once it flooded | afloat at 8 h, 7.61° (on a watch her loads reach her strength first) |
| Titanic, the watertight doors left open (reported) | debated | founders after 2 h 50 min |

### Known gaps

Each is in [`BACKLOG.md`](BACKLOG.md) or a design note, with its test.

- **Where and when she breaks, and how.** She breaks where her own loads first reach what her hull can bear: in the
  model that is at about 7 degrees of trim, over boiler room 2, at 2:16 am on the 1912 orders (x -10.93 m:
  `out/strength_tests.txt`). The wreck parted over boiler room 1, which runs from x -16.2 to -27.1 m and so
  begins about 5 metres farther aft; the research note centres her break at x -23 m, about 12 metres aft of the
  model's. The published analyses put her angle then at 10 to 17 degrees or more
  (`docs/research/RESEARCH_breakup_hull_girder_v1_2026-11-17.md`; no witness gave one); and nothing was tuned to close
  the gap. There the watch hands her to her fall, cut in two. How
  her hull tore is a what-if, a joint that bends and tears before it lets go (`K0.jointOnset`, off by default); with
  it all 30 kept members part at the surface, 1.25 to 4.69 s after the onset (`out/joint_kept_1912.json`).
- **Air trapped while she floats.** Only the air shut in under a grand staircase's dome is modelled. Air in every
  space is designed (NH7: `docs/DESIGN_NH7_air_in_every_space_v1_1_2026-11-24.md`, with its vents table
  `data/vents_1912.json`), not built.
- **The boats go early in places.** On the 1912 watch 11 of the 18 boats are lowered within ten minutes of Wormstedt,
  Fitch and Behe's times; the other seven go early, boat 4 by 47 minutes and boat 2 by 39
  (`node tools/people_tests.js`).
- **Her late list to port** falls short of the record's. At 130 and 145 minutes after the touch, Halpern's
  reconstruction from the witnesses has 10 and 15 degrees to port, and the 1912 damage preset 2.0 and 7.8 (`out/ledger_1912.txt`). The
  cause is not found.
- **The stern's going down after the parting** is open (BACKLOG G34). Witnesses saw the stern settle back, rise
  until it stood on end, and stay afloat for twenty seconds (Etches) to about five minutes after she broke. On the
  page it is wholly under 44.3 s after the break (`out/night_after_tests.txt`), taken down by its one pocket of air
  and that pocket's stand-in vent. With her air taken space by space, the stern settles back toward level at once, as
  ten witnesses saw, but then floats, because nothing aft of the cut gives way.
- **The fall is not fitted:** the page shows what the model computes. Its one fitted number, each piece's lever, stays
  at zero in the engine, and trial 7 shows the fit beside it. On the 1912 watch both pieces land upright, the bow about
  1.6 km from the point under the break and the stern about 50 m (`out/fall_trials.txt`, trial 14), where the survey
  puts the wreck's bow about 0.8 km from it and its stern about 150 m.
- **Keys and the microphone, in part.** With a real Deepgram key, the app's requests were checked against Deepgram's
  service: every one of the seven voices answered, and its listening service heard orders spoken in one of its own
  voices, which the order line read as it reads typed ones. With a real Anthropic key, a script running the app's own
  code asked the crew's minds ten questions on Claude Opus 5.5 and was given ten usable answers; it found one wrong
  fact, about the watertight doors, to be mended in the next build. Not yet tried: the voices played in the app on a
  real key, a real microphone in the app, the crew's minds in the app's own window, any other language-model provider,
  and a whole night.

### The port, and the oracle

The C++/CUDA port, [sinksim](https://github.com/bochen2029-pixel/sinksim), reproduced the model as it stood in October
2026 bit for bit at every step of the 1912 run, and has not followed it since. [`PORTING.md`](PORTING.md) and
[`HANDOFF.md`](HANDOFF.md) describe that October core. Until a port matches the core again, the JavaScript core is the
oracle, and [`out/golden_titanic.json`](out/golden_titanic.json) is its frozen trace: the 1912 damage preset sampled
every 60 s, with her pose, her rates and the water in all 64 spaces.

### Layout

```
core/core.js          the flooding core: her columns, 64 spaces and their paths, the step, the rigid body
core/scenarios.js     the damage presets, the 1912 record (RECORD_1912) and the eyewitness data
core/motion.js        the ship under way: surge, sway, yaw, engines, telegraph, rudder (joined to the core by its seams)
core/encounter.js     the berg and the contact: dents, opened seams, the crushed bow
core/night.js         the seeded night and the watch: the lookout, the orders, the log that replays a night
core/systems.js       her plant: coal, fires, steam, engines, turbine, steering, dynamos, pumps, doors
core/readers/         readers of the night, none feeding back: the boats, the reports, the wireless and the other
                      ships, the hull girder, her strength and the break's onset, her fall, her rooms, her circuits
crowd/                the people aboard (an experiment): crowd.js, 2,201 people on any night, reading a recording of what
                      they can perceive and never the model; designer.js, the designer's sums and the set fitted to 1912
site/                 the page: app.js, its parts (site/parts/), the styles, the drawn ship (topsides.js, visuals.js)
app/                  the desktop app (Electron): its shell, the crew's minds and voices, the key store
data/                 sourced tables: her rooms from the deck plans (data/rooms/), her vents
tools/                headless runs, the suites and the gate, the builds, the calibration's tools
out/                  the tables the suites write and the gate holds, the golden trace, the frozen references
dist/                 the built page
docs/guide/           the User Guide: its chapters (src/), its pictures (img/), the built HTML and PDF
docs/readme/          the pictures this page shows that are not the guide's
docs/research/        the research notes and experiments; docs/ also holds the design notes
web/, out/titanic.html  the October page (viewer version 1), kept as a record
BACKLOG.md            what is wanted and not built, each item with its test
