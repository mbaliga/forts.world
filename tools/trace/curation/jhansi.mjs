// Curation for Jhansi Fort (Bangra hill), Uttar Pradesh. Evidence: docs/research/jhansi-pass.md.
// Tier T1 on the documented layer (OSM fort-grounds outline, four mapped wall lines, four named markers, terrain); no plan was found or downloaded.
// A labelled constructed layer is drawn from written descriptions only (rampart on the mapped wall lines, the Panch Mahal at its mapped marker).
import { levelInlandWaters, carryOver, rectAt } from './_common.mjs';

export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Jhansi Fort (Bangra hill, Jhansi), Uttar Pradesh. Auto-T1 trace with light curation, tier T1; T2 is blocked on a plan (none found on Commons).',
  'Base: data/traces/jhansi.trace.json (OSM ODbL; Terrarium z15, ~30 m SRTM-derived terrain, so the hill scarps are smoothed).',
  'Documented layer: OSM way 1364324291 "Jhansi Fort Grounds" (a grounds boundary, larger than the 312 x 225 m fort of the written sources), four mapped wall ways (447703342-5), markers Jhansi Fort, Panch Mahal, Gulam Gaus Khan Samadhi and Jumping Point. Heights unknown.',
  'Constructed layer (eras 1613, 1858, today; tinted): rampart on the mapped wall lines and the Panch Mahal block at its marker. Heights are assumptions with their rule stated. Gates are named by the district page but none can be tied to a mapped feature, so none is drawn.',
];

