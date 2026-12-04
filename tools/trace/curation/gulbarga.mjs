// Curation for Gulbarga Fort (Kalaburagi), Karnataka. Evidence: docs/research/gulbarga-pass.md.
// Tier T1 on the documented layer (OSM outline and the mapped wall lines, terrain); a labelled constructed layer is drawn from written descriptions only.
// No plan was registered (the Commons search found only whole-volume atlas/gazetteer scans), so there is no T2 content.
import { levelInlandWaters, bastionRing, rectAt, carryOver } from './_common.mjs';

export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Gulbarga Fort (Kalaburagi), Karnataka. Auto-T1 trace with light curation, tier T1 (outline and mapped wall lines); T2 is blocked on a plan.',
  'Base: data/traces/gulbarga.trace.json (OSM ODbL; Terrarium z15, ~30 m SRTM-derived terrain, so scarps are smoothed). Grid is x,y -450..450 and covers the whole fort.',
  'The outline is OSM relation 9149272 (about 520 x 650 m, perimeter about 2.2 km); wall lines are OSM ways 3295159xx-3297460xx (two concentric rings, outer and inner, with bastion bumps). No gate, moat or building inside is mapped.',
  'Constructed layer (eras 1367 and today, tinted): rampart on the mapped wall lines, 15 round bastions (the count in Wikipedia and Karnataka Tourism), and the Jama Masjid block at the Wikipedia coordinate (position +-30 m, set at its southern edge). No gate is drawn: none is mapped or located.',
  'Elements outside the grid (three road ends, zone-5, the reservoir water-11 which straddles the grid edge) are clipped or dropped.',
];

const G = 442;
const inG = (p) => Math.abs(p[0]) < G && Math.abs(p[1]) < G;
const runs = (path) => { const out = []; let cur = []; for (const p of path) { if (inG(p)) cur.push(p); else { if (cur.length > 1) out.push(cur); cur = []; } } if (cur.length > 1) out.push(cur); return out; };
const nearest = (path, p) => { let best = [1e9, null]; for (let i = 0; i < path.length - 1; i++) { const a = path[i], b = path[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], l2 = dx * dx + dy * dy || 1, u = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / l2)), q = [a[0] + u * dx, a[1] + u * dy], d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (d < best[0]) best = [d, q]; } return best; };

