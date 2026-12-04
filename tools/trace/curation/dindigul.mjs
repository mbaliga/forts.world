// Curation for Dindigul Rock Fort (Malaikottai), Tamil Nadu. Evidence: docs/research/dindigul-pass.md.
// Tier T1 on the documented layer (OSM outline, one mapped wall line, two mapped cannons, terrain); the constructed layer draws only what written sources place.
import { levelInlandWaters, carryOver } from './_common.mjs';

export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Dindigul Rock Fort (Malaikottai), Tamil Nadu. Auto-T1 trace with light curation, tier T1; T2 is blocked on a plan (none found).',
  'Base: data/traces/dindigul.trace.json (OSM ODbL; Terrarium z15, ~30 m SRTM-derived terrain, so the rock face is smoothed).',
  'Mapped: outline OSM way 555498571 (castle, Q3534110), a 66-point wall line (way 823696557) on the north and west rock edge, cliff lines, two cannon nodes, small buildings, tanks.',
  'Constructed layer (eras 1605, 1784, 1798, today; tinted): a rampart on the mapped wall line and sentinel rooms at four outline corners (1798). No gate, bastion, magazine or temple is placed: no written source gives a position.',
];

export default function curate(T, h) {
  const O = h.byId('outline');
  O.name = 'Fort outline · mapped (OSM way 555498571)';
  const W = h.byId('wall-39');
  W.name = 'Wall line · mapped (OSM way 823696557)';
  try { levelInlandWaters(T, h); } catch (e) { console.error('dindigul: levelInlandWaters skipped', e.message); }

  const ALL = ['1605', '1784', '1798', 'today'];
  const SRC = 'Wikipedia "Dindigul Fort" and dindigul.nic.in "History" (secondary)';
  const corners = [0, 4, 9, 13].map((i) => O.poly[i]); // four outline vertices spread round the ring (E, W, S, SE)
  T.constructed = [
    { id: 'c-wall', kind: 'wall', path: W.path, closed: false, replaces: ['wall-39'], thick: 4, merlon: true, src: W.src, ev: 'schematic', conf: 0.15, eras: ALL,
      h: { v: 8, src: 'inferred', note: 'no wall height is given by any source read; 8 m is an assumed curtain on a rock edge, a rule of thumb, not a measurement' },
      name: 'Rampart on the mapped wall line · schematic, 8 m assumed', basis: `${SRC}: Muthu Krishnappa Nayak built the hill fort in 1605, with cemented double walls made against heavy artillery; Tipu's commandant repaired the walls in 1784. Only the mapped wall line is used for the position; the double-wall form is drawn as one wall.` },
    ...corners.map((p, i) => ({ id: `c-sentinel-${i + 1}`, kind: 'tower', at: [+p[0].toFixed(1), +p[1].toFixed(1)], r: 3, h: { v: 5, src: 'inferred', note: 'assumed: a small one-room post, about 5 m with parapet' }, merlon: true, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ['1798', 'today'],
      name: `Sentinel room ${i + 1} · schematic, 5 m assumed`, basis: `${SRC}: in 1798 the British strengthened the hill fort with cannons and built sentinel rooms at each corner. Which vertices are the corners is not documented; four mapped outline vertices stand in.`, unreachableOk: true, unreachableNote: 'a solid schematic post with no door drawn; look at it from the wall line.' })),
  ];

  T.diffs ||= {};
  const keep = ['outline', 'wall-39', 'cliff-59', 'cliff-61'];
  carryOver(T, '1605', keep, { note: 'the present mapped line assumed unchanged since 1605; no earlier plan was found' });
  carryOver(T, '1784', keep, { note: 'the present mapped line assumed unchanged since 1784; no plan of the Mysore works was found' });
  carryOver(T, '1798', [...keep, 'marker-1', 'marker-2'], { note: 'assumed unchanged since 1798; the cannons are mapped today and the British added cannons in 1798, but these two are not dated' });

  T.eras = [
    { id: '1605', year: '1605', label: 'Nayak hill fort', short: 'Nayak 1605', lens: 'none',
      summary: 'The rock fort founded in 1605 by Muthu Krishnappa Nayak of Madurai, with a second fort at the foot of the hill, behind double walls built against heavy artillery.',
      basis: 'Documented layer: the mapped outline, wall line and cliffs carried back (inferred). Constructed layer: a rampart on the mapped wall line, from written descriptions.',
      conjecture: 'No plan or early view was read. Wall height and thickness are assumptions; the double wall is drawn as one. Not drawn: the fort at the foot of the hill (no outline documented), gates, bastions, the arms store, reservoirs, stable, 48 rooms, commanders\' hall and the summit temple (no positions).',
      sources: [], facts: [`${SRC}: built 1605 by Muthu Krishnappa Nayak, who ruled from 1602; another fort was built at the hill foot.`, 'TN Urban Tree "Places of Interest" (secondary) says construction was completed under Thirumalai Nayak between 1623 and 1659.'] },
    { id: '1784', year: '1784', label: 'Mysore works', short: 'Mysore 1784', lens: 'none',
      summary: 'Under Hyder Ali and Tipu Sultan the fort was strengthened (1777) and, in 1784, rooms were added and the walls repaired by the commandant Syed Ibrahim.',
      basis: 'Documented layer as 1605. Constructed layer: the same rampart; the added rooms have no position and are not drawn.',
      conjecture: 'Which walls were repaired and where the new rooms stood is not documented, so the era differs from 1605 only in its label and facts.',
      sources: [], facts: [`${SRC}: Mysore took Dindigul in 1742; Hyder Ali sent to it in 1755; governor Purshana Mirsaheb strengthened the fort in 1777.`, 'TN Urban Tree (secondary): in 1784 Tipu\'s commandant Syed Ibrahim added many rooms and strengthened and repaired the walls.'] },
    { id: '1798', year: '1798', label: 'British garrison', short: 'British 1798', lens: 'none',
      summary: 'The British, in control since 1790-92, strengthened the hill fort with cannons in 1798 and built sentinel rooms at each corner; the army stayed until 1859.',
      basis: 'Documented layer: outline, wall line, cliffs and the two mapped cannons carried back (inferred). Constructed layer: rampart and four sentinel rooms.',
      conjecture: 'The corners are not identified; four outline vertices stand in. The sources disagree on the date the British took the fort (1790, 1792 or 1799).',
      sources: [], facts: [`${SRC}: the British army garrisoned the fort 1798 to 1859; cannons and corner sentinel rooms were added in 1798.`] },
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'The rock as OpenStreetMap maps it now on Terrarium terrain: outline, wall line, cliffs, two cannons, small buildings and tanks. ASI protects the fort; it was fenced and refurbished in 2005.',
      basis: 'OSM ways and nodes in the window; Terrarium DEM. Constructed view: written descriptions only.',
      conjecture: 'Heights are unknown (kerb-high) on the documented layer. Missing: a plan with the wall circuit, gates and interior buildings; wall heights; the lower fort outline.',
      sources: [], facts: [`${SRC}: the ASI fenced the surroundings and refurbished some structures in 2005; the page lists the fort as under renovation.`] },
  ];
}
