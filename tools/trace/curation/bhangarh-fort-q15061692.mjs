// Curation for Bhangarh Fort, Alwar district, Rajasthan. Evidence: docs/research/bhangarh-fort-q15061692-pass.md.
// Tier T1 on the documented layer (OSM outline and four short wall lines, Terrarium terrain). The constructed layer is a plain rampart on the outline: the written sources give no plan, wall height, gate position or bastion position.
import { carryOver } from './_common.mjs';

export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Bhangarh Fort (Bhangarh Haunted Fort), Alwar district, Rajasthan. Auto-T1 trace with light curation, tier T1 (outline and mapped wall lines); T2 is blocked on a plan (ASI or survey).',
  'Base: data/traces/bhangarh-fort-q15061692.trace.json (OSM ODbL; Terrarium z15, ~30 m SRTM-derived terrain, so the hill slope is smooth and scarps are not resolved).',
  'The outline is OSM way 1036086240 (historic=castle, ruins=yes, Q15061692). Four short OSM wall ways lie inside it and are kept as plan lines with no height. A long OSM wall way (131590352), a long track/footway, and two landuse zones run far outside the terrain grid and are dropped (hanging).',
  'Constructed layer (eras 1573 and today, tinted): a plain rampart on the mapped outline. Height is an assumption with its rule stated; the five gates are named in the sources but have no position, so they are not drawn; no bastion, temple, haveli, bazaar or palace has a position in any source read.',
];

export default function curate(T, h) {
  const O = h.byId('outline');
  O.name = 'Fort outline · mapped (OSM way 1036086240)';
  // outside the +-310 m terrain grid: would hang in the air
  h.remove('wall-2', 'road-6', 'zone-11', 'zone-12');
  // road-4 leaves the grid on the east: clip to the grid
  const r4 = h.byId('road-4');
  r4.path = r4.path.filter((p) => Math.abs(p[0]) <= 300 && Math.abs(p[1]) <= 300);
  const WN = { 'wall-7': 'OSM way 139084763', 'wall-8': 'OSM way 139084786', 'wall-9': 'OSM way 139084793', 'wall-10': 'OSM way 139084824' };
  for (const [id, w] of Object.entries(WN)) h.byId(id).name = `Mapped wall line (${w}) · elevation unknown`;

  const ALL = ['1573', 'today'];
  const SRC = 'Wikipedia "Bhangarh Fort" and ancient-history-sites.com "Bhangarh Fort: A Sixteenth-Century Fortified Settlement" (secondary)';
  T.constructed = [
    { id: 'c-wall', kind: 'wall', path: O.poly, closed: true, thick: 3, merlon: false, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL,
      h: { v: 5, src: 'inferred', note: 'no wall height is given in any source read (one describes only "towering walls"); 5 m is a round figure for a stone-and-brick town wall, a guess and not a measurement' },
      name: 'Rampart on the mapped outline · schematic, 5 m assumed',
      basis: `${SRC}: a stone-and-brick fortified settlement founded 1573 on sloping ground at the foot of the Aravalli hills, entered by five gates. No wall circuit is mapped inside the outline beyond four short lines, so the rampart is drawn on the OSM site outline, which is a boundary and not a survey.` },
  ];

  carryOver(T, '1573', ['outline'], { note: 'the present mapped outline assumed unchanged since the founding; no earlier plan was found' });

  T.eras = [
    { id: '1573', year: '1573', label: 'Founded for Madho Singh', short: '1573', lens: 'none',
      summary: 'The fortified town as founded in 1573 (Wikipedia: by Bhagwant Das as the residence of his second son Madho Singh): stone and brick, on sloping ground at the foot of the Aravalli hills, with five entrances and temples, havelis, a bazaar and a palace inside.',
      basis: 'Documented layer: only the mapped site outline, carried back (inferred). Constructed layer: a plain rampart from the written descriptions.',
      conjecture: 'No plan, survey or early view was read. Wall line, wall height and phasing are assumptions. Not drawn: the five gates (main, Lahori, Ajmeri, Phulbari, Delhi) because no position is given; the temples (Gopinath on a 14 ft plinth, Hanuman, Someshwar, Keshav Rai, Mangla Devi, Ganesh, Navin), Purohitji ki Haveli, Nachan ki Haveli, Jauhari Bazar, the royal palace and its pond, because none has a position in any source read. Sources disagree on the founder (Incredible India: Man Singh I, for his grandson Madho Singh I, 17th century).',
      sources: [], facts: [`${SRC}: built 1573; five entrances (a main gate and the Lahori, Ajmeri, Phulbari and Delhi gates); sequence from the entrance of Nachan ki Haveli, Jauhari Bazar, Gopinath Temple, with the royal palace at the far end on the lower slope.`] },
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'The ruins as OpenStreetMap maps them now, on Terrarium terrain: one castle outline, four short wall lines, footpaths and a ruins marker. The site is vacant and administered by the Government of India.',
      basis: 'OSM ways 1036086240, 139084763, 139084786, 139084793, 139084824, node 1447986300; Terrarium DEM. Constructed view: written descriptions only.',
      conjecture: 'Heights are unknown (kerb-high) on the documented layer. Missing: a plan with the wall circuit, gate positions and building footprints; wall heights; the date of abandonment (not stated in the sources read).',
      sources: [], facts: [`${SRC}: the town was later abandoned and left in ruins; a Muslim tomb stands outside the fort gate; the site is vacant and open to visitors.`] },
  ];
}
