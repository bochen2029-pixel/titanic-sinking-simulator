// The people aboard in the page, the far view (site/parts/90_people.js; docs/DESIGN_minds_at_scale_v11_2026-12-01.md,
// section 4), in a real browser (headless Edge or Chrome), with nothing beyond Node.
//   node tools/people_site_test.js [dist]        (a browser suite: take a turn)
// On the 1912 watch on its recorded orders, with the points shown by people=1 in the address (after the #, as the page's
// other options are; nothing else in the suite turns them on):
//   - part way through the night every point that is lit is a person still aboard, and stands inside her hull, in its own
//     compartment, on its own deck;
//   - the people's bridge keeps the fitted night (crowd/designer.js: the designer aboard, his sums worked between frames);
//   - at her end the people in the page are the people of the same watch run headless (tools/crowd_scenarios.js), to the
//     fingerprint, and the watch's own fingerprint is the model's: the part reads and feeds nothing back;
//   - gone back to a kept minute, the people are those of that minute; played on, they end as before;
//   - one of them chosen (a click on their light): the ring rides their point, and the card in the Run tab is the
//     engine's own account of their night, the same as headless at that tick (TitanicCrowd.story).
// And with nothing in the address the points are not drawn until the button is pressed.
// The page's clock is virtual (QC C-3): each page is opened with clock=test.
'use strict';
const path = require('path');
const B = require('./cdp');
const S = require('./crowd_scenarios.js'), X = S.X, N = require('../core/night.js');
const dist = path.resolve(process.argv[2] || path.join(__dirname, '..', 'dist'));
const OPEN = { virtual: true };
const rows = []; let fails = 0;
function row(what, value, ref, ok) { rows.push([what, value, ref, ok]); if (!ok) fails++; console.log((ok ? 'PASS ' : 'FAIL ') + what.padEnd(110) + ' ' + String(value).padEnd(70) + ' ' + ref); }

