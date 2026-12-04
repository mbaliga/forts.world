// Curation for Castella de Aguada (Bandra Fort), Land's End, Bandra, Mumbai. Evidence: docs/research/castella-de-aguada-q5049681-pass.md.
// Tier T1 on the documented layer (OSM fort outline, a mapped wall line, the ruins marker, the terrain); a labelled constructed layer draws a low rampart only.
import { carryOver } from './_common.mjs';

export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Castella de Aguada (Bandra Fort), Land\'s End, Bandra, Mumbai. Auto-T1 trace with light curation, tier T1 (outline and one mapped wall line); T2 is blocked on a plan.',
  'Base: data/traces/castella-de-aguada-q5049681.trace.json (OSM ODbL; Terrarium z15 terrain, 400 x 400 m window, 5 m cells; the whole fort, about 70 x 40 m, lies inside it).',
  'Kept as mapped: outline (OSM way 654567861), wall line (way 53365961), ruins marker (node 346612688), the Kadeshwari Devi temple, sea. Roads and the Taj hotel buildings run out of the window and were dropped.',
  'Constructed layer (1640 and today, tinted): a low rampart on the mapped wall line only. Heights are assumptions with their rule stated. Not drawn: gateway, cannons, spring, any bastion (no source gives a position or shape).',
];

export default function curate(T, h) {
  const O = h.byId('outline');
  O.name = 'Fort outline · mapped (OSM way 654567861)';
  // roads and coast ways leave the 400 m window (they would hang in the air); the Taj hotel footprints straddle or touch its edge
  const drop = T.elements.filter((e) => e.kind === 'road' || e.kind === 'coastline' || /^building-(15|23)$/.test(e.id)).map((e) => e.id);
  h.remove(...drop);
  h.byId('wall-13').name = 'Wall line · mapped (OSM way 53365961)';
  h.byId('marker-1').name = 'Bandra Fort ruins · mapped point (OSM node 346612688)';

  const ALL = ['1640', 'today'];
  const SRC = 'Wikipedia "Castella de Aguada" and the Ancient History Sites page (secondary)';
  T.constructed = [
    { id: 'c-rampart', kind: 'wall', path: h.byId('wall-13').path, closed: false, thick: 2.5, merlon: false, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL,
      h: { v: 4, src: 'inferred', note: 'no wall height is given anywhere; 4 m is an assumed height for a small coastal watchtower and shore battery of basalt and lime mortar. The written 24 m is the spread of ground levels across the site, not a wall height' },
      name: 'Rampart on the mapped wall line · schematic, 4 m assumed',
      basis: `${SRC}: a watchtower and shore battery of 1640, built of basalt and lime mortar on several levels from sea level up to about 24 m, partly demolished by the British in the early 1700s. No survey plan was found, so the rampart follows the OSM wall line (way 53365961, which runs along the west and south of the outline and then east); the closing east side and its form are unproven, and it is left open so that the fort stays walkable (the brick-arch gateway has no mapped position).` },
  ];

  { const keep = ['outline', 'wall-13']; carryOver(T, '1640', keep, { note: 'the present mapped fort line assumed unchanged since 1640; no earlier plan was found' }); }

  T.eras = [
    { id: '1640', year: '1640', label: 'Portuguese watchtower', short: '1640', lens: 'none',
      summary: 'The Portuguese Castelo da Aguada ("fort of the waterpoint"), built in 1640 on the cape at Land\'s End as a watchtower and shore battery over Mahim Bay, armed with seven cannons and smaller guns.',
      basis: 'Documented layer: only the mapped outline and wall line, carried back (inferred). Constructed layer: a rampart on the outline from written descriptions only.',
      conjecture: 'No plan, survey or early view was found. Not drawn: tower, gateway, cannon positions, the freshwater spring, the levels between sea and 24 m. The rampart height and thickness are assumptions.',
      sources: [], facts: [`${SRC}: built 1640 as a watchtower and shore battery guarding the northern sea route into Mumbai harbour; named for a nearby freshwater spring that watered ships; seven cannons and smaller guns.`] },
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'The ruins as OpenStreetMap maps them: a small fort outline and wall line on a rocky cape at the south end of Bandstand Promenade, with the Kadeshwari Devi temple nearby. The fort was partly demolished by the British in the early 1700s, held by the Marathas 1739-1774, restored in 2003 and again in 2024.',
      basis: 'OSM ways and nodes inside the window; Terrarium DEM. Constructed view: written descriptions only.',
      conjecture: 'Heights are unknown (kerb-high) on the documented layer. Missing: a survey or ASI plan with wall lines, the brick-arch gateway, levels and steps; what is original and what was rebuilt in 2003 and 2024.',
      sources: [], facts: [`${SRC}: the Marathas took the fort in 1739 and the British in 1774; Land's End was granted to Byramjee Jeejeebhoy in 1830; a brick arch and masonry foundations were repaired in 2003; the fort reopened on 6 October 2024 after restoration that coated stone walls in lime plaster.`] },
  ];
}
