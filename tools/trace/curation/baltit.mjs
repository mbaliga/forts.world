// Curation for Baltit Fort (Karimabad, Hunza), Gilgit-Baltistan. Evidence: docs/research/baltit-pass.md.
// Tier T1 on the documented layer (OSM outline way 400150600 and the mapped village buildings, terrain); a labelled constructed layer is drawn from written descriptions only.
// Baltit is a fort-palace: a stacked timber-and-stone house block on a moraine pinnacle, not a rampart circuit, so the constructed layer is the block and its towers, with no wall ring, bastions or gates.
import { rectAt } from './_common.mjs';

export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Baltit Fort (Karimabad, Hunza), Gilgit-Baltistan. Auto-T1 trace with light curation, tier T1 (outline-only); T2 is blocked on a plan (the AKTC conservation drawings).',
  'Base: data/traces/baltit.trace.json (OSM ODbL; Terrarium z15, ~30 m SRTM-derived terrain, so the moraine pinnacle and terraces are smoothed). The 400 m window is small: the trace covers the fort and the village around it.',
  'The outline is OSM way 400150600 (historic=castle, Q1247039), about 40 m across. No wall line is mapped. Roads and the waterway leaving the grid are clipped or dropped.',
  'Constructed layer (era 1890 and today, tinted): the three-storey main block on the mapped outline, the four-storey south-west corner tower, and (1890 only) the demolished four-storey north tower. Heights are assumptions with their rule stated; positions inside the outline are assumed.',
];

const GRID = [-195, -195, 195, 195];
const inGrid = (p) => p[0] > GRID[0] && p[0] < GRID[2] && p[1] > GRID[1] && p[1] < GRID[3];
const clipRuns = (path) => { const runs = []; let cur = []; for (const p of path) { if (inGrid(p)) cur.push(p); else { if (cur.length > 1) runs.push(cur); cur = []; } } if (cur.length > 1) runs.push(cur); return runs; };

