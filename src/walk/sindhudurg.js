// Sindhudurg for the first-person walk: Shivaji's island sea fort on Kurte island off Malvan (built 1664-1667).
// Built from the T2 trace: the wall line traced from John Watson's 1765 chart (+-30 m), the island coastline and
// 20 building footprints from OpenStreetMap, and the cavalier marked "a" on the chart. Everything else is assumed and
// labelled: the wall's height and thickness (30 ft and 12 ft from Wikipedia, applied all round), the bastions at the
// salients (sources count about 40), the gate's place and form (the real gate is a curved, concealed gomukhi gate),
// the houses' walls and roofs, the stairs, and the trees. The chart's block outlines (+-40 m, unconfirmed) are left out.
import * as THREE from 'three';
import { TRACE } from '../levels/sindhudurg.trace.js';
import { cannon, P, Builder, box, prism, frustum, stair, inside, distToPoly, offset, densify } from './kit.js';

const WALK = 9.1, WALL_T = 3.7, PARA_T = 0.8, PARA = WALK + 1.15, BASE = -2.5;
const SRC = "John Watson's 1765 chart of Sinderdroo, registered to OpenStreetMap (+-30 m)";

const L = {
  wall: { name: 'Rampart', ev: 'documented', basis: `Line traced from ${SRC}. Height 9.1 m and thickness 3.7 m (Wikipedia: 30 ft and 12 ft) are applied all round and assumed; the parapet is assumed.` },
  bastion: (i) => ({ name: `Bastion at salient ${i}`, ev: 'assumed', basis: 'Sources count about 40 bastions. One is placed at each outward corner of the traced wall line; size and form are assumed.' }),
  cavalier: { name: 'Cavalier and flag', ev: 'documented', basis: `Round mark lettered "a, Cavalier & Flag" on ${SRC}. Its height and form are assumed.` },
  gate: { name: 'Main gate (Mahadarwaja)', ev: 'assumed', basis: 'Sources describe a concealed, curved (gomukhi) gate at the north-east corner. No survey fixes it; this straight opening at the assumed place stands in for it.' },
  landing: { name: 'Landing rocks', ev: 'assumed', basis: 'Boats land at the gate from Malvan. The landing here is assumed.' },
  stairs: { name: 'Stair to the rampart', ev: 'assumed', basis: 'Ramps and stairs lead up to the walls; where they are and their form here are assumed.' },
  house: (i) => ({ name: 'House', ev: 'mapped', basis: `Footprint ${i} mapped in OpenStreetMap. Walls 3.2 m and a hipped clay-tile roof, as on Konkan houses, are assumed.` }),
  bigHouse: (i) => ({ name: 'Building', ev: 'mapped', basis: `Footprint ${i} mapped in OpenStreetMap. Its height and flat terrace roof are assumed; what it is is not recorded here.` }),
  innerWall: { name: 'Inner wall', ev: 'mapped', basis: 'Wall fragment mapped in OpenStreetMap; its height is assumed.' },
  lane: { name: 'Lane', ev: 'mapped', basis: 'Path mapped in OpenStreetMap; its width and surface are assumed.' },
  ground: { name: 'Island ground', ev: 'assumed', basis: 'Heights from a 30 m elevation model (Terrarium), flattened toward the sea; the island is low, a few metres above high tide.' },
  backdrop: { name: 'Malvan coast', ev: 'assumed', basis: 'Backdrop only, not mapped: the low wooded coast lies east across the channel.' },
};

function demGrid() {
  const H = TRACE.heights, b = Uint8Array.from(atob(H.data), (c) => c.charCodeAt(0));
  return { H, a: new Int16Array(b.buffer, 0, b.length >> 1) };
}

