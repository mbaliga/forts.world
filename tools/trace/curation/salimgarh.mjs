// Curation for Salimgarh Fort, Delhi (beside the Red Fort). Evidence: docs/research/salimgarh-pass.md.
// Tier T1 on the documented layer (OSM outline, the mapped closed wall line, mapped buildings and the Yamuna island terrain); a labelled constructed layer is drawn from written descriptions only.
// The outline is OSM way 80431096 and the wall is OSM way 973077710 (closed, follows the outline). No plan or survey was found.
import { levelInlandWaters, bastionRing, gateTowers, carryOver } from './_common.mjs';

export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Salimgarh Fort, Delhi (on the former Yamuna island beside the Red Fort). Auto-T1 trace with light curation, tier T1; T2 is blocked on a plan.',
  'Base: data/traces/salimgarh.trace.json (OSM ODbL; Terrarium z15, ~30 m SRTM-derived terrain, so scarps are smoothed). Elements that hang outside the 647 m terrain grid are dropped; roads and walls are clipped to it.',
  'The outline is OSM way 80431096 and a closed wall line (OSM way 973077710) follows it; both are kept as mapped. Mapped buildings (Salimgarh Jail among them) are kept with no height unless OSM gives levels.',
  'Constructed layer (era 1546 and today, tinted): rampart on the mapped wall line, circular bastions at an assumed spacing, one gate with a tower pair at the single mapped path that meets the wall (the Bahadur Shah Gate position is a guess). Heights are assumptions with their rule stated.',
];

const LIM = 318; // terrain grid half-extent is 323.7 m; keep a margin
const inside = (p) => Math.abs(p[0]) < LIM && Math.abs(p[1]) < LIM;

export default function curate(T, h) {
  // 1. documented layer: drop what hangs outside the grid, clip lines to the longest run inside
  const drop = [];
  for (const e of T.elements) {
    if (e.kind === 'marker') { if (!inside(e.at)) drop.push(e.id); continue; }
    const pts = e.poly || e.path; if (!pts) continue;
    if (e.poly) { if (!pts.every(inside)) drop.push(e.id); continue; }
    let best = [], cur = [];
    for (const p of pts) { if (inside(p)) cur.push(p); else { if (cur.length > best.length) best = cur; cur = []; } }
    if (cur.length > best.length) best = cur;
    if (best.length < 2) drop.push(e.id); else if (best.length < pts.length) { e.path = best; e.note = `${e.note ? e.note + ' ' : ''}Clipped to the terrain grid.`; }
  }
  // the Kashmiri Gate marker is the city gate of Shahjahanabad, not a gate of Salimgarh: label it so
  const kg = T.elements.find((e) => e.id === 'marker-2'); if (kg && !drop.includes('marker-2')) kg.note = 'OSM node for the Kashmiri Gate of the walled city, outside Salimgarh; shown as a landmark only.';
  h.remove(...drop);
  try { levelInlandWaters(T, h); } catch (e) { console.error('salimgarh: levelInlandWaters skipped', e.message); }

  const O = h.byId('outline'); O.name = 'Fort outline · mapped (OSM way 80431096)';
  const W = h.byId('wall-87'); W.name = 'Fort wall line · mapped (OSM way 973077710)';
  const WALL = W.path;

  // 2. constructed layer
  const ALL = ['1546', 'today'];
  const SRC = 'Wikipedia "Salimgarh Fort", Indianetzone and a Vajiram and Ravi summary (secondary)';
  const GATE = [-29, -76]; // the one mapped path (OSM way 80429832) that meets the wall line, on the side that faces the Red Fort
  T.constructed = [
    { id: 'c-wall', kind: 'wall', path: WALL, closed: true, thick: 4, merlon: true, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL, h: { v: 8, src: 'inferred', note: 'no wall height is given in any source read; 8 m is an assumed height for a rubble-masonry curtain on an island, not a measurement' },
      name: 'Rampart on the mapped wall line · schematic, 8 m assumed', basis: `${SRC}: a triangular fort of thick rubble-masonry walls begun in 1546 by Salim Shah Suri. The line follows the mapped closed wall way (OSM 973077710), which is a surveyed-by-volunteers line, not a historic plan.` },
    ...bastionRing({ path: WALL, spacing: 90, r: 6, h: 10, hNote: 'assumed 2 m above the 8 m rampart', eras: ALL, avoid: [[...GATE, 40]],
      basis: `${SRC}: circular bastions strengthen the fort. The number and positions are not given; the regular spacing on the mapped wall line is an assumption, not evidence.` }),
    { id: 'c-gate-1', kind: 'gate', wall: 'c-wall', at: GATE, w: 5, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL, name: 'Bahadur Shah Gate · schematic opening, position assumed',
      basis: `${SRC}: the main gate, faced with red sandstone and called the Bahadur Shah Gate, stands at the head of the arched bridge to the Red Fort. Its exact place is not given; a 5 m opening is cut where the single mapped path (OSM way 80429832) meets the wall on the Red Fort side.` },
    ...gateTowers({ wallPath: [...WALL, WALL[0]], gateAt: GATE, id: 'c-gtower-1', r: 5, h: 12, hNote: 'assumed above the rampart', gap: 10, eras: ALL,
      basis: `${SRC}: the Bahadur Shah Gate is a main entrance; flanking towers are not documented. This pair is a schematic marker of the gate position, and the tower form is an assumption.` }),
  ];

  // 3. eras: 1546 shows only the carried-back wall and outline; today keeps everything mapped
  const keep = ['outline', 'wall-87'];
  carryOver(T, '1546', keep, { note: 'the present mapped outline and wall are assumed to stand for the 1546 fort; no early plan was found' });

  T.eras = [
    { id: '1546', year: '1546', label: 'Salim Shah Suri\'s fort', short: 'Suri 1546', lens: 'none',
      summary: 'Salim Shah Suri (Islam Shah), son of Sher Shah Suri, began a triangular rubble-masonry fort with circular bastions on an island of the Yamuna in 1546. He died in 1555 before it was finished; only the outer walls and a mosque were built in his time.',
      basis: 'Documented layer: the mapped outline and wall, carried back (inferred). Constructed layer: written descriptions only.',
      conjecture: 'Not drawn: the mosque (ruined, no mapped position), the arched bridge to the Red Fort (attributed to Jahangir, or to Farid Khan, or to Bahadur Shah Zafar; later replaced by a railway bridge), Humayun\'s later use as Nurghar, any interior buildings. Wall and bastion heights, bastion count and spacing, the gate position and the gate towers are assumptions.',
      sources: [], facts: [`${SRC}: built 1546; Humayun retook Delhi in 1555 and is said to have renamed it Nurghar.`] },
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'The island fort as OpenStreetMap maps it now, on Terrarium terrain, beside the Red Fort. Aurangzeb used it as a prison; the British held Bahadur Shah Zafar here briefly in 1857 and INA prisoners from 1945 to 1947. The Army handed it to the ASI in 2003 and the Swatantra Senani Smarak museum opened in 1995.',
      basis: 'OSM ways and nodes inside the window; Terrarium DEM. Constructed view: written descriptions only.',
      conjecture: 'Heights are unknown (kerb-high) on the documented layer except where OSM gives building levels. Missing: a plan with the wall circuit, the bastions, the gate and the bridge; wall heights; the mosque position.',
      sources: [], facts: [`${SRC}: prison under Aurangzeb; Bahadur Shah Zafar II briefly detained in 1857; INA prisoners 1945 to 1947; handed to the ASI in 2003; part of the Red Fort Complex World Heritage Site (2007).`] },
  ];
}
