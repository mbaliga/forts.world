// Curation for Bhismaknagar Fort ruins (near Roing, Lower Dibang Valley), Arunachal Pradesh. Evidence: docs/research/bhismaknagar-ruins-q18177128-pass.md.
// Tier T1 on the documented layer (OSM site outline, one mapped road, terrain); a labelled constructed layer is drawn from written descriptions only.
// The OSM outline (way 940625235) is only about 112 x 80 m; the written sources describe a fortified area of several km and a 5 km earthen rampart that are NOT mapped.
import { levelInlandWaters, gateTowers, rectAt } from './_common.mjs';

export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Bhismaknagar Fort ruins (near Roing), Lower Dibang Valley, Arunachal Pradesh. Auto-T1 trace with light curation, tier T1 (outline-only); T2 is blocked on a plan.',
  'Base: data/traces/bhismaknagar-ruins-q18177128.trace.json (OSM ODbL; Terrarium z15, ~30 m SRTM-derived terrain, so scarps are smoothed).',
  'The outline is OSM way 940625235 (historic=archaeological_site, Q28419392, about 112 x 80 m): a site boundary, not a surveyed wall. One mapped road (way 940625236) leads to it from the west; a second road line lies outside the terrain grid and is dropped.',
  'Constructed layer (eras 11th-16th c. and today, tinted): enclosure on the mapped outline, the central brick building, the western gate where the mapped road ends, from the written descriptions. Heights are assumptions with their rule stated.',
];

export default function curate(T, h) {
  const O = h.byId('outline');
  O.name = 'Site outline · mapped (OSM way 940625235)';
  try { levelInlandWaters(T, h); } catch (e) { console.error('bhismaknagar: levelInlandWaters skipped', e.message); }
  h.remove('road-1'); // its path runs about 11 km off the terrain grid and would hang
  const R = h.byId('road-2');
  R.name = 'Road to the site · mapped (OSM way 940625236)';

  // west gate: where the mapped road ends beside the outline, snapped to the nearest outline point
  const end = R.path[0];
  let best = [1e9, end];
  for (let j = 0; j < O.poly.length; j++) { const a = O.poly[j], b = O.poly[(j + 1) % O.poly.length], dx = b[0] - a[0], dy = b[1] - a[1], l2 = dx * dx + dy * dy || 1, u = Math.max(0, Math.min(1, ((end[0] - a[0]) * dx + (end[1] - a[1]) * dy) / l2)), q = [a[0] + u * dx, a[1] + u * dy], d = Math.hypot(end[0] - q[0], end[1] - q[1]); if (d < best[0]) best = [d, q]; }
  const GATE = [+best[1][0].toFixed(1), +best[1][1].toFixed(1)];

  const ALL = ['chutia', 'today'];
  const SRC = 'Wikipedia "Bhismaknagar" and the ASI Guwahati Circle page (secondary)';
  const ring = [...O.poly, O.poly[0]];
  const cen = O.poly.reduce((a, p) => [a[0] + p[0] / O.poly.length, a[1] + p[1] / O.poly.length], [0, 0]);
  T.constructed = [
    { id: 'c-wall', kind: 'wall', path: O.poly, closed: true, thick: 4, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL, h: { v: 4.5, src: 'inferred', note: 'the earthen rampart is given as about 4.5 m high and 6 m wide (Wikipedia); that rampart is km-scale and unmapped, so its height is applied to the mapped outline as an analogue' },
      name: 'Enclosure on the mapped outline · schematic, 4.5 m assumed', basis: `${SRC}: the brick-built structures are enclosed by a fortified rampart with brick, stone and mud. The real rampart runs over 5 km and is not mapped; this closed wall follows only the small OSM site outline and is not a survey.` },
    { id: 'c-gate-w', kind: 'gate', wall: 'c-wall', at: GATE, w: 5, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL, name: 'West gate · schematic opening', basis: `${SRC}: two gateways, east and west, the western larger with two rooms and a bent passage. A 5 m opening is cut where the mapped road ends at the outline; its true position is not documented. The east gate is not drawn (no mapped feature).` },
    ...gateTowers({ wallPath: ring, gateAt: GATE, id: 'c-gtower-w', r: 3.5, h: 7, hNote: 'assumed a little taller than the 4.5 m rampart; the sources give no gate height', gap: 6, eras: ALL,
      basis: `${SRC}: the western gateway is larger, with two rooms. A tower pair flanks the assumed opening as a simple schematic stand-in for the gate rooms.` }),
    { id: 'c-palace', kind: 'building', poly: rectAt([cen[0] + 25, cen[1]], 43, 43, 0), roof: 'flat', merlon: false, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL, unreachableOk: true, unreachableNote: 'a solid schematic block with no door drawn; the six entrances are not placed.',
      h: { v: 6, src: 'inferred', note: 'surviving brick walls are about 1 m high (Wikipedia) so the original height is unknown; 6 m (two storeys) is assumed for a masonry hall' },
      name: 'Central brick building (palace?) · schematic, 6 m assumed', basis: `${SRC}: a central brick building of three halls, extension rooms and six entrances on a plinth of about 1,860 m2 (about 43 x 43 m as a square here), tentatively a palace. Position is in the eastern half of the outline (the western half is left open for entry), an assumption; no plan was found.` },
  ];

  { T.diffs ||= {};
    T.diffs.chutia = { remove: T.elements.filter((x) => x.id !== 'outline').map((x) => x.id), add: [], modify: { outline: { ev: 'inferred', conf: 0.3, name: 'Site outline · carried back, inferred', note: 'the present mapped outline assumed unchanged in the Chutia period; no earlier plan was found' } } }; }

  T.eras = [
    { id: 'chutia', year: '11th-16th c.', label: 'Chutia capital', short: 'Chutia', lens: 'none',
      summary: 'A brick-built fortified complex ascribed to the Chutia kingdom (11th to 16th century), within a km-scale earthen rampart, with a central brick building, two gateways and three tanks.',
      basis: 'Documented layer: only the mapped site outline, carried back (inferred). Constructed layer: written descriptions only.',
      conjecture: 'No plan or survey was read. The 5 km rampart, east gate, three tanks, brick plinths and platforms are not drawn: none has a mapped position. Wall height, gate form and the palace footprint position are assumptions. Dating is contested (8th century, 8th century BC and 11th to 16th century are all stated).',
      sources: [], facts: [`${SRC}: brick inscribed with the name Laksminarayana suggests a capital region in the early 15th century; earlier British accounts called the site Sishupal Nagar.`, `${SRC}: earthen rampart about 4.5 m high and 6 m wide over 5 km; two gateways east and west with bent passages.`] },
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'The ruin as OpenStreetMap maps it, on Terrarium terrain: the site outline and the road to it. Gateways are dilapidated and the rampart is gapped.',
      basis: 'OSM ways inside the window; Terrarium DEM. Constructed view: written descriptions only.',
      conjecture: 'Heights are unknown (kerb-high) on the documented layer. Missing: a plan of the rampart, gateways, tanks and central building; excavation drawings from the 1969-72 NEFA work.',
      sources: [], facts: [`${SRC}: excavated 1969-1972 by the NEFA Research Department; surviving brick walls of the central building stand about 1 m high.`] },
  ];
}
