// Curation for Shahi Qila (Jaunpur Fort), Jaunpur, Uttar Pradesh. Evidence: docs/research/shahi-qila-q7461611-pass.md.
// Tier T1 on the documented layer (OSM outline, one mapped wall circuit, Gomti, terrain); a labelled constructed layer is drawn from written descriptions only.
// The outline is OSM way 203076133 (historic=fort, Q51655970, about 350 x 285 m). OSM way 203076131 is a closed wall line inside it (about 250 x 220 m).
import { levelInlandWaters, carryOver, bastionRing, gateTowers, rectAt } from './_common.mjs';

export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Shahi Qila (Jaunpur Fort), Jaunpur, Uttar Pradesh. Auto-T1 trace with light curation, tier T1; T2 is blocked on a plan.',
  'Base: data/traces/shahi-qila-q7461611.trace.json (OSM ODbL; Terrarium z15, ~30 m SRTM-derived terrain, so scarps are smoothed). The terrain grid is 650 m square and covers the whole fort.',
  'Mapped: the fort outline (OSM way 203076133), a closed wall line inside it (way 203076131), the Gomti (waterway and water body, clipped to the grid), one short waterway, roads. No gate, mosque, hammam or bridge is mapped.',
  'Constructed layer (eras 1362, 1568 and today, tinted): rampart on the mapped wall line, round bastions, the east gate with a tower pair, the Akbari outer gate, the Barbak mosque and its pillar (positions of the last three assumed). Heights are assumptions with their rule stated.',
];

const GR = 320;
const inGrid = (p) => Math.abs(p[0]) < GR && Math.abs(p[1]) < GR;
const clipRuns = (path) => { const runs = []; let cur = []; for (const p of path) { if (inGrid(p)) cur.push(p); else { if (cur.length > 1) runs.push(cur); cur = []; } } if (cur.length > 1) runs.push(cur); return runs; };
// Sutherland-Hodgman clip of a polygon to the square |x|,|y| <= GR
const clipPoly = (poly) => {
  let P = poly;
  const edges = [[(p) => p[0] <= GR, (a, b) => { const t = (GR - a[0]) / (b[0] - a[0]); return [GR, a[1] + t * (b[1] - a[1])]; }], [(p) => p[0] >= -GR, (a, b) => { const t = (-GR - a[0]) / (b[0] - a[0]); return [-GR, a[1] + t * (b[1] - a[1])]; }],
    [(p) => p[1] <= GR, (a, b) => { const t = (GR - a[1]) / (b[1] - a[1]); return [a[0] + t * (b[0] - a[0]), GR]; }], [(p) => p[1] >= -GR, (a, b) => { const t = (-GR - a[1]) / (b[1] - a[1]); return [a[0] + t * (b[0] - a[0]), -GR]; }]];
  for (const [inside, hit] of edges) { const out = []; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length]; if (inside(a)) { out.push(a); if (!inside(b)) out.push(hit(a, b)); } else if (inside(b)) out.push(hit(a, b)); } P = out; if (!P.length) break; }
  return P.map((p) => [+p[0].toFixed(1), +p[1].toFixed(1)]);
};

