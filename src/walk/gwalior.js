// Gwalior Fort for the first-person walk: the sandstone plateau fort above Gwalior, with its chain of gates on the
// north-east ramp, the palaces at the north end (Man Mandir with its glazed tiles and round towers) and Teli ka Mandir.
// Built from the T2 trace: the plateau outline, the scarp wall line, roads, tanks and named buildings from OpenStreetMap;
// the gates and the six palace footprints read from the 1908 Gwalior State Gazetteer plan (+-80 m and +-60 m); the ground from a 13 m elevation
// model. Assumed and labelled: every height, the gates' and towers' form, the palaces' detail, Teli ka Mandir's base.
import * as THREE from 'three';
import { TRACE } from '../levels/gwalior.trace.js';
import { P, Builder, box, prism, frustum, dome, inside, distToPoly, offset, densify } from './kit.js';

const SRC = 'the 1908 Gwalior State Gazetteer plan of the fort, registered to OpenStreetMap';
const L = {
  scarp: { name: 'Scarp wall', ev: 'mapped', basis: 'Line mapped in OpenStreetMap along the cliff edge. Its height (about 5 m above the ground behind it) and the merlons are assumed.' },
  wall: { name: 'Wall', ev: 'mapped', basis: 'Mapped in OpenStreetMap; height assumed.' },
  gate: (nm) => ({ name: nm, ev: 'documented', basis: `Position from ${SRC} (+-80 m), moved onto the mapped road. Its towers, arch and height are assumed.` }),
  hathiya: { name: 'Hathiya Pol (Elephant Gate)', ev: 'documented', basis: `Position from ${SRC}; the two towers are placed from the trace (10 m assumed). The arch and detail are assumed.` },
  road: { name: 'Road up to the fort', ev: 'mapped', basis: 'Mapped in OpenStreetMap; width and paving assumed.' },
  palace: (nm, h) => ({ name: nm, ev: 'documented', basis: `Footprint from ${SRC} (+-60 m). Height ${h} m and the facades are assumed.` }),
  manMandir: { name: 'Man Mandir (palace of Man Singh Tomar, about 1486-1516)', ev: 'documented', basis: `Footprint from ${SRC} (+-60 m). Its round towers with domed kiosks and the bands of glazed tile are known from photographs; their number, size and the 15 m height here are assumed.` },
  teli: { name: 'Teli ka Mandir (8th-9th century)', ev: 'assumed', basis: 'Position from the OpenStreetMap node. Wikipedia: a masonry tower about 25 m high with a barrel-vaulted roof. The 18 x 12 m base and its orientation are assumed.' },
  tank: (nm) => ({ name: nm || 'Tank', ev: 'mapped', basis: 'Outline mapped in OpenStreetMap; depth and steps assumed.' }),
  building: (nm) => ({ name: nm || 'Building', ev: 'mapped', basis: 'Footprint mapped in OpenStreetMap; height and form assumed.' }),
  chhatri: { name: 'Bheem Singh Rana ki Chhatri', ev: 'mapped', basis: 'Footprint mapped in OpenStreetMap. The domed pavilion form and height are assumed.' },
  ground: { name: 'Plateau and slopes', ev: 'documented', basis: 'Heights from a 13 m elevation model in the trace; cliffs are softer here than in life because the model is coarse.' },
  plain: { name: 'City plain', ev: 'assumed', basis: 'Backdrop only: the city of Gwalior lies on the plain below; it is not modelled.' },
};

