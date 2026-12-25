// Murud-Janjira for the first-person walk: walls, bastions, the main and sea gates, the palace with floors, rooms
// and a stair, the mosque, the magazine, the two tanks, terrain and a landing at the main gate.
//
// Evidence. Positions come from the hand trace (src/levels/murud-janjira.trace.js): the OSM wall line and
// footprints, and the 1771 Werner/Dalrymple plan (bastions, gates, mosque, magazine; +-15 m). Every element is
// labelled with what it rests on. `documented` = position from the plan or OSM and size from a cited text;
// `assumed` = form invented for the walk (interiors, stairs, cannons, landing, building elevations).
import * as THREE from 'three';
import { TRACE } from '../levels/murud-janjira.trace.js';
import { P, Builder, box, prism, flat, frustum, dome, wallPanel, stair, inside, distToPoly, offset, densify, frame } from './kit.js';

const WALK = 12;          // wall-walk height: Wikipedia gives the wall as about 40 ft (12 m)
const PARA = 13.15, MERLON = 0.95, BASE = -3, WALL_T = 5, PARA_T = 0.9;
const SRC_PLAN = 'Werner/Dalrymple plan of 1771, registered to OpenStreetMap (+-15 m)';

const L = {
  wall: { name: 'Perimeter wall', ev: 'documented', basis: `Line mapped in OpenStreetMap; about 12 m high (Wikipedia: "about 40 feet"). Thickness 5 m and the parapet are assumed.` },
  bastion: (i) => ({ name: `Bastion ${i} of 18`, ev: 'documented', basis: `Position from the ${SRC_PLAN}; 25 m across on the plan. Height taken as the wall's; the parapet is assumed. Written sources say 19 bastions.` }),
  gate: { name: 'Main gate, facing Rajapuri', ev: 'documented', basis: `On the ${SRC_PLAN}, moved 11 m along the wall so a raised bastion does not bury it. Wikipedia: it can be seen only from about 12 m away. The arch and passage are assumed.` },
  relief: { name: 'Carved panel beside the main gate', ev: 'assumed', basis: 'Wikipedia: a sculpture of a tiger-like beast clasping elephants flanks the gate. Its exact place and form are not modelled; this panel marks it.' },
  seaGate: { name: 'Sea gate (Darya Darwaza)', ev: 'documented', basis: `West gate on the ${SRC_PLAN}. Size and the steps outside are assumed.` },
  landing: { name: 'Landing stage', ev: 'assumed', basis: 'Boats land at the main gate today. The stage and its steps are assumed for the walk.' },
  stairs: { name: 'Stair to the wall-walk', ev: 'assumed', basis: 'The fort has stairs up to the ramparts; where they are and their form here are assumed.' },
  cannon: { name: 'Cannon', ev: 'assumed', basis: 'Wikipedia names Kalal Bangadi, Chavri and Landa Kasam and says many cannons still lie on the towers. Which bastion holds which is not placed; these barrels are generic.' },
  palace: { name: 'Palace of Sidi Surul Khan, outer wall', ev: 'assumed', basis: 'Footprint mapped in OpenStreetMap and on the 1771 plan (they agree within 3 m). Sohoni: at least four storeys around a cistern. Four storeys of 4 m and the windows are assumed; the palace is a ruin today.' },
  palaceIn: { name: 'Palace interior', ev: 'assumed', basis: 'No measured plan of the palace interior is known. Rooms, galleries, doors and floors are a schematic layout drawn round the courtyard and cistern.' },
  palaceStair: { name: 'Palace stair', ev: 'assumed', basis: 'Assumed: a switchback stair in the north-east corner room, rising 4 m a storey to the roof.' },
  cistern: { name: 'Palace courtyard cistern', ev: 'assumed', basis: 'Sohoni (via the trace notes) says the palace rose round a cistern; its size and steps are assumed.' },
  mosque: { name: 'Mosque', ev: 'assumed', basis: `Courtyard footprint ("b") from the ${SRC_PLAN}. The prayer hall, domes, minarets and heights are assumed; Wikipedia records mosque ruins inside the walls.` },
  magazine: { name: 'Magazine on the hill', ev: 'assumed', basis: `Footprint ("d") from the ${SRC_PLAN}. Height and vaulted form are assumed.` },
  tank: (n) => ({ name: `Fresh-water tank ${n}`, ev: 'documented', basis: 'Outline mapped in OpenStreetMap and on the 1771 plan ("c"). Wikipedia: two ponds, about 18 m deep in their heyday. The stepped sides are assumed.' }),
  ground: { name: 'Island ground', ev: 'assumed', basis: 'Heights from a 30 m elevation model (Terrarium), scaled to 40%: the model reads 16-21 m on the island, which is too high. A drone or LiDAR survey would replace this.' },
  backdrop: { name: 'Mainland hills', ev: 'assumed', basis: 'Backdrop only, not mapped: the bay is ringed by low hills to the north, east and south.' },
};

