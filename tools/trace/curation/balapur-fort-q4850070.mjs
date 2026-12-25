// Curation for Balapur Fort (Akola district, Maharashtra). Evidence: docs/research/balapur-fort-q4850070-pass.md.
// Tier T1 on the documented layer (OSM fort outline, six mapped buildings, roads, terrain); a labelled constructed layer is drawn from written descriptions only.
// The outline is OSM way 1152385083 (Q4850070), about 190 x 240 m. It is a site boundary, not a surveyed wall line.
import { levelInlandWaters, bastionRing, gateTowers, pathLength } from './_common.mjs';

export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Balapur Fort (Akola district), Maharashtra. Auto-T1 trace with light curation, tier T1 (outline-only); T2 is blocked on a plan.',
  'Base: data/traces/balapur-fort-q4850070.trace.json (OSM ODbL; Terrarium z15, ~30 m SRTM-derived terrain, so scarps are smoothed).',
  'The outline is OSM way 1152385083 (Q4850070, about 190 x 240 m); no wall line or gate is mapped. Six mapped buildings inside are kept as mapped footprints; none is identified by a source.',
  'Constructed layer (era 1757 and today, tinted): brick rampart on the mapped outline, ten round bastions (the outer rampart has ten per a written source), one north gate with tower pair where a mapped road ends at the outline. Heights are assumptions with their rule stated.',
];

const snap = (O, p) => { let best = [1e9, p]; for (let j = 0; j < O.poly.length; j++) { const a = O.poly[j], b = O.poly[(j + 1) % O.poly.length], dx = b[0] - a[0], dy = b[1] - a[1], l2 = dx * dx + dy * dy || 1, u = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / l2)), q = [a[0] + u * dx, a[1] + u * dy], d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (d < best[0]) best = [d, q]; } return best; };

export default function curate(T, h) {
  const O = h.byId('outline');
  O.name = 'Fort outline · mapped (OSM way 1152385083)';
  try { levelInlandWaters(T, h); } catch (e) { console.error('balapur-fort: levelInlandWaters skipped', e.message); }

  // the one mapped road that starts on the outline on its north side (OSM way 866168948, starts about 3 m from the outline)
  const road = T.elements.find((e) => e.src === 'osm:way/866168948');
  const [dGate, gq] = road ? snap(O, road.path[0]) : [1e9, null];
  const gate = dGate < 20 ? [+gq[0].toFixed(1), +gq[1].toFixed(1)] : null;

  const ALL = ['1757', 'today'];
  const SRC = 'Akola district website "Balapur Fort" and Durg Bharari "Balapur" (secondary)';
  const nB = 10, spacing = pathLength(O.poly, true) / nB;
  T.constructed = [
    { id: 'c-wall', kind: 'wall', path: O.poly, closed: true, thick: 3, merlon: true, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL,
      h: { v: 8, src: 'inferred', note: 'sources call the walls "very lofty" but give no height (one source gives 6 ft for ramparts and parapets, which is not the wall height); 8 m is an assumed value for a brick fort wall' },
      name: 'Brick rampart on the mapped outline · schematic, 8 m assumed',
      basis: `${SRC}: ramparts and bastions fully of brick, innermost walls 3 m thick (drawn 3 m throughout). No wall line is mapped, so the rampart follows the OSM outline, which is a site boundary and not a survey.` },
    ...bastionRing({ path: O.poly, spacing, r: 6, h: 9, hNote: 'assumed a little above the 8 m rampart', eras: ALL, avoid: gate ? [[gate[0], gate[1], 28]] : [],
      basis: `${SRC}: the outer rampart has 10 bastions (the written source describes the outer fort as a decagon). Round form and even spacing on the mapped outline are a reading of the map, not evidence.` }),
    ...(gate ? [
      { id: 'c-gate-1', kind: 'gate', wall: 'c-wall', at: gate, w: 5, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL, name: 'Main gate (north) · schematic opening', basis: `${SRC}: the main gate faces north, at the top of the fort, with guard porches either side. A 5 m opening is cut where a mapped road (OSM way 866168948) meets the north side of the outline; the true position is not documented.` },
      ...gateTowers({ wallPath: [...O.poly, O.poly[0]], gateAt: gate, id: 'c-gtower-1', r: 4.5, h: 11, hNote: 'assumed taller than the 8 m rampart; the written source gives guard porches, not towers, so these stand for the porches', gap: 9, eras: ALL,
        basis: `${SRC}: a north-facing main gate with a guard porch on each side. Drawn as a pair of low towers; which of the three gateways (one within another) this is is not documented.` }),
    ] : []),
  ];

  // 1757: only the mapped outline is carried back; everything else is the constructed layer
  T.diffs ||= {};
  T.diffs['1757'] = { remove: T.elements.filter((x) => x.id !== 'outline').map((x) => x.id), add: [], modify: { outline: { ev: 'inferred', conf: 0.3, name: 'Fort outline · carried back, inferred', note: 'the present mapped outline assumed unchanged since 1757; no earlier plan was found' } } };

  T.eras = [
    { id: '1757', year: '1757', label: 'Fort completed', short: '1757', lens: 'none',
      summary: 'The brick fort as completed in 1757 by Ismail Khan of Ellichpur, on the high ground between the Mann and Mahisi rivers: lofty brick walls with ten bastions on the outer line and three gateways one inside another.',
      basis: 'Documented layer: only the mapped site outline, carried back (inferred). Constructed layer: written descriptions only.',
      conjecture: 'No plan, survey or early view was read. Wall line, heights and bastion positions are assumptions; the written count of ten outer bastions is used but their form (round) and spacing are not documented. Not drawn: the inner pentagonal fort with five bastions, the three nested gateways beyond one north gate, Gulzar Gate, the mosque, the wells, tanks, bathhouse and temple inside, and the earlier mud fort, because none has a source position here.',
      sources: [], facts: [`${SRC}: construction began 1721 under Azam Shah (another source says 1717) and Ismail Khan, Nawab of Ellichpur, completed it in 1757.`, 'Durg Bharari: a Persian inscription over the main gate gives the completion by Ismail Khan.'] },
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'The site as OpenStreetMap maps it now, on Terrarium terrain, with six mapped buildings inside the outline. Government offices still use parts of the fort.',
      basis: 'OSM ways inside the window; Terrarium DEM. Constructed view: written descriptions only.',
      conjecture: 'Heights are unknown (kerb-high) on the documented layer. Missing: a plan with the wall circuit, gates and the inner fort; wall heights; which mapped building is the British-era office or any listed structure.',
      sources: [], facts: [`${SRC}: the fort is in reasonably good condition and houses government offices; monsoon flooding of the rivers has collapsed part of a rampart.`] },
  ];
}