export default function curate(T, h) {
  const O = h.byId('outline');
  O.name = 'Fort outline · mapped (OSM relation 9149272)';
  // drop what leaves the grid
  h.remove('zone-5', 'water-11');
  for (const id of ['road-1', 'road-127', 'road-130']) {
    const e = h.byId(id), r = runs(e.path).sort((a, b) => b.length - a.length)[0];
    if (!r) { h.remove(id); continue; }
    e.path = r; e.note = `${e.note ? e.note + ' ' : ''}Clipped to the terrain grid.`;
  }
  try { levelInlandWaters(T, h); } catch (e) { console.error('gulbarga: levelInlandWaters skipped', e.message); }
  for (const w of h.all('wall')) w.name = `Fort wall line · mapped (${w.src.replace('osm:way/', 'OSM way ')})`;

  const SRC = 'Wikipedia "Gulbarga Fort" and Karnataka Tourism "Kalaburagi Fort" (secondary)';
  const walls = h.all('wall');
  const wallPaths = walls.map((w) => w.path);
  const ALL = ['1367', 'today'];

  // 15 round bastions: spaced along the outline, each snapped to the nearest mapped wall point within 45 m (skipped otherwise)
  const spacing = 2233 / 15;
  const raw = bastionRing({ path: O.poly, spacing, r: 7, h: 12, hNote: 'assumed 2 m above the 10 m rampart; no tower height was read', eras: ALL, basis: `${SRC}: 15 bastions/watchtowers (about 26 guns). Their individual positions are not documented; they are spaced evenly along the mapped outline and snapped to the nearest mapped wall line.` });
  const bast = [];
  for (const b of raw) {
    let best = [1e9, null];
    for (const p of wallPaths) { const n = nearest(p, b.at); if (n[0] < best[0]) best = n; }
    if (best[0] > 45) continue;
    bast.push({ ...b, at: [+best[1][0].toFixed(1), +best[1][1].toFixed(1)] });
  }
  bast.forEach((b, i) => { b.id = `c-bastion-${i + 1}`; b.name = `Round bastion ${i + 1} · schematic, 12 m assumed`; });

  // Jama Masjid: Wikipedia coordinate 17 20 26 N 76 49 52 E (arc-second rounded) -> local metres from the trace origin
  // the coordinate gives about [-14, -3] (+-30 m); the block is set at the south edge of that error, 30 m south, so the arrival point (the outline centroid, about [-11, 12]) stays outside the solid block
  const MOSQUE = [-14, -33];
  const hall = rectAt(MOSQUE, 66, 54, 0);
  const domes = [];
  for (let i = 0; i < 9; i++) for (let j = 0; j < 7; j++) domes.push([+(MOSQUE[0] - 28 + i * 7).toFixed(1), +(MOSQUE[1] - 21 + j * 7).toFixed(1), 1.6]);
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) domes.push([MOSQUE[0] + sx * 30, MOSQUE[1] + sy * 24, 3]);

  T.constructed = [
    ...walls.map((w, i) => ({ id: `c-wall-${i + 1}`, kind: 'wall', path: w.path, thick: 4, merlon: true, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL, h: { v: 10, src: 'inferred', note: 'no wall height was read for this fort; 10 m is an assumed rule for a Deccan Bahmani curtain, comparable to the 10-13 m scarp given for Bidar Fort (Wikipedia)' },
      name: `Rampart on mapped wall line ${i + 1} · schematic, 10 m assumed`, basis: `${SRC}: double fortification with a moat about 30 ft (9 m) wide between the walls, built up under Bahman Shah. The rampart follows the OSM wall way ${w.src.replace('osm:way/', '')}; the height is an assumption.` })),
    ...bast,
    { id: 'c-jama-masjid', kind: 'building', poly: hall, roof: 'flat', merlon: false, arches: true, domes, src: 'inferred', ev: 'schematic', conf: 0.15, eras: ALL,
      h: { v: 8, src: 'inferred', note: 'assumed 8 m to the roof of the hall; no height was read. Walls are plain, domes sit on the roof' },
      unreachableOk: true, unreachableNote: 'a solid schematic hall block with no interior or door drawn; it can be walked around.',
      name: 'Jama Masjid (Jamia Masjid) · schematic block, 66 x 54 m, position +-30 m', basis: `Wikipedia "Jama Mosque, Kalaburagi": completed 1367 inside the fort, 66 x 54 m, lime brick, no minarets, 63 small domes over the covered courtyard and four larger corner domes. Placed at the Wikipedia coordinate (rounded to an arc-second, so +-30 m), shifted 30 m south within that error to keep the arrival point clear, aligned to north; the true outline and orientation are not mapped.` },
  ];

  // 1367: only the mapped outline and wall lines, carried back (no earlier plan was found)
  carryOver(T, '1367', ['outline', ...walls.map((w) => w.id)], { note: 'the present mapped line is assumed unchanged since 1367; no earlier plan was found; the double wall is not dated in the sources read' });

  T.eras = [
    { id: '1367', year: '1367', label: 'Bahmani capital', short: 'Bahmani 1367', lens: 'none',
      summary: 'The first Bahmani capital, Ahsanabad: the fort enlarged and fortified by Bahman Shah with a double wall, moat and 15 bastions, and the Great Mosque completed inside in 1367.',
      basis: 'Documented layer: the mapped outline and wall lines carried back (inferred). Constructed layer: written descriptions only.',
      conjecture: 'No plan or early view was read. Not drawn: gates (none is named with a position), the moat (the mapped water is a reservoir outside the fort, dropped), the Bala Hisar citadel and its ruined palaces, the tomb of Bande Nawaz (outside the walls), and the guns. Wall and bastion heights, bastion positions and the double-wall dating are assumptions.',
      sources: [], facts: [`${SRC}: Bahman Shah enlarged the fort in 1347; the Jama Masjid was completed in 1367; the capital moved to Bidar in 1424.`, 'Wikipedia "Jama Mosque, Kalaburagi": 66 x 54 m, designed by the Persian architect Rafi, no minarets.'] },
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'The ruined fort as OpenStreetMap maps it now, on Terrarium terrain: the outline and two rings of wall lines. The Jama Masjid stands inside and is an active mosque.',
      basis: 'OSM relation, ways and Terrarium DEM. Constructed view: written descriptions only.',
      conjecture: 'Heights are unknown (kerb-high) on the documented layer. Missing: a plan with gates, the moat, the Bala Hisar and the mosque footprint; none of the interior buildings is mapped.',
      sources: [], facts: [`${SRC}: about 3 km perimeter, area given as 57 acres (Wikipedia) and about 20 acres (Karnataka Tourism); the fort is a ruin in the care of the Government of Karnataka; the Wikipedia text also mentions 26 guns on the walls.`] },
  ];
}