// ------------------------------------------------------------------ terrain
function demGrid() {
  const H = TRACE.heights, b = Uint8Array.from(atob(H.data), (c) => c.charCodeAt(0));
  const a = new Int16Array(b.buffer, 0, b.length >> 1);
  return { H, a };
}
export function buildJanjira() {
  const B = new Builder();
  const E = (id) => TRACE.elements.find((e) => e.id === id) || TRACE.constructed.find((e) => e.id === id);
  const outline = E('outline').poly.map(P);
  const wallPath = densify(E('c-wall').path.map(P), 1.5);
  // inward offset sign: the one that moves the path's points inside the island
  const test = offset(wallPath, 3); const inSign = inside(outline, test[10].x, test[10].y) ? 1 : -1;
  const inner = offset(wallPath, inSign * WALL_T), paraIn = offset(wallPath, inSign * PARA_T);

  const { H, a } = demGrid();
  const demRaw = (x, z) => {             // bilinear on the trace grid; trace y north = -z
    const fx = (x - H.x0) / H.stride, fy = (-z - H.y0) / H.stride;
    const i = Math.max(0, Math.min(H.nx - 2, Math.floor(fx))), j = Math.max(0, Math.min(H.ny - 2, Math.floor(fy)));
    const u = Math.min(1, Math.max(0, fx - i)), v = Math.min(1, Math.max(0, fy - j));
    const g = (ii, jj) => a[jj * H.nx + ii] / 20;
    return g(i, j) * (1 - u) * (1 - v) + g(i + 1, j) * u * (1 - v) + g(i, j + 1) * (1 - u) * v + g(i + 1, j + 1) * u * v;
  };
  const digs = [];                        // [{poly, h, pad}] terrain pushed down to h inside poly (+pad)
  const islandGround = (x, z) => 2 + Math.max(0, demRaw(x, z)) * 0.4;
  const groundAt = (x, z) => {
    let h;
    if (inside(outline, x, z)) h = islandGround(x, z);
    else { const d = distToPoly(outline, x, z); h = Math.min(0.6, islandGround(x, z)) - Math.min(d, 60) * 0.07 - 0.6; }
    for (const d of digs) if (inside(d.poly, x, z) || (d.pad && distToPoly(d.poly, x, z) < d.pad)) h = Math.min(h, d.h);
    return h;
  };

  // ------------------------------------------------------------------ the wall ring
  const bastions = TRACE.constructed.filter((e) => e.kind === 'bastion').map((e, i) => ({ c: P(e.at), r: e.r || 12.5, i: i + 1 }));
  const inBastion = (p, m = 0.4) => bastions.some((b) => p.distanceTo(b.c) < b.r - m);
  const gEast = P(E('c-gate-east').at), gWest = P(E('plan-gate-west').at);
  const near = (p, q, d) => p.distanceTo(q) < d;
  const gateFloorE = islandGround(gEast.x, gEast.y) + 0.2, gateTopE = gateFloorE + 6.8;
  const gateFloorW = Math.max(2.2, islandGround(gWest.x, gWest.y) - 1.5), gateTopW = gateFloorW + 4.2;
  const n = wallPath.length;
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n, o0 = wallPath[i], o1 = wallPath[j], i0 = inner[i], i1 = inner[j], p0 = paraIn[i], p1 = paraIn[j];
    const mid = o0.clone().lerp(o1, 0.5);
    let y0 = BASE;
    if (near(mid, gEast, 2.3)) y0 = gateTopE; else if (near(mid, gWest, 1.4)) y0 = gateTopW;
    B.add(prism([o0, o1, i1, i0], y0, WALK), 'basalt', L.wall);
    if (!inBastion(mid)) {
      B.add(prism([o0, o1, p1, p0], WALK, PARA), 'basalt', L.wall);
      if (i % 2 === 0) {           // merlons every 3 m, 1.4 m wide
        const c = o0.clone().lerp(p0, 0.5).lerp(o1.clone().lerp(p1, 0.5), 0.5), ang = Math.atan2(o1.y - o0.y, o1.x - o0.x);
        B.add(box(c.x, PARA + MERLON / 2, c.y, 1.4, MERLON, PARA_T, -ang), 'basalt', L.wall);
      }
    }
  }
  // bastions: battered towers with an outward-facing parapet; the gorge (inside the island) is open
  const cannonAt = [2, 5, 9, 12, 16];
  for (const b of bastions) {
    B.add(frustum(b.c.x, b.c.y, BASE, WALK + 0.05, b.r + 0.9, b.r, 48), 'basalt', L.bastion(b.i));
    const segs = 40;
    for (let k = 0; k < segs; k++) {
      const a0 = (k / segs) * Math.PI * 2, a1 = ((k + 1) / segs) * Math.PI * 2, am = (a0 + a1) / 2;
      const pm = new THREE.Vector2(b.c.x + Math.cos(am) * (b.r - 0.45), b.c.y + Math.sin(am) * (b.r - 0.45));
      if (inside(outline, pm.x, pm.y)) continue;     // open gorge, and where the wall-walk enters
      const q = (ang, r) => new THREE.Vector2(b.c.x + Math.cos(ang) * r, b.c.y + Math.sin(ang) * r);
      B.add(prism([q(a0, b.r), q(a1, b.r), q(a1, b.r - PARA_T), q(a0, b.r - PARA_T)], WALK + 0.05, PARA), 'basalt', L.bastion(b.i));
      if (k % 2 === 0) { const c = q(am, b.r - PARA_T / 2); B.add(box(c.x, PARA + MERLON / 2, c.y, 1.3, MERLON, PARA_T, -(am + Math.PI / 2)), 'basalt', L.bastion(b.i)); }
    }
    if (cannonAt.includes(b.i)) {
      // aim out to sea: away from the island centre
      const out = b.c.clone().normalize(), c = b.c.clone().addScaledVector(out, b.r - 3.2);
      cannon(B, c.x, WALK + 0.05, c.y, Math.atan2(out.y, out.x), b.i === 9 ? 1.35 : 1);
    }
  }

  // ------------------------------------------------------------------ main gate
  const tangentAt = (p) => {
    let k = 0, best = 1e9; for (let i = 0; i < n; i++) { const d = wallPath[i].distanceTo(p); if (d < best) { best = d; k = i; } }
    const t = wallPath[(k + 1) % n].clone().sub(wallPath[(k - 1 + n) % n]).normalize();
    const inw = inner[k].clone().sub(wallPath[k]).normalize();
    return { k, t, inw, on: wallPath[k] };
  };
  {
    const { t, inw, on } = tangentAt(gEast), out = inw.clone().negate(), ang = Math.atan2(t.y, t.x);
    const g = on.clone();
    // passage floor through the wall, and the landing stage outside
    const pf = g.clone().addScaledVector(inw, WALL_T / 2 + 0.5);
    B.add(box(pf.x, gateFloorE - 1.5, pf.y, 4.4, 3, WALL_T + 3, -Math.atan2(inw.y, inw.x) + Math.PI / 2), 'paving', L.gate);
    const lc = g.clone().addScaledVector(out, 4);
    B.add(box(lc.x, (gateFloorE - 0.15 + BASE) / 2, lc.y, 9, gateFloorE - 0.15 - BASE, 6, -ang), 'basalt', L.landing);
    const foot = g.clone().addScaledVector(out, 7 + (gateFloorE - 0.4) / 0.18 * 0.3);
    const st = stair(foot, inw, -0.4, gateFloorE - 0.15, 4, { base: BASE });
    B.add(st.geo, 'basalt', L.landing);
    // arched frame on the outer face, and the two carved panels flanking it
    const fa = g.clone().addScaledVector(t, -2.6).addScaledVector(out, 0.35), fb = g.clone().addScaledVector(t, 2.6).addScaledVector(out, 0.35);
    B.add(wallPanel(fa, fb, gateFloorE, gateTopE - gateFloorE + 0.6, 0.7, [{ at: 2.6, w: 3.4, h: 6.2, sill: 0, arch: true }]), 'basalt', L.gate);
    for (const s of [-1, 1]) {
      const c = g.clone().addScaledVector(t, s * 4.2).addScaledVector(out, 0.15);
      // a recessed stone panel in a raised frame, set into the gate face; the carving itself is not modelled
      B.add(box(c.x, gateFloorE + 4.2, c.y, 1.7, 1.5, 0.12, -ang), 'basalt', L.relief);
      for (const [dx, dy, w, h] of [[0, 0.8, 2.0, 0.16], [0, -0.8, 2.0, 0.16], [-0.92, 0, 0.16, 1.76], [0.92, 0, 0.16, 1.76]]) {
        const e = c.clone().addScaledVector(t, dx).addScaledVector(out, 0.12);
        B.add(box(e.x, gateFloorE + 4.2 + dy, e.y, w, h, 0.26, -ang), 'basalt', L.relief);
      }
    }
    // wooden doors, swung open against the passage walls
    for (const s of [-1, 1]) {
      const c = g.clone().addScaledVector(t, s * 1.95).addScaledVector(inw, 1.9);
      B.add(box(c.x, gateFloorE + 2.6, c.y, 0.18, 5.2, 1.7, -Math.atan2(inw.y, inw.x)), 'wood', L.gate, { collide: true });
    }
    B.spawn = { pos: g.clone().addScaledVector(out, 5.5), y: gateFloorE - 0.15, look: Math.atan2(inw.y, inw.x) };
    B.gateIn = { pos: g.clone().addScaledVector(inw, WALL_T + 4), y: gateFloorE };
  }
  // ------------------------------------------------------------------ sea gate (postern)
  {
    const { t, inw, on } = tangentAt(gWest), out = inw.clone().negate(), ang = Math.atan2(t.y, t.x);
    const pf = on.clone().addScaledVector(inw, WALL_T / 2);
    B.add(box(pf.x, gateFloorW - 1.5, pf.y, 2.8, 3, WALL_T + 1.5, -Math.atan2(inw.y, inw.x) + Math.PI / 2), 'paving', L.seaGate);
    const top = gateFloorW, foot = on.clone().addScaledVector(out, 0.6 + (top + 0.4) / 0.18 * 0.3);
    B.add(stair(foot, inw, -0.4, top, 2.6, { base: BASE }).geo, 'basalt', L.seaGate);
    const back = on.clone().addScaledVector(inw, WALL_T + 0.4), gin = islandGround(back.x, back.y);
    if (gin > gateFloorW + 0.3) {           // steps up from the postern floor to the ground inside
      const r = stair(on.clone().addScaledVector(inw, WALL_T + 0.6), inw, gateFloorW, gin, 2.6, { base: gateFloorW - 1 });
      B.add(r.geo, 'basalt', L.seaGate);
    }
  }

  // ------------------------------------------------------------------ stairs up to the wall-walk
  const stairUp = (target) => {
    // a steep straight flight running in from the island to the inner face of the wall, between bastions;
    // tried at wall points nearest the target until one has clear ground for its whole length
    const order = [...Array(n).keys()].sort((u, v) => inner[u].distanceTo(target) - inner[v].distanceTo(target));
    const rise = 0.2, tread = 0.27;
    for (const k of order.slice(0, 160)) {
      const inw = inner[k].clone().sub(wallPath[k]).normalize(), dir = inw.clone().negate(), sd = new THREE.Vector2(-dir.y, dir.x);
      const top = inner[k].clone().addScaledVector(dir, 0.15);
      const gf0 = islandGround(top.x - dir.x * 14, top.y - dir.y * 14);
      const run = (WALK - gf0) / rise * tread, foot = top.clone().addScaledVector(dir, -run);
      let ok = true;
      for (let t = -2; t <= run - 0.3 && ok; t += 0.4) for (const l of [-1.5, 0, 1.5]) {
        const p = foot.clone().addScaledVector(dir, t).addScaledVector(sd, l);
        if (!inside(inner, p.x, p.y) || bastions.some((q) => p.distanceTo(q.c) < q.r + 1)) { ok = false; break; }
      }
      if (!ok) continue;
      const gf = islandGround(foot.x, foot.y);
      B.add(stair(foot, dir, gf, WALK, 2.2, { rise, tread, base: gf - 1.5 }).geo, 'basalt', L.stairs);
      // keep the ground (which the coarse elevation model lifts near the wall) below the flight
      const f0 = foot.clone().addScaledVector(dir, -1.5), f1 = top.clone();
      digs.push({ poly: [f0.clone().addScaledVector(sd, -1.6), f1.clone().addScaledVector(sd, -1.6), f1.clone().addScaledVector(sd, 1.6), f0.clone().addScaledVector(sd, 1.6)], h: gf - 0.03, pad: 0 });
      (B.stairFeet ||= []).push({ foot: foot.clone(), dir: dir.clone() });
      const t = wallPath[(k + 1) % n].clone().sub(wallPath[(k - 1 + n) % n]).normalize();
      return { pos: wallPath[k].clone().lerp(inner[k], 0.45), dir: t };
    }
    return null;
  };
  B.walkTop = stairUp(gEast.clone().add(new THREE.Vector2(0, 24)));
  stairUp(new THREE.Vector2(-40, 100));
  stairUp(new THREE.Vector2(-120, -60));
  stairUp(new THREE.Vector2(20, -105));

  // ------------------------------------------------------------------ palace
  palace(B, E('c-palace').poly.map(P), islandGround, digs);
  mosque(B, E('plan-mosque').poly.map(P), islandGround);
  {
    const poly = E('plan-magazine').poly.map(P);
    let g = -1e9, gmin = 1e9; for (const p of poly) { g = Math.max(g, islandGround(p.x, p.y)); gmin = Math.min(gmin, islandGround(p.x, p.y)); }
    B.add(prism(poly, gmin - 2, g + 0.4), 'basalt', L.magazine);
    B.add(prism(offset(poly, inside(poly, ...offset(poly, 1)[0].toArray()) ? 0.8 : -0.8), g + 0.4, g + 5.2), 'plaster', L.magazine);
    B.magazine = { pos: poly[0].clone().lerp(poly[2], 0.5), y: g + 0.4 };
  }
  // tanks
  B.tanks = [];
  ['water-3', 'water-4'].forEach((id, ti) => {
    const poly = E(id).poly.map(P);
    let rim = 1e9; for (const p of poly) rim = Math.min(rim, islandGround(p.x, p.y));
    const inw = inside(poly, ...offset(poly, 1)[0].toArray()) ? 1 : -1;
    const steps = 4, sw = 0.75, sh = 0.55;
    digs.push({ poly, h: rim - 7, pad: 1.5 });
    for (let k = 0; k <= steps; k++) {
      const o = k === 0 ? offset(poly, -inw * 1.2) : offset(poly, inw * (k - 1) * sw), hole = offset(poly, inw * k * sw);
      B.add(prism(o, rim - 8, rim - k * sh, [hole]), 'paving', L.tank(ti + 1));
    }
    const wpoly = offset(poly, inw * steps * sw);
    B.add(prism(wpoly, rim - 8, rim - steps * sh - 2.5), 'paving', L.tank(ti + 1));
    B.tanks.push({ poly: wpoly, y: rim - steps * sh - 0.25, rim, c: poly.reduce((s, p) => s.add(p), new THREE.Vector2()).divideScalar(poly.length) });
  });

  // ------------------------------------------------------------------ terrain mesh (2 m grid over the trace bounds)
  const [bx0, by0, bx1, by1] = TRACE.bounds, step = 2;
  const nx = Math.round((bx1 - bx0) / step) + 1, nz = Math.round((by1 - by0) / step) + 1;
  const tg = new THREE.PlaneGeometry(bx1 - bx0, by1 - by0, nx - 1, nz - 1); tg.rotateX(-Math.PI / 2);
  tg.translate((bx0 + bx1) / 2, 0, -(by0 + by1) / 2);
  const pos = tg.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), z = pos.getZ(i);
    const det = Math.sin(x * 0.9) * Math.sin(z * 0.73) * 0.12 + Math.sin(x * 0.23 + z * 0.31) * 0.25;
    const isl = inside(outline, x, z);
    pos.setY(i, isl ? groundAt(x, z) + det : Math.min(groundAt(x, z) + det * 2, -0.45));
  }
  tg.computeVertexNormals();
  B.add(tg, 'ground', L.ground);
  B.groundAt = groundAt; B.islandGround = islandGround; B.outline = outline; B.wallPath = wallPath;
  B.walkY = WALK;
  places(B);
  return B;
}

