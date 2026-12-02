// The people aboard, the far view (docs/DESIGN_minds_at_scale_v11_2026-12-01.md, section 4): 2,201 points of light through
// her hull, one a person, each on their own deck in their own compartment, coloured by how sure they are of danger.
// A part of the viewer (site/app.js, "parts"). It runs the crowd lane's engine (crowd/crowd.js, window.TitanicCrowd)
// beside the model: every five seconds of her time it writes one row of what her people can perceive (the recorder's
// write()), and the people take one tick on it. Their bridge's night is the fitted one (crowd/designer.js: the designer
// aboard, his sums worked a little every frame). It reads the model's state and feeds nothing back: the people's bridge
// has no wheel here, and a watch has the same fingerprint with this part as without (tools/people_site_test.js).
// What is the engine's: who is in which deck slab, awake or asleep, how alarmed, aboard or gone. What is [appearance]:
// where in the slab a point stands (a hash of the person and the slab), its colour and size, the glide between places.
(function () {
  'use strict';
  const A = window.TitanicApp, X = window.TitanicCrowd, C = window.TitanicCore, PB = window.TitanicPeople, T3 = window.THREE, D = window.TitanicDesigner;
  if (!A || !X || !C || !T3 || !A.state || !A.shipGroup || typeof A.on !== 'function') return;
  const S = A.state, DT = X.DT, SEED = 1912, ROOM = 6 * 3600, KN = (window.TitanicMotion && window.TitanicMotion.KN) || 1852 / 3600;
  // [appearance] the colours: asleep, awake and calm, uneasy, concerned, sure of danger
  const COL = [[0.07, 0.11, 0.24], [0.42, 0.56, 0.78], [0.95, 0.84, 0.42], [1.0, 0.56, 0.12], [1.0, 0.2, 0.1]];
  const SIZE = 1.7, GLIDE = 1.2, GAIN = 0.62;                    // [appearance] a point's size, m; how fast it glides to its place, 1/s; its light, so that a crowd reads as a crowd and not as a flare

  let P = null, shown = false, pts = null, pos = null, col = null, tgt = null, key = null;

  // ---------------------------------------------------------------- the engine beside the model
  function make(sim, from) {
    if (!sim || !sim.ship) { P = null; return; }
    // the ground is her ways as the night began (her doors as they stood then): a night gone back to keeps its own
    const ship = sim.ship, G = from ? from.G : X.ground(ship, sim.doorOpen), onWatch = !!(sim.night && sim.mo);
    const n0 = from ? from.n0 : (onWatch ? Math.abs(sim.mo.nP) || 1 : 1);
    const watch = onWatch ? { over: (s) => window.TitanicNight.over(s), cues: X.watchCues(n0, KN) } : undefined;
    const rec = X.recorder(sim, null, ROOM, G, PB ? PB.STATION : null, watch);
    // the bridge's night as the record has it (crowd/designer.js: the designer aboard, FIT1912), where the page has the boats
    const fit = !!(D && PB), opts = fit ? { boats: PB, designer: D.designer, P: Object.assign({}, D.FIT1912) } : (PB ? { boats: PB } : {});
    const pop = from ? from.pop : X.population(G, SEED, {}), st = X.create(G, rec.W, pop, opts);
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

  // ---------------------------------------------------------------- the button, in the display row
  const b = document.createElement('button'); b.type = 'button'; b.id = 'bPeople'; b.textContent = 'People'; b.setAttribute('aria-pressed', 'false');
  b.title = 'Her 2,201 people as points of light, each on their own deck: dim asleep, pale awake, straw uneasy, amber concerned, red sure of danger. Invented people on the model\'s own night: a first scaffold, nothing fitted';
  const anchor = document.getElementById('bLights');
  if (!(A.addButton && A.addButton('display', b, { after: '#bLights' })) && anchor) anchor.insertAdjacentElement('afterend', b);   // C-4: the bar's
  function show(v) { shown = !!v; b.setAttribute('aria-pressed', shown ? 'true' : 'false'); b.classList.toggle('on', shown); if (shown && !pts && A.renderer) { build(); place(true); } placedK = -1; }
  b.addEventListener('click', () => show(!shown));
  try { if (new URLSearchParams(location.search).get('people') === '1') show(true); } catch (e) { /* no address to read */ }

  // for the suites and the console
  A.crowd = {
    show, get shown() { return shown; },
    state: () => { if (!P) return null; let lit = 0; if (col) for (let i = 0; i < key.length; i++) if (col[3 * i] + col[3 * i + 1] + col[3 * i + 2] > 0) lit++; return { k: P.st.k, t: P.st.t, fingerprint: X.fingerprint(P.st), counts: X.counts(P.st), events: P.st.events.length, ended: P.ended, late: P.late, boats: !!P.st.boats, fitted: P.fit, lag: lag(), waiting: P.waiting, bridge: { hands: P.st.bridge.hands, call: P.st.bridge.call, abandon: P.st.bridge.abandon }, uncover: P.st.boats ? P.st.boats.uncoverT : -1, sums: D ? [D.done(), D.pending()] : null, drawn: !!pts && pts.visible, lit, rows: P.rec.k }; },
    at: (i) => (P && pos ? { gliding: Math.abs(pos[3 * i] - tgt[3 * i]) + Math.abs(pos[3 * i + 1] - tgt[3 * i + 1]) + Math.abs(pos[3 * i + 2] - tgt[3 * i + 2]) > 0.05, node: P.st.node[i], awake: P.st.awake[i], A: P.st.A[i], status: P.st.status[i], x: pos[3 * i], y: -pos[3 * i + 2], z: pos[3 * i + 1], zone: P.G.zone[P.st.node[i]], floor: X.FL[P.G.fl[P.st.node[i]]] } : null),
  };
  if (S.sim) { if (A.renderer) build(); make(S.sim, null); }
})();
