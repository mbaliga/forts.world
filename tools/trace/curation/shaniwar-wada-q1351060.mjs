// Curation for Shaniwar Wada (Pune), Maharashtra. Evidence: docs/research/shaniwar-wada-q1351060-pass.md.
// Tier T1 on the documented layer (OSM wall outline with its bastion circles, four mapped gate nodes, terrain); a labelled constructed layer is drawn from written descriptions only.
// The OSM outline (way 1145089204, Q1351060) is a closed ring that already traces the curtain wall and eight round bastions.
import { levelInlandWaters, carryOver } from './_common.mjs';

export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Shaniwar Wada (Pune), Maharashtra. Auto-T1 trace with light curation, tier T1; T2 is blocked on a plan.',
  'Base: data/traces/shaniwar-wada-q1351060.trace.json (OSM ODbL; Terrarium z15, ~30 m SRTM-derived terrain, so the site is nearly flat).',
  'Documented layer: the OSM outline way 1145089204 (a ring of about 150 x 170 m whose arcs show eight round bastions) and the mapped gate nodes Delhi, Mastani, Khidaki and Ganesh Darwaja. No Narayan Darwaja node is mapped.',
  'Constructed layer (era 1827 and today, tinted): 5 m curtain on the mapped ring, eight round bastions at the mapped arcs, four gate cuts at the mapped nodes snapped to the wall. Heights are assumptions with their rule stated.',
];

const snap = (O, p) => { let best = [1e9, p]; for (let j = 0; j < O.poly.length; j++) { const a = O.poly[j], b = O.poly[(j + 1) % O.poly.length], dx = b[0] - a[0], dy = b[1] - a[1], l2 = dx * dx + dy * dy || 1, u = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / l2)), q = [a[0] + u * dx, a[1] + u * dy], d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (d < best[0]) best = [d, q]; } return best; };