export default function curate(T, h) {
  const O = h.byId('outline');
  O.name = 'Shahi Qila · fort outline, mapped (OSM way 203076133)';
  const W = h.byId('wall-7');
  W.name = 'Fort wall line · mapped (OSM way 203076131)';
  W.note = 'A closed wall line from OpenStreetMap, inside the fort outline. No height or thickness is mapped.';

  // everything that runs out of the 650 m grid would hang in the air: clip lines and the Gomti water polygon to it
  for (const e of [...T.elements]) {
    if ((e.kind === 'road' || e.kind === 'waterway') && e.path && !e.path.every(inGrid)) {
      const runs = clipRuns(e.path);
      if (!runs.length) { h.remove(e.id); continue; }
      e.path = runs.sort((a, b) => b.length - a.length)[0]; e.note = `${e.note ? e.note + ' ' : ''}Clipped to the terrain grid.`;
    }
    if (e.kind === 'water' && e.poly && !e.poly.every(inGrid)) {
      const c = clipPoly(e.poly);
      if (c.length < 3) { h.remove(e.id); continue; }
      e.poly = c; e.note = `${e.note ? e.note + ' ' : ''}Polygon clipped to the terrain grid.`;
    }
    if (e.poly && !['outline', 'water'].includes(e.kind) && !e.poly.every(inGrid)) h.remove(e.id);
  }
  try { levelInlandWaters(T, h); } catch (e) { console.error('shahi-qila: levelInlandWaters skipped', e.message); }

  const P = W.path; // 10 vertices, closed
  const ALL = ['1362', '1568', 'today'];
  const LATE = ['1568', 'today'];
  const SRC = 'Wikipedia "Shahi Qila, Jaunpur" and the Military History Wiki copy of its description (secondary)';
  const SRC2 = 'Jaunpur district portal / jaunpuronline.in guide (secondary)';
  const GATE = [91.6, 5.0]; // on the east side of the mapped wall (segment (94.2,-29.8)-(88.6,28.1)), 0.6 of the way along
  const AKBARI = [166, 36]; // inside the eastward projection of the mapped outline, east of the east gate
  const MOSQUE = [-60, 38]; // assumed, in the northern part of the enclosure
  const wallPath = [...P, P[0]];

  T.constructed = [
    { id: 'c-wall', kind: 'wall', path: P, closed: true, thick: 4, merlon: true, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL, h: { v: 9, src: 'inferred', note: 'no wall height is given by any source read; 9 m is about two thirds of the 14 m main-gate height the sources do give' },
      name: 'Rampart on the mapped wall line · schematic, 9 m assumed', basis: `${SRC}: an irregular quadrangle of stone walls enclosing raised earthworks, gates, walls and bastions faced with ashlar. The line drawn is the OSM wall way 203076131; wall height and thickness are assumptions.` },
    ...bastionRing({ path: P, spacing: 70, r: 5.5, h: 11, hNote: 'assumed a little above the 9 m rampart', eras: ALL, avoid: [[...GATE, 30]],
      basis: `${SRC}: the walls and bastions are faced with ashlar stone. Number, spacing, shape and size of the bastions are not given; round bastions every 70 m are an assumption, so the ring shows that bastions existed, not where.` }),
    { id: 'c-gate-east', kind: 'gate', wall: 'c-wall', at: GATE, w: 6, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL, name: 'East gate · schematic opening',
      basis: `${SRC}: the main gates face east, the largest inner gate being 14 m high with chambers either side. The opening is cut on the east side of the mapped wall; its exact place along that side is assumed (the outline projects east from about y=11 to y=67, taken as the courtyard of the east gateway).` },
    ...gateTowers({ wallPath, gateAt: GATE, id: 'c-gtower-east', r: 5, h: 14, hNote: 'the sources give the main gate as about 14 m high; the flanking towers are drawn to that height', gap: 10, top: 'chhatri', eras: ALL,
      basis: `${SRC} and ${SRC2}: main gate about 14 m high and 5 m deep with chambers on both sides. Drawn as a tower pair of that height at the assumed east-gate position; the true form of the gate is not documented.` }),
    { id: 'c-akbari-gate', kind: 'building', poly: rectAt(AKBARI, 12, 8, 80), roof: 'flat', merlon: true, arches: true, src: 'inferred', ev: 'schematic', conf: 0.1, eras: LATE, h: { v: 11, src: 'inferred', note: 'the Military History Wiki text gives the outer gate as about 11 m high (the guide page says 11 feet, an apparent mismatch); 11 m is used' },
      name: 'Akbari outer gate (Munim Khan) · schematic, 11 m', basis: `${SRC}: an outer gate added in the 16th century under Akbar, sponsored by the governor Munim Khan in front of the east gateway, shaped like a flanking bastion with niches and blue and yellow tiles. Footprint (12 x 8 m) and place are assumed at the east tip of the mapped outline; tiles are not drawn.`,
      unreachableOk: true, unreachableNote: 'a solid schematic gate block with no passage drawn; look at it from the east.' },
    { id: 'c-mosque', kind: 'building', poly: rectAt(MOSQUE, 39.4, 6.65, 90), roof: 'flat', arches: true, domes: [[MOSQUE[0], MOSQUE[1] - 12, 3], [MOSQUE[0], MOSQUE[1], 3], [MOSQUE[0], MOSQUE[1] + 12, 3]], src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL, h: { v: 7, src: 'inferred', note: 'no height is given; "low" domes on a narrow hall, so 7 m (about two storeys) is assumed' },
      name: 'Barbak mosque (1376) · schematic, position assumed', basis: `${SRC}: a rectangular mosque of about 39.4 x 6.65 m with a triple arch and three low domes, built by Ibrahim Naib Barbak (inscription of 1376 on the pillar beside it). It is not mapped; one secondary page puts it in the northern part of the enclosure, so it is placed there with its long axis north-south (qibla wall west). Dome radius 3 m is an assumption.`,
      unreachableOk: true, unreachableNote: 'a solid schematic hall with no door drawn; look at it from the courtyard side (east).' },
    { id: 'c-pillar', kind: 'tower', at: [MOSQUE[0] + 9, MOSQUE[1]], r: 0.5, h: { v: 12, src: 'inferred', note: 'two secondary pages give the inscribed pillar as about 12 m (about 40 ft)' }, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL,
      name: 'Inscribed pillar beside the mosque · schematic, 12 m', basis: `${SRC2}: a pillar of about 12 m in front of the mosque carries a Persian inscription recording its building in 1376 by Ibrahim Naib Barbak. Drawn as a plain shaft 9 m east of the assumed mosque position.`,
      unreachableOk: true, unreachableNote: 'a solid schematic shaft; look at it from beside.' },
  ];

  // historic eras: only the mapped fort lines, carried back and marked inferred
  carryOver(T, '1362', ['outline', 'wall-7'], { note: 'the present mapped outline and wall line are assumed unchanged since the 1362 founding; no earlier plan was found' });
  carryOver(T, '1568', ['outline', 'wall-7'], { note: 'the present mapped outline and wall line are assumed unchanged since the 1560s; no earlier plan was found' });

  T.eras = [
    { id: '1362', year: '1362', label: "Firuz Shah's fort", short: 'Founding 1362', lens: 'none',
      summary: 'The fort founded in 1362 under Firuz Shah Tughlaq by Ibrahim Naib Barbak on the Gomti, on the mound of the older Kerar Kot; stone walls round an irregular quadrangle, with the main gate facing east and Barbak\'s mosque of 1376.',
      basis: 'Documented layer: only the mapped outline and wall line, carried back (inferred). Constructed layer: written descriptions only.',
      conjecture: 'No plan, survey or early view was read. Wall height, bastion count and shape, the exact east-gate position and the mosque position are assumptions. Not drawn: the west sally port and the hammam (no position), the Kerar Kot predecessor, the later Sharqi palaces, any moat, and the Gomti bridge (1560s).',
      sources: [], facts: [`${SRC}: built 1362 by Ibrahim Naib Barbak for Firuz Shah Tughlaq, re-using material from older Rathore buildings; the Kerar Kot fort stood on the site before.`, `${SRC2}: the mosque pillar's inscription gives 1376 for the mosque.`] },
    { id: '1568', year: 'c. 1568', label: "Akbar's governor's gate", short: 'Akbari gate', lens: 'none',
      summary: 'The fort after Akbar\'s governor Munim Khan added an outer gate and courtyard before the east gateway, in the years the Gomti bridge was built (1560s); the Mughals renovated the fort.',
      basis: 'Documented layer: only the mapped outline and wall line, carried back (inferred). Constructed layer: written descriptions only. The year is from a low-reliability page; the other pages say only "16th century".',
      conjecture: 'The precise year of the Akbari gate (one infobox gives a rebuild in 1576-77) and the form of the courtyard are not documented. The Lodi and later damage is not drawn. Position and footprint of the gate are assumed.',
      sources: [], facts: [`${SRC}: the Akbari gate, shaped like a flanking bastion with blue and yellow tiles and niches, was added under Akbar by the governor Munim Khan; the infobox lists a rebuild in 1576-77.`] },
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'The site as OpenStreetMap maps it now, on Terrarium terrain: the outline, one wall circuit and the Gomti. The sources say most of the original structures are buried or ruined, with the east gate and some arches surviving.',
      basis: 'OSM ways and relations inside the window; Terrarium DEM. Constructed view: written descriptions only.',
      conjecture: 'Heights are unknown (kerb-high) on the documented layer. Missing: a plan with gate, mosque, hammam and bridge positions; wall heights; the surviving extent of the walls.',
      sources: [], facts: [`${SRC}: the fort is owned by the Government of India and open to the public; little has survived inside, where a mosque and a Turkish-style bath (hammam) remain the prominent structures.`] },
  ];
}
