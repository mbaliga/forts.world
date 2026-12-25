// Curation for Akhnoor Fort (Akhnoor, Jammu district, Jammu and Kashmir). Evidence: docs/research/akhnoor-fort-q15178737-pass.md.
// Tier T1 on the documented layer (OSM outline, the mapped Jia Pota Ghat Sun Temple, roads, terrain); a labelled constructed layer is drawn from written descriptions only.
// The outline is OSM way 723590090 (historic=fort, Q15178737, about 170 x 180 m): a site boundary, not a surveyed wall line.
import { carryOver, bastionRing, gateTowers } from './_common.mjs';

export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Akhnoor Fort (Akhnoor, Jammu district, Jammu and Kashmir). Auto-T1 trace with light curation, tier T1 (outline-only); T2 is blocked on a plan.',
  'Base: data/traces/akhnoor-fort-q15178737.trace.json (OSM ODbL; Terrarium z15, ~30 m SRTM-derived terrain, so the river cliff is smoothed).',
  'The outline is OSM way 723590090 (about 170 x 180 m); no wall line is mapped. Mapped roads are clipped to the terrain grid; the three OSM waterways (Chenab, Ranbir Canal, Tandewali Khad) lie outside the grid and are dropped.',
  'Constructed layer (eras 1802 and today, tinted): rampart on the mapped outline, round bastions and corner watch-towers, a dividing wall with a palace to its south, an entrance on the north and one on the river side at the mapped Jia Pota Ghat. Heights are assumptions with their rule stated.',
];

const GR = 235;
const inGrid = (p) => Math.abs(p[0]) < GR && Math.abs(p[1]) < GR;
const clipRuns = (path) => { const runs = []; let cur = []; for (const p of path) { if (inGrid(p)) cur.push(p); else { if (cur.length > 1) runs.push(cur); cur = []; } } if (cur.length > 1) runs.push(cur); return runs; };
const mid = (a, b) => [+((a[0] + b[0]) / 2).toFixed(1), +((a[1] + b[1]) / 2).toFixed(1)];

