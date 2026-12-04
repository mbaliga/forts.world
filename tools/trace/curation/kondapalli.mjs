// Curation for Kondapalli Fort (Kondapalli, NTR district), Andhra Pradesh. Evidence: docs/research/kondapalli-pass.md.
// Tier T1 on the documented layer (OSM fort outline, six unnamed mapped buildings, terrain); no plan was found, so no T2.
// The outline is OSM way 1234479694 (historic=fort, Q6428950, roughly 160 x 175 m). It is a mapped fort boundary, not a surveyed wall.
import { levelInlandWaters, bastionRing, gateTowers, rectAt, carryOver } from './_common.mjs';

export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Kondapalli Fort (NTR district), Andhra Pradesh. Auto-T1 trace with light curation, tier T1 (outline-only); T2 is blocked on a plan.',
  'Base: data/traces/kondapalli.trace.json (OSM ODbL; Terrarium z15, ~30 m SRTM-derived terrain, so scarps are smoothed). The terrain grid is 480 m wide and covers the fort and its approach only, not the whole 24 km hill range.',
  'Mapped: the fort outline (OSM way 1234479694, Q6428950) and six small unnamed buildings (OSM ways 1243685859-63, 1323283538), five of them just outside the outline on the SW approach and NE side. Named Kondapalli Fort Road ways are kept as mapped lines.',
  'Constructed layer (eras 1360, 1766, today; tinted): rampart on the mapped outline, round bastions, the Dargah Darwaza (main gate) with a tower pair at the nearest outline point to the mapped road end, and the Tanisha Mahal palace block at the far (NE) end. Heights are assumptions with their rule stated.',
];

const snap = (poly, p) => { let best = [1e9, p]; for (let j = 0; j < poly.length; j++) { const a = poly[j], b = poly[(j + 1) % poly.length], dx = b[0] - a[0], dy = b[1] - a[1], l2 = dx * dx + dy * dy || 1, u = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / l2)), q = [a[0] + u * dx, a[1] + u * dy], d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (d < best[0]) best = [d, q]; } return best; };