export function buildSindhudurg() {
  const B = new Builder();
  const all = [...TRACE.elements, ...TRACE.constructed], E = (id) => all.find((e) => e.id === id);
  const coast = E('coastline-1').path.map(P);
  const wallPath = densify(E('c-wall').path.map(P), 1.5);
  const corners = E('c-wall').path.map(P);
  const test = offset(wallPath, 3); const inSign = inside(coast, test[10].x, test[10].y) && inside(wallPath, test[10].x, test[10].y) ? 1 : -1;
  const inner = offset(wallPath, inSign * WALL_T), paraIn = offset(wallPath, inSign * PARA_T);

  const { H, a } = demGrid();
  const demRaw = (x, z) => {
    const fx = (x - H.x0) / H.stride, fy = (-z - H.y0) / H.stride;
    const i = Math.max(0, Math.min(H.nx - 2, Math.floor(fx))), j = Math.max(0, Math.min(H.ny - 2, Math.floor(fy)));
    const u = Math.min(1, Math.max(0, fx - i)), v = Math.min(1, Math.max(0, fy - j));
    const g = (ii, jj) => { const r = a[jj * H.nx + ii]; return r === -32768 ? 0 : r / 20; };
    return g(i, j) * (1 - u) * (1 - v) + g(i + 1, j) * u * (1 - v) + g(i, j + 1) * (1 - u) * v + g(i + 1, j + 1) * u * v;
  };
  const digs = [];
  const islandGround = (x, z) => 2.2 + Math.max(0, demRaw(x, z)) * 0.3;
  const groundAt = (x, z) => {
    let h;
    if (inside(coast, x, z)) h = islandGround(x, z) - Math.max(0, 6 - distToPoly(coast, x, z)) * 0.3;    // rocks shelve into the sea
    else { const d = distToPoly(coast, x, z); h = 0.4 - Math.min(d, 60) * 0.08 - 0.6; }
    for (const d of digs) if (inside(d.poly, x, z) || (d.pad && distToPoly(d.poly, x, z) < d.pad)) h = Math.min(h, d.h);
    return h;
  };

  // ------------------------------------------------------------------ bastions at the salients of the traced line
  const ctr = corners.reduce((s, p) => s.add(p), new THREE.Vector2()).divideScalar(corners.length);
  const bastions = [];
  for (let i = 0; i < corners.length; i++) {
    const p = corners[i], q0 = corners[(i - 1 + corners.length) % corners.length], q1 = corners[(i + 1) % corners.length];
    const d0 = p.clone().sub(q0).normalize(), d1 = q1.clone().sub(p).normalize(), turn = d0.x * d1.y - d0.y * d1.x;
    const mid = q0.clone().lerp(q1, 0.5);
    // outward corner: the corner sits farther from the fort's middle than the chord between its neighbours
    if (p.distanceTo(ctr) > mid.distanceTo(ctr) + 1 && Math.abs(turn) > 0.08) bastions.push({ c: p.clone(), r: 6.5, i: bastions.length + 1 });
  }
  const cav = E('plan-cavalier'); const cavB = { c: P(cav.at), r: 9, i: 0, cav: true };
  const inBastion = (p, m = 0.4) => bastions.some((b) => p.distanceTo(b.c) < b.r - m);

  // ------------------------------------------------------------------ gate
  const n = wallPath.length;
  const nearestK = (pt) => { let k = 0, best = 1e9; for (let i = 0; i < n; i++) { const d = wallPath[i].distanceTo(pt); if (d < best) { best = d; k = i; } } return k; };
  const gk = nearestK(P(E('c-gate').at)), gOn = wallPath[gk];
  const gT = wallPath[(gk + 1) % n].clone().sub(wallPath[(gk - 1 + n) % n]).normalize();
  const gIn = inner[gk].clone().sub(wallPath[gk]).normalize(), gOut = gIn.clone().negate();
  const gateFloor = islandGround(gOn.x, gOn.y) + 0.15, gateTop = gateFloor + 4.6;

  // ------------------------------------------------------------------ the wall ring, with rounded merlons
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n, o0 = wallPath[i], o1 = wallPath[j], i0 = inner[i], i1 = inner[j], p0 = paraIn[i], p1 = paraIn[j];
    const mid = o0.clone().lerp(o1, 0.5);
    const y0 = mid.distanceTo(gOn) < 2.4 ? gateTop : BASE;
    B.add(prism([o0, o1, i1, i0], y0, WALK), 'basalt', L.wall);
    if (!inBastion(mid)) {
      B.add(prism([o0, o1, p1, p0], WALK, PARA), 'basalt', L.wall);
      if (i % 2 === 0) merlon(B, o0.clone().lerp(p0, 0.5).lerp(o1.clone().lerp(p1, 0.5), 0.5), Math.atan2(o1.y - o0.y, o1.x - o0.x), L.wall);
    }
  }
  const tower = (b, top, lab) => {
    B.add(frustum(b.c.x, b.c.y, BASE, top + 0.05, b.r + 0.7, b.r, 40), 'basalt', lab);
    const segs = Math.max(16, Math.round(b.r * 4));
    for (let k = 0; k < segs; k++) {
      const a0 = (k / segs) * Math.PI * 2, a1 = ((k + 1) / segs) * Math.PI * 2, am = (a0 + a1) / 2;
      const q = (ang, r) => new THREE.Vector2(b.c.x + Math.cos(ang) * r, b.c.y + Math.sin(ang) * r);
      const pm = q(am, b.r - 0.4);
      if (inside(wallPath, pm.x, pm.y) && !b.cav) continue;        // open gorge on the fort side
      B.add(prism([q(a0, b.r), q(a1, b.r), q(a1, b.r - PARA_T), q(a0, b.r - PARA_T)], top + 0.05, top + 1.15), 'basalt', lab);
      if (k % 2 === 0) merlon(B, q(am, b.r - PARA_T / 2), am + Math.PI / 2, lab);
    }
  };
  for (const b of bastions) {
    tower(b, WALK, L.bastion(b.i));
    if (b.i % 4 === 1) { const out = b.c.clone().sub(ctr).normalize(), c = b.c.clone().addScaledVector(out, b.r - 2.6); cannon(B, c.x, WALK + 0.05, c.y, Math.atan2(out.y, out.x), 0.9); }
  }
  // the cavalier: a raised round platform, stepped up from the ground inside, with a flagstaff
  const cg = islandGround(cavB.c.x, cavB.c.y), cavTop = cg + 11.5;
  tower({ ...cavB }, cavTop, L.cavalier);
  {
    const pole = new THREE.CylinderGeometry(0.08, 0.12, 9, 8); pole.translate(cavB.c.x, cavTop + 4.5, cavB.c.y); B.add(pole, 'wood', L.cavalier, { collide: false });
    const dir = cavB.c.clone().sub(ctr).normalize().negate(), sd = new THREE.Vector2(-dir.y, dir.x);
    const foot = cavB.c.clone().addScaledVector(dir, cavB.r + (cavTop - cg) / 0.2 * 0.28 + 0.3).addScaledVector(sd, 0);
    const st = stair(foot, dir.clone().negate(), cg, cavTop, 2.4, { rise: 0.2, tread: 0.28, base: cg - 1 });
    B.add(st.geo, 'basalt', L.cavalier);
    B.cavalier = { pos: cavB.c.clone().addScaledVector(dir, -(cavB.r - 2.5)), y: cavTop, look: dir.clone() };
  }

  // ------------------------------------------------------------------ gate passage and landing
  {
    const ang = Math.atan2(gT.y, gT.x);
    const pf = gOn.clone().addScaledVector(gIn, WALL_T / 2);
    B.add(box(pf.x, gateFloor - 1.2, pf.y, 3.8, 2.4, WALL_T + 2.5, -Math.atan2(gIn.y, gIn.x) + Math.PI / 2), 'paving', L.gate);
    // flanking towers that hide the opening from the sea, as at the real gate
    for (const s of [-1, 1]) {
      const c = gOn.clone().addScaledVector(gT, s * 7.5).addScaledVector(gOut, 3);
      tower({ c, r: 5.5, i: -1 }, WALK, L.gate);
    }
    // arch frame and open doors
    const fa = gOn.clone().addScaledVector(gT, -2.4).addScaledVector(gOut, 0.3), fb = gOn.clone().addScaledVector(gT, 2.4).addScaledVector(gOut, 0.3);
    B.add(box((fa.x + fb.x) / 2, gateTop + 0.3, (fa.y + fb.y) / 2, 5.2, 0.6, 0.8, -ang), 'basalt', L.gate);
    for (const s of [-1, 1]) {
      const c = gOn.clone().addScaledVector(gT, s * 1.75).addScaledVector(gIn, 1.6);
      B.add(box(c.x, gateFloor + 2.2, c.y, 0.16, 4.4, 1.5, -Math.atan2(gIn.y, gIn.x)), 'wood', L.gate);
    }
    const lc = gOn.clone().addScaledVector(gOut, 5);
    B.add(box(lc.x, (gateFloor - 0.15 + BASE) / 2, lc.y, 10, gateFloor - 0.15 - BASE, 7, -ang), 'basalt', L.landing);
    const foot = gOn.clone().addScaledVector(gOut, 8.5 + (gateFloor + 0.3) / 0.18 * 0.3);
    B.add(stair(foot, gIn, -0.4, gateFloor - 0.15, 4, { base: BASE }).geo, 'basalt', L.landing);
    B.spawn = { pos: gOn.clone().addScaledVector(gOut, 6.5), y: gateFloor - 0.15, look: Math.atan2(gIn.y, gIn.x) };
    B.gateIn = { pos: gOn.clone().addScaledVector(gIn, WALL_T + 4), y: islandGround(gOn.x + gIn.x * (WALL_T + 4), gOn.y + gIn.y * (WALL_T + 4)) };
    if (B.gateIn.y > gateFloor + 0.3) B.add(stair(gOn.clone().addScaledVector(gIn, WALL_T + 0.6), gIn, gateFloor, B.gateIn.y, 3.6, { base: gateFloor - 1 }).geo, 'paving', L.gate);
    B.gateIn.y = Math.max(B.gateIn.y, gateFloor);
  }

  // ------------------------------------------------------------------ stairs up to the rampart
  const stairUp = (target) => {
    const order = [...Array(n).keys()].sort((u, v) => inner[u].distanceTo(target) - inner[v].distanceTo(target));
    const rise = 0.2, tread = 0.27;
    for (const k of order.slice(0, 200)) {
      const inw = inner[k].clone().sub(wallPath[k]).normalize(), dir = inw.clone().negate(), sd = new THREE.Vector2(-dir.y, dir.x);
      const top = inner[k].clone().addScaledVector(dir, 0.15);
      const gf0 = islandGround(top.x - dir.x * 12, top.y - dir.y * 12);
      const run = (WALK - gf0) / rise * tread, foot = top.clone().addScaledVector(dir, -run);
      let ok = true;
      for (let t = -2; t <= run - 0.3 && ok; t += 0.4) for (const l of [-1.5, 0, 1.5]) {
        const p = foot.clone().addScaledVector(dir, t).addScaledVector(sd, l);
        if (!inside(inner, p.x, p.y) || bastions.some((q) => p.distanceTo(q.c) < q.r + 1) || p.distanceTo(gOn) < 12) { ok = false; break; }
      }
      if (!ok) continue;
      const gf = islandGround(foot.x, foot.y);
      B.add(stair(foot, dir, gf, WALK, 2.2, { rise, tread, base: gf - 1.5 }).geo, 'basalt', L.stairs);
      const f0 = foot.clone().addScaledVector(dir, -1.5), f1 = top.clone();
      digs.push({ poly: [f0.clone().addScaledVector(sd, -1.6), f1.clone().addScaledVector(sd, -1.6), f1.clone().addScaledVector(sd, 1.6), f0.clone().addScaledVector(sd, 1.6)], h: gf - 0.03, pad: 0 });
      const t = wallPath[(k + 1) % n].clone().sub(wallPath[(k - 1 + n) % n]).normalize();
      return { pos: wallPath[k].clone().lerp(inner[k], 0.45), dir: t, seaward: inw.clone().negate() };
    }
    return null;
  };
  B.walkTop = stairUp(gOn.clone().addScaledVector(gT, -40).addScaledVector(gIn, 10));
  const sw = corners.reduce((m, p) => (p.x + p.y < m.x + m.y ? p : m), corners[0]);   // the south-west reach, open sea
  B.walkSea = stairUp(sw.clone().lerp(ctr, 0.15));
  stairUp(corners.reduce((m, p) => (p.y > m.y ? p : m), corners[0]).clone().lerp(ctr, 0.1));

  // ------------------------------------------------------------------ houses, buildings, inner walls, lanes
  const houses = [];
  all.filter((e) => e.kind === 'building' && e.id.startsWith('building-')).forEach((e, idx) => {
    const poly = e.poly.map(P); if (!inside(inner, poly[0].x, poly[0].y)) return;
    let g = 1e9, gmax = -1e9; for (const p of poly) { const h = islandGround(p.x, p.y); g = Math.min(g, h); gmax = Math.max(gmax, h); }
    const plinth = gmax + 0.45;
    B.add(prism(poly, g - 1, plinth), 'basalt', L.house(idx + 1));
    if (poly.length === 4) {
      B.add(prism(offset(poly, inside(poly, ...offset(poly, 0.3)[0].toArray()) ? 0.15 : -0.15), plinth, plinth + 3.2), 'plaster', L.house(idx + 1));
      B.add(hipRoof(poly, plinth + 3.2, 0.6), 'tile', L.house(idx + 1), { collide: true });
      doorAndWindows(B, poly, plinth, L.house(idx + 1));
    } else {
      B.add(prism(poly, plinth, plinth + 4.2), 'plaster', L.bigHouse(idx + 1));
      const inSgn = inside(poly, ...offset(poly, 0.5)[0].toArray()) ? 1 : -1;
      B.add(prism(poly, plinth + 4.2, plinth + 5.0, [offset(poly, inSgn * 0.35)]), 'plaster', L.bigHouse(idx + 1));
    }
    houses.push({ c: poly.reduce((s, p) => s.add(p), new THREE.Vector2()).divideScalar(poly.length), poly, y: plinth });
  });
  for (const id of ['wall-osm-inner', 'wall-osm-north']) {
    const path = densify(E(id).path.map(P), 1, false);
    for (let i = 0; i < path.length - 1; i++) {
      const a0 = path[i], a1 = path[i + 1], m = a0.clone().lerp(a1, 0.5), g = islandGround(m.x, m.y);
      B.add(box(m.x, g + 1.0, m.y, a0.distanceTo(a1) + 0.3, 2.6, 0.9, -Math.atan2(a1.y - a0.y, a1.x - a0.x)), 'basalt', L.innerWall);
    }
  }
  for (const id of ['road-25', 'road-26', 'road-27']) {
    const path = densify(E(id).path.map(P), 1.5, false);
    for (let i = 0; i < path.length - 1; i++) {
      const a0 = path[i], a1 = path[i + 1], m = a0.clone().lerp(a1, 0.5), g = islandGround(m.x, m.y);
      if (!inside(inner, m.x, m.y)) continue;
      B.add(box(m.x, g + 0.02, m.y, a0.distanceTo(a1) + 0.6, 0.12, 2.6, -Math.atan2(a1.y - a0.y, a1.x - a0.x)), 'paving', L.lane);
      const hd = houses.length ? Math.min(...houses.map((h) => h.c.distanceTo(m))) : 1e9;
      const clearOfHouses = !houses.some((h) => inside(offset(h.poly, inside(h.poly, ...offset(h.poly, 0.5)[0].toArray()) ? -1.5 : 1.5), m.x, m.y));
      const hc = houses.length ? houses.reduce((a, h) => a.add(h.c), new THREE.Vector2()).divideScalar(houses.length) : m;
      const score = m.distanceTo(hc);
      if (clearOfHouses && hd > 6 && (!B.lane || score < B.lane.score)) B.lane = { pos: m.clone(), dir: a1.clone().sub(a0).normalize(), score };
    }
  }

  // ------------------------------------------------------------------ terrain
  const [bx0, by0, bx1, by1] = TRACE.bounds, step = 2.5;
  const nx = Math.round((bx1 - bx0) / step) + 1, nz = Math.round((by1 - by0) / step) + 1;
  const tg = new THREE.PlaneGeometry(bx1 - bx0, by1 - by0, nx - 1, nz - 1); tg.rotateX(-Math.PI / 2);
  tg.translate((bx0 + bx1) / 2, 0, -(by0 + by1) / 2);
  const pos = tg.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), z = pos.getZ(i);
    const det = Math.sin(x * 0.9) * Math.sin(z * 0.73) * 0.1 + Math.sin(x * 0.23 + z * 0.31) * 0.2;
    pos.setY(i, inside(coast, x, z) ? groundAt(x, z) + det : Math.min(groundAt(x, z) + det * 2, -0.45));
  }
  tg.computeVertexNormals();
  B.add(tg, 'ground', L.ground);

  B.groundAt = groundAt; B.islandGround = islandGround; B.outline = coast; B.wallPath = wallPath; B.walkY = WALK;
  B.tanks = []; B.houses = houses;
  places(B);
  return B;
}

