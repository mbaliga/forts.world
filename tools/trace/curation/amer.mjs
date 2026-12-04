// Curation for Amer (Amber) Fort, Jaipur, Rajasthan. Evidence: docs/research/amer-pass.md.
// Tier T1 on the documented layer (OSM relation 2591473 outline, mapped wall ways, named gate/monument nodes, terrain); no plan was found that can be registered.
// The constructed layer is drawn from written descriptions only (Wikipedia "Amer Fort", "Hill Forts of Rajasthan"; Britannica "Amer"; History Hit).
import { carryOver, gateTowers, rectAt } from './_common.mjs';

export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Amer (Amber) Fort, Jaipur, Rajasthan. Auto-T1 trace with light curation, tier T1 (outline and mapped walls); T2 is blocked on a plan.',
  'Base: data/traces/amer.trace.json (OSM ODbL; Terrarium z15, ~30 m SRTM-derived terrain, so the hill scarps are smoothed).',
  'Mapped: the palace-fort outline (OSM relation 2591473, Q456817), many wall ways on the ridges, gate nodes Suraj Pol, Chand Pol and Ganesh Pol, Sheesh Mahal, Baradari, the Bhairav Gate building, the Kesar Kyari wall, the road to Jaigarh. No plan was registered.',
  'Constructed layer (eras 1599, 1727 and today, tinted): rampart on the mapped outline and ridge walls, Suraj Pol with a tower pair, Ganesh Pol and Sheesh Mahal blocks at their mapped nodes. Heights are assumptions with their rule stated.',
];

const GRID = [-305, -305, 310, 310]; // trace terrain grid is x,y -310..315; keep a margin
const inGrid = (p) => p[0] > GRID[0] && p[0] < GRID[2] && p[1] > GRID[1] && p[1] < GRID[3];
// split a path into the runs that lie inside the terrain grid
const clipRuns = (path) => { const runs = []; let cur = []; for (const p of path) { if (inGrid(p)) cur.push(p); else { if (cur.length > 1) runs.push(cur); cur = []; } } if (cur.length > 1) runs.push(cur); return runs; };
const snapTo = (p, ring) => { let best = [1e9, p]; for (let j = 0; j < ring.length; j++) { const a = ring[j], b = ring[(j + 1) % ring.length], dx = b[0] - a[0], dy = b[1] - a[1], l2 = dx * dx + dy * dy || 1, u = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / l2)), q = [a[0] + u * dx, a[1] + u * dy], d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (d < best[0]) best = [d, [+q[0].toFixed(1), +q[1].toFixed(1)]]; } return best; };

