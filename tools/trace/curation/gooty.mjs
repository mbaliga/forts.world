// Curation for Gooty Fort (Gutti, Ravadurg), Anantapur district, Andhra Pradesh. Evidence: docs/research/gooty-pass.md.
// Tier T1 on the documented layer (OSM fort outline, one mapped building, roads, terrain); a labelled constructed layer is drawn from written descriptions only.
// The outline is OSM way 322960645 (historic=castle, Q15698570, about 300 x 300 m): a site boundary, not a surveyed wall. The fort actually spreads over several hills.
import { bastionRing, rectAt } from './_common.mjs';

export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Gooty Fort (Gutti / Ravadurg), Anantapur district, Andhra Pradesh. Auto-T1 trace with light curation, tier T1 (outline-only); T2 is blocked on a plan.',
  'Base: data/traces/gooty.trace.json (OSM ODbL; Terrarium z15, ~30 m SRTM-derived terrain, so scarps are smoothed). The grid covers +-340 m only: the OSM outline fits, but the lower town and outer hills do not.',
  'Mapped: outline way 322960645, one building (way 762411538) near the summit, a short service road and the Gooty Main Road clipped to the grid. The OSM wall way 102537635 lies wholly outside the grid and is dropped.',
  'Constructed layer (eras 1754 and today, tinted): rampart on the outline, round bastions, the granary and magazine said to crown the citadel hill, Murari Rao\'s cliff pavilion. Heights are assumptions with their rule stated. No gate is drawn.',
];

// clip an open path to the square [-L, L]^2 (Liang-Barsky per segment); returns the longest continuous run
function clipPath(path, L) {
  const runs = []; let cur = [];
  for (let i = 1; i < path.length; i++) {
    const [x0, y0] = path[i - 1], [x1, y1] = path[i], dx = x1 - x0, dy = y1 - y0;
    let t0 = 0, t1 = 1, ok = true;
    for (const [p, q] of [[-dx, x0 + L], [dx, L - x0], [-dy, y0 + L], [dy, L - y0]]) {
      if (p === 0) { if (q < 0) ok = false; } else { const r = q / p; if (p < 0) { if (r > t1) ok = false; else if (r > t0) t0 = r; } else { if (r < t0) ok = false; else if (r < t1) t1 = r; } }
    }
    if (!ok || t0 >= t1) { if (cur.length > 1) runs.push(cur); cur = []; continue; }
    const a = [+(x0 + dx * t0).toFixed(1), +(y0 + dy * t0).toFixed(1)], b = [+(x0 + dx * t1).toFixed(1), +(y0 + dy * t1).toFixed(1)];
    if (!cur.length) cur.push(a); else if (t0 > 0) { if (cur.length > 1) runs.push(cur); cur = [a]; }
    cur.push(b);
  }
  if (cur.length > 1) runs.push(cur);
  return runs.sort((p, q) => q.length - p.length)[0] || null;
}