export default function curate(T, h) {
  try { levelInlandWaters(T, h); } catch (e) { console.error('jhansi: levelInlandWaters skipped', e.message); }
  const O = h.byId('outline');
  O.name = 'Jhansi Fort Grounds · mapped boundary (OSM way 1364324291)';

  const WALLS = T.elements.filter((e) => e.kind === 'wall').map((e) => e.id);
  const wallN = { 'wall-9': '447703342', 'wall-10': '447703343', 'wall-11': '447703344', 'wall-12': '447703345' };
  for (const id of WALLS) { const w = h.byId(id); if (w && wallN[id]) w.name = `Fort wall · mapped (OSM way ${wallN[id]})`; }

  const PM = h.byId('marker-3'); // Panch Mahal marker (OSM node 12633930453)
  const SRC1 = 'jhansi.nic.in "Jhansi Fort" and Incredible India "Jhansi Fort" (secondary)';
  const SRC2 = 'housing.com "Jhansi Fort" (secondary)';
  const ALL = ['1613', '1858', 'today'];
  const wallBasis = `${SRC1}; ${SRC2}: granite walls 16-20 ft thick (about 4.9-6.1 m; 5.5 m used) on the rocky Bangra hill, built by Bir Singh Deo of Orchha. No height is given for the fort wall, so the drawn height is an assumption. The line is the OSM wall way; the walls as mapped are fragments of the circuit, not a full ring.`;
  T.constructed = [
    ...WALLS.map((id) => ({ id: `c-${id}`, kind: 'wall', path: h.byId(id).path, closed: false, thick: 5.5, merlon: true, src: 'inferred', ev: 'schematic', conf: 0.15, eras: ALL,
      h: { v: 9, src: 'inferred', note: 'no fort-wall height is given; 9 m (about 30 ft) is the upper end of the 18-30 ft town-wall height in a 19th-century account of the 1858 siege (Chapter XXVI, Sepoy War, ibiblio), used as an analogue for a granite wall on a rock' },
      name: `Rampart on mapped wall ${wallN[id]} · schematic, 5.5 m thick, 9 m assumed`, basis: wallBasis })),
    { id: 'c-panch-mahal', kind: 'building', poly: rectAt(PM.at, 14, 10, 0), roof: 'flat', merlon: true, arches: true, src: 'osm:node/12633930453', ev: 'schematic', conf: 0.15, eras: ['1858', 'today'],
      h: { v: 12, src: 'inferred', note: 'four storeys of 3 m (the level builder default storey height); no height is given. The name suggests several floors but the count is not stated in the sources read' },
      name: 'Panch Mahal · schematic block, 14 x 10 m and 12 m assumed', basis: `${SRC2}: the British rebuilt the eastern support and added a floor to the Panch Mahal. The position is the OSM marker (node 12633930453); the footprint, the date of the building and its height are not documented, so a plain arched block stands there in the 1858 and today views only.`, unreachableOk: true, unreachableNote: 'a solid schematic block with no door drawn; look at it from outside.' },
  ];

  // historic eras: only the mapped boundary, wall lines and the fort marker, carried back (inferred); no earlier plan was found
  T.diffs ||= {};
  const k0 = ['outline', ...WALLS, 'marker-1'];
  carryOver(T, '1613', k0, { note: 'the present mapped line is assumed unchanged since the founding (1613); no earlier plan was found' });
  carryOver(T, '1858', [...k0, 'marker-3', 'marker-4'], { note: 'the present mapped line and markers are assumed unchanged since 1858; no plan of the siege was found' });

  T.eras = [
    { id: '1613', year: 'c. 1613', label: 'Bir Singh Deo fort', short: 'Bundela 1613', lens: 'none',
      summary: 'The hill fort that Raja Bir Singh Deo of Orchha built on the rocky Bangra hill: granite walls 16-20 ft thick.',
      basis: 'Documented layer: the mapped fort-grounds outline, wall lines and fort marker, carried back (inferred). Constructed layer: rampart on the mapped wall lines from written descriptions.',
      conjecture: 'No plan or early view was read. Wall height, the full circuit, the ten gates, the two-sided moat and the 22 supporting structures reported by a secondary source are not drawn: none has a position. The 1613 date is given as "possibly" by one source; the others give only his reign, 1606-27.',
      sources: [], facts: [`${SRC1}: built by Raja Bir Singh Ju Deo of Orchha (reign 1606-27) on Bangra hill in Balwantnagar, today Jhansi; ten gates, nine named (Khandero, Datia, Unnao, Jharna, Laxmi, Sagar, Orchha, Sainyar, Chand), the Incredible India page adds Bhanderi.`, `${SRC2}: built possibly about 1613; about 15 acres, 312 m long and 225 m wide; granite walls 16-20 ft thick.`] },
    { id: '1858', year: '1858', label: 'Siege of Jhansi', short: 'Siege 1858', lens: 'none',
      summary: 'The fort when Sir Hugh Rose besieged the city in March-April 1858; Rani Lakshmibai left the fort and the British took it.',
      basis: 'Documented layer: mapped boundary, wall lines, fort, Panch Mahal and Jumping Point markers, carried back (inferred). Constructed layer: rampart and Panch Mahal block, schematic.',
      conjecture: 'No siege plan was found (the Commons results hold books on the revolt, not a plan page). Not drawn: breach, batteries, the city wall, Karak Bijli and Bhawani Shankar guns (no positions), the Maratha extension Shankargarh (no extent). The Panch Mahal shape and date are unknown; the British floor was added after the siege (date not stated).',
      sources: [], facts: [`${SRC2}: Company forces under Hugh Rose attacked in March and early April 1858 and took the fort on 4 April 1858; Rani Lakshmi Bai escaped on horseback.`, 'Chapter XXVI, Sepoy War (ibiblio): the fort stood on a rock forming one side of the city, which was ringed by a wall of 18-30 ft and flanking bastions; a breach was made by 29 March and the city stormed at 3 a.m. on 3 April.', `${SRC2}: Naroshankar enlarged the fort from 1742 (the extension called Shankargarh), after Jhansi passed to the Peshwa in 1728.`] },
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'The site as OpenStreetMap maps it now on Terrarium terrain: fort grounds, four wall lines, the Panch Mahal, a tomb and the Jumping Point; a museum in the Rani Mahal and a sound-and-light show operate.',
      basis: 'OSM ways, nodes and relations inside the window; Terrarium DEM. Constructed view: written descriptions only.',
      conjecture: 'Heights are unknown (kerb-high) on the documented layer. Missing: a plan with the wall circuit, ten gates, Rani Mahal, temples, Karak Bijli tank and the Panch Mahal; wall heights.',
      sources: [], facts: [`${SRC1}: in the main fort area stand the Karak Bijli tank, Rani Jhansi garden, a Shiv temple, the tombs of Ghulam Gaus Khan, Moti Bai and Khuda Baksh, and a collection of sculptures of Bundelkhand.`, `${SRC2}: the Rani Mahal, built in the late 19th century, houses an archaeological museum; the British gave the city to Scindia in 1861 and took it back in 1868.`] },
  ];
}
