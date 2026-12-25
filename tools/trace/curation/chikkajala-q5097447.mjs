// Curation for Chikkajala Fort (Bengaluru Urban), Karnataka. Evidence: docs/research/chikkajala-q5097447-pass.md.
// Tier T1 on the documented layer (OSM outline, three mapped buildings inside it, terrain). No plan or survey was found.
// The constructed layer is deliberately minimal: a thin rampart on the mapped outline and one small south door; the written sources
// give no bastions, no gate position and no heights.
import { levelInlandWaters } from './_common.mjs';

export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Chikkajala Fort (Bengaluru Urban), Karnataka. Auto-T1 trace with light curation, tier T1 (outline-only); T2 is blocked on a plan.',
  'Base: data/traces/chikkajala-q5097447.trace.json (OSM ODbL; Terrarium z15, ~30 m SRTM-derived terrain).',
  'The outline is OSM way 255430601 (historic=fort, about 100 x 95 m, 12 vertices). Three unnamed OSM buildings stand inside it (474291012, 474291013, 1409487915); none is identified as the Hanuman temple or a hall.',
  'Constructed layer (eras mysore and today, tinted): a thin low rampart on the outline and one small door in the south wall. Sources say the walls are thin and bastions are absent, so none is drawn.',
];

export default function curate(T, h) {
  const O = h.byId('outline');
  O.name = 'Fort outline · mapped (OSM way 255430601)';
  try { levelInlandWaters(T, h); } catch (e) { console.error('chikkajala: levelInlandWaters skipped', e.message); }
  for (const id of ['building-7', 'building-8', 'building-66']) { const b = h.byId(id); if (b) b.name = `Mapped building (unnamed, ${b.src.replace('osm:', 'OSM ')})`; }

  const ALL = ['mysore', 'today'];
  const SRC = 'Outlook Traveller "Offbeat Gems: All About The Hidden Chikkajala Fort" (2024, secondary)';
  // small door: midpoint of the south outline edge (first segment), the side the article puts it on; position along that side is assumed
  const a = O.poly[0], b = O.poly[1];
  const DOOR = [+((a[0] + b[0]) / 2).toFixed(1), +((a[1] + b[1]) / 2).toFixed(1)];
  T.constructed = [
    { id: 'c-wall', kind: 'wall', path: O.poly, closed: true, thick: 2, merlon: false, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL,
      h: { v: 5, src: 'inferred', note: 'no height is given; archaeologists quoted say the walls are too thin to stop cannon, so a low enclosing wall of 5 m is assumed (about two storeys)' },
      name: 'Enclosing wall on the mapped outline · schematic, 5 m assumed',
      basis: `${SRC}: walls enclose about two acres and are thin; the fort is compared in style to Tipu Sultan's Devanahalli fort. The wall is drawn on the OSM outline (about 0.9 ha, close to two acres); the wall line itself is not surveyed, and the straight west side is probably only the outline closing, since some sections were demolished for the highway.` },
    { id: 'c-door-south', kind: 'gate', wall: 'c-wall', at: DOOR, w: 1.8, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL,
      name: 'Small south door · schematic opening',
      basis: `${SRC}: a small door is set in the southern wall with two Islamic tombs beside it. Only the side is documented; the opening is placed at the middle of the mapped south edge, and the tombs are not drawn.` },
  ];

  T.diffs ||= {};
  T.diffs.mysore = { remove: T.elements.filter((x) => x.id !== 'outline').map((x) => x.id), add: [], modify: { outline: { ev: 'inferred', conf: 0.3, name: 'Fort outline · carried back, inferred', note: 'the present mapped outline assumed unchanged; no dated plan was found' } } };

  T.eras = [
    { id: 'mysore', year: '18th c.', label: 'Mysore period (attributed)', short: 'Mysore', lens: 'none',
      summary: 'A small walled enclosure of about two acres with a pond, stone halls and a temple, attributed in the ledger to the Mysore period; here drawn as a thin low wall with a small south door.',
      basis: 'Documented layer: only the mapped outline, carried back (inferred). Constructed layer: the Outlook Traveller description only. The Springer chapter abstract lists Tipu Sultan and Hyder Ali among the periods of the site, without saying what they built.',
      conjecture: 'Builder and date are unknown (a temple origin of the 12th century and even 3,000 years are claimed, unverified; archaeologists quoted call it a walled temple complex rather than a fort). Not drawn: the main entry gate (no position given), the kalyani pond with pillars, the two columned halls south and east of it, the Hanuman temple, and the two tombs by the south door, because no source gives a position or size. No bastions are drawn since the sources say there are none. Wall height is assumed.',
      sources: [], facts: [`${SRC}: the walls enclose two acres; a small south door has two Islamic tombs beside it; the design mixes Islamic and Dravidian elements.`, 'Springer chapter "The Lost Heritage of Bengaluru City: The Case of Chikkajala Fort" (abstract): periods named are Iron Age, Hoysala, Vijayanagara, Tipu Sultan and Hyder Ali, and the Chettiyars in the 19th century.'] },
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'The site as OpenStreetMap maps it now on Terrarium terrain: the fort outline and three small buildings inside it, beside the Ballari Road (NH 44) to the airport.',
      basis: 'OSM ways inside the window; Terrarium DEM. Constructed view: written descriptions only.',
      conjecture: 'Heights are unknown (kerb-high) on the documented layer. Missing: a plan or survey, the wall line, gate positions, the pond and halls, which mapped building is the Hanuman temple, and what was lost to the highway widening.',
      sources: [], facts: [`${SRC}: some sections were demolished roughly a decade before 2024 to make way for the highway; many pillars still stand under forest and peepal trees.`, 'Wikipedia "Chikkajala": a 2011 news headline reports the NHAI demolishing the fort for road widening (headline only, not verified).'] },
  ];
}
