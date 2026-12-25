// Curation for Madhavgarh Fort, Satna district, Madhya Pradesh. Evidence: docs/research/madhavagadh-fort-q97101388-pass.md.
// Tier T1 on the documented layer (OSM outline, roads, a stream, terrain). The constructed layer is a low schematic rampart on the outline: sources give no wall line, gate or height.
import { carryOver } from './_common.mjs';

export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Madhavgarh Fort, Satna district, Madhya Pradesh. Auto-T1 trace with light curation, tier T1 (outline-only); T2 is blocked on a plan.',
  'Base: data/traces/madhavagadh-fort-q97101388.trace.json (OSM ODbL; Terrarium z15, ~30 m SRTM-derived terrain). Checked: the outline is OSM way 521204130 (historic=castle, no Wikidata), 76 m from the ledger point; about 160 x 220 m. Right place.',
  'Kept: the outline, roads and the small stream inside the grid, clipped to the grid. Dropped: the far-off Satna waterway that only touches the grid and any road with fewer than two points inside.',
  'Constructed layer (eras 16th c. and today, tinted): a 6 m parapet on the outline, assumed. Sources name a palace suite and a deodhi gate-house but give no position, so none is drawn.',
];

const G = 258;
const inside = (p) => Math.abs(p[0]) <= G && Math.abs(p[1]) <= G;

export default function curate(T, h) {
  const O = h.byId('outline');
  O.name = 'Fort outline · mapped (OSM way 521204130)';
  // clip roads and waterways to the terrain grid: keep the longest run of points inside it
  for (const e of [...T.elements]) {
    if (e.kind !== 'road' && e.kind !== 'waterway') continue;
    let best = [], cur = [];
    for (const p of e.path) { if (inside(p)) cur.push(p); else { if (cur.length > best.length) best = cur; cur = []; } }
    if (cur.length > best.length) best = cur;
    if (best.length < 2 || e.id === 'waterway-3') { try { h.remove(e.id); } catch (err) { /* absent */ } } else e.path = best;
  }

  const ALL = ['16c', 'today'];
  const SRC = 'Wikipedia "Madhavgarh" and a Holidify page on Madhavgarh Fort (secondary)';
  T.constructed = [
    { id: 'c-wall', kind: 'wall', path: O.poly, closed: true, thick: 3, merlon: false, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL, unreachableOk: true, unreachableNote: 'a solid schematic parapet ring on the site outline; no gate has a source position, so it is seen from outside.',
      h: { v: 6, src: 'inferred', note: 'no wall height is given by any source read; 6 m is an assumed modest curtain for a small palace-fort, a guess and not a measurement' },
      name: 'Rampart on the mapped outline · schematic, 6 m assumed',
      basis: `${SRC}: a fort of the Madhav Singh line at Madhavgarh, about 7 km from Satna, now a heritage hotel with a Pratap Mahal suite and a Deodhi Phoola Mahal. No wall line is mapped, so a rampart is drawn on the OSM outline, which is a site boundary and not a survey.` },
  ];
  carryOver(T, '16c', ['outline'], { note: 'the present mapped outline assumed unchanged; no earlier plan was found' });

  T.eras = [
    { id: '16c', year: 'c. 16th c.', label: 'Madhav Singh\'s fort', short: '16th c.', lens: 'none',
      summary: 'The seat of the Madhav Singh line at Madhavgarh, said to be about 400 years old, on a small outline of about 160 x 220 m.',
      basis: 'Documented layer: the mapped outline, carried back (inferred). Constructed layer: one rampart from written descriptions.',
      conjecture: 'No plan, survey or early view was read and no construction date is given on the Wikipedia page. Not drawn: gates, bastions, the Pratap Mahal, the Deodhi Phoola Mahal, courtyards, because none has a position in any source read. Wall line and height are assumptions.',
      sources: [], facts: [`${SRC}: the village is named after Madhav Singh, son of Parikshitap Singh; the dynasty fell in 1584; a Marathas battle of 1787 is linked to the nearby Tunga battlefield, which the fort overlooks.`] },
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'The site as OpenStreetMap maps it now on Terrarium terrain: the outline, nearby roads and a small stream. It operates as a heritage hotel.',
      basis: 'OSM ways inside the grid; Terrarium DEM. Constructed view: written descriptions only.',
      conjecture: 'Heights are unknown (kerb-high). Missing: a plan with the wall circuit, gates and buildings; wall heights. One source says the fort is deteriorating unmaintained, another that it is a hotel; the two were not reconciled.',
      sources: [], facts: [`${SRC}: converted to a heritage hotel in 2000; the fort was once the centre of the Rewa state.`] },
  ];
}
