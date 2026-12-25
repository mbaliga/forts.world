// Curation for Kothaligad (Peth fort), Karjat, Raigad district, Maharashtra. Evidence: docs/research/kothaligad-q6433988-pass.md.
// Tier T1 on the documented layer (OSM outline way 972317442, two mapped paths, terrain); a labelled constructed layer is drawn from written descriptions only.
import { bastionRing, gateTowers } from './_common.mjs';

export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Kothaligad / Peth fort (Karjat, Raigad district), Maharashtra. Auto-T1 trace with light curation, tier T1 (outline-only); T2 is blocked on a plan.',
  'Base: data/traces/kothaligad-q6433988.trace.json (OSM ODbL; Terrarium z15, ~30 m SRTM-derived terrain, so the rock pinnacle is smoothed).',
  'The outline is OSM way 972317442 (historic=fort, Q6433988), about 60 x 95 m. Two mapped paths (OSM ways 1058573369, 1347911231) are kept, clipped to the terrain grid; two long roads wholly outside the grid are dropped.',
  'Constructed layer (eras 1684 and today, tinted): a low rampart with a few bastions on the outline, a gate-tower pair where the mapped path crosses the outline. The cave, rock stair and cisterns are named in the sources but not mapped and not drawn.',
];

const segHit = (a, b, c, d) => { const r = [b[0] - a[0], b[1] - a[1]], s = [d[0] - c[0], d[1] - c[1]], den = r[0] * s[1] - r[1] * s[0]; if (Math.abs(den) < 1e-9) return null; const t = ((c[0] - a[0]) * s[1] - (c[1] - a[1]) * s[0]) / den, u = ((c[0] - a[0]) * r[1] - (c[1] - a[1]) * r[0]) / den; return t >= 0 && t <= 1 && u >= 0 && u <= 1 ? [a[0] + r[0] * t, a[1] + r[1] * t] : null; };
const IN = (p) => Math.abs(p[0]) <= 190 && Math.abs(p[1]) <= 190;

export default function curate(T, h) {
  const O = h.byId('outline');
  O.name = 'Fort outline · mapped (OSM way 972317442)';
  // roads wholly outside the +-200 m terrain grid would hang: drop; clip the others to their longest in-grid run
  h.remove('road-2', 'road-4');
  for (const id of ['road-1', 'road-3']) {
    const r = h.byId(id); let best = [], cur = [];
    for (const p of r.path) { if (IN(p)) cur.push(p); else { if (cur.length > best.length) best = cur; cur = []; } }
    if (cur.length > best.length) best = cur;
    r.path = best; r.name = `Path · mapped (${r.src.replace('osm:way/', 'OSM way ')}), clipped to the terrain grid`;
  }
  // gate candidate: first crossing of mapped path road-1 with the outline
  const P = h.byId('road-1').path; let gate = null;
  for (let i = 0; i < P.length - 1 && !gate; i++) for (let j = 0; j < O.poly.length && !gate; j++) {
    const q = segHit(P[i], P[i + 1], O.poly[j], O.poly[(j + 1) % O.poly.length]); if (q) gate = [+q[0].toFixed(1), +q[1].toFixed(1)];
  }

  const ALL = ['1684', 'today'];
  const SRC = 'Wikipedia "Kothaligad" and the Durg Bharari page on Kothligad (secondary)';
  T.constructed = [
    { id: 'c-wall', kind: 'wall', path: O.poly, closed: true, thick: 2, merlon: true, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL, h: { v: 3, src: 'inferred', note: 'no rampart height is given; 3 m is a rule-of-thumb for a small hill-fort parapet on a steep rock top' },
      name: 'Rampart on the mapped outline · schematic, 3 m assumed', basis: `${SRC}: bastion-shaped ramparts crown the top of the fort. No wall line is mapped, so the rampart follows the OSM fort outline, which is a boundary and not a survey.` },
    ...bastionRing({ path: O.poly, spacing: 45, r: 3.5, h: 4, hNote: 'assumed a little above the 3 m rampart', eras: ALL, avoid: gate ? [[gate[0], gate[1], 18]] : [],
      basis: `${SRC}: the ramparts at the top are bastion-shaped and a cannon stands near a bastion below the entrance. Count and positions are not given; spacing is regular and is a reading of the map.` }),
  ];
  if (gate) {
    T.constructed.push({ id: 'c-gate-1', kind: 'gate', wall: 'c-wall', at: gate, w: 3, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL, name: 'Gate · schematic opening', basis: `${SRC}: a stone doorway with a Sharabh carving at the top of the steps. A 3 m opening is cut where the mapped path crosses the outline; the doorway's true position is not documented.` });
    T.constructed.push(...gateTowers({ wallPath: [...O.poly, O.poly[0]], gateAt: gate, id: 'c-gtower-1', r: 2.2, h: 5, hNote: 'assumed slightly above the 3 m rampart', gap: 4.5, eras: ALL,
      basis: `${SRC}: a stone doorway tops the steps from the village. Flanking towers are not described; this pair is a schematic guess at a gate approach where the mapped path meets the outline.` }));
  }

  { T.diffs ||= {};
    T.diffs['1684'] = { remove: T.elements.filter((x) => x.id !== 'outline').map((x) => x.id), add: [], modify: { outline: { ev: 'inferred', conf: 0.3, name: 'Fort outline · carried back, inferred', note: 'the present mapped outline assumed unchanged since 1684; no earlier plan was found' } } }; }

  T.eras = [
    { id: '1684', year: '1684', label: 'Mughal capture', short: 'Mughal 1684', lens: 'none',
      summary: 'A small Sahyadri hill fort with a rock-cut cave and an internal stair, taken by a Mughal force under Abdul Kader in November 1684 and renamed Miftah-ul-Fateh by Aurangzeb.',
      basis: 'Documented layer: only the mapped outline, carried back (inferred). Constructed layer: written descriptions only.',
      conjecture: 'No plan or survey was found. Wall line, heights, bastion positions and the gate are assumptions. Not drawn: the rock-cut caves and cisterns, the internal rock stair, the stone doorway steps, the summit tanks, because none is mapped and no position is sourced.',
      sources: [], facts: [`${SRC}: Mughal capture in November 1684 after a betrayal by a garrison officer; Aurangzeb renamed it Miftahul Fatah (key of victory); a Maratha rope-ladder attempt to retake it in April 1685 failed (Durg Bharari).`] },
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'The fort as OpenStreetMap maps it now on Terrarium terrain: the site outline and two paths. The fort was taken by Marathas in 1817, then by Captain Brooks for the British; it was lived in until about 1862.',
      basis: 'OSM ways inside the window; Terrarium DEM. Constructed view: written descriptions only.',
      conjecture: 'Heights are unknown (kerb-high) on the documented layer. Missing: a plan with walls, gate, caves, stair and tanks; a surveyed height for the rock pinnacle.',
      sources: [], facts: [`${SRC}: the British held the fort as an outpost until 1862; the summit has tanks and the pinnacle holds a rock-cut stair.`] },
  ];
}
