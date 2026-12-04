// Curation for Kareng Ghar (Garhgaon Palace), Sivasagar, Assam. Evidence: docs/research/kareng-ghar-pass.md.
// Tier T1 on the documented layer (OSM palace outline, a few mapped wall lines and footprints, terrain); a labelled constructed layer is drawn from written descriptions only.
// The outline is OSM way 656337392 ("Gargaon Palace", historic=castle, castle_type=palace), about 148 x 133 m. No plan was found.
import { levelInlandWaters, rectAt } from './_common.mjs';

export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Kareng Ghar (Garhgaon Palace), Sivasagar, Assam. Auto-T1 trace with light curation, tier T1 (outline and mapped lines); T2 is blocked on a plan.',
  'Base: data/traces/kareng-ghar.trace.json (OSM ODbL; Terrarium z15, ~30 m SRTM-derived terrain). The terrain grid is only 500 m wide, so the long mapped wall lines (km scale) are clipped to it.',
  'The outline is OSM way 656337392 (about 148 x 133 m); the OSM wall lines carry no name or tags here, so what they were is not documented.',
  'Constructed layer (eras 1752 and today, tinted): the four receding storeys with a domed top, a precinct wall and one gate. Heights and the wall line are assumptions with their rule stated.',
];

const G = 244, inGrid = (p) => Math.abs(p[0]) < G && Math.abs(p[1]) < G;
const clipSeg = (a, b) => { let t0 = 0, t1 = 1; const dx = b[0] - a[0], dy = b[1] - a[1];
  for (const [p, q] of [[-dx, a[0] + G], [dx, G - a[0]], [-dy, a[1] + G], [dy, G - a[1]]]) { if (p === 0) { if (q < 0) return null; } else { const r = q / p; if (p < 0) { if (r > t1) return null; if (r > t0) t0 = r; } else { if (r < t0) return null; if (r < t1) t1 = r; } } }
  return [[+(a[0] + t0 * dx).toFixed(1), +(a[1] + t0 * dy).toFixed(1)], [+(a[0] + t1 * dx).toFixed(1), +(a[1] + t1 * dy).toFixed(1)]]; };
const clipRuns = (path) => { const runs = []; let cur = [];
  for (let i = 1; i < path.length; i++) { const s = clipSeg(path[i - 1], path[i]); if (!s) { if (cur.length > 1) runs.push(cur); cur = []; continue; }
    if (!cur.length || Math.hypot(cur[cur.length - 1][0] - s[0][0], cur[cur.length - 1][1] - s[0][1]) > 0.5) { if (cur.length > 1) runs.push(cur); cur = [s[0]]; }
    cur.push(s[1]); }
  if (cur.length > 1) runs.push(cur); return runs; };
const len = (p) => p.reduce((s, q, i) => (i ? s + Math.hypot(q[0] - p[i - 1][0], q[1] - p[i - 1][1]) : 0), 0);

