// Curation for Nahargarh Fort (Jaipur), Rajasthan. Evidence: docs/research/nahargarh-pass.md.
// Tier T1 on the documented layer: the mapped Madhavendra Bhawan outline (OSM relation 2181610, tagged "Nahargah Fort"), two mapped cannon nodes, two mapped wall ways
// (clipped to the terrain grid), a mapped building, two water bodies and roads. No plan was downloaded or registered; no gate is mapped.
import { levelInlandWaters, carryOver } from './_common.mjs';

export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Nahargarh Fort (Jaipur), Rajasthan. Auto-T1 trace with light curation, tier T1; T2 is blocked on a plan.',
  'Base: data/traces/nahargarh.trace.json (OSM ODbL; Terrarium z15, ~30 m SRTM-derived terrain, 440 m window).',
  'The OSM "outline" is the palace block (Madhavendra Bhawan, relation 2181610), not the whole fort. The two mapped wall ways are clipped to the terrain grid.',
  'Constructed layer (eras 1734, 1892, today; tinted): the mapped wall lines raised as a schematic rampart, the palace block as a two-storey schematic building. Heights are assumptions with their rule stated.',
];

const GRID = [-215, -215, 215, 215];
const inGrid = (p) => p[0] > GRID[0] && p[0] < GRID[2] && p[1] > GRID[1] && p[1] < GRID[3];
const clipRuns = (path) => { const runs = []; let cur = []; for (const p of path) { if (inGrid(p)) cur.push(p); else { if (cur.length > 1) runs.push(cur); cur = []; } } if (cur.length > 1) runs.push(cur); return runs; };

export default function curate(T, h) {
  const O = h.byId('outline');
  O.name = 'Madhavendra Bhawan outline · mapped (OSM relation 2181610, tagged "Nahargah Fort")';
  O.note = 'The mapped polygon is the palace block on the ridge, about 130 x 130 m, not the fort circuit.';
  for (const e of [...T.elements]) {
    if (e.path && ['wall', 'road'].includes(e.kind) && !e.path.every(inGrid)) {
      const runs = clipRuns(e.path);
      if (!runs.length) { h.remove(e.id); continue; }
      e.path = runs.sort((a, b) => b.length - a.length)[0];
      e.note = `${e.note ? e.note + ' ' : ''}Clipped to the terrain grid.`;
    }
  }
  for (const e of [...T.elements]) if (e.poly && e.kind !== 'outline' && !e.poly.every(inGrid)) h.remove(e.id);
  try { levelInlandWaters(T, h); } catch (e) { console.error('nahargarh: levelInlandWaters skipped', e.message); }

  const walls = T.elements.filter((e) => e.kind === 'wall' && e.path);
  const wallIds = walls.map((w) => w.id);
  const bld = T.elements.filter((e) => e.kind === 'building' && e.poly).map((e) => e.id);

  const ALL = ['1734', '1892', 'today'], LATE = ['1892', 'today'];
  const WIKI = 'Wikipedia "Nahargarh Fort" (secondary)', IND = 'Incredible India "Nahargarh Fort" (secondary)';
  T.constructed = [
    ...walls.map((w, i) => ({ id: `c-wall-${i + 1}`, kind: 'wall', path: w.path, thick: 3, merlon: true, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL,
      h: { v: 6, src: 'inferred', note: 'no wall height is given in the sources read; 6 m is an assumed ridge-wall height, not an Amber/Jaigarh measurement' },
      name: `Rampart on mapped wall ${w.src.replace('osm:', 'OSM ')} · schematic, 6 m assumed`,
      basis: `${WIKI}: the walls ran over the surrounding hills and connected the fort to Jaigarh. Only the present mapped wall line (${w.src.replace('osm:', 'OSM ')}) is raised; whether it is the 1734 line is not documented.` })),
    ...(T.elements.some((e) => e.id === 'outline') ? [{ id: 'c-madhavendra', kind: 'building', poly: O.poly, roof: 'flat', merlon: true, unreachableOk: true, unreachableNote: 'a solid schematic block with no door or courtyard drawn; look at it from outside.', src: 'osm:relation/2181610', ev: 'schematic', conf: 0.15, eras: LATE,
      h: { v: 10, src: 'inferred', note: 'two storeys (Incredible India) at an assumed 5 m per storey, no measured height' },
      name: 'Madhavendra Bhawan · schematic two-storey block, 10 m assumed',
      basis: `${IND}: a two-storey palace of nine apartments for the king and queens, commissioned by Sawai Madho Singh; ${WIKI}: a range of palaces was built 1883-92. The mapped outline is raised as one solid mass; courtyards, corridors and the nine apartments are not drawn.` }] : []),
  ];

  // 1734: only the mapped wall lines are carried back (inferred); the palace block and modern map features are not
  carryOver(T, '1734', wallIds, { note: 'present mapped wall line assumed unchanged since 1734; no earlier plan was found' });
  T.diffs['1892'] = { remove: [], add: [], modify: {} };
  void bld;

  T.eras = [
    { id: '1734', year: '1734', label: "Jai Singh's hill fort", short: 'Jai Singh 1734', lens: 'none',
      summary: 'Founded mainly in 1734 by Sawai Jai Singh as a retreat on the ridge above his new city (first called Sudarshangarh), with walls climbing the hills towards Jaigarh.',
      basis: 'Documented layer: only the mapped wall lines, carried back (inferred). Constructed layer: the same lines raised as a schematic rampart.',
      conjecture: 'No plan or early view was read. Not drawn: the Tadigate (main entrance, no mapped position), the temple of Nahar Singh Bhomia, the bastion with gun embrasures, Diwan-i-Aam and any 1734 buildings, because no source gives a position or a form. Wall height and thickness are assumptions.',
      sources: [], facts: [`${WIKI}: built mainly in 1734 by Sawai Jai Singh; originally Sudarshangarh; walls over the hills linked it to Jaigarh.`] },
    { id: '1892', year: '1892', label: 'Palace range', short: 'Palaces 1892', lens: 'none',
      summary: 'After the 1868 extension under Sawai Ram Singh, a range of palaces was built in 1883-92, among them the two-storey Madhavendra Bhawan of Sawai Madho Singh.',
      basis: 'Documented layer: mapped walls and outline as today. Constructed layer: walls and the palace block as one solid schematic mass.',
      conjecture: 'The date of Madhavendra Bhawan itself is not stated in the sources read; it is placed with the 1883-92 range. Interior plan, courtyards and the other palaces are not drawn.',
      sources: [], facts: [`${WIKI}: fort extended in 1868 under Sawai Ram Singh; palaces built 1883-92 by Dirgh Patel at about 3.5 lakh rupees.`, `${IND}: Madhavendra Bhawan has nine apartments, each with lobby, bedrooms, kitchen and storerooms.`] },
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'The ridge as OpenStreetMap maps it now on Terrarium terrain: the palace outline, two wall lines, two cannons, a tank and a small building.',
      basis: 'OSM ways and relations inside the window; Terrarium DEM. Constructed view: written descriptions only.',
      conjecture: 'Heights are unknown (kerb-high) on the documented layer. Missing: a plan with the wall circuit and gates, palace plans, wall heights. The terrain grid (about 440 m) covers only the palace and part of the walls; most of the fort and wall circuit lies outside it.',
      sources: [], facts: [`${WIKI}: a gun fired from the fort gave the city its time signal until April 1944.`] },
  ];
}
