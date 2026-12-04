// Curation for the Kachari Ruins (Rajbari), Dimapur, Nagaland. Evidence: docs/research/the-kachari-ruins-q7743925-pass.md.
// Tier T1 on the documented layer (OSM outline way 248275379, terrain); a labelled constructed layer is drawn from written descriptions only.
import { levelInlandWaters, gateTowers } from './_common.mjs';

export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Kachari Ruins (Kachari Rajbari), Dimapur, Nagaland. Auto-T1 trace with light curation, tier T1 (outline-only); T2 is blocked on a plan.',
  'Base: data/traces/the-kachari-ruins-q7743925.trace.json (OSM ODbL; Terrarium z15, ~30 m SRTM-derived terrain).',
  'The outline is OSM way 248275379 (historic=ruins, "Kachari Ruins", no wikidata tag), about 230 x 260 m: a site boundary, not a surveyed wall.',
  'Constructed layer (era 1840 and today, tinted): brick rampart on the east, north and west sides (south is the river side), a gateway with two octagonal turrets on the east side, the two rows of mushroom-domed monoliths near the gate, and the tall monolith at the south-west corner. Heights and positions inside the site are assumptions with their rule stated.',
];

export default function curate(T, h) {
  const O = h.byId('outline');
  O.name = 'Site outline · mapped (OSM way 248275379, "Kachari Ruins")';
  try { levelInlandWaters(T, h); } catch (e) { console.error('kachari: levelInlandWaters skipped', e.message); }
  // drop mapped elements that are modern clutter or outside the grid: keep outline and the mapped roads/building/river as mapped
  const P = O.poly; // [SW-south... see trace]; indices: 0 W-north,1 SW,2,3,4 S side,5 SE,6 E-mid,7 NE,8 NW
  const SE = P[5], NE = P[7], NW = P[8], W0 = P[0], SW = P[1];
  // gate on the east side, midway between SE and the east vertex, snapped to that segment
  const t = 0.5, GATE = [+(SE[0] + (P[6][0] - SE[0]) * t).toFixed(1), +(SE[1] + (P[6][1] - SE[1]) * t).toFixed(1)];
  const dx = P[6][0] - SE[0], dy = P[6][1] - SE[1], L = Math.hypot(dx, dy), tx = dx / L, ty = dy / L, GAP = 7;
  const before = [SE, [+(GATE[0] - tx * GAP).toFixed(1), +(GATE[1] - ty * GAP).toFixed(1)]];
  const after = [[+(GATE[0] + tx * GAP).toFixed(1), +(GATE[1] + ty * GAP).toFixed(1)], P[6], NE, NW, W0, SW];
  const ALL = ['1840', 'today'];
  const SRC = 'Wikipedia "Ruins of Kachari Rajbari" and the Sentinel (Assam) article "Dimapur monoliths: an enigma of history"';
  const wallH = { v: 4, src: 'inferred', note: 'no wall height is given in the sources read; 4 m assumed for a brick enclosure wall' };
  T.constructed = [
    { id: 'c-wall-a', kind: 'wall', path: before, closed: false, thick: 1.6, merlon: false, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL, h: wallH, name: 'Brick enclosure wall, east side south of gate · schematic, 4 m assumed',
      basis: `${SRC}: walls originally protected the east, north and west sides, the Dhansiri the south; the later brick gateway stands on the east side. Drawn on the OSM outline, which is a site boundary, not a surveyed wall line.` },
    { id: 'c-wall-b', kind: 'wall', path: after, closed: false, thick: 1.6, merlon: false, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL, h: wallH, name: 'Brick enclosure wall, east (north of gate), north and west sides · schematic, 4 m assumed',
      basis: `${SRC}: walls originally protected the east, north and west sides, the river the south (an earlier southern wall was washed away). Drawn on the OSM outline, a site boundary rather than a survey; the south side is left open.` },
    ...gateTowers({ wallPath: [SE, P[6]], gateAt: GATE, id: 'c-gate-turret', r: 2.6, h: 7, hNote: 'no height given; 7 m assumed, a little above the 4 m assumed wall', gap: GAP, eras: ALL,
      basis: `${SRC}: the solid masonry gateway of 1874 was flanked by octagonal brick turrets with ornamental false windows. Drawn as plain round towers (no octagon, no false windows); the gateway body and its passage are not drawn, the gap in the wall stands for it. Gate position: midpoint of the mapped east outline edge, an assumption.` }),
  ];
  // monoliths: 14 intact in two aligned rows near the east gate (Sentinel); about 12 to 13 ft typical (Wikipedia, Grange/Godwin-Austen)
  const mono = (id, x, y, hv, nm, basis) => ({ id, kind: 'building', poly: [[x - 0.45, y - 0.45], [x + 0.45, y - 0.45], [x + 0.45, y + 0.45], [x - 0.45, y + 0.45]], roof: 'flat', domes: [[x, y, 0.9]], domeShape: 'half', unreachableOk: true, unreachableNote: 'a solid schematic monolith; look at it from beside.', src: 'inferred', ev: 'schematic', conf: 0.15, eras: ALL, name: nm, basis, h: { v: hv, src: 'inferred', note: '12 to 13 ft (about 3.8 m) is the usual height recorded by Grange and Godwin-Austen (Wikipedia); the dome sits on top of this shaft' } });
  for (let r = 0; r < 2; r++) for (let i = 0; i < 7; i++) {
    const x = 78 + r * 9, y = -45 + i * 14;
    T.constructed.push(mono(`c-monolith-${r * 7 + i + 1}`, x, y, 3.8, `Mushroom-domed monolith ${r * 7 + i + 1} · schematic, 3.8 m assumed`, `${SRC}: fourteen monoliths stand intact in two aligned rows in the cluster near the eastern gate; mushroom-domed, mostly round. The cluster position, spacing (14 m by 9 m) and square shaft are assumptions; carved lotus, wheel and animal motifs are not drawn. Hundreds more in the southern and north-western clusters are not drawn.`));
  }
  T.constructed.push({ ...mono('c-monolith-sw', -104, -90, 4.6, 'Tall south-west monolith · schematic, 4.6 m assumed', `${SRC}: a lone pillar about 12 ft in the south-west corner of the boundary wall, of slightly different shape; the Wikipedia article gives about 15 ft for the tallest recorded by Grange. 4.6 m (15 ft) used. Position is the SW outline corner moved inside, an assumption.`), h: { v: 4.6, src: 'inferred', note: 'tallest recorded pillar about 15 ft (Wikipedia, citing Grange and Godwin-Austen)' } });

  // 1840: documented layer is only the mapped outline (carried back)
  T.diffs ||= {};
  T.diffs['1840'] = { remove: T.elements.filter((x) => x.id !== 'outline').map((x) => x.id), add: [], modify: { outline: { ev: 'inferred', conf: 0.3, name: 'Site outline · carried back, inferred', note: 'the present mapped outline assumed to match the oblong enclosure Grange described in 1840; no plan was read' } } };

  T.eras = [
    { id: '1840', year: '1840', label: "Grange's visit", short: 'Grange 1840', lens: 'none',
      summary: 'The ruined Kachari capital as first described by a European (Lt. Grange, 1839-40): an oblong brick enclosure beside the Dhansiri with a gateway, rows of mushroom-domed monoliths, tanks inside and outside the walls and a dry ditch on three sides.',
      basis: 'Documented layer: only the mapped site outline, carried back (inferred). Constructed layer: written descriptions only (Wikipedia summary of Grange 1840 and Godwin-Austen 1874; Sentinel Assam).',
      conjecture: 'No plan or survey was read. Not drawn: the ditch (no position or depth), tanks (only one pond is mentioned, on the west side, without position), the ruined tower/palace walls and small fort to the north, the carved decoration, the southern and north-western monolith clusters (hundreds of pillars, positions unknown). Wall and turret heights are assumptions.',
      sources: [], facts: [`${SRC}: Grange (1840) recorded three parallel rows of pillars, Godwin-Austen (1874) two; the tallest about 15 ft, most 12 to 13 ft; the gateway was in tolerable preservation in 1840 with the passage a heap of ruins, in good condition in 1874 with octagonal brick turrets.`] },
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'The site as OpenStreetMap maps it now, on Terrarium terrain, inside modern Dimapur. Some pillars stand, others have collapsed; the site is looked after by the Archaeological Survey of India.',
      basis: 'OSM ways inside the window; Terrarium DEM. Constructed view: written descriptions only.',
      conjecture: 'Heights are unknown (kerb-high) on the documented layer. Missing: a plan of the enclosure, pillar and gate positions, wall line, tank and ditch positions; modern walls now enclose all four sides (Sentinel) and are not drawn.',
      sources: [], facts: [`Morung Express (excavation report): a salvage excavation found no structures in its trenches; radiocarbon ranges of AD 270-660 and AD 570-940 (calibrated) for charcoal from mid-level deposits, earlier than the 1228 Ahom arrival; a tentative reading, needing validation.`] },
  ];
}