// Sindhudurg's merlons have rounded heads (the petal-like kangura seen along its walls): a block with a half-round cap
function merlon(B, c, ang, lab) {
  B.add(box(c.x, PARA + 0.35, c.y, 1.05, 0.7, PARA_T, -ang), 'basalt', lab);
  const cap = new THREE.CylinderGeometry(0.52, 0.52, PARA_T, 12, 1, false, 0, Math.PI);
  cap.rotateX(Math.PI / 2); cap.rotateZ(Math.PI / 2); cap.rotateY(-ang); cap.translate(c.x, PARA + 0.7, c.y);
  B.add(cap, 'basalt', lab);
}

// hipped roof over a four-cornered footprint: ridge along the long side, eaves overhanging by `over`
function hipRoof(poly, y, over) {
  const c = poly.reduce((s, p) => s.add(p), new THREE.Vector2()).divideScalar(4);
  const e0 = poly[1].clone().sub(poly[0]), e1 = poly[2].clone().sub(poly[1]);
  const long = e0.length() >= e1.length() ? e0 : e1, short = long === e0 ? e1 : e0;
  const u = long.clone().normalize(), v = short.clone().normalize(), L2 = long.length() / 2 + over, W2 = short.length() / 2 + over;
  const rise = Math.min(2.4, W2 * 0.75), half = Math.max(0, L2 - W2);
  const at = (a, b, h) => new THREE.Vector3(c.x + u.x * a + v.x * b, y + h, c.y + u.y * a + v.y * b);
  const A = at(-L2, -W2, 0), Bq = at(L2, -W2, 0), C = at(L2, W2, 0), D = at(-L2, W2, 0), R0 = at(-half, 0, rise), R1 = at(half, 0, rise);
  const tris = [[A, Bq, R1], [A, R1, R0], [Bq, C, R1], [C, D, R0], [C, R0, R1], [D, A, R0]];
  const pos = []; for (const t of tris) for (const p of t) pos.push(p.x, p.y, p.z);
  // also the underside, so the roof reads from beneath the eaves
  for (const t of tris) for (const p of [t[0], t[2], t[1]]) pos.push(p.x, p.y - 0.12, p.z);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  // make sure faces point up and out whatever the footprint's winding
  const n0 = new THREE.Vector3().subVectors(Bq, A).cross(new THREE.Vector3().subVectors(R1, A));
  if (n0.y < 0) { const p = g.attributes.position; for (let i = 0; i < p.count; i += 3) { const x = p.getX(i + 1), yy = p.getY(i + 1), z = p.getZ(i + 1); p.setXYZ(i + 1, p.getX(i + 2), p.getY(i + 2), p.getZ(i + 2)); p.setXYZ(i + 2, x, yy, z); } }
  g.computeVertexNormals();
  return g;
}

