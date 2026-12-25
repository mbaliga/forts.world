// Curation for Parenda (Paranda) Fort, Dharashiv (Osmanabad) district, Maharashtra. Evidence: docs/research/parenda-pass.md.
// Tier T1 (outline-only): OSM fort outline, the mapped moat way and roads; no plan was found. A tinted constructed layer is drawn from written descriptions only.
import { levelInlandWaters, bastionRing, gateTowers } from './_common.mjs';

export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Parenda (Paranda) Fort, Dharashiv district, Maharashtra. Auto-T1 trace with light curation, tier T1 (outline-only); T2 is blocked on a plan.',
  'Base: data/traces/parenda.trace.json (OSM ODbL; Terrarium z15 terrain). The outline is OSM way 261196799 (about 222 x 173 m); the moat is OSM way 261196791 (its outer edge, drawn as a ring).',
  'Constructed layer (era 1450 and today, tinted): rampart on the mapped outline, 26 rounded bastions, one north gate with a tower pair, the moat ring. Heights are assumptions with their rule stated.',
];

export default function curate(T, h) {
  const O = h.byId('outline');
  O.name = 'Fort outline · mapped (OSM way 261196799)';

  // The mapped moat way is the outer edge of the ditch; as a filled polygon it would flood the fort. Draw it as a ring of assumed width inside that edge.
  const W = T.elements.find((e) => e.kind === 'water');
  if (W) {
    W.name = 'Moat · mapped outer edge (OSM way 261196791), ring width assumed';
    W.waterRing = true; W.path = W.poly; W.width = 22; W.gap = 0;
    W.note = 'OSM maps the outer edge of the moat; the ring width (22 m, inward of the edge) is assumed, not mapped.';
    try { levelInlandWaters(T, h); } catch (e) { console.error('parenda: levelInlandWaters skipped', e.message); }
  }

  // north gate: sources say the only entrance to the main fort faces north; the x position is taken where the mapped road vertex north of the fort projects on the outline (a guess)
  const N = O.poly.filter((p) => p[1] > 70).sort((a, b) => Math.abs(a[0] + 40) - Math.abs(b[0] + 40))[0];
  const GATE = [N[0], N[1]];

  const ALL = ['1450', 'today'];
  const SRC = 'Wikipedia "Paranda Fort", durgbharari.in "PARANDA" and the Dharashiv district page (secondary)';
  T.constructed = [
    { id: 'c-wall', kind: 'wall', path: O.poly, closed: true, thick: 5, merlon: true, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL, h: { v: 12, src: 'inferred', note: 'no rampart height is given; 12 m is two thirds of the 18 m (about 60 ft) the durgbharari page gives for the bastions beside the north gate; the 13 ft (4 m) outer wall of Wikipedia is not drawn' },
      name: 'Rampart on the mapped outline · schematic, 12 m assumed', basis: `${SRC}: a ground fort with double ramparts and a water-filled moat, a parallelogram plan with the north and south walls slightly longer. The inner rampart is drawn on the OSM outline; the outer rampart, glacis and the 50-60 ft gap between ramparts are not drawn.` },
    ...bastionRing({ path: O.poly, spacing: Math.round(O.poly.reduce((s, p, i) => s + Math.hypot(O.poly[(i + 1) % O.poly.length][0] - p[0], O.poly[(i + 1) % O.poly.length][1] - p[1]), 0) / 26), r: 5, h: 18, hNote: 'about 60 ft (18 m), the height the durgbharari page gives for the bastions beside the north gate, applied to all', eras: ALL, avoid: [[GATE[0], GATE[1], 14]],
      basis: `${SRC}: 26 rounded (semi-circular) bastions on the fort, one holding the main north entrance. They are spaced evenly round the mapped outline; real positions were not found.` }),
    { id: 'c-gate-north', kind: 'gate', wall: 'c-wall', at: GATE, w: 5, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL, name: 'North gate · schematic opening',
      basis: `${SRC}: the only entrance to the main fort faces north, reached over a bridge across the moat (a wooden drawbridge in the district page). A 5 m opening is cut on the north side at an assumed x; its true position is not documented.` },
    ...gateTowers({ wallPath: [...O.poly, O.poly[0]], gateAt: GATE, id: 'c-gtower-north', r: 5, h: 18, hNote: 'about 60 ft (18 m): the bastions flanking the fourth (north) gate per durgbharari.in; the gate itself is 40-50 ft', top: undefined, gap: 9, eras: ALL,
      basis: `${SRC}: the north gate arch is flanked by bastions about 60 ft high. A tower pair stands either side of the schematic opening.` }),
  ];

  // 1450: the documented layer is only the mapped outline and moat, carried back (the 15th-century attribution to Mahmud Gawan is not firmly dated)
  T.diffs ||= {};
  T.diffs['1450'] = { remove: T.elements.filter((x) => x.id !== 'outline' && x.kind !== 'water').map((x) => x.id), add: [], modify: {
    outline: { ev: 'inferred', conf: 0.3, name: 'Fort outline · carried back, inferred', note: 'the present mapped outline assumed unchanged since the fort was built; no earlier plan was found' },
    ...(W ? { [W.id]: { ev: 'inferred', conf: 0.3, name: 'Moat · carried back, inferred', note: 'the present mapped moat edge assumed unchanged; the moat is described in the written sources' } } : {}) } };

  T.eras = [
    { id: '1450', year: '15th c.', label: 'Bahmani fort (attributed)', short: 'Bahmani', lens: 'none',
      summary: 'A rectangular ground fort ringed by a moat, attributed by the Imperial Gazetteer tradition to Mahmud Gawan, minister of the Bahmani sultans: double ramparts, 26 rounded bastions and a north entrance.',
      basis: 'Documented layer: only the mapped outline and moat, carried back (inferred). Constructed layer: written descriptions only.',
      conjecture: 'No plan, survey or early view was read. The builder and date are disputed (Gawan in the 15th century, or the Nizam Shahi about 1600). Rampart height, bastion positions and the gate position are assumptions. Not drawn: the outer rampart and glacis, the other gates, the mosque (formerly a temple), temples, palace, step-well, cannons and the later Nizam Shahi and Adil Shahi alterations, because none has a mapped position.',
      sources: [], facts: [`${SRC}: attributed to Mahmud Gawan (15th century); the earliest mention is under a Bahmani sultan with a noble named Khan Jahan in command; 26 rounded bastions; moat crossed by a wooden drawbridge.`] },
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'The site as OpenStreetMap maps it now, on Terrarium terrain: the fort outline, the moat edge and the roads around it. The fort is an ASI-owned, state-protected monument open to visitors.',
      basis: 'OSM ways inside the window; Terrarium DEM. Constructed view: written descriptions only.',
      conjecture: 'Heights are unknown (kerb-high) on the documented layer. Missing: a plan with the wall circuit, gates and interior buildings; wall heights; the moat width and its present silting.',
      sources: [], facts: [`${SRC}: the fort passed from the Bahmanis to the Nizam Shahis, then the Adil Shahis and the Mughals, and later the Nizam of Hyderabad; the Mughals besieged it twice under Shah Jahan without success; the moat now holds sewage and acacia.`] },
  ];
}
