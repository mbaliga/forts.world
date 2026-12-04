// Curation for Sabalgarh Fort (Morena district), Madhya Pradesh. Evidence: docs/research/sabalgarh-fort-q12455517-pass.md.
// Tier T1 on the documented layer (OSM outline, mapped highway/streams/one building, terrain); a labelled constructed layer is drawn from written descriptions only.
// The outline is OSM way 479035535 (historic=castle, no wikidata tag on the way). It is a site boundary, not a surveyed wall.
import { levelInlandWaters, bastionRing, gateTowers, pathLength } from './_common.mjs';

export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Sabalgarh Fort (Morena district), Madhya Pradesh. Auto-T1 trace with light curation, tier T1 (outline-only); T2 is blocked on a plan.',
  'Base: data/traces/sabalgarh-fort-q12455517.trace.json (OSM ODbL; Terrarium z15, ~30 m SRTM-derived terrain, so the rock scarp is smoothed).',
  'The outline is OSM way 479035535 (historic=castle), about 600 x 650 m; no wall line is mapped. The mapped highway, streams and one small building are kept as mapped.',
  'Constructed layer (era 18c and today, tinted): rampart on the mapped outline, 12 round bastions (the written count), one north gate with a tower pair. Heights are assumptions with their rule stated.',
];

export default function curate(T, h) {
  const O = h.byId('outline');
  O.name = 'Fort outline · mapped (OSM way 479035535)';
  try { levelInlandWaters(T, h); } catch (e) { console.error('sabalgarh: levelInlandWaters skipped', e.message); }

  const ALL = ['18c', 'today'];
  const SRC = 'Wikipedia "Sabalgarh Fort", World Monuments Fund page and Indianetzone (secondary)';
  const per = pathLength(O.poly, true);
  // north gate: the outline vertex furthest north, standing for the "northern gateway" the sources call the main entrance
  const north = O.poly.reduce((b, p) => (p[1] > b[1] ? p : b), O.poly[0]);
  const GN = [+north[0].toFixed(1), +north[1].toFixed(1)];

  T.constructed = [
    { id: 'c-wall', kind: 'wall', path: O.poly, closed: true, thick: 4, merlon: true, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL,
      h: { v: 8, src: 'inferred', note: 'no wall height is given in the sources read; 8 m is an assumed height for a stone hill-fort rampart of the Rajasthani type' },
      name: 'Inner rampart on the mapped outline · schematic, 8 m assumed',
      basis: `${SRC}: the inner wall has 12 bastions and five gateways, built of sandstone. No wall line is mapped, so the rampart is drawn on the OSM outline, which is a site boundary and not a survey.` },
    ...bastionRing({ path: O.poly, spacing: per / 12, r: 6, h: 10, hNote: 'assumed a little above the 8 m rampart', eras: ALL, avoid: [[GN[0], GN[1], 30]],
      basis: `${SRC}: the inner wall has 12 bastions. The count is written; their positions are not, so they are spaced evenly round the outline (the one near the north gate is dropped). Positions are not evidence.` }),
    { id: 'c-gate-n', kind: 'gate', wall: 'c-wall', at: GN, w: 5, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL,
      name: 'North gate · schematic opening', basis: `${SRC}: the northern gateway appears to be the main entrance and links the outer and inner settlements. Placed at the northernmost vertex of the mapped outline (nearest the highway); its true position is not documented. The other four gateways are not placed.` },
    ...gateTowers({ wallPath: [...O.poly, O.poly[0]], gateAt: GN, id: 'c-gtower-n', r: 4.5, h: 11, hNote: 'assumed taller than the 8 m rampart', gap: 9, eras: ALL,
      basis: `${SRC}: the north gateway is the main entrance. Flanking towers are a schematic convention at an assumed position, not a documented feature.` }),
  ];

  // 18c: only the mapped outline is carried back; everything else is the constructed layer
  T.diffs ||= {};
  T.diffs['18c'] = { remove: T.elements.filter((x) => x.id !== 'outline').map((x) => x.id), add: [], modify: { outline: { ev: 'inferred', conf: 0.3, name: 'Fort outline · carried back, inferred', note: 'the present mapped outline assumed unchanged since the 18th century; no plan was found' } } };

  T.eras = [
    { id: '18c', year: '18th c.', label: 'Karauli-period fort', short: '18th century', lens: 'none',
      summary: 'The hill fort on its rock as the sources describe it for the 18th century: an inner wall with 12 bastions and five gateways, the north gate as main entrance, and palaces, stables, a court and temples inside.',
      basis: 'Documented layer: only the mapped outline, carried back (inferred). Constructed layer: written descriptions only.',
      conjecture: 'No plan or early view was read. Wall line, heights, bastion positions and the gate position are assumptions. Not drawn: the other four gates, the outer wall (about 1,800 m on the north, along the present highway), the moat, Nawal Singh Haveli, Jagannath Temple, the kacheri, palaces and stables, because none has a source position.',
      sources: [], facts: [`${SRC}: attributed to Sabal Singh (a Gujjar noble at Karauli) and completed by Gopal Singh of Karauli; dating given variously as 16th-17th or 18th century.`, `${SRC}: inner wall with 12 bastions and five gateways; north gateway the apparent main entrance; outer wall about 1,800 m on the north side.`] },
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'The site as OpenStreetMap maps it now, on Terrarium terrain. The fort is a state-protected ruin, open to visitors; Scindia governors held it from the early 19th century.',
      basis: 'OSM ways inside the window; Terrarium DEM. Constructed view: written descriptions only.',
      conjecture: 'Heights are unknown (kerb-high) on the documented layer. Missing: a plan with the wall circuit, gates and buildings; wall heights; the outer wall and moat lines.',
      sources: [], facts: [`${SRC}: Marathas took the fort in 1795, the British in 1804, and the surrounding area joined Scindia territory in 1809; the fort now has serious structural cracks in walls and bastions.`] },
  ];
}
