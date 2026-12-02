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
// a mind that gives back recorded answers, in order (a night with a mind in the seat replays from them)
const replay = (answers) => { let k = 0; return () => answers[k++].answer; };
module.exports = { PERSONAS, replay };