// places to jump to, and where torches stand at night (positions are [x, y, z] in the walk's world)
const yawTo = (dx, dz) => Math.atan2(-dx, -dz);
function places(B) {
  const s = B.spawn, d = new THREE.Vector2(Math.cos(s.look), Math.sin(s.look)), P = [];
  P.push({ name: 'Landing stage, outside the main gate', at: [s.pos.x, s.y, s.pos.y], yaw: yawTo(d.x, d.y) });
  P.push({ name: 'Inside the main gate', at: [B.gateIn.pos.x, B.gateIn.y, B.gateIn.pos.y], yaw: yawTo(d.x, d.y) });
  P.push({ name: 'On the wall-walk', at: [B.walkTop.pos.x, WALK, B.walkTop.pos.y], yaw: yawTo(B.walkTop.dir.x, B.walkTop.dir.y) });
  const pc = B.palace;
  P.push({ name: 'Palace courtyard', at: [pc.court.x, pc.F0, pc.court.y], yaw: yawTo(pc.courtLook.x, pc.courtLook.y) });
  P.push({ name: 'Palace upper gallery', at: [pc.upper.x, pc.y1, pc.upper.y], yaw: Math.PI / 2 });
  if (B.roof) P.push({ name: 'Palace roof', at: [B.roof.pos.x, B.roof.y, B.roof.pos.y], yaw: -2.2 });
  P.push({ name: 'Mosque courtyard', at: [B.mosque.pos.x, B.mosque.y, B.mosque.pos.y], yaw: 0 });
  const t = B.tanks[0];
  if (t) { const c = t.c, p0 = t.poly[0], dir = c.clone().sub(p0).normalize(); const p = p0.clone().addScaledVector(dir, -3.6); P.push({ name: 'Fresh-water tank', at: [p.x, B.groundAt(p.x, p.y), p.y], yaw: yawTo(dir.x, dir.y) }); }
  P.push({ name: 'Magazine on the hill', at: [B.magazine.pos.x, B.magazine.y + 4.8, B.magazine.pos.y], yaw: 2.4 });
  B.places = P;
  // torches: two at the gate mouth, then the palace court, the mosque and the head of the wall stair
  B.torches = [[s.pos.x + 2.2, s.y, s.pos.y], [B.gateIn.pos.x + 2.2, B.gateIn.y, B.gateIn.pos.y], [pc.court.x + 1.6, pc.F0, pc.court.y + 1.6],
    [B.mosque.pos.x + 1.6, B.mosque.y, B.mosque.pos.y + 1.6], [B.walkTop.pos.x + 1.6, WALK, B.walkTop.pos.y + 1.6]];
}

