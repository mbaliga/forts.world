// Curation for Ganjam Fort (Potagarh / Potagada), near Berhampur, Ganjam district, Odisha. Evidence: docs/research/ganjam-fort-q60398686-pass.md.
// Tier T1 on the documented layer (OSM outline and its barrier=wall line, mapped roads, terrain); the constructed layer is a schematic star-fort rampart from written descriptions.
import { carryOver, gateTowers, rectAt } from './_common.mjs';

export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Ganjam Fort (Potagarh), Ganjam district, Odisha. Auto-T1 trace with light curation, tier T1 (outline-only); T2 is blocked on a plan.',
  'Base: data/traces/ganjam-fort-q60398686.trace.json (OSM ODbL; Terrarium z15, ~30 m SRTM-derived terrain). Checked: the outline is OSM way 685364069 (historic=fort, name Potagarh Fort, about 32,600 square metres), centred on the trace origin; the ledger point is about 380 m north of it, still the same fort at Potagada. Right place.',
  'Kept: the outline, the OSM barrier=wall line on it, and the mapped roads clipped to the terrain grid. Dropped: the Rushikulya waterway line, which lies thousands of metres outside the grid, and the parts of roads outside it.',
  'Constructed layer (eras 1768 and today, tinted): a rampart on the mapped wall line, towers at the sharper west-side corners of the outline, one east-front gate with a tower pair. Heights are the 18-22 ft range quoted from Hunter (midpoint); positions are readings of the map, not evidence.',
];

const GR = 275;
const inGrid = (p) => Math.abs(p[0]) < GR && Math.abs(p[1]) < GR;
const clipRuns = (path) => { const runs = []; let cur = []; for (const p of path) { if (inGrid(p)) cur.push(p); else { if (cur.length > 1) runs.push(cur); cur = []; } } if (cur.length > 1) runs.push(cur); return runs; };

