// Curation for Malegaon Fort (Raje Bahadur Wada), Nashik district, Maharashtra. Evidence: docs/research/malegaon-fort-q38251139-pass.md.
// Tier T1: the mapped closed wall (OSM way 210339172, about 17,600 m2), the Mosam water, roads and two buildings. No survey plan was found.
// Constructed layer: an inner rampart on the mapped wall, a 15 m-out outer rampart, four corner bastions and a north gate pair, from written descriptions only.
import { levelInlandWaters, rectAt } from './_common.mjs';

export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Malegaon Fort (Raje Bahadur Wada), Nashik district, Maharashtra. Auto-T1 trace with light curation, tier T1 (mapped wall only); T2 is blocked on a plan.',
  'Base: data/traces/malegaon-fort-q38251139.trace.json (OSM ODbL; Terrarium z15, ~30 m terrain). The one closed wall is OSM way 210339172: a quadrilateral about 118 x 148 x 121 x 147 m, 1.76 ha (about 4.4 acres), matching a written area of about five acres and a square plan. This is the right place.',
  'Kept: the mapped wall, the Mosam water on the west, two buildings and the roads inside the grid. Dropped: roads and a water polygon that lie outside the grid; the Mosam centreline and long roads are cut to the grid.',
  'Constructed layer (eras 1765, 1818, today, tinted): inner rampart on the mapped wall, outer rampart 15 m outside it, four corner bastions and a north gate in each wall. Heights are assumptions with their rule stated.',
];

const inG = (p) => Math.abs(p[0]) <= 195 && Math.abs(p[1]) <= 195;
// outward offset of a convex ring by d metres (edge-normal miter)
function offsetRing(P, d) {
  let A = 0; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length]; A += a[0] * b[1] - b[0] * a[1]; }
  const s = A > 0 ? 1 : -1, n = P.length, L = [];
  for (let i = 0; i < n; i++) { const a = P[i], b = P[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = s * (b[1] - a[1]) / l, ny = -s * (b[0] - a[0]) / l; L.push([[a[0] + nx * d, a[1] + ny * d], [b[0] + nx * d, b[1] + ny * d]]); }
  return L.map((l2, i) => { const l1 = L[(i + n - 1) % n], r = [l1[1][0] - l1[0][0], l1[1][1] - l1[0][1]], q = [l2[1][0] - l2[0][0], l2[1][1] - l2[0][1]], den = r[0] * q[1] - r[1] * q[0], t = ((l2[0][0] - l1[0][0]) * q[1] - (l2[0][1] - l1[0][1]) * q[0]) / den; return [+(l1[0][0] + r[0] * t).toFixed(1), +(l1[0][1] + r[1] * t).toFixed(1)]; });
}

