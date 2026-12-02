# Minds at scale, v11: the lookout's dice, and how the people might be drawn

Written 2026-12-01, about 20:30 CST, on the home PC, on Bo's word to proceed on my recommendation. It adds to v1 to v10.

**New in the lane with this note:** the lookout as the people's own (`opts.lookout`; `X.sight`); a watch with room for him to
see sooner or later than the model's rule (`iceFar`: the 1912 ship, course and ice, 1.85 km ahead at the start; `opts.kn`,
`opts.lead`); `e140`; 40 test rows, all passing [M]. Every night that existed before is the night before, to the fingerprint [M].
Section 4 is a brainstorm on drawing the people, on Bo's asking; nothing of it is built.
Tags: [M] measured this session, [R] read, [D] derived, [B] bet.

## 1. What was built

- **Seeing the ice is a chance, not a rule.** The chance per second rises as the ice nears, as (1 / range) to the fourth power
  [B], scaled so that at 22.5 knots half of all lookouts have called it by 494 m: the model's own 1912 sighting, in the
  watch's own measure of range. A tenth have called it by 900 m, nine tenths by 330 m [M].
- **It is a keyed clock like every other in the engine,** so it has its own dice (`opts.seeds.lookout`), and its instant is
  found inside the five-second tick, to the fraction of a second. The officer's delay is counted from that instant.
- **Speed is not written in.** A ship at half the speed spends twice as long at every range, so her lookout calls the ice
  farther off: a median of 647 m against 514 m over the same 400 lookouts [M].
- **`eyes`** scales the range (1.0 is the lookout as he was). It stands for anything that helps or hinders him [B]: glasses, a
  moon, a swell breaking at the ice's foot, cold, the end of a watch.
- With `opts.lookout` the bridge's seat is asked on his call, not on the watch's rule. Without it nothing changes.

## 2. What it shows [M: `e140`]

**The map** (84 watches of the model alone): the 1912 orders with the first of them T seconds after the model's own sighting.

| The wheel over, after the model's sighting | Outcome |
|---|---|
| up to 9 s | clear |
| 10 s to 19.25 s | holed along the side, afloat five hours on (clear again at 11 s) |
| 19.5 s to 21.25 s | holed along the side, lost (her end 107 to 266 min after the touch) |
| 21.5 s and 21.75 s | stem into the ice and her side opened, lost |
| 22 s and later | stem into the ice, afloat five hours on |

**Five thousand lookouts** on that watch, differing only in their dice, each followed by the officer's order.

| Lookout and officer | Clear | Side, afloat | Stem, afloat | Lost |
|---|---|---|---|---|
| the model's rule (494 m), order 20.5 s on | 0 % | 0 % | 0 % | 100 % |
| as he was, order 20.5 s on | 31.5 % | 16.4 % | 45.9 % | 6.1 % |
| as he was, order 10 s on | 53.1 % | 23.2 % | 15.8 % | 7.9 % |
| as he was, order 5 s on | 66.2 % | 24.5 % | 4.3 % | 5.0 % |
| as he was, order 30 s on | 20.0 % | 9.9 % | 66.5 % | 3.6 % |
| sees it a third farther off, order 20.5 s on | 58.8 % | 18.4 % | 16.9 % | 6.0 % |
| sees it a fifth less far, order 20.5 s on | 17.4 % | 11.1 % | 67.1 % | 4.3 % |

## 3. What it says

- **In this model the night of 1912 is about one night in sixteen.** The model's own watch sits inside the fatal window because
  it was fitted to the record. Give the lookout dice and she is lost on 6 % of nights.
- **Neither a quicker officer nor better eyes changes that much.** Being lost needs the order to fall in a window two seconds
  wide, and every row puts 4 to 8 % of nights there. What the two seats change is which of the other outcomes she gets: a
  quick officer or good eyes make her clear, a slow one or poor eyes put her stem into the ice.
- **So the lookout and the officer are worth a live mind for the story, not for the count of the lost.** Their decisions
  decide what kind of night it is. How many die on a night that goes wrong is still the bridge's orders to the people (v10).
