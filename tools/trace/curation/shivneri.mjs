// Curation for Shivneri Fort, Junnar, Pune district, Maharashtra. Evidence: docs/research/shivneri-pass.md.
// Tier T1 on the documented layer (OSM outline, two mapped cliff lines, birthplace marker, terrain). The constructed layer is a low schematic parapet on the outline: sources say walls stand only at key points on a cliff-bound hill and give no positions.
import { carryOver } from './_common.mjs';

export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Shivneri Fort, Junnar, Pune district, Maharashtra. Auto-T1 trace with light curation, tier T1 (outline-only); T2 is blocked on a plan.',
  'Base: data/traces/shivneri.trace.json (OSM ODbL; Terrarium z15, ~30 m SRTM-derived terrain, so the cliffs are smoothed). Checked: the outline is OSM way 198116052 (historic=fort, Q3520074), 320 m from the ledger point; this is the right hill.',
  'Kept: the outline, two OSM cliff lines, the OSM Birthplace marker and the access roads inside the grid. Dropped: a building 590 m outside the grid and roads that start far outside it.',
  'The Birthplace marker is not reachable on foot from the spawn: two mapped cliff lines separate it, and no approach path is drawn (none is mapped or documented in a source with a position).',
  'Constructed layer (eras 1630 and today, tinted): a 3 m parapet on the outline, assumed. The seven gates are named in order in a written source but have no position, so none is drawn.',
];

export default function curate(T, h) {
  const O = h.byId('outline');
  O.name = 'Fort outline · mapped (OSM way 198116052)';
  for (const id of ['building-12', 'road-7', 'road-2']) { try { h.remove(id); } catch (e) { /* absent */ } }

  const M = h.byId('marker-1'); M.unreachableOk = true; M.unreachableNote = 'two mapped cliff lines separate it from the spawn and no approach path is mapped or documented with a position; none is invented.';

  const ALL = ['1630', 'today'];
  const SRC = 'Wikipedia "Shivneri Fort" and the Durg Bharari page "Shivneri" (secondary)';
  T.constructed = [
    { id: 'c-wall', kind: 'wall', path: O.poly, closed: true, thick: 2, merlon: false, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL, unreachableOk: true, unreachableNote: 'a solid schematic parapet ring on the site outline; it has no gate (none has a source position), so it is seen from outside.',
      h: { v: 3, src: 'inferred', note: 'no wall height is given; the source says walls were raised only at key points above natural rock faces of about 100-125 ft, so a low 3 m parapet on the site outline is assumed, a guess and not a measurement' },
      name: 'Parapet on the mapped outline · schematic, 3 m assumed',
      basis: `${SRC}: a roughly triangular hill fort about 1.5 km long, ringed by steep rock faces, with walls only at key points and seven gates. No wall line is mapped, so a low parapet is drawn on the OSM site outline, which is a boundary and not a survey. A continuous wall overstates what the sources describe.` },
  ];

  carryOver(T, '1630', ['outline', 'cliff-5', 'cliff-6', 'marker-1'], { note: 'the present mapped lines assumed unchanged since 1630; no earlier plan was found' });

  T.eras = [
    { id: '1630', year: '1630', label: 'Shivaji born here', short: '1630', lens: 'none',
      summary: 'The Bhosale-held hill fort when Shivaji was born here on 19 February 1630: a cliff-bound triangular hilltop with walls only at key points and seven gates.',
      basis: 'Documented layer: the mapped outline, cliff lines and Birthplace marker, carried back (inferred). Constructed layer: a plain low parapet from written descriptions.',
      conjecture: 'No plan, survey or early view was read. Not drawn: the seven gates (Mahadarwaja, Ganesh, Peer, Hathi, Sipai, Phatak/Mena, Kulabkar) and the approach and chain route, the Badami and Kamani tanks, Ganga-Jamuna springs, Shivai temple, Ambar Khana, mosque, palace ruins, and the birthplace building, because none has a position in any source read. Wall line and height are assumptions.',
      sources: [], facts: [`${SRC}: Maloji Bhosale was granted Shivneri and Chakan in 1595; Shivaji was born at the fort on 19 February 1630; the fort passed to the Mughals in 1637.`] },
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'The site as OpenStreetMap maps it now on Terrarium terrain: the outline, two cliff lines, the Birthplace marker and nearby roads. Seven gates are described but not mapped.',
      basis: 'OSM ways and node inside the grid; Terrarium DEM. Constructed view: written descriptions only.',
      conjecture: 'Heights are unknown (kerb-high). The Birthplace marker is cut off from the spawn by two mapped cliff lines and no approach path is mapped; none is invented. Missing: a plan with gates, walls, tanks and buildings; wall heights.',
      sources: [], facts: [`${SRC}: a hill fort of roughly triangular plan; the main entrance is on the south-west and a second route climbs the western scarp by chains; the British took control in 1819 or 1820; listed among the Maratha Military Landscapes of India (UNESCO, 2025).`] },
  ];
}
