// crowd_personas.js: stand-ins for a mind in the bridge's seat (crowd/crowd.js, opts.bridgeMind), written by hand.
// They are not portraits of anyone. Each is a temperament in a few lines, to show that the seat carries character, that
// its new acts do work, and how few times a night it is asked. A real mind (Jev, a language model, the player) is given
// the same view and answers in the same form.
'use strict';
const X = require('../crowd/crowd.js');
const scaled = (k) => (v) => { const L = X.bridgeRates(v.S, v.past), o = { hands: k * L.hands, call: k * L.call }; if (v.past > 0) o.abandon = k * L.abandon; return o; };
const PERSONAS = {
  'the law': () => null,
  // the law, and at the first word or the first slope he sends men below to see for themselves
  'sounds her': (v) => ({ sound: 1 / 60 }),
  // gives no order to passengers or boats on hearsay: sends men below, and acts on what they bring back (then briskly)
  'waits for the sounding': (v) => {
    if (v.sounding !== 'back') return { sound: 1 / 30, call: 0, abandon: 0 };
    const L = X.bridgeRates(v.S, v.past), o = { call: 3 * L.call }; if (v.past > 0) o.abandon = 3 * L.abandon; else o.abandon = 0; return o;
  },
  // three times as quick to every order, and every boat to be filled
  'quick, and fill the boats': (v) => Object.assign(scaled(3)(v), { rule: { S: 'fill', P: 'fill' } }),
  // a third as quick
  'slow': scaled(1 / 3),
};
// ---- the conn: stand-ins for a seat that has the wheel and the engines (opts.conn; tools/crowd_scenarios.js, live and
// conn). Each reads only what the bridge's own instruments show (v.conn: the lookout's call, the telegraph, the wheel,
// her speed) and what has been reported to it, and keeps nothing between questions: an order once given shows on the
// telegraph or the wheel, so it is not given twice.
const ord = (type, value, after) => after === undefined ? { type, value } : { type, value, after };
const DELAY_1912 = 20.5;                             // s: the order after the lookout's call, as the model's 1912 watch has it (core/night.js)
// what is done at the lookout's call, `delay` seconds after it; then, the ice passed or water reported, the wheel
// amidships and the engines stopped
const atIce = (first, delay) => (v) => {
  const c = v.conn; if (!c || !c.iceCalled) return null;
  const due = Math.max(0, (delay === undefined ? DELAY_1912 : delay) - c.iceCalledAgo);
  if (!c.icePassed && !c.struck && v.nz === 0) { const ship = first(c, due); return ship.length ? { ship } : null; }
  const ship = []; if (Math.abs(c.wheel) > 1) ship.push(ord('helm', 0)); if (c.engines !== 'stopped') ship.push(ord('telegraph', 'stop'));
  return ship.length ? { ship } : null;
};
const wheel = (to) => (c, due) => Math.abs(c.wheel) > 1 ? [] : [ord('helm', to, due)];
const engines = (to) => (c, due) => c.engines === 'ahead' ? [ord('telegraph', to, due)] : [];
const both = (f, g) => (c, due) => f(c, due).concat(g(c, due));
// the 1912 orders with the first of them delay seconds after the lookout's call (20.5 is the model's own watch)
const orders1912 = (delay) => (v) => {
  const c = v.conn; if (!c || !c.iceCalled || c.struck || c.icePassed || Math.abs(c.wheel) > 1) return null;
  const at = (type, value, after) => ({ type, value, after, when: 'touch' });
  return { ship: [ord('helm', -40, Math.max(0, delay - c.iceCalledAgo)), at('helm', 'reverse', 0), at('telegraph', 'stop', 60), at('helm', 0, 60)] };
};
const CONN = {
  // the master, come to the bridge on an order he was not told of, puts her back as she was
  'the master countermands': (v) => {
    const c = v.conn; if (!c || !v.unexplainedOrder || !v.masterOnBridge) return null;
    const ship = []; if (c.engines !== 'ahead') ship.push(ord('telegraph', 'full ahead')); if (Math.abs(c.wheel) > 1) ship.push(ord('helm', 0));
    return ship.length ? { ship } : null;
  },
  'gives no order': () => null,
  // the 1912 orders as the model's own watch has them: her head to port 20.5 s after the call; at the touch the wheel
  // put over the other way; a minute later the engines stopped and the wheel amidships. The last three are standing orders
  // for the moment she strikes, given with the first
  'the 1912 orders': (v) => orders1912(DELAY_1912)(v),
  'her head to port, at once': atIce(wheel(-40), 0),
  'her head to port': atIce(wheel(-40)),
  'her head to port, the engines stopped': atIce(both(wheel(-40), engines('stop'))),
  'her head to port, full astern': atIce(both(wheel(-40), engines('full astern'))),
  'full astern, the wheel as it was': atIce(engines('full astern')),
  'her head to starboard': atIce(wheel(40)),
};
// a mind that gives back recorded answers, in order (a night with a mind in the seat replays from them)
const replay = (answers) => { let k = 0; return () => answers[k++].answer; };
module.exports = { PERSONAS, CONN, orders1912, DELAY_1912, replay };