export default function curate(T, h) {
  const O = h.byId('outline');
  O.name = 'Amber Fort outline · mapped (OSM relation 2591473)';
  // clip mapped wall/road lines to the terrain grid (parts outside would hang in the air); drop those with nothing inside
  for (const e of [...T.elements]) {
    if (!e.path || !['wall', 'retaining-wall', 'road'].includes(e.kind)) continue;
    if (e.path.every(inGrid)) continue;
    const runs = clipRuns(e.path);
    if (!runs.length) { h.remove(e.id); continue; }
    e.path = runs.sort((a, b) => b.length - a.length)[0];
    e.note = `${e.note ? e.note + ' ' : ''}Clipped to the terrain grid.`;
  }
  for (const e of [...T.elements]) if (e.poly && e.kind !== 'outline' && !e.poly.every(inGrid)) h.remove(e.id);
  try { /* no inland water is mapped in this window */ } catch (e) { /* noop */ }

  const walls = T.elements.filter((e) => e.kind === 'wall' && e.path && e.path.length > 1);
  const long = walls.filter((w) => w.path.reduce((s, p, i) => (i ? s + Math.hypot(p[0] - w.path[i - 1][0], p[1] - w.path[i - 1][1]) : 0), 0) > 80);
  const mk = (id) => T.elements.find((x) => x.id === id);

  const ALL = ['1599', '1727', 'today'], LATE = ['1727', 'today'];
  const WIKI = 'Wikipedia "Amer Fort" (secondary)';
  const ring = [...O.poly, O.poly[0]];
  const [, suraj] = snapTo(mk('marker-2').at, O.poly);

  T.constructed = [
    { id: 'c-wall', kind: 'wall', path: O.poly, closed: true, thick: 4, merlon: true, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL,
      h: { v: 9, src: 'inferred', note: 'no source read gives a wall height; 9 m is an assumed rampart height for a hill palace-fort, not a measurement' },
      name: 'Rampart on the mapped outline · schematic, 9 m assumed', basis: `${WIKI} and "Hill Forts of Rajasthan": large ramparts and a series of gates around the palace-fort. No survey line was found, so the rampart follows the OSM outline (relation 2591473), which is a site boundary.` },
    ...long.map((w, i) => ({ id: `c-ridgewall-${i + 1}`, kind: 'wall', path: w.path, thick: 3, merlon: true, src: w.src, ev: 'schematic', conf: 0.1, eras: ALL,
      h: { v: 5, src: 'inferred', note: 'no source read gives a height for the hill walls; 5 m is an assumed rule for a ridge curtain' },
      name: `Ridge wall ${i + 1} · schematic, 5 m assumed`, basis: `${WIKI} and "Hill Forts of Rajasthan": the fort has large ramparts on the hills. The line is the mapped OSM wall (${w.src.replace('osm:', 'OSM ')}); height and extent drawn are assumptions.` })),
    { id: 'c-gate-suraj', kind: 'gate', wall: 'c-wall', at: suraj, w: 5, src: 'osm:node/5079237889', ev: 'schematic', conf: 0.2, eras: ALL,
      name: 'Suraj Pol (Sun Gate) · schematic opening', basis: `${WIKI}: Suraj Pol is the main entrance and faces east; royal processions passed through it. Position is the OSM city_gate node (inscription "Suraj Pol") snapped to the mapped outline; a 5 m opening is cut.` },
    ...gateTowers({ wallPath: ring, gateAt: suraj, id: 'c-suraj-tower', r: 4, h: 12, hNote: 'assumed a little above the 9 m rampart; no height was read', top: 'chhatri', gap: 8, eras: ALL,
      basis: `${WIKI}: Suraj Pol, the main east entrance. Flanking towers with kiosks are a schematic reading of a fortified gate; the written source gives no tower form.` }),
    { id: 'c-ganesh-pol', kind: 'building', poly: rectAt(mk('marker-4').at, 10, 5, 0), roof: 'flat', arches: true, merlon: true, unreachableOk: true, unreachableNote: 'a solid schematic gate block with no passage drawn; look at it from the court.', src: 'osm:node/5079250842', ev: 'schematic', conf: 0.15, eras: LATE,
      h: { v: 12, src: 'inferred', note: 'three levels (written source) at an assumed 4 m each; no height was read' },
      name: 'Ganesh Pol · schematic, 12 m assumed', basis: `${WIKI}: Ganesh Pol is a three-level frescoed gate ordered by Mirza Raja Jai Singh (1621-27), with the Suhag Mandir above for royal women. Position is the OSM node; block size, rotation and the lattice rooms are assumptions.` },
    { id: 'c-sheesh-mahal', kind: 'building', poly: rectAt([mk('marker-1').at[0], mk('marker-1').at[1] + 1], 12, 8, 0), roof: 'flat', merlon: true, unreachableOk: true, unreachableNote: 'a solid schematic block with no door drawn; look at it from the court.', src: 'osm:node/4907289135', ev: 'schematic', conf: 0.15, eras: LATE,
      h: { v: 10, src: 'inferred', note: 'assumed two storeys; no height was read' },
      name: 'Sheesh Mahal (Jai Mandir) · schematic, 10 m assumed', basis: `${WIKI}: the Sheesh Mahal, the mirror palace with glass-inlaid panels, in the Jai Mandir; the page gives conflicting dates (16th century; completed 1727), so it is drawn only from the later era. Position is the OSM node; size is an assumption.` },
  ];

  // historic eras carry back only the mapped fort lines
  T.diffs ||= {};
  const wallIds = walls.map((w) => w.id);
  carryOver(T, '1599', ['outline', ...wallIds, 'marker-2'], { note: 'the present mapped line assumed unchanged since 1599; no earlier plan was found' });
  carryOver(T, '1727', ['outline', ...wallIds, 'marker-1', 'marker-2', 'marker-3', 'marker-4'], { note: 'the present mapped line assumed unchanged since 1727; no earlier plan was found' });

  T.eras = [
    { id: '1599', year: '1599', label: "Man Singh I's palace-fort", short: 'Man Singh 1599', lens: 'none',
      summary: 'The fort as Raja Man Singh I left it: his palace completed in 1599 (building started 1592) on a hill promontory above Maota Lake, behind ramparts with the east Suraj Pol.',
      basis: 'Documented layer: the mapped outline and wall lines carried back (inferred). Constructed layer: written descriptions only.',
      conjecture: 'No plan, survey or early view was read. Rampart line, heights and the gate towers are assumptions. Not drawn: the Diwan-i-Aam, Jaleb Chowk, Sukh Niwas, temples and the Maota Lake gardens, because no source position was found for them.',
      sources: [], facts: [`${WIKI}: infobox gives construction from 1592 by Man Singh I; the palace was completed in 1599 after about 25 years of work.`] },
    { id: '1727', year: '1727', label: 'Jai Singh expansions', short: 'Jai Singh 1727', lens: 'none',
      summary: 'After roughly 150 years of additions: Ganesh Pol (Mirza Raja Jai Singh, 1621-27), the Sheesh Mahal block, and, under Sawai Jai Singh II (1699-1743), the Lion Gate and Jaleb Chowk. In 1727 the capital moved to Jaipur.',
      basis: 'Documented layer: the mapped outline, walls and gate/monument nodes carried back (inferred). Constructed layer: written descriptions only.',
      conjecture: 'Lion Gate, Jaleb Chowk, Tripolia Gate, Diwan-i-Aam (27 colonnades), Sukh Niwas and the Kesar Kyari garden are named in the sources but not drawn: no mapped position was tied to them. Sheesh Mahal dates conflict in the source.',
      sources: [], facts: [`${WIKI}: Jai Singh I expanded the fort in the early 1600s; Ganesh Pol under Mirza Raja Jai Singh (1621-27); Sawai Jai Singh (1699-1743) built the Lion Gate and Jaleb Chowk; capital moved to Jaipur in 1727.`, 'Britannica "Amer": palace built from about 1600, royal residence until the capital moved to Jaipur in 1728 (the sources differ by a year).'] },
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'The site as OpenStreetMap maps it now: outline, ridge walls, named gates, the Baradari and Sheesh Mahal nodes, the Bhairav Gate building and the road to Jaigarh Fort, on Terrarium terrain. A UNESCO World Heritage Site since 2013 (Hill Forts of Rajasthan).',
      basis: 'OSM ways and relations inside the window; Terrarium DEM. Constructed view: written descriptions only.',
      conjecture: 'Heights are unknown (kerb-high) on the documented layer. Missing: a plan with the palace courts and halls, gate forms, wall heights, the Maota Lake level and gardens.',
      sources: [], facts: [`${WIKI}: inscribed by UNESCO in 2013 as part of the Hill Forts of Rajasthan; a subterranean passage is said to link the palace with Jaigarh Fort (not mapped, not drawn).`] },
  ];
}
