// Curation for Lalbagh Fort, Dhaka. Evidence: docs/research/lalbagh-pass.md.
// Tier T1 (OSM outline, two mapped wall ways, the Pari Bibi tomb, the museum building, the fort pond, Terrarium terrain);
// no plan was found that is public domain or CC BY, so nothing is placed from a plan. The constructed layer follows written descriptions.
import { levelInlandWaters, carryOver, bastionRing, gateTowers, sampleAlong, rectAt } from './_common.mjs';

export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Lalbagh Fort, Dhaka (Bangladesh). Auto-T1 trace with light curation, tier T1; T2 is blocked on a usable plan.',
  'Base: data/traces/lalbagh.trace.json (OSM ODbL; Terrarium z15, ~30 m SRTM-derived terrain, flat delta ground so relief is minimal).',
  'Mapped: fort outline (OSM relation 8665449), two wall ways (624160147, 624388737), Poribibir Mazar (way 624024857), Lalbagh Fort Museum (way 624024864, the Diwan-i-Aam building), the fort pond (way 624024882).',
  'Constructed layer (eras 1684 and today, tinted): rampart on the outline, seven bastions, the southern and north-eastern gates, the Diwan-i-Aam, the hammam, the tomb dome and the mosque, from written descriptions. Heights are assumptions with their rule stated.',
];

const snap = (p, poly) => { let best = [1e9, p]; for (let j = 0; j < poly.length; j++) { const a = poly[j], b = poly[(j + 1) % poly.length], dx = b[0] - a[0], dy = b[1] - a[1], l2 = dx * dx + dy * dy || 1, u = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / l2)), q = [a[0] + u * dx, a[1] + u * dy], d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (d < best[0]) best = [d, q]; } return best; };

