---
contents: the reports, the boats, help, the people aboard (an experiment), the hull gauge, her end and her fall, the Carpathia question
---

# After the ice

:::lede
The encounter takes a minute or two; what follows took two and a half hours, and most of it could only be watched.
Four readers of the watch follow the rest of the night. Each reads the model and keeps an account of its own, and none
changes the night: a watch has the same fingerprint with all of them as with none.
:::

They appear on a watch only, as sections of the {{Run}} tab and as marks on the stage. Their orders go in the watch's
log with the helm's, so {{Replay my watch}} and a link from the card replay them too. Each takes the watch over as the
wheel does: on the 1912 orders it drops those still to come, and the watch is yours from then on.

Beside the four readers stands an experiment, new in version 0.4.0: her people followed one by one, shown by the button
{{People}}. It has a section of its own below, after the section on help.

## Reports to the bridge

![The reports to the bridge on the Run tab](img/reports.png "The Run tab forty minutes after the touch on the 1912 orders: the orders to send a man to look, and the reports, newest first."){.side}

Nothing on her bridge measured water. A report in the simulator is a fact of the model, noticed by a man placed to
notice it and brought to the bridge in the time that took, in plain words, as a man there might have put it: the
carpenter after sounding, the mail clerks,
the chief engineer by messenger, the officer of the watch by eye, the commutator read on the bridge. The section
{{:Reports to the bridge}} lists them, newest first, and a notice shows each as it comes.

The bridge can send for more. Under {{:Send an officer to look}}: {{Forward}}, {{Mail room}}, {{Boiler rooms}},
{{Engine rooms}} or {{Aft}}; {{Have the carpenter sound}} the wells; {{Ask the engine room}} with a note to the chief
engineer. Each man takes the time his errand took; a button stays grey while he is out.

On the 1912 orders the bridge heard this, in this order:

:::gen reports
:::

### As the bridge knew it

