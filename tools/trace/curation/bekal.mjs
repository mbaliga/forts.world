// Curation for Bekal Fort (Kasaragod), Kerala. Evidence: docs/research/bekal-pass.md.
// Tier T1 on the documented layer (OSM outline, mapped tower footprint, coast, terrain); a labelled constructed layer is drawn from written descriptions only.
// The outline is OSM way 670422415 (historic=fort, Q3519346): a fort-area boundary, not a surveyed wall line.
import { levelInlandWaters, carryOver, bastionRing, gateTowers } from './_common.mjs';

export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Bekal Fort (Kasaragod), Kerala. Auto-T1 trace with light curation, tier T1 (outline-only); T2 is blocked on a plan (the ASI inventory plan is not registered).',
  'Base: data/traces/bekal.trace.json (OSM ODbL; Terrarium z15, ~30 m SRTM-derived terrain, so the headland cliffs are smoothed).',
  'The outline is OSM way 670422415 (tagged historic=fort, Q3519346); no wall line is mapped except a short fragment. The mapped observation-tower footprint (way 670422414) and the Bekal Fort Road end at the north are kept.',
  'Constructed layer (eras 1650, 1790 and today, tinted): rampart on the outline, 15 round bastions, one gate with a tower pair where the mapped road meets the outline, and the observation tower. Heights are assumptions with their rule stated.',
];

