// Curation for Ranjankudi Fort (Perambalur district), Tamil Nadu. Evidence: docs/research/ranjankudi-fort-q12066895-pass.md.
// Tier T1 on the documented layer (OSM outline, two mapped small buildings, nearby roads, terrain); a labelled constructed layer is drawn from written descriptions only.
import { bastionRing } from './_common.mjs';

export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Ranjankudi Fort (Perambalur district), Tamil Nadu. Auto-T1 trace with light curation, tier T1 (outline-only); T2 is blocked on a plan.',
  'Base: data/traces/ranjankudi-fort-q12066895.trace.json (OSM ODbL; Terrarium z15, ~30 m SRTM-derived terrain).',
  'The outline is OSM way 292493479 (historic=fort, Q12066895, about 220 x 370 m). No wall line, gate or bastion is mapped. Roads and waterways that leave the terrain grid are dropped.',
  'Constructed layer (17th century, 1751 and today, tinted): rampart on the mapped outline and semicircular bastions as written descriptions say. Heights are assumptions with their rule stated.',
];

export default function curate(T, h) {
  const O = h.byId('outline');
  O.name = 'Fort outline · mapped (OSM way 292493479)';
  // these lines run well beyond the +-340 m terrain grid and would hang in the air
  h.remove('road-1', 'road-4', 'road-5', 'road-6', 'road-7', 'road-8', 'road-9', 'road-10', 'road-11', 'road-12', 'waterway-2', 'waterway-3');

  const ALL = ['17c', '1751', 'today'];
  const SRC = 'Wikipedia "Ranjankudi Fort", Perambalur district site and DT Next 2019 (secondary)';
  T.constructed = [
    { id: 'c-wall', kind: 'wall', path: O.poly, closed: true, thick: 4, merlon: true, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL, h: { v: 8, src: 'inferred', note: 'no wall height is given by any source read; 8 m is an assumed height for a cut-stone rampart of a minor Carnatic fort' },
      name: 'Rampart on the mapped outline · schematic, 8 m assumed', basis: `${SRC}: an oblong fort with semicircular bastions and a surrounding moat, three tiers of cut-stone work, the lower bastion being the main rampart ringed by a mud wall. No wall line is mapped, so the rampart is drawn on the OSM outline, a site boundary and not a survey.` },
    ...bastionRing({ path: O.poly, spacing: 55, r: 6, h: 9, hNote: 'assumed a little above the 8 m rampart', eras: ALL,
      basis: `${SRC}: semicircular bastions. Their count and spacing are not given; regular spacing along the outline is an assumption and positions are not evidence.` }),
  ];

  // historic eras carry back only the mapped outline (inferred); the buildings and roads are today's
  T.diffs ||= {};
  const rm = T.elements.filter((x) => x.id !== 'outline').map((x) => x.id);
  for (const id of ['17c', '1751']) T.diffs[id] = { remove: rm, add: [], modify: { outline: { ev: 'inferred', conf: 0.3, name: 'Fort outline · carried back, inferred', note: 'the present mapped outline assumed unchanged since then; no plan or early survey was found' } } };

  T.eras = [
    { id: '17c', year: '17th c.', label: 'Jagirdar fort', short: '17th c.', lens: 'none',
      summary: 'A cut-stone oblong fort with semicircular bastions and a moat, built by a jagirdar of the Nawab of the Carnatic according to the district site; Wikipedia gives a 15th-century, Vijayanagar Nayaka origin instead.',
      basis: 'Documented layer: only the mapped site outline, carried back (inferred). Constructed layer: written descriptions only.',
      conjecture: 'The sources disagree on the founding date (15th or 17th century) and on which tier is highest. No plan was read. Wall line, heights, bastion count and spacing are assumptions. Not drawn: the moat, the three tiers (Pettai, Kottai Medu, lower bastion), palace, temples, underground chamber and passage, central pit, pool and wells, because none has a source position.',
      sources: [], facts: [`${SRC}: built in the 17th century by a jagirdar of the Nawab of the Carnatic; believed to have held temples to Shiva and Hanuman; about 11 wells, now closed (DT Next).`] },
    { id: '1751', year: '1751', label: 'Valikondah', short: '1751', lens: 'none',
      summary: 'The fort at the time of the Battle of Valikondah (1751) and the surrender of the French under D\'Auteuil (May 1752) during the Carnatic wars.',
      basis: 'Documented layer: only the mapped site outline, carried back (inferred). Constructed layer: the same written description of the fort.',
      conjecture: 'No source describes the fort in 1751 differently from the general description, so the same schematic rampart and bastions are shown. Troop positions and the battle are not drawn.',
      sources: [], facts: [`${SRC}: British troops backed by Mohammed Ali fought French troops backed by Chanda Sahib at Valikondah in 1751; in May 1752 D'Auteuil retreated to the fort, where the jagirdar sided with the British, and surrendered.`] },
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'The ruined fort as OpenStreetMap maps it now, on Terrarium terrain: the site outline, two small mapped buildings east of it and nearby tracks.',
      basis: 'OSM ways inside the terrain window; Terrarium DEM. Constructed view: written descriptions only.',
      conjecture: 'Heights are unknown (kerb-high) on the documented layer. Missing: a plan with the wall circuit, gates, tiers and interior buildings; wall heights; the moat line.',
      sources: [], facts: [`${SRC}: in ruins and maintained by the Archaeological Survey of India; reported to lack basic amenities (DT Next 2019).`] },
  ];
}
