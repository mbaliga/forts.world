// Curation for Qila Mubarak (Bathinda Fort), Bathinda, Punjab. Evidence: docs/research/qila-mubarak-bathinda-pass.md.
// Tier T1 on the documented layer (OSM fort outline, the mapped Sikh temple, mapped streets, terrain). The constructed layer is a rampart on the mapped
// outline with the bastion counts and the single east gate from the written descriptions; heights and exact positions are assumptions.
import { carryOver, bastionRing, gateTowers, pathLength, sampleAlong } from './_common.mjs';

export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Qila Mubarak (Bathinda Fort), Bathinda, Punjab. Auto-T1 trace with light curation, tier T1 (outline-only); T2 is blocked on a plan.',
  'Base: data/traces/qila-mubarak-bathinda.trace.json (OSM ODbL; Terrarium z15, ~30 m SRTM-derived terrain, so the mound and scarps are smoothed).',
  'The outline is OSM relation 18111373 (historic=fort, about 250 x 240 m, 6 ha; ledger point 37 m away). The "Old Fort" zone, one Sikh temple footprint and the mapped streets are kept; streets that run out of the terrain grid are dropped (hanging).',
  'Constructed layer (eras 1240, 1754 and today, tinted): rampart on the mapped outline, four large corner bastions, small bastions, the single east gate with a bastion pair. Heights are assumptions with their rule stated.',
];

const LIM = 275;
const snap = (O, p) => { let best = [1e9, p]; for (let j = 0; j < O.length; j++) { const a = O[j], b = O[(j + 1) % O.length], dx = b[0] - a[0], dy = b[1] - a[1], l2 = dx * dx + dy * dy || 1, u = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / l2)), q = [a[0] + u * dx, a[1] + u * dy], d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (d < best[0]) best = [d, q]; } return best; };

