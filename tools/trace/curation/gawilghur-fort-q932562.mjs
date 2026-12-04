// Curation for Gawilghur Fort (Chikhaldara, Amravati district, Maharashtra). Evidence: docs/research/gawilghur-fort-q932562-pass.md.
// Tier T1 on the documented layer (OSM wall and outline, terrain); a labelled constructed layer is drawn from written descriptions only.
// The mapped wall (OSM way 279958886) and outline (way 279962173) reach about 970 m from the centre; the terrain grid covers only +-450 m, so both are clipped to the grid.
import { carryOver } from './_common.mjs';

export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Gawilghur Fort (Chikhaldara, Amravati district, Maharashtra). Auto-T1 trace with light curation, tier T1; T2 is blocked on a plan.',
  'Base: data/traces/gawilghur-fort-q932562.trace.json (OSM ODbL; Terrarium z15, ~30 m SRTM-derived terrain, so the ravine and scarps are smoothed).',
  'The mapped wall (OSM way 279958886, 292 vertices, closed, with cross lines) and the outline (way 279962173) extend to about 970 m east and 840 m west of the centre but the terrain grid is +-450 m: the wall is split into open runs inside the grid and the outline is clipped to the grid box, so nothing hangs in the air. Everything outside the grid is not drawn.',
  'Constructed layer (eras 1425, 1803 and today, tinted): a low stone rampart on the wall runs only. No gate, tank, mosque or ravine position is documented, so none is drawn. Height is an assumption with its rule stated.',
];

const GR = 440;
const inb = (p) => Math.abs(p[0]) <= GR && Math.abs(p[1]) <= GR;
// Liang-Barsky: clip segment a-b to the box; returns [t0, t1] or null
const clipSeg = (a, b) => { let t0 = 0, t1 = 1; const dx = b[0] - a[0], dy = b[1] - a[1]; for (const [p, q] of [[-dx, a[0] + GR], [dx, GR - a[0]], [-dy, a[1] + GR], [dy, GR - a[1]]]) { if (p === 0) { if (q < 0) return null; } else { const r = q / p; if (p < 0) { if (r > t1) return null; t0 = Math.max(t0, r); } else { if (r < t0) return null; t1 = Math.min(t1, r); } } } return [t0, t1]; };
const pt = (a, b, t) => [+(a[0] + (b[0] - a[0]) * t).toFixed(1), +(a[1] + (b[1] - a[1]) * t).toFixed(1)];
// split a closed ring into open runs inside the box
function ringRuns(ring) {
  const runs = []; let cur = [];
  const flush = () => { if (cur.length > 1) runs.push(cur); cur = []; };
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i], b = ring[(i + 1) % ring.length], c = clipSeg(a, b);
    if (!c) { flush(); continue; }
    const p0 = pt(a, b, c[0]), p1 = pt(a, b, c[1]);
    if (!cur.length || cur[cur.length - 1][0] !== p0[0] || cur[cur.length - 1][1] !== p0[1]) { if (c[0] > 0) flush(); cur.push(p0); }
    cur.push(p1);
    if (c[1] < 1) flush();
  }
  flush();
  // join the last run to the first when the ring wraps without leaving the box
  if (runs.length > 1) { const f = runs[0], l = runs[runs.length - 1]; if (f[0][0] === l[l.length - 1][0] && f[0][1] === l[l.length - 1][1]) { runs[0] = [...l, ...f.slice(1)]; runs.pop(); } }
  return runs;
}
// Sutherland-Hodgman clip of a polygon to the box
function clipPoly(poly) {
  let out = poly;
  const edges = [[(p) => p[0] >= -GR, (a, b) => { const t = (-GR - a[0]) / (b[0] - a[0]); return [-GR, a[1] + (b[1] - a[1]) * t]; }], [(p) => p[0] <= GR, (a, b) => { const t = (GR - a[0]) / (b[0] - a[0]); return [GR, a[1] + (b[1] - a[1]) * t]; }], [(p) => p[1] >= -GR, (a, b) => { const t = (-GR - a[1]) / (b[1] - a[1]); return [a[0] + (b[0] - a[0]) * t, -GR]; }], [(p) => p[1] <= GR, (a, b) => { const t = (GR - a[1]) / (b[1] - a[1]); return [a[0] + (b[0] - a[0]) * t, GR]; }]];
  for (const [ins, x] of edges) { const inp = out; out = []; for (let i = 0; i < inp.length; i++) { const a = inp[i], b = inp[(i + 1) % inp.length]; if (ins(b)) { if (!ins(a)) out.push(x(a, b)); out.push(b); } else if (ins(a)) out.push(x(a, b)); } }
  return out.map((p) => [+p[0].toFixed(1), +p[1].toFixed(1)]);
}

