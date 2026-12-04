// Curation for Rohtas Fort (Qila Rohtas), Jhelum, Punjab, Pakistan. Evidence and gaps: docs/research/rohtas-pk-pass.md.
// Tier T1 on the documented layer: the OSM fort relation, the mapped rampart (an OSM building polygon), mapped paths and small buildings, terrain.
// The only plan found (ASI 1922-23 "Langar Khani Gate" detail) covers one gate and cannot be registered: no common points with the OSM geometry.
// A labelled constructed layer (era 1541 and today) is drawn from written descriptions only. Not Rohtasgarh (Bihar), which has its own curation file.
import { carryOver, bastionRing, gateTowers } from './_common.mjs';

export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Rohtas Fort (Qila Rohtas), Jhelum, Punjab, Pakistan. Auto-T1 trace with light curation, tier T1 (outline and mapped wall); T2 is blocked on a whole-fort plan.',
  'Base: data/traces/rohtas-pk.trace.json (OSM ODbL; Terrarium z15, ~30 m SRTM-derived terrain, so scarps are smoothed).',
  'The terrain grid is only 900 x 900 m (+-450 m) while the OSM fort relation (3881907) is about 1.5 x 1.1 km: every mapped line is clipped to the grid, and the clipped edges at +-450 m are clip edges, not wall.',
  'Constructed layer (era 1541 and today, tinted): rampart on the mapped outline where it lies inside the grid, round bastions, one gate-tower pair where the mapped Rohtas Road meets the outline. Heights are assumptions with their rule stated.',
];

const B = 450;
// Liang-Barsky: clip segment a-b to the square +-B; returns [p, q] or null
function clipSeg(a, b) {
  let t0 = 0, t1 = 1; const dx = b[0] - a[0], dy = b[1] - a[1];
  for (const [p, q] of [[-dx, a[0] + B], [dx, B - a[0]], [-dy, a[1] + B], [dy, B - a[1]]]) {
    if (p === 0) { if (q < 0) return null; } else { const r = q / p; if (p < 0) { if (r > t1) return null; if (r > t0) t0 = r; } else { if (r < t0) return null; if (r < t1) t1 = r; } }
  }
  return [[+(a[0] + t0 * dx).toFixed(2), +(a[1] + t0 * dy).toFixed(2)], [+(a[0] + t1 * dx).toFixed(2), +(a[1] + t1 * dy).toFixed(2)]];
}
// open runs of a path (closed ring: set closed) that lie inside the grid
function runs(path, closed) {
  let P = closed ? [...path] : path;
  if (closed) { const k = P.findIndex((p) => Math.abs(p[0]) > B || Math.abs(p[1]) > B); if (k > 0) P = [...P.slice(k), ...P.slice(0, k)]; P = [...P, P[0]]; }
  const out = []; let cur = null;
  for (let i = 1; i < P.length; i++) {
    const s = clipSeg(P[i - 1], P[i]);
    if (!s) { cur = null; continue; }
    const startsAtA = s[0][0] === P[i - 1][0] && s[0][1] === P[i - 1][1];
    if (!cur || !startsAtA) { cur = [s[0]]; out.push(cur); }
    cur.push(s[1]);
    const endsAtB = s[1][0] === P[i][0] && s[1][1] === P[i][1];
    if (!endsAtB) cur = null;
  }
  return out.filter((r) => r.length >= 2);
}
// Sutherland-Hodgman clip of a polygon to the square
function clipPoly(poly) {
  let out = poly;
  for (const [ax, sgn] of [[0, 1], [0, -1], [1, 1], [1, -1]]) {
    const inside = (p) => sgn * p[ax] <= B, inp = out; out = [];
    for (let i = 0; i < inp.length; i++) {
      const c = inp[i], d = inp[(i + 1) % inp.length], ci = inside(c), di = inside(d);
      if (ci) out.push(c);
      if (ci !== di) { const t = (sgn * B - c[ax]) / (d[ax] - c[ax]), o = 1 - ax; const q = [0, 0]; q[ax] = sgn * B; q[o] = c[o] + t * (d[o] - c[o]); out.push([+q[0].toFixed(2), +q[1].toFixed(2)]); }
    }
    if (!out.length) return [];
  }
  return out;
}
const segHit = (a, b, c, d) => { const r = [b[0] - a[0], b[1] - a[1]], s = [d[0] - c[0], d[1] - c[1]], den = r[0] * s[1] - r[1] * s[0]; if (Math.abs(den) < 1e-9) return null; const t = ((c[0] - a[0]) * s[1] - (c[1] - a[1]) * s[0]) / den, u = ((c[0] - a[0]) * r[1] - (c[1] - a[1]) * r[0]) / den; return t >= 0 && t <= 1 && u >= 0 && u <= 1 ? [a[0] + r[0] * t, a[1] + r[1] * t] : null; };