export default function curate(T, h) {
  const O = h.byId('outline');
  O.name = 'Fort outline · mapped (OSM way 322960645)';
  // the mapped wall way lies wholly outside the +-340 m terrain grid and would hang in the air
  h.remove('wall-2');
  for (const id of ['road-1', 'road-3']) {
    const r = h.byId(id), c = clipPath(r.path, 335);
    if (c) { r.path = c; if (id === 'road-1') r.name = 'Gooty Main Road · mapped (OSM way 102537628), clipped to the terrain grid'; } else h.remove(id);
  }
  h.byId('building-4').name = 'Building near the summit · mapped (OSM way 762411538), use not tagged';

  const ALL = ['1754', 'today'];
  const SRC = 'Wikipedia "Gooty Fort" and 30stades "Gooty: the fort with 15 forts and 108 ponds" (secondary)';
  T.constructed = [
    { id: 'c-wall', kind: 'wall', path: O.poly, closed: true, thick: 3, merlon: true, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL, h: { v: 6, src: 'inferred', note: 'no wall height is given for this fort; 6 m is an assumed typical Deccan hill-fort curtain' },
      name: 'Rampart on the mapped outline · schematic, 6 m assumed', basis: `${SRC}: an extensive outer wall supported by bastions, and a series of ramparts joined by gateways, protect the hill group. The real circuit follows the hill crests over several hills; it is drawn here on the OSM site outline, which is a boundary and not a survey.` },
    ...bastionRing({ path: O.poly, spacing: 55, r: 5, h: 8, hNote: 'assumed a little above the 6 m assumed curtain', eras: ALL,
      basis: `${SRC}: the lower ramparts are flanked by bastions. Count, shape and spacing are not documented; regular round bastions are an assumption.` }),
    { id: 'c-granary', kind: 'building', poly: rectAt([-52, 100], 14, 9, 10), roof: 'flat', merlon: true, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL, h: { v: 5, src: 'inferred', note: 'assumed one tall storey' },
      name: 'Granary on the citadel hill · schematic, position assumed', basis: `${SRC}: the summit of the citadel on the westernmost hill carries two buildings, apparently a granary and a gunpowder magazine. Their footprints and exact place are not documented; this block stands on the high ground inside the outline, near the mapped summit building.` },
    { id: 'c-magazine', kind: 'building', poly: rectAt([-5, 100], 9, 9, -5), roof: 'flat', merlon: true, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL, h: { v: 4, src: 'inferred', note: 'assumed a low vaulted store' },
      name: 'Gunpowder magazine on the citadel hill · schematic, position assumed', basis: `${SRC}: the second of the two summit buildings, apparently a gunpowder magazine. Placement and size are assumed.` },
    { id: 'c-pavilion', kind: 'building', poly: rectAt([-118, -8], 6, 6, 80), roof: 'flat', merlon: true, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ['1754', 'today'], h: { v: 4, src: 'inferred', note: 'assumed a small open pavilion about one storey' },
      name: 'Murari Rao\'s cliff pavilion · schematic, position assumed', basis: `${SRC}: a small pavilion on a cliff about 300 m high, with a view over the town, is said to have been Murari Rao's seat. The cliff is not identified on a map; it is placed at the west edge of the outline, where the terrain falls away. Position is a guess.` },
  ];
  for (const e of T.constructed) if (e.id === 'c-pavilion') e.eras = ['1754', 'today'];

  // 1754: the documented layer is only the mapped outline (carried back); everything else is the constructed layer
  T.diffs['1754'] = { remove: T.elements.filter((x) => x.id !== 'outline').map((x) => x.id), add: [], modify: { outline: { ev: 'inferred', conf: 0.3, name: 'Fort outline · carried back, inferred', note: 'the present mapped outline assumed unchanged since the Maratha period; no earlier plan was found' } } };

  T.eras = [
    { id: '1754', year: 'c. 1754', label: 'Murari Rao period', short: 'Murari Rao', lens: 'none',
      summary: 'Murari Rao Ghorpade, who took the fort about 1746, made it his permanent residence about eight years later, repaired it and added stucco ornament to the small gateways. Hyder Ali besieged it in 1775 and it fell when the water ran out.',
      basis: 'Documented layer: only the mapped site outline, carried back (inferred). Constructed layer: written descriptions only (Wikipedia, 30stades).',
      conjecture: 'No plan, survey or early view was read. The multi-hill circuit, the 15 inner forts, gate positions, the 108 wells and ponds, the temples, the Mar Gooty citadel entrance and the lower town are not drawn: none has a source position. Wall line, heights and bastion spacing are assumptions.',
      sources: [], facts: [`${SRC}: Murari Rao captured the fort about 1746 and moved in about eight years later; Hyder Ali besieged it in 1775 and Murari Rao surrendered after about two months because the water supply failed.`, 'The hill group rises to about 680 m above sea level and the citadel stands on the westernmost hill with a single entrance, Mar Gooty (Wikipedia).'] },
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'The site as OpenStreetMap maps it now, on Terrarium terrain: the fort outline, one building near the summit and a road. A centrally protected monument; the fort is a ruin.',
      basis: 'OSM ways inside the terrain window; Terrarium DEM. Constructed view: written descriptions only.',
      conjecture: 'Heights are unknown (kerb-high) on the documented layer. Missing: a plan with the wall circuit over all hills, the gates, the ponds and temples; wall heights; the lower town.',
      sources: [], facts: [`${SRC}: the fort is a centrally protected monument of national importance; Thomas Munro is buried in the cemetery at the foot of the hill; granite, lime and mortar over about 20 acres (30stades).`] },
  ];
}
