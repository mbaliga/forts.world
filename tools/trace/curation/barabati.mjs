// Curation for Barabati Fort (Cuttack), Odisha. Evidence: docs/research/barabati-pass.md.
// Tier T1 on the documented layer (OSM outline, mapped moat water, mapped tank, gate node, terrain); a labelled constructed layer is drawn from written descriptions only.
// The outline is OSM way 459775028 (historic=fort, Q3635691): a site boundary, not a surveyed wall. It reaches about 530 m from the centre; the terrain grid ends at 450 m.
import { levelInlandWaters, carryOver, rectAt } from './_common.mjs';

export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Barabati Fort (Cuttack), Odisha. Auto-T1 trace with light curation, tier T1 (outline-only); T2 is blocked on a plan.',
  'Base: data/traces/barabati.trace.json (OSM ODbL; Terrarium z15, ~30 m SRTM-derived terrain, so scarps are smoothed).',
  'The outline is OSM way 459775028 (historic=fort, Q3635691). The mapped moat water (OSM ways), the small mapped tank, the "Barabati Fort" monument node and the "Barabati Fort Gate" node are kept as mapped.',
  'The terrain grid is 900 m wide, but the outline reaches about 530 m east of the centre: the east end of the fort is not covered. Elements that leave the grid are clipped or dropped; a base trace of radius about 620 m is needed. Moat water is clamped to the grid edge.',
  'Constructed layer (eras 1230, 1719 and today, tinted): rampart on the outline inside the grid, the gate at the mapped gate node, the palace mound and the Shahi Mosque. Heights are assumptions with their rule stated.',
];

const G = 442;
const inGrid = (p) => Math.abs(p[0]) < G && Math.abs(p[1]) < G;
const clampP = (p) => [Math.max(-G, Math.min(G, p[0])), Math.max(-G, Math.min(G, p[1]))];
const clipSeg = (a, b) => { let t0 = 0, t1 = 1; const dx = b[0] - a[0], dy = b[1] - a[1];
  for (const [p, q] of [[-dx, a[0] + G], [dx, G - a[0]], [-dy, a[1] + G], [dy, G - a[1]]]) { if (p === 0) { if (q < 0) return null; } else { const r = q / p; if (p < 0) { if (r > t1) return null; if (r > t0) t0 = r; } else { if (r < t0) return null; if (r < t1) t1 = r; } } }
  return [[+(a[0] + t0 * dx).toFixed(1), +(a[1] + t0 * dy).toFixed(1)], [+(a[0] + t1 * dx).toFixed(1), +(a[1] + t1 * dy).toFixed(1)]]; };
const clipRuns = (path) => { const runs = []; let cur = [];
  for (let i = 1; i < path.length; i++) { const s = clipSeg(path[i - 1], path[i]); if (!s) { if (cur.length > 1) runs.push(cur); cur = []; continue; }
    if (!cur.length || Math.hypot(cur[cur.length - 1][0] - s[0][0], cur[cur.length - 1][1] - s[0][1]) > 0.5) { if (cur.length > 1) runs.push(cur); cur = [s[0]]; }
    cur.push(s[1]); }
  if (cur.length > 1) runs.push(cur); return runs; };
// Sutherland-Hodgman: closed ring clipped to the grid box (the ring stays closed, with a straight edge on the grid border)
const clipRing = (ring) => { let P = ring;
  for (const [inside, hit] of [
    [(p) => p[0] <= G, (a, b) => { const t = (G - a[0]) / (b[0] - a[0]); return [G, a[1] + t * (b[1] - a[1])]; }],
    [(p) => p[0] >= -G, (a, b) => { const t = (-G - a[0]) / (b[0] - a[0]); return [-G, a[1] + t * (b[1] - a[1])]; }],
    [(p) => p[1] <= G, (a, b) => { const t = (G - a[1]) / (b[1] - a[1]); return [a[0] + t * (b[0] - a[0]), G]; }],
    [(p) => p[1] >= -G, (a, b) => { const t = (-G - a[1]) / (b[1] - a[1]); return [a[0] + t * (b[0] - a[0]), -G]; }]]) {
    const out = [];
    for (let i = 0; i < P.length; i++) { const a = P[(i + P.length - 1) % P.length], b = P[i];
      if (inside(b)) { if (!inside(a)) out.push(hit(a, b)); out.push(b); } else if (inside(a)) out.push(hit(a, b)); }
    P = out; }
  return P.map((p) => [+p[0].toFixed(1), +p[1].toFixed(1)]); };
