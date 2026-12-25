// Curation for Nanded Fort (Nandgiri), Nanded, Maharashtra. Evidence: docs/research/nanded-fort-q96394830-pass.md.
// Tier T1 on the documented layer (OSM outline way 826268915, nearby roads and water, terrain). The constructed layer is a schematic outer rampart with 14 bastions, from the Gazetteer figures quoted by a secondary source.
import { levelInlandWaters, bastionRing } from './_common.mjs';

export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Nanded Fort (Nandgiri), Nanded, Maharashtra. Auto-T1 trace with light curation, tier T1 (outline-only); T2 is blocked on a plan.',
  'Base: data/traces/nanded-fort-q96394830.trace.json (OSM ODbL; Terrarium z15, ~30 m SRTM-derived terrain). Checked: the outline is OSM way 826268915 (historic=fort, Q96394830), 27 m from the ledger point, about 90 x 55 m on the Godavari bank in the old town; this is the right place.',
  'Kept: the outline and the mapped roads and water inside the grid. Dropped: mapped lines that lie wholly outside the +-200 m grid; the rest are clipped.',
  'Constructed layer (era 1617 only, tinted): an outer rampart on the mapped outline and 14 bastions. The inner rampart, its 10 bastions and the gate are not drawn: no source gives their positions.',
];

const inGrid = (p) => Math.abs(p[0]) <= 198 && Math.abs(p[1]) <= 198;

export default function curate(T, h) {
  const O = h.byId('outline');
  O.name = 'Fort outline · mapped (OSM way 826268915)';
  try { levelInlandWaters(T, h); } catch (e) { console.error('nanded: levelInlandWaters skipped', e.message); }
  // clip: drop road/waterway/water elements with no vertex inside the grid; trim the rest to the vertices inside it
  for (const e of [...T.elements]) {
    if (!['road', 'waterway', 'water'].includes(e.kind)) continue;
    const key = e.path ? 'path' : 'poly';
    const pts = e[key];
    if (!pts.some(inGrid)) { h.remove(e.id); continue; }
    if (e.kind !== 'water') e[key] = pts.filter(inGrid);
    if (e[key].length < 2) h.remove(e.id);
  }

  const ALL = ['1617'];
  const SRC = 'Wikipedia "Nanded Fort" and the Durg Bharari page "Nanded" quoting gazetteer records (secondary)';
  T.constructed = [
    { id: 'c-wall', kind: 'wall', path: O.poly, closed: true, thick: 3, merlon: true, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL, unreachableOk: true, unreachableNote: 'a closed schematic rampart on the site outline; the only gate is modern (iron, municipal) and its position is not mapped, so no opening is cut and the ring is seen from outside.',
      h: { v: 12, src: 'inferred', note: 'no rampart height is given; bastions are said to be 18-20 m, so a rampart of 12 m, lower than its bastions, is assumed, a guess' },
      name: 'Outer rampart on the mapped outline · schematic, 12 m assumed',
      basis: `${SRC}: a double rampart, originally 24 bastions (14 outer, 10 inner). No wall line is mapped, so the outer rampart is drawn on the OSM site outline, which is a boundary and not a survey. The inner rampart is not drawn.` },
    ...bastionRing({ path: O.poly, spacing: 18, r: 3.5, h: 19, hNote: 'bastions are 18-20 m tall per Wikipedia (secondary); the midpoint 19 m is used', eras: ALL, idPrefix: 'c-bastion',
      basis: `${SRC}: the outer rampart had 14 bastions. Spacing about 18 m is the outline length divided by 14 and gives regular positions; the true positions are not documented.` }),
  ];

  T.eras = [
    { id: '1617', year: '1617', label: 'Mughal-held double-rampart fort', short: '1617', lens: 'none',
      summary: 'The fort when the Mughals took Nanded in 1617: a basalt fort on the north bank of the Godavari with a double rampart and 24 bastions.',
      basis: 'Documented layer: only the mapped outline, carried back (inferred). Constructed layer: the written gazetteer figures only.',
      conjecture: 'No plan, survey or early view was read. Not drawn: the inner rampart and its 10 bastions, any historic gate, the water tank, cistern and storehouse, and the Nizam-era riverside structures, because none has a position in any source read. The outer rampart height and the bastion positions are assumptions. The date is that of a Mughal capture, not of the fort\'s founding, which no source gives reliably.',
      sources: [], facts: [`${SRC}: held by the Bahmani sultans from 1358, the Mughals from 1617, the Nizam of Hyderabad from 1724; originally 24 bastions, 14 on the outer rampart and 10 on the inner.`] },
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'The site as OpenStreetMap maps it now on Terrarium terrain: a small outline in the old town with nearby roads and the river. Only 8 or 9 of the bastions survive and the interior is a public garden.',
      basis: 'OSM ways inside the grid; Terrarium DEM. The surviving-bastion count is from written sources, not the map.',
      conjecture: 'Heights are unknown (kerb-high). The surviving bastions are not mapped separately and are not drawn here. Missing: a plan with the ramparts, bastions and gate.',
      sources: [], facts: [`${SRC}: the entrance is a modern iron gate by the Nanded Municipal Corporation; only 9 bastions survive (5 seen from outside, 4 from inside); the site is owned by the Archaeological Department.`] },
  ];
  // 1617: keep only the outline, carried back
  T.diffs ||= {};
  T.diffs['1617'] = { remove: T.elements.filter((x) => x.id !== 'outline').map((x) => x.id), add: [], modify: { outline: { ev: 'inferred', conf: 0.3, name: 'Fort outline · carried back, inferred', note: 'the present mapped outline assumed unchanged since 1617; no earlier plan was found' } } };
}