export default function curate(T, h) {
  const O = h.byId('outline');
  O.name = 'Wall outline · mapped (OSM way 1145089204)';
  try { levelInlandWaters(T, h); } catch (e) { console.error('shaniwar: levelInlandWaters skipped', e.message); }
  const M = { 'marker-1': 'Delhi Darwaja', 'marker-2': 'Ganesh Darwaja', 'marker-3': 'Khidaki Darwaja', 'marker-4': 'Mastani Darwaja' };
  for (const [id, n] of Object.entries(M)) { const m = h.byId(id); if (m) m.name = `${n} · mapped gate node (${m.src.replace('osm:', 'OSM ')})`; }

  const ALL = ['1827', 'today'];
  const SRC = 'Wikipedia "Shaniwar Wada" (secondary) and Maps of India "Maratha architecture of Shaniwar Wada" (secondary)';
  // bastion circles read off the mapped outline arcs (centre and mean radius, m)
  const B = [[18.6, 78.6, 5, 'Delhi gate, east'], [-0.4, 78.7, 5, 'Delhi gate, west'], [-60.2, 75.3, 7, 'north-west'], [-61.8, -10.6, 6.6, 'west'], [-56.9, -88.4, 5.7, 'south-west'], [88, -86.9, 6.6, 'south-east'], [88.9, 5.2, 5, 'east'], [85.4, 77.9, 6.3, 'north-east']];
  const G = [['marker-1', 'Delhi', 'north, the main gate: sources describe elephant-height doors with 72 steel spikes per leaf, flanking bastions with arrow loops and oil chutes, and an entry with a right then a left turn'], ['marker-4', 'Mastani', 'north, towards Mastani\'s palace'], ['marker-3', 'Khidki', 'east'], ['marker-2', 'Ganesh', 'south-east, named for the Ganesh Rang Mahal']];
  const gates = G.map(([id, n, d]) => { const m = h.byId(id), [dist, q] = snap(O, m.at); return { id, n, d, at: [+q[0].toFixed(1), +q[1].toFixed(1)], dist: +dist.toFixed(1) }; });
  T.constructed = [
    { id: 'c-wall', kind: 'wall', path: O.poly, closed: true, thick: 3, merlon: true, src: 'inferred', ev: 'schematic', conf: 0.2, eras: ALL,
      h: { v: 5, src: 'inferred', note: 'about 5 m high and 3 m thick per Maps of India (secondary); Wikipedia gives no figure; granite ramparts survive today but their height was not measured here' },
      name: 'Curtain wall on the mapped outline · schematic, 5 m assumed', basis: `${SRC}: the perimeter has five gateways and nine bastions; the ramparts are granite. The wall is drawn on the OSM outline ring, which already follows the bastion arcs; the real wall top, parapet and thickness are not surveyed here.` },
    ...B.map(([x, y, r, w], i) => ({ id: `c-bastion-${i + 1}`, kind: 'bastion', at: [x, y], r, merlon: true, src: 'inferred', ev: 'schematic', conf: 0.2, eras: ALL, name: `Round bastion ${i + 1} (${w}) · schematic, 7 m assumed`,
      h: { v: 7, src: 'inferred', note: 'assumed 2 m above the 5 m curtain; no bastion height was found' },
      basis: `${SRC}: nine bastions on the perimeter. Position and radius are read off the circular arcs of the OSM outline (${w}); eight arcs are mapped, the ninth was not found. Height is an assumption.` })),
    ...gates.map((g) => ({ id: `c-gate-${g.id.replace('marker-', '')}`, kind: 'gate', wall: 'c-wall', at: g.at, w: 5, src: g.id === 'marker-1' ? 'osm:node/10696603208' : 'inferred', ev: 'schematic', conf: 0.2, eras: ALL, name: `${g.n} Darwaja · schematic 5 m opening`,
      basis: `${SRC}: ${g.n} gate faces ${g.d}. A 5 m opening is cut in the schematic wall at the mapped OSM gate node snapped ${g.dist} m to the outline; the doors, arch and passage form are not drawn.` })),
  ];
  T.__gateNotes = gates.map((g) => g.n);

  // historic eras: the mapped ring is carried back (inferred); other mapped features (roads, modern buildings) are dropped
  T.diffs ||= {};
  carryOver(T, '1732', ['outline'], { note: 'the present mapped ring assumed unchanged since the 1732 opening; sources say later Peshwas added the walls, so this is only a placeholder for the site' });
  carryOver(T, '1827', ['outline', 'marker-1', 'marker-2', 'marker-3', 'marker-4'], { note: 'the present mapped ring and gate nodes assumed unchanged since before the fire of 1828; no earlier plan was found' });

  T.eras = [
    { id: '1732', year: '1732', label: 'Opening of the palace', short: 'Opening 1732', lens: 'none',
      summary: 'Foundation laid 10 January 1730 by Peshwa Baji Rao I; the palace was opened on 22 January 1732. Only the mapped site ring is carried back.',
      basis: 'Documented layer: the mapped ring only, carried back (inferred). No constructed element is drawn for this date.',
      conjecture: 'The sources say later Peshwas added the walls, bastions and gates, so no rampart is drawn at the opening. The palace block (stone first storey, brick above) has no plan or footprint and is not drawn.',
      sources: [], facts: ['Wikipedia "Shaniwar Wada": foundation 10 January 1730, opening 22 January 1732, cost Rs. 16,110; the first storey was stone and the rest brick after objections from Satara.'] },
    { id: '1827', year: '1827', label: 'Peshwa fortified palace', short: 'Before 1828 fire', lens: 'none',
      summary: 'The walled Peshwa palace as the written sources describe it before the fire of 1828: perimeter wall, nine bastions and five gates (Delhi, Mastani, Khidki, Ganesh, Narayan).',
      basis: 'Documented layer: the mapped ring and the four mapped gate nodes, carried back (inferred). Constructed layer: written descriptions only.',
      conjecture: 'No plan, survey or early view was read. Wall and bastion heights are assumptions. Not drawn: the seven-storey palace and its halls, Hazari Karanje fountain, reservoirs, Narayan Darwaja (no node mapped) and the ninth bastion, because none has a source position here.',
      sources: [], facts: ['Wikipedia "Shaniwar Wada": five gates and nine bastions; Delhi Darwaza is the main north gate.', 'Maps of India: wall about 5 m high and 3 m thick (secondary).'] },
    { id: 'today', year: 'Today', label: 'Ruins as mapped', short: 'Today', lens: 'none',
      summary: 'The site as OpenStreetMap maps it now on Terrarium terrain: a fire burned the palace for seven days from 27 February 1828; the granite ramparts, gateways and foundations survive.',
      basis: 'OSM ways and nodes inside the window; Terrarium DEM. Constructed view: written descriptions only.',
      conjecture: 'Heights are unknown (kerb-high) on the documented layer. Missing: a plan with the wall circuit, gate forms and palace footprints; wall heights; the Narayan gate position.',
      sources: [], facts: ['Wikipedia "Shaniwar Wada": fire on 27 February 1828 burned for seven days; only ramparts, teak gateways and foundations survived.'] },
  ];
}