export const META = {
  id: 'murud-janjira', name: 'Murud-Janjira', sub: 'Island fort, Raigad coast · prototype',
  lede: 'The Siddi island fort off Murud, built from the 1771 plan and today\'s map',
  intro: 'You arrive by boat at the main gate. Go in, climb onto the walls, walk the palace\'s four floors and stand on its roof.',
  placesHint: 'Jump to the gate, the walls, the palace or the mosque',
  note: 'Positions come from the 1771 Werner and Dalrymple plan and OpenStreetMap. Heights, interiors and stairs are assumed where nothing records them; turn on Evidence to see which.',
  search: 'Murud-Janjira first-person walk: a photoreal prototype of the island fort for forts.world, with walls, bastions, gates, palace floors and stairs, and an evidence view of what is mapped and what is assumed.',
  hills: { openTo: Math.PI },   // the bay's hills ring the fort; open sea lies west (world -x)
};
export const buildFort = buildJanjira;

// ------------------------------------------------------------------ cannon on a wooden carriage
function cannon(B, x, y, z, ang, s = 1) {
  const g = [];
  const barrel = new THREE.CylinderGeometry(0.17 * s, 0.26 * s, 3.4 * s, 18); barrel.rotateZ(Math.PI / 2 - 0.06);
  barrel.translate(0.6 * s, 1.05 * s, 0); g.push(barrel);
  const ring = new THREE.TorusGeometry(0.2 * s, 0.05 * s, 8, 18); ring.rotateY(Math.PI / 2); ring.translate(2.27 * s, 1.14 * s, 0); g.push(ring);
  const knob = new THREE.SphereGeometry(0.16 * s, 12, 8); knob.translate(-1.2 * s, 0.98 * s, 0); g.push(knob);
  for (const gg of g) { gg.rotateY(-ang); gg.translate(x, y, z); B.add(gg, 'iron', { name: 'Cannon', ev: 'assumed', basis: 'Wikipedia names Kalal Bangadi, Chavri and Landa Kasam and says many cannons still lie on the towers. Which bastion holds which is not placed; this barrel is generic.' }); }
  const wood = [];
  for (const sd of [-1, 1]) { const ch = new THREE.BoxGeometry(2.2 * s, 0.7 * s, 0.16 * s); ch.translate(0, 0.65 * s, sd * 0.33 * s); wood.push(ch); }
  wood.push(new THREE.BoxGeometry(2.0 * s, 0.14 * s, 0.8 * s).translate(0, 0.35 * s, 0));
  for (const ax of [-0.7, 0.7]) for (const sd of [-1, 1]) { const w = new THREE.CylinderGeometry(0.32 * s, 0.32 * s, 0.14 * s, 16); w.rotateX(Math.PI / 2); w.translate(ax * s, 0.32 * s, sd * 0.5 * s); wood.push(w); }
  for (const gg of wood) { gg.rotateY(-ang); gg.translate(x, y, z); B.add(gg, 'wood', { name: 'Gun carriage', ev: 'assumed', basis: 'Generic wooden field carriage; the fort\'s guns sit on stone platforms today.' }); }
}

