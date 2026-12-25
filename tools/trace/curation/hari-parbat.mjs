// Curation for Hari Parbat Fort (Koh-i-Maran), Srinagar, Jammu and Kashmir. Evidence: docs/research/hari-parbat-pass.md.
// Tier T1 on the documented layer (OSM fort outline, two mapped retaining-wall lines, named mapped shrines/roads, terrain); a labelled constructed layer is drawn from written descriptions only.
// The outline is OSM way 1197875261 ("Hari Parbhat Fort", about 130 x 240 m on the hill). Akbar's c. 5 km wall (Nagar Nagar) and its two gates lie outside the 270 m trace window and are not drawn.
import { levelInlandWaters, bastionRing, gateTowers, carryOver } from './_common.mjs';

export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Hari Parbat Fort (Koh-i-Maran), Srinagar. Auto-T1 trace with light curation, tier T1 (outline-only); T2 is blocked on a plan.',
  'Base: data/traces/hari-parbat.trace.json (OSM ODbL; Terrarium z15, ~30 m SRTM-derived terrain, so scarps are smoothed).',
  'Mapped: the fort outline (OSM way 1197875261) and two retaining-wall lines (ways 1575197098, 1575197099), kept as mapped lines; shrines, mosques and roads as OSM maps them.',
  'Not in the window: Akbar\'s Nagar Nagar wall (about 5 km round the hill) and its Kathi and Sangeen gates; the grid is only +-270 m.',
  'Constructed layer (era 1808 and today, tinted): rampart on the mapped outline and a gate-tower pair where the mapped Hari Parbat Fort Path ends at the outline. Heights are assumptions with their rule stated.',
];

const inGrid = (p) => Math.abs(p[0]) < 262 && Math.abs(p[1]) < 262;

export default function curate(T, h) {
  const O = h.byId('outline');
  O.name = 'Hari Parbat Fort outline · mapped (OSM way 1197875261)';
  for (const id of ['retaining-wall-36', 'retaining-wall-37']) { const w = h.byId(id); w.name = `Retaining wall line · mapped (${w.src.replace('osm:', 'OSM ')})`; }

  const FPATH = h.byId('road-20').path;
  // drop what hangs outside the terrain grid (Dal Lake shore, long roads) rather than leave it in the air
  const drop = T.elements.filter((e) => { const pts = e.poly || e.path || (e.at ? [e.at] : []); return pts.length && !pts.every(inGrid) && e.id !== 'outline' && !/^zone-(28|35|19)$/.test(e.id); }).map((e) => e.id);
  h.remove(...drop);
  T.__dropped = drop;
  try { levelInlandWaters(T, h); } catch (e) { console.error('hari-parbat: levelInlandWaters skipped', e.message); }

  // gate position: end of the mapped "Hari Parbat Fort Path" nearest the outline, snapped onto it
  const path = FPATH, end = path[path.length - 1];
  let best = [1e9, end];
  for (let j = 0; j < O.poly.length; j++) { const a = O.poly[j], b = O.poly[(j + 1) % O.poly.length], dx = b[0] - a[0], dy = b[1] - a[1], l2 = dx * dx + dy * dy || 1, u = Math.max(0, Math.min(1, ((end[0] - a[0]) * dx + (end[1] - a[1]) * dy) / l2)), q = [a[0] + u * dx, a[1] + u * dy], d = Math.hypot(end[0] - q[0], end[1] - q[1]); if (d < best[0]) best = [d, q]; }
  const GATE = [+best[1][0].toFixed(1), +best[1][1].toFixed(1)], GD = best[0];

  const ALL = ['1808', 'today'];
  const SRC = 'Wikipedia "Hari Parbat Fort" (secondary)';
  T.constructed = [
    { id: 'c-wall', kind: 'wall', path: O.poly, closed: true, thick: 4, merlon: true, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL, h: { v: 8, src: 'inferred', note: 'no rampart height was found for the Durrani fort; 8 m assumed, below the 12 m Kathi Darwaza gate (Wikipedia) because it is rubble masonry on a hill crest' },
      name: 'Rampart on the mapped outline · schematic, 8 m assumed', basis: `${SRC}: the Durrani fort of Atta Mohammad Khan (built 1795-1806 per that page; 1808 per the Hari Parbat page) stands inside Akbar's rampart in stone rubble masonry. Its wall line is not mapped, so it is drawn on the OSM fort outline, which may differ from the true wall.` },
    { id: 'c-gate', kind: 'gate', wall: 'c-wall', at: GATE, w: 5, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL, name: 'Gate (Hari Parbat Fort Path) · schematic opening', basis: `${SRC} names no gate of the summit fort. A 5 m opening is cut where the mapped Hari Parbat Fort Path (OSM way 1044473306) ends, ${GD.toFixed(0)} m from the outline, so the constructed fort can be entered; its true position is not documented.` },
    ...gateTowers({ wallPath: [...O.poly, O.poly[0]], gateAt: GATE, id: 'c-gtower', r: 3.5, h: 10, hNote: 'assumed a little above the 8 m rampart; Kathi Darwaza is 12 m high (Wikipedia)', gap: 7, eras: ALL,
      basis: `${SRC}: the Mughal gates have large flanking bastions (Kathi Darwaza). A pair of towers is drawn at the schematic gate as an analogy only; no tower of the Durrani fort is described.` }),
  ];

  carryOver(T, '1808', ['outline'], { note: 'the present mapped outline assumed to follow the Durrani fort; no plan of 1808 was found' });
  T.eras = [
    { id: '1808', year: '1795-1808', label: 'Durrani summit fort', short: 'Durrani', lens: 'none',
      summary: "Atta Mohammad Khan's fort of rubble masonry on the hill crest, inside Akbar's earlier great rampart round the hill's foot (c. 1590s), which is outside this map window.",
      basis: 'Documented layer: only the mapped fort outline, carried back (inferred). Constructed layer: written descriptions only.',
      conjecture: 'Sources disagree on the date (1795-1806 on one page, 1808 on another). No plan or early view was read. Wall line, height, gate and towers are assumptions. Not drawn: Akbar\'s c. 5 km wall with Kathi and Sangeen gates (outside the +-270 m grid), his palace garden (Nur Afza), interior buildings of the Durrani fort.',
      sources: [], facts: [`${SRC}: Akbar began Nagar Nagar about 1597 (1590 for the wall on the Hari Parbat page) and used 200 outside stonemasons; Atta Mohammad Khan built the newer fort inside the rampart as part of a bid for independent rule.`] },
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'The hill as OpenStreetMap maps it now, on Terrarium terrain: the fort outline, two retaining walls, the Sharika temple, Makhdoom Sahib shrine and mosques below. Under ASI care; reopened to the public in 2007.',
      basis: 'OSM ways inside the window; Terrarium DEM. Constructed view: written descriptions only.',
      conjecture: 'Heights are unknown (kerb-high) on the documented layer. Missing: a plan of the summit fort and the Mughal rampart; wall heights; interior structures; Akbar wall line.',
      sources: [], facts: [`${SRC}: only the rampart and two gateways (Sangeen, Kathi) of Akbar's walled city survive; the rampart encloses the later Durrani fort.`] },
  ];
}
