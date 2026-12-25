// Curation for Bangarh (Kotivarsha / Devikot / Devkot), Gangarampur, Dakshin Dinajpur, West Bengal. Evidence: docs/research/bangarh-q5267600-pass.md.
// Tier T1 on the documented layer (OSM outline "Devkot", two mapped ponds, modern roads and buildings, terrain); a labelled constructed layer is drawn from written descriptions only.
// The outline is OSM way 390965522 (historic=archaeological_site, name Devkot, about 570 x 460 m): the mapped citadel mound, not a surveyed rampart line.
import { carryOver, levelInlandWaters } from './_common.mjs';

export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Bangarh (Kotivarsha / Devikot / Devkot), Gangarampur, Dakshin Dinajpur, West Bengal. Auto-T1 trace with light curation, tier T1 (outline-only); T2 is blocked on a plan.',
  'Base: data/traces/bangarh-q5267600.trace.json (OSM ODbL; Terrarium z15, ~30 m SRTM-derived terrain, so mound relief is smoothed).',
  'The outline is OSM way 390965522 (archaeological_site "Devkot", about 570 x 460 m, matching the 549 x 457 m citadel quadrangle in written sources); no rampart line is mapped. Waterways and zones that leave the +-440 m terrain grid are dropped, roads clipped to it.',
  'Constructed layer (era Pala, tinted): brick rampart on the mapped outline, three circular bastions on the west and north-west (Goswami trenches 8 and 9), an east gate. Heights are assumptions with their rule stated.',
];

const GR = 436;
const inGrid = (p) => Math.abs(p[0]) < GR && Math.abs(p[1]) < GR;
const clipRuns = (path) => { const runs = []; let cur = []; for (const p of path) { if (inGrid(p)) cur.push(p); else { if (cur.length > 1) runs.push(cur); cur = []; } } if (cur.length > 1) runs.push(cur); return runs; };
const lerp = (a, b, t) => [+(a[0] + (b[0] - a[0]) * t).toFixed(1), +(a[1] + (b[1] - a[1]) * t).toFixed(1)];

