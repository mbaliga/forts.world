// Curation for Palakkad Fort (Tipu's Fort), Palakkad, Kerala. Evidence: docs/research/palakkad-pass.md.
// Tier T1 on the documented layer (OSM rampart band, entrance screen wall, mapped buildings, terrain); a labelled constructed layer is drawn from written descriptions only.
import { levelInlandWaters, carryOver, bastionRing } from './_common.mjs';

export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Palakkad Fort (Tipu\'s Fort), Palakkad, Kerala. Auto-T1 trace with light curation, tier T1; T2 is blocked on a registered plan (the ASI Thrissur Circle inventory plan was not available to fetch).',
  'Base: data/traces/palakkad.trace.json (OSM ODbL; Terrarium z15, ~30 m SRTM-derived terrain, so the moat and scarps are not in the DEM).',
  'Mapped: the rampart as an OSM wall line (way 193362241) with nine round projections, the outline way 194242538 (the rampart plus a margin), a small wall by the entrance (way 193362246), the sub-jail buildings.',
  'Constructed layer (eras 1766 and today, tinted): rampart on the mapped wall line, round bastions at the mapped projections, an entrance cut and the entrance screen wall, the sub-jail blocks. Heights are assumptions with their rule stated.',
];

const nearestOn = (p, path) => { let best = [1e9, null]; for (let i = 0; i < path.length - 1; i++) { const a = path[i], b = path[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy || 1))), q = [a[0] + dx * t, a[1] + dy * t], d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (d < best[0]) best = [d, q]; } return best; };

