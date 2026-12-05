// Curation for Kot Diji Fort (Fort Ahmadabad), Khairpur, Sindh. Evidence: docs/research/kot-diji-pass.md.
// Tier T1 on the documented layer (OSM outline, terrain); a labelled constructed layer is drawn from written descriptions only.
// The outline is OSM way 478535210 (building=yes, name Kot Diji Fort, Q6433738), perimeter within 2% of the 1.8 km in the text; it is a footprint, not a surveyed wall.
import { levelInlandWaters, bastionRing, gateTowers } from './_common.mjs';

export const TIER = 'T1';
export const STATUS = 'outline-only';
export const HEADER = [
  'Kot Diji Fort (Fort Ahmadabad), Khairpur, Sindh. Auto-T1 trace with light curation, tier T1 (outline-only); T2 is blocked on a plan.',
  'Base: data/traces/kot-diji.trace.json (OSM ODbL; Terrarium z15, ~30 m terrain). The outline is OSM way 478535210 (about 307 x 476 m); no wall line is mapped.',
  'Constructed layer (era 1795, tinted): rampart on the outline, about 50 round bastions, one east gate with a tower pair. Heights are assumptions with their rule stated.',
];

export default function curate(T, h) {
  const O = h.byId('outline');
  O.name = 'Fort outline · mapped (OSM way 478535210)';
  try { levelInlandWaters(T, h); } catch (e) { console.error('kot-diji: levelInlandWaters skipped', e.message); }

  const ALL = ['1795', 'today'];
  const SRC = 'Dawn 2015 (news/1177325), Daily Times/Tribune 2017 and Wikipedia (secondary)';
  // the east gate: Dawn says the one main entrance (Shahi Darwaza) is on the east side; the UNESCO tentative-list text says south. Drawn east, flagged as conflicting.
  let gate = O.poly[0];
  for (const p of O.poly) if (p[0] > gate[0]) gate = p;
  gate = [+gate[0].toFixed(1), +gate[1].toFixed(1)];
  const ring = [...O.poly, O.poly[0]];

  T.constructed = [
    { id: 'c-wall', kind: 'wall', path: O.poly, closed: true, thick: 4, merlon: true, src: 'inferred', ev: 'schematic', conf: 0.15, eras: ALL,
      h: { v: 9, src: 'inferred', note: 'walls are "about 30 feet" (9 m) high in the press text (Wikipedia, Tribune, Dawn); used as a uniform height, thickness 4 m assumed' },
      name: 'Rampart on the mapped outline · schematic, 9 m', basis: `${SRC}: walls about 30 ft high encircle the upper hill, perimeter about 1.8 km. The OSM outline (1,770 m) is a footprint, not a surveyed wall, so the line is approximate.` },
    ...bastionRing({ path: O.poly, spacing: 35, r: 4, h: 10, hNote: 'assumed 1 m above the 9 m rampart; sources give no bastion height', eras: ALL, avoid: [[gate[0], gate[1], 24]],
      basis: `${SRC}: about 50 bastions with arrow-slits (Dawn, Tribune). Even spacing (1.77 km / 50) is an assumption; the named bastions (Fateh Thul, Jaisalmer Thul, Maryam Thul, Shaheed Badshah Burj) have no mapped positions.` }),
    { id: 'c-gate-1', kind: 'gate', wall: 'c-wall', at: gate, w: 4, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL, name: 'Shahi Darwaza · schematic opening, east side', basis: `Dawn 2015: one main entrance on the east side (the UNESCO tentative-list text says the south; sources conflict). A 4 m opening is cut at the easternmost outline point so the constructed fort can be entered; its true position is not documented.` },
    ...gateTowers({ wallPath: ring, gateAt: gate, id: 'c-gtower-1', r: 4.5, h: 12, hNote: 'assumed above the rampart; the gate is described as flanked by merlon-topped bastions, no height given', top: undefined, gap: 9, eras: ALL,
      basis: `UNESCO tentative-list text: the main gate is flanked by merlon-topped bastions. A tower pair is drawn either side of the assumed east gate position, schematically.` }),
  ];

  { T.diffs ||= {};
    T.diffs['1795'] = { remove: T.elements.filter((x) => x.id !== 'outline').map((x) => x.id), add: [], modify: { outline: { ev: 'inferred', conf: 0.3, name: 'Fort outline · carried back, inferred', note: 'the present mapped outline assumed unchanged since the 1785-95 build; no plan was found' } } }; }

  T.eras = [
    { id: '1795', year: '1795', label: 'Talpur fort (1785-95)', short: 'Talpur 1795', lens: 'none',
      summary: 'Mir Sohrab Khan Talpur\'s Fort Ahmadabad on the limestone hill: brick walls about 30 ft high, about 50 bastions, three 50 ft towers, a main gate with further gates inside.',
      basis: 'Documented layer: only the mapped outline, carried back (inferred). Constructed layer: written descriptions only.',
      conjecture: 'No plan or survey was read. Not drawn: the three 50 ft towers (no positions), the second and third gates and the tunnel passage, named bastion positions, the outer mud wall (5 km or 18 km in two press accounts, unreconciled), the reservoir, ammunition depot, prison, court hall, harem and eastern pavilion, the secret passages. Gate side is disputed (east in Dawn, south in UNESCO text). Bastion count and spacing are assumed.',
      sources: [], facts: [`${SRC}: built 1785-1795 (a 1797 date also appears); the walls follow the narrow hilltop; kiln-baked brick; about 110 ft hill.`] },
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'The site as OpenStreetMap maps it now, on Terrarium terrain. After the 1843 Battle of Miani the fort served for a period as a prison (UNESCO text); parts are held by local families (Wikipedia).',
      basis: 'OSM ways inside the window; Terrarium DEM. Constructed view: written descriptions only.',
      conjecture: 'Heights unknown (kerb-high) on the documented layer. Missing: a plan with the wall circuit, gates, towers and buildings; condition and restoration state.',
      sources: [], facts: [`${SRC}: the fort is a protected heritage site in Pakistan and on the UNESCO tentative list.`] },
  ];
}
