// Curation for the Chandor Excavated Site (Chandrapura), South Goa. Evidence: docs/research/excavated-site-in-chandor-q56458970-pass.md.
// Tier T1 on the documented layer: the OSM outline (about 36 x 20 m), the Headless Nandi marker, nearby roads, terrain. Sources give no plan, so the constructed layer is one low schematic footing on the outline.
import { carryOver } from './_common.mjs';

export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Chandor Excavated Site (Chandrapura), South Goa. Auto-T1 trace with light curation, tier T1 (outline-only); T2 is blocked on a plan.',
  'Base: data/traces/excavated-site-in-chandor-q56458970.trace.json (OSM ODbL; Terrarium ~30 m terrain). Checked: OSM way 1459313559 (historic=archaeological_site, Q56458970) is 36 x 20 m and 11 m from the ledger point; right place, but it is a small excavation plot, not a fort perimeter.',
  'Kept: the outline, the OSM Headless Nandi marker, the roads, clipped to the grid. Dropped: the Kushavati river and lake lines, a ditch and three zones that lie outside or run through the grid edge.',
  'Constructed layer (eras 960 and today, tinted): a 0.8 m schematic footing on the outline. The Kadamba mud fortification is described as lost since the 1970s with no position, so no rampart, gate or bastion is drawn.',
];

const B = 195;
function clipPath(p) {
  const out = []; let cur = [];
  const inb = (q) => Math.abs(q[0]) <= B && Math.abs(q[1]) <= B;
  const edge = (a, b) => { let t0 = 0, t1 = 1; const d = [b[0] - a[0], b[1] - a[1]];
    for (const [pp, qq] of [[-d[0], a[0] + B], [d[0], B - a[0]], [-d[1], a[1] + B], [d[1], B - a[1]]]) {
      if (pp === 0) { if (qq < 0) return null; } else { const r = qq / pp; if (pp < 0) { if (r > t1) return null; if (r > t0) t0 = r; } else { if (r < t0) return null; if (r < t1) t1 = r; } } }
    return [t0, t1, a, d]; };
  for (let i = 0; i < p.length - 1; i++) {
    const e = edge(p[i], p[i + 1]);
    if (!e) { if (cur.length > 1) out.push(cur); cur = []; continue; }
    const [t0, t1, a, d] = e, s = [a[0] + d[0] * t0, a[1] + d[1] * t0], f = [a[0] + d[0] * t1, a[1] + d[1] * t1];
    if (!cur.length || t0 > 0) { if (cur.length > 1) out.push(cur); cur = [s]; }
    cur.push(f); if (t1 < 1) { out.push(cur); cur = []; }
  }
  if (cur.length > 1) out.push(cur);
  void inb; return out.sort((x, y) => y.length - x.length)[0]?.map((q) => [+q[0].toFixed(2), +q[1].toFixed(2)]);
}

export default function curate(T, h) {
  const O = h.byId('outline');
  O.name = 'Excavated site outline · mapped (OSM way 1459313559)';
  for (const id of ['waterway-2', 'waterway-10', 'water-9', 'road-7', 'zone-11', 'zone-12', 'zone-13']) { try { h.remove(id); } catch (e) { /* absent */ } }
  for (const id of ['road-3', 'road-5', 'road-6']) { const e = h.byId(id); const c = clipPath(e.path); if (c) e.path = c; }

  const ALL = ['960', 'today'];
  const SRC = 'Live History India "Chandor: Goa\'s Ancient Capital" (secondary)';
  T.constructed = [
    { id: 'c-footing', kind: 'wall', path: O.poly, closed: true, thick: 1, merlon: false, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL, unreachableOk: true, unreachableNote: 'a low schematic footing on the mapped plot boundary; it is a marker of the excavated area and is seen from outside.',
      h: { v: 0.8, src: 'inferred', note: 'no height is given anywhere; a knee-high footing is assumed to mark the excavated plot, a guess and not a measurement' },
      name: 'Excavated plot footing · schematic, 0.8 m assumed',
      basis: `${SRC}: the surviving remains are a headless Nandi bull and the ruins of a few old temples; no plan or wall line was found. A low footing is drawn on the OSM site outline only to show the plot extent; it is not a reconstructed wall.` },
  ];

  carryOver(T, '960', ['outline', 'marker-1'], { note: 'the present mapped plot and marker assumed unchanged since the Kadamba period; no earlier plan was found' });

  T.eras = [
    { id: '960', year: '960', label: 'Kadamba capital Chandrapura', short: '960', lens: 'none',
      summary: 'Chandrapura, capital of the Kadamba rulers of Goa from 960 CE to 1054, when the capital moved to Gopakapattanam. The excavated plot holds temple ruins and a headless Nandi.',
      basis: 'Documented layer: the mapped plot and Nandi marker, carried back (inferred). Constructed layer: one low footing marking the plot.',
      conjecture: 'No plan or survey was read. Not drawn: the temples and their plans, the Kadamba mud fortification (said to be visible until the 1970s, no position given), gates, bastions and the town, because no source read gives a position or size.',
      sources: [], facts: [`${SRC}: Chandrapura was the Kadamba capital from 960 CE until the move to Gopakapattanam in 1054; a mud fortification was still visible until the 1970s.`] },
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'The excavated site as OpenStreetMap maps it: a 36 x 20 m plot with a headless Nandi, village roads around it, on Terrarium terrain.',
      basis: 'OSM way and node inside the grid; Terrarium DEM.',
      conjecture: 'Heights are unknown. Missing: a site plan with the temple footprints, the line of the mud fortification, any gates.',
      sources: [], facts: [`${SRC}: the remains are a headless Nandi bull and ruins of a few old temples; Chandor declined after the Bahmani takeover in 1350 CE.`] },
  ];
}