export default function curate(T, h) {
  const O = h.byId('outline');
  O.name = 'Fort outline · mapped (OSM relation 8665449)';
  try { levelInlandWaters(T, h); } catch (e) { console.error('lalbagh: levelInlandWaters skipped', e.message); }

  const SRC = 'Banglapedia "Lalbagh Fort" and Wikipedia "Lalbagh Fort" (secondary)';
  const ALL = ['1684', 'today'];
  const RING = [...O.poly, O.poly[0]];

  // gate positions tied to mapped road ends: the end of Shaista Khan Road/Lalbagh Road at the NE corner, and the end of Kazi Riaz Uddin Road at the SW corner
  const gNE = snap([152.48, 170.39], O.poly), gS = snap([-164.07, -59.58], O.poly);
  const NE = gNE[1].map((v) => +v.toFixed(1)), S = gS[1].map((v) => +v.toFixed(1));

  // south and west wall paths on the outline (for bastions)
  const southPath = [[-158, -44], [-92, -41], [-20, -38], [45, -34], [115, -30], [133, -24]];
  const westPath = [[-160, -38], [-163, 40], [-168, 165]];

  const bast = (path, spacing, prefix, label, start) => bastionRing({ path, closed: false, spacing, r: 6, h: 9, hNote: 'two storeys at about 4.5 m, a little above the 6.1 m outer wall (storey count from Banglapedia; storey height assumed)', eras: ALL, idPrefix: prefix, basis: `${SRC}: ${label}`, start });
  const south = bast(southPath, 59, 'c-bastion-s', 'the southern wall had five bastions at regular intervals, mostly double-storeyed. Spacing is regular by assumption; real positions are not read from a plan.');
  const west = bast(westPath, 70, 'c-bastion-w', 'the western wall had two bastions, the largest near the main southern gate. Positions are assumed at even spacing.').slice(0, 2);
  south.forEach((b, i) => { b.name = `Bastion S${i + 1} · schematic, 9 m assumed`; });
  west.forEach((b, i) => { b.name = `Bastion W${i + 1} · schematic, 9 m assumed`; });

  const TOMB = h.byId('building-948'), DIWAN = h.byId('building-954');
  const tc = TOMB.poly.reduce((a, p) => [a[0] + p[0] / TOMB.poly.length, a[1] + p[1] / TOMB.poly.length], [0, 0]);
  const dc = DIWAN.poly.reduce((a, p) => [a[0] + p[0] / DIWAN.poly.length, a[1] + p[1] / DIWAN.poly.length], [0, 0]);

  T.constructed = [
    { id: 'c-wall', kind: 'wall', path: O.poly, closed: true, thick: 3, merlon: true, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL, h: { v: 6.1, src: 'inferred', note: 'outer southern wall about 6.10 m high (Banglapedia); applied to the whole outline as an assumption. The 13.72 m inner southern wall is not drawn' },
      name: 'Rampart on the mapped outline · schematic, 6.1 m assumed', basis: `${SRC}: the southern fortification is a twin wall, the outer about 6.10 m high and 1.37 m thick. The OSM outline is a site boundary, so the line is a reading of the map; the eastern boundary is modern and the fort probably extended further east.` },
    ...south, ...west,
    { id: 'c-gate-south', kind: 'gate', wall: 'c-wall', at: S, w: 5, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL, name: 'Southern gate · schematic opening', basis: `${SRC}: the southern gate is the most imposing of the three surviving gateways. It is placed where the mapped Kazi Riaz Uddin Road ends at the outline; its true position is not read from a plan.` },
    ...gateTowers({ wallPath: RING, gateAt: S, id: 'c-gtower-south', r: 4.5, h: 12, hNote: 'three storeys seen from outside (Banglapedia) at about 4 m each', top: 'chhatri', gap: 9, eras: ALL, basis: `${SRC}: the southern gate is three storeys from the front with slender minarets at the borders. Drawn as two towers; the frontispiece is not modelled.` }),
    { id: 'c-gate-ne', kind: 'gate', wall: 'c-wall', at: NE, w: 4, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL, name: 'North-eastern gate · schematic opening', basis: `${SRC}: a much smaller, simpler north-eastern gateway survives. It is placed where the mapped Shaista Khan Road meets the outline at its north-east corner; the position is an assumption.` },
    { id: 'c-diwan', kind: 'building', poly: rectAt(dc, 8.18, 32.47, 0), roof: 'flat', arches: true, merlon: true, unreachableOk: true, unreachableNote: 'a solid schematic block with no stair or door drawn; look at it from the lawn.', src: 'inferred', ev: 'schematic', conf: 0.2, eras: ALL,
      h: { v: 8, src: 'inferred', note: 'two storeys at about 4 m each (storey count from Banglapedia/Wikipedia)' }, name: 'Diwan-i-Aam · schematic, 8 m assumed',
      basis: `${SRC}: a two-storey building 32.47 x 8.18 m running north to south, about 39 m west of the tank. Centred on the mapped museum footprint (OSM way 624024864), which is larger, so the orientation and footprint are partly assumed.` },
    { id: 'c-hammam', kind: 'building', poly: rectAt([dc[0] - 14, dc[1] - 4], 10, 14, 0), roof: 'flat', unreachableOk: true, unreachableNote: 'a solid schematic block; the underground boiling room is not drawn.', src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL,
      h: { v: 4, src: 'inferred', note: 'single storey at about 4 m (Banglapedia)' }, name: 'Hammam · schematic, 4 m assumed, footprint assumed',
      basis: `${SRC}: a single-storey bath attached to the west of the Diwan-i-Aam. Only the side is sourced; the 10 x 14 m footprint is an assumption.` },
    { id: 'c-tomb-dome', kind: 'building', poly: TOMB.poly, roof: 'flat', domes: [[+tc[0].toFixed(1), +tc[1].toFixed(1), 4.5]], arches: true, unreachableOk: true, unreachableNote: 'a solid schematic block over the mapped tomb footprint; the eight rooms are not drawn.', src: 'osm:way/624024857', ev: 'schematic', conf: 0.25, eras: ALL,
      h: { v: 6, src: 'inferred', note: 'one storey at about 6 m (single storey per Banglapedia and TBS; height assumed)' }, name: 'Tomb of Pari Bibi · schematic, 6 m assumed',
      basis: `${SRC}: one storey, a central square room under a false octagonal dome wrapped in brass, ringed by eight rooms. Standing on the mapped Poribibir Mazar footprint; the dome is a plain half-sphere, not octagonal.` },
    { id: 'c-mosque', kind: 'building', poly: rectAt([-102, 77], 20.34, 10.21, 0), roof: 'flat', arches: true, domes: [[-108.8, 77, 2.8], [-102, 77, 3.2], [-95.2, 77, 2.8]], unreachableOk: true, unreachableNote: 'a solid schematic block with no door drawn.', src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL,
      h: { v: 6, src: 'inferred', note: 'single hall at about 6 m (assumed)' }, name: 'Lalbagh Fort Mosque · schematic, 6 m assumed, position assumed',
      basis: `${SRC}: a three-domed mosque 20.34 x 10.21 m outside, west of the tomb. OSM does not map it separately: it is placed in the mapped garden block west of the tomb (zone 624024862), so its position is an assumption.` },
  ];

  // 1684 era: the documented layer is the mapped outline, wall ways, tomb, museum and pond carried back
  carryOver(T, '1684', ['outline', 'wall-999', 'wall-1004', 'building-948', 'building-954', 'water-971'], { note: 'assumed unchanged since 1684; no earlier plan was found' });

  T.eras = [
    { id: '1684', year: '1684', label: 'Work halted', short: 'c. 1684', lens: 'none',
      summary: "The unfinished palace-fort after Pari Bibi's death in 1684, when Shaista Khan stopped the work: twin southern wall, bastions, gates, Diwan-i-Aam with its hammam, the tomb and the mosque.",
      basis: 'Documented layer: mapped lines carried back (inferred). Constructed layer: written descriptions only.',
      conjecture: 'No plan or early survey was read. Wall line, bastion positions, gate positions, hammam footprint and mosque position are assumptions. Not drawn: the 13.72 m inner southern wall, the incomplete northern gate, stables, roof garden, water channels and fountains, the Buriganga (which then reached the south and south-west), and the surrounding city.',
      sources: [], facts: [`${SRC}: construction began in 1678 under Prince Muhammad Azam, who stayed about 15 months; Shaista Khan continued; the work stopped after the death of his daughter Pari Bibi in 1684.`, `${SRC}: the Diwan-i-Aam, hammam, tomb and mosque were completed; the northern gateway was left incomplete (Banglapedia).`] },
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'The fort as OpenStreetMap maps it now, on Terrarium terrain. Only the Diwan-i-Aam (a museum) is open as a monument; the grounds are a park.',
      basis: 'OSM ways and relations inside the window; Terrarium DEM. Constructed view: written descriptions only.',
      conjecture: 'Heights are unknown (kerb-high) on the documented layer. Missing: a plan with the wall circuit and gates, wall heights, the extent east of the present Shaista Khan Road.',
      sources: [], facts: [`${SRC}: the fort was named Fort Aurangabad and renamed Lalbagh in 1844; the area is about 18 acres today and the river has moved south.`] },
  ];
}