export default function curate(T, h) {
  const O = h.byId('outline');
  O.name = 'Gargaon Palace precinct · mapped outline (OSM way 656337392)';
  O.note = 'The OSM outline of the palace (historic=castle, castle_type=palace); it is a mapped boundary, not a surveyed wall.';

  // clip mapped lines to the grid (parts outside hang in the air); drop footprints that leave it
  for (const e of [...T.elements]) {
    if ((e.kind === 'wall' || e.kind === 'road') && e.path) {
      if (!e.path.every(inGrid)) { const runs = clipRuns(e.path); if (!runs.length) { h.remove(e.id); continue; } e.path = runs.sort((a, b) => len(b) - len(a))[0]; e.note = `${e.note ? e.note + ' ' : ''}Clipped to the terrain grid.`; }
      if (e.kind === 'wall') e.name = `Mapped wall line (${e.src.replace('osm:way/', 'OSM way ')}), unnamed, nature not recorded`;
      else e.name = `Mapped road (${e.src.replace('osm:way/', 'OSM way ')}), unnamed`;
    } else if (e.kind === 'building') {
      if (!e.poly.every(inGrid)) { h.remove(e.id); continue; }
      e.name = `Mapped footprint (${e.src.replace('osm:way/', 'OSM way ')}), unnamed`;
    }
  }
  try { levelInlandWaters(T, h); } catch (e) { console.error('kareng-ghar: levelInlandWaters skipped', e.message); }

  const ALL = ['1752', 'today'];
  const WIKI = 'Wikipedia "Kareng Ghar" and "Garhgaon" (secondary)', ASI = 'ASI Guwahati Circle "Ahom Raja\'s Palace" (primary agency page)';
  const W23 = h.byId('wall-23').path;
  // the precinct wall is drawn on the mapped wall-23 line (the closest wall ring around the palace); the 5 km circuit and its true line are not surveyed
  const gateAt = [-84.6, -143.7]; // where the mapped unnamed road (OSM way 656337391) crosses wall-23
  // centred 30 m east of the outline centre so the walking start point (the outline centre) stays clear of the solid blocks; the real position inside the precinct is not documented
  const C = O.poly.reduce((s, p) => [s[0] + p[0] / 4, s[1] + p[1] / 4], [30, 0]).map((v) => +v.toFixed(1));
  // four receding tiers, long axis north-south so the west face carries the three halls the ASI describes
  const tiers = [[40, 24, 3.2], [32, 19, 6.4], [24, 14, 9.6], [16, 9, 12.8]];
  T.constructed = [
    { id: 'c-wall', kind: 'wall', path: W23, thick: 1.2, merlon: false, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL,
      h: { v: 3, src: 'inferred', note: 'no wall height is given by any source read; 3 m assumed for a masonry precinct wall (about twice a person\'s height)' },
      name: 'Precinct brick wall · schematic, 3 m assumed', basis: `${WIKI}: a brick wall about 5 km long was built around the palace (1747 or 1751 by the two articles' accounts) with a masonry gate. The 5 km circuit is not surveyed; the wall is drawn on the nearest mapped OSM wall line (way 1427563751), clipped to the terrain grid, a reading of the map and not evidence that the line is this wall.` },
    { id: 'c-gate', kind: 'gate', wall: 'c-wall', at: gateAt, w: 5, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL,
      name: 'Masonry gate · schematic opening', basis: `${WIKI}; ${ASI}: a masonry gate was built with the brick wall. Its position is not documented; a 5 m opening is cut where the mapped unnamed road (OSM way 656337391) leaves the palace and crosses the drawn wall line, so the constructed precinct can be entered.` },
    ...tiers.map(([w, d, hh], i) => ({ id: `c-palace-tier-${i + 1}`, kind: 'building', poly: rectAt(C, w, d, 90), roof: 'flat', merlon: false, ...(i === 3 ? { domes: [[C[0], C[1], 3.2]] } : {}), unreachableOk: true,
      unreachableNote: 'a solid schematic block with no doors or interior: the real interior (three halls on the ground floor, upper chamber) is not surveyed; look at it from outside.',
      src: 'inferred', ev: 'schematic', conf: 0.15, eras: ALL, name: `Palace tier ${i + 1} of 4 · schematic, ${hh} m assumed`,
      basis: `${ASI}: the palace has four storeys in gradually receding tiers, the top with a dome-like roofed chamber, and three halls facing west on the ground floor; ${WIKI}: rebuilt about 1752 under Rajeswar Singha (the articles also speak of seven storeys, counting three below ground). Footprints are assumed, placed in the mapped outline about 30 m east of its centre; tiers are nested blocks of increasing height.`,
      h: { v: hh, src: 'inferred', note: `tier ${i + 1} top at ${i + 1} x 3.2 m: 3.2 m per storey is the t1 default storey height; no measured height was found, and the footprints are assumed` } })),
  ];

  // 1752: the documented layer is only the mapped outline, carried back
  T.diffs ||= {};
  T.diffs['1752'] = { remove: T.elements.filter((x) => x.id !== 'outline').map((x) => x.id), add: [], modify: { outline: { ev: 'inferred', conf: 0.3, name: 'Palace precinct outline · carried back, inferred', note: 'the present mapped outline assumed unchanged since about 1752; no earlier plan was found' } } };

  T.eras = [
    { id: '1752', year: 'c. 1752', label: 'Rebuilt palace', short: 'c. 1752', lens: 'none',
      summary: 'The palace rebuilt about 1752 under Rajeswar Singha at Garhgaon, the Ahom capital town: a receding, multi-storey brick building inside a brick precinct wall with a masonry gate.',
      basis: 'Documented layer: only the mapped palace outline, carried back (inferred). Constructed layer: written descriptions only.',
      conjecture: 'No plan, survey or early view was read. Not drawn: the three underground storeys (Talatal Ghar) and the tunnels, the watch towers (four, two said to survive), the bamboo-topped embankment and moat reported in 1662, the audience hall, the wall circuit of about 5 km and its true gate positions, the nobles\' houses and tanks. Tier footprints, heights and the wall line are assumptions.',
      sources: [], facts: [`${WIKI}: the capital was founded at Garhgaon about 1540 with a wood and stone palace; the present palace dates from about 1752; the articles date the brick wall and masonry gate to 1747 (Pramatta Singha) or 1751 (Sunenphaa) and give its length as about 5 km.`, `${ASI}: four storeys in receding tiers, dome-like top chamber, three west-facing halls; the complex was damaged when locals took building material.`] },
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'The site as OpenStreetMap maps it now, on Terrarium terrain: the palace outline, a few unnamed mapped wall lines and footprints.',
      basis: 'OSM ways inside the 500 m terrain window; Terrarium DEM. Constructed view: written descriptions only.',
      conjecture: 'Heights are unknown (kerb-high) on the documented layer. Missing: a plan of the palace and enclosure, what the mapped wall lines are, present condition, the surviving watch towers. Most of the long OSM wall lines lie beyond the terrain grid and are clipped or dropped.',
      sources: [], facts: [`${ASI}: only two of the four watch towers are visible today; it is a ticketed monument.`, `${WIKI}: coordinates about 26.937 N, 94.745 E; some 15 km from Sivasagar.`] },
  ];
}
