// Curation for Khetri Fort (Bhopalgarh), Jhunjhunu district, Rajasthan. Evidence: docs/research/khetri-fort-q110749731-pass.md.
// Tier T1 on the documented layer (OSM outline, one clipped road, terrain). The constructed layer is a schematic rampart on the outline: sources say ramparts run along the hill and gates stand on the access track, with no positions.
import { carryOver } from './_common.mjs';

export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Khetri Fort (Bhopalgarh), Jhunjhunu district, Rajasthan. Auto-T1 trace with light curation, tier T1 (outline-only); T2 is blocked on a plan.',
  'Base: data/traces/khetri-fort-q110749731.trace.json (OSM ODbL; Terrarium ~30 m SRTM-derived terrain). Checked: the outline is OSM way 673044915 (historic=fort), 264 m from the ledger point, about 590 x 760 m on the hill above Khetri; right place.',
  'Kept: the outline and the one mapped road, clipped to the 450 m grid. No wall line, gate or building is mapped.',
  'Constructed layer (eras 1754 and today, tinted): a 6 m rampart on the outline, assumed. Gates are said to lie along the access track but have no position, so none is drawn.',
];

const inside = (p) => Math.abs(p[0]) <= 440 && Math.abs(p[1]) <= 440;
function clipRuns(path) { const runs = []; let cur = []; for (const p of path) { if (inside(p)) cur.push(p); else { if (cur.length > 1) runs.push(cur); cur = []; } } if (cur.length > 1) runs.push(cur); return runs; }

export default function curate(T, h) {
  const O = h.byId('outline');
  O.name = 'Fort outline · mapped (OSM way 673044915)';
  for (const e of T.elements.filter((x) => x.kind === 'road')) {
    const r = clipRuns(e.path);
    if (!r.length) h.remove(e.id); else e.path = r.sort((a, b) => b.length - a.length)[0];
  }

  const ALL = ['1754', 'today'];
  const SRC = 'Live History India "Khetri Fort: Shekhawati\'s Hidden Gem" and Wikipedia "Khetri Nagar" (secondary)';
  T.constructed = [
    { id: 'c-wall', kind: 'wall', path: O.poly, closed: true, thick: 4, merlon: true, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL, unreachableOk: true, unreachableNote: 'a solid schematic rampart ring on the site outline; it has no gate (none has a source position), so it is seen from outside.',
      h: { v: 6, src: 'inferred', note: 'no rampart height is given by any source read; 6 m is an assumed value for a hill-fort curtain, a guess and not a measurement' },
      name: 'Rampart on the mapped outline · schematic, 6 m assumed',
      basis: `${SRC}: Raja Bhopal Singh built the hill fort in 1754; long ramparts run in both directions and gates stand along the track up to it. No wall line is mapped, so the rampart is drawn on the OSM site outline, which is a boundary and not a survey.` },
  ];
  carryOver(T, '1754', ['outline'], { note: 'the present mapped outline assumed unchanged since 1754; no earlier plan was found' });

  T.eras = [
    { id: '1754', year: '1754', label: 'Bhopal Singh builds the fort', short: '1754', lens: 'none',
      summary: 'Raja Bhopal Singh Shekhawat builds the fort on the hill above Khetri and names it Bhopalgarh: long ramparts, gates along the access track.',
      basis: 'Documented layer: the mapped outline, carried back (inferred). Constructed layer: a plain rampart from written descriptions.',
      conjecture: 'No plan, survey or early view was read. Not drawn: the gates on the track, bastions (none mentioned), the gazebo on the battlements, interior buildings and frescoed rooms, because none has a position in any source read. Rampart line and height are assumptions.',
      sources: [], facts: [`${SRC}: built in 1754 by Raja Bhopal Singh; the hill is called Bhopalgarh.`] },
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'The site as OpenStreetMap maps it now on Terrarium terrain: the outline and one road. Largely ruined and unpreserved per a visitor page.',
      basis: 'OSM ways inside the grid; Terrarium DEM. Constructed view: written descriptions only.',
      conjecture: 'Heights are unknown. Missing: a plan with ramparts, gates and buildings; wall heights.',
      sources: [], facts: [`${SRC}: most structures inside are ruined, a small settlement remains, and no preservation is described.`] },
  ];
}
