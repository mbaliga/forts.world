// Geometry kit for the first-person walk. All helpers work in three.js world space: x east, y up, z south
// (a trace point [east, north] becomes (x, -north)). Everything a helper makes goes into a Builder, which keeps
// pieces by material and evidence class, merges them for drawing, and merges collidable pieces into one collider
// with a label for every triangle range (what the centre of the screen is looking at).
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

export const P = (pt) => new THREE.Vector2(pt[0], -pt[1]);          // trace [x east, y north] -> plan (x, z)

export class Builder {
  constructor() { this.pieces = []; this.labels = []; }
  // info: {name, ev: 'documented'|'mapped'|'assumed', basis}
  add(geo, mat, info, o = {}) {
    if (!geo) return;
    const g = geo.index ? geo.toNonIndexed() : geo;
    for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k);
    if (!g.attributes.normal) g.computeVertexNormals();
    this.pieces.push({ geo: g, mat, info, collide: o.collide !== false, assumed: info?.ev === 'assumed' });
  }
  // merged drawable meshes, one per (material, evidence) pair
  meshes(materials) {
    const groups = new Map();
    for (const p of this.pieces) {
      const key = p.mat + (p.assumed ? '|a' : '|d');
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(p.geo);
    }
    const out = [];
    for (const [key, geos] of groups) {
      const [mat, ev] = key.split('|');
      const g = mergeGeometries(geos, false);
      const m = new THREE.Mesh(g, materials[mat + (ev === 'a' ? ':a' : '')] || materials[mat]);
      m.castShadow = true; m.receiveShadow = true; m.name = key;
      out.push(m);
    }
    return out;
  }
  // one collider geometry and a sorted table of [firstTriangle, info]
  collider() {
    const geos = [], table = []; let tri = 0;
    for (const p of this.pieces) {
      if (!p.collide) continue;
      const g = new THREE.BufferGeometry(); g.setAttribute('position', p.geo.attributes.position);
      geos.push(g); table.push([tri, p.info]); tri += p.geo.attributes.position.count / 3;
    }
    return { geo: mergeGeometries(geos, false), table };
  }
}
// the BVH reorders triangles, so pass the hit's first vertex index: floor(face.a / 3) is the original triangle
export function infoAt(table, faceIndex) {
  let lo = 0, hi = table.length - 1;
  while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (table[mid][0] <= faceIndex) lo = mid; else hi = mid - 1; }
  return table[lo]?.[1];
}

// ------------------------------------------------------------------ primitives
export function box(cx, cy, cz, sx, sy, sz, rotY = 0) {
  const g = new THREE.BoxGeometry(sx, sy, sz); if (rotY) g.rotateY(rotY); g.translate(cx, cy, cz); return g;
}
// a vertical prism over a plan polygon (array of Vector2 (x, z)), from y0 to y1; holes optional
export function prism(poly, y0, y1, holes = []) {
  const s = new THREE.Shape(poly.map((p) => new THREE.Vector2(p.x, -p.y)));
  for (const h of holes) s.holes.push(new THREE.Path(h.map((p) => new THREE.Vector2(p.x, -p.y))));
  const g = new THREE.ExtrudeGeometry(s, { depth: y1 - y0, bevelEnabled: false, curveSegments: 12 });
  g.rotateX(-Math.PI / 2); g.translate(0, y0, 0); return g;
}
// a flat polygon facing up at height y (for water surfaces)
export function flat(poly, y) {
  const s = new THREE.Shape(poly.map((p) => new THREE.Vector2(p.x, -p.y)));
  const g = new THREE.ShapeGeometry(s); g.rotateX(-Math.PI / 2); g.translate(0, y, 0); return g;
}
export function frustum(x, z, y0, y1, rb, rt, seg = 40) {
  const g = new THREE.CylinderGeometry(rt, rb, y1 - y0, seg, 1, false); g.translate(x, (y0 + y1) / 2, z); return g;
}
export function dome(x, y, z, r, seg = 24) {
  const g = new THREE.SphereGeometry(r, seg, seg / 2, 0, Math.PI * 2, 0, Math.PI / 2); g.translate(x, y, z); return g;
}