The box {{As the bridge knew it}} covers what nobody on the bridge could read: the water aboard, the inflow, the drafts,
the forecast and the water in the damage diagram. In their place the readouts show {{:Trim, by eye}}, the
{{:Commutator}} (the list as the bridge's instrument gave it) and what has been {{:Reported}}, and the damage diagram
shows each compartment as reported: not known, dry, water, or flooded. X-ray and this view take turns: one turns the
other off.

![The bridge's own view forty minutes after the touch](img/bridge-knew.jpg "The same moment as the bridge knew it, at @@at40.clock@@: the trim by eye, the commutator, the compartments reported; the status reads @@bridgeKnew.status@@ and the builder's man's estimate is under the readouts."){.stage}

## The pumps

The engineers work her pumps by their own rules from the touch on, and on a watch you can give the pumps orders of your
own from the {{Systems}} tab. Chapter @@ch.her-systems@@ has them.

## The boats

![The boats on the Run tab](img/boats.png "The section on the boats eighty-five minutes after the touch on the 1912 orders: what the two parties of officers are doing, and the three orders."){.side}

Twenty boats with @@boats.places@@ places for the @@boats.aboard@@ people aboard. The model moves places and minutes, not
persons: the boats are uncovered, swung out, loaded and lowered by two parties of officers and hands, one to a side, at
the rates the record gives, and people come forward to them the more readily the more she is down by the head. It names
nobody and draws no person. The people drawn by {{People}} are another model, an experiment with boats of its own
(below).

From the touch on, a strip on the stage counts {{:Boats}} away, the people in them, the places that went empty and, at
the end, the people in the water. The section {{:The boats}} on the {{Run}} tab gives the same counts ({{:Boats away}},
{{:In them}}, {{:Places empty}}, {{:Still aboard}}, {{:In the water}}), a line on what each party is doing, the table
{{:Boat by boat}}, and three orders:

- **{{Uncover the boats now}}.** Otherwise the officers order it themselves, @@boats.uncoverAfter@@ minutes after a touch
  that lets the sea in, and call the people to the boats @@boats.call@@ minutes later.
- **{{:Who may board, port side}}** and **{{:Who may board, starboard side}}**: {{Women and children only}},
  {{Women and children first}} or {{Fill her}}. A watch starts with the night's own: @@boats.rulePort@@ to port,
  @@boats.ruleStarboard@@ to starboard.
- **{{:Lower a boat once she holds}}**: {{30 % (the model's rule for the night)}}, {{Half}}, {{Three-quarters}} or {{Full}}.

A boat is lowered by hand down the falls, more slowly when she is down by the head, when she lists against the boat, in
the dark, and at half the pace with more than @@boats.wayFull@@ knots of way on her; not at all above @@boats.wayNone@@
knots, nor from a station within @@boats.lowStation@@ m of the sea. An order that cannot be carried out says why.

![The port boats at night, seen from a boat off her beam](img/boats-night.jpg "Eighty-five minutes after the touch, at night, from a boat lying off her port beam: the boats already away lie off her side."){.stage}

On the 1912 orders, @@boats.within@@ of the @@boats.timed@@ boats lowered from the davits go within ten minutes of the
record's time, and @@boats.modelIn@@ people are in them against the record's @@boats.recordIn@@. Outside the ten minutes
(minutes early or late): @@boats.outside@@. At her end the strip reads @@boats.away@@ of @@boats.count@@ boats away,
@@boats.inBoats@@ in them, @@boats.empty@@ places empty and @@boats.water@@ in the water.

:::gen boats
:::

The model's fitted numbers are @@boats.fitted@@: how readily people came forward, below and above a trim of about
@@boats.jumpTrim@@ degrees, and the minutes a party gives a boat before it lowers her. The rest are the record's rates or
named guesses.

## Help: the wireless, the rockets, the other ships

The section {{:Help: the wireless, the rockets, the other ships}} gives the wireless (calling or silent, and why), the
ships that have answered and when each expects to be with her, and the rockets left. Its three orders are
{{Send the distress call}}, {{Fire a rocket}} and {{Work the Morse lamp}}.

With no order of yours the bridge does as it did in 1912: the captain orders the call @@help.orderMin@@ minutes after
the touch (@@help.orderClock@@), the operators send it at @@help.callClock@@ once they have her position, and
@@help.rockets@@ rockets go up from @@help.firstRocketClock@@ to @@help.lastRocketClock@@, of the @@help.stock@@ in the
locker aft. The wireless runs on her dynamos; when they stop, the operator throws in the battery, whose reach is
about @@help.battery@@ miles against some @@help.reach@@ on the main set at night.

![A rocket over her at night](img/rocket.jpg "The first rocket bursting over her, from astern in the Night look, at @@help.firstRocketClock@@. The burst, its light and its report are drawn for the eye; its time and its height are the model's.")
![The wireless and the other ships on the Run tab](img/help.png "The section on help at the same moment: the wireless calling, the ships that have answered and when each expects to be with her, the rockets, and the three orders.")

On the 1912 orders the wireless and the bridge went like this:

:::gen wireless
:::

The other ships are placed where the research put them on the night, with their speeds, their operators' hours and the
time each took to get under way:

:::gen ships
:::

Carpathia, @@help.carpathiaNm@@ miles off at @@help.carpathiaKn@@ knots by later reckoning (Rostron gave 58 miles
in three and a half hours, about 16.6 knots), hears the call at @@help.carpathiaHeardClock@@
and is expected at @@help.carpathiaEtaClock@@, @@help.carpathiaEta@@ minutes after the touch. Californian, @@help.californianNm@@
miles off, hears nothing: her operator had turned in. A call made sooner brings Carpathia sooner; so do miles made good
towards her.

## The people aboard (an experiment)

New in version 0.4.0, and unfinished. The boats' model above counts places and names nobody. Beside it, as an
experiment, the simulator now carries her @@crowd.people@@ people one by one. They are invented: no named person is
among them. Each acts only on what reaches them, with no script and no clock, so other damage gives another night.
The button {{People}} shows them as points of light through her hull. It needs no key, and no language model is
involved. Read every figure in this section as an experiment's. What it gets wrong is listed at the section's end.

![Her people five minutes after the touch](img/people-5min.jpg "The 1912 orders at @@crowd.at5.clock@@, five minutes after the touch, with People pressed: her forward half from her side, the Profile view drawn nearer. Each coloured point is a person; the larger pale dots in rows are her ports. Of her @@crowd.people@@ people, @@crowd.at5.asleep@@ are asleep, @@crowd.at5.uneasy@@ uneasy, @@crowd.at5.concerned@@ worried and @@crowd.at5.sure@@ sure of danger. The red and the straw stand thickest forward, over the water."){.stage}

### Turning it on

{{People}} stands with the display switches, between {{Lights}} and {{Walk}}. Press it and the points appear; press it
again and they go. It works on every run, a watch or a damage preset. An address with `?people=1` before the `#` opens
the page with the points shown, for example `?people=1#night=1912`.

The people live the night whether they are shown or not. From the start of a run the page works them beside the
model, one step for every five seconds of her time, and the button only draws them. Take the night back along the bar
under {{:Time}} and the people are those of that minute. When she breaks, or on a damage preset founders, their night
ends with hers: those still aboard go down with her, and the lights go out.

At a fast clock the points may stand still for a few seconds, once, while the sums of the people's designer are worked
(below). They then catch up, and the night is the same however long the sums took.

### What a point is

One point is one person, in their own space of her: their own deck, in their own watertight compartment, on their own
side.

| Colour | The person |
|---|---|
| Dim blue | Asleep |
| Pale blue | Awake, with no reason to think anything is wrong |
| Straw | Uneasy |
| Amber | Worried |
| Red | Sure she is in danger: by what they were told, or by the water they saw |
| No light | Gone from her: in a boat, or lost |

Which space a person is in, whether they are awake, how alarmed they are, and whether they are aboard or gone are the
people's engine's. The rest is appearance: where in its space a point stands (scattered by a fixed draw, and kept
inside her plating), its colour and size, and its glide when the person goes from one space to the next. The path a
point glides along is not that person's path.

:::tip Telling people from ports
In the X-ray look her ports are drawn too, as pale dots in rows. The people are the smaller coloured points among
them. They are easier to tell apart from near by: scroll or pinch to zoom in.
:::

### One of her people

![The chosen person's card](img/people-card.png "The card of one of her people on the 1912 orders, at @@crowd.card.clock@@: @@crowd.card.who@@. At @@crowd.card.toldClock@@ she @@crowd.card.told@@; at @@crowd.card.givenClock@@ she @@crowd.card.given@@."){.side}

With the points shown, the {{Run}} tab gains a section at its foot, {{:One of her people}}. Click a light on the stage
to choose that person, and the tab opens on their card. Or press {{Choose someone}}, which draws one of those still
aboard. A click chooses only while the {{Damage}} tab's tool is {{Look}}, so the hole tools keep their clicks, and a
drag still turns the view. On the stage the chosen person wears a white ring, and up to seven of their own party
smaller green ones. {{Someone else}} draws another person, and {{Clear}} lets them go.

The card is headed by who the person is, never by a name: "@@crowd.card.who@@". Under it one line says whether they
are awake, where they are, how they take it and what they are doing; and once they have left her, how: in a boat, and
which; lost below; or gone down with her. Then come five lists, each showing its last seven entries, with times by the
ship's clock.

- **{{:Saw for themselves}}**: what woke them, and what they perceived themselves: a shock, the engines changing, her
  slope, water, the lights going out, a boat being filled.
- **{{:Asked, and was told}}**: each question they put, to whom, and the answer they had; and whose words made them
  uneasy or sure.
- **{{:Holds, and whose word it is}}**: each thing they believe (water in a compartment, the order to go up, the order
  to the boats), from whom they had it, at how many removes from the one who first saw it or gave it, and how sure
  they are, in a hundred.
- **{{:Did}}**: what they did, in the engine's own short words: "goes to look", "turns in again", "goes for their
  own", "goes up".
- **{{:Their own people}}**: each of their party: with them, or on which deck and how many decks below, and what
  they are doing; or what became of them.

Everything on the card is the engine's account of that person's night. As the section's own note says, no line of it
was said by anyone.

In the picture she is @@crowd.card.who@@, at @@crowd.card.clock@@, @@crowd.card.min@@ minutes after the touch. At
@@crowd.card.toldClock@@ she @@crowd.card.told@@. At @@crowd.card.givenClock@@ she @@crowd.card.given@@, and went for
her own: @@crowd.card.own@@. At her end the same card reads "@@crowd.card.endSub@@".

### What they act on

- **Only what reaches them.** Water where they stand, the slope under their feet, a shock, the engines' beat changing,
  the lights going out, what someone near them says, an order from the bridge. Nothing in the people reads a clock or
  knows which night it is: the repository's suite holds that the same holes made fifteen minutes later give the same
  events fifteen minutes later. They do not yet see the rockets or hear the steam blowing off.
- **News passes from mouth to mouth,** and is less sure at each remove. The card gives the removes.
- **The crew keep it from the passengers** until they hold the bridge's order. A passenger who asks a crewman before
  that is told it is nothing. People who wake and find nothing wrong go below again, and many turn in again.
- **A question is an act.** New in this build: a passenger given an order by another passenger asks where they had it.
  If the other had it from the crew, it passes as the crew's own word. If they had it only on hearsay, it passes as
  talk, and the asker asks the next crewman by: he gives the order if he holds it, and otherwise says he has none,
  which takes the talk down. It is the pattern of Mrs Ryerson's evidence to the Senate inquiry: "Where did you get
  those orders?" On the page's 1912 night @@crowd.asks@@ questions are put, @@crowd.nothing@@ times someone is told it
  is nothing, and @@crowd.sourced@@ times an order passes between passengers on a named source.
- **Their bridge decides on what has reached it.** It sends for the designer, whose judgement is the flooding model
  itself, run on the compartments he has been told of and on nothing else. The boats are uncovered on his word, the
  passengers are called once boats are cleared, and the boats are ordered once there are boats to go to.
- **Her plan keeps the classes where they were.** New in this build: her passengers are the British Report's men,
  women and children class by class, @@crowd.plan.first@@ in the first class, @@crowd.plan.second@@ in the second and
  @@crowd.plan.third@@ in the third, with @@crowd.plan.crew@@ crew. Each passenger is berthed in cabin space of their
  own class, as the deck plans' room tables give it. @@crowd.plan.stewards@@ room stewards each have a section of
  cabins, and rouse it on the bridge's order, or when the water is in it. The barriers between the third class and the
  rest are kept. A third-class passenger may not pass a gate until it is opened: to the women and children when a
  crewman who holds the order to the boats stands at it; to everyone when the water reaches it, when enough people
  who have seen the water wait at it, or when no boat is left. The men who kept the gates are not people of the
  engine: the gate stands in for them.
- **What persuades people into a boat is her slope,** between about @@crowd.fit.boardFrom@@ and
  @@crowd.fit.boardFull@@ degrees. On the order alone hardly anyone steps forward.

Two things are fitted to the record: how long the designer's inspection takes, and how readily people step forward to
a boat. One number is a plain guess with a reason: a slope must last about @@crowd.fit.slopeLasts@@ minutes before it
is felt as her sinking. Every other number in the engine is a named guess in its code until a research note replaces
it. The engine's notes are `docs/DESIGN_minds_at_scale_v1` to the latest in the repository, and what the record gives
for who was awake and on deck is `docs/research/RESEARCH_who_was_awake_and_on_deck_v1_2026-12-01.md`.

### The 1912 orders, beside the record

On the 1912 orders, in this build, the people's night stands beside the record like this:

:::gen crowd
hands | All hands called | 12 to 25
uncover | The boats ordered uncovered | 20 to 25
call | The passengers called | 35 to 50, the first class
boats | The order to the boats | 45 to 50
asleep20 | People asleep at 20 minutes | No count: sleepers were back in bed
asleep40 | People asleep at 40 minutes | No count
paxUp40 | Passengers on the boat deck at 40 minutes | "A few passengers, not many"
turnedIn | Times a passenger turned in again | No count: nine named witnesses and more
woken10 | Of 100 asleep at the touch, woken within ten minutes | A majority at most
roused.3 | The order to go up reaches half the third class | 20 to 30
roused.2 | The same, half the second class | 30 to 35
roused.1 | The same, half the first class | 35 to 50
gateFirst | The first gate opened to the women and children | 45 to 50
firstLowered | The first boat lowered | 60 to 65
lastLowered | The last boat lowered | About 145
lowered | Boats lowered | 18, and two floated off
six | People in the first six boats lowered | @@crowd.record.six@@, in @@crowd.record.sixPlaces@@ places
inBoats | People who left in boats | 652 to 671
:::

Hold each row against its record before trusting it. Where the two part, the experiment is wrong there, and the rows
will move as it is worked on.

Those asleep at forty minutes are some asleep still and some asleep again. With the crew counted, @@crowd.at40.up@@
of the page's people stand on the boat deck then.

Class by class, on the page's seed, @@crowd.wc.1@@ in a hundred of the first class's women and children leave in
boats, @@crowd.wc.2@@ of the second class's and @@crowd.wc.3@@ of the third's; on the three seeds, @@crowd.wc.1.seeds@@,
@@crowd.wc.2.seeds@@ and @@crowd.wc.3.seeds@@. Of the men: @@crowd.men.1@@, @@crowd.men.2@@ and @@crowd.men.3@@ in a
hundred. The record's shares of those saved were 97, 89 and 42 in a hundred of the women and children, and 33, 8 and
16 of the men.

### On other nights

Nothing in the people is written for the 1912 night, so they can be watched on any run.

- **A damage that leaves her afloat.** On {{Four forward compartments}} and on {{Olympic and HMS Hawke, 1911}} the
  people's bridge calls all hands and the designer's sums are worked, and no boat is uncovered: nobody is called up
  and nobody leaves her.
- **{{Undamaged hull}}.** Nobody stirs: in half an hour not one thing happens among them, and the @@crowd.asleep0@@
  asleep at the start are asleep at its end. Punch a hole, and those near the water wake and take alarm while most of
  the ship sleeps on.
- **{{Titanic, 14 April 1912}}, the damage preset.** She lies stopped and was never struck, so nobody feels a shock
  or hears the engines stop, and the people's bridge uncovers and orders the boats later than on the watch.
- **The engines put astern on a quiet night.** The repository's suite runs a watch with no ice at all (`node
  tools/crowd_tests.js`). Left alone, nobody stirs. With the engines put full astern for ten minutes, the passengers
  berthed aft are woken far more than those forward; nobody becomes sure of danger, no boat is uncovered, and nearly
  all are asleep again at the end.

### What it is not

- **The people are invented.** No named person is among them. In this build their numbers by class, sex and age are
  the British Report's; how they travelled together, which cabin of their class each has, and who was awake at the
  touch are guesses.
- **Hold the boats' figures loosely.** In this build the first of the people's boats is lowered
  @@crowd.firstLowered.seeds@@ minutes after the touch, where the record has 60 to 65; @@crowd.lowered.seeds@@ boats
  are lowered, where eighteen were; and @@crowd.inBoats.seeds@@ people leave in them, where 652 to 671 did.
- **The first waking is wide.** Of every hundred people asleep at the touch, @@crowd.woken10.seeds@@ are woken at
  least once in the first ten minutes. The record supports a majority at most, on a small tally of witnesses.
- **Two models of the boats are on one screen.** The boats line over the stage, and the section {{:The boats}}, are
  the older model, which counts places and is fitted to the launch record. The people have boats of their own. On
  the 1912 orders the older model ends with @@boats.inBoats@@ people in @@boats.away@@ boats away, and the people's
  own with @@crowd.inBoats@@ people in @@crowd.lowered@@ boats lowered.
- **Nothing the people do feeds back into the ship** in the page. Their bridge gives no order to her wheel, her
  engines, her doors or her pumps, and a watch has the same fingerprint with the people as without. Headless, the
  repository can give their bridge the wheel and the engines (`tools/crowd_conn.js`); the page cannot.
- **Every figure is from a few seeds** of one invented population. The page uses one seed of the people's dice, and
  the table's three seeds differ among themselves as it shows.
- **Space is coarse.** A person is in one of 250 deck spaces, not in a room or on a stair.

## Walking her decks

{{Walk}}, at the end of the row of display buttons, puts you on her decks: an eye 1.7 m above E deck amidships, in her
own frame, so that her heave, her trim and her list carry you while down stays the world's. As she goes down by the
head the deck ahead becomes a hill and the horizon tilts. The W, A, S and D keys walk, the arrow keys turn and walk, Q
and E take you down and up a deck where there is one, Shift runs and Esc leaves; drag to look about. On a phone a pad
of buttons, each named for what it does, does the same. While you walk the page holds her own pace, and gives yours back when you leave. When she
breaks (on a damage preset, when she founders) the walk ends.

What you meet is the model's: her side where her hull is; her watertight bulkheads on every deck below their tops, with
their doors open to you only while the model has them open; and the water of each of her 64 spaces at its own level,
the levels the X-ray hull draws, with the bunker's and the peak tank's water where they stand. A pad at the lower right of the stage says where you are: the deck, the compartment
and the side, and the water at your feet, or that you are under it, or that her lights are out. Its buttons walk,
turn, go down and up a deck and leave. Water to the knees slows you.

![Walking E deck, looking forward](img/walk.jpg "Her E deck at @@at145.clock@@ on the 1912 orders, walked from amidships, looking forward. The pad at the lower right reads: @@walk.where@@."){.stage}

This is a first stage. Each deck is open floor from side to side, without its rooms. Her rooms are read from the deck
plans into sourced tables, all nine decks from the orlop to the Boat deck, 28 of their 572 rows checked against *The
Shipbuilder*'s plate of 1911 and the others resting on the plans alone (chapter @@ch.how-it-works@@), but the walk does not draw them yet. A key takes you up or
down a deck where you stand, without stairs. Where the model gives a bulkhead's doors no place, they stand on her
centreline, or a third of her half-breadth out to either side. The lines, the colours, the water's look and the dark
are appearance.

## The hull girder's gauge

![The readouts with the hull gauge inside the range](img/gauge.png "The readouts at @@gaugeIn.clock@@ on the 1912 orders: the hull gauge reads @@gaugeIn.hull@@, @@gaugeIn.hullWhere@@, and its bar has entered the marked range."){.side}

As her bow fills and her stern rises out of the water, her hull bends: her middle carries the weight of both ends. The
{{:Hull}} line in the readouts gives the bending moment where it is greatest over boiler room 1, where she broke, in
GN m, and says where it is. Its bar marks the range the studies give for what her hull could bear there, @@gauge.low@@ to
@@gauge.high@@ GN m: teal below it, amber within it, red past it. In the X-ray hull a band round her shows the same
station in the same colour. The gauge itself only reads her: it shows where the bending stands against what she
could bear. Where it reaches that, a watch breaks and ends, and on a damage preset the line only marks the moment
(below).

On the 1912 orders the gauge enters the range at @@gaugeIn.clock@@. On the 1912 damage (the preset, the model's
calibrated run), read on every step of the page's own run from 2:10 am:

:::gen gauge
:::

So the record's break, between @@gauge.recordLow@@ and @@gauge.recordHigh@@ degrees of trim, falls at @@gauge.at11@@ to
@@gauge.at17@@ GN m on this model's curve: past the top of the range, in the bar's red. The gauge enters the range at
about 5 degrees of trim and passes its top at about 10, so on this model the bending of her hull had outrun what the
studies say it could bear before she reached the record's attitude. Intact she bends at @@gauge.intact@@ GN m.

![The hull gauge's band in the X-ray hull](img/hull-gauge.jpg "The same moment in the profile view with the X-ray hull: the band round her hull over boiler room 1 in the gauge's colour, her stern rising."){.stage}

### Where she would break

![The readouts at the onset](img/onset.png "The readouts at @@onset.clock@@ on the 1912 orders, the first step her own loads reach her strength somewhere along her, where she breaks. The status reads “@@onset.status@@”, and under the hull gauge the red line reads: @@onset.line@@."){.side}

The studies' range is a figure for one place. The model also works out what her hull could bear at every station along
her, in bending and in shear, from her plates and the riveted joints between them, and holds the gauge's bending and
shear against it as she settles. The first time the two meet anywhere along her, a red line appears under the gauge:
{{:She would break here, now}}, then the station in metres forward (+) or aft (−) of amidships, the space it lies in,
and the ship's time. In the X-ray hull a red ring marks the place. Hold the pointer over the line for the figures: the
bending moment against what the hull could bear there, the shear against what it could carry, her trim and her list.

On a watch she breaks there. The watch ends on that step: the status reads {{:Breaking}}, the card on the stage
{{:She broke}}, and her fall begins from there (below). The forecast after the ice runs to the same step, so it gives
the time she breaks. In this build the onset comes over boiler room 2, about 5 metres forward of boiler room 1, where
the wreck parted: at @@onset.clock@@ on the 1912 orders and at @@presetOnset.clock@@ on the 1912 damage. On the
night itself, by the witnesses' accounts, she broke between about 2:15 and 2:19 am, and was gone at 2:20. But the onset comes
at about 7 degrees of trim, flatter than every published analysis of the break (five put it at 10 to 17 degrees, one at
23, the older picture at 45 or more; no witness gave an angle), and six to seven minutes before she founders on the
1912 damage, or on a watch carried on to its flag, where the record's own times leave from under a minute to about
five between her break and her going. Nothing in her strength or her weight was tuned to put it there. On a damage
preset nothing breaks there: the line marks the moment, the model carries on to her flag, and her last minute is a
plunge.

![The red ring in the X-ray hull](img/onset-xray.jpg "The same moment in the profile view with the X-ray hull: the red ring round her hull where she breaks, a few metres forward of the gauge's band over boiler room 1."){.stage}

## Her end

On the 1912 orders she breaks at @@end.founderClock@@, @@end.founderMin@@ minutes after the touch, her lights still
burning. The card on the stage then says what happened (chapter @@ch.playing-a-watch@@).

![The sinking at 2:05 am, seen from a boat](img/night-boat.jpg "2:05 am on the 1912 orders, from a boat lying off her port beam at night: down by the head, her lights still burning, her ports reflected in the sea."){.stage}

## Her fall to the bed

When she breaks the page does not stop. From that step the model takes her as two pieces, her bow and her stern, cut
where her own loads reached her strength, and carries each 3,790 m down to the bed: each moved by its weight, by the
water and the air in it, by the water it must push aside and the water's drag on it, and at the last by the mud. The
status stays {{:Breaking}}, the ship's time runs on, and the stage follows the fall. A damage preset runs on to her
flag instead and is cut there, over boiler room 1, its status {{:Foundered}}; from there it falls the same way.

- **The clock.** The fall runs at the speed you chose: at {{60×}} it is over in under ten seconds, at {{1×}} it takes
  its own time, some eight minutes for the stern. {{Pause}} stops it and {{Play}} goes on; when both pieces lie still
  that button reads {{On the bed}}. The ship's sounds stop as she breaks (on a damage preset, as she founders). On a
  watch the night goes on beside her fall: the wireless is silent from the break, the reports are done and the boats
  stay as they were left (their hours after are not yet in the model), but the other ships keep their courses, so the
  section on help still moves.
- **The strip.** Down the right edge of the stage, the sea from the surface to the bed, to scale: marks at 200 m, where
  daylight ends by day, and at each kilometre, the bed's depth at its foot, and each piece a mark at its own depth with
  its speed in metres a second. Tap a piece's mark to go with it.
- **The views.** Four buttons head the strip. {{Bow}} and {{Stern}} go with their piece from 400 m off: drag to turn
  the view, scroll or pinch to zoom. {{Bed}} is an eye on the bed below her, looking up as she comes down. {{Column}}
  shows the whole sea, surface to bed, in one picture from several kilometres off, each piece named beside it. Drag to look about
  from the bed, or to turn the column.
- **The readouts.** Under the gauge, a line for each piece: {{:Depth}}, the depth of its lowest point, its keel while
  it lies upright; {{:Speed}},
  through the water, in metres a second and in knots; {{:Pressure}}, the sea's at that depth, in atmospheres;
  {{:Water}}, here the water's temperature there; {{:Under}}, the time since the piece went under, or "afloat". The
  pressure and the temperature come from the model's own column of an April sea at the wreck.
- **The bed.** A net of 50 m squares about her and 500 m squares beyond, laid on the bed so that its slope, and her
  height above it, can be seen.
- **At rest.** Once both pieces are down, the wreck as surveyed is laid on the bed in brass outlines, with the boiler
  field as a ring round the point under the break. They are placed about the model's own point under the break, so
  that the model's answer and the wreck are seen together. The labels give the gap between the two bows in its two
  parts, how far on from the break each lies and which way her head was: "the model's bow: @@rest.bowOn@@ m on, her
  head where she broke @@rest.bowHdg@@ deg", and "the bow, as surveyed: about 0.8 km on, her head about north" (the
  bow's surveyed place names no source of its own, so it is given rounded).
- **The card.** As each piece comes to rest, a line on the card says when, how deep, and how far from where she broke:
  "The bow is on the bed at …", then "The stern followed at …". On the night of 1912, as recorded, each line sets the
  wreck beside it in brackets: the wreck's bow about 0.8 km from that point, the fall not fitted to it, and its stern
  about 150 m from it. Where the bow rests upside down after a hand-over at
  the flag (a damage preset, or a watch with `handover=flag`), a line in italics under the bow's says so, and that
  handed over where she breaks, as a watch is, both pieces land upright.

![The bow falling, in the X-ray look](img/fall-xray.jpg "@@fall.after@@ seconds after she broke on the 1912 orders, from the Bow view in the X-ray look: the bow @@fall.bowDepth@@ m down and falling at @@fall.bowSpeed@@ m/s. The strip at the right holds the whole sea to scale."){.half}
![The bow falling, in the Night look](img/fall-night.jpg "The same moment in the Night look: a lamp that was not there, 150 m off her, and the water darkening as she goes down."){.half}

![The Column view as she falls](img/deep-column.jpg "The same moment in the Column view, in the X-ray look: the sea from the surface to the bed with its depths marked, and each piece named beside it as it falls. The strip at the right holds the same column to scale.")

![The bow at rest on the bed](img/rest-bow.jpg "Both pieces at rest on the 1912 orders, from the Bow view: the model's bow on the bed, @@rest.bowDepth@@ m down, and the survey's outline of the bow. Their two labels give the gap between them: how far on from the point under the break each lies, and which way her head was."){.half}
![The stern at rest with the survey's outline](img/rest-stern.jpg "The same from the Stern view: the stern as the model lays it, upright, @@rest.sternDepth@@ m down, beside the survey's outline of the stern, with the boiler field's ring round the point under the break."){.half}

Each piece's place and attitude, its depth and speed, the sea's pressure and temperature, the bed and its slope, and the
moments each piece goes under, strikes the bed and comes to rest are the model's. The rest is appearance. In the X-ray
look the fall is drawn in the page's own colours. In the Night look, where nothing could have been seen at that depth,
a lamp hangs 150 m off the piece you are with ("a lamp that was not there") and the water darkens as she goes down. In
either look specks stand in the water so that her speed shows. Her torn ends are drawn flat, and the water drawn in her
is what the model held where she broke (on a damage preset, at the flag). No funnel rides down on either piece, as
none stands on the wreck. Her first funnel falls at the surface if the model's own sea reaches its seat before her end,
as survivors saw it fall under its own weight; the page draws no other funnel from the fall's first frame, since which
of the others fell, and when, is a bet. The foremast is laid back across the bow
when the bow strikes the bed, its crow's nest on it, as the wreck has it (Ballard, 1987), and the mainmast leaves
the stern when the stern strikes. Those moments are the drawing's bets; the record has
the end state only.

:::note Read the fall as a first model
A watch lets her pieces go where she breaks: on the first step her own loads reach her strength, about 7 degrees by
the head and nearly upright, cut clean in two at that place. Each piece's air is one pocket, held where it lay then,
high in her dry spaces, and on the 1912 orders both pieces land upright, as the wreck's do. A damage preset, and a
watch with `handover=flag` in its address (a what-if), let her go at the flag instead, as the model leaves her there:
far down by the head, on her beam ends, and in one piece until that moment. There each piece's air rises through the
part of each slice the sea can fill, a stand-in until the air is followed space by space (held where it lay at the
flag, as in edition 1.5, it turned them over). Handed over at the flag, the stern lands upright, but on the 1912
damage and orders the bow comes to rest upside down, where the wreck's bow lies upright, and the card at her end says
so under the bow's line. Her bow lands farther from the point under the break than the surveyed bow lies, about 1.6 km
against the wreck's about 0.8 km on the 1912 orders, and part of that gap is her heading where she broke (the labels at rest give both).
Nothing in the fall is fitted to close it: the page shows what the model computes (chapter @@ch.how-it-works@@).

Her speeds are near the record's estimates. On the 1912 orders the bow strikes the bed at @@rest.bowStrike@@ m/s,
where Best and others (2000) put it between 5 and 10 m/s, and falls at @@rest.bowMph@@ mph on average on the way down,
against Ballard's estimate of 25 to 30. In the repository's trials (`out/fall_trials.txt`) the same pieces let go wholly
under and flooded, the bow at the record's trim and the stern standing steeply, land upright with nothing tuned: the
stern within @@trials.sternWithin@@ m of where the survey found it, the bow @@trials.bowAgainstPlace@@. The page cuts
her clean where she breaks: the engine's joint at the break, which bends and tears before it lets go, is a what-if that
no default run uses (chapter @@ch.how-it-works@@).
A damage preset with the 1912 sea under it, the 1912 damage or the five forward compartments, goes down from its flag
the same way, cut in two, 3,790 m to the bed. Britannic, which sank whole in 119 m of water, has no sea of her own
here: she keeps the page's old ending, and has no fall.
:::

## The Carpathia question

Could any order given after the ice have kept her afloat, and in one piece, until Carpathia was alongside? A search put the question to
this model (its note is `@@carpathia.note@@`): from a minute after the touch on the 1912 orders, it tried
@@carpathia.tried@@ nights of orders to the doors, the engines, the fires and the pumps, and kept the best. The note
answers in its own words: *@@carpathia.answer@@* Nothing here says she could have been saved: the answer is its
table, past the target on k of N models. The search is the model's answer as it stood on 23 November 2026, each night
ending where the watch hands her over to her fall, on the calibrated model and on @@carpathia.models@@ models in the
kept set's band: those whose own watch, run on to her foundering, founders 150 to 170 minutes after the touch.

- **What it buys.** The best orders found keep her @@carpathia.keeps@@ @@carpathia.gain@@ minutes longer: she
  @@carpathia.ends@@ @@carpathia.best@@ minutes after the touch, against @@carpathia.base@@. Carpathia is alongside
  @@carpathia.t1912@@ minutes after the touch as the night went, so she needed @@carpathia.need1912@@ minutes more.
  She needed @@carpathia.needCall@@ more had the distress call been made at once, and @@carpathia.needNear@@, the
  nearest of the three, had she also made five miles toward Carpathia. The best night falls @@carpathia.short@@
  minutes short of that. On none of the @@carpathia.models@@ models does it reach any of the three: past the target
  on 0 of @@carpathia.models@@, whichever target.
- **What it is made of.** Pumps, the engines full astern for half an hour, every fire drawn, and one door raised by
  hand, as the table below lists them. By the search's own count it pumps @@carpathia.pumped@@ tons overboard, against
  @@carpathia.pumpedWatch@@ on the 1912 watch, whose engineers' own rules now do much of what an order could. Its pump
  orders are ones the {{:Pumps}} section gives, and its fires order is {{Draw every fire}} (both in chapter
  @@ch.her-systems@@); its engine orders are the telegraph's (chapter @@ch.the-bridge@@); its door order is a click on
  bulkhead F's door on the Bulkheads tab (chapter @@ch.scenarios-and-what-ifs@@).
- **How firm.** With the model's guesses moved, at least half of the gain holds on @@carpathia.firmHalf@@ of the
  @@carpathia.models@@ models, and some of it on @@carpathia.firmAny@@.

:::gen carpathia
:::
