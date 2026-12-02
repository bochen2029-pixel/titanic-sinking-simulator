// The people aboard, the far view (docs/DESIGN_minds_at_scale_v11_2026-12-01.md, section 4): 2,201 points of light through
// her hull, one a person, each on their own deck in their own compartment, coloured by how sure they are of danger.
// A part of the viewer (site/app.js, "parts"). It runs the crowd lane's engine (crowd/crowd.js, window.TitanicCrowd)
// beside the model: every five seconds of her time it writes one row of what her people can perceive (the recorder's
// write()), and the people take one tick on it. Their bridge's night is the fitted one (crowd/designer.js: the designer
// aboard, his sums worked a little every frame). It reads the model's state and feeds nothing back: the people's bridge
// has no wheel here, and a watch has the same fingerprint with this part as without (tools/people_site_test.js).
// What is the engine's: who is in which deck slab, awake or asleep, how alarmed, aboard or gone. What is [appearance]:
// where in the slab a point stands (a hash of the person and the slab), its colour and size, the glide between places.
// One of them may be chosen (docs/DESIGN_minds_at_scale_v17_2026-12-02.md): a click on a light, with the points shown and
// no damage tool in hand, or the card's own button. The chosen one wears a ring, their own people smaller rings
// [appearance], and the Run tab gains a card of the engine's own account of their night (TitanicCrowd.story): what they
// saw themselves, whom they asked and what they were told, what they hold and whose word it is, what they did, and
// where their own people are. Nothing on the card is a line anyone said.
(function () {
  'use strict';
  const A = window.TitanicApp, X = window.TitanicCrowd, C = window.TitanicCore, PB = window.TitanicPeople, T3 = window.THREE, D = window.TitanicDesigner;
  if (!A || !X || !C || !T3 || !A.state || !A.shipGroup || typeof A.on !== 'function') return;
  const S = A.state, DT = X.DT, SEED = 1912, ROOM = 6 * 3600, KN = (window.TitanicMotion && window.TitanicMotion.KN) || 1852 / 3600;
  // [appearance] the colours: asleep, awake and calm, uneasy, concerned, sure of danger
  const COL = [[0.07, 0.11, 0.24], [0.42, 0.56, 0.78], [0.95, 0.84, 0.42], [1.0, 0.56, 0.12], [1.0, 0.2, 0.1]];
  const SIZE = 1.7, GLIDE = 1.2, GAIN = 0.62;                    // [appearance] a point's size, m; how fast it glides to its place, 1/s; its light, so that a crowd reads as a crowd and not as a flare

  let P = null, shown = false, pts = null, pos = null, col = null, tgt = null, key = null;
  let chosen = -1, ring = null, ringPos = null, ringCol = null;
  const RING = 8, RING_SIZE = 7, RING_OWN = [0.35, 0.75, 0.6], RING_ONE = [1, 1, 1];   // [appearance] the chosen one's ring and their own people's

  // ---------------------------------------------------------------- the engine beside the model
  function make(sim, from) {
    if (!sim || !sim.ship) { P = null; return; }
    // the ground is her ways as the night began (her doors as they stood then): a night gone back to keeps its own
    const ship = sim.ship, G = from ? from.G : X.ground(ship, sim.doorOpen, window.TitanicPlan), onWatch = !!(sim.night && sim.mo);
    const n0 = from ? from.n0 : (onWatch ? Math.abs(sim.mo.nP) || 1 : 1);
    const watch = onWatch ? { over: (s) => window.TitanicNight.over(s), cues: X.watchCues(n0, KN) } : undefined;
    const rec = X.recorder(sim, null, ROOM, G, PB ? PB.STATION : null, watch);
    // the bridge's night as the record has it (crowd/designer.js: the designer aboard, FIT1912), where the page has the boats
    const fit = !!(D && PB), opts = fit ? { boats: PB, designer: D.designer, P: Object.assign({}, D.FIT1912) } : (PB ? { boats: PB } : {});
    const pop = from ? from.pop : X.population(G, SEED, fit && D.POP1912 ? D.POP1912 : {}), st = X.create(G, rec.W, pop, opts);   // on the fitted night berthed where her cabins were (crowd/plan.js)
    P = { sim, ship, G, rec, pop, st, n0, ended: false, late: false, waiting: false, fit };
    if (from) {                                     // a night gone back to: the rows already lived, and the people brought up to now on them
      const k0 = Math.min(Math.floor(sim.t / DT + 1e-9) + 1, from.rec.k);
      rec.adopt(from.rec.W, k0); while (st.k < k0) { while (gate()) while (D.pump(20000)) { /* his sums, at once: a night gone back to has them already, as a rule */ } X.step(st); }
    } else if (sim.t > 1e-9) P.late = true;         // a run met part way: the people begin as she is now, not as she was
    catchUp(sim);
    place(true);
  }
  // The designer's sums take about eight seconds the first time: too long for a frame. So they are worked a little every
  // frame (D.pump), begun as soon as he is told what is flooded, and the people wait at the tick that needs them: the rows
  // go on being written, and the people catch up when the sums are done. The night is the same however long they took.
  // gate(): true when the people's next tick would ask for a word whose sums are not done
  function gate() {
    if (!P || !P.fit) return false;
    const st = P.st, B = st.bridge, t = st.k * DT;
    if (B.dz !== 2 || !B.dKey || (B.verdict && B.verdict.key === B.dKey)) return false;
    const zs = B.dKey.split(',').filter(Boolean).map(Number); let first = Infinity; for (const z of zs) if (B.known[z] >= 0 && B.known[z] < first) first = B.known[z];
    const obs = { minutes: (Math.max(t, B.dDue) - first) / 60, damage: B.verdict ? B.verdict.damage : undefined };
    if (t < B.dDue) { D.want(zs, obs); return false; }                         // not due yet: begin them, and go on
    if (!D.need(zs, obs).length) return false;
    D.want(zs, obs); return true;
  }
  // the people take the ticks they may: up to the last row written, or one past her end; max at a time
  function advance(max) {
    if (!P) return;
    const st = P.st, W = P.rec.W; let n = 0;
    while (n < max && st.k <= (W.founderK >= 0 ? W.founderK + 1 : P.rec.k - 1)) { if (gate()) { P.waiting = true; return; } X.step(st); n++; }
    P.waiting = false;
  }
  const lag = () => (P ? (P.rec.W.founderK >= 0 ? P.rec.W.founderK + 2 : P.rec.k) - P.st.k : 0);
  // a row for every five seconds of her time the model has reached, and the people after them
  function catchUp(sim) {
    if (!P || sim !== P.sim) return;
    if (!P.ended) {
      while (sim.t >= P.rec.k * DT - 1e-9) if (!P.rec.write()) { P.ended = true; break; }
      // her end is met between two rows (the model then stands still): the recorder marks it on the next row, as it does headless
      if (!P.ended && (sim.foundered || (sim.night && window.TitanicNight.over(sim)))) { P.rec.write(); P.ended = true; }
    }
    advance(240);
  }
  // ---------------------------------------------------------------- where a point stands [appearance]
  function spot(i, a, out, j) {
    const G = P.G, zn = P.ship.zones[G.zone[a]], f = G.fl[a], u = X.u01(SEED, i, 40, a), v = X.u01(SEED, i, 41, a);
    let x = zn.xa + 1 + u * Math.max(0.5, zn.len - 2);
    const zAt = (xx) => { const q = f === 0 ? zn.floor : C.deckZ(X.FL[f], xx); return q > -50 && q < 80 ? q : 8.763 + (f - 1) * 2.8; };
    // at her fine ends a deck's compartment reaches past her plating low down: the point is walked towards amidships
    // (the compartment's end nearer it) until she is wide enough there to stand in
    const inner = Math.abs(zn.xa) < Math.abs(zn.xf) ? zn.xa + 0.5 : zn.xf - 0.5, x0 = x;
    for (let s = 1; s <= 10 && C.halfBreadth(x, zAt(x) + (P.st.awake[i] ? 1.6 : 0.5), P.ship.hull) < 0.7; s++) x = x0 + (inner - x0) * s / 10;
    const z = zAt(x);
    // inside her shell at the height the point is drawn at (her ends are fine: a point never stands outside her plating)
    const zz = z + (P.st.awake[i] ? 1.6 : 0.5), hb = C.halfBreadth(x, zz, P.ship.hull), y = (G.side[a] === 0 ? 1 : -1) * Math.min(0.5 + v * Math.max(0.3, hb - 1.6), Math.max(0.05, hb - 0.1));
    out[j] = x; out[j + 1] = zz; out[j + 2] = -y;   // three's local frame: (x, z, -y)
  }
  function build() {
    const N = 2201, geo = new T3.BufferGeometry();
    pos = new Float32Array(N * 3); col = new Float32Array(N * 3); tgt = new Float32Array(N * 3); key = new Int32Array(N).fill(-1);
    geo.setAttribute('position', new T3.BufferAttribute(pos, 3)); geo.setAttribute('color', new T3.BufferAttribute(col, 3));
    const cv = document.createElement('canvas'); cv.width = cv.height = 64;
    const g = cv.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.35, 'rgba(255,255,255,0.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
    const mat = new T3.PointsMaterial({ size: SIZE, sizeAttenuation: true, map: new T3.CanvasTexture(cv), vertexColors: true, transparent: true, blending: T3.AdditiveBlending, depthTest: false, depthWrite: false });
    pts = new T3.Points(geo, mat); pts.renderOrder = 12; pts.frustumCulled = false; pts.visible = false; A.shipGroup.add(pts);
    // the rings: the chosen one's and up to seven of their own people's [appearance]
    const rg = new T3.BufferGeometry(); ringPos = new Float32Array(RING * 3); ringCol = new Float32Array(RING * 3);
    rg.setAttribute('position', new T3.BufferAttribute(ringPos, 3)); rg.setAttribute('color', new T3.BufferAttribute(ringCol, 3));
    const rc = document.createElement('canvas'); rc.width = rc.height = 64;
    const r2 = rc.getContext('2d'); r2.strokeStyle = 'rgba(255,255,255,1)'; r2.lineWidth = 5; r2.beginPath(); r2.arc(32, 32, 24, 0, 2 * Math.PI); r2.stroke();
    ring = new T3.Points(rg, new T3.PointsMaterial({ size: RING_SIZE, sizeAttenuation: true, map: new T3.CanvasTexture(rc), vertexColors: true, transparent: true, blending: T3.AdditiveBlending, depthTest: false, depthWrite: false }));
    ring.renderOrder = 13; ring.frustumCulled = false; ring.visible = false; A.shipGroup.add(ring);
  }
  // the rings ride the chosen one's point and their own people's, as those glide
  function rings() {
    if (!ring) return;
    const on = shown && chosen >= 0 && !!P && P.sim === S.sim; if (ring.visible !== on) ring.visible = on;
    if (!on) return;
    const st = P.st, mem = [chosen].concat(P.pop.parties[P.pop.party[chosen]].mem.filter(j => j !== chosen));
    for (let m = 0; m < RING; m++) {
      const j = m < mem.length ? mem[m] : -1, lit = j >= 0 && st.status[j] === 0, c = m === 0 ? RING_ONE : RING_OWN;
      for (let q = 0; q < 3; q++) { ringPos[3 * m + q] = lit ? pos[3 * j + q] : 0; ringCol[3 * m + q] = lit ? c[q] : 0; }
    }
    ring.geometry.attributes.position.needsUpdate = true; ring.geometry.attributes.color.needsUpdate = true;
  }
  // where a person's light is on the screen (client px), or null if they are gone or behind the eye
  const v3 = new T3.Vector3();
  function screenOf(i) {
    if (!P || !pts || P.st.status[i] !== 0) return null;
    pts.updateMatrixWorld(); v3.set(pos[3 * i], pos[3 * i + 1], pos[3 * i + 2]).applyMatrix4(pts.matrixWorld).project(A.camera);
    if (!(v3.z > -1 && v3.z < 1)) return null;
    const r = A.canvas.getBoundingClientRect();
    return { x: r.left + (v3.x * 0.5 + 0.5) * r.width, y: r.top + (-v3.y * 0.5 + 0.5) * r.height };
  }
  // the person whose light is nearest a place on the screen, within reach of a finger (-1: nobody)
  function pickAt(cx, cy) {
    if (!P || !pts) return -1;
    let best = -1, bd = 18 * 18;
    for (let i = 0; i < P.st.N; i++) { const p = screenOf(i); if (!p) continue; const d = (p.x - cx) * (p.x - cx) + (p.y - cy) * (p.y - cy); if (d < bd) { bd = d; best = i; } }
    return best;
  }
  // each point's place and colour from the people's state; snap: no glide (a new run, a night gone back to)
  function place(snap) {
    if (!P || !pts) return;
    const st = P.st, N = Math.min(st.N, key.length);
    for (let i = 0; i < N; i++) {
      const j = 3 * i, aboard = st.status[i] === 0, k = aboard ? st.node[i] * 2 + st.awake[i] : -2;
      if (k !== key[i]) { key[i] = k; if (aboard) { spot(i, st.node[i], tgt, j); if (snap) { pos[j] = tgt[j]; pos[j + 1] = tgt[j + 1]; pos[j + 2] = tgt[j + 2]; } } }
      const c = !aboard ? null : COL[!st.awake[i] ? 0 : st.A[i] >= 3 ? 4 : st.A[i] >= 2 ? 3 : st.A[i] >= 1 ? 2 : 1];
      col[j] = c ? c[0] * GAIN : 0; col[j + 1] = c ? c[1] * GAIN : 0; col[j + 2] = c ? c[2] * GAIN : 0;      // gone from her: no light
    }
    pts.geometry.attributes.color.needsUpdate = true; if (snap) pts.geometry.attributes.position.needsUpdate = true;
  }

  // ---------------------------------------------------------------- the hooks
  let placedK = -1;
  A.on('reset', (sim) => { if (A.scrubbing && A.scrubbing()) return; if (!pts && A.renderer) build(); make(sim || S.sim, null); placedK = -1; });
  A.on('step', (sim) => catchUp(sim));
  A.on('event', (name) => { if (name === 'scrub' && P && S.sim) { if (!pts && A.renderer) build(); make(S.sim, P); placedK = -1; } });
  A.on('frame', (t, dt) => {
    if (P && P.sim === S.sim) { if (D && D.pending()) D.pump(S.speed > 60 ? 1000 : 250); if (lag() > 0) advance(240); }   // his sums, a little a frame; the people after them
    if (!pts) return;
    const want = shown && !!P && P.sim === S.sim; if (pts.visible !== want) pts.visible = want;
    if (!want) return;
    if (P.st.k !== placedK) { placedK = P.st.k; place(false); }
    const f = Math.min(1, Math.max(0, (dt || 0.016) * GLIDE * (S.speed > 60 ? 8 : 1))), N = key.length; let moved = false;
    for (let j = 0; j < 3 * N; j++) { const d = tgt[j] - pos[j]; if (d > 0.01 || d < -0.01) { pos[j] += d * f; moved = true; } else if (d !== 0) { pos[j] = tgt[j]; moved = true; } }
    if (moved) pts.geometry.attributes.position.needsUpdate = true;
  });
  A.on('frame', () => { rings(); card(false); });

  // ---------------------------------------------------------------- the button, in the display row
  const b = document.createElement('button'); b.type = 'button'; b.id = 'bPeople'; b.textContent = 'People'; b.setAttribute('aria-pressed', 'false');
  b.title = 'Her 2,201 people as points of light, each on their own deck: dim asleep, pale awake, straw uneasy, amber concerned, red sure of danger. Click a light for that person. Synthetic people on the model\'s own night: an experiment (the Evidence tab says what it is not)';
  const anchor = document.getElementById('bLights');
  if (!(A.addButton && A.addButton('display', b, { after: '#bLights' })) && anchor) anchor.insertAdjacentElement('afterend', b);   // C-4: the bar's
  function show(v) { shown = !!v; b.setAttribute('aria-pressed', shown ? 'true' : 'false'); b.classList.toggle('on', shown); if (shown && !pts && A.renderer) { build(); place(true); } placedK = -1; }
  b.addEventListener('click', () => show(!shown));
  if (/[#&]people=1(&|$)/.test(location.hash || '')) show(true);   // people=1 after the #, as the page's other options are read

  // ---------------------------------------------------------------- the chosen person: the card, in the Run tab
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
  const pane = document.querySelector('[data-pane="run"]');
  const sec = el('div', 'sec pp-sec'); sec.id = 'ppSec'; sec.hidden = true;
  const lead = el('p', 'hint pp-lead', 'Click one of the lights to follow that person through the night. Each is an invented person on the model\'s own night: what is written here is what the people\'s engine holds for them, and no line of it was said by anyone.');
  const cardEl = el('div', 'pp-card'); cardEl.id = 'ppCard'; cardEl.hidden = true;
  const rowB = el('div', 'row mt6'), bAny = el('button', 'btn', 'Choose someone'), bNone = el('button', 'btn', 'Clear');
  bAny.type = bNone.type = 'button'; bAny.id = 'ppAny'; bNone.id = 'ppClear'; bNone.hidden = true; rowB.append(bAny, bNone);
  sec.append(el('h3', null, 'One of her people'), lead, cardEl, rowB);
  if (pane) pane.appendChild(sec);
  const cap = (t) => t.charAt(0).toUpperCase() + t.slice(1);
  const when = (t) => (A.clockOf && A.clockOf(t)) || (Math.round(t / 60) + ' min');
  const MAX = 7;
  function list(title, rows, none) {
    const box = el('div', 'pp-part'); box.append(el('div', 'pp-head', title));
    const ol = el('ol', 'pp-list');
    if (!rows.length) ol.append(el('li', 'pp-none', none));
    if (rows.length > MAX) ol.append(el('li', 'pp-none', (rows.length - MAX) + ' earlier'));
    for (const r of rows.slice(-MAX)) { const li = el('li'); if (r.t !== undefined) li.append(el('span', 'pp-t', when(r.t))); li.append(el('span', 'pp-w', r.what)); ol.append(li); }
    box.append(ol); return box;
  }
  let cardAt = -1e9, cardKey = '';
  // the card drawn again when the people have moved on (at most four times a second of the page's clock), or at once
  function card(now) {
    const want = shown && !!P && !!pane;
    if (sec.hidden === want) sec.hidden = !want;
    if (!want) return;
    const k = chosen + '@' + P.st.k;
    if (k === cardKey || (!now && A.now && A.now() - cardAt < 250) || (pane.hidden && !now)) return;
    cardKey = k; cardAt = A.now ? A.now() : 0;
    cardEl.hidden = bNone.hidden = chosen < 0; bAny.textContent = chosen < 0 ? 'Choose someone' : 'Someone else';
    if (chosen < 0) return;
    const s = X.story(P.st, chosen);
    cardEl.textContent = '';
    cardEl.append(el('div', 'pp-title', cap(s.who)));
    cardEl.append(el('div', 'pp-sub', s.status === 'aboard' ? (s.awake ? 'Awake' : 'Asleep') + ' on ' + s.where + '. ' + cap(s.state) + '; ' + s.doing + '.' : cap(s.status) + (s.boat >= 0 && PB && PB.BOATS[s.boat] ? ' (boat ' + PB.BOATS[s.boat].id + ')' : '') + '.'));
    cardEl.append(list('Saw for themselves', s.saw, 'nothing yet'));
    cardEl.append(list('Asked, and was told', s.turns, 'nobody yet'));
    cardEl.append(list('Holds, and whose word it is', s.believed.map(b => ({ what: cap(b.subject) + ': from ' + b.from + (b.removes ? ', ' + b.removes + (b.removes === 1 ? ' remove' : ' removes') + ' from ' + b.first : '') + '; ' + Math.round(100 * b.sure) + ' in 100 sure' })), 'nothing'));
    cardEl.append(list('Did', s.did, 'nothing yet'));
    cardEl.append(list('Their own people', s.own.map(o => ({ what: cap(o.who) + ': ' + (o.status === 'aboard' ? (o.here ? 'with them' : 'on ' + o.where + (o.below ? ', ' + o.decks + (o.decks === 1 ? ' deck' : ' decks') + ' below' : '')) + '; ' + o.doing : o.status) })), 'travelling alone'));
  }
  function choose(i) {
    chosen = P && i >= 0 && i < P.st.N ? i : -1; cardKey = '';
    card(true); rings();
    return chosen;
  }
  let nAny = 0;
  bAny.addEventListener('click', () => {            // someone still aboard, by a keyed draw: the same people in the same order on every visit
    if (!P) return;
    for (let tries = 0; tries < 400; tries++) { const i = Math.floor(X.u01(SEED, nAny++, 0x43484F, 0) * P.st.N); if (P.st.status[i] === 0 && i !== chosen) { choose(i); return; } }
  });
  bNone.addEventListener('click', () => choose(-1));
  // a click on a light: a tap that did not drag, with the points shown and no damage tool in hand (the brush keeps its taps)
  let down = null;
  A.canvas.addEventListener('pointerdown', (e) => { down = e.button === 0 ? { x: e.clientX, y: e.clientY } : null; });
  A.canvas.addEventListener('pointerup', (e) => {
    const d = down; down = null;
    if (!d || !shown || !P || S.tool !== 'look' || Math.abs(e.clientX - d.x) + Math.abs(e.clientY - d.y) > 6) return;
    const i = pickAt(e.clientX, e.clientY); if (i < 0) return;
    choose(i); if (A.selectTab) A.selectTab('run'); sec.scrollIntoView({ block: 'nearest' });
  });

  // for the suites and the console
  A.crowd = {
    show, get shown() { return shown; }, choose, get chosen() { return chosen; }, pickAt, screenOf,
    story: () => (P && chosen >= 0 ? X.story(P.st, chosen) : null),
    ring: () => (ring ? { visible: ring.visible, at: [ringPos[0], ringPos[1], ringPos[2]], own: Array.from({ length: RING - 1 }, (v, m) => ringCol[3 * (m + 1)] + ringCol[3 * (m + 1) + 1] + ringCol[3 * (m + 1) + 2] > 0).filter(Boolean).length } : null),
    state: () => { if (!P) return null; let lit = 0; if (col) for (let i = 0; i < key.length; i++) if (col[3 * i] + col[3 * i + 1] + col[3 * i + 2] > 0) lit++; return { k: P.st.k, t: P.st.t, fingerprint: X.fingerprint(P.st), counts: X.counts(P.st), events: P.st.events.length, ended: P.ended, late: P.late, boats: !!P.st.boats, fitted: P.fit, lag: lag(), waiting: P.waiting, bridge: { hands: P.st.bridge.hands, call: P.st.bridge.call, abandon: P.st.bridge.abandon }, uncover: P.st.boats ? P.st.boats.uncoverT : -1, sums: D ? [D.done(), D.pending()] : null, drawn: !!pts && pts.visible, lit, rows: P.rec.k }; },
    at: (i) => (P && pos ? { gliding: Math.abs(pos[3 * i] - tgt[3 * i]) + Math.abs(pos[3 * i + 1] - tgt[3 * i + 1]) + Math.abs(pos[3 * i + 2] - tgt[3 * i + 2]) > 0.05, node: P.st.node[i], awake: P.st.awake[i], A: P.st.A[i], status: P.st.status[i], x: pos[3 * i], y: -pos[3 * i + 2], z: pos[3 * i + 1], zone: P.G.zone[P.st.node[i]], floor: X.FL[P.G.fl[P.st.node[i]]] } : null),
  };
  if (S.sim) { if (A.renderer) build(); make(S.sim, null); }
})();
