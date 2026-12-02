/*
 * Words by a writer and a picker (docs/DESIGN_minds_at_scale_v8_2026-12-01.md, section 2). A library with no state.
 *
 * What passes between two people is decided before any word: a typed ACT (tell, ask, reassure, order, refuse, promise, acknowledge)
 * about a typed CLAIM (a subject, how sure, at how many removes), between two seats. A line only says it, so the words
 * cannot change the night, and a writer may be cheap. This is the cheapest: a grammar.
 *
 *   candidates(act, ctx, seed)   a dozen or so lines, each with what it ASSERTS: { text, rem, sure, crew, short, plain }
 *                                rem: 0 "I saw it", 1 "one who saw it told me", 2 hearsay; sure: how certain it sounds
 *   guard(cands, claim)          { ok, refused }: no line may sound nearer the source or surer than the claim held
 *   pick(cands, ctx, picker)     one line. picker(request) may be any mind (Jev: the candidates are a choice's options);
 *                                with none, a rule: the speaker's own register, short when hurried, then a keyed draw
 *   request(view, cands)         what a picking mind would be sent: the seat's view as the state, the lines as options
 *   turn(kind, x, f)             a turn of the engine's own (an 'asks', an 'is answered') as an act about a claim
 *
 * ctx: { speaker: { crew, cls (0 first, 1 second, 2 third; crew: 3), man, child }, listener: the same,
 *        claim: { subject: 'water' | 'call' | 'abandon' | 'engines' | 'source' | 'order' | 'none', place, how, sure, rem }, hurry: 0..1 }
 * Every line is [appearance]: the claim underneath is the truth of what was said.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.TitanicWords = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  function mix(h, x) { h = Math.imul(h ^ x, 0x9E3779B1); h ^= h >>> 15; h = Math.imul(h, 0x85EBCA77); h ^= h >>> 13; return h >>> 0; }
  const u01 = (seed, a, b) => (mix(mix(mix(seed >>> 0, a | 0), b | 0), 0x27D4EB2F) + 0.5) / 4294967296;
  // how the speaker addresses the listener: a crewman to a passenger by station; passengers to crew by their calling
  function address(sp, li) {
    if (li.child) return ['', 'my dear', 'little one'];
    if (sp.crew && !li.crew) return li.man ? (li.cls === 2 ? ['', 'mate', 'sir'] : ['sir', '', 'sir']) : (li.cls === 2 ? ['', 'missus', "ma'am"] : ["ma'am", 'madam', '']);
    if (!sp.crew && li.crew) return ['steward', '', 'my man'];
    if (sp.crew && li.crew) return ['', 'mate', 'sir'];
    return sp.cls === 2 ? ['', 'mate', 'friend'] : !li.man ? ['', 'madam', ''] : sp.man ? ['', 'my dear fellow', ''] : ['', 'sir', ''];
  }
  // frames: [text, rem asserted, sure asserted, who may say it ('c' crew, 'p' passenger, 'a' any), plain speech]
  const F = {
    tell: {
      water: [
        ['There is water in {place}. I saw it myself.', 0, 0.9, 'a', 0], ['I have just come from {place}{,a}: the water is in.', 0, 0.9, 'a', 0], ['Water in {place}{,a}. I have seen it.', 0, 0.95, 'c', 0],
        ["It's coming in at {place}. I seen it with my own eyes.", 0, 0.9, 'a', 1], ['She is making water in {place}; I was standing in it.', 0, 0.9, 'a', 0],
        ['A man who was there says there is water in {place}.', 1, 0.6, 'c', 0], ['I had it from one who saw it{,a}: water in {place}.', 1, 0.6, 'a', 0], ['Someone who saw it says there is water in {place}.', 1, 0.55, 'p', 0], ["A fellow come up from there says it's wet in {place}.", 1, 0.55, 'a', 1],
        ['They say she is making water in {place}.', 2, 0.35, 'a', 0], ['There is talk of water in {place}{,a}.', 2, 0.3, 'a', 0], ["I heard it's {place}, but that's only what's being said.", 2, 0.25, 'a', 1], ['Something about water below. Nobody seems to know.', 2, 0.1, 'a', 0], ['I could not tell you{,a}. There is some talk of water, no more.', 2, 0.1, 'a', 0],
      ],
      engines: [
        ['The engines have {how}.', 0, 0.9, 'a', 0], ['Do you feel it{,a}? The engines have {how}.', 0, 0.9, 'a', 0], ["She's {how2}{,a}. You can feel it in the deck.", 0, 0.9, 'a', 1], ['Something has changed below. The beat is different.', 0, 0.6, 'a', 0], ['I felt the engines change{,a}. I do not know why.', 0, 0.7, 'a', 0],
      ],
      // where an order was had from, said by one asked (crowd.js, P.asking). rem 1: from the bridge's own men; 2: from one who had it from them, or farther
      source: [
        ['From the captain.', 1, 0.9, 'a', 0], ["From an officer{,a}. It is the captain's order.", 1, 0.9, 'a', 0], ['One of the officers gave it out{,a}.', 1, 0.85, 'a', 0], ['Officer said so himself{,a}.', 1, 0.85, 'a', 1],
        ['From the captain. The stewards are going round with it.', 2, 0.85, 'a', 0], ["My steward told me{,a}: captain's orders.", 2, 0.85, 'a', 0], ['The stewards are knocking at every door{,a}. It is orders.', 2, 0.8, 'a', 0], ["Steward's been round{,a}. It's orders, right enough.", 2, 0.8, 'a', 1], ['A steward told me so{,a}, not five minutes ago.', 2, 0.8, 'a', 0],
        ['I had it from a gentleman who had it from his steward.', 2, 0.6, 'a', 0], ['Everyone is saying so{,a}.', 2, 0.4, 'a', 0], ['It is what I heard{,a}. I could not tell you who gave it.', 2, 0.3, 'a', 0], ["Don't know{,a}. It's what they're all saying.", 2, 0.3, 'a', 1], ['I cannot say{,a}. People are going up.', 2, 0.2, 'a', 0],
      ],
    },
    ask: {
      engines: [
        ['Why have the engines {how}{,a}?', 0, 0.9, 'p', 0], ['What is the matter with the engines{,a}?', 0, 0.7, 'p', 0], ['{A,} is anything wrong? The engines have {how}.', 0, 0.9, 'p', 0], ["What's she {how2} for{,a}?", 0, 0.9, 'p', 1], ['Is there some trouble{,a}? I was woken by the engines.', 0, 0.6, 'p', 0],
        ['Are we stopping here{,a}?', 0, 0.5, 'p', 0], ["What's up{,a}? She don't sound right.", 0, 0.6, 'p', 1], ['{A,} can you tell me what has happened?', 0, 0.3, 'p', 0], ['Has something gone wrong below{,a}?', 0, 0.5, 'p', 0], ['Do you know why the engines have {how}{,a}?', 0, 0.9, 'p', 0],
        ['Ought we to be worried{,a}?', 0, 0.3, 'p', 0], ['Forgive me{,a}, but is this usual?', 0, 0.3, 'p', 0],
      ],
      // to a passenger who has just given an order: where had he it? (Mrs Ryerson's question, US Senate Inquiry, Day 16)
      source: [
        ['Where did you get those orders{,a}?', 2, 0.1, 'a', 0], ['Who told you so{,a}?', 2, 0.1, 'a', 0], ['By whose order{,a}?', 2, 0.1, 'a', 0], ['Is that an order{,a}, or only talk?', 2, 0.1, 'a', 0], ['Who says so{,a}?', 2, 0.1, 'a', 1], ['Did a steward tell you that{,a}?', 2, 0.1, 'a', 0],
        ['Have you that from the officers{,a}?', 2, 0.1, 'a', 0], ["Who's give that order, then?", 2, 0.1, 'a', 1], ['Are you sure of it{,a}? Who gave the order?', 2, 0.1, 'a', 0], ['On whose word{,a}?', 2, 0.1, 'a', 0], ['Is that from the captain{,a}?', 2, 0.1, 'a', 0], ['Where did you hear that{,a}?', 2, 0.1, 'a', 0],
      ],
      // to a crewman, by someone uneasy who does not know why: what is the matter?
      matter: [
        ['What has happened{,a}?', 2, 0.1, 'a', 0], ['Is anything wrong{,a}?', 2, 0.1, 'a', 0], ['What is the matter{,a}?', 2, 0.1, 'a', 0], ["What's up{,a}?", 2, 0.1, 'a', 1], ['{A,} is anything the matter?', 2, 0.1, 'a', 0], ['Is there any danger{,a}?', 2, 0.1, 'a', 0],
        ['Has she struck something{,a}?', 2, 0.2, 'a', 0], ['What was that{,a}? Something woke me.', 2, 0.1, 'p', 0], ['Is it anything serious{,a}?', 2, 0.1, 'a', 0], ["What's it all about{,a}?", 2, 0.1, 'a', 1], ['Do you know what has happened{,a}?', 2, 0.1, 'a', 0], ['{A,} why is everyone about?', 2, 0.1, 'p', 0],
      ],
      // to a crewman, by someone who holds an order on hearsay: is there such an order?
      order: [
        ['Is it true we are to go up on deck{,a}?', 2, 0.1, 'p', 0], ['They say we are to put on lifebelts{,a}. Is that an order?', 2, 0.1, 'p', 0], ['Have you had any orders{,a}?', 2, 0.1, 'p', 0], ['Is there an order to go up{,a}?', 2, 0.1, 'p', 0], ["Is it right what they're saying{,a}, about the lifebelts?", 2, 0.1, 'p', 1], ['{A,} are we to go on deck?', 2, 0.1, 'p', 0],
        ["Someone says it is the captain's order to go up{,a}. Is it so?", 2, 0.1, 'p', 0], ['Ought we to dress and go up{,a}?', 2, 0.1, 'p', 0], ['Have any orders come down{,a}?', 2, 0.1, 'p', 0], ['Are we wanted up top{,a}?', 2, 0.1, 'p', 1], ['{A,} is there any order for the passengers?', 2, 0.1, 'p', 0], ['Must we go up{,a}? I was told so just now.', 2, 0.1, 'p', 0],
      ],
      none: [
        ['Is it serious{,a}?', 2, 0.1, 'a', 0], ['What has happened{,a}?', 2, 0.1, 'a', 0], ['Is there any danger{,a}?', 2, 0.1, 'a', 0], ["What's it all about{,a}?", 2, 0.1, 'a', 1], ['{A,} what are we to do?', 2, 0.1, 'a', 0], ['Do you know anything{,a}?', 2, 0.1, 'a', 0],
        ['Has she struck something{,a}?', 2, 0.2, 'a', 0], ['Is it true what they are saying{,a}?', 2, 0.2, 'a', 0], ['Must we really go up{,a}? It is bitterly cold.', 2, 0.1, 'p', 0], ['How bad is it{,a}? Tell me plainly.', 2, 0.1, 'a', 0], ['Where are we to go{,a}?', 2, 0.1, 'a', 0], ["Is she all right{,a}? Only I've the children.", 2, 0.1, 'p', 1],
      ],
    },
    reassure: {
      // a crewman asked whether there is an order, who holds none
      order: [
        ['I have had no such order{,a}.', 2, 0.1, 'c', 0], ['No orders have come down{,a}. I should have had them.', 2, 0.1, 'c', 0], ['Nobody has told me so{,a}, and I should know.', 2, 0.1, 'c', 0], ["First I've heard of it{,a}. You stay where it's warm.", 2, 0.1, 'c', 1], ['There is no order that I know of{,a}.', 2, 0.1, 'c', 0], ['If there were such an order I should be the one to bring it{,a}.', 2, 0.1, 'c', 0],
        ['I will knock the moment there are any orders{,a}.', 2, 0.1, 'c', 0], ['Not that I have heard{,a}. I should go back to your room.', 2, 0.1, 'c', 0], ["There's no orders{,a}. Somebody's been talking.", 2, 0.1, 'c', 1], ['I know of no order{,a}. I will ask, and come to you.', 2, 0.1, 'c', 0], ['None has reached me{,a}. I should not disturb yourself.', 2, 0.1, 'c', 0], ['No order has been given out{,a}, I assure you.', 2, 0.1, 'c', 0],
      ],
      none: [
        ['Nothing to worry about{,a}.', 2, 0.1, 'c', 0], ['I know of nothing wrong{,a}. I should go back to bed.', 2, 0.1, 'c', 0], ['No orders have come down{,a}; it will be nothing.', 2, 0.1, 'c', 0], ["Engineers' business, I expect{,a}. Nothing for the passengers.", 2, 0.1, 'c', 0],
        ["It's nothing{,a}. They'll have her right directly.", 2, 0.1, 'c', 1], ['I have heard nothing{,a}, and I should have heard.', 2, 0.1, 'c', 0], ['You may turn in again{,a}. If there were anything I would knock.', 2, 0.1, 'c', 0], ['Some small thing with the machinery{,a}. It often happens.', 2, 0.2, 'c', 0],
        ["Don't you fret{,a}. She's a fine ship.", 2, 0.1, 'a', 1], ['I am sure it is nothing, my dear.', 2, 0.1, 'p', 0], ['Go back to sleep. I will ask in the morning.', 2, 0.1, 'p', 0], ['They would have told us if it were anything.', 2, 0.1, 'p', 0], ['Nobody is the least alarmed{,a}, I assure you.', 2, 0.1, 'c', 0],
      ],
    },
    order: {
      call: [
        ['All passengers on deck with lifebelts on.', 0, 1, 'c', 0], ["Captain's orders{,a}: lifebelts on, and up on deck.", 1, 0.95, 'c', 0], ['Lifebelts on{,a}, and up to the boat deck, if you please.', 1, 0.9, 'c', 0], ['Everybody up! Lifebelts on! Everybody up!', 1, 0.9, 'c', 1],
        ['You are wanted on deck{,a}, with your lifebelt. Dress warmly.', 1, 0.9, 'c', 0], ["Come along now{,a}, up top with your belts on. Captain's orders.", 1, 0.9, 'c', 1], ['I am to rouse everyone{,a}. Lifebelts, and up on deck.', 1, 0.85, 'c', 0],
        ['A steward says we are to put on lifebelts and go up on deck.', 2, 0.6, 'p', 0], ['We are told to go up{,a}, with our lifebelts.', 2, 0.6, 'p', 0], ["They're sending everyone up top with lifebelts.", 2, 0.5, 'p', 1], ['People are saying we should go up on deck.', 2, 0.3, 'p', 0], ['I think we are meant to go up. I am not certain.', 2, 0.2, 'p', 0],
      ],
      abandon: [
        ['Women and children into the boats.', 0, 1, 'c', 0], ['To the boats{,a}, as quick as you can.', 1, 0.9, 'c', 0], ['The order is to the boats{,a}. Women and children first.', 1, 0.9, 'c', 0], ["Into the boat with you{,a}. There's no time to argue.", 1, 0.9, 'c', 1],
        ['Ladies this way, please. Into the boats.', 1, 0.9, 'c', 0], ['They are putting people into the boats.', 2, 0.6, 'a', 0], ["It's the boats. They're filling them now.", 2, 0.6, 'a', 1], ['I am told the boats are being got ready{,a}.', 2, 0.4, 'a', 0],
        ['You must go{,a}. I will follow when I can.', 2, 0.5, 'p', 0], ['Take the children and get into a boat. Go.', 2, 0.5, 'p', 0], ['There is said to be an order for the boats.', 2, 0.3, 'a', 0], ['Get you up to the boats{,a}, and never mind your things.', 1, 0.85, 'c', 1],
      ],
    },
    refuse: {
      none: [
        ["I'll not go without him.", 2, 0.1, 'p', 1], ['I am staying where I am, thank you.', 2, 0.1, 'p', 0], ['Not until I have found my own.', 2, 0.1, 'p', 0], ['We have been together forty years. Where he goes, I go.', 2, 0.1, 'p', 0],
        ['I shall wait here{,a}. It is warmer, and I see no danger.', 2, 0.1, 'p', 0], ["No{,a}. I've my post, and I'll keep it.", 2, 0.1, 'c', 1], ['I cannot leave them. You go.', 2, 0.1, 'p', 0], ['Thank you{,a}, no. I prefer the ship to that little boat.', 2, 0.1, 'p', 0],
        ["I can't{,a}. I'm wanted below.", 2, 0.1, 'c', 1], ['Not without my children.', 2, 0.1, 'p', 0], ['I will see the others in first.', 2, 0.1, 'a', 0], ['You are very kind{,a}, but I will stay.', 2, 0.1, 'p', 0],
      ],
    },
    acknowledge: {
      none: [
        ['Thank you{,a}. Good night.', 2, 0.1, 'a', 0], ['Very well. I shall turn in again.', 2, 0.1, 'p', 0], ['I expect you are right{,a}.', 2, 0.1, 'a', 0], ['If you say so{,a}.', 2, 0.1, 'a', 0], ["Right you are{,a}.", 2, 0.1, 'a', 1], ['Thank you{,a}. I will tell my wife.', 2, 0.1, 'p', 0],
        ['Very good{,a}.', 2, 0.1, 'a', 0], ['I see. Thank you.', 2, 0.1, 'a', 0], ['We will come at once.', 2, 0.1, 'p', 0], ['I understand{,a}. Thank you for telling me plainly.', 2, 0.1, 'p', 0], ["All right{,a}, I'm coming.", 2, 0.1, 'a', 1], ['Then I had better wake the others.', 2, 0.1, 'p', 0],
      ],
    },
    promise: {
      none: [
        ["I'll come back for you. Wait here.", 2, 0.1, 'a', 0], ['I will find out{,a}, and tell you directly.', 2, 0.1, 'a', 0], ["I'll bring them up. Go on ahead.", 2, 0.1, 'a', 0], ['Stay by this door. I shall not be five minutes.', 2, 0.1, 'a', 0],
        ['I will knock if there is anything{,a}. You have my word.', 2, 0.1, 'c', 0], ["I'll see you into a boat{,a}, never fear.", 2, 0.1, 'c', 1], ['Go up, and I will follow with the coats.', 2, 0.1, 'p', 0], ['I will meet you at the head of the stairs.', 2, 0.1, 'a', 0],
        ["I'll ask on the bridge and come back{,a}.", 2, 0.1, 'c', 0], ["Wait for me. I won't be long.", 2, 0.1, 'a', 1], ['I shall keep a place for him{,a}.', 2, 0.1, 'c', 0], ['I will not leave without you.', 2, 0.1, 'a', 0],
      ],
    },
  };
  const TAIL = ['', '', ' Quickly, now.', ' There is no time to lose.'];
  function fill(text, c, addr) {
    const a = addr || '';
    let s = text.replace('{place}', c.place || 'her').replace('{how2}', c.how2 || 'changed her beat').replace('{how}', c.how || 'changed').replace('{,a}', a ? ', ' + a : '').replace('{A,}', a ? a.charAt(0).toUpperCase() + a.slice(1) + ',' : '');
    s = s.replace(/^ +/, ''); return s.charAt(0).toUpperCase() + s.slice(1);
  }
  function candidates(act, ctx, seed, n) {
    const c = ctx.claim || { subject: 'none' }, table = F[act] || {}, frames = table[c.subject] || table.none || [], sp = ctx.speaker, addrs = address(sp, ctx.listener);
    const out = [], seen = new Set();
    frames.forEach((fr, k) => {
      if ((fr[3] === 'c' && !sp.crew) || (fr[3] === 'p' && sp.crew)) return;
      const variants = fr[0].indexOf('{,a}') >= 0 || fr[0].indexOf('{A,}') >= 0 ? addrs : [''];
      variants.forEach((ad, m) => { for (const tail of (act === 'order' || act === 'tell') && (ctx.hurry || 0) > 0.6 ? [TAIL[0], TAIL[2 + ((k + m) & 1)]] : [TAIL[0]]) {
        const text = fill(fr[0], c, ad) + tail; if (seen.has(text)) return; seen.add(text);
        out.push({ text, rem: fr[1], sure: fr[2], crew: fr[3], plain: !!fr[4], short: text.length < 46, addr: ad, order: u01(seed >>> 0, k * 8 + m, tail.length) });
      } });
    });
    return out.sort((p, q) => p.order - q.order).slice(0, n || 14);
  }
  // no line may sound nearer the source than the claim is held, or surer
  function guard(cands, claim) {
    const rem = !claim || claim.rem === undefined ? 2 : claim.rem > 2 ? 2 : claim.rem, sure = !claim || claim.sure === undefined ? 0.1 : claim.sure, ok = [], refused = [];
    for (const k of cands) (k.rem >= rem && k.sure <= sure + 0.05 ? ok : refused).push(k);
    return { ok, refused };
  }
  function request(view, cands) { return { state: view, choice: { options: cands.map(k => k.text) } }; }
  function pick(cands, ctx, picker, seed) {
    if (!cands.length) return null;
    if (picker) { const k = picker(request(ctx.view || '', cands)); return cands[k >= 0 && k < cands.length ? k : 0]; }
    const sp = ctx.speaker, hurry = ctx.hurry || 0, c = ctx.claim || {}; let best = null, bs = -1e9;
    cands.forEach((k, j) => {
      let s = 0;
      s += k.plain === (sp.cls === 2 || (sp.crew && sp.rough)) ? 1 : -1;      // their own register
      if (hurry > 0.6) s += k.short ? 1 : -0.5;                               // short when hurried
      s -= 2 * Math.abs((c.sure === undefined ? 0.1 : c.sure) - k.sure);      // as sure as they are, no less
      if (sp.crew && !ctx.listener.crew && k.addr) s += 0.5;                  // a crewman addresses a passenger
      s += 0.3 * u01(seed >>> 0, j, 77);                                      // and then taste
      if (s > bs) { bs = s; best = k; }
    });
    return best;
  }
  // A turn of the engine's (crowd/crowd.js, P.asking: the events 'asks', 'is answered', 'is told it is nothing', with
  // their typed x) as an act about a claim, for a writer. Plain data in, plain data out: it reads nothing of the engine.
  //   turn(kind, x, f)   f: { otherCrew: the one asked or answering is crew; engines: [how, how2] when the engines' beat
  //                      has lately changed, else null; place(z): a compartment's name }
  //   returns { act, claim, by: 'self' | 'other' } (who speaks: the person whose event it is, or the other), or null
  function turn(kind, x, f) {
    f = f || {}; x = x || {};
    if (kind === 'asks') return { by: 'self', act: 'ask', claim: x.s >= 16 ? { subject: f.otherCrew ? 'order' : 'source' } : f.engines ? { subject: 'engines', how: f.engines[0], how2: f.engines[1], sure: 0.9, rem: 0 } : { subject: 'matter' } };
    if (kind === 'is told it is nothing') return { by: 'other', act: 'reassure', claim: { subject: x.s >= 16 ? 'order' : 'none' } };
    if (kind !== 'is answered') return null;
    if (x.kind === 'order' && f.otherCrew) return { by: 'other', act: 'order', claim: { subject: x.s === 17 ? 'abandon' : 'call', sure: x.sure, rem: x.rem } };
    if (x.s >= 16) return { by: 'other', act: 'tell', claim: { subject: 'source', sure: x.sure, rem: x.rem } };
    return { by: 'other', act: 'tell', claim: { subject: 'water', place: f.place ? f.place(x.s) : 'her', sure: x.sure, rem: x.rem } };
  }
  return { candidates, guard, pick, request, turn, ACTS: Object.keys(F) };
});