export default function curate(T, h) {
  const O = h.byId('outline');
  O.name = 'Fort outline · mapped (OSM way 1234479694)';
  try { levelInlandWaters(T, h); } catch (e) { console.error('kondapalli: levelInlandWaters skipped', e.message); }

  // the main road reaches the fort from the SW; its mapped end is the best map tie for the entrance
  const road = T.elements.find((e) => e.id === 'road-4');
  const end = road.path[road.path.length - 1];
  const [gd, gq] = snap(O.poly, end);
  const GATE = [+gq[0].toFixed(1), +gq[1].toFixed(1)];
  const PAL = [38, 72]; // far (NE) end of the outline, away from the SW road end

  const ALL = ['1360', '1766', 'today'];
  const LATER = ['1766', 'today'];
  const WP = 'Wikipedia "Kondapalli Fort"';
  const T1G = 'Wikipedia "Kondapalli Fort" and Incredible India "Kondapalli Fort"';
  T.constructed = [
    { id: 'c-wall', kind: 'wall', path: O.poly, closed: true, thick: 3, merlon: true, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL, h: { v: 6, src: 'inferred', note: 'no wall height is given; 6 m assumed, a little above the 4.6 m Dargah Darwaza opening that Wikipedia gives, as a plain stone curtain' },
      name: 'Rampart on the mapped outline · schematic, 6 m assumed', basis: `${WP}: granite and lime-mortar walls with towers and battlements. No wall line is mapped, so the rampart follows the OSM fort outline, which is a boundary and not a survey; thickness is also assumed.` },
    ...bastionRing({ path: O.poly, spacing: 50, r: 4, h: 8, hNote: 'assumed 2 m above the 6 m schematic rampart', angular: false, eras: ALL, avoid: [[GATE[0], GATE[1], 20]],
      basis: `${WP}: the walls have towers and battlements. Number, spacing and shape are not documented; evenly spaced round towers are a schematic reading only.` }),
    { id: 'c-gate-dargah', kind: 'gate', wall: 'c-wall', at: GATE, w: 3.7, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL, name: 'Dargah Darwaza (main gate) · schematic opening 3.7 m',
      basis: `${WP}: the main gate, Dargah Darwaza, is cut from one granite block, about 3.7 m wide and 4.6 m high. Its place here is the outline point nearest the end of the mapped Kondapalli Fort Road (OSM way 835480607, ${gd.toFixed(0)} m away); the true position is not documented.` },
    ...gateTowers({ wallPath: [...O.poly, O.poly[0]], gateAt: GATE, id: 'c-gtower-dargah', r: 3.5, h: 8, hNote: 'assumed to match the schematic bastions; the sources give no tower heights', gap: 6, eras: ALL,
      basis: `${T1G}: three successive gates are described, the main one a monolithic granite Dargah Darwaza. The flanking towers are schematic and not described.` }),
    { id: 'c-tanisha-mahal', kind: 'building', poly: rectAt(PAL, 22, 12, 30), roof: 'flat', arches: true, merlon: true, unreachableOk: true, unreachableNote: 'a schematic palace block drawn as one solid mass; its chambers and hall are not modelled.', src: 'inferred', ev: 'schematic', conf: 0.1, eras: LATER,
      h: { v: 8, src: 'inferred', note: 'two storeys (ground chambers and a large upper hall) at about 4 m each; no height is given' },
      name: 'Tanisha Mahal · schematic block, 8 m assumed', basis: `${WP}: the palace stands at the far end of the fort on a crest between two hills, with several ground-floor chambers and a large upper hall; now largely ruined. No OSM feature is named for it, so the block (22 x 12 m, assumed) is put in the far NE end of the outline, which is a reading of the text. The date of the palace is not stated in the sources read, so it is drawn only from 1766.` },
  ];

  // historic eras carry back only the mapped outline (inferred); mapped buildings and roads are modern or undated
  T.diffs ||= {};
  carryOver(T, '1360', ['outline'], { note: 'the present mapped outline assumed unchanged since the fort was built; no earlier plan was found' });
  carryOver(T, '1766', ['outline'], { note: 'the present mapped outline assumed unchanged since 1766; no earlier plan was found' });

  T.eras = [
    { id: '1360', year: 'c. 1360', label: 'Reddi fort', short: 'Reddi', lens: 'none',
      summary: 'The hill fort built in the 14th century, attributed to Anna Vema Reddy (1360) or Prolaya Vema Reddy, of granite and lime mortar with towers and battlements and three successive gates.',
      basis: 'Documented layer: only the mapped outline, carried back (inferred). Constructed layer: written descriptions only.',
      conjecture: 'No plan or early view was read. Wall line, heights, tower count and gate position are assumptions. Not drawn: the second and third gates, Golconda Darwaza, the reservoir and granary, the Tanisha Mahal (undated), because none has a source position here.',
      sources: [], facts: [`${WP}: two accounts, 14th century by Prolaya Vema Reddy, or 1360 by Anna Vema Reddy who took the place from the Mudigonda Chalukyas; built of granite and lime mortar.`] },
    { id: '1766', year: '1766', label: 'British storming', short: '1766', lens: 'none',
      summary: 'After rule by the Reddis, Gajapatis, Bahmanis, Golconda, Vijayanagara, Mughals and the Nizam, the fort was stormed by the British under General Caillaud in 1766 and later served as a military school and barrack.',
      basis: 'Documented layer: only the mapped outline, carried back (inferred). Constructed layer: written descriptions only.',
      conjecture: 'The English barrack (eight rooms and an annex), the cemetery and the jail are described but have no source position, so they are not drawn. Wall and palace form and heights are assumptions.',
      sources: [], facts: [`${WP}: the British stormed the fort in 1766 under General Caillaud; Golconda had taken it in 1531.`, 'Live History India "The King-sized Fort of Kondapalli": the British set up a garrison in 1767 and ran a military school there until 1859.'] },
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'The fort as OpenStreetMap maps it now on Terrarium terrain: the outline, six small mapped buildings and the access roads. It is a state-run heritage site with restored walls, a museum and a light show.',
      basis: 'OSM ways inside the window; Terrarium DEM. Constructed view: written descriptions only.',
      conjecture: 'Heights are unknown (kerb-high) on the documented layer. Missing: a plan with the wall circuit, three gates, Tanisha Mahal, reservoir and granary; wall heights; the true extent of the 24 km hill range around the fort.',
      sources: [], facts: [`${WP}: the fort is controlled by the Government of Andhra Pradesh; the Archaeological Department has restored walls, the Jail Khana, the Koneru pond and a museum; a projection show began in 2019.`] },
  ];
}