// a dark doorway and two small windows on the longest wall, as recessed panels
function doorAndWindows(B, poly, y, lab) {
  let k = 0, best = 0; for (let i = 0; i < 4; i++) { const d = poly[i].distanceTo(poly[(i + 1) % 4]); if (d > best) { best = d; k = i; } }
  const a = poly[k], b = poly[(k + 1) % 4], t = b.clone().sub(a).normalize(), c = poly.reduce((s, p) => s.add(p), new THREE.Vector2()).divideScalar(4);
  const m = a.clone().lerp(b, 0.5), out = m.clone().sub(c).normalize();
  const ang = Math.atan2(t.y, t.x);
  const at = (s, h, w, hh) => { const p = m.clone().addScaledVector(t, s).addScaledVector(out, 0.17); B.add(box(p.x, y + h, p.y, w, hh, 0.06, -ang), 'wood', lab, { collide: false }); };
  at(0, 1.0, 1.0, 2.0);
  if (best > 6) { at(-best * 0.3, 1.6, 0.8, 0.9); at(best * 0.3, 1.6, 0.8, 0.9); }
}

const yawTo = (dx, dz) => Math.atan2(-dx, -dz);
function places(B) {
  const s = B.spawn, d = new THREE.Vector2(Math.cos(s.look), Math.sin(s.look)), P = [];
  P.push({ name: 'Landing, outside the main gate', at: [s.pos.x, s.y, s.pos.y], yaw: yawTo(d.x, d.y) });
  P.push({ name: 'Inside the main gate', at: [B.gateIn.pos.x, B.gateIn.y, B.gateIn.pos.y], yaw: yawTo(d.x, d.y) });
  if (B.walkTop) P.push({ name: 'On the rampart, east side', at: [B.walkTop.pos.x, WALK, B.walkTop.pos.y], yaw: yawTo(B.walkTop.dir.x, B.walkTop.dir.y) });
  if (B.walkSea) P.push({ name: 'On the rampart, far side', at: [B.walkSea.pos.x, WALK, B.walkSea.pos.y], yaw: yawTo(B.walkSea.seaward.x, B.walkSea.seaward.y) });
  P.push({ name: 'Top of the cavalier', at: [B.cavalier.pos.x, B.cavalier.y, B.cavalier.pos.y], yaw: yawTo(B.cavalier.look.x, B.cavalier.look.y) });
  // the mapped lane through the middle of the fort, at the point nearest the houses, looking along it
  if (B.lane) P.push({ name: 'On the lane among the houses', at: [B.lane.pos.x, B.islandGround(B.lane.pos.x, B.lane.pos.y) + 0.15, B.lane.pos.y], yaw: yawTo(B.lane.dir.x, B.lane.dir.y) });
  B.places = P;
  B.torches = [[s.pos.x + 2.6, s.y, s.pos.y], [B.gateIn.pos.x + 2.2, B.gateIn.y, B.gateIn.pos.y]];
  if (B.walkTop) B.torches.push([B.walkTop.pos.x + 1.4, WALK, B.walkTop.pos.y + 1.4]);
  for (const h of B.houses.slice(0, 2)) B.torches.push([h.c.x + 5, B.islandGround(h.c.x + 5, h.c.y), h.c.y]);
}