// Wall panel along a->b (plan Vector2s), base y0, height h, thickness t (centred on the line).
// openings: [{at (centre, m from a), w, h, sill (0 = door), arch: true|false}]
export function wallPanel(a, b, y0, h, t, openings = []) {
  const L = a.distanceTo(b); if (L < 0.05) return null;
  const ops = openings.filter((o) => o.at - o.w / 2 > 0.05 && o.at + o.w / 2 < L - 0.05).sort((p, q) => p.at - q.at);
  const archPts = (x0, x1, top, out) => {           // semicircular head from (x0, top - r) to (x1, top - r)
    const r = (x1 - x0) / 2, cx = (x0 + x1) / 2, n = 10;
    for (let i = 0; i <= n; i++) { const th = Math.PI - (i / n) * Math.PI; out.push(new THREE.Vector2(cx + r * Math.cos(th), top - r + r * Math.sin(th))); }
  };
  // outer contour with doors cut from the bottom edge
  const pts = [new THREE.Vector2(0, 0)];
  for (const o of ops) {
    if (o.sill > 0.01) continue;
    const x0 = o.at - o.w / 2, x1 = o.at + o.w / 2, top = Math.min(o.h, h - 0.3);
    pts.push(new THREE.Vector2(x0, 0));
    if (o.arch) { pts.push(new THREE.Vector2(x0, top - o.w / 2)); archPts(x0, x1, top, pts); }
    else { pts.push(new THREE.Vector2(x0, top)); pts.push(new THREE.Vector2(x1, top)); }
    pts.push(new THREE.Vector2(x1, 0));
  }
  pts.push(new THREE.Vector2(L, 0), new THREE.Vector2(L, h), new THREE.Vector2(0, h));
  const s = new THREE.Shape(pts);
  for (const o of ops) {
    if (o.sill <= 0.01) continue;
    const x0 = o.at - o.w / 2, x1 = o.at + o.w / 2, top = Math.min(o.sill + o.h, h - 0.25), hp = [];
    hp.push(new THREE.Vector2(x0, o.sill), new THREE.Vector2(x1, o.sill));
    if (o.arch) { const tmp = []; archPts(x0, x1, top, tmp); hp.push(new THREE.Vector2(x1, top - o.w / 2)); for (let i = tmp.length - 1; i >= 0; i--) hp.push(tmp[i]); hp.push(new THREE.Vector2(x0, top - o.w / 2)); }
    else hp.push(new THREE.Vector2(x1, top), new THREE.Vector2(x0, top));
    s.holes.push(new THREE.Path(hp));
  }
  const g = new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: false, curveSegments: 10 });
  g.translate(0, 0, -t / 2);
  // local: x along the wall, y up, z across. Rotate so local x points from a to b in plan (x, z).
  const ang = Math.atan2(b.y - a.y, b.x - a.x);
  g.rotateY(-ang); g.translate(a.x, y0, a.y);
  return g;
}

// Straight stair. foot: plan Vector2 of the bottom step's front edge centre; dir: unit Vector2 uphill;
// y0 bottom, y1 top; w width. Steps are solid down to `base` so nothing can be walked under.
export function stair(foot, dir, y0, y1, w, o = {}) {
  const rise = o.rise ?? 0.18, tread = o.tread ?? 0.3, base = o.base ?? y0 - 0.5;
  const n = Math.max(1, Math.round((y1 - y0) / rise)), r = (y1 - y0) / n, geos = [];
  const ang = Math.atan2(dir.y, dir.x);
  for (let i = 0; i < n; i++) {
    const top = y0 + r * (i + 1), d = tread * (i + 0.5);
    const c = foot.clone().addScaledVector(dir, d);
    geos.push(box(c.x, (top + base) / 2, c.y, tread, top - base, w, -ang));
  }
  return { geo: mergeGeometries(geos.map((g) => g.toNonIndexed()), false), run: n * tread, n };
}