export default function curate(T, h) {
  const O = h.byId('outline');
  O.name = 'Fort outline · mapped (OSM way 685364069)';
  // clip long lines to the grid; drop whatever is wholly outside
  for (const e of [...T.elements]) {
    if (e.id === 'outline' || e.id === 'outline-wall' || !e.path) continue;
    if (e.path.every(inGrid)) continue;
    const runs = clipRuns(e.path);
    h.remove(e.id);
    runs.forEach((r, i) => h.add({ ...e, id: runs.length > 1 ? `${e.id}-${i + 1}` : e.id, path: r }));
  }

  const ALL = ['1768', 'today'];
  const SRC = 'Wikipedia "Ganjam" (quoting W.W. Hunter) and Orissa Guide / OdishaBytes pages (secondary)';
  const P = O.poly, n = P.length;
  // convex corners of the outline sharper than 60 degrees and west of x = 60 (the east front is the one without towers per Hunter)
  const sgn = P.reduce((s, p, i) => s + p[0] * P[(i + 1) % n][1] - P[(i + 1) % n][0] * p[1], 0) > 0 ? 1 : -1;
  const corners = P.map((p, i) => {
    const b = P[(i + n - 1) % n], q = P[(i + 1) % n], v1 = [p[0] - b[0], p[1] - b[1]], v2 = [q[0] - p[0], q[1] - p[1]];
    return { p, ang: Math.atan2((v1[0] * v2[1] - v1[1] * v2[0]) * sgn, v1[0] * v2[0] + v1[1] * v2[1]) * 180 / Math.PI };
  }).filter((c) => c.ang > 60 && c.p[0] < 60);
  const GATE = [80.2, -24.1]; // midpoint of the east-facing outline segment (72.3,-53.3)-(88.1,5.5)

  T.constructed = [
    { id: 'c-wall', kind: 'wall', path: P, closed: true, thick: 2.4, merlon: false, src: 'inferred', ev: 'schematic', conf: 0.2, eras: ALL,
      h: { v: 6.1, src: 'inferred', note: 'Hunter (quoted on Wikipedia) gives walls "neither under 18 nor above 22 feet" (5.5-6.7 m); the 6.1 m midpoint is used' },
      name: 'Compound wall on the mapped outline · schematic, 6.1 m assumed',
      basis: `${SRC}: a star-shaped fort near the Rushikulya mouth, compound wall about 8 ft (2.4 m) thick and 18-22 ft high. The wall is drawn on the OSM outline (barrier=wall), which is a mapped boundary and not a survey.` },
    ...corners.map((c, i) => ({ id: `c-tower-${i + 1}`, kind: 'building', poly: rectAt(c.p, 11, 11, 45), roof: 'flat', merlon: true, unreachableOk: true, unreachableNote: 'a solid schematic angle tower with no stair or door drawn; look at it from the wall line.', src: 'inferred', ev: 'schematic', conf: 0.15, eras: ALL,
      h: { v: 7, src: 'inferred', note: 'assumed a little above the 6.1 m wall; no tower height is given' },
      name: `Angle tower ${i + 1} · schematic, 7 m assumed`,
      basis: `${SRC}: "towers in the star angles" except on the east front (Hunter). This one stands on a sharp convex corner (${c.ang.toFixed(0)} degrees) of the mapped outline west of the east front; which corners carried towers is not documented.` })),
    { id: 'c-gate-east', kind: 'gate', wall: 'c-wall', at: GATE, w: 5, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL, name: 'East gateway · schematic opening',
      basis: `${SRC}: a large gateway on the east front (Hunter), plus a front and a back door, the back one near the river. The opening is cut at the middle of the east-facing outline segment so the fort can be entered; its exact position is not documented.` },
    ...gateTowers({ wallPath: [...P, P[0]], gateAt: GATE, id: 'c-gtower', r: 4.5, h: 8, hNote: 'assumed a little above the wall; no gate height is given', gap: 9, eras: ALL,
      basis: `${SRC}: a large gateway on the east front. The tower pair is a schematic flank for it; Hunter says the east front has no angle towers, so these are a drawing choice, not a sourced feature.` }),
  ];

  { T.diffs ||= {};
    T.diffs['1768'] = { remove: T.elements.filter((x) => x.id !== 'outline' && x.id !== 'outline-wall').map((x) => x.id), add: [], modify: { outline: { ev: 'inferred', conf: 0.3, name: 'Fort outline · carried back, inferred', note: 'the present mapped outline assumed unchanged since 1768; no plan of the fort was found' }, 'outline-wall': { ev: 'inferred', conf: 0.3 } } }; }

  T.eras = [
    { id: '1768', year: '1768', label: 'British fort begun', short: '1768', lens: 'none',
      summary: 'The star-shaped fort begun in 1768 under Edward Costford, first British Resident of Ganjam, near the Rushikulya mouth: a thick compound wall, towers in the star angles except on the east, a large east gateway, a moat on three sides and woodland on the fourth.',
      basis: 'Documented layer: the mapped outline, carried back (inferred). Constructed layer: written descriptions only (Hunter via Wikipedia, Orissa Guide).',
      conjecture: 'No plan, survey or early view was read. Not drawn: the moat (three sides with deep water, per Hunter, but no width or line), the 150-yard woodland belt, the 15 ft earthen rampart and its dimensions (the source figures are unclear), the three residential buildings, two magazine houses, customs houses, armoury, the two river passages and the back door, because none has a source position. Gate and tower positions are readings of the map. Possible earlier Kutb Shahi (1641) and French (1753) works are undated in plan and not drawn.',
      sources: [], facts: [`${SRC}: construction is said to have begun in 1768 under Edward Costford; a Faujdar appointed in 1641 under Golconda is said to have probably built an earlier fort; the French under De Bussy used the site after 1753; British rule began in 1765.`] },
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'The ruined, state-protected fort as OpenStreetMap maps it now on Terrarium terrain: the outline and wall line, with nearby roads. Moat and buildings are described but not mapped.',
      basis: 'OSM ways inside the grid; Terrarium DEM. Constructed view: written descriptions only.',
      conjecture: 'Heights are unknown (kerb-high on the documented layer). Missing: a plan with gate, tower, moat and building positions, and any survey heights.',
      sources: [], facts: [`${SRC}: the fort is in ruins and protected by the state; conservation has cleared bushes, desilted the moat and built a road; the Rushikulya meets the Bay of Bengal nearby.`] },
  ];
  void carryOver;
}
