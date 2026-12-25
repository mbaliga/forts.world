// Curation for Agroha Mound (Agroha Dheh), Hisar district, Haryana. Evidence: docs/research/agroha-mound-q4694244-pass.md.
// Tier T1 on the documented layer (OSM mound outline, mapped "Agroha Fort" point, terrain). A simple labelled rampart is drawn on the outline from written reports only.
import { carryOver } from './_common.mjs';

export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Agroha Mound (Agroha Dheh), Hisar district, Haryana. Auto-T1 trace with light curation, tier T1 (outline-only); T2 is blocked on a plan or survey.',
  'Base: data/traces/agroha-mound-q4694244.trace.json (OSM ODbL; Terrarium z15, ~30 m SRTM-derived terrain, so the mound relief is smoothed away).',
  'The outline is OSM way 321865517 (archaeological_site, Q4694244, about 95 x 105 m); the written sources give the mound as about 125 acres, so the mapped outline is only a small part of it. The mapped point "Agroha Fort" (OSM node 3286354013) is kept.',
  'Constructed layer (tinted): one low rampart on the mapped outline, from the excavators\' report of a defensive wall. No bastions, gates or buildings are drawn: no source describes them.',
];

export default function curate(T, h) {
  const O = h.byId('outline');
  O.name = 'Agroha Mound outline · mapped (OSM way 321865517)';
  const M = h.byId('marker-1'); if (M) { M.name = 'Agroha Fort · mapped point (OSM node 3286354013)'; M.unreachableOk = true; M.unreachableNote = 'the point lies about 190 m west of the mapped mound, outside the schematic wall; no gate is sourced, so the wall is closed'; }
  // drop footprints that straddle the terrain-grid edge (they would hang in the air)
  const B = T.bounds[2];
  T.elements = T.elements.filter((e) => !(e.poly && e.kind === 'building' && e.poly.some((p) => Math.abs(p[0]) > B - 2 || Math.abs(p[1]) > B - 2)));

  const SRC = 'Wikipedia "Agroha Mound" (excavations report a wall for defence and a fortified township, 4th c. BCE to 14th c. CE)';
  T.constructed = [
    { id: 'c-wall', kind: 'wall', path: O.poly, closed: true, thick: 4, merlon: false, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ['800', 'today'],
      h: { v: 3, src: 'inferred', note: 'no wall height is published; 3 m is an assumption for a brick curtain on a mound top, not a measurement' },
      name: 'Defensive wall on the mapped outline · schematic, 3 m assumed',
      basis: `${SRC}; Hisar district page and The Print (2025) also call Agroha a fortified township. The wall's line, length, thickness and height are not published, so it is drawn on the OSM site outline, which is a boundary and not a survey.` },
  ];

  carryOver(T, '800', ['outline'], { note: 'the mapped outline assumed to hold for the Gurjar-Pratihara phase (8th-11th c.), the phase the 2025 ASI trenches reached; no earlier plan was found' });

  T.eras = [
    { id: '800', year: '8th-11th c.', label: 'Gurjar-Pratihara town', short: '8th-11th c.', lens: 'none',
      summary: 'The mound in the phase the 2025 ASI trenches reached (8th to 11th century CE), inside a longer fortified occupation dated 4th century BCE to 14th century CE.',
      basis: 'Documented layer: only the mapped mound outline, carried back (inferred). Constructed layer: one rampart from written reports.',
      conjecture: 'Not drawn: the massive platform with a brick wall found in 2025, the Buddhist stupa and Hindu temple of 1978-81, houses and the earlier phases, because no source gives their position. Wall line, thickness, height and its date within the 4th c. BCE to 14th c. CE sequence are assumptions; no gates or bastions are described.',
      sources: [], facts: ['Wikipedia "Agroha Mound": 2025 ASI trenches yielded Gurjar-Pratihara period finds (8th-11th c. CE).', 'The Print (2025): a massive platform with a brick wall was uncovered late in the 2025 season; digging had not reached natural soil.'] },
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'The protected mound as OpenStreetMap maps it, on Terrarium terrain. Excavated in 1888-89, 1938-39, 1978-84 and 2025; protected as a site of national importance since 1926.',
      basis: 'OSM ways and node inside the window; Terrarium DEM. Constructed view: written reports only.',
      conjecture: 'Heights are unknown (kerb-high) on the documented layer. The mapped outline (~0.5 ha) is far smaller than the 125 acres the sources give for the mound. Missing: a site plan with the wall circuit, trench plans, mound contours.',
      sources: [], facts: ['Wikipedia "Agroha Mound": ASI protected site since 1926; mound area given as 125 acres; excavation depth about 3.65 m (Tribune, Haryana Tourism).'] },
  ];
}