(async () => {
  // the same watch headless: its people at every tick asked for
  const ref = S.watch('night1912'), pop = X.population(ref.G, 1912, S.POP1912), rst = X.create(ref.G, ref.W, pop, S.fitted({ boats: S.PB }));   // the fitted night, as the page's (crowd/designer.js)
  const fpAt = (k) => { while (rst.k < k) X.step(rst); return X.fingerprint(rst); };
  const kEnd = ref.W.founderK + 2;

  const b = await B.launch({ dist });
  const holdWhen = async (cond, what, ms) => {
    await b.ev(`(() => { const A = TitanicApp; window.__held = false; const f = A.on('step', (sim) => { if (${cond}) { A.state.playing = false; window.__held = true; A.off('step', f); } }); A.state.playing = true; })()`);
    await b.vrun('window.__held', { maxMs: ms || 400000, held: false, what });
  };
  const waitPage = (cond, ms, what) => b.vrun(cond, { maxMs: ms, held: false, what });
  // the designer's sums are worked a little every frame, and the people wait for them: read the people once they have caught up
  const settle = () => waitPage('(() => { const s = TitanicApp.crowd.state(); return !!s && s.lag <= 0 && !s.waiting; })()', 600000, 'the people caught up with the model');
  const STATE = '(() => { const s = TitanicApp.crowd.state(); return s ? Object.assign({ simT: TitanicApp.state.sim.t, wk: TitanicApp.state.sim.night.k, wfp: TitanicNight.fingerprint(TitanicApp.state.sim) }, s) : null; })()';
  try {
    // ---- 1. the 1912 watch on its recorded orders, the points shown
    await b.open('#night=1912&people=1', OPEN);
    await b.click('bAuto');
    await waitPage('TitanicApp.state.night.mode === "auto" && TitanicApp.state.sim.night.k < 20', 10000, 'the 1912 orders');
    await b.ev('TitanicApp.state.speed = 900');   // the points are shown by people=1 in the address alone (the first row holds them drawn)
    await holdWhen('sim.night.tTouch >= 0 && sim.t >= sim.night.tTouch + 2400', '40 minutes after the touch');
    await settle(); await b.vframes(400, { render: false }); await b.vframes(4, { render: true });   // the people caught up, and the points come to rest where they stand
    const mid = await b.ev(STATE);
    const inside = await b.ev(`(() => { const A = TitanicApp, C = TitanicCore, sim = A.state.sim, s = A.crowd.state(); let lit = 0, bad = 0, moving = 0; const decks = {};
      for (let i = 0; i < 2201; i++) { const p = A.crowd.at(i); if (p.status !== 0) continue; lit++; const zn = sim.ship.zones[p.zone]; decks[p.floor] = (decks[p.floor] || 0) + 1;
        if (p.gliding || !(p.x >= zn.xa - 0.5 && p.x <= zn.xf + 0.5)) { moving++; continue; }         // still on its way between two places (the glide, [appearance])
        const hb = C.halfBreadth(p.x, p.z, sim.ship.hull); if (!(Math.abs(p.y) <= hb + 0.05)) bad++; }
      return { lit, bad, moving, decks, aboard: s.counts.aboard, drawn: s.drawn, litPts: s.lit }; })()`);
    row('40 min after the touch, every lit point is a person still aboard and stands inside her hull', `${inside.litPts} lit of ${inside.aboard} aboard; outside her shell ${inside.bad}; between two places ${inside.moving}; drawn ${inside.drawn}; by deck ${JSON.stringify(inside.decks)}`, 'lit = aboard; none outside; drawn', inside.drawn && inside.litPts === inside.aboard && inside.lit === inside.aboard && inside.bad === 0 && inside.moving < 50);
    row('  ... and they are the people of the same watch run headless, at that tick', `${mid.fingerprint} at tick ${mid.k} (${mid.counts.asleep} asleep, ${mid.counts.up} on the boat deck, ${mid.counts.boats} in boats)`, fpAt(mid.k), mid.fingerprint === fpAt(mid.k));
    // ---- 1b. one of them chosen: a woman travelling with others who has asked a crewman and been told it is nothing
    const pick = (() => { for (let i = 0; i < rst.N; i++) if (pop.role[i] === 0 && pop.sex[i] === 0 && !pop.child[i] && pop.parties[pop.party[i]].mem.length > 1 && rst.status[i] === 0 && rst.events.some(e => e.i === i && e.kind === 'is told it is nothing')) return i; return 0; })();
    const hs = JSON.stringify(X.story(rst, pick));              // headless, at the tick the page is held at (fpAt(mid.k) above)
    const tap = await b.ev(`(() => { const A = TitanicApp, p = A.crowd.screenOf(${pick}); if (!p) return null; const o = { clientX: p.x, clientY: p.y, pointerId: 7, button: 0, bubbles: true };
      A.canvas.dispatchEvent(new PointerEvent('pointerdown', o)); A.canvas.dispatchEvent(new PointerEvent('pointerup', o));
      const c = A.crowd.chosen, q = c >= 0 ? A.crowd.screenOf(c) : null; return { c, off: q ? Math.hypot(q.x - p.x, q.y - p.y) : -1 }; })()`);
    row('a click on a light chooses the person whose light it is (or one standing in the same place on the screen)', tap ? `clicked person ${pick}'s light: chosen ${tap.c}, ${tap.off.toFixed(1)} px from the click` : 'that person has no light', 'chosen, within 2 px', !!tap && tap.c >= 0 && tap.off >= 0 && tap.off <= 2);
    await b.ev(`TitanicApp.crowd.choose(${pick})`); await b.vframes(3, { render: true });
    const ch = await b.ev(`(() => { const A = TitanicApp, c = document.getElementById('ppCard'), sec = document.getElementById('ppSec'); const p = A.crowd.at(${pick}), r = A.crowd.ring();
      return { story: JSON.stringify(A.crowd.story()), shown: !sec.hidden && !c.hidden, title: (c.querySelector('.pp-title') || {}).textContent, parts: c.querySelectorAll('.pp-part').length, lines: c.querySelectorAll('.pp-list li').length, text: c.textContent.length,
        ring: r, off: r ? Math.abs(r.at[0] - p.x) + Math.abs(r.at[1] - p.z) + Math.abs(r.at[2] + p.y) : -1, tab: (document.querySelector('.pane:not([hidden])') || {}).dataset.pane }; })()`);
    const hsO = JSON.parse(hs);
    row('the chosen person\'s card is the engine\'s own account of their night, the same as headless at that tick', `"${ch.title}": ${ch.parts} parts, ${ch.lines} lines; story ${ch.story.length} chars; the Run tab open: ${ch.tab === 'run'}`, `${hs.length} chars; ${hsO.saw.length} seen, ${hsO.turns.length} turns, ${hsO.believed.length} held, ${hsO.own.length} of their own`, ch.shown && ch.story === hs && ch.parts === 5 && ch.lines >= 5 && ch.tab === 'run' && hsO.turns.length >= 2 && hsO.own.length >= 1);
    row('  ... and the ring rides their point, with smaller rings on their own people still aboard', ch.ring ? `drawn ${ch.ring.visible}, ${ch.off.toFixed(3)} m from their point; ${ch.ring.own} of their own ringed` : 'no ring', `drawn, at the point; ${hsO.own.filter(o => o.status === 'aboard').length}`, !!ch.ring && ch.ring.visible && ch.off < 0.01 && ch.ring.own === hsO.own.filter(o => o.status === 'aboard').length);
    await b.shot(path.join(__dirname, '..', 'out', 'gate', 'people_site', 'far_40min.png'));
    await holdWhen('TitanicApp.gone(sim)', 'the watch\'s end (the break\'s onset)');
    await settle(); await b.vframes(2);
    const end = await b.ev(STATE), mins = (t) => ((t - ref.tHole) / 60).toFixed(1); fpAt(kEnd);   // the headless night to its end, for the times below
    row('the bridge\'s night in the page is the fitted one: the boats uncovered and ordered at the times the same night gives headless', `uncovered ${mins(end.uncover)} min after the touch, to the boats ${mins(end.bridge.abandon)}; fitted ${end.fitted}; his sums done ${end.sums[0]}`, `${mins(rst.boats.uncoverT)}, ${mins(rst.bridge.abandon)} (the record: 20, 45)`, end.fitted && end.uncover === rst.boats.uncoverT && end.bridge.abandon === rst.bridge.abandon && Math.abs((end.uncover - ref.tHole) / 60 - 20) < 3);
    row('at her end the people in the page are the people headless, to the fingerprint', `${end.fingerprint} at tick ${end.k}; ${end.counts.boats} left in boats`, `${fpAt(kEnd)} at tick ${kEnd}; ${X.counts(rst).boats}`, end.fingerprint === fpAt(kEnd) && end.k === kEnd && end.counts.boats === X.counts(rst).boats);
    row('  ... and the watch\'s own fingerprint is the model\'s: the part feeds nothing back', `${end.wfp} at step ${end.wk}`, `${N.fingerprint(ref.sim)} at step ${ref.sim.night.k}`, end.wfp === N.fingerprint(ref.sim) && end.wk === ref.sim.night.k);
    // ---- 2. gone back to a kept minute
    await b.ev('TitanicApp.scrub(60)'); await b.vframes(3); await settle();
    const back = await b.ev(STATE), kBack = Math.floor(back.simT / X.DT + 1e-9) + 1;
    const again = X.create(ref.G, ref.W, pop, S.fitted({ boats: S.PB })); while (again.k < kBack) X.step(again);
    row('gone back to minute 60, the people are those of that minute', `${back.fingerprint} at tick ${back.k} (her time ${back.simT} s)`, `${X.fingerprint(again)} at tick ${kBack}`, back.k === kBack && back.fingerprint === X.fingerprint(again));
    await b.ev('TitanicApp.state.speed = 900');
    await holdWhen('TitanicApp.gone(sim)', 'the watch\'s end again');
    await settle(); await b.vframes(2);
    const end2 = await b.ev(STATE);
    row('  ... and played on from there they end as before', `${end2.fingerprint} at tick ${end2.k}`, `${end.fingerprint} at tick ${end.k}`, end2.fingerprint === end.fingerprint && end2.k === end.k && end2.wfp === end.wfp);
    // ---- 3. not shown until asked for
    await b.open('#scenario=titanic', OPEN);
    await b.vframes(3);
    const off = await b.ev('({ s: TitanicApp.crowd.state(), pressed: document.getElementById("bPeople").getAttribute("aria-pressed") })');
    await b.click('bPeople'); await b.vframes(3, { render: true });
    const on = await b.ev('({ s: TitanicApp.crowd.state(), pressed: document.getElementById("bPeople").getAttribute("aria-pressed") })');
    row('on a preset the points are not drawn until the button is pressed, and are then', `before: drawn ${off.s && off.s.drawn}, pressed ${off.pressed}; after: drawn ${on.s && on.s.drawn}, pressed ${on.pressed}, ${on.s && on.s.lit} lit`, 'false, false; true, true, 2201', !!off.s && !off.s.drawn && off.pressed === 'false' && on.s.drawn && on.pressed === 'true' && on.s.lit === 2201);
    const errs = b.errors ? (typeof b.errors === 'function' ? b.errors() : b.errors) : [];
    row('no error in the page', (errs || []).length + ' errors' + ((errs || []).length ? ': ' + String(errs[0]).slice(0, 160) : ''), '0', !(errs || []).length);
  } catch (e) { fails++; console.log('FAIL the suite stopped: ' + (e && e.stack || e)); }
  await b.close();
  console.log((fails ? 'FAIL' : 'PASS') + ': people_site: ' + rows.filter(r => r[3]).length + ' rows hold' + (fails ? ', ' + fails + ' do not' : ''));   // the gate's verdict line (tools/gate.js)
  console.log(fails ? `\nPEOPLE SITE TEST: FAIL (${fails})` : '\nPEOPLE SITE TEST: PASS');
  process.exit(fails ? 1 : 0);
})();