// ------------------------------------------------------------------ plan geometry
export function polyArea(poly) { let a = 0; for (let i = 0; i < poly.length; i++) { const p = poly[i], q = poly[(i + 1) % poly.length]; a += p.x * q.y - q.x * p.y; } return a / 2; }
export function inside(poly, x, z) {
  let c = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const a = poly[i], b = poly[j];
    if ((a.y > z) !== (b.y > z) && x < ((b.x - a.x) * (z - a.y)) / (b.y - a.y) + a.x) c = !c;
  }
  return c;
}
export function distToPoly(poly, x, z, closed = true) {
  let d = Infinity; const n = poly.length;
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const a = poly[i], b = poly[(i + 1) % n], abx = b.x - a.x, abz = b.y - a.y, L2 = abx * abx + abz * abz || 1e-9;
    let t = ((x - a.x) * abx + (z - a.y) * abz) / L2; t = Math.max(0, Math.min(1, t));
    d = Math.min(d, Math.hypot(a.x + abx * t - x, a.y + abz * t - z));
  }
  return d;
}
// offset a closed polygon by d (positive = to the left of travel). Mitre joins, clamped.
export function offset(poly, d) {
  const n = poly.length, out = [];
  for (let i = 0; i < n; i++) {
    const p = poly[(i - 1 + n) % n], c = poly[i], q = poly[(i + 1) % n];
    const e0 = c.clone().sub(p).normalize(), e1 = q.clone().sub(c).normalize();
    const n0 = new THREE.Vector2(-e0.y, e0.x), n1 = new THREE.Vector2(-e1.y, e1.x);
    const m = n0.clone().add(n1); const ml = m.length();
    if (ml < 1e-6) { out.push(c.clone().addScaledVector(n1, d)); continue; }
    m.divideScalar(ml);
    const k = Math.min(3, 1 / Math.max(0.2, m.dot(n1)));
    out.push(c.clone().addScaledVector(m, d * k));
  }
  return out;
}
// resample a polyline so no segment is longer than `step`
export function densify(poly, step, closed = true) {
  const out = [], n = poly.length;
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const a = poly[i], b = poly[(i + 1) % n], L = a.distanceTo(b), k = Math.max(1, Math.ceil(L / step));
    for (let j = 0; j < k; j++) out.push(a.clone().lerp(b, j / k));
  }
  if (!closed) out.push(poly[n - 1].clone());
  return out;
}
// a local frame on a 4-corner footprint: origin at corner o, u towards corner u, v towards corner v
export function frame(o, uC, vC) {
  const u = uC.clone().sub(o), v = vC.clone().sub(o), W = u.length(), D = v.length();
  u.normalize(); v.normalize();
  const at = (s, t) => o.clone().addScaledVector(u, s).addScaledVector(v, t);
  return { o, u, v, W, D, at };
}

// a cast cannon on a wooden field carriage, muzzle along +x before rotating by ang
export function cannon(B, x, y, z, ang, s = 1, label = { name: 'Cannon', ev: 'assumed', basis: 'A generic barrel and carriage; which gun stood where is not recorded here.' }) {
  const g = [];
  const barrel = new THREE.CylinderGeometry(0.17 * s, 0.26 * s, 3.4 * s, 18); barrel.rotateZ(Math.PI / 2 - 0.06);
  barrel.translate(0.6 * s, 1.05 * s, 0); g.push(barrel);
  const ring = new THREE.TorusGeometry(0.2 * s, 0.05 * s, 8, 18); ring.rotateY(Math.PI / 2); ring.translate(2.27 * s, 1.14 * s, 0); g.push(ring);
  const knob = new THREE.SphereGeometry(0.16 * s, 12, 8); knob.translate(-1.2 * s, 0.98 * s, 0); g.push(knob);
  for (const gg of g) { gg.rotateY(-ang); gg.translate(x, y, z); B.add(gg, 'iron', label); }
  const wood = [];
  for (const sd of [-1, 1]) { const ch = new THREE.BoxGeometry(2.2 * s, 0.7 * s, 0.16 * s); ch.translate(0, 0.65 * s, sd * 0.33 * s); wood.push(ch); }
  wood.push(new THREE.BoxGeometry(2.0 * s, 0.14 * s, 0.8 * s).translate(0, 0.35 * s, 0));
  for (const ax of [-0.7, 0.7]) for (const sd of [-1, 1]) { const w = new THREE.CylinderGeometry(0.32 * s, 0.32 * s, 0.14 * s, 16); w.rotateX(Math.PI / 2); w.translate(ax * s, 0.32 * s, sd * 0.5 * s); wood.push(w); }
  for (const gg of wood) { gg.rotateY(-ang); gg.translate(x, y, z); B.add(gg, 'wood', { name: 'Gun carriage', ev: 'assumed', basis: 'Generic wooden field carriage; the fort\'s guns sit on stone platforms today.' }); }
}