export default function curate(T, h) {
  const O = h.byId('outline');
  O.name = 'Citadel mound outline "Devkot" · mapped (OSM way 390965522)';
  // identity check: origin, ledger coordinates and the outline name all point at the Devkot / Bangarh citadel
  h.remove('waterway-1', 'waterway-3'); // Punarbhaba and Brohmani lie far outside the 880 m grid and would hang in the air
  for (const e of [...T.elements]) {
    if (e.kind === 'road' && e.path && !e.path.every(inGrid)) {
      const runs = clipRuns(e.path);
      if (!runs.length) { h.remove(e.id); continue; }
      e.path = runs.sort((a, b) => b.length - a.length)[0]; e.note = `${e.note ? e.note + ' ' : ''}Clipped to the terrain grid.`;
    } else if (e.poly && e.kind !== 'outline' && !e.poly.every(inGrid)) h.remove(e.id);
  }
  try { levelInlandWaters(T, h); } catch (err) { console.error('bangarh: levelInlandWaters skipped', err.message); }

  const P = O.poly; // 13 vertices
  const ALL = ['pala'];
  const SRC = 'K. G. Goswami, Excavations at Bangarh 1938-41 (Asutosh Museum Memoir 1, 1948), via the NBU repository copy, with Wikipedia "Bangarh"';
  const wallPath = [...P, P[0]];
  const GATE = lerp(P[8], P[9], 0.5); // east face
  const BAST = [
    { id: 'c-bastion-w1', at: lerp(P[2], P[3], 0.3), note: 'Trench 9 (south-west of the mound) exposed rampart traces with two circular bastions on the west face' },
    { id: 'c-bastion-w2', at: lerp(P[2], P[3], 0.8), note: 'second of the two circular bastions on the west face seen in Trench 9' },
    { id: 'c-bastion-nw', at: lerp(P[0], P[1], 0.5), note: 'Trench 8 (north-west) showed a rampart wall with a circular bastion attached, attributed to the Pala period' },
  ];

  T.constructed = [
    { id: 'c-wall', kind: 'wall', path: P, closed: true, thick: 5, merlon: false, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL,
      h: { v: 5, src: 'inferred', note: 'no rampart height is given (Goswami and Buchanan say only "a high rampart of bricks"); 5 m assumed, a little above the 15 ft (4.6 m) relief Goswami gives for the Rajbari mound' },
      name: 'Brick rampart on the mapped outline · schematic, 5 m assumed',
      basis: `${SRC}: the citadel is ringed by a brick rampart whose line still shows as higher ground on all four sides, with Pala-period wall work in trenches 8 and 9. No rampart line is mapped, so it is drawn on the OSM outline, which is a site boundary and not a survey.` },
    ...BAST.map((b) => ({ id: b.id, kind: 'bastion', at: b.at, r: 6, merlon: false, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL,
      h: { v: 6, src: 'inferred', note: 'no bastion height or diameter is given; 6 m assumed, a little above the 5 m rampart, radius 6 m assumed' },
      name: 'Circular bastion · schematic, 6 m assumed',
      basis: `${SRC}: ${b.note}. The trench is placed only as a compass sector; the point on the outline is a reading of that sector, not a surveyed position.` })),
    { id: 'c-gate-east', kind: 'gate', wall: 'c-wall', at: GATE, w: 6, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL,
      name: 'East gate · schematic opening',
      basis: `${SRC}: an east gate with a causeway about 200 ft (61 m) long crossing the ditch into the city. The 6 m opening sits at the middle of the east face of the outline; its true position, form and width are not documented. Causeway and ditch are not drawn.` },
  ];

  carryOver(T, 'pala', ['outline'], { note: 'present mapped outline assumed to follow the Pala-period rampart; no plan of the rampart was found' });

  T.eras = [
    { id: 'pala', year: '8th-12th c.', label: 'Pala-period city', short: 'Pala', lens: 'none',
      summary: 'Kotivarsha (Devikot) at its most prosperous, in the Pala period: a walled citadel on the east bank of the Punarbhaba, ringed by a brick rampart with circular bastions and entered by an east gate across a ditch.',
      basis: 'Documented layer: only the mapped Devkot outline, carried back (inferred). Constructed layer: Goswami\'s trench descriptions and Wikipedia, drawn schematically on that outline.',
      conjecture: 'No plan of the rampart was found. Rampart height, bastion size and the positions of bastions and gate along the outline are assumptions. Not drawn: the moat (sources disagree on its sides: south and east in Buchanan, north-east-south in Goswami, west-south-east in Wikipedia), the 61 m east causeway, the west-face outwork, the Rajbari mound, the pillared hall, the temple with ambulatory, the granary, the larger outer city (about a mile square), the Hetukesvara temple, because none has a mapped position.',
      sources: [], facts: [
        `${SRC}: citadel about 1800 x 1500 ft (Buchanan-Hamilton, quoted by Goswami); a brick rampart whose line is still higher ground on all four sides.`,
        `${SRC}: excavations of 1938-41 identified five strata; Stratum II (Pala, mid 8th to 12th century) was the most prosperous, with a rampart with at least one bastion, a pillared hall with a lotus-shaped kunda, and a temple with an ambulatory (Wikipedia).`,
        `${SRC}: three successive wall-building stages were seen west of the mound; the earliest had a wide, massive foundation.`,
      ] },
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'The site as OpenStreetMap maps it now on Terrarium terrain: the Devkot archaeological outline, two ponds, a school and the roads around the mound. The ASI began a second excavation in 2011.',
      basis: 'OSM ways inside the window; Terrarium DEM.',
      conjecture: 'Heights are unknown (kerb-high) on the documented layer. Missing: a plan with the rampart circuit, gates, trenches and the excavated structures; rampart and bastion dimensions; the moat line.',
      sources: [], facts: [`${SRC}: the mound lies on the east bank of the Punarbhaba, about 29 km south of Dinajpur; the Archaeological Survey of India began a second excavation in 2011 (Wikipedia).`] },
  ];
}
