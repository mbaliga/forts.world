// Curation for Siddavatam Fort, YSR Kadapa district, Andhra Pradesh. Evidence: docs/research/siddavatam-fort-q17351089-pass.md.
// Tier T1 on the documented layer (OSM outline, one inner wall line, four small round wall features, a building, the Penna, terrain); no plan found.
// A labelled constructed layer (rampart on the outline, 17 round bastions) is drawn from written descriptions only.
import { bastionRing, carryOver, pathLength } from './_common.mjs';

export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Siddavatam Fort, YSR Kadapa, Andhra Pradesh. Auto-T1 trace with light curation, tier T1 (outline, mapped wall lines, Penna river); T2 is blocked on a plan.',
  'Base: data/traces/siddavatam-fort-q17351089.trace.json (OSM ODbL; Terrarium z15 ~30 m SRTM-derived terrain).',
  'Outline OSM way 497204232 (about 12 ha, matching the 30 acres written); wall lines OSM ways 497204230, 497205086, 497205089, 497205091, 497205094, 497205096.',
  'Constructed layer (tinted): rampart on the mapped outline and 17 round bastions, from written descriptions (Wikipedia, Star of Mysore). No gate is placed: sources say gateways stand at both ends but give no position.',
];

export default function curate(T, h) {
  const O = h.byId('outline');
  O.name = 'Fort outline · mapped (OSM way 497204232)';
  const names = { 'wall-3': 'Inner wall line · mapped (OSM way 497204230), height unknown', 'wall-4': 'Round wall feature · mapped (OSM way 497205086), height unknown', 'wall-5': 'Round wall feature · mapped (OSM way 497205089), height unknown', 'wall-6': 'Round wall feature · mapped (OSM way 497205091), height unknown', 'wall-7': 'Round wall feature · mapped (OSM way 497205094), height unknown', 'wall-8': 'Wall feature · mapped (OSM way 497205096), height unknown' };
  for (const [id, n] of Object.entries(names)) { const w = h.byId(id); if (w) w.name = n; }

  const ALL = ['1600s', 'today'];
  const SRC1 = 'Wikipedia "Siddavatam" (mud fort under the Matli Rajulu, remodelled as a rock fort; ~30 acres; 17 bastions still visible; gateways at both ends)';
  const SRC2 = 'Star of Mysore "Musings on Siddavatam Fort" (thirty acres; seventeen partly destroyed bastions; many gateways visible; banks of the Pennar)';
  const per = pathLength(O.poly, true);
  T.constructed = [
    { id: 'c-wall', kind: 'wall', path: O.poly, closed: true, thick: 3, merlon: true, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL,
      h: { v: 6, src: 'inferred', note: 'assumed 6 m for a stone rampart of a rock fort; no source gives a wall height' },
      name: 'Rampart on the mapped outline · schematic, 6 m assumed',
      basis: `${SRC1}; ${SRC2}. The sources describe a walled rock fort with bastions; no wall plan or height was read, so the rampart follows the OSM outline.` },
    ...bastionRing({ path: O.poly, spacing: per / 17, r: 6, h: 8, hNote: 'assumed 8 m, 2 m above the assumed 6 m rampart; no source gives a bastion height', eras: ALL,
      basis: `${SRC1}; ${SRC2}: 17 bastions are still visible. Their count is written; their positions are evenly spaced around the mapped outline and are not evidence.` }),
  ];

  carryOver(T, '1600s', ['outline', 'wall-3', 'wall-4', 'wall-5', 'wall-6', 'wall-7', 'wall-8', 'waterway-1'], { note: 'the present mapped lines assumed unchanged; no earlier plan was found' });

  T.eras = [
    { id: '1600s', year: 'c. 1600s', label: 'Rock fort of the Matli rulers', short: 'Matli rock fort', lens: 'none',
      summary: 'A walled fort on the Pennar bank, a mud fort that the Matli Rajulu (Vijayanagara feudatories) remodelled as a rock fort, with 17 bastions and gateways at both ends.',
      basis: 'Documented layer: only the mapped outline, wall lines and river, carried back (inferred). Constructed layer: written descriptions only.',
      conjecture: 'No plan, survey or early view was read. Not drawn: the gateways at both ends and the side passage (no positions), the decorated pillars and Gajalakshmi carving, the Ranganatha Swamy temple and masjid (no footprints read), real bastion positions and wall heights. The 1303 foundation date in the sources conflicts with the Vijayanagara context and is not used for era placement.',
      sources: [], facts: [`${SRC1}.`, `${SRC2}: gifted 1605 to Yellamaraju; Nawabs of Kadapa in the 17th century.`] },
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'The site as OpenStreetMap maps it, on Terrarium terrain. ASI-protected since 1956; the bastions are partly destroyed.',
      basis: 'OSM ways inside the window; Terrarium DEM. Constructed view: written descriptions only.',
      conjecture: 'Heights are unknown (kerb-high) on the documented layer. The DEM (~30 m) does not resolve scarps or the river bank. Missing: a plan with gates, bastion positions and the temple and masjid; wall heights; extent of loss.',
      sources: [], facts: [`${SRC1}: ASI custody from 1956.`, `${SRC2}: Mysore, Nizam and British hands c.1780-1800.`] },
  ];
}