// smooth value noise for small ground relief (a sine pattern read as a grid from the air)
function vhash(i, j) { let h = (i * 374761393 + j * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
function vnoise(x, z) {
  const i = Math.floor(x), j = Math.floor(z), fx = x - i, fz = z - j, u = fx * fx * (3 - 2 * fx), v = fz * fz * (3 - 2 * fz);
  const a = vhash(i, j), b = vhash(i + 1, j), c = vhash(i, j + 1), d = vhash(i + 1, j + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

export function buildGwalior() {
  const B = new Builder();
  const all = [...TRACE.elements, ...TRACE.constructed], E = (id) => all.find((e) => e.id === id);
  const outline = E('outline').poly.map(P);
  const H = TRACE.heights, raw = Uint8Array.from(atob(H.data), (c) => c.charCodeAt(0)), a = new Int16Array(raw.buffer, 0, raw.length >> 1);
  const BASEH = H.stats.min;
  const dem = (x, z) => {
    const fx = (x - H.x0) / H.stride, fy = (-z - H.y0) / H.stride;
    const i = Math.max(0, Math.min(H.nx - 2, Math.floor(fx))), j = Math.max(0, Math.min(H.ny - 2, Math.floor(fy)));
    const u = Math.min(1, Math.max(0, fx - i)), v = Math.min(1, Math.max(0, fy - j));
    const g = (ii, jj) => { const r = a[jj * H.nx + ii]; return r === -32768 ? BASEH : r / 20; };
    return g(i, j) * (1 - u) * (1 - v) + g(i + 1, j) * u * (1 - v) + g(i, j + 1) * (1 - u) * v + g(i + 1, j + 1) * u * v - BASEH;
  };
  const flats = [];                       // [{poly, h}] ground levelled to h inside poly (building pads, road bed)
  // roads are cut into the slope: within a few metres of a mapped road the ground drops to the road's own level
  const cuts = [];
  const roadCut = (x, z, h) => {
    for (const c of cuts) {
      for (let i = 0; i < c.path.length - 1; i++) {
        const a0 = c.path[i], a1 = c.path[i + 1], abx = a1.x - a0.x, abz = a1.y - a0.y, L2 = abx * abx + abz * abz || 1e-9;
        let t = ((x - a0.x) * abx + (z - a0.y) * abz) / L2; t = Math.max(0, Math.min(1, t));
        const qx = a0.x + abx * t, qz = a0.y + abz * t, d = Math.hypot(x - qx, z - qz);
        if (d > c.w / 2 + 14) continue;
        const y = dem(qx, qz) - 0.08, k = d < c.w / 2 + 4 ? 0 : (d - c.w / 2 - 4) / 10;
        if (k <= 0) return y;                                // on the road bed itself the ground is the road's level
        h = Math.min(h, y + (Math.max(h, y) - y) * k);
      }
    }
    return h;
  };
  const groundAt = (x, z) => { let h = dem(x, z); for (const f of flats) if (inside(f.poly, x, z)) h = f.h; return roadCut(x, z, h); };

  // ------------------------------------------------------------------ the road up, and the gate chain on it
  const road = E('road-16').path.map(P);
  B.roadDense = densify(road, 1, false);
  const roadBed = (path, w, lab) => {
    for (let i = 0; i < path.length - 1; i++) {
      const a0 = path[i], a1 = path[i + 1], len = a0.distanceTo(a1), dir = a1.clone().sub(a0).normalize();
      const steps = Math.max(1, Math.ceil(len / 2));
      for (let k = 0; k < steps; k++) {
        const p0 = a0.clone().addScaledVector(dir, (k / steps) * len), p1 = a0.clone().addScaledVector(dir, ((k + 1) / steps) * len), m = p0.clone().lerp(p1, 0.5);
        const y0 = dem(p0.x, p0.y), y1 = dem(p1.x, p1.y), ym = (y0 + y1) / 2;
        const g = box(m.x, ym - 0.6, m.y, len / steps + 0.3, 1.3, w, -Math.atan2(dir.y, dir.x));
        // tilt the slab to the slope so the walker climbs a ramp, not a stair of boxes
        const pos = g.attributes.position, c = new THREE.Vector3(m.x, ym - 0.6, m.y);
        for (let q = 0; q < pos.count; q++) { const vx = pos.getX(q) - m.x, vz = pos.getZ(q) - m.y, t = (vx * dir.x + vz * dir.y) / (len / steps); pos.setY(q, pos.getY(q) + t * (y1 - y0)); }
        B.add(g, 'paving', lab);
      }
    }
  };
  roadBed(road, 6, L.road); cuts.push({ path: road, w: 6 });
  // the other mapped roads stay as cuts in the ground only; their slabs crossed the gate road at the wrong level
  for (const id of ['road-10', 'road-1443']) cuts.push({ path: E(id).path.map(P), w: 4.5 });
  const snapToRoad = (pt) => {
    let best = null, bd = 1e9;
    for (let i = 0; i < road.length - 1; i++) {
      const a0 = road[i], a1 = road[i + 1], ab = a1.clone().sub(a0), t = Math.max(0, Math.min(1, pt.clone().sub(a0).dot(ab) / ab.lengthSq())), q = a0.clone().addScaledVector(ab, t);
      const d = q.distanceTo(pt); if (d < bd) { bd = d; best = { p: q, dir: ab.normalize(), i }; }
    }
    return best;
  };
  const gates = [];
  for (const e of all.filter((g) => g.kind === 'gate')) {
    const s = snapToRoad(P(e.at)); if (!s || s.p.distanceTo(P(e.at)) > 90) continue;   // only the gates on the north-east ramp
    const nm = e.name.split(' (')[0].split(' ·')[0];
    const lab = e.id === 'plan-gate-6' ? L.hathiya : L.gate(nm);
    const y = dem(s.p.x, s.p.y), side = new THREE.Vector2(-s.dir.y, s.dir.x), ang = Math.atan2(s.dir.y, s.dir.x);
    const big = e.id === 'plan-gate-6' || e.id === 'plan-gate-1';
    const th = big ? 14 : 10.5, tr = big ? 4.2 : 3.4, gap = 3.6 + tr;
    for (const sd of [-1, 1]) {
      const c = s.p.clone().addScaledVector(side, sd * gap);
      B.add(frustum(c.x, c.y, y - 3, y + th, tr + 0.4, tr, 28), 'sandstone', lab);
      B.add(frustum(c.x, c.y, y + th, y + th + 0.5, tr + 0.25, tr + 0.25, 28), 'sandstone', lab);
      if (big) { B.add(dome(c.x, y + th + 0.5, c.y, tr * 0.75, 20), 'sandstone', lab); }
      // wall stubs running back from the towers
      const w0 = c.clone().addScaledVector(side, sd * tr), w1 = w0.clone().addScaledVector(side, sd * 9);
      const wm = w0.clone().lerp(w1, 0.5);
      B.add(box(wm.x, y + (th - 2) / 2 - 1, wm.y, 1.8, th, 9, -ang), 'sandstone', lab);
    }
    // the gateway block over the road, with its passage cut through as two piers and a lintel band
    const span = 2 * gap - 2 * tr;
    for (const sd of [-1, 1]) { const c = s.p.clone().addScaledVector(side, sd * (span / 2 - 0.6)); B.add(box(c.x, y + 3.2, c.y, 6, 6.8, 1.2, -ang + Math.PI / 2), 'sandstone', lab); }
    B.add(box(s.p.x, y + 6.6 + (th - 7.4) / 2, s.p.y, 6, th - 7.2, span, -ang), 'sandstone', lab);
    if (big && e.id === 'plan-gate-6') {
      // Hathiya Pol: a band of glazed tile over the arch, as on the Man Mandir front it adjoins
      B.add(box(s.p.x - s.dir.x * 3.05, y + th - 2.2, s.p.y - s.dir.y * 3.05, 0.1, 1.2, span - 0.4, -ang), 'tilework', lab, { collide: false });
    }
    gates.push({ id: e.id, name: nm, p: s.p, dir: s.dir, y, i: s.i });
  }
  gates.sort((g1, g2) => g1.i - g2.i);

  // ------------------------------------------------------------------ scarp wall and other walls
  const crenel = (path, h, lab, step = 2.6) => {
    for (let i = 0; i < path.length - 1; i++) {
      const a0 = path[i], a1 = path[i + 1], len = a0.distanceTo(a1); if (len < 0.2) continue;
      const dir = a1.clone().sub(a0).normalize(), ang = Math.atan2(dir.y, dir.x), n = Math.max(1, Math.ceil(len / 6));
      for (let k = 0; k < n; k++) {
        const p0 = a0.clone().addScaledVector(dir, (k / n) * len), p1 = a0.clone().addScaledVector(dir, ((k + 1) / n) * len), m = p0.clone().lerp(p1, 0.5);
        const g = Math.min(dem(p0.x, p0.y), dem(p1.x, p1.y), dem(m.x, m.y));
        const seg = len / n;
        B.add(box(m.x, g + (h - 3) / 2, m.y, seg + 0.25, h + 3, 1.4, -ang), 'sandstone', lab);
        for (let t = step / 2; t < seg; t += step) { const q = p0.clone().addScaledVector(dir, t); B.add(box(q.x, g + h + 0.45, q.y, 1.1, 0.9, 1.4, -ang), 'sandstone', lab); }
      }
    }
  };
  crenel(E('wall-1549').path.map(P), 4.5, L.scarp, 2.8);
  for (const id of ['wall-1500', 'wall-1501', 'wall-1550', 'wall-1551', 'wall-1555']) crenel(E(id).path.map(P), 3, L.wall);

  // ------------------------------------------------------------------ palaces
  const palaceIds = ['A', 'B', 'C', 'D', 'F'];
  for (const k of palaceIds) {
    const e = E(`c-palace-${k}`), poly = e.poly.map(P), h = e.h?.v || 12, nm = e.name.split(' ·')[0];
    let g = 1e9; for (const p of poly) g = Math.min(g, dem(p.x, p.y));
    flats.push({ poly: offset(poly, inside(poly, ...offset(poly, 1)[0].toArray()) ? -2 : 2), h: g });
    palaceBlock(B, poly, g, h, L.palace(nm, h));
    (B.blocks ||= []).push(poly);
  }
  const mm = E('c-palace-E').poly.map(P);
  let gm = 1e9; for (const p of mm) gm = Math.min(gm, dem(p.x, p.y));
  flats.push({ poly: offset(mm, inside(mm, ...offset(mm, 1)[0].toArray()) ? -3 : 3), h: gm });
  const manFront = manMandir(B, mm, gm, 15, L.manMandir, road);
  B.blocks.push(mm);

  // ------------------------------------------------------------------ Teli ka Mandir
  {
    const e = E('c-teli'), c = P(e.at), g = dem(c.x, c.y), W = e.w || 18, D = e.d || 12;
    flats.push({ poly: [new THREE.Vector2(c.x - W / 2 - 4, c.y - D / 2 - 4), new THREE.Vector2(c.x + W / 2 + 4, c.y - D / 2 - 4), new THREE.Vector2(c.x + W / 2 + 4, c.y + D / 2 + 4), new THREE.Vector2(c.x - W / 2 - 4, c.y + D / 2 + 4)], h: g });
    B.add(box(c.x, g + 0.6, c.y, W + 3, 1.2, D + 3), 'sandstone', L.teli);                     // platform
    B.add(box(c.x, g + 1.2 + 4, c.y, W, 8, D), 'sandstone', L.teli);                           // the sanctum's walls
    for (let k = 0; k < 7; k++) {                                                              // stepped, tapering tower
      const s = 1 - k * 0.045; B.add(box(c.x, g + 9.2 + k * 2 + 1, c.y, W * s, 2, D * s * 0.92), 'sandstone', L.teli);
      B.add(box(c.x, g + 9.2 + k * 2 + 1.95, c.y, W * s + 0.5, 0.25, D * s * 0.92 + 0.5), 'sandstone', L.teli);
    }
    const vault = new THREE.CylinderGeometry(D * 0.34, D * 0.34, W * 0.62, 20, 1, false, 0, Math.PI);
    vault.rotateZ(Math.PI / 2); vault.translate(c.x, g + 23.2, c.y);   // half-round barrel along the long side, curve up
    B.add(vault, 'sandstone', L.teli);
    // the door: a tall recess on the east face
    B.add(box(c.x + W / 2 + 0.05, g + 5.2, c.y, 0.2, 7, 3.2), 'wood', L.teli, { collide: false });
    B.teli = { pos: new THREE.Vector2(c.x + W / 2 + 22, c.y + 6), y: g, look: new THREE.Vector2(-1, -0.25).normalize() };
  }

  // ------------------------------------------------------------------ tanks
  B.tanks = [];
  for (const id of ['water-1482', 'water-1528', 'water-1530', 'water-1531', 'water-1532']) {
    const e = E(id); const poly = (e.poly || e.path).map(P);
    let rim = 1e9; for (const p of poly) rim = Math.min(rim, dem(p.x, p.y));
    const inw = inside(poly, ...offset(poly, 1)[0].toArray()) ? 1 : -1;
    B.add(prism(offset(poly, -inw * 1.2), rim - 8, rim + 0.25, [poly]), 'sandstone', L.tank(e.name));
    flats.push({ poly, h: rim - 6 });
    B.tanks.push({ poly: offset(poly, inw * 0.1), y: rim - 1.6, rim, c: poly.reduce((s, p) => s.add(p), new THREE.Vector2()).divideScalar(poly.length), name: e.name });
    B.add(prism(poly, rim - 8, rim - 1.65), 'sandstone', L.tank(e.name));
  }

  // ------------------------------------------------------------------ other mapped buildings
  for (const e of all.filter((b) => b.kind === 'building' && b.id.startsWith('building-'))) {
    const poly = (e.poly || e.path).map(P); let g = 1e9; for (const p of poly) g = Math.min(g, dem(p.x, p.y));
    if (e.id === 'building-1554') {                       // the chhatri: a platform, four piers and a dome
      const c = poly.reduce((s, p) => s.add(p), new THREE.Vector2()).divideScalar(poly.length);
      B.add(prism(poly, g - 1, g + 1.2), 'sandstone', L.chhatri);
      const r = Math.min(...poly.map((p) => p.distanceTo(c))) * 0.6;
      for (const [dx, dz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) B.add(box(c.x + dx * r * 0.7, g + 3.2, c.y + dz * r * 0.7, 0.7, 4, 0.7), 'sandstone', L.chhatri);
      B.add(box(c.x, g + 5.4, c.y, r * 1.9, 0.5, r * 1.9), 'sandstone', L.chhatri);
      B.add(dome(c.x, g + 5.65, c.y, r * 0.85, 20), 'sandstone', L.chhatri);
      continue;
    }
    if (e.name && /Bawadi/.test(e.name)) { B.add(prism(poly, g - 6, g + 0.8), 'sandstone', L.building(e.name)); continue; }
    B.add(prism(poly, g - 1, g + 6), 'sandstone', L.building(e.name));
    (B.blocks ||= []).push(poly);
  }

  // ------------------------------------------------------------------ terrain: the plateau, its slopes and a plain round it
  const ext = outline.reduce((m, p) => [Math.min(m[0], p.x), Math.min(m[1], p.y), Math.max(m[2], p.x), Math.max(m[3], p.y)], [1e9, 1e9, -1e9, -1e9]);
  const pad = 260, x0 = ext[0] - pad, z0 = ext[1] - pad, x1 = ext[2] + pad, z1 = ext[3] + pad, step = 5;
  const nx = Math.round((x1 - x0) / step) + 1, nz = Math.round((z1 - z0) / step) + 1;
  const tg = new THREE.PlaneGeometry(x1 - x0, z1 - z0, nx - 1, nz - 1); tg.rotateX(-Math.PI / 2); tg.translate((x0 + x1) / 2, 0, (z0 + z1) / 2);
  const pos = tg.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), z = pos.getZ(i);
    const det = (vnoise(x * 0.11, z * 0.11) - 0.5) * 0.5 + (vnoise(x * 0.031 + 17, z * 0.031 - 5) - 0.5) * 0.9;   // irregular, not a sine grid
    pos.setY(i, groundAt(x, z) + det);
  }
  tg.computeVertexNormals();
  B.add(tg, 'ground', L.ground);
  const plain = new THREE.PlaneGeometry(9000, 9000); plain.rotateX(-Math.PI / 2); plain.translate((x0 + x1) / 2, -1.5, (z0 + z1) / 2);
  B.add(plain, 'ground', L.plain, { collide: false });

  B.terrainBounds = [x0, z0, x1, z1]; B.groundAt = groundAt; B.islandGround = groundAt; B.outline = outline; B.wallPath = E('wall-1549').path.map(P); B.walkY = null;
  places(B, gates, manFront);
  return B;
}

// a palace block: a plinth, walls with a cornice and parapet, rows of arched window recesses, corner kiosks
function palaceBlock(B, poly, g, h, lab) {
  B.add(prism(poly, g - 2, g + 1), 'sandstone', lab);
  B.add(prism(poly, g + 1, g + h), 'sandstone', lab);
  const inw = inside(poly, ...offset(poly, 0.5)[0].toArray()) ? 1 : -1;
  B.add(prism(offset(poly, -inw * 0.35), g + h, g + h + 0.4), 'sandstone', lab);
  B.add(prism(poly, g + h + 0.4, g + h + 1.4, [offset(poly, inw * 0.5)]), 'sandstone', lab);
  facadeRecesses(B, poly, g + 1, h - 1, lab);
}
function facadeRecesses(B, poly, y0, h, lab) {
  const c = poly.reduce((s, p) => s.add(p), new THREE.Vector2()).divideScalar(poly.length);
  const floors = Math.max(1, Math.round(h / 4.2));
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i], b = poly[(i + 1) % poly.length], len = a.distanceTo(b), t = b.clone().sub(a).normalize();
    const out = a.clone().lerp(b, 0.5).sub(c); const nrm = new THREE.Vector2(-t.y, t.x); if (nrm.dot(out) < 0) nrm.negate();
    const n = Math.floor(len / 5.5), ang = Math.atan2(t.y, t.x);
    for (let f = 0; f < floors; f++) for (let k = 1; k < n; k++) {
      const p = a.clone().addScaledVector(t, (k / n) * len).addScaledVector(nrm, 0.04);
      B.add(box(p.x, y0 + f * 4.2 + 2.1, p.y, 1.5, 2.4, 0.08, -ang), 'wood', lab, { collide: false });
    }
  }
}

// Man Mandir: a long front on the cliff side broken by round towers with domed kiosks, bands of glazed tile between
function manMandir(B, poly, g, h, lab, road) {
  palaceBlock(B, poly, g, h, lab);
  // the long side nearest the road is the famous east front
  let best = 0, bd = 1e9;
  for (let i = 0; i < 4; i++) { const m = poly[i].clone().lerp(poly[(i + 1) % 4], 0.5); const d = Math.min(...road.map((q) => q.distanceTo(m))); const len = poly[i].distanceTo(poly[(i + 1) % 4]); if (len > 60 && d < bd) { bd = d; best = i; } }
  const a = poly[best], b = poly[(best + 1) % 4], len = a.distanceTo(b), t = b.clone().sub(a).normalize();
  const c = poly.reduce((s, p) => s.add(p), new THREE.Vector2()).divideScalar(4), mid = a.clone().lerp(b, 0.5);
  const out = new THREE.Vector2(-t.y, t.x); if (out.dot(mid.clone().sub(c)) < 0) out.negate();
  const nT = 6, r = 3.2, ang = Math.atan2(t.y, t.x);
  for (let k = 0; k < nT; k++) {
    const p = a.clone().addScaledVector(t, ((k + 0.5) / nT) * len).addScaledVector(out, r * 0.55);
    B.add(frustum(p.x, p.y, g - 2, g + h + 2.2, r + 0.2, r, 28), 'sandstone', lab);
    // kiosk: a ring of eight posts, a drum and a dome
    for (let q = 0; q < 8; q++) { const aa = (q / 8) * Math.PI * 2; B.add(box(p.x + Math.cos(aa) * (r - 0.5), g + h + 3.4, p.y + Math.sin(aa) * (r - 0.5), 0.35, 2.4, 0.35), 'sandstone', lab); }
    B.add(frustum(p.x, p.y, g + h + 4.6, g + h + 5.1, r - 0.1, r - 0.1, 24), 'sandstone', lab);
    B.add(dome(p.x, g + h + 5.1, p.y, r - 0.4, 20), 'sandstone', lab);
    // glazed bands round the tower
    for (const yb of [g + h - 4.5, g + h - 1.2]) B.add(frustum(p.x, p.y, yb, yb + 1.1, r + 0.07, r + 0.04, 28), 'tilework', lab, { collide: false });
  }
  // tile panels on the wall between the towers
  for (let k = 0; k < nT - 1; k++) {
    const p = a.clone().addScaledVector(t, ((k + 1) / nT) * len).addScaledVector(out, 0.05);
    for (const yb of [g + h - 4.5, g + h - 1.2]) B.add(box(p.x, yb + 0.55, p.y, len / nT - r * 2 - 0.6, 1.1, 0.08, -ang), 'tilework', lab, { collide: false });
  }
  return { pos: mid.clone().addScaledVector(out, 40), y: 0, look: out.clone().negate() };
}

const yawTo = (dx, dz) => Math.atan2(-dx, -dz);
function places(B, gates, manFront) {
  const P2 = [];
  const first = gates[0], last = gates[gates.length - 1];
  const clear = (p) => !B.blocks.some((poly) => inside(offset(poly, inside(poly, ...offset(poly, 1)[0].toArray()) ? -4 : 4), p.x, p.y));
  if (first) {
    // which way along the road is uphill at this gate
    const upDir = B.groundAt(first.p.x + first.dir.x * 15, first.p.y + first.dir.y * 15) > B.groundAt(first.p.x - first.dir.x * 15, first.p.y - first.dir.y * 15) ? first.dir.clone() : first.dir.clone().negate();
    let p = null; for (let d = 18; d < 200 && !p; d += 6) { const q = first.p.clone().addScaledVector(upDir, -d); if (clear(q)) p = q; }
    p ||= first.p.clone().addScaledVector(upDir, -18);
    P2.push({ name: `Below the ${first.name}`, at: [p.x, B.groundAt(p.x, p.y) + 0.2, p.y], yaw: yawTo(upDir.x, upDir.y) });
  }
  const hp = gates.find((gt) => gt.id === 'plan-gate-6');
  // a point some metres downhill of a gate along the road itself, looking up the road at the gate
  const below = (gt, d) => {
    const R = B.roadDense; let k = 0, bd = 1e9; R.forEach((q, i) => { const dd = q.distanceTo(gt.p); if (dd < bd) { bd = dd; k = i; } });
    const dn = B.groundAt(R[Math.max(0, k - 5)].x, R[Math.max(0, k - 5)].y) < B.groundAt(R[Math.min(R.length - 1, k + 5)].x, R[Math.min(R.length - 1, k + 5)].y) ? -1 : 1;
    const j = Math.max(0, Math.min(R.length - 1, k + dn * d)), p = R[j].clone(), to = gt.p.clone().sub(p).normalize();
    return { p, to };
  };
  if (hp) { const { p, to } = below(hp, 22); P2.push({ name: 'Before Hathiya Pol', at: [p.x, B.groundAt(p.x, p.y) + 0.2, p.y], yaw: yawTo(to.x, to.y) }); }
  { const p = manFront.pos; P2.push({ name: 'Facing the Man Mandir front', at: [p.x, B.groundAt(p.x, p.y) + 0.2, p.y], yaw: yawTo(manFront.look.x, manFront.look.y) }); }
  { const p = B.teli.pos; P2.push({ name: 'Teli ka Mandir', at: [p.x, B.groundAt(p.x, p.y) + 0.2, p.y], yaw: yawTo(B.teli.look.x, B.teli.look.y) }); }
  const jk = B.tanks.find((t) => t.name === 'Johar Kund');
  if (jk) { const p0 = jk.poly[0], dir = jk.c.clone().sub(p0).normalize(), p = p0.clone().addScaledVector(dir, -4); P2.push({ name: 'Johar Kund', at: [p.x, B.groundAt(p.x, p.y) + 0.2, p.y], yaw: yawTo(dir.x, dir.y) }); }
  B.places = P2;
  const s = P2[0];
  B.spawn = { pos: new THREE.Vector2(s.at[0], s.at[2]), y: s.at[1], look: 0 };
  B.torches = gates.slice(0, 4).map((gt) => { const sd = new THREE.Vector2(-gt.dir.y, gt.dir.x), p = gt.p.clone().addScaledVector(gt.dir, -5).addScaledVector(sd, 4); return [p.x, B.groundAt(p.x, p.y), p.y]; });
}

export const META = {
  id: 'gwalior', name: 'Gwalior Fort', sub: 'Hill fort, Madhya Pradesh · prototype',
  lede: 'The sandstone plateau fort above Gwalior, built from the 1908 plan, today\'s map and the ground model',
  intro: 'You start at the foot of the road up. Climb through the chain of gates to Hathiya Pol, stand before the tiled front of Man Mandir and walk south to Teli ka Mandir.',
  placesHint: 'Jump to the gates, Man Mandir, Teli ka Mandir or Johar Kund',
  legendPlain: 'position from the 1908 plan or OpenStreetMap',
  note: 'This walk mixes periods: gates and palace footprints come from the 1908 Gazetteer plan, roads, walls and tanks from today\'s OpenStreetMap, and the ground from an elevation model. The walls, the gates on the road up, Man Mandir and Teli ka Mandir still stand. Heights, facades and interiors are assumed; turn on Evidence to see which.',
  scanTint: { sandstone: 0xf6c995, paving: 0xe2c29a },   // photos: honey-buff sandstone walls and sandstone-flagged road
  search: 'Gwalior Fort first-person walk: a photoreal prototype of the hill fort for forts.world, with the gate chain, Man Mandir and its tiled towers, Teli ka Mandir and the scarp walls, and an evidence view of what is mapped and what is assumed.',
  sea: false, hills: null,
  fly: { place: 'Facing the Man Mandir front', back: 420, up: 60 },   // first sight: the Man Mandir's cliff-top front
  materials: ['sandstone', 'tilework'],
  plants: { shrubs: 2200, trees: 90, palms: 0 },
};
export { L as LABELS };
export const buildFort = buildGwalior;
