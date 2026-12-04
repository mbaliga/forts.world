// Curation for Padmadurg (Kasa fort), off Murud, Raigad district, Maharashtra. Evidence: docs/research/padmadurg-q7123842-pass.md.
// Tier T1 on the documented layer (OSM outline and wall line, a mapped reservoir, the coast, terrain); no plan was found.
// A labelled constructed layer (rampart, six round bastions) is drawn from written descriptions only.
import { levelInlandWaters, bastionRing, carryOver } from './_common.mjs';

export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Padmadurg (Kasa fort), Raigad, Maharashtra. Auto-T1 trace with light curation, tier T1 (outline, perimeter wall line, one mapped reservoir); T2 is blocked on a plan.',
  'Base: data/traces/padmadurg-q7123842.trace.json (OSM ODbL; Terrarium z15 ~30 m SRTM-derived terrain, so an islet this small is essentially flat sea-level terrain).',
  'Outline and wall are OSM way 19798559 (fort, Q7123842, about 130 x 140 m); the reservoir is OSM way 265622338.',
  'Constructed layer (eras 1676 and today, tinted): rampart on the mapped wall line and six round bastions, from written descriptions (Wikipedia, Durg Bharari). No gate is placed: no mapped feature marks one.',
];

export default function curate(T, h) {
  const O = h.byId('outline');
  O.name = 'Fort outline · mapped (OSM way 19798559)';
  const W = h.byId('outline-wall'); if (W) W.name = 'Perimeter wall line · mapped (OSM way 19798559), height unknown';
  try { levelInlandWaters(T, h); } catch (e) { console.error('padmadurg: levelInlandWaters skipped', e.message); }
  const wat = h.byId('water-1'); if (wat) wat.name = 'Reservoir · mapped (OSM way 265622338; a rainwater tank is described inside the fort)';

  const ALL = ['1676', 'today'];
  const SRC1 = 'Wikipedia "Padmadurg" (built 1676 by Shivaji; sandstone and lime mortar; six rounded bastions; ~9 acres)';
  const SRC2 = 'Durg Bharari "Padmadurg" (ramparts largely intact; six bastions; Parkot wall about 25 ft; gate bastions about 30 ft)';
  const ring = [...O.poly];
  const per = ring.reduce((s, p, i) => { const q = ring[(i + 1) % ring.length]; return s + Math.hypot(q[0] - p[0], q[1] - p[1]); }, 0);
  T.constructed = [
    { id: 'c-wall', kind: 'wall', path: O.poly, closed: true, thick: 3, merlon: true, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL,
      h: { v: 7.6, src: 'inferred', note: 'about 25 ft (7.6 m): the height Durg Bharari gives for the outer Parkot wall above sea level; applied to the whole circuit as an assumption' },
      name: 'Rampart on the mapped outline · schematic, 7.6 m assumed',
      basis: `${SRC1}; ${SRC2}. The sources describe tall ramparts with a parapet walk about 5 ft wide; no wall plan was read, so the rampart follows the OSM outline.` },
    ...bastionRing({ path: O.poly, spacing: per / 6, r: 5, h: 9, hNote: 'about 30 ft (9 m): Durg Bharari gives the main-gate bastions this height; used for all six', eras: ALL,
      basis: `${SRC1}; ${SRC2}: six round bastions. Their count is written; their positions are evenly spaced around the mapped outline and are not evidence.` }),
  ];

  carryOver(T, '1676', ['outline', 'outline-wall', 'coastline-2'], { note: 'the present mapped line assumed unchanged since the 1670s foundation; no earlier plan was found' });

  T.eras = [
    { id: '1676', year: '1676', label: "Shivaji's sea fort", short: 'Shivaji 1676', lens: 'none',
      summary: 'A Maratha sea fort on Kasa island facing Janjira, built from 1675-76 under Shivaji: sandstone and lime-mortar ramparts, six round bastions, an outer Parkot wall and an inner citadel.',
      basis: 'Documented layer: only the mapped outline, wall line and coast, carried back (inferred). Constructed layer: written descriptions only.',
      conjecture: 'No plan, survey or early view was read. Wall line, heights, bastion positions and the main and rear gates are not drawn at sourced positions: no mapped feature marks them. Not drawn: the lotus-shaped Parkot bastion, the three rainwater tanks, the temple remains, barracks rows, cannons and tombs, for lack of positions.',
      sources: [], facts: [`${SRC1}: construction 1676; a ship-building yard.`, `${SRC2}: Shivaji ordered supplies in January 1675 and the fort was completed; Subhanji Mohite was first commander.`] },
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'The site as OpenStreetMap maps it, on Terrarium terrain. The main fort is largely intact; the outer Parkot has mostly collapsed. ASI-protected; reached by boat from Murud.',
      basis: 'OSM ways inside the window; Terrarium DEM. Constructed view: written descriptions only.',
      conjecture: 'Heights are unknown (kerb-high) on the documented layer. The Terrarium DEM does not resolve the island. Missing: a plan with the Parkot, gates and tanks; wall heights; extent of collapse.',
      sources: [], facts: [`${SRC1}: recaptured from the Siddis by Raghuji Angre in 1759; 46 to 47 cannons recorded; ASI cleanup in 2012.`, `${SRC2}: 38 cannons across fort and Parkot today.`] },
  ];
}