export const META = {
  id: 'sindhudurg', name: 'Sindhudurg', sub: 'Island sea fort, Malvan · prototype',
  lede: "Shivaji's sea fort on Kurte island, built from the 1765 chart and today's map",
  intro: 'You land at the main gate from Malvan. Go in, climb the ramparts, stand on the cavalier and walk among the houses that still stand inside the walls.',
  placesHint: 'Jump to the gate, the ramparts, the cavalier or the houses',
  legendPlain: "position from the 1765 chart or OpenStreetMap",
  note: "This walk mixes periods: the wall line comes from John Watson's 1765 chart and the houses from today's OpenStreetMap. The walls still stand, and people still live in the houses inside them. The wall's height, the bastions, the gate's form, the roofs and the stairs are assumed; turn on Evidence to see which.",
  scans: { basalt: 'laterite' },   // photos (Commons, 2010s): the walls are rough rubble on red laterite rock, not coursed blocks
  search: "Sindhudurg first-person walk: a photoreal prototype of Shivaji's island sea fort off Malvan for forts.world, with ramparts, bastions, the main gate, the cavalier and the village inside the walls, and an evidence view of what is mapped and what is assumed.",
  fly: { yaw: -Math.PI / 2, back: 450, up: 80 },   // from the sea, with the Malvan shore behind as in the photos
  hills: { openTo: Math.PI * 0.95 },
  plants: { shrubs: 1100, trees: 60, palms: 260 },
};
export { L as LABELS };
export const buildFort = buildSindhudurg;