export default function curate(T, h) {
  const O = h.byId('outline');
  O.poly = clipPoly(O.poly);
  O.name = 'Fort outline · mapped (OSM way 279962173), clipped to the terrain grid';
  O.note = `${O.note ? O.note + ' ' : ''}The mapped outline reaches about 970 m from the centre; the terrain grid is +-450 m, so the outline is clipped to the grid box and the straight edges along the box are not a mapped boundary.`;

  // the mapped wall: split into open runs inside the grid
  const W = h.byId('wall-1');
  const runs = ringRuns(W.path);
  h.remove('wall-1');
  const wallIds = [];
  runs.forEach((p, i) => { const id = `wall-run-${i + 1}`; h.add({ id, kind: 'wall', path: p, closed: false, src: 'osm:way/279958886', ev: 'mapped', conf: 0.8, name: `Fort wall · mapped (OSM way 279958886), run ${i + 1} inside the terrain grid`, note: 'Part of the mapped wall line (tagged barrier=city_wall, named Gavilgad Fort). The full line is a closed ring with cross lines about 1.8 km across; only the parts inside the +-450 m terrain grid are kept. No height is mapped.' }); wallIds.push(id); });
  const Z = h.byId('zone-2'); Z.name = 'Ruins · mapped (OSM way 279958923)'; Z.note = 'An untagged-name OSM ruins area about 55 m across; no description of it was found.';

  const keep = ['outline', ...wallIds];
  carryOver(T, '1425', keep, { note: 'the present mapped wall is assumed to follow the line of the 1425 rebuilding; no earlier plan was found' });
  carryOver(T, '1803', keep, { note: 'the present mapped wall is assumed to be the line stormed in 1803; no plan of 1803 was read' });

  const ALL = ['1425', '1803', 'today'];
  const SRC = 'Wikipedia "Gawilghur" and "Capture of Gawilghur", WarHistory.org "Gawilghur and the End of the Second Anglo-Maratha War Part II" (secondary)';
  T.constructed = runs.map((p, i) => ({ id: `c-wall-${i + 1}`, kind: 'wall', path: p, closed: false, thick: 4, merlon: true, stands_for: wallIds[i], replaces: [wallIds[i]], src: 'osm:way/279958886', ev: 'schematic', conf: 0.15, eras: ALL,
    h: { v: 6, src: 'inferred', note: 'no height is given; the 1803 account says the walls "were never high", so a low 6 m stone curtain is assumed' },
    name: `Rampart on the mapped wall, run ${i + 1} · schematic, 6 m assumed`,
    basis: `${SRC}: a stone hill fort rebuilt by the Bahmani king Ahmad Shah Wali in 1425 (Firishta), with inner and outer forts, seven gates and walls that the 1803 account calls never high. The rampart follows the OSM wall run inside the terrain grid; thickness and merlons are drawn schematically.` }));

  T.eras = [
    { id: '1425', year: '1425', label: 'Bahmani rebuilding', short: 'Bahmani 1425', lens: 'none',
      summary: 'The fort as rebuilt in stone in 1425-26 by the Bahmani king Ahmad Shah Wali, who was encamped at Ellichpur, on a hill plateau in the Satpura range; before that it was probably mud-walled.',
      basis: 'Documented layer: the mapped wall and outline, carried back (inferred). Constructed layer: a low rampart on the mapped wall runs.',
      conjecture: 'No plan or survey of the 15th century was read. Wall height, thickness and the 1425 circuit are assumptions. Not drawn: the seven gates (names and positions not given), the tanks, the mosque, the buruj and the inner/outer fort division, because none has a source position here. The Gond attribution in the Wikipedia infobox is not reconciled with the Bahmani text, so no phase is drawn for it.',
      sources: [], facts: [`${SRC}: Firishta records the rebuilding in 1425 under Ahmad Shah Wali, ninth Bahmani king; the fort later passed to the Berar Sultanate, Mughals and Maratha rulers.`] },
    { id: '1803', year: '1803', label: 'Stormed by Wellesley', short: 'Storm 1803', lens: 'none',
      summary: 'December 1803: after a bombardment from 12 December, Stevenson\'s column breached the outer fort and Captain Campbell\'s light company escalated the cliff on the north-west side of the inner fort, opened its gates, and the fort fell on 15 December.',
      basis: 'Documented layer: the mapped wall and outline, carried back (inferred). Constructed layer: the same low rampart.',
      conjecture: 'No plan of the siege was read (the Commons map found by search could not be fetched). The outer fort north of the ravine, the inner fort south of it, the five-gate passage, the breach and the batteries are described in words only and are not placed. Which part of the mapped wall is the inner fort is not established.',
      sources: [], facts: [`${SRC}: garrison about 3,000; the fort mounted 52 cannon and about 150 smaller wall pieces; the inner fort was entered from the outer fort only through five linked gates on narrow angled passages; the fort was returned to the Marathas after the peace.`] },
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'The ruined fort as OpenStreetMap maps it, on Terrarium terrain, at about 1,100 m; only the central part (+-450 m) is inside the terrain grid.',
      basis: 'OSM wall, outline and a ruins area; Terrarium DEM. Constructed view: written descriptions only.',
      conjecture: 'Heights are unknown (kerb-high) on the documented layer. The mapped wall and outline run beyond the terrain grid and are cut at its edge; a base trace of about 1,000 m radius would cover the whole fort. Missing: a plan, gate and tank positions.',
      sources: [], facts: [`${SRC}: the fort stands about 1,103 m above sea level; several British gun breaches remain unrepaired; the Devtalav and Khantalav tanks were the siege water supply.`] },
  ];
}