export default function curate(T, h) {
  const O = h.byId('outline');
  O.name = 'Fort outline · mapped (OSM way 194242538)';
  const W = h.byId('wall-30');
  W.name = 'Rampart line · mapped (OSM way 193362241)';
  const S = h.byId('wall-33');
  S.unreachableOk = true; S.unreachableNote = 'the mapped entrance wall forms a closed box beside the rampart; in the constructed view it is walled in by schematic walls.';
  S.name = 'Wall by the entrance · mapped (OSM way 193362246)';
  try { levelInlandWaters(T, h); } catch (e) { console.error('palakkad: levelInlandWaters skipped', e.message); }

  const ALL = ['1766', 'today'];
  const SRC = 'Kerala Tourism newsletter "Palakkad Fort" and Onmanorama "Palakkad fort, a reminder of Mysore\'s campaigns in Malabar" (secondary)';
  const wallPath = [...W.path, W.path[0]];
  // gate: the entrance is on the north-east (Kerala Tourism); the mapped wall by the entrance (way 193362246) lies outside the east face of the rampart
  const [gd, gq] = nearestOn([72, 56], wallPath);
  const GATE = [+gq[0].toFixed(1), +gq[1].toFixed(1)];

  // centres of the nine round projections of the mapped wall line, read from its vertices (radius in m)
  const BAST = [[-101, 73, 11, 'NW'], [-17, 90, 11, 'N'], [75, 96, 12, 'NE'], [112, 38, 8, 'E (beside the entrance)'], [109, -16, 8, 'E (south)'], [73, -83, 11, 'SE'], [-19, -99, 10, 'S'], [-104, -103, 11, 'SW'], [-104, -19, 10, 'W']];
  T.constructed = [
    { id: 'c-wall', kind: 'wall', path: W.path, closed: true, thick: 6, merlon: true, stands_for: 'wall-30', src: 'inferred', ev: 'schematic', conf: 0.15, eras: ALL, h: { v: 8, src: 'inferred', note: 'no source read gives a wall height; 8 m is an assumption for a solid-masonry fort of this size' },
      name: 'Rampart on the mapped wall line · schematic, 8 m assumed', basis: `${SRC}: a square fort built of solid stone or brick in 1766, bastions at the corners, surrounded by a moat. Drawn on the OSM wall line; thickness and height are not given by any source read.` },
    ...BAST.map(([x, y, r, where], i) => ({ id: `c-bastion-${i + 1}`, kind: 'bastion', at: [x, y], r, merlon: true, src: 'osm:way/193362241', ev: 'schematic', conf: 0.2, eras: ALL, h: { v: 10, src: 'inferred', note: 'assumed 2 m above the 8 m assumed curtain, so guns can fire over it' },
      name: `Round bastion ${i + 1} (${where}) · schematic, 10 m assumed`, basis: `${SRC}: bastions at the corners (a heritage site also counts eight projections: corners and side midpoints). The round projection is mapped in OSM wall way 193362241; the radius is read from the mapped vertices and the height is assumed.` })),
    { id: 'c-gate', kind: 'gate', wall: 'c-wall', at: GATE, w: 5, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL, name: 'Entrance gate · schematic opening', unreachableOk: true, unreachableNote: 'the opening lies in the pocket between the mapped entrance wall and the rampart, which the schematic walls close; the true approach (a bridge over the moat, not mapped) is not drawn.',
      basis: `${SRC}: the entrance is on the north-east, with an L-shaped screen wall and a second doorway inside. A 5 m opening is cut on the east face of the rampart where the mapped wall by the entrance stands (${gd.toFixed(0)} m snap); the true doorway position and width are not documented.` },
    { id: 'c-screen', kind: 'wall', path: S.path, thick: 2.5, merlon: false, src: 'osm:way/193362246', ev: 'schematic', conf: 0.15, eras: ALL, unreachableOk: true, unreachableNote: 'a thin schematic wall whose top the nav grid cannot reach; the mapped line is walkable in the plain era.', h: { v: 4, src: 'inferred', note: 'assumed a low screen wall, about half the 8 m curtain' },
      name: 'Entrance screen wall · schematic, 4 m assumed', basis: `${SRC}: an L-shaped screen wall faces visitors on entering and is believed to shield the doorway. The OSM wall way 193362246 by the entrance is read as that screen (an inference); its real height is not given.` },
    ...[['building-26', 'Special Sub Jail', 'c-jail-1'], ['building-35', 'Palakkad Sub Jail', 'c-jail-2']].map(([id, nm, cid]) => ({ id: cid, kind: 'building', poly: h.byId(id).poly, roof: 'flat', src: h.byId(id).src, ev: 'schematic', conf: 0.2, eras: ['today'], h: { v: 5, src: 'inferred', note: 'assumed one storey with parapet' },
      name: `${nm} block · schematic, 5 m assumed`, basis: `${SRC}: a prison set up by the British still functions inside the fort, with a sub-jail among the offices. The block follows the OSM footprint (${h.byId(id).src}); height and form are assumed.` })),
  ];

  // 1766: only the mapped rampart lines carried back
  carryOver(T, '1766', ['outline', 'wall-30', 'wall-33'], { note: 'present mapped lines assumed unchanged since 1766; no earlier plan was found; the screen wall and its date are not documented' });

  T.eras = [
    { id: '1766', year: '1766', label: "Hyder Ali's fort", short: 'Hyder Ali 1766', lens: 'none',
      summary: 'The fort as built in its present form by Hyder Ali of Mysore, finished by 1766: a square stone fort with corner bastions inside a water-filled moat, on the site of an older fort.',
      basis: 'Documented layer: only the mapped rampart lines, carried back (inferred). Constructed layer: written descriptions only.',
      conjecture: 'No plan, survey or early view was read. Wall height and thickness, bastion shape and radius, and the gate position are assumptions or readings of the present map. Not drawn: the moat (not mapped, and not in a 30 m DEM), the second doorway, the stepwell, the armoury on the west, the tank, the mint, and the Hanuman temple, because none has a source position here.',
      sources: [], facts: [`${SRC}: Hyder Ali is said to have rebuilt an older fort in 1766; the site was chosen in 1757 and a French engineer is credited with the design (Onmanorama, secondary).`, `${SRC}: the Kerala Tourism text describes a square fort with bastions at each corner and a surrounding moat; the Onmanorama text says it is of solid rock rather than mud.`] },
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'The site as OpenStreetMap maps it now, on Terrarium terrain: the rampart line, entrance wall and the offices and sub-jail inside. It is an ASI-protected monument.',
      basis: 'OSM ways inside the window; Terrarium DEM. Constructed view: written descriptions only.',
      conjecture: 'Heights are unknown (kerb-high) on the documented layer. Missing: a registered plan, wall heights, the moat outline, the stepwell and temple positions.',
      sources: [], facts: ['Wikipedia "Palakkad Fort" (secondary): the British took the fort in 1790, garrisoned it to the mid-19th century, and it became a taluk office in the early 1900s; Kerala Tourism (secondary) says they remodelled it in European style.'] },
  ];
}
