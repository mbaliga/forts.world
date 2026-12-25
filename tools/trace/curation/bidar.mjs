// Curation for Bidar Fort, Karnataka (daily run 2026-12-05). Evidence and gaps: docs/research/bidar-pass.md.
// Tier T1 on the documented layer (OSM site outline, mapped wall fragments, Takht Mahal, Diwan-i-Amm, Kala Burj, Granary, Barud Khana, tank, terrain);
// a labelled constructed layer (rampart, 37-bastion rule, Takht Mahal) is drawn from written descriptions only. No plan was registered.
import { carryOver, levelInlandWaters, bastionRing, rectAt } from './_common.mjs';

export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Bidar Fort, Karnataka (Bahmani capital from 1427). Auto-T1 trace with light curation, tier T1; T2 is blocked on a plan.',
  'Base: data/traces/bidar.trace.json (OSM ODbL; Terrarium z15, ~30 m SRTM-derived terrain). The terrain grid is only 900 m square (x,y -450..450) while the OSM site outline (way 548416060) spans about 1.2 x 1.4 km:',
  'wall lines and footprints that leave the grid are clipped or dropped, and the outline itself is kept as mapped. A base trace of radius about 750 m is needed to cover the whole site.',
  'Constructed layer (eras 1432 and today, tinted): a rampart on the parts of the outline inside the grid (10-13 m scarp height, Wikipedia), bastions at the 37-bastion average spacing, and a Takht Mahal block on its mapped footprint. No gate is drawn: no gate is mapped.',
];

const G = 442; // trace grid is -450..450; keep a margin
const inGrid = (p) => Math.abs(p[0]) < G && Math.abs(p[1]) < G;
// Liang-Barsky clip of a segment to the grid box
const clipSeg = (a, b) => { let t0 = 0, t1 = 1; const dx = b[0] - a[0], dy = b[1] - a[1];
  for (const [p, q] of [[-dx, a[0] + G], [dx, G - a[0]], [-dy, a[1] + G], [dy, G - a[1]]]) { if (p === 0) { if (q < 0) return null; } else { const r = q / p; if (p < 0) { if (r > t1) return null; if (r > t0) t0 = r; } else { if (r < t0) return null; if (r < t1) t1 = r; } } }
  return [[+(a[0] + t0 * dx).toFixed(1), +(a[1] + t0 * dy).toFixed(1)], [+(a[0] + t1 * dx).toFixed(1), +(a[1] + t1 * dy).toFixed(1)]]; };
const clipRuns = (path, closed) => { const P = closed ? [...path, path[0]] : path, runs = []; let cur = [];
  for (let i = 1; i < P.length; i++) { const s = clipSeg(P[i - 1], P[i]); if (!s) { if (cur.length > 1) runs.push(cur); cur = []; continue; }
    if (!cur.length || Math.hypot(cur[cur.length - 1][0] - s[0][0], cur[cur.length - 1][1] - s[0][1]) > 0.5) { if (cur.length > 1) runs.push(cur); cur = [s[0]]; }
    cur.push(s[1]); }
  if (cur.length > 1) runs.push(cur); return runs; };
const len = (p) => p.reduce((s, q, i) => (i ? s + Math.hypot(q[0] - p[i - 1][0], q[1] - p[i - 1][1]) : 0), 0);