export default function curate(T, h) {
  const O = h.byId('outline');
  O.name = 'Fort outline · mapped (OSM way 670422415)';
  try { levelInlandWaters(T, h); } catch (e) { console.error('bekal: levelInlandWaters skipped', e.message); }
  const tw = h.byId('building-8'); if (tw) tw.name = 'Observation tower footprint · mapped (OSM way 670422414)';

  // main entrance: end of the mapped Bekal Fort Road, snapped to the nearest outline point
  const road = T.elements.find((e) => e.id === 'road-1');
  const end = road.path[road.path.length - 1];
  let best = [1e9, end];
  for (let j = 0; j < O.poly.length; j++) { const a = O.poly[j], b = O.poly[(j + 1) % O.poly.length], dx = b[0] - a[0], dy = b[1] - a[1], l2 = dx * dx + dy * dy || 1, u = Math.max(0, Math.min(1, ((end[0] - a[0]) * dx + (end[1] - a[1]) * dy) / l2)), q = [a[0] + u * dx, a[1] + u * dy], d = Math.hypot(end[0] - q[0], end[1] - q[1]); if (d < best[0]) best = [d, q]; }
  const GATE = [+best[1][0].toFixed(1), +best[1][1].toFixed(1)];

  const A1 = ['1650', '1790', 'today'];
  const SRC = 'Wikipedia "Bekal Fort", Outlook Traveller "Journey Through Time: All About The Bekal Fort In Kerala" and the Anantam IAS Bekal Fort article (secondary)';
  const tp = tw && tw.poly;
  T.constructed = [
    { id: 'c-wall', kind: 'wall', path: O.poly, closed: true, thick: 5, merlon: true, src: 'inferred', ev: 'schematic', conf: 0.1, eras: A1,
      h: { v: 12, src: 'inferred', note: 'a laterite wall about 12 m high per the Anantam IAS article (secondary, no survey cited); applied all round although the sea face may differ' },
      name: 'Rampart on the mapped outline · schematic, 12 m', basis: `${SRC}: the sources describe two lines of laterite walls, loopholes at several heights against ships, and a ditch on the land side. Only one line is drawn, on the OSM outline, which is a site boundary and not a surveyed wall.` },
    ...bastionRing({ path: O.poly, spacing: 1777 / 15, r: 7, h: 14, hNote: 'assumed 2 m above the 12 m wall; no bastion height is given', eras: A1, avoid: [[GATE[0], GATE[1], 30]],
      basis: `${SRC}: Outlook Traveller counts 15 bastions of varying shapes. Their positions are not documented: they are spaced evenly round the outline (about 118 m) and drawn round.` }),
    { id: 'c-gate-main', kind: 'gate', wall: 'c-wall', at: GATE, w: 5, src: 'inferred', ev: 'schematic', conf: 0.1, eras: A1,
      name: 'Main gate · schematic opening', basis: `${SRC}: a main gate with a zigzag approach and trench. A 5 m opening is cut where the mapped Bekal Fort Road (OSM) meets the outline; the Anantam article calls the gate east-facing, which this north position does not match, and the zigzag is not drawn.` },
    ...gateTowers({ wallPath: [...O.poly, O.poly[0]], gateAt: GATE, id: 'c-gtower', r: 5, h: 15, hNote: 'assumed 3 m above the 12 m wall; the sources say the gate is protected by bastions but give no height', gap: 10, eras: A1,
      basis: `${SRC}: the main gate is protected by bastions. This pair stands either side of the schematic opening at the end of the mapped road, a guess at the gate flanks.` }),
    ...(tp ? [{ id: 'c-tower', kind: 'building', poly: tp, roof: 'flat', merlon: true, unreachableOk: true, unreachableNote: 'a solid schematic mass with no ramp drawn; look at it from beside.', src: 'osm:way/670422414', ev: 'schematic', conf: 0.25, eras: ['1790', 'today'],
      h: { v: 12, src: 'inferred', note: 'no height is given; 12 m assumed, level with the rampart, for a tower the sources say gives sea and town views' },
      name: 'Observation tower · schematic, 12 m assumed', basis: `${SRC}: Wikipedia credits the central observation tower, reached by steps (Anantam: a wide ramp), to Tipu Sultan. The footprint is the OSM tower way 670422414; the ramp is not drawn.` }] : []),
  ];

  T.diffs ||= {};
  const keepSea = T.elements.filter((e) => ['coastline', 'water'].includes(e.kind) && e.id !== 'water-44').map((e) => e.id);
  carryOver(T, '1650', ['outline', ...keepSea], { note: 'the present mapped outline and coast assumed unchanged since the 1650 completion; no earlier plan was found' });
  carryOver(T, '1790', ['outline', ...keepSea, ...(tw ? ['building-8'] : [])], { note: 'the present mapped outline, coast and tower footprint carried back to the Mysore period; no dated plan was found' });

  T.eras = [
    { id: '1650', year: '1650', label: 'Keladi fort', short: 'Keladi 1650', lens: 'none',
      summary: 'The fort as the sources say the Keladi Nayakas completed it in 1650: laterite walls, 15 bastions, a zigzag main entrance and a land-side ditch, with the sea on most sides.',
      basis: 'Documented layer: only the mapped outline and coast, carried back (inferred). Constructed layer: written descriptions only.',
      conjecture: 'No plan or early view was read. Wall line, heights, bastion positions and the gate position are assumptions. Not drawn: the second wall line, zigzag entrance, ditch, tank, magazine, tunnels and excavated temple complex, because none has a source position.',
      sources: [], facts: [`${SRC}: begun by Hiriya Venkatappa Nayaka and completed in 1650 by Shivappa Nayaka of Keladi (the Anantam article calls 1650 a convenient round date); about 40 acres.`] },
    { id: '1790', year: 'c. 1763-99', label: 'Mysore period', short: 'Mysore', lens: 'none',
      summary: 'After Hyder Ali took Bekal in 1763 it was a Mysore military station under Tipu Sultan, who is credited with the observation tower, water tank and magazine.',
      basis: 'Documented layer: mapped outline, coast and tower footprint, carried back (inferred). Constructed layer: written descriptions only.',
      conjecture: 'The date of the tower is not given beyond the Tipu Sultan attribution, so the whole period is drawn. The tank and magazine are named but not placed. Walls and bastions are the same assumptions as in 1650.',
      sources: [], facts: [`${SRC}: Hyder Ali took Bekal in 1763; the Treaty of Seringapatam (1792) left it with Tipu; it passed to the East India Company in 1799.`] },
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'The site as OpenStreetMap maps it now, on Terrarium terrain, with the mapped tower footprint. An ASI-protected monument and tourist site.',
      basis: 'OSM ways and relations inside the window; Terrarium DEM. Constructed view: written descriptions only.',
      conjecture: 'Heights are unknown (kerb-high) on the documented layer. Missing: a registered plan with the wall circuit, gates, tank, magazine and tunnels; wall heights; the ASI excavation layout.',
      sources: [], facts: [`${SRC}: excavated 1997-98 to 2000-01 (a temple complex was found); declared a special tourism area in 1992.`] },
  ];
}
