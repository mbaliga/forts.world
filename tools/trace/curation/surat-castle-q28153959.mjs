// Curation for Surat Castle (Old Fort of Surat), Gujarat. Evidence: docs/research/surat-castle-q28153959-pass.md.
// Documented layer: the OSM outline (way 553850674) only. Constructed layer: rampart, four corner round bastions, the east gate, from written descriptions.
import { levelInlandWaters } from './_common.mjs';

export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Surat Castle (Old Fort of Surat), Gujarat. Auto-T1 trace with light curation, tier T1 (outline-only); T2 is blocked on a plan.',
  'Base: data/traces/surat-castle-q28153959.trace.json (OSM ODbL; Terrarium z15, ~30 m SRTM-derived terrain, so the fort platform is smoothed).',
  'The outline is OSM way 553850674 (historic=castle, Q28153959, about 100 x 105 m): it follows four round corner bastions, which the constructed layer sits on. No gate or interior building is mapped.',
  'Constructed layer (eras 1546 and today, tinted): 12.2 m rampart 4.1 m thick on the outline, four 12.2 m round corner bastions, one east gate cut mid-way on the mapped east wall. Heights and thickness are from the written sources read; positions are assumptions.',
];

export default function curate(T, h) {
  const O = h.byId('outline');
  O.name = 'Fort outline · mapped (OSM way 553850674)';
  try { levelInlandWaters(T, h); } catch (e) { console.error('surat: levelInlandWaters skipped', e.message); }

  const ALL = ['1546', 'today'];
  const SRC = 'Wikipedia "Surat Castle", Surat Municipal Corporation "Surat Fort" and mysurat.in "Surat Castle" (secondary)';
  // corner bastion centres fitted to the circular arcs of the mapped outline (least-squares circle on the arc vertices), radius ~12.5 m
  const B = [[34.2, -27.3, 12.5, 'south-east'], [21, 49, 12, 'north-east'], [-41, 11, 12.5, 'north-west'], [-33, -34, 12.5, 'south-west']];
  // east gate: mid-point of the mapped straight east wall between outline vertices 12 and 13
  const a = O.poly[12], b = O.poly[13], GATE = [+((a[0] + b[0]) / 2).toFixed(1), +((a[1] + b[1]) / 2).toFixed(1)];
  T.constructed = [
    { id: 'c-wall', kind: 'wall', path: O.poly, closed: true, thick: 4.1, merlon: true, src: 'inferred', ev: 'schematic', conf: 0.2, eras: ALL,
      h: { v: 12.2, src: 'inferred', note: `${SRC} say the curtain walls are nearly as high as the 12.2 m corner towers; one page says about 20 gaj and another 40-50 ft, unreconciled. 12.2 m used` },
      name: 'Rampart on the mapped outline · schematic, 12.2 m, 4.1 m thick', basis: `${SRC}: walls about 4.1 m thick and nearly as high as the bastions (12.2 m). No wall line is mapped, so the rampart follows the OSM outline, whose shape (arcs joined by straight runs) matches the described plan.` },
    ...B.map(([x, y, r, side], i) => ({ id: `c-bastion-${i + 1}`, kind: 'bastion', at: [x, y], r, merlon: true, src: 'inferred', ev: 'schematic', conf: 0.25, eras: ALL,
      h: { v: 12.2, src: 'inferred', note: 'about 12.2 m per the written descriptions (secondary); the Portuguese-style upper works are not drawn' },
      name: `Round corner bastion ${i + 1} (${side}) · schematic, 12.2 m`, basis: `${SRC}: a large round tower at each corner, about 12.2 m high. Centre and radius are fitted to the circular arc of the OSM outline at this corner.` })),
    { id: 'c-gate-east', kind: 'gate', wall: 'c-wall', at: GATE, w: 5, src: 'inferred', ev: 'schematic', conf: 0.15, eras: ALL, name: 'East gate · schematic opening',
      basis: `${SRC}: the main gate is on the eastern side (spiked doors, decorated inner face). A 5 m opening is cut at the mid-point of the mapped east wall run; the true position along the east side is not documented.` },
  ];

  { T.diffs ||= {};
    T.diffs['1546'] = { remove: T.elements.filter((x) => x.id !== 'outline').map((x) => x.id), add: [], modify: { outline: { ev: 'inferred', conf: 0.3, name: 'Fort outline · carried back, inferred', note: 'the present mapped outline assumed unchanged since 1546; no earlier plan was found' } } }; }

  T.eras = [
    { id: '1546', year: '1546', label: "Khudawand Khan's fort", short: 'Built 1546', lens: 'none',
      summary: 'The fort completed in 1546 for Sultan Mahmud Shah III of Gujarat by Khudawand Khan (Safi Agha) on the Tapi bank, after Portuguese raids: thick rampart, round corner bastions and a main gate on the east, with a landward moat about 18 m wide.',
      basis: 'Documented layer: only the mapped outline, carried back (inferred). Constructed layer: written descriptions only.',
      conjecture: 'No plan or early view was read. Not drawn: the moat (about 18.3 m wide, landward; no water surface is built for it), the river-side west gate (reported lost), the drawbridge, the six interior buildings and burj, the Portuguese-style bastion tops, cannon. Gate position along the east side, wall height (sources conflict) and the platform level are assumptions.',
      sources: [], facts: [`${SRC}: built 1540-46 under Mahmud Shah III by Khudawand Khan; walls about 4.1 m thick; corner towers about 12.2 m; plot about one acre; landward moat about 18.3 m.`, 'Akbar took Surat in 1573 and the fort passed to commandants from Delhi (mysurat.in).'] },
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'The site as OpenStreetMap maps it, on Terrarium terrain: the outline only. The castle was restored by Surat Municipal Corporation (assigned 2015) and is used as a heritage site.',
      basis: 'OSM ways inside the window; Terrarium DEM. Constructed view: written descriptions only.',
      conjecture: 'Heights are unknown (kerb-high) on the documented layer. The restored moat and drawbridge are not mapped. Missing: a plan of the interior and the gates.',
      sources: [], facts: [`${SRC}: English took the castle in 1759 and added a gateway outside the moat in 1760; the garrison left in 1862 and revenue and police offices occupied it; restoration assigned to the municipal corporation in 2015.`] },
  ];
}