export default function curate(T, h) {
  const O = h.byId('outline');
  O.name = 'Bidar Fort site outline · mapped (OSM way 548416060)';
  O.note = 'The OSM archaeological-site outline; it is a site boundary, not a surveyed wall, and about two thirds of it lies beyond the 900 m terrain grid.';
  // wall lines: clip to the grid; footprints and zones that leave it are dropped (they would hang in the air)
  for (const e of [...T.elements]) {
    if (e.kind === 'wall' && e.path) { if (e.path.every(inGrid)) continue; const runs = clipRuns(e.path, false); if (!runs.length) { h.remove(e.id); continue; } e.path = runs.sort((a, b) => len(b) - len(a))[0]; e.note = `${e.note ? e.note + ' ' : ''}Clipped to the terrain grid.`; }
    else if (e.poly && e.kind !== 'outline' && !e.poly.every(inGrid)) h.remove(e.id);
    else if (e.kind === 'road' && e.path && !e.path.every(inGrid)) { const runs = clipRuns(e.path, false); if (!runs.length) { h.remove(e.id); continue; } e.path = runs.sort((a, b) => len(b) - len(a))[0]; }
  }
  try { levelInlandWaters(T, h); } catch (e) { console.error('bidar: levelInlandWaters skipped', e.message); }
  if (T.elements.some((e) => e.id === 'building-10')) h.byId('building-10').name = 'Takht Mahal · mapped footprint (OSM way 507066741)';

  const ALL = ['1432', 'today'];
  const WIKI = 'Wikipedia "Bidar Fort" (secondary)';
  const runs = clipRuns(O.poly, true).filter((r) => len(r) > 60);
  const keepWalls = T.elements.filter((e) => e.kind === 'wall').map((e) => e.id);
  T.constructed = [];
  runs.forEach((r, i) => {
    T.constructed.push({ id: `c-wall-${i + 1}`, kind: 'wall', path: r, thick: 6, merlon: true, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL,
      h: { v: 11.6, src: 'inferred', note: 'Wikipedia gives the scarp as about 32 ft 8 in to 43 ft (10 to 13 m) above the rock base; 11.6 m is the middle of that range, applied to every stretch' },
      name: `Rampart ${i + 1} on the mapped outline · schematic, 11.6 m assumed`, basis: `${WIKI}: red laterite walls with a scarp of 10-13 m, about 2.5 km of outer wall, reconstructed 1429-32 under Ahmad Shah I. No wall line is surveyed here, so the rampart follows the OSM site outline (a boundary) and stops where the terrain grid ends.` });
    T.constructed.push(...bastionRing({ path: r, closed: false, spacing: 68, r: 7, h: 13, hNote: 'assumed about 1.5 m above the 11.6 m rampart; no tower height was found', eras: ALL, idPrefix: `c-bastion-${i + 1}`,
      basis: `${WIKI}: 37 bastions; Munda Burj is the best known. Spacing 68 m is 2.5 km of wall divided by 37, applied evenly; true positions and the round or angular form are not documented.` }));
  });
  if (T.elements.some((e) => e.id === 'building-10')) {
    const tm = h.byId('building-10');
    T.constructed.push({ id: 'c-takht-mahal', kind: 'building', poly: tm.poly, roof: 'flat', arches: true, merlon: true, src: tm.src, ev: 'schematic', conf: 0.2, eras: ALL, replaces: ['building-10'],
      h: { v: 9, src: 'inferred', note: 'no height is written for the Takht Mahal; 9 m is an assumed two-storey palace block' },
      name: 'Takht Mahal · schematic block, 9 m assumed', basis: `${WIKI} and Deccan Herald "Bidar fort stands the test of time": the Takht Mahal (Throne Palace, Darul Imara) was built by Ahmad Shah with arches, cisterns and coloured tilework, on the site of the older fort's government house. Drawn as a plain arched block on its OSM footprint; plan, tilework and storeys are not drawn.`,
      unreachableOk: true, unreachableNote: 'a solid schematic palace block with no door drawn; look at it from outside.' });
  }

  // 1432: only the mapped outline and the Takht Mahal footprint carried back; no earlier plan was found
  carryOver(T, '1432', ['outline', 'building-10'].filter((id) => T.elements.some((e) => e.id === id)), { note: 'the present mapped line assumed unchanged since the 1429-32 rebuilding; no earlier plan was found' });
  void keepWalls;

  T.eras = [
    { id: '1432', year: '1432', label: "Ahmad Shah's rebuilt fort", short: 'Bahmani 1432', lens: 'none',
      summary: 'The Bahmani capital fort after its rebuilding of 1429-32: a laterite rampart with 10-13 m scarps, 37 bastions, a triple moat on the city side, and the Takht Mahal on the old fort site.',
      basis: 'Documented layer: the mapped outline and Takht Mahal footprint, carried back (inferred). Constructed layer: written descriptions only.',
      conjecture: 'No plan, survey or early view was read. Wall line, bastion positions and form, gate positions and the moat are not drawn from evidence: the outline is a site boundary and two thirds of it lies beyond the terrain grid. Not drawn: seven gates (Mandu, Kalmadgi, Delhi, Kalyani, Carnatic and two unnamed), the triple moat, Solah Khamba mosque, Rangin Mahal (a 16th-century Barid Shahi work, so later than this date), Karez water system.',
      sources: [], facts: [`${WIKI}: Ahmad Shah I moved the Bahmani capital from Gulbarga to Bidar in 1427; fort reconstruction 1429-32 (Firishta); 37 bastions; triple moat 9.9, about 11.1 and 12.7 m wide and 30 ft deep; scarp 10-13 m.`] },
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'The site as OpenStreetMap maps it now on Terrarium terrain: the site outline, wall fragments, Takht Mahal, Diwan-i-Amm, Kala Burj, Granary and Barud Khana.',
      basis: 'OSM ways inside the 900 m terrain grid; Terrarium DEM. Constructed view: written descriptions only.',
      conjecture: 'Heights are unknown (kerb-high) on the documented layer. Missing: a plan with the wall circuit, gates, moat and palace footprints; wall heights; the part of the site beyond the terrain grid (about two thirds of the outline).',
      sources: [], facts: [`${WIKI}: the Bijapur Sultanate took the fort in 1619-20, Aurangzeb in 1657, the Nizam in 1724; the complex is on the UNESCO tentative list (2014).`] },
  ];
}