export default function curate(T, h) {
  const W = h.byId('wall-4');
  W.name = 'Fort wall · mapped (OSM way 210339172)';
  // drop elements with nothing in the grid, cut long lines to their longest in-grid run
  for (const e of [...T.elements]) {
    if (e.id === 'wall-4' || e.id === 'water-1') continue;
    const pts = e.path || e.poly; if (!pts) continue;
    if (e.kind === 'water' || e.kind === 'building') { if (!pts.some(inG) || pts.length > 100) h.remove(e.id); continue; }
    let best = [], cur = [];
    for (const p of pts) { if (inG(p)) { cur.push(p); if (cur.length > best.length) best = cur; } else cur = []; }
    if (best.length < 2) { h.remove(e.id); continue; }
    if (best.length < pts.length) e.path = best;
  }
  try { levelInlandWaters(T, h); } catch (err) { console.error('malegaon: levelInlandWaters skipped', err.message); }

  const IN = W.path, OUT = offsetRing(IN, 15);
  const ALL = ['1765', '1818', 'today'];
  const SRC = 'Durg Bharari "Malegaon", Wikipedia "Malegaon Fort" and Deshdoot "The undefeated Malegaon Fort" (secondary)';
  // north edge: the edge whose midpoint has the largest y
  const mids = IN.map((a, i) => { const b = IN[(i + 1) % IN.length]; return { i, m: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2] }; });
  const N = mids.reduce((a, b) => (b.m[1] > a.m[1] ? b : a));
  const gIn = [+N.m[0].toFixed(1), +N.m[1].toFixed(1)];
  const oa = OUT[N.i], ob = OUT[(N.i + 1) % OUT.length], gOut = [+((oa[0] + ob[0]) / 2).toFixed(1), +((oa[1] + ob[1]) / 2).toFixed(1)];

  T.constructed = [
    { id: 'c-wall', kind: 'wall', path: IN, closed: true, thick: 2, merlon: true, src: 'inferred', ev: 'schematic', conf: 0.15, eras: ALL,
      h: { v: 10.7, src: 'inferred', note: 'inner wall about 35 ft (10.7 m) per Durg Bharari; other pages give 60 ft and 20 m, so the lowest figure is used' },
      name: 'Inner rampart on the mapped wall · schematic, 10.7 m assumed',
      basis: `${SRC}: a square fort of about five acres with double ramparts, the inner wall about 35 ft high and about 6 ft thick. It is drawn on the OSM wall (way 210339172); that way is taken to be the inner wall, which is not stated.` },
    { id: 'c-outer', kind: 'wall', path: OUT, closed: true, thick: 2, merlon: true, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL,
      h: { v: 6, src: 'inferred', note: 'outer wall about 20 ft (6 m) per Durg Bharari' },
      name: 'Outer rampart 15 m out · schematic, 6 m assumed',
      basis: `${SRC}: the outer ramparts stand about 50 ft (15 m) from the inner ones and are about 20 ft high; the 1818 British attack breached an outer wall and found a second behind it. The offset ring is a geometric construction, not a survey.` },
    { id: 'c-gate-in', kind: 'gate', wall: 'c-wall', at: gIn, w: 5, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL, name: 'Inner gate (north) · schematic opening',
      basis: `${SRC}: one entrance, crossed over the moat by a bridge, through an outer gate on the north side and an iron gate inside. A 5 m opening is cut at the middle of the north edge; the true position is not documented.` },
    { id: 'c-gate-out', kind: 'gate', wall: 'c-outer', at: gOut, w: 5, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL, name: 'Outer gate (north; gate demolished, passage kept) · schematic opening',
      basis: `${SRC}: the north-facing outer gate is now demolished and was reached by a bridge over the moat. The structure is gone, but the passage is kept open in every era so the inner gate can be reached, at the middle of the outer north edge; the bridge and moat are not drawn.` },
    ...IN.map((p, i) => ({ id: `c-bastion-${i + 1}`, kind: 'bastion', at: p, r: 8, merlon: true, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL,
      h: { v: 11.5, src: 'inferred', note: 'assumed about 1 m above the 10.7 m inner wall' },
      name: `Corner bastion ${i + 1} · schematic, 11.5 m assumed`,
      basis: `${SRC}: nine bastions with cannon positions, one on the river bank. Only the four corners of the mapped wall are given a bastion here; the other five and their positions are not documented.` })),
  ];

  carryOver1(T, ['wall-4', 'water-1', 'waterway-10']);

  T.eras = [
    { id: '1765', year: 'c. 1765', label: 'Naroshankar\'s fort', short: 'c. 1765', lens: 'none',
      summary: 'Raje Bahadur Wada as built by Naroshankar Raje Bahadur, a Peshwa general, from 1740 over about 25 years: a square brick fort of about five acres with two ramparts, nine bastions and a moat, beside the Mosam river.',
      basis: 'Documented layer: the mapped wall and river, carried back (inferred). Constructed layer: written descriptions only.',
      conjecture: 'No plan or early view was read. Not drawn: the moat and its bridge, five of the nine bastions, the Rangmahal, stables, soldiers\' rooms, wall stairs, the hexagonal well and other wells, the ammunition stores, because none has a position in a source read. Which of the two ramparts the OSM wall is, the gate position and all heights are assumptions; sources disagree on wall heights (35 ft, 60 ft, 20 m).',
      sources: [], facts: [`${SRC}: building began in 1740 (Grant Duff) and took about 25 years; an 1820 reference puts it about 60 years earlier.`] },
    { id: '1818', year: '1818', label: 'British siege', short: '1818', lens: 'none',
      summary: 'The fort when the East India Company besieged it under Lt. Col. McDowell from 16 May 1818: attacks breached an outer wall but a second wall stood behind it, until a powder-store fire on 11 June collapsed walls and the garrison surrendered on 13 June.',
      basis: 'Same drawn layer as c. 1765; written accounts only.',
      conjecture: 'No plan of the siege works or the breach was read. Breach and blast damage are not drawn: their positions are not documented.',
      sources: [], facts: [`${SRC}: siege from 16 May 1818; surrender on 13 June 1818.`] },
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'The site as OpenStreetMap maps it now on Terrarium terrain: the closed wall, the Mosam, roads and two buildings. A school occupies part of the fort; the outer north gate is gone and the moat is partly filled.',
      basis: 'OSM ways inside the grid; Terrarium DEM. Constructed view: written descriptions only.',
      conjecture: 'Heights are unknown on the documented layer (kerb-high). How much of the ramparts survives is not stated, so the constructed view shows them whole. Missing: a plan, wall heights and surviving-fabric survey.',
      sources: [], facts: [`${SRC}: the Rangmahal is the one main structure noted as surviving; the fort holds a school and five cannons; the carved main entrance is walled up.`] },
  ];
}

function carryOver1(T, keep) {
  T.diffs ||= {};
  const rem = T.elements.filter((e) => !keep.includes(e.id)).map((e) => e.id);
  const mod = {};
  for (const id of keep) { const e = T.elements.find((x) => x.id === id); if (!e) continue; const lab = e.name || `${e.kind} ${e.src.replace(/^osm:/, 'OSM ')}`; mod[id] = { ev: 'inferred', conf: Math.min(e.conf ?? 0.5, 0.4), name: `${lab.replace(/ · carried back.*$/, '')} · carried back, inferred`, note: 'the present mapped lines assumed unchanged since the build; no earlier plan was found' }; }
  T.diffs['1765'] = { remove: rem, add: [], modify: mod };
  T.diffs['1818'] = JSON.parse(JSON.stringify(T.diffs['1765']));
}