export default function curate(T, h) {
  const O = h.byId('outline');
  O.name = 'Baltit Fort outline · mapped (OSM way 400150600)';
  let clipped = 0, dropped = 0;
  for (const e of [...T.elements]) {
    if (e.path && ['road', 'waterway', 'wall'].includes(e.kind) && !e.path.every(inGrid)) {
      const runs = clipRuns(e.path);
      if (!runs.length) { h.remove(e.id); dropped++; continue; }
      e.path = runs.sort((a, b) => b.length - a.length)[0]; e.note = `${e.note ? e.note + ' ' : ''}Clipped to the terrain grid.`; clipped++;
    }
  }
  for (const e of [...T.elements]) if (e.poly && e.kind !== 'outline' && !e.poly.every(inGrid)) { h.remove(e.id); dropped++; }
  console.error(`baltit: clipped ${clipped}, dropped ${dropped} elements at the grid edge`);

  const ALL = ['1890', 'today'];
  const SRC = 'MIT AKPIA "Baltit Fort, Karimabad" and Google Arts & Culture "Baltit Fort" (secondary)';
  const SW = [-12, -11], N = [-3, 15];
  T.constructed = [
    { id: 'c-main', kind: 'building', poly: O.poly, roof: 'flat', merlon: false, unreachableOk: true, unreachableNote: 'a solid schematic block: the rooms, corridors and stairs are not drawn, so it cannot be entered.',
      h: { v: 9.6, src: 'inferred', note: 'three storeys (west elevation two to three storeys, Google Arts & Culture: a three-storey building) at 3.2 m a storey, the t1 storey rule; no measured height was found' },
      src: 'inferred', ev: 'schematic', conf: 0.15, eras: ALL, name: 'Main fort-palace block on the mapped outline · schematic, 9.6 m assumed',
      basis: `${SRC}: a three-storey timber-and-stone building with mud plaster on a moraine hill, west elevation two to three storeys and the east mostly single storey. One uniform height is drawn on the whole mapped outline; the lower east side and the terraces are not drawn.` },
    { id: 'c-sw-tower', kind: 'building', poly: rectAt(SW, 7, 7, 25), roof: 'flat', merlon: false, unreachableOk: true, unreachableNote: 'a solid schematic tower mass.',
      h: { v: 12.8, src: 'inferred', note: 'four storeys (MIT AKPIA) at 3.2 m a storey, the t1 storey rule' },
      src: 'inferred', ev: 'schematic', conf: 0.15, eras: ALL, name: 'South-west corner tower · schematic, 12.8 m assumed',
      basis: `${SRC}: the south-west corner tower is four storeys high. Its exact footprint and corner are not documented; a 7 m square (the size of a typical house room, MIT AKPIA) is placed at the south-west of the outline.` },
    { id: 'c-n-tower', kind: 'building', poly: rectAt(N, 7, 7, 20), roof: 'flat', merlon: false, unreachableOk: true, unreachableNote: 'a solid schematic tower mass.', eras: ['1890'],
      h: { v: 12.8, src: 'inferred', note: 'four storeys (MIT AKPIA) at 3.2 m a storey, the t1 storey rule' },
      src: 'inferred', ev: 'schematic', conf: 0.1, name: 'North tower (demolished) · schematic, 12.8 m assumed',
      basis: `${SRC}: a major four-storey tower at the north end was demolished, shown by a blocked doorway in the north facade; the British also pulled down the fort's north-western watch towers after 1891. Date of demolition and exact footprint are not documented.` },
  ];

  // 1890: only the mapped outline survives as a carried-back line; the village buildings are modern/undated
  T.diffs ||= {};
  T.diffs['1890'] = { remove: T.elements.filter((x) => x.id !== 'outline').map((x) => x.id), add: [], modify: { outline: { ev: 'inferred', conf: 0.3, name: 'Fort outline · carried back, inferred', note: 'the present mapped outline assumed unchanged; the fort was altered in 70+ phases and no earlier plan was found' } } };

  T.eras = [
    { id: '1890', year: '1890', label: 'Mir\'s fort before the British', short: 'Pre-1891', lens: 'none',
      summary: 'The fort-palace of the Mirs of Hunza before the British conquest of December 1891: a stacked block on a moraine pinnacle with a four-storey north tower and a four-storey south-west corner tower, above the villages of Diramishal and Khurukshal.',
      basis: 'Documented layer: only the mapped outline, carried back (inferred). Constructed layer: written descriptions only.',
      conjecture: 'No plan or early view was read. Heights are storey counts times 3.2 m; the north tower footprint, the lower east side, the terraces, the roof mosques, the village wall and its watch towers, and every room are not drawn because no source gives a position. Core dating conflicts (8th century, Wikipedia; 13th century by carbon dating, MIT AKPIA).',
      sources: [], facts: [`${SRC}: British campaign against Hunza and Nagar in December 1891, afterwards the village wall and watch towers (including the fort\'s north-western ones) were demolished; the Mir upgraded the top floor in the early 20th century.`] },
    { id: 'today', year: 'Today', label: 'As restored and mapped', short: 'Today', lens: 'none',
      summary: 'The fort as OpenStreetMap maps it, on Terrarium terrain: restored by the Aga Khan Trust for Culture 1990-96 and reopened as a museum of the Baltit Heritage Trust, with the village houses around it.',
      basis: 'OSM ways inside the window; Terrarium DEM. Constructed view: written descriptions only.',
      conjecture: 'Heights are unknown (kerb-high) on the documented layer. Missing: a measured plan and sections (AKTC), the footprints of the tower and east range, terrace walls.',
      sources: [], facts: [`${SRC}: the Mir abandoned the fort in 1945; survey and documentation 1980-89, site works 1990-91, restoration and museum use 1992-96, opening September 1996; about 1,000 square metres with 35 rooms.`] },
  ];
}
