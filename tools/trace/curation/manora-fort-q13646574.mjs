// Curation for Manora Fort (Sarabendrarajanpattinam, Thanjavur district), Tamil Nadu. Evidence: docs/research/manora-fort-q13646574-pass.md.
// Tier T1 on the documented layer (OSM outline, one mapped wall line, buildings, terrain); a labelled constructed layer is drawn from written descriptions only.
// The outline is OSM way 555516027 (historic=castle, Q13646574), a hexagon about 61 x 56 m: the mapped fort/tower plot, not a surveyed wall.
import { levelInlandWaters } from './_common.mjs';

export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Manora Fort, Sarabendrarajanpattinam (Thanjavur district), Tamil Nadu. Auto-T1 trace with light curation, tier T1 (outline-only); T2 is blocked on a plan.',
  'Base: data/traces/manora-fort-q13646574.trace.json (OSM ODbL; Terrarium z15, ~30 m SRTM-derived terrain, so the low coastal relief is smoothed).',
  'The outline is OSM way 555516027 (historic=castle, Q13646574), a six-sided plot about 61 x 56 m; one untagged wall line (way 555516026) lies about 130 m SSW beside the Mallipattinam lighthouse building. The trace window is 400 m square.',
  'Constructed layer (era 1814 and today, tinted): rampart on the mapped outline and the eight-storey hexagonal tower at its centre, heights from the written descriptions or stated assumptions. No gate, moat line or room is placed: no source gives a position.',
];

export default function curate(T, h) {
  const O = h.byId('outline');
  O.name = 'Fort outline · mapped (OSM way 555516027)';
  try { levelInlandWaters(T, h); } catch (e) { console.error('manora: levelInlandWaters skipped', e.message); }
  const W = T.elements.find((e) => e.id === 'wall-1'); if (W) W.name = 'Wall line · mapped, untagged (OSM way 555516026)';

  // centre of the outline = origin; hexagonal tower plan, 10 m across the corners is an assumption (no plan dimension found)
  const R = 5, hex = [0, 1, 2, 3, 4, 5].map((i) => [+(R * Math.cos(i * Math.PI / 3 + Math.PI / 6)).toFixed(2), +(R * Math.sin(i * Math.PI / 3 + Math.PI / 6)).toFixed(2)]);
  const ALL = ['1814', 'today'];
  const SRC = 'Wikipedia "Manora Fort, Thanjavur", the Tamil Nadu Archaeology Dept page "Manora" and the Thanjavur district site (secondary/official web pages)';
  T.constructed = [
    { id: 'c-wall', kind: 'wall', path: O.poly, closed: true, thick: 2.5, merlon: true, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL, h: { v: 5, src: 'inferred', note: 'the sources give a wall of uniform height all round but no figure; 5 m is an assumed low enclosure wall, well under the 23 m tower' },
      name: 'Rampart on the mapped outline · schematic, 5 m assumed', basis: `${SRC}: the tower is surrounded by a rampart wall (uniform height) and a moat, which gives it a fort look. No wall line of the enclosure is mapped, so the rampart is drawn on the OSM outline, a plot boundary and not a survey.` },
    { id: 'c-tower', kind: 'building', poly: hex, roof: 'flat', arches: true, merlon: true, unreachableOk: true, unreachableNote: 'a solid schematic tower with no stair drawn (the real tower has a circular staircase; visitors climb to the second level only); look at it from outside.', src: 'inferred', ev: 'schematic', conf: 0.2, eras: ALL,
      h: { v: 23, src: 'inferred', note: 'about 23 m (75 ft) per Wikipedia and the Tamil Nadu Archaeology page; drawn as a plain prism, though the real tower tapers' },
      name: 'Victory tower · schematic, 23 m, hexagonal, eight storeys', basis: `${SRC}: a hexagonal eight-storey tower about 23 m (75 ft) high, built 1814-15 by Serfoji II to mark the British victory over Napoleon, pagoda-like with arched windows and eaves between storeys. Its plan size (10 m across) and its position at the centre of the outline are assumed; the drawn volume does not taper or show the eaves and storeys separately.` },
  ];

  // 1814: the documented layer is only the mapped outline (carried back); everything else is the constructed layer
  T.diffs ||= {};
  T.diffs['1814'] = { remove: T.elements.filter((x) => x.id !== 'outline').map((x) => x.id), add: [], modify: { outline: { ev: 'inferred', conf: 0.3, name: 'Fort outline · carried back, inferred', note: 'the present mapped outline assumed unchanged since 1814; no earlier plan was found' } } };

  T.eras = [
    { id: '1814', year: '1814', label: "Serfoji II's tower", short: 'Serfoji II 1814', lens: 'none',
      summary: 'The eight-storey hexagonal victory tower built 1814-15 by the Maratha ruler Serfoji II, inside a walled and moated enclosure on the Bay of Bengal coast; it served as a royal residence and as a lighthouse.',
      basis: 'Documented layer: only the mapped site outline, carried back (inferred). Constructed layer: written descriptions only.',
      conjecture: 'No plan, survey or early view was read. Not drawn: the moat (no extent given), gates, the troop rooms the district page mentions, the water-supply ponds, the circular stair and the tapering of the tower. Tower plan size and rampart height are assumptions.',
      sources: [], facts: [`${SRC}: built 1814-15 by Serfoji II; hexagonal, eight storeys, about 23 m; commemorates the British victory over Napoleon; a lighthouse and royal residence; the 2004 tsunami damaged it and conservation ran 2000-2003.`] },
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'The site as OpenStreetMap maps it now, on Terrarium terrain: the hexagonal plot, a wall line and scattered buildings to the west, and the Mallipattinam lighthouse building to the south-west.',
      basis: 'OSM ways inside the window; Terrarium DEM. Constructed view: written descriptions only.',
      conjecture: 'Heights are unknown (kerb-high) on the documented layer. Missing: a plan with the enclosure wall, moat and gate; wall height; the extent of the moat.',
      sources: [], facts: [`${SRC}: the tower is a protected monument and tourist site; visitors may climb to the second level.`] },
  ];
}