- **Cautions.** "Afloat" is five hours on. The map is one berg, one shape, one offset, and the 1912 orders after the first.
  A stem strike costs almost nobody in the model (v9: one lost), which leaves out the men berthed in her bow. The fourth
  power and the spread it gives are my bet; the median is the only number taken from the model.

## 4. How the people might be drawn (a brainstorm, for Bo)

The page draws a ship of light: an X-ray hull, water as columns, ports that go dark with her dynamos. The people should belong
to that picture and should show what the engine knows, no more. The engine knows, for each person: which deck slab they are
in, awake or asleep, how alarmed (0 to 4), what they hold and at how many removes, what they are doing, and the cause of the
last thing they did. It does not know which way they face. So the first rule: **draw what is known as form, and mark the
rest [appearance].**

**The body: a lantern, not a figure.** Each person is a small upright capsule of light standing on their own deck, tilting
with her as she trims. A figure with limbs promises an animation the engine cannot back; a lantern promises only "someone is
here, in this state", which it can.
- Asleep: the capsule lies down and is dim. Awake: it stands. One glance tells a sleeping ship from a woken one.
- Colour is how sure they are of danger: cold blue-white (calm), straw (uneasy), amber (concerned), red (sure).
- A thin band at the "collar" is who they are: none for passengers, white for stewards, gold for officers, a coal-red ember
  for the engine crew. A child is half height.
- In a boat they become a steady white, and stay with the boat.

**What they hold: news as light.** A claim held at first hand is a sharp bright core; at one remove a soft halo; hearsay a
faint haze. So the news of water is seen leaving the bow as a front of sharp lights and arriving aft as haze, and the bridge's
order is seen going down the ship along the messengers' ways. When a word passes, a short thread joins the two for a second.
This is the engine's own cause chain made visible, the same structure v10 measured.

**Where they look: attention, in three dimensions.** Facing can be drawn honestly from one thing the engine does record: the
cause of a person's last event. A short cone, a lantern's beam, points from their head at that cause: down a stair at the
water, across at whoever told them, up at the boats or a rocket, out at the ice. Moving, it points along their way. It tilts up
and down as well as round, so a deck of people all looking up at the davits reads at once. It is shown only near the camera,
and for a chosen person.

**Three distances.**
- Far (the whole ship): points of light through the hull, one per person. From outside, in the Night look, her ports light
  where people wake [appearance]: the waking of the ship is seen from the sea as a spreading of lit ports.
- Middle (a deck): the lanterns, their bands and halos, the lines at the boats as real lines along the rail, port and
  starboard, so part-empty boats to port are seen and not only counted.
- Near (the walk, and a chosen person): cut-paper silhouettes that turn to the camera, in the manner of a magic-lantern
  slide: a cap, a hat, a long coat, a child. Lit from within in the same colours. Their line of the moment above them
  (`crowd/words.js`), and for the chosen one a card: what they hold, from whom, how sure.

**The point of view.** Choosing a person puts the camera at their eyes, turned where their beam points, with the page's own
walk controls. The card shows the seat's view as the engine would give it to a mind (`tools/crowd_seat.js`). That is the same
thing a model in that seat would be told, so the player sees exactly what a mind would know, and nothing else.

**What it costs.** 2,201 instances of one small mesh, moved between ticks by interpolation, is nothing for a desktop; a phone
gets the points and the silhouettes near the camera only. A person's place inside a slab is not the engine's: scatter it by a
hash of the person and the slab, sleepers at fixed berths, and say so [appearance]. The part reads a snapshot of the people's
state and writes nothing back, as every part does.

**What I would build first:** the far view (points through the hull, coloured by alarm) and the lines at the boats. They need
no art, they are true to the engine, and they show the two things the lane has found: the news travelling, and the boats
leaving part-empty.

## 5. Next

1. **More of the ship's orders through the port:** the watertight doors and the pumps.
2. **The officer of the watch as a person,** with his own time to act (today the delay is a number in a stand-in), and the
   men berthed in her bow, so that a stem strike has its cost.
3. **Asking as an event,** then a feed of lines near a chosen person.
4. **The page's first part for the people** (section 4's far view), once Bo has said what he thinks of it.
5. **Soundings that carry depth,** and the bridge's rates against the record.
