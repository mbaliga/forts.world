// Curation for Chandravalli (Chitradurga), Karnataka. Evidence: docs/research/chandravalli-q5071474-pass.md.
// Tier T1 (outline-only): the mapped site outline (OSM way 1355699962), the mapped lake "Chandravalli Kere", a stream, one track and a zone.
// No source read describes a fortification here, so no rampart, bastion or gate is drawn. The constructed layer is one brick house block only.
import { levelInlandWaters, rectAt } from './_common.mjs';

export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Chandravalli (Chitradurga), Karnataka: early historic settlement in a valley below the Chitradurga hills. Auto-T1 trace with light curation, tier T1 (outline-only).',
  'Base: data/traces/chandravalli-q5071474.trace.json (OSM ODbL; Terrarium z15, ~30 m SRTM-derived terrain, 400 x 400 m window).',
  'The outline is OSM way 1355699962 (historic=archaeological_site, Q5071474), only about 75 m across, far smaller than the excavated area the sources give (about 730 m square). Kept as mapped: the outline, Chandravalli Kere (OSM way 93769809), a stream, a track and a zone. Two roads outside the terrain grid are dropped.',
  'No written source read describes a rampart or gate here, so none is drawn. Constructed layer (era Satavahana): one schematic brick house block, from the excavation descriptions.',
];

export default function curate(T, h) {
  const O = h.byId('outline');
  O.name = 'Archaeological site outline · mapped (OSM way 1355699962)';
  try { levelInlandWaters(T, h); } catch (e) { console.error('chandravalli: levelInlandWaters skipped', e.message); }
  // drop elements wholly outside the 400 m terrain grid (they would hang in the air)
  for (const id of ['road-1', 'road-4']) { const i = T.elements.findIndex((x) => x.id === id); if (i >= 0) T.elements.splice(i, 1); }

  const SRC = 'Wikipedia "Chandravalli"; Thakur 2016 "Chandravalli - an early historic settlement in Karnataka" (ResearchGate abstract page); shastriyakannada.org "Chandravalli" (all secondary)';
  const ERA = ['satavahana'];
  const HOUSE = rectAt([-2, -4], 10, 7, 15);
  T.constructed = [
    { id: 'c-brick-house', kind: 'building', poly: HOUSE, roof: 'flat', src: 'inferred', ev: 'schematic', conf: 0.1, eras: ERA, unreachableOk: true, unreachableNote: 'a solid schematic block: the excavated rooms are not planned in any source read, so no door or room is drawn; look at it from outside.',
      name: 'Brick house block · schematic, 2.5 m assumed',
      basis: `${SRC}: Wheeler and later excavators found a housing complex of brick walls with covered drains and rammed red-gravel floors, and a many-roomed rectangular house with walls about 18 inches thick; one brick house is dated to the 2nd century AD by a coin on its floor. The footprint (10 x 7 m), position inside the mapped outline and orientation are assumptions: no excavation plan was read.`,
      h: { v: 2.5, src: 'inferred', note: 'single-storey brick walls assumed about 2.5 m; no height is given in any source read' } },
  ];

  // Satavahana era: the documented layer is the mapped outline and lake carried back (assumed unchanged); the lake itself may be later (Kadamba, 4th c.)
  T.diffs ||= {};
  T.diffs.satavahana = { remove: T.elements.filter((x) => x.id !== 'outline').map((x) => x.id), add: [], modify: { outline: { ev: 'inferred', conf: 0.3, name: 'Archaeological site outline · carried back, inferred', note: 'the present mapped outline assumed to mark the early historic settlement; the sources give a larger excavated area (about 730 m square)' } } };

  T.eras = [
    { id: 'satavahana', year: '1st-2nd c. AD', label: 'Early historic settlement', short: 'Satavahana', lens: 'none',
      summary: 'A brick-built early historic town in a triangular valley, main phase in the 1st and 2nd centuries AD, with brick houses, covered drains and rammed floors; Roman and Satavahana coins show trade.',
      basis: 'Documented layer: only the mapped site outline, carried back (inferred). Constructed layer: one brick house block from written descriptions.',
      conjecture: 'No plan of the excavations was read, and the sources describe no rampart, gate or tower, so none is drawn. House position, size and rooms are assumed. Not drawn: the other houses, drains and hearths, the megalithic burials, the Ankli Matha cave and the Kadamba rock inscription, because no source here gives a position tied to a mapped feature.',
      sources: [], facts: [`${SRC}: occupation from about the 1st century AD with its main phase in the 1st-2nd centuries; excavated 1909 (Narasimhachar, Rice, Shamashastry), 1928-30 (M. H. Krishna), 1947 (Wheeler); finds include denarii of Augustus, a Han coin and Satavahana lead coins.`] },
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'The site as OpenStreetMap maps it now: a small archaeological-site outline in a valley between the Chitradurga, Kirabanakallu and Jolagudda hills, with Chandravalli Kere to the east.',
      basis: 'OSM ways inside the window; Terrarium DEM.',
      conjecture: 'Heights are unknown (kerb-high) on the documented layer. Missing: an excavation plan with the trench and structure positions, and the position of the Ankli Matha cave (not mapped here).',
      sources: [], facts: [`${SRC}: a rock inscription of Mayurasharma (Kadamba, 4th-5th century; sources give 345, 350 and 450 AD) records a lake he built; the Ankli Matha cave temple lies between two large rocks near a lake.`] },
  ];
}
