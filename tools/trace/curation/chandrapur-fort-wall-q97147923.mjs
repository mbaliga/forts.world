// Curation for Chandrapur Fort Wall (city wall of the Gond capital), Chandrapur, Maharashtra. Evidence: docs/research/chandrapur-fort-wall-q97147923-pass.md.
// Tier T1 on the documented layer (two OSM wall lines clipped to the grid, the OSM Jatpura Gate marker, a roadside marker, terrain). The constructed layer is a schematic stone rampart on the mapped wall lines with a gate at the mapped Jatpura Gate.
import { carryOver } from './_common.mjs';

export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Chandrapur Fort Wall (Gond city wall), Chandrapur, Maharashtra. Auto-T1 trace with light curation, tier T1 (mapped wall lines); T2 is blocked on a plan.',
  'Base: data/traces/chandrapur-fort-wall-q97147923.trace.json (OSM ODbL; Terrarium z15, ~30 m SRTM-derived terrain; 400 x 400 m grid centred on the OSM Jatpura Gate). Checked: the grid centre is the ledger point and sits on the mapped wall at Jatpura Gate, so it is the right place; the wall circuit is about 9-12.5 km, so the grid sees only a short stretch of it.',
  'Kept: OSM walls 101962615 and 743097936 (clipped to the grid), the Jatpura Gate marker and the Gandhi statue marker, roads and buildings inside the grid. The long wall way runs far outside the grid; its outer part is cut at the grid edge, not drawn.',
  'Constructed layer (eras 1472 and today, tinted): a 5.3 m stone wall on the mapped wall lines (written range 15-20 ft) and one gate at the mapped Jatpura Gate. The 61 bastions, the other three main gates and the khidkis are named in sources but have no position here, so none is drawn.',
];

// clip an open polyline to the square |x|,|y| <= L; returns the longest inside run with interpolated boundary points
function clipPath(path, L) {
  const inside = (p) => Math.abs(p[0]) <= L && Math.abs(p[1]) <= L;
  const cross = (a, b) => { let best = null; for (const [ax, lim] of [[0, L], [0, -L], [1, L], [1, -L]]) { const d = b[ax] - a[ax]; if (!d) continue; const t = (lim - a[ax]) / d; if (t < 0 || t > 1) continue; const q = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; if (Math.abs(q[0]) <= L + 1e-6 && Math.abs(q[1]) <= L + 1e-6 && (!best || t < best.t)) best = { t, q }; } return best; };
  const runs = []; let cur = null;
  for (let i = 0; i < path.length; i++) {
    const p = path[i];
    if (inside(p)) { if (!cur) { cur = []; if (i > 0) { const c = cross(path[i - 1], p) || cross(p, path[i - 1]); if (c) cur.push(c.q.map((v) => +v.toFixed(2))); } } cur.push(p); }
    else if (cur) { const c = cross(path[i - 1], p); if (c) cur.push(c.q.map((v) => +v.toFixed(2))); runs.push(cur); cur = null; }
  }
  if (cur) runs.push(cur);
  runs.sort((a, b) => b.length - a.length);
  return runs[0] || [];
}

