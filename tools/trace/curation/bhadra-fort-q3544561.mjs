// Curation for Bhadra Fort (Ahmedabad), Gujarat. Evidence: docs/research/bhadra-fort-q3544561-pass.md.
// Tier T1 on the documented layer (OSM outline and mapped buildings, terrain); a labelled constructed layer is drawn from written descriptions only.
// The mapped outline (OSM way 843168356, with a duplicate building way 1136222353) is only about 75 x 85 m: the palace / Azam Khan Sarai block, NOT the ~43 acre square circuit of 1411.
import { levelInlandWaters, bastionRing, gateTowers } from './_common.mjs';

export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Bhadra Fort (Ahmedabad), Gujarat. Auto-T1 trace with light curation, tier T1 (outline-only); T2 is blocked on a plan.',
  'Base: data/traces/bhadra-fort-q3544561.trace.json (OSM ODbL; Terrarium z15 terrain, essentially flat here).',
  'The mapped outline (OSM way 843168356) covers only the palace / Azam Khan Sarai block (about 75 x 85 m); the written 43-acre circuit and its eight gates are not mapped and not drawn.',
  'Constructed layer (eras 1411, 1637, today, tinted): rampart on the mapped outline, round bastions, a schematic east (Bhadra) gate pair, and the Azam Khan Sarai block from 1637. Heights are assumptions with their rule stated.',
];