export default function curate(T, h) {
  const O = h.byId('outline');
  O.name = 'Fort outline · mapped (OSM way 723590090)';
  // the waterways run out of the 480 m grid (the Chenab is about 1.2 km away in the map): they would hang in the air
  h.remove('waterway-2', 'waterway-3', 'waterway-4');
  for (const e of [...T.elements]) {
    if (e.kind === 'road' && e.path && !e.path.every(inGrid)) {
      const runs = clipRuns(e.path);
      if (!runs.length) { h.remove(e.id); continue; }
      e.path = runs.sort((a, b) => b.length - a.length)[0]; e.note = `${e.note ? e.note + ' ' : ''}Clipped to the terrain grid.`;
    }
    if (e.poly && e.kind !== 'outline' && !e.poly.every(inGrid)) h.remove(e.id);
  }
  const GHAT = h.byId('building-10'); if (GHAT) GHAT.note = 'Building footprint from OpenStreetMap (way 838207693), named Jia Pota Ghat Sun Temple. Wikipedia names the Jia Pota ghat on the Chenab as where Gulab Singh was crowned in 1822; the map places the temple outside the outline, south-west.';

  const P = O.poly; // 10 vertices
  const ALL = ['1802', 'today'];
  const SRC = 'Wikipedia "Akhnoor Fort" and the Jammu district tourism page / J&K Arts Foundation article (secondary)';
  const wallPath = [...P, P[0]];
  // entrances: written sources say the fort is entered only from the river side and from the north (no gate is named)
  const NORTH = mid(P[3], P[4]); // midpoint of the north segment (7.98,91.9)-(-77.2,85.1)
  const RIVER = mid(P[6], P[7]); // outline segment next to the mapped Jia Pota Ghat temple (south-west)
  const W = P[5], E = P[0];
  const gates = [{ id: 'c-gate-north', at: NORTH, label: 'north entrance' }, { id: 'c-gate-river', at: RIVER, label: 'river-side entrance (near the mapped Jia Pota Ghat)' }];
  const towerIdx = [0, 3, 4, 7, 9];

  T.constructed = [
    { id: 'c-wall', kind: 'wall', path: P, closed: true, thick: 3, merlon: true, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL, h: { v: 9, src: 'inferred', note: 'no height is given; sources call it a two-storeyed fort, so 2 storeys x about 4.5 m = 9 m' },
      name: 'Rampart on the mapped outline · schematic, 9 m assumed', basis: `${SRC}: high fortification walls with bastions and battlements, begun 1762 and finished 1802 on a cliff above the Chenab. No wall line is mapped, so the rampart follows the OSM outline, a site boundary rather than a survey. The sources' "3 feet thick" is not drawn: 3 m is the minimum drawn thickness.` },
    ...bastionRing({ path: P, spacing: 40, r: 4, h: 10, hNote: 'assumed a little above the 9 m rampart', eras: ALL, avoid: [...gates.map((g) => [...g.at, 16]), ...towerIdx.map((i) => [...P[i], 14])],
      basis: `${SRC}: bastions at regular intervals along the walls. The 40 m spacing and 4 m radius are assumptions; the sources give neither number nor shape (round is assumed).` }),
    ...towerIdx.map((i, k) => ({ id: `c-corner-${k + 1}`, kind: 'tower', at: P[i], r: 4.5, h: { v: 12, src: 'inferred', note: 'two-storeyed watch-tower: 2 x 4.5 m plus a 3 m parapet allowance = 12 m, a rule not a measurement' }, merlon: true, src: 'inferred', ev: 'schematic', conf: 0.15, eras: ALL,
      name: `Corner watch-tower ${k + 1} · schematic, 12 m assumed`, basis: `${SRC}: two-storeyed watch-towers at the corners, battlemented with merlons. Which outline vertices carried them is not documented: the five sharpest vertices of the mapped outline are used.` })),
    ...gates.map((g) => ({ id: g.id, kind: 'gate', wall: 'c-wall', at: g.at, w: 5, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL, name: `${g.label[0].toUpperCase() + g.label.slice(1)} · schematic opening`,
      basis: `${SRC}: the fort can be entered only from the river side and from the north. A 5 m opening is cut at ${g.label}; no gate is named or located in the sources, so the position is assumed.` })),
    { id: 'c-divide', kind: 'wall', path: [W, E], closed: false, thick: 2, merlon: true, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL, h: { v: 6, src: 'inferred', note: 'an internal wall assumed lower than the 9 m rampart' },
      name: 'Dividing wall · schematic, 6 m assumed', basis: `${SRC}: an internal wall divides the fort into two parts, with a gate in it leading to the palace on the south side. Its line is assumed to run along the chord between the west and east outline vertices.` },
    { id: 'c-gate-divide', kind: 'gate', wall: 'c-divide', at: mid(W, E), w: 4, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL, name: 'Gate in the dividing wall · schematic opening',
      basis: `${SRC}: a gate in the dividing wall leads to the palace on the southern side. Its position along the wall is assumed (mid-way).` },
    { id: 'c-palace', kind: 'building', poly: [[-26, -52], [26, -52], [26, -30], [-26, -30]], roof: 'flat', merlon: true, arches: true, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL, h: { v: 9, src: 'inferred', note: 'two-storeyed palace: 2 x 4.5 m = 9 m' },
      name: 'Palace (two storeys, Mughal style) · schematic, 9 m assumed', basis: `${SRC}: a two-storeyed palace in the Mughal style on the south side, with decorated arches and murals on the courtyard walls. Footprint (52 x 22 m) and place are assumptions; arches stand for the described courtyard arcade.`,
      unreachableOk: true, unreachableNote: 'a solid schematic block with no stair or door drawn; look at it from the courtyard.' },
  ];

  // 1802: the documented layer is only the mapped outline, carried back; all else is the constructed layer
  T.diffs ||= {};
  carryOver(T, '1802', ['outline'], { note: 'the present mapped outline is assumed unchanged since completion in 1802; no earlier plan was found' });

  T.eras = [
    { id: '1802', year: '1802', label: 'Completed fort', short: '1802', lens: 'none',
      summary: 'The fort as the sources describe it on completion: begun 1762, finished 1802, a two-storeyed fort on the Chenab cliff with bastioned battlemented walls, corner watch-towers, a dividing wall and a two-storeyed Mughal-style palace.',
      basis: 'Documented layer: only the mapped site outline, carried back (inferred). Constructed layer: written descriptions only.',
      conjecture: 'No plan, survey or early view was read. Wall line, heights, bastion count, entrance positions, the dividing wall line and the palace footprint are assumptions. The sources disagree on the builders (Tej/Tegh Singh and Alam/Dhian Singh). Not drawn: ghat steps and river frontage, the water reservoirs, tehsil and police buildings, the Harappan/Kushana remains under the fort, because none has a source position here.',
      sources: [], facts: [`${SRC}: construction began 1762 and was completed in 1802 (builders named as Raja Tej or Tegh Singh, then Alam or Dhian Singh, depending on the page).`, 'Wikipedia "Akhnoor Fort": on 17 June 1822 Ranjit Singh crowned Gulab Singh at the fort\'s Jia Pota ghat on the Chenab.'] },
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'The site as OpenStreetMap maps it now, on Terrarium terrain, with the mapped Jia Pota Ghat Sun Temple. The fort is an ASI-protected national monument, partly ruined, under conservation and excavation.',
      basis: 'OSM ways inside the window; Terrarium DEM. Constructed view: written descriptions only.',
      conjecture: 'Heights are unknown (kerb-high) on the documented layer. Missing: a plan with the wall circuit, gates and palace; wall heights; the state of the ruined parts. The constructed view shows the fort whole, which it is not today.',
      sources: [], facts: [`${SRC}: declared a national monument in 1982 under the 1958 Act and protected by the ASI; parts once housed water reservoirs, a police station and a tehsil office; conservation and excavation are ongoing.`] },
  ];
}