export default function curate(T, h) {
  const O = h.byId('outline');
  const ring = O.poly;
  O.poly = clipPoly(ring);
  O.name = 'Fort outline · mapped (OSM relation 3881907), clipped to the terrain grid';
  O.note = 'The OSM relation is about 1.5 x 1.1 km; the terrain grid covers +-450 m, so the polygon is clipped to it. Edges lying on +-450 m are clip edges, not wall.';

  // the Kahan river polygon and waterway lie outside the grid: dropped. Mapped roads and the rampart polygon are clipped to the grid.
  for (const w of [...h.all('water'), ...h.all('waterway')]) { const inside = (w.poly || w.path).some((p) => Math.abs(p[0]) <= B && Math.abs(p[1]) <= B); if (!inside) h.remove(w.id); }
  for (const r of h.all('road')) {
    const rs = runs(r.path, false);
    if (!rs.length) { h.remove(r.id); continue; }
    r.path = rs.sort((a, b) => b.length - a.length)[0];
    if (rs.length > 1) r.note = 'Clipped to the terrain grid (longest run kept).';
  }
  const W = h.byId('building-6');
  W.poly = clipPoly(W.poly);
  W.name = 'Rampart / wall polygon · mapped as an OSM building (way 439846185), clipped to the grid';
  W.note = 'A long thin OSM building polygon that follows the fort wall (about 24,000 m2). It is clipped to the terrain grid; its height is not mapped.';
  for (const id of ['building-4', 'building-5', 'building-24', 'building-25', 'building-26', 'building-27', 'building-28', 'building-29', 'building-30', 'building-31', 'building-32', 'building-33', 'building-38']) {
    const b = h.byId(id); b.name = 'Unnamed mapped building (OSM ' + b.src.replace('osm:', '') + ')';
  }

  // gate: where the mapped Rohtas Road meets the outline inside the grid
  const road = h.byId('road-3');
  let gate = null;
  for (let i = 0; i < road.path.length - 1 && !gate; i++) for (let j = 0; j < ring.length && !gate; j++) { const q = segHit(road.path[i], road.path[i + 1], ring[j], ring[(j + 1) % ring.length]); if (q) gate = [+q[0].toFixed(1), +q[1].toFixed(1)]; }
  const wallRuns = runs(ring, true);
  const ALL = ['1541', 'today'];
  const SRC = 'New World Encyclopedia "Rohtas Fort", Pakistan Heritage "Rohtas Fort" and Dawn "Qila Rohtas" (secondary)';
  const T_C = [];
  const gateRun = gate ? wallRuns.findIndex((r) => r.some((p, i) => i && segHit(r[i - 1], p, [gate[0] - 1, gate[1] - 1], [gate[0] + 1, gate[1] + 1]) !== null) || r.some((p) => Math.hypot(p[0] - gate[0], p[1] - gate[1]) < 40)) : -1;
  wallRuns.forEach((r, k) => {
    const len = r.reduce((a, p, i) => a + (i ? Math.hypot(p[0] - r[i - 1][0], p[1] - r[i - 1][1]) : 0), 0);
    T_C.push({ id: `c-wall-${k + 1}`, kind: 'wall', path: r, closed: false, ...(len < 250 ? { unreachableOk: true, unreachableNote: 'a short wall run cut off by the terrain-grid edge, with no mapped way to it' } : {}), thick: 11, merlon: true, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL,
      h: { v: 14, src: 'inferred', note: 'outer wall 10 to 18 m high per New World Encyclopedia; 14 m is the midpoint (Pakistan Heritage gives 35 to 40 ft, about 11 to 12 m)' },
      name: `Rampart run ${k + 1} on the mapped outline · schematic, 14 m assumed`,
      basis: `${SRC}: a wall about 4 km round, 10 to 18 m high and 10 to 13 m thick, with terraces and merlons. It is drawn on the OSM relation outline (a site boundary, not a survey) only where that lies inside the terrain grid.` });
    T_C.push(...bastionRing({ path: r, closed: false, spacing: 60, r: 5, h: 16, hNote: 'assumed a little above the 14 m rampart; the sources give 68 bastions but no bastion height', eras: ALL, idPrefix: `c-bastion-${k + 1}`, avoid: gate && k === gateRun ? [[gate[0], gate[1], 30]] : [],
      basis: `${SRC}: 68 bastions (towers) on the circuit. Spacing here is one per 60 m (about 4 km / 68) along the mapped outline; individual positions are not documented.` }));
  });
  if (gate && gateRun >= 0) {
    T_C.push({ id: 'c-gate-1', kind: 'gate', wall: `c-wall-${gateRun + 1}`, at: gate, w: 4, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL,
      name: 'Gate where the mapped Rohtas Road meets the outline · schematic opening (which of the twelve gates is not documented)',
      basis: `${SRC}: twelve gates (Sohail, Shah Chandwali, Kabuli, Shishi, Langar Khani, Talaqi, Mori, Khwas Khani, Gatali, Tulla Mori, Pipalwala, Sar). A 4 m opening is cut where the mapped Rohtas Road (OSM way 292205759) crosses the outline, so the schematic fort can be entered; no source ties a named gate to this point.` });
    T_C.push(...gateTowers({ wallPath: wallRuns[gateRun], gateAt: gate, id: 'c-gtower-1', r: 5, h: 15, hNote: 'Langar Khani and Talaqi gates are about 15.25 m high (New World Encyclopedia); the larger Sohail Gate is 21.3 m', gap: 9, eras: ALL,
      basis: `${SRC}: the gates are tall ashlar gatehouses, many flanked by bastions. This pair stands where the mapped Rohtas Road meets the outline; which gate it stands for is not documented.` }));
  }
  T.constructed = T_C;

  carryOver(T, '1541', ['outline'], { note: 'the present mapped outline assumed unchanged since the fort was begun in 1541; no earlier plan was found' });

  T.eras = [
    { id: '1541', year: '1541', label: "Sher Shah's fort", short: 'Sher Shah 1541', lens: 'none',
      summary: 'Begun in 1541 for Sher Shah Suri under Todar Mal on a rocky hill by the Kahan river, to hold the Potohar tribes and bar Humayun: a wall about 4 km round with 68 bastions and twelve ashlar gates.',
      basis: 'Documented layer: only the mapped site outline, carried back (inferred). Constructed layer: written descriptions only.',
      conjecture: 'No whole-fort plan was read. Wall line (the mapped outline), heights, bastion positions and the gate position are assumptions. Not drawn: the twelve named gates, Shahi Mosque, the three baolis, Haveli Man Singh, Rani Mahal and the 533 m citadel cross-wall, because none has a source position here. The terrain grid covers only the central 900 x 900 m, so part of the circuit is absent.',
      sources: [], facts: [`${SRC}: construction began 1541 (an inscription gives Hijri 948) under revenue minister Todar Mal; Sher Shah died before it was finished; the Gakhars, who owned the land, refused labour.`] },
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'The site as OpenStreetMap maps it now: the fort relation, the rampart polygon, tracks and a few buildings, on Terrarium terrain clipped to a 900 m square. A UNESCO World Heritage Site since 1997.',
      basis: 'OSM ways and relations inside the grid; Terrarium DEM. Constructed view: written descriptions only.',
      conjecture: 'Heights are unknown (kerb-high) on the documented layer. Missing: a whole-fort plan with gates, the mosque, baolis and Haveli Man Singh; a larger terrain grid; wall heights; names for the mapped buildings.',
      sources: [], facts: [`${SRC}: the Sikh chief Gurmukh Singh Lamba took the fort in 1825; Talaqi Gate partly collapsed in 2005 and the Gatali right bastion has fallen.`] },
  ];
}