export default function curate(T, h) {
  const L = 196;
  const w2 = h.byId('wall-2'), w246 = h.byId('wall-246');
  w2.path = clipPath(w2.path, L); w2.name = 'City wall · mapped (OSM way 101962615), clipped to grid';
  w246.path = clipPath(w246.path, L); w246.name = 'City wall · mapped (OSM way 743097936), clipped to grid';
  const J = h.byId('marker-1'); J.name = 'Jatpura Gate · mapped point (OSM node 6955727453)';
  J.unreachableOk = false;

  // drop any element wholly outside the grid
  for (const e of [...T.elements]) { const pts = e.path || e.poly || (e.at ? [e.at] : []); if (pts.length && pts.every((p) => Math.abs(p[0]) > 200 || Math.abs(p[1]) > 200)) { try { h.remove(e.id); } catch (err) { /* absent */ } } }

  const ALL = ['1472', 'today'];
  const SRC = 'Durg Bharari "Chandrapur", Live History India "Chandrapur\'s Royal Gond Legacy" and a SPA Bhopal thesis record (secondary)';
  const HN = 'the written height is 15 to 20 feet (about 4.6 to 6.1 m, Durg Bharari); the midpoint 17.5 ft = 5.3 m is used. Not measured here';
  T.constructed = [
    { id: 'c-wall-west', kind: 'wall', path: w246.path, closed: false, thick: 3, merlon: true, src: 'inferred', ev: 'schematic', conf: 0.2, eras: ALL, h: { v: 5.3, src: 'inferred', note: HN },
      name: 'City wall on mapped line (west) · schematic, 5.3 m assumed',
      basis: `${SRC}: a well-dressed stone city wall about 9 to 12.5 km round, 15-20 ft high, planned in the 1470s and largely intact apart from road cuts. The line is OSM way 743097936 clipped to the grid; thickness is not given and 3 m is assumed.` },
    { id: 'c-wall-east', kind: 'wall', path: w2.path, closed: false, thick: 3, merlon: true, src: 'inferred', ev: 'schematic', conf: 0.2, eras: ALL, h: { v: 5.3, src: 'inferred', note: HN },
      name: 'City wall on mapped line (east) · schematic, 5.3 m assumed',
      basis: `${SRC}: the same stone city wall, here on OSM way 101962615 clipped to the grid. The 15 m gap between this line and the west line is left open, as in the map.` },
    { id: 'c-gate-jatpura', kind: 'gate', wall: 'c-wall-west', at: [J.at[0], J.at[1]], w: 5, src: 'osm:node/6955727453', ev: 'schematic', conf: 0.3, eras: ALL,
      name: 'Jatpura Gate · schematic opening at the mapped point',
      basis: `${SRC}: Jatpura is one of four main gates (with Binba, Pathanpura, Anchaleshwar), built under Hir Shah with wooden iron-spiked doors. Its position is the OSM archaeological-site node; the 5 m opening and its form are assumptions, no gate tower or door is drawn.` },
  ];

  carryOver(T, '1472', ['wall-2', 'wall-246', 'marker-1'], { note: 'the present mapped wall lines assumed unchanged since the 1470s; no earlier plan was found' });

  T.eras = [
    { id: '1472', year: '1472', label: 'Gond capital wall planned', short: '1472', lens: 'none',
      summary: 'The stone city wall of the Gond capital, planned from 1472 by Khandkya Ballal Shah with architect Tel Thakur, its four main gates completed under his son Hir Shah: a long wall circuit around a mostly empty enclosure.',
      basis: 'Documented layer: the two mapped wall lines and the Jatpura Gate point, carried back (inferred). Constructed layer: a stone wall on those lines from written descriptions.',
      conjecture: 'No plan, survey or early view was read. Not drawn: the 61 bastions (no count position), the Binba, Pathanpura and Anchaleshwar gates, the five khidkis (Chor, Vitoba, Hanuman, Masan, Bagad), the citadel and palace, and the lion-and-elephant gate sculpture, because none has a position in a source read. Wall height is a range midpoint; thickness is assumed. The sources disagree on the circuit (9 km, 7.5 miles, 12.5 km).',
      sources: [], facts: [`${SRC}: Khandkya Ballal Shah (reign 1472-1497 by one account) planned the capital; the architect Tel Thakur was appointed in 1472; the four main gates were built under Hir Shah; the citadel was finished under Dhundya Ramshah (1597-1622).`] },
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'The wall as OpenStreetMap maps it now on Terrarium terrain: two wall lines with a gap at Jatpura Gate, a mapped Gandhi statue, roads and buildings of the modern city.',
      basis: 'OSM ways and nodes inside the grid; Terrarium DEM. Constructed view: written descriptions only.',
      conjecture: 'Heights are unknown (kerb-high) on the documented layer. Missing: a survey of the wall, its true height and thickness, gate and bastion positions, and a record of where roads cut the wall.',
      sources: [], facts: [`${SRC}: the wall is described as largely intact apart from roads cut through it; interior structures are mostly destroyed; parts of the citadel and palace now serve as a jail and police station.`] },
  ];
}
