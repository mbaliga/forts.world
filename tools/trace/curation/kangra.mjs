// Curation for Kangra Fort (Nagarkot), Himachal Pradesh. Evidence and gaps: docs/research/kangra-pass.md.
// Tier T1 on the documented layer (OSM outline, two mapped castle points, museum, terrain); the constructed layer is drawn from written descriptions only.
// The outline is OSM way 43753708 (about 370 x 290 m); the written sources give a circuit of about 4 km and 463 acres, so the mapped outline is the upper fort only and the lower fort is not mapped.
import { carryOver, levelInlandWaters, bastionRing, gateTowers } from './_common.mjs';

export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Kangra Fort (Nagarkot), Himachal Pradesh. Auto-T1 trace with light curation, tier T1 (outline-only); T2 is blocked on a plan.',
  'Base: data/traces/kangra.trace.json (OSM ODbL; Terrarium z15, ~30 m SRTM-derived terrain, so scarps and the confluence gorges are smoothed).',
  'The outline is OSM way 43753708 (historic=castle, Q6362859); no wall line is mapped. Two OSM castle points, the Kangra Fort Museum and a building way named "kagra fort" are kept as mapped.',
  'Constructed layer (eras 1620, 1809, today; tinted): rampart on the mapped outline, round bastions spaced from the written count of 23 on a 4 km circuit, the Sikh-period Ranjit Singh Gate where a mapped footway meets the outline. Heights are assumptions with their rule stated.',
];

const GRID = 330;
const inGrid = (p) => Math.abs(p[0]) <= GRID && Math.abs(p[1]) <= GRID;
const snap = (O, p) => { let best = [1e9, p]; for (let j = 0; j < O.length; j++) { const a = O[j], b = O[(j + 1) % O.length], dx = b[0] - a[0], dy = b[1] - a[1], l2 = dx * dx + dy * dy || 1, u = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / l2)), q = [a[0] + u * dx, a[1] + u * dy], d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (d < best[0]) best = [d, q]; } return best; };