// ------------------------------------------------------------------ palace with storeys, rooms and a stair
function palace(B, poly, groundAt, digs) {
  // poly corners: [NE, NW, SW, SE] in plan order of the trace
  const f = frame(poly[2], poly[3], poly[1]);
  const W = f.W, D = f.D, ST = 4, NST = 4, SLAB = 0.35, OW = 1.0, PW = 0.6;
  let gmax = -1e9, gmin = 1e9;
  for (let s = 0; s <= 1; s += 0.25) for (let t = 0; t <= 1; t += 0.25) { const p = f.at(s * W, t * D); const g = groundAt(p.x, p.y); gmax = Math.max(gmax, g); gmin = Math.min(gmin, g); }
  const F0 = gmax + 0.9;
  const ring = (s0, t0, s1, t1) => [f.at(s0, t0), f.at(s1, t0), f.at(s1, t1), f.at(s0, t1)];
  digs.push({ poly: ring(-0.5, -0.5, W + 0.5, D + 0.5), h: F0 - 4.5, pad: 0 });
  const cw = 12, c0s = W / 2 - cw / 2, c1s = W / 2 + cw / 2, c0t = D / 2 - cw / 2, c1t = D / 2 + cw / 2;
  const G = 2.5, r0s = c0s - G, r1s = c1s + G, r0t = c0t - G, r1t = c1t + G;           // gallery back-wall lines
  const ci = 4.2;                                                                      // cistern half-size
  const cis = ring(W / 2 - ci, D / 2 - ci, W / 2 + ci, D / 2 + ci);
  // plinth and entrance steps (east side faces the main gate)
  B.add(prism(ring(-0.4, -0.4, W + 0.4, D + 0.4), gmin - 3, F0, [cis]), 'paving', L.palace);
  {
    const foot = f.at(W + 0.4 + (F0 - gmin) / 0.18 * 0.3 + 0.2, D / 2), dir = f.u.clone().negate();
    B.add(stair(foot, dir, groundAt(foot.x, foot.y) - 0.2, F0, 4, { base: gmin - 2 }).geo, 'paving', L.palace);
  }
  // cistern: walls down 3.4 m, water, steps on its west side
  B.add(prism(cis, F0 - 5, F0 - 3.4), 'paving', L.cistern);
  B.add(prism(ring(W / 2 - ci - 0.6, D / 2 - ci - 0.6, W / 2 + ci + 0.6, D / 2 + ci + 0.6), F0, F0 + 0.75, [cis]), 'basalt', L.cistern);
  {
    const foot = f.at(W / 2 - ci + 0.15 + 3.2 / 0.18 * 0.3, D / 2 + 1.8);
    B.add(stair(foot, f.u.clone().negate(), F0 - 3.4, F0, 1.4, { base: F0 - 5 }).geo, 'paving', L.cistern);
    // fill under the stair so it reads as built against the cistern wall
  }
  B.cistern = { poly: cis, y: F0 - 2.2 };

  const at = f.at;
  const wall = (s0, t0, s1, t1, y, h, t, ops, info, mat = 'plaster') => B.add(wallPanel(at(s0, t0), at(s1, t1), y, h, t, ops), mat, info);
  const sN = 0.5, sS = W - 0.5, tN = 0.5, tS = D - 0.5;           // outer wall centre lines
  for (let k = 0; k < NST; k++) {
    const y = F0 + k * ST, h = ST, top = k === NST - 1;
    // outer walls with windows (small on the ground floor)
    const win = (len) => { const out = []; const nW = Math.floor(len / 3.6); for (let i = 0; i < nW; i++) { const at2 = (len / nW) * (i + 0.5); if (k === 0) out.push({ at: at2, w: 0.7, h: 1.1, sill: 1.7, arch: true }); else out.push({ at: at2, w: 1.1, h: 1.9, sill: 0.85, arch: true }); } return out; };
    const east = win(D);
    if (k === 0) { east.splice(Math.floor(east.length / 2) - 1, 2); east.push({ at: D / 2, w: 3, h: 3.6, sill: 0, arch: true }); }
    wall(sS, 0, sS, D, y, h, OW, east, L.palace);
    wall(sN, 0, sN, D, y, h, OW, win(D), L.palace);
    wall(0, tN, W, tN, y, h, OW, win(W), L.palace);
    wall(0, tS, W, tS, y, h, OW, win(W), L.palace);
    // courtyard arcade (three arches a side) and, upstairs, a balustrade behind it
    const arc = (len) => [0.2, 0.5, 0.8].map((q) => ({ at: len * q, w: 2.6, h: 3.4, sill: 0, arch: true }));
    wall(c0s, c0t, c1s, c0t, y, h, 0.7, arc(cw), L.palaceIn);
    wall(c0s, c1t, c1s, c1t, y, h, 0.7, arc(cw), L.palaceIn);
    wall(c0s, c0t, c0s, c1t, y, h, 0.7, arc(cw), L.palaceIn);
    wall(c1s, c0t, c1s, c1t, y, h, 0.7, arc(cw), L.palaceIn);
    if (k > 0) for (const [a0, b0, a1, b1] of [[c0s, c0t, c1s, c0t], [c0s, c1t, c1s, c1t], [c0s, c0t, c0s, c1t], [c1s, c0t, c1s, c1t]]) {
      const pa = at(a0, b0), pb = at(a1, b1), mid = pa.clone().lerp(pb, 0.5), toIn = at(W / 2, D / 2).sub(mid).normalize();
      B.add(wallPanel(pa.clone().addScaledVector(toIn, -0.5), pb.clone().addScaledVector(toIn, -0.5), y, 1.05, 0.25), 'plaster', L.palaceIn);
    }
    // corner piers of the courtyard
    for (const [s, t] of [[c0s, c0t], [c1s, c0t], [c0s, c1t], [c1s, c1t]]) { const p = at(s, t); B.add(box(p.x, y + h / 2, p.y, 1.1, h, 1.1, -Math.atan2(f.u.y, f.u.x)), 'plaster', L.palaceIn); }
    // gallery back walls: a door into each side room
    const door = (q) => ({ at: q, w: 1.2, h: 2.5, sill: 0, arch: true });
    const gb = (s0, t0, s1, t1, len, doors) => wall(s0, t0, s1, t1, y, h, PW, doors, L.palaceIn);
    gb(r0s, r0t, r1s, r0t, r1s - r0s, [door(2.5 + (W / 2 - r0s) / 2 - 2.5), door((r1s - r0s) - (2.5 + (W / 2 - r0s) / 2 - 2.5))]);
    gb(r0s, r1t, r1s, r1t, r1s - r0s, [door(2.5 + (W / 2 - r0s) / 2 - 2.5), door((r1s - r0s) - (2.5 + (W / 2 - r0s) / 2 - 2.5))]);
    gb(r0s, r0t, r0s, r1t, r1t - r0t, [door((D / 2 - r0t) / 2), door((r1t - r0t) - (D / 2 - r0t) / 2)]);
    const eastDoors = k === 0 ? [door((D / 2 - r0t) / 2 - 0.6), { at: (r1t - r0t) / 2, w: 3, h: 3.4, sill: 0, arch: true }, door((r1t - r0t) - (D / 2 - r0t) / 2 + 0.6)] : [door((D / 2 - r0t) / 2), door((r1t - r0t) - (D / 2 - r0t) / 2)];
    gb(r1s, r0t, r1s, r1t, r1t - r0t, eastDoors);
    // partitions between rooms (door near the middle of each)
    const pd = (len, q = 0.5) => [{ at: len * q, w: 1.0, h: 2.4, sill: 0, arch: true }];
    const depthS = r0t - OW, depthN = D - OW - r1t, depthW = r0s - OW, depthE = W - OW - r1s;
    // south side rooms (t from OW to r0t)
    wall(r0s, OW, r0s, r0t, y, h, PW, pd(depthS), L.palaceIn);
    wall(W / 2, OW, W / 2, r0t, y, h, PW, [], L.palaceIn);
    wall(r1s, OW, r1s, r0t, y, h, PW, pd(depthS), L.palaceIn);
    // north side rooms
    wall(r0s, r1t, r0s, D - OW, y, h, PW, pd(depthN), L.palaceIn);
    wall(W / 2, r1t, W / 2, D - OW, y, h, PW, [], L.palaceIn);
    wall(r1s, r1t, r1s, D - OW, y, h, PW, [], L.palaceIn);      // stair room's west wall: blank (the stair runs here)
    // west side rooms
    wall(OW, r0t, r0s, r0t, y, h, PW, pd(depthW), L.palaceIn);
    wall(OW, D / 2, r0s, D / 2, y, h, PW, [], L.palaceIn);
    wall(OW, r1t, r0s, r1t, y, h, PW, pd(depthW), L.palaceIn);
    // east side rooms; on the ground floor an entrance hall 4 m wide runs through the middle
    wall(r1s, r0t, W - OW, r0t, y, h, PW, pd(depthE), L.palaceIn);
    if (k === 0) { wall(r1s, D / 2 - 2, W - OW, D / 2 - 2, y, h, PW, [], L.palaceIn); wall(r1s, D / 2 + 2, W - OW, D / 2 + 2, y, h, PW, [], L.palaceIn); }
    else wall(r1s, D / 2, W - OW, D / 2, y, h, PW, [], L.palaceIn);
    wall(r1s, r1t, W - OW, r1t, y, h, PW, pd(depthE, 0.78), L.palaceIn);       // into the stair room, clear of the flights
    // the stair: two flights a storey in the north-east room
    const s0 = r1s + PW / 2, t0 = r1t + PW / 2, t1 = D - OW;
    const sA = s0 + 0.8, sB = s0 + 2.4, half = ST / 2, run = Math.round(half / 0.182) * 0.3;
    B.add(stair(at(sA, t0 + 0.8), f.v.clone(), y, y + half, 1.4, { base: y - 0.4 }).geo, 'paving', L.palaceStair);
    B.add(box(...(() => { const c = at(s0 + 1.6, (t0 + 0.8 + run + t1) / 2); return [c.x, y + half / 2, c.y]; })(), 3.2, half, t1 - (t0 + 0.8 + run), -Math.atan2(f.u.y, f.u.x)), 'paving', L.palaceStair);
    B.add(stair(at(sB, t0 + 0.8 + run), f.v.clone().negate(), y + half, y + ST, 1.4, { base: y }).geo, 'paving', L.palaceStair);
    // floor slab above this storey (the roof on the last), with the courtyard and stairwell left open
    const yS = y + ST;
    const well = ring(s0, t0 + 0.8, s0 + 3.3, t1);
    if (!top) B.add(prism(ring(OW * 0.5, OW * 0.5, W - OW * 0.5, D - OW * 0.5), yS - SLAB, yS, [ring(c0s - 0.3, c0t - 0.3, c1s + 0.3, c1t + 0.3), well]), 'wood', L.palaceIn);
    else {
      B.add(prism(ring(0, 0, W, D), yS - SLAB, yS, [ring(c0s - 0.3, c0t - 0.3, c1s + 0.3, c1t + 0.3), well]), 'plaster', L.palace);
      // roof parapets: outer edge with merlons, courtyard edge plain
      for (const [a0, b0, a1, b1] of [[0, 0, W, 0], [W, 0, W, D], [W, D, 0, D], [0, D, 0, 0]]) {
        const pa = at(a0, b0), pb = at(a1, b1), dir = pb.clone().sub(pa), len = dir.length(); dir.normalize();
        const toIn = at(W / 2, D / 2).sub(pa.clone().lerp(pb, 0.5)).normalize();
        B.add(wallPanel(pa.clone().addScaledVector(toIn, 0.35), pb.clone().addScaledVector(toIn, 0.35), yS, 1.1, 0.7), 'plaster', L.palace);
        for (let q = 1.2; q < len - 0.6; q += 2.4) { const c = pa.clone().addScaledVector(dir, q).addScaledVector(toIn, 0.35); B.add(box(c.x, yS + 1.1 + 0.45, c.y, 1.0, 0.9, 0.7, -Math.atan2(dir.y, dir.x)), 'plaster', L.palace); }
      }
      for (const [a0, b0, a1, b1] of [[c0s, c0t, c1s, c0t], [c1s, c0t, c1s, c1t], [c1s, c1t, c0s, c1t], [c0s, c1t, c0s, c0t]]) B.add(wallPanel(at(a0, b0), at(a1, b1), yS, 1.0, 0.5), 'plaster', L.palace);
      // a chhatri (domed pavilion) over the stairwell head
      const cc = at(s0 + 1.6, (t0 + t1) / 2);
      for (const [ds, dt] of [[-1.9, -2.7], [1.9, -2.7], [-1.9, 2.7], [1.9, 2.7]]) { const p = at(s0 + 1.6 + ds, (t0 + t1) / 2 + dt); B.add(box(p.x, yS + 1.4, p.y, 0.45, 2.8, 0.45, -Math.atan2(f.u.y, f.u.x)), 'plaster', L.palace); }
      B.add(prism(ring(s0 - 0.6, t0 - 0.4, s0 + 3.8, t1 + 0.4), yS + 2.8, yS + 3.2), 'plaster', L.palace);
      B.add(dome(cc.x, yS + 3.2, cc.y, 2.1), 'plaster', L.palace);
      B.roof = { pos: at(W / 2 + 6, D / 2 - 9), y: yS };
    }
  }
  B.palace = { court: at(W / 2 + 7.25, D / 2), courtLook: f.u.clone().negate(), F0, hall: at(W - 3, D / 2), upper: at(r1s - 1.2, D / 2), y1: F0 + ST };
}

