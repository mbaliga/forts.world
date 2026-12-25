// Curation for Sheikhupura Fort (Sheikhupura, Punjab, Pakistan). Evidence and conflicts: docs/research/sheikhupura-fort-pass.md.
// Tier T1 on the documented layer (OSM wall lines and two mapped corner bastions, terrain); a labelled constructed layer is drawn from written descriptions only.
import { carryOver, levelInlandWaters, sampleAlong, pathLength } from './_common.mjs';

export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Sheikhupura Fort (Punjab, Pakistan). Auto-T1 trace with light curation, tier T1 (OSM-mapped; no plan or survey was read, so T2 is blocked).',
  'Base: data/traces/sheikhupura-fort-q18357797.trace.json (OSM ODbL; Terrarium z15, ~30 m terrain).',
  'Wall lines are OSM ways 1550493186, 1550493188, 1550493190; two corner bastions are mapped (ways 1550493184, 1550493185). The south side is not mapped.',
  'Constructed layer (eras 1607 and today, tinted): rampart 11.5 m (the written average), closing south side and corner links assumed, four corner and five semicircular bastions, east main gate at an assumed position.',
];

export default function curate(T, h) {
  const W = [['wall-29', 1550493186, 'north'], ['wall-30', 1550493188, 'west'], ['wall-31', 1550493190, 'east']];
  for (const [id, way, side] of W) h.byId(id).name = `Fort wall line (${side}) · mapped (OSM way ${way}), height unknown`;
  h.byId('wall-27').name = 'Corner bastion · mapped (OSM way 1550493184), height unknown';
  h.byId('wall-28').name = 'Corner bastion · mapped (OSM way 1550493185), height unknown';
  try { levelInlandWaters(T, h); } catch (e) { console.error('sheikhupura: levelInlandWaters skipped', e.message); }

  const ALL = ['1607', 'today'];
  const SRC = 'Wikipedia "Sheikhupura Fort", ancient-history-sites "Sheikhupura Fort" (restates Wikipedia) and Dawn 2014 "The crumbling glory of Sheikhupura Fort"';
  const north = h.byId('wall-29').path, west = h.byId('wall-30').path, east = h.byId('wall-31').path;
  const NW = north[0], NE = north[north.length - 1], SW = west[0], SE = east[east.length - 1];
  const HN = { v: 11.5, src: 'inferred', note: 'assumed from the written average wall height 11.5 m (range 11.12 to 12.4 m, Wikipedia); a secondary-source figure for the surviving walls, applied uniformly, not measured here' };
  const lens = W.map(([id]) => pathLength(h.byId(id).path));
  const mk = (id, path, i, way, name, basis, src) => ({ id, kind: 'wall', path, closed: false, thick: 4, merlon: true, src, ev: 'schematic', conf: 0.2, eras: ALL, h: HN, name, basis });
  T.constructed = [
    ...W.map(([id, way, side], i) => mk(`c-wall-${side}`, h.byId(id).path, i, way, `Fort rampart, ${side} side · schematic, 11.5 m assumed`,
      `${SRC}: roughly square, 128 m by 115.5 m, walls averaging 11.5 m high. Drawn on the mapped line (OSM way ${way}, ${Math.round(lens[i])} m); the line is a map trace, not a survey.`, `osm:way/${way}`)),
    mk('c-wall-south', [SE, SW], 0, 0, 'Fort rampart, south side · schematic closing line, 11.5 m assumed',
      `${SRC}: a square fort of 128 m by 115.5 m. The south side is not mapped in OSM; it is drawn as a straight line between the ends of the east and west lines, an assumption closing the written square.`, 'inferred'),
    mk('c-wall-ne', [NE, east[0]], 0, 0, 'Rampart link, north-east corner · schematic, 11.5 m assumed', `${SRC}: closed square circuit; a ~5 m gap between mapped lines at the corner bastion is bridged in a straight line (assumed).`, 'inferred'),
    mk('c-wall-nw', [west[west.length - 1], NW], 0, 0, 'Rampart link, north-west corner · schematic, 11.5 m assumed', `${SRC}: closed square circuit; a ~5 m gap between mapped lines at the corner bastion is bridged in a straight line (assumed).`, 'inferred'),
  ];
  // four octagonal corner bastions (written); drawn round, at the mapped corner bastions (N) and the line ends (S)
  const corners = [['NE', [37.9, -82]], ['NW', [-75.5, -71.7]], ['SE', SE], ['SW', SW]];
  const cb = (hh) => ({ v: hh, src: 'inferred', note: 'assumed a little above the 11.5 m written wall average; no source gives a bastion height' });
  corners.forEach(([n, at], i) => T.constructed.push({ id: `c-corner-${n.toLowerCase()}`, kind: 'bastion', at, r: 5.5, merlon: true, src: i < 2 ? (i ? 'osm:way/1550493185' : 'osm:way/1550493184') : 'inferred', ev: 'schematic', conf: i < 2 ? 0.3 : 0.15, eras: ALL, h: cb(13),
    name: `Corner bastion ${n} · schematic, round (written octagonal), 13 m assumed`,
    basis: `${SRC}: four octagonal bastions, one at each corner. ${i < 2 ? 'Placed on the mapped corner structure.' : 'This corner is not mapped; placed at the end of the mapped line (assumed).'} Drawn round: the octagonal shape is not modelled.` }));
  // five semicircular bastions "within the walls": positions not documented, spread evenly on the ring, away from the corners
  const ring = [...north, ...east, ...west];
  const ringLen = pathLength(ring);
  // five evenly spaced positions on the ring, offset 0.3 of a step so none falls on a corner or the gate (positions are not evidence)
  const spacing = Math.round(ringLen / 5);
  const semi = sampleAlong(ring, spacing, { closed: true, start: 0.3 }).map((s, i) => ({ id: `c-semi-${i + 1}`, kind: 'bastion', at: s.at, r: 4, merlon: true, src: 'inferred', ev: 'schematic', conf: 0.15, eras: ALL,
    h: { v: 12.5, src: 'inferred', note: 'assumed a little above the 11.5 m written wall average; no source gives a bastion height' },
    name: `Semicircular bastion ${i + 1} (drawn round) · schematic, 12.5 m assumed`,
    basis: `${SRC}: five further semicircular bastions within the walls. Their positions are not written; they are spread evenly on the ring (spacing about ${spacing} m), clear of the corner bastions and the gate. The positions are not evidence.` }));
  T.constructed.push(...semi);
  // main gate: eastern side, position along the east wall assumed at its middle
  const gAt = [44.9, -3.6];
  T.constructed.push({ id: 'c-gate-east', kind: 'gate', wall: 'c-wall-east', at: gAt, w: 5, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL, name: 'Main gate, east side · schematic opening',
    basis: `${SRC}: the main gate is on the eastern side (Dawn: the main entrance facade is the only surviving Mughal-era architecture). The 5 m opening is placed at the middle of the mapped east line; its true position is not documented.` });
  console.error(`sheikhupura: ${semi.length} semicircular bastions drawn of 5 written; ring ${Math.round(ringLen)} m`);

  const keep = [...W.map(([id]) => id), 'wall-27', 'wall-28'];
  carryOver(T, '1607', keep, { note: 'the present mapped wall lines are assumed to follow the fort of about 1607; the Sikh-era alterations are not separable and no plan was read' });

  T.eras = [
    { id: '1607', year: '1607', label: 'Fort attributed to Jahangir', short: '1607', lens: 'none',
      summary: 'The square fort traditionally attributed to Jahangir (entrusted to Sikander Muin about 1607), shown as the mapped lines carried back with a schematic rampart, nine bastions and the east gate.',
      basis: `${SRC}: attributed to Jahangir, built about 1607 (Dawn: no conclusive evidence); 128 m by 115.5 m; walls average 11.5 m; four octagonal corner bastions and five semicircular bastions; main gate on the east. Greatly altered in the Sikh era (after 1808).`,
      conjecture: `Constructed view: rampart (11.5 m, written average) on three mapped lines (${Math.round(lens.reduce((a, b) => a + b, 0))} m) plus assumed south closing line and corner links, four corner bastions (drawn round), ${semi.length} semicircular bastions at assumed spacing and the east gate at an assumed position. Not drawn: the Sikh-era havelis (Datar Kaur's six-storey haveli, no positions), wall thickness, material and moat (none stated), and any secondary gates. Sources conflict on who took the fort in 1808 (Kharak Singh vs Ranjit Singh's forces) and the Mughal date rests on tradition.`,
      sources: [], facts: [`${SRC}: 128 m by 115.5 m; wall height average 11.5 m (11.12 to 12.4 m).`] },
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'The fort as OpenStreetMap maps it now on Terrarium terrain: three wall lines, two corner bastions and the surroundings.',
      basis: 'OSM ways inside the window; Terrarium DEM.',
      conjecture: 'Heights are unknown (kerb-high) on the documented layer. Missing: a plan, the south side, gate and bastion positions, wall thickness and the havelis.',
      sources: [], facts: [] },
  ];
}