export default function curate(T, h) {
  const O = h.byId('outline');
  O.name = 'Fort outline · mapped (OSM way 43753708)';

  // Elements beyond the 340 m terrain grid hang in the air: whole-outside ones are dropped, partly-outside roads/waterways are cut at the grid edge.
  const dropped = [];
  for (const e of [...T.elements]) {
    const pts = e.path || e.poly; if (!pts) continue;
    const inside = pts.filter(inGrid);
    if (inside.length === pts.length) continue;
    if (inside.length < 2 || e.kind === 'water' || e.kind === 'building') { h.remove(e.id); dropped.push(e.id); continue; }
    e.path = inside; e.note = `${e.note ? e.note + ' ' : ''}Cut at the edge of the terrain grid.`;
  }
  try { levelInlandWaters(T, h); } catch (e) { /* no inland water kept */ }

  // Ranjit Singh Gate: the entrance gate (Sikh period). Placed at the outline point nearest the start of the mapped footway road-4, which comes in from the museum side.
  const road = h.byId('road-4');
  const [gd, GQ] = snap(O.poly, road.path[0]);
  // the snap lands on an outline vertex; step 12 m along the following segment so the gate cut sits on a straight run
  const GATE = (() => { let bi = 0, bd = 1e9; O.poly.forEach((q, i) => { const d = Math.hypot(q[0] - GQ[0], q[1] - GQ[1]); if (d < bd) { bd = d; bi = i; } }); const a = O.poly[bi], b = O.poly[(bi + 1) % O.poly.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [+(a[0] + (b[0] - a[0]) * 12 / l).toFixed(1), +(a[1] + (b[1] - a[1]) * 12 / l).toFixed(1)]; })();

  // The mapped outline has a narrow inward slot on its south side (vertices 9-16, about 20-55 m wide). A 5 m wall along both sides would seal the spawn point
  // inside the slot, so the schematic rampart skips it and runs straight across: the wall is a schematic reading of the outline, not a surveyed line.
  const RING = O.poly.filter((_, i) => i < 9 || i > 16);
  const ALL = ['1620', '1809', 'today'], SIKH = ['1809', 'today'];
  const SRC = 'Wikipedia "Kangra Fort" and a Himachal heritage article (secondary)';
  T.constructed = [
    { id: 'c-wall', kind: 'wall', path: RING, closed: true, thick: 5, unreachableOk: true, unreachableNote: 'the rampart is a solid schematic mass with no stair or walkway drawn; its marker sits beside the wall line where the ground is inside the slot the schematic ring skips or beyond the wall.', merlon: true, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL, h: { v: 10, src: 'inferred', note: 'no rampart height is stated; "high ramparts" of black stone (secondary) and passage walls of about 15 ft (4.6 m) at the Andheri gate; 10 m is an assumption' },
      name: 'Rampart on the mapped outline · schematic, 10 m assumed', basis: `${SRC}: the fort is enclosed by high ramparts of massive black stone on a long hill strip between the Banganga and Manjhi, with a 4 km circuit. No wall line is mapped, so the rampart is drawn on the OSM outline, which covers only the upper fort.` },
    ...bastionRing({ path: RING, spacing: 174, r: 6, h: 11, hNote: 'assumed a little above the 10 m rampart', eras: ALL,
      avoid: [[...GATE, 40]],
      basis: `${SRC}: 23 bastions on a 4 km circuit. Spacing is 4000 m / 23 = about 174 m applied to the mapped outline; positions and round shape are assumptions, not evidence.` }),
    { id: 'c-gate-mughal', kind: 'gate', wall: 'c-wall', at: GATE, w: 4, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ['1620'], name: 'Entrance opening on the climb · schematic', basis: `${SRC}: the Mughal-period Ahani, Amiri and Jahangiri gates lie on the long climb from the entrance. Their positions are not documented, so one 4 m opening is cut at the later entrance spot only so that the walls can be entered; no Mughal gate is drawn.` },
    { id: 'c-gate-ranjit-singh', kind: 'gate', wall: 'c-wall', at: GATE, w: 4, src: 'inferred', ev: 'schematic', conf: 0.1, eras: SIKH, name: 'Ranjit Singh Gate · schematic opening', basis: `${SRC}: the entrance gate, built in the Sikh period (an inscription over the entrance, courtyard between two gates). A 4 m opening is cut where the mapped footway (OSM road-4) from the museum side meets the outline, ${gd.toFixed(0)} m from the footway end; the true position is not documented.` },
    ...gateTowers({ wallPath: [...RING, RING[0]], gateAt: GATE, id: 'c-gtower-ranjit', r: 4.5, h: 12, hNote: 'assumed a little above the 10 m rampart', top: 'chhatri', gap: 8, eras: SIKH,
      basis: `${SRC}: Ranjit Singh Gate is the entrance, with a courtyard between two Sikh-period gates. The flanking towers are a schematic device; the secondary sources describe no towers.` }),
  ];

  // Historic eras: only the mapped outline is carried back (inferred).
  carryOver(T, '1620', ['outline'], { note: 'the present mapped outline assumed unchanged since the Mughal capture of 1620; no earlier plan was found' });
  carryOver(T, '1809', ['outline'], { note: 'the present mapped outline assumed unchanged since the Sikh takeover of 1809; no earlier plan was found' });

  T.eras = [
    { id: '1620', year: '1620', label: 'Mughal capture', short: 'Jahangir 1620', lens: 'none',
      summary: 'Jahangir took the Katoch fort in 1620 and visited in 1621; Mughal governors added the Ahani and Amiri gates on the climb and a mosque stood inside. Drawn here: only the rampart and bastions.',
      basis: 'Documented layer: the mapped outline, carried back (inferred). Constructed layer: written descriptions only.',
      conjecture: 'No plan or early view was read. Wall line, heights, bastion count and positions are assumptions. Not drawn: the Ahani, Amiri, Jahangiri, Andheri, Darshani and Mahlon gates, the Lakshmi Narayana, Ambika Devi, Sitala and Jain shrines, the Kapoor Sagar tank, the Shish Mahal and the palace court, because no source gives a position that can be tied to a mapped feature. The lower fort is outside the mapped outline.',
      sources: [], facts: [`${SRC}: Mughal rule 1620-1783; Jahangir annexed Kangra in 1620 and visited in 1621; Ahani and Amiri gates attributed to the first Mughal governor.`] },
    { id: '1809', year: '1809', label: 'Sikh period', short: 'Ranjit Singh 1809', lens: 'none',
      summary: 'Maharaja Ranjit Singh took the fort on 24 August 1809 after the Gurkha siege; the entrance gate and its courtyard date to the Sikh period.',
      basis: 'Documented layer: the mapped outline, carried back (inferred). Constructed layer: written descriptions only.',
      conjecture: 'The gate position is a reading of a mapped footway, not evidence. Everything listed under 1620 as not drawn stays undrawn.',
      sources: [], facts: [`${SRC}: Gurkha siege from 1807; Ranjit Singh took possession in 1809 with 66 villages; British took the fort in 1846 after a siege from mid-April to 28 May.`] },
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'The site as OpenStreetMap maps it now, on Terrarium terrain: the outline, two castle points and the Kangra Fort Museum. The 1905 earthquake wrecked much of the fort, including the Lakshmi Narayana temple.',
      basis: 'OSM ways and nodes inside the window; Terrarium DEM. Constructed view: written descriptions only.',
      conjecture: 'Heights are unknown (kerb-high) on the documented layer. Missing: a plan with the wall circuit, gates and shrines; wall heights; the lower fort outside the mapped outline.',
      sources: [], facts: [`${SRC}: the fort covers about 463 acres with a 4 km circuit; damaged in the Kangra earthquake of 4 April 1905.`] },
  ];
}