// ------------------------------------------------------------------ mosque: courtyard, prayer hall, domes, minarets
function mosque(B, poly, groundAt) {
  // poly corners: [NE, SE, SW, NW]
  const f = frame(poly[2], poly[1], poly[3]), W = f.W, D = f.D, at = f.at;
  let gmax = -1e9, gmin = 1e9; for (const p of poly) { gmax = Math.max(gmax, groundAt(p.x, p.y)); gmin = Math.min(gmin, groundAt(p.x, p.y)); }
  const F = gmax + 0.5, ring = (s0, t0, s1, t1) => [at(s0, t0), at(s1, t0), at(s1, t1), at(s0, t1)], rot = -Math.atan2(f.u.y, f.u.x);
  B.add(prism(ring(-0.3, -0.3, W + 0.3, D + 0.3), gmin - 2, F), 'paving', L.mosque);
  const wl = (s0, t0, s1, t1, h, t, ops, mat = 'plaster') => B.add(wallPanel(at(s0, t0), at(s1, t1), F, h, t, ops), mat, L.mosque);
  // enclosure: gate in the east wall
  wl(W - 0.3, 0, W - 0.3, D, 3.6, 0.6, [{ at: D / 2, w: 2.4, h: 3.0, sill: 0, arch: true }]);
  wl(0, 0.3, W, 0.3, 3.6, 0.6, []); wl(0, D - 0.3, W, D - 0.3, 3.6, 0.6, []);
  // prayer hall on the west (qibla) side
  const HD = 6.6, HH = 6.2;
  wl(0.35, 0, 0.35, D, HH, 0.7, []);
  wl(0, 0.3, HD, 0.3, HH, 0.6, []); wl(0, D - 0.3, HD, D - 0.3, HH, 0.6, []);
  wl(HD, 0, HD, D, HH, 0.8, [0.2, 0.5, 0.8].map((q) => ({ at: D * q, w: 2.6, h: 4.4, sill: 0, arch: true })));
  B.add(prism(ring(0, 0, HD + 0.4, D), F + HH, F + HH + 0.45), 'plaster', L.mosque);
  for (const q of [0.2, 0.5, 0.8]) {
    const c = at(HD / 2, D * q);
    B.add(frustum(c.x, c.y, F + HH + 0.45, F + HH + 1.3, 2.3, 2.3, 28), 'plaster', L.mosque);
    B.add(dome(c.x, F + HH + 1.3, c.y, q === 0.5 ? 2.5 : 2.1), 'plaster', L.mosque);
  }
  // mihrab niche (a recess drawn as a panel)
  { const c = at(0.75, D / 2); B.add(box(c.x, F + 1.8, c.y, 0.15, 3.2, 1.6, rot), 'basalt', L.mosque); }
  for (const t of [0.6, D - 0.6]) {
    const c = at(HD + 0.4, t);
    B.add(frustum(c.x, c.y, F, F + 11.5, 0.95, 0.75, 16), 'plaster', L.mosque);
    B.add(frustum(c.x, c.y, F + 11.5, F + 12.0, 1.05, 1.05, 16), 'plaster', L.mosque);
    B.add(dome(c.x, F + 12, c.y, 0.85, 14), 'plaster', L.mosque);
  }
  // ablution tank in the courtyard
  { const c = at((HD + W) / 2, D / 2); B.add(box(c.x, F + 0.25, c.y, 3.2, 0.5, 2.2, rot), 'basalt', L.mosque); }
  // steps up to the gate
  const foot = at(W + 0.3 + (F - gmin + 0.2) / 0.18 * 0.3, D / 2);
  B.add(stair(foot, f.u.clone().negate(), groundAt(foot.x, foot.y) - 0.2, F, 3, { base: gmin - 2 }).geo, 'paving', L.mosque);
  B.mosque = { pos: at((HD + W) / 2 + 1, D / 2 + 2.5), y: F };
}

export { L as LABELS };