export default function curate(T, h) {
  const O = h.byId('outline');
  O.name = 'Fort outline · mapped (OSM way 843168356), palace / sarai block';
  try { levelInlandWaters(T, h); } catch (e) { console.error('bhadra: levelInlandWaters skipped', e.message); }
  // the building way 1136222353 repeats the outline exactly: keep one
  T.elements = T.elements.filter((e) => e.id !== 'building-61');

  const ALL = ['1411', '1637', 'today'];
  const SARAI = ['1637', 'today'];
  const SRC = 'Wikipedia "Bhadra Fort" (secondary) and the Ahmedabad heritage site page';
  const HNOTE = 'no wall height is given; 7.6 m (25 ft) is the arch height of Teen Darwaza (Wikipedia), the only height figure for Ahmad Shah\'s works found, used as a minimum-scale analogue';

  // east gate (Bhadra Gate): on the east side of the outline, mid-segment between [31.87,-57.7] and [30.62,4.85]
  const GATE = [31.2, -26];
  // sarai footprint: outline pulled 5 m toward its centroid
  const cx = O.poly.reduce((s, p) => s + p[0], 0) / O.poly.length, cy = O.poly.reduce((s, p) => s + p[1], 0) / O.poly.length;
  const inset = O.poly.map(([x, y]) => { const d = Math.hypot(x - cx, y - cy) || 1; return [+(x + (cx - x) * 5 / d).toFixed(1), +(y + (cy - y) * 5 / d).toFixed(1)]; });

  T.constructed = [
    { id: 'c-wall', kind: 'wall', path: O.poly, closed: true, thick: 4, merlon: true, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL, h: { v: 7.6, src: 'inferred', note: HNOTE },
      name: 'Rampart on the mapped outline · schematic, 7.6 m assumed', basis: `${SRC}: Ahmad Shah I founded the fort on 4 March 1411 as a square circuit of about 43 acres with about 14 towers and eight gates. No wall line is mapped; this rampart follows the small OSM outline (palace block) as a stand-in for the real circuit, which is not located.` },
    ...bastionRing({ path: O.poly, spacing: 45, r: 4.5, h: 9, hNote: 'assumed a little above the 7.6 m rampart; the sources give about 14 towers for the whole circuit but no height', eras: ALL,
      basis: `${SRC}: about 14 towers on the 1411 circuit. Their positions are not documented; round bastions are spaced evenly on the mapped outline as a schematic reading only.` }),
    { id: 'c-gate-east', kind: 'gate', wall: 'c-wall', at: GATE, w: 5, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL, name: 'East gate (Bhadra Gate) · schematic opening', basis: `${SRC}: Bhadra Gate is the principal eastern entrance, built about 1411, facing the Maidan Shah and Teen Darwaza. Its exact place on the small mapped outline is assumed (mid east side).` },
    ...gateTowers({ wallPath: [...O.poly, O.poly[0]], gateAt: GATE, id: 'c-gtower-east', r: 4, h: 11, hNote: 'assumed taller than the rampart; the heritage page describes the facade as a brick structure with a pair of towers, no height given', top: 'chhatri', gap: 8, eras: ALL,
      basis: `${SRC}: the Bhadra Gate facade is described as an imposing brick structure with a pair of towers. Tower form and height are drawn schematically.` }),
    { id: 'c-sarai', kind: 'building', poly: inset, roof: 'flat', merlon: true, arches: true, unreachableOk: true, unreachableNote: 'a solid schematic block with no stair or door drawn; the documented courtyard is not known, so the interior is left filled.', src: 'inferred', ev: 'schematic', conf: 0.15, eras: SARAI,
      h: { v: 10, src: 'inferred', note: 'two-storey assumption: the written entrance is about 5.49 m (18 ft) high and the upper floor has a balcony; 10 m is two such storeys, not measured' },
      name: 'Azam Khan Sarai · schematic block, 10 m assumed', basis: `${SRC}: the Azam Khan Sarai was built in 1637 by the Mughal governor Azam Khan; entrance about 5.49 m high into an octagonal hall with an upper balcony. Its footprint is drawn as the mapped outline pulled in 5 m, which is an assumption.` },
  ];

  T.diffs ||= {};
  for (const y of ['1411', '1637']) T.diffs[y] = { remove: T.elements.filter((x) => x.id !== 'outline').map((x) => x.id), add: [], modify: { outline: { ev: 'inferred', conf: 0.3, name: 'Fort outline · carried back, inferred', note: 'the present mapped outline assumed unchanged; no earlier plan was found' } } };

  T.eras = [
    { id: '1411', year: '1411', label: "Ahmad Shah's citadel", short: 'Ahmad Shah 1411', lens: 'none',
      summary: "The citadel founded by Sultan Ahmad Shah I on 4 March 1411, east of the Sabarmati: a square circuit with towers and eight gates, the royal palace inside and the Maidan Shah square to the east.",
      basis: 'Documented layer: only the mapped outline, carried back (inferred). Constructed layer: written descriptions only.',
      conjecture: 'The mapped outline is a small block, not the 43-acre square. Not drawn: the full circuit, seven further gates, the palace, Ahmad Shah\'s mosque, Nagina Baugh, Maidan Shah and Teen Darwaza, because no plan or position was found. Rampart height, tower count placement and the gate site are assumptions.',
      sources: [], facts: [`${SRC}: foundation 4 March 1411; about 43 acres, 162 houses, eight gates, about 14 towers; Teen Darwaza arches 25 ft high with a 17 ft central roadway.`] },
    { id: '1637', year: '1637', label: 'Azam Khan Sarai', short: 'Sarai 1637', lens: 'none',
      summary: 'Mughal governor Azam Khan builds a sarai (rest house) in the fort in 1637; a seraglio is added later in the century.',
      basis: 'Documented layer: only the mapped outline, carried back (inferred). Constructed layer: written descriptions only.',
      conjecture: 'Sarai footprint is the outline inset 5 m; interior, octagonal hall and courtyard not drawn. Mandelslo\'s 1638 description of the Maidan Shah is not drawn (no position).',
      sources: [], facts: [`${SRC}: Azam Khan Sarai built 1637; entrance about 5.49 m high.`] },
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'The site as OpenStreetMap maps it now: the palace block, court and panchayat buildings. The sarai houses offices and courts; the Bhadra Plaza was restored 2012-14.',
      basis: 'OSM ways inside the window; Terrarium DEM. Constructed view: written descriptions only.',
      conjecture: 'Heights unknown (kerb-high) on the documented layer. Not drawn: the 1849 / 1878 clock tower, the Bhadra Kali temple and the Siddique Kotwal tomb (no mapped position).',
      sources: [], facts: [`${SRC}: used as a prison under the British; clock brought from London 1849, installed 1878; Bhadra Plaza works 2012-2014.`] },
  ];
}