const nearOn = (ring, p) => { let best = [1e9, p, 0]; for (let j = 0; j < ring.length; j++) { const a = ring[j], b = ring[(j + 1) % ring.length], dx = b[0] - a[0], dy = b[1] - a[1], l2 = dx * dx + dy * dy || 1, u = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / l2)), q = [a[0] + u * dx, a[1] + u * dy], d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (d < best[0]) best = [d, q, Math.atan2(dy, dx) * 180 / Math.PI]; } return best; };

export default function curate(T, h) {
  const O = h.byId('outline');
  O.name = 'Barabati Fort outline · mapped (OSM way 459775028)';
  O.note = 'The OSM site outline (historic=fort); a boundary, not a surveyed wall. Its east end reaches about 530 m from the centre, beyond the 450 m half-width of the terrain grid.';
  // clip / drop what leaves the grid (it would hang in the air); the outline itself stays as mapped
  const dropped = [];
  for (const e of [...T.elements]) {
    if (e.kind === 'outline') continue;
    if (e.kind === 'water' && e.poly && !e.poly.every(inGrid)) { e.poly = e.poly.map(clampP); e.note = `${e.note ? e.note + ' ' : ''}Vertices beyond the terrain grid are clamped to its edge.`; continue; }
    if ((e.kind === 'road' || e.kind === 'waterway') && e.path && !e.path.every(inGrid)) { const runs = clipRuns(e.path); if (!runs.length) { dropped.push(e.id); h.remove(e.id); continue; } e.path = runs.sort((a, b) => b.length - a.length)[0]; e.note = `${e.note ? e.note + ' ' : ''}Clipped to the terrain grid.`; continue; }
    if (e.poly && !e.poly.every(inGrid)) { dropped.push(e.id); h.remove(e.id); }
  }
  try { levelInlandWaters(T, h); } catch (e) { console.error('barabati: levelInlandWaters skipped', e.message); }
  const mound = h.byId('marker-1'); mound.name = 'Barabati Fort · mapped monument point (OSM node 4556845831)';
  const gateN = h.byId('marker-2'); gateN.name = 'Barabati Fort Gate · mapped point (OSM node 13130917653)';
  const tank = h.byId('water-6'); tank.name = 'Small water body inside the fort · mapped (OSM way); not confirmed as the tank in the written sources';

  const ALL = ['1230', '1719', 'today'], LATE = ['1719', 'today'];
  const WIKI = 'Wikipedia "Barabati fort"';
  const ring = clipRing(O.poly);
  const [gd, gq, gang] = nearOn(ring, gateN.at);
  const GATE = [+gq[0].toFixed(1), +gq[1].toFixed(1)];
  T.constructed = [
    { id: 'c-wall', kind: 'wall', path: ring, closed: true, thick: 5, merlon: true, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL,
      h: { v: 6, src: 'inferred', note: 'no wall height was found in any source read; 6 m is an assumed laterite curtain, a modest value for a plains fort with a moat' },
      name: 'Rampart on the mapped outline · schematic, 6 m assumed', basis: `${WIKI}: a square or rectangular fort of about 102 acres whose laterite and sandstone walls are now missing except at the entrance, inside a stone-paved moat. No wall line is mapped, so the rampart is drawn on the OSM outline, cut at the terrain grid (east end not covered).` },
    { id: 'c-gate', kind: 'gate', wall: 'c-wall', at: GATE, w: 6, src: `osm:node/13130917653`, ev: 'schematic', conf: 0.2, eras: ALL,
      name: 'Gateway (Barabati Fort Gate) · schematic opening', basis: `${WIKI}: an arched stone gateway survives. The opening is cut in the schematic rampart at the point nearest the OSM "Barabati Fort Gate" node, ${gd.toFixed(0)} m from the node (the outline there lies beyond the terrain grid, so the wall is the grid-clipped one); the true gate position relative to the wall is not documented.` },
    { id: 'c-gatehouse', kind: 'building', poly: rectAt(GATE, 9, 7, gang), roof: 'flat', arches: true, merlon: true, src: `osm:node/13130917653`, ev: 'schematic', conf: 0.15, eras: ALL,
      h: { v: 7, src: 'inferred', note: 'no gateway height was read; 7 m is an assumed arched stone gatehouse, about a storey above a 6 m curtain' },
      name: 'Arched gateway · schematic block, 7 m assumed', basis: `${WIKI} and Odisha tourism page (odishatour.in): the main entrance is an arched stone gateway that survives in good condition. Drawn as a plain arched block at the gate position; its real size, passage and towers are not drawn.`,
      unreachableOk: true, unreachableNote: 'a solid schematic gatehouse block; the passage is the gate cut beside it, look at it from outside.' },
    { id: 'c-mound', kind: 'building', poly: rectAt([225, -50], 245, 245, 0), roof: 'flat', src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL,
      h: { v: 5, src: 'inferred', note: 'the mound height is not given; 5 m is the depth of sand-and-lime filling the ASI found under the palace (Wikipedia), used as a stand-in for the platform' },
      name: 'Palace mound · schematic platform, 5 m assumed', basis: `${WIKI}: a high central mound of about 15 to 17 acres (the remains of the palace) with a tank on its west side; ASI excavation from 1989 found a square khondalite palace on a 5 m fill. The mound is drawn as a square of equal area placed just east of the mapped tank; its true outline and position are not documented.`,
      unreachableOk: true, unreachableNote: 'a solid schematic platform with no stair drawn; walk around it.' },
    { id: 'c-mosque', kind: 'building', poly: rectAt([363, -50], 18, 11, 0), roof: 'domed', domes: [[357, -50, 3], [363, -50, 3.5], [369, -50, 3]], arches: true, merlon: true, src: 'inferred', ev: 'schematic', conf: 0.1, eras: LATE,
      h: { v: 7, src: 'inferred', note: 'no height read; 7 m is an assumed small mosque block with three low domes' },
      name: 'Shahi Mosque · schematic block, 7 m assumed', basis: `${WIKI}: the Shahi Mosque stands east of the mound, built by Murshid Quli Khan in 1719 CE. Drawn as a small three-domed block at the mound's east edge; its real footprint and form are not documented.`,
      unreachableOk: true, unreachableNote: 'a solid schematic mosque block with no door drawn; look at it from outside.' },
  ];

  const note = 'the present mapped outline assumed unchanged; no earlier plan was found';
  T.diffs = {};
  carryOver(T, '1230', ['outline'], { note });
  carryOver(T, '1719', ['outline'], { note });

  T.eras = [
    { id: '1230', year: 'c. 1230', label: 'Eastern Ganga fort', short: 'c. 1230', lens: 'none',
      summary: 'The fort founded in the reign of Anangabhima Deva III (1211-1238), who moved his capital to Cuttack: a square moated enclosure between the Mahanadi and Kathajodi, with a central palace mound.',
      basis: 'Documented layer: only the mapped site outline, carried back (inferred). Constructed layer: written descriptions only.',
      conjecture: 'The founding is disputed (Wikipedia also records an earlier fort of the Somavamshi king Markata Keshari, 987 or 989 CE). No plan, survey or early view was read. Wall line, heights, moat course at this date, mound extent and gate position are assumptions. Not drawn: the nine-storey palace (disputed), the Jagannath temple ruin, the elephant stables, the Gadakhai, granaries and guard rooms, because none has a source position here.',
      sources: [], facts: [`${WIKI}: Anangabhima Deva III of the Eastern Ganga dynasty is credited with founding the fort and moving the capital from Chaudwar to Cuttack; the fort lies on the right bank of the Mahanadi at the head of the delta.`, `${WIKI}: ASI excavation (from 1989) found a ganga-period temple ruin in the north-east of the mound and a palace of khondalite on a 5 m sand-and-lime fill.`] },
    { id: '1719', year: '1719', label: 'Mughal-period fort', short: '1719', lens: 'none',
      summary: 'The fort under Mughal governors: Murshid Quli Khan, governor under Aurangzeb, builds the Shahi Mosque east of the palace mound in 1719.',
      basis: 'Documented layer: only the mapped site outline, carried back (inferred). Constructed layer: written descriptions only.',
      conjecture: 'The state of the walls, moat and palace in 1719 is not described in the sources read; they are drawn as in the founding era. The mosque position is only "east of the mound".',
      sources: [], facts: [`${WIKI}: the Shahi Mosque was built in 1719 by Murshid Quli Khan and still stands east of the mound; the Mughals took Cuttack in 1576.`] },
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'The site as OpenStreetMap maps it now, on Terrarium terrain: the moat water, a small tank, the gate point and the museum. Only the arched gateway and the palace mound survive of the fort.',
      basis: 'OSM ways and nodes inside the window; Terrarium DEM. Constructed view: written descriptions only.',
      conjecture: 'Heights are unknown (kerb-high) on the documented layer. The terrain grid ends 90 m short of the outline in the east. Missing: a plan with the wall circuit and gate, the mound extent, the tank and mosque footprints, wall and mound heights.',
      sources: [], facts: [`${WIKI}: the British took the fort in October 1803 and used it as a prison; the ASI has protected it since 1915 and the site is encroached.`, `${WIKI}: the moat is stone-paved, 10 m wide on the north and west and 20 m wide on the east and south.`] },
  ];
  T.__dropped = dropped;
}