export default function curate(T, h) {
  const O = h.byId('outline');
  O.name = 'Fort outline · mapped (OSM relation 18111373)';
  h.byId('zone-19').name = 'Old Fort zone · mapped (OSM way 399642942)';

  // east gate: the written description gives one entrance on the east face. Position = where the mapped "Fort to Mehna Chowk Road" (road-3) meets the outline: an assumption.
  const end = [165.85, 51.16]; // inner end of OSM road-3 (the road itself is dropped below: it runs out of the grid)
  const [, g0] = snap(O.poly, end); const GATE = [+g0[0].toFixed(1), +g0[1].toFixed(1)];
  // streets that leave the terrain grid hang in the air
  const hang = T.elements.filter((e) => e.path && e.path.some((p) => Math.abs(p[0]) > LIM || Math.abs(p[1]) > LIM)).map((e) => e.id);
  h.remove(...hang);
  const ring = [...O.poly, O.poly[0]];

  // four large corner bastions: outline vertices extreme in the four diagonal directions (a reading of the map)
  const dirs = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
  const corners = dirs.map(([sx, sy]) => O.poly.reduce((b, p) => (sx * p[0] + sy * p[1] > sx * b[0] + sy * b[1] ? p : b)));
  const ALL = ['1240', '1754', 'today'];
  const SRC = 'Wikipedia "Qila Mubarak, Bathinda", ThePrint (2022) and Live History India (secondary)';
  const avoid = [[GATE[0], GATE[1], 30], ...corners.map((c) => [c[0], c[1], 14])];
  const spacing = pathLength(ring) / 32;

  T.constructed = [
    { id: 'c-wall', kind: 'wall', path: O.poly, closed: true, thick: 5, merlon: false, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL,
      h: { v: 30, src: 'inferred', note: 'Wikipedia infobox gives a fort height of 30 m (98 ft); the Imperial Gazetteer figure quoted there is about 118 ft (36 m) and ThePrint says more than 100 ft. These may measure the mound plus wall, so 30 m is applied to the wall as a rough upper rule, not a measured wall height' },
      name: 'Rampart on the mapped outline · schematic, 30 m assumed',
      basis: `${SRC}: a brick fort of about 14-15 acres on raised ground, mud brick with later brick repairs, 36 bastions at its peak. No wall line is mapped separately, so the rampart follows the OSM fort outline (about 6 ha, matching the stated area).` },
    ...bastionRing({ path: O.poly, spacing, r: 5, h: 32, hNote: 'assumed a little above the 30 m wall', eras: ALL, avoid, idPrefix: 'c-small',
      basis: `${SRC}: 32 small bastions and 4 large corner bastions (36 at peak). Spacing is regular from the outline length and is not evidence; true positions are not documented. Some are skipped near the gate and corners.` }).map((b) => ({ ...b, name: b.name.replace('Round bastion', 'Small round bastion') })),
    ...corners.map((c, i) => ({ id: `c-corner-${i + 1}`, kind: 'bastion', at: [c[0], c[1]], r: 9, merlon: true, src: 'inferred', ev: 'schematic', conf: 0.15, eras: ALL,
      h: { v: 34, src: 'inferred', note: 'assumed above the 30 m wall: large corner bastions' }, name: `Large corner bastion ${i + 1} · schematic, 34 m assumed`,
      basis: `${SRC}: four large bastions at the four corners. Which outline corner holds each is a reading of the map (the vertex furthest in each diagonal direction), not evidence.` })),
    { id: 'c-gate-east', kind: 'gate', wall: 'c-wall', at: GATE, w: 6, src: 'inferred', ev: 'schematic', conf: 0.15, eras: ALL, name: 'East gate · schematic opening',
      basis: `${SRC}: a single entrance on the eastern face, a three-storey gateway with spiked doors. A 6 m opening is cut where the mapped Fort to Mehna Chowk Road (OSM) meets the east outline; the exact position is an assumption.` },
    ...gateTowers({ wallPath: ring, gateAt: GATE, id: 'c-gtower', r: 7, h: 34, hNote: 'assumed as high as the large corner bastions; the three-storey gateway itself is not modelled', gap: 12, eras: ALL,
      basis: `${SRC}: the gateway is flanked by two major bastions. The pair stands either side of the assumed gate position; the three-storey gate block and its raised forecourt are not drawn.` }),
  ];
  // nothing on the constructed layer may stand outside the grid
  T.constructed = T.constructed.filter((e) => !(e.at && (Math.abs(e.at[0]) > LIM || Math.abs(e.at[1]) > LIM)));
  // the large bastions are solid blocks reached from the rampart line
  for (const e of T.constructed) if (/corner|gtower/.test(e.id)) { e.unreachableOk = true; e.unreachableNote = 'a solid schematic bastion with no stair drawn; look at it from the rampart line.'; }

  const KEEP = ['outline', 'zone-19'];
  const BASE = 'the present mapped outline assumed unchanged; no earlier plan was found';
  carryOver(T, '1240', KEEP, { note: BASE });
  carryOver(T, '1754', KEEP, { note: BASE });

  T.eras = [
    { id: '1240', year: '1240', label: 'Tabarhind under the Delhi Sultanate', short: '1240', lens: 'none',
      summary: 'The brick fort (Tabarhind) held by Malik Altunia, where Razia Sultan was imprisoned in 1240: a high rampart with 36 bastions at its peak and one gate on the east.',
      basis: 'Documented layer: only the mapped outline and Old Fort zone, carried back (inferred). Constructed layer: written descriptions only.',
      conjecture: 'No plan or early view was read. Not drawn: the three-storey gate block, the Rani Mahal on its bastion, interior buildings, the raised muster platform, ditch or moat, brick phases. How many of the 36 bastions existed in 1240 is not stated; the ring is the peak count.',
      sources: [], facts: [`${SRC}: Razia Sultan was imprisoned in the fort in 1240 by Altunia, governor under the Delhi Sultanate; the fort was then called Tabarhind. Origin dates in the sources run from about 90-110 AD (Raja Dab) to the 6th century.`] },
    { id: '1754', year: '1754', label: 'Gobindgarh, Patiala conquest', short: '1754', lens: 'none',
      summary: 'Baba Ala Singh of Patiala took the fort in 1754 and it was renamed Gobindgarh. The schematic rampart is the same ring.',
      basis: 'Documented layer: only the mapped outline and zone, carried back (inferred). Constructed layer: the same schematic ring.',
      conjecture: 'Which bastions had already collapsed or been rebuilt by 1754 is not documented. The gurdwara (main structure 1835) is not yet present on this view.',
      sources: [], facts: [`${SRC}: Ala Singh of Patiala conquered the fort in 1754; the name Gobindgarh follows the gurdwara commemorating Guru Gobind Singh's visit (1707 per Live History India).`] },
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'The site as OpenStreetMap maps it now, on Terrarium terrain: the fort outline, the Old Fort zone, a Sikh temple footprint and the streets around. Gurdwara Qila Mubarak stands inside; much of the fort is closed to visitors.',
      basis: 'OSM relation 18111373, way 399642942, the mapped building and streets; Terrarium DEM. Constructed view: written descriptions only.',
      conjecture: 'Heights are unknown (kerb-high) on the documented layer. Missing: a plan with the wall circuit, bastion and gate positions; wall heights; the surviving brick phases. Several bastions have collapsed in recent years (ThePrint): the schematic ring over-states what stands.',
      sources: [], facts: [`${SRC}: monument of national importance under the ASI; the gurdwara's main structure dates to 1835 (Maharaja Karam Singh); a main bastion partly collapsed in 2022 and the area beside the Rani Mahal is closed.`] },
  ];
}
