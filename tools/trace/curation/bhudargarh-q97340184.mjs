// Curation for Bhudargad (Bhudargarh), Gargoti, Kolhapur district, Maharashtra. Evidence: docs/research/bhudargarh-q97340184-pass.md.
// Tier T1 on the documented layer (OSM outline way 1019350287, roads, terrain). The constructed layer is a schematic rampart on the outline, only the part inside the terrain grid.
export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Bhudargad (Bhudargarh), Kolhapur district, Maharashtra. Auto-T1 trace with light curation, tier T1 (outline-only); T2 is blocked on a plan.',
  'Base: data/traces/bhudargarh-q97340184.trace.json (OSM ODbL; Terrarium ~30 m SRTM-derived terrain). Checked: the outline is OSM way 1019350287 (historic=fort, name Bhudargad), 367 m from the ledger point; it is the right hill.',
  'The outline (about 1.1 x 1.4 km) is larger than the 900 m terrain grid: its north-east and far south ends lie outside the grid. It is kept whole as the mapped boundary; the schematic wall is drawn only where it is inside the grid. Roads are clipped to the grid and the far tertiary road (road-2) is dropped.',
  'Constructed layer (era 1672, tinted): a 3.4 m rampart on the mapped outline. Sources describe bastions, gates and temples without positions, so none is drawn. The British demolished the fortifications in 1844, so the wall is not drawn in the today era.',
];

const GR = 440;
const inGrid = (p) => Math.abs(p[0]) < GR && Math.abs(p[1]) < GR;
// split a closed ring into the runs of points inside the grid (rotate to start at an outside point)
function ringRuns(P) {
  const s = P.findIndex((p) => !inGrid(p)); if (s < 0) return [P];
  const R = [...P.slice(s), ...P.slice(0, s)], runs = []; let cur = [];
  for (const p of R) { if (inGrid(p)) cur.push(p); else { if (cur.length > 1) runs.push(cur); cur = []; } }
  if (cur.length > 1) runs.push(cur);
  return runs;
}

export default function curate(T, h) {
  const O = h.byId('outline');
  O.name = 'Fort outline · mapped (OSM way 1019350287)';
  try { h.remove('road-2'); } catch (e) { /* absent */ }
  for (const e of [...T.elements]) {
    if (e.kind !== 'road' || e.path.every(inGrid)) continue;
    let cur = [], best = [];
    for (const p of e.path) { if (inGrid(p)) cur.push(p); else { if (cur.length > best.length) best = cur; cur = []; } }
    if (cur.length > best.length) best = cur;
    if (best.length < 2) h.remove(e.id); else { e.path = best; e.note = `${e.note ? e.note + ' ' : ''}Clipped to the terrain grid.`; }
  }

  const SRC = 'Durg Bharari "Bhudargad" (secondary, trekking site) and Wikipedia "Bhudargad" (a stub)';
  const runs = ringRuns(O.poly);
  T.constructed = runs.map((path, i) => ({
    id: `c-wall-${i + 1}`, kind: 'wall', path, closed: false, thick: 1.5, merlon: false, src: 'inferred', ev: 'schematic', conf: 0.15, eras: ['1672'], unreachableOk: true,
    unreachableNote: 'a schematic rampart on the site outline with no gate or stair drawn (no source gives their positions); it is seen from outside.',
    h: { v: 3.4, src: 'inferred', note: 'Durg Bharari gives walls about 10-12 ft high (3.0-3.7 m) and curtain walls 4-6 ft thick; 3.4 m high and 1.5 m thick are taken from those figures, drawn uniformly' },
    name: `Rampart on the mapped outline, part ${i + 1} · schematic, 3.4 m assumed`,
    basis: `${SRC}: ramparts about 5 km long around about 180 acres, walls about 10-12 ft high and 4-6 ft thick, more than 30 stepped accesses, bastions on the west and south. The wall line is not mapped, so the rampart follows the OSM site outline, which is a boundary and not a survey; the part outside the terrain grid is not drawn.`,
  }));

  T.diffs['1672'] = { remove: T.elements.filter((e) => e.kind === 'road').map((e) => e.id), add: [], modify: {
    outline: { ev: 'inferred', conf: 0.4, name: 'Fort outline · mapped (OSM way 1019350287), carried back, inferred', note: 'the present mapped outline assumed unchanged since 1672; no earlier plan was found' } } };

  T.eras = [
    { id: '1672', year: '1672', label: 'Rebuilt by Shivaji', short: '1672', lens: 'none',
      summary: 'The hill fort after Shivaji recaptured it in 1672 and rebuilt it as a military outpost: a long irregular rampart of about 10-12 ft with bastions on the west and south and gates.',
      basis: 'Documented layer: the mapped outline carried back (inferred). Constructed layer: a plain rampart on that outline from written descriptions (Durg Bharari, secondary).',
      conjecture: 'No plan, survey or early view was read. Not drawn: the seven gates and two main gates, the bastions (west, south) and the Bhairavnath and other temples, Dudhi lake and its dam, cisterns, caves and the settlement, because no source read gives a position. The rampart follows the site outline, not a mapped wall, and is cut off at the terrain grid (the outline runs 1.1 x 1.4 km); the wall height and thickness are assumptions from the written figures.',
      sources: [], facts: [`${SRC}: the fort passed from the Shilaharas through Devgiri, the Bahmanis and the Adilshahis; Shivaji recaptured and rebuilt it in 1672; later held by Patwardhan and the Karveer Chhatrapati.`] },
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'The site as OpenStreetMap maps it now on Terrarium terrain: the outline and a few roads and tracks. The sources describe ruined, partly repaired ramparts and bastions that are not mapped.',
      basis: 'OSM ways inside the grid; Terrarium DEM. No constructed layer: the British demolished the fortifications in 1844 and only sections were later repaired, with no extent given.',
      conjecture: 'Heights are unknown (kerb-high). Missing: a plan with wall lines, gates, bastions, lake and buildings; the extent of the repaired wall.',
      sources: [], facts: [`${SRC}: the main gate was destroyed by British cannon in 1844 and the British took the fort on 13 October 1844 and demolished its fortifications; some wall sections were recently repaired; about 3,198 ft above sea level.`] },
  ];
}
