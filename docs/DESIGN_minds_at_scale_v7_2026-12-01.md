# Minds at scale, v7: the designer's seat, and a slope that must last

Written 2026-12-01 16:08 CST, on Bo's "proceed", and his answer on the heel at the touch: "whatever lends itself to being more dynamically simulatable and that isn't more trouble than it's worth". It adds to v1 to v6.

**New in the lane with this note:** a second named seat, the designer, whose mind is the flooding model run on what he has been told; the bridge acts on his word; on a watch a slope counts with people only as it lasts; experiment `e136`; 31 test rows, all passing [M]. With no designer given, every night is the night before, to the fingerprint [M].
Tags: [M] measured this session, [R] read, [D] derived, [B] bet.

## 1. The designer's seat

**Why him.** The bridge's own rule counts compartments ("any two, or the first four"). On two of the scaffold's nights that rule sent 864 and 1,005 people away from a ship that floats (v4, v5). The fault is not a rate. It is that nobody on the bridge can say what she will bear.

**How the seat works.** At the first word of water the bridge sends for him (the word reaches him no sooner than a man could walk it [stand-in: nobody walks]). He wakes, comes to the bridge, is told which compartments are known to be open to the sea, and two minutes later gives his word: she will float, or she is going, and in about how long. Told of another compartment, he does his sums again. While his word is awaited the bridge holds the boats, for up to fifteen minutes; given it, the bridge holds or orders them on it, and orders them within about a minute if she is going.

**His mind is the model.** `opts.designer(zones)` may be any function. The one supplied (`tools/crowd_scenarios.js`) builds an undamaged ship, opens each compartment he was told of with one hole of one size, and steps the real flooding core until she founders or four hours pass. So he is right when what he has been told is right and complete, and wrong when it is not: he knows nothing the bridge was not told. This is the user's chain in one seat: a typed belief goes into the solver and a typed word comes out. It is also the first mind in the lane that is neither a rule nor a language model but the physics itself.

## 2. What it does [M: `e136`, the same nights and dice, without him and with him]

| Night | In truth | The bridge | To the boats (min) | Leave in boats | His word |
|---|---|---|---|---|---|
| holes aft | floats | sounds her | 24.4 | 1,005 | |
| | | sounds her, with him | never | 0 | 8.2 min on 2 compartments: floats; 16.6 min on 3: floats |
| four holes amidships | floats | the law | 9.1 | 864 | |
| | | the law, with him | never | 0 | 7.3 min on 4: floats |
| the 1912 damage | founders 157 | the law | 11.6 | 965 | |
| | | the law, with him | 8.1 | 1,005 | 6.5 min on 5: going |
| six large holes | founders 74 | the law | 9.1 | 790 | |
| | | the law, with him | 8.2 | 715 | 6.6 min on 6: going |

- **Both false abandonments are gone,** and not by a tuned number: the same mechanism that says "she will float" on four boiler rooms says "she is going" on five compartments forward.
- **On the 1912 damage his word comes 6.5 minutes after the holes and the boats are ordered at 8.1**, sooner than the bridge's own count managed, and 40 more leave.
- **On the fastest night the boats are ordered sooner and 75 fewer leave.** An earlier order is again not a better one: boats loaded while few believe it go away part-empty (v4's and v5's finding, a third time).
- **Whether she floats is the firm part of his word; his minutes are not.** He assumes a hole of one size in each compartment and says 51 minutes on the 1912 damage, where she lasts 157. A man on the night judged by how fast the water rose; the seat should be told that too.

## 3. A slope that must last (the heel at the touch)

On a watch the model heels 4.4° at the touch and everyone woke in four minutes (v6). The mend is on the people's side and is general: on a watch, what her slope tells a person follows the slope as it has lasted (three minutes to tell [B]), not the slope of the instant; it falls at once when she rights herself. A list that stays still convinces everyone; a heel that comes and goes does not.

On the 1912 watch, four minutes after the touch, sleepers woken: **100 % forward, 56 % amidships, 33 % aft** (before: 100 / 100 / 100) [M]. The forward berths are woken by the shock, which is as it should be. By nine minutes everyone is awake all the same, now because the bridge calls all hands and the passengers 4.6 minutes after the touch. That is the bridge's rates, the next thing to fit, and no longer the heel.

A hard turn held for five minutes heels the model up to 8.4° and still wakes nearly every passenger; that is a slope that lasts, and I have left it.

## 4. Next

1. **Tell the designer how fast she is filling** (soundings some minutes apart give a rate), so that his minutes mean something; then his word can carry the urgency that decides how the boats are loaded.
2. **A spine order forks the physical night** (unchanged from v6).
3. **The night's Jacobian** (v6, section 4): keyless.
4. **The bridge's rates** against the record (45 minutes to the boats), with the captain's test once there is a key.
5. **The chief engineer and the officer of the watch** as seats; show it in the page.

## 5. Caveats

- The hole he assumes (1 m², low, one side) is a bet; so are his two minutes of sums and the bridge's fifteen of patience.
- He is the first adult man of the first class in the invented population, in whatever berth that gave him. Nobody is named.
- The word to fetch him travels at a walker's pace but no walker carries it.
- Every row above is one night on one seed.
