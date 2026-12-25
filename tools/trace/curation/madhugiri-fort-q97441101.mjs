// Curation for Madhugiri Fort (Madhugiri Betta), Tumkur district, Karnataka. Evidence: docs/research/madhugiri-fort-q97441101-pass.md.
// Tier T1 on the documented layer: the OSM relation outline, six mapped wall fragments, the OSM fort zone and roads, clipped to the terrain grid.
// The trace grid (460 m square) is centred on the small mapped outline and covers only the northern edge of the fort; most of the OSM fort zone lies south of it.
// The constructed layer is a low schematic rampart on the mapped wall lines; sources give seven concentric walls and a main gate but no positions.
import { carryOver } from './_common.mjs';

export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Madhugiri Fort (Madhugiri Betta), Tumkur district, Karnataka. Auto-T1 trace with light curation, tier T1 (outline and mapped wall fragments); T2 is blocked on a plan and a re-centred fetch.',
  'Base: data/traces/madhugiri-fort-q97441101.trace.json (OSM ODbL; Terrarium z15, ~30 m SRTM-derived terrain, so the monolith faces are smoothed).',
  'Checked: the outline is OSM relation 7556800 (historic=castle, "Madhugiri Kote"), 34 m from the ledger point before the origin was moved; it is the right hill. But the outline is only a thin 160 x 80 m sliver (its member wall fragments joined), and the grid centred on it (about 460 m square) misses most of the OSM fort zone, which runs 600 m further south. A re-fetch centred near (-140, -400) m of the present origin with a radius of about 900 m is needed for the whole fort.',
  'Kept: the outline, wall ways 522821200-522821221 (six fragments), the OSM zone and the roads, clipped to the grid. Dropped: the Madhugiri Bypass (outside the grid) and road parts beyond it.',
  'Constructed layer (eras 1670 and today, tinted): a 6 m schematic rampart on the mapped wall lines, assumed. The seven walls and the main gate "Diddibagilu" are described in writing but have no position, so no gate, bastion or building is drawn.',
];

const LIM = 220;
const inside = (p) => Math.abs(p[0]) <= LIM && Math.abs(p[1]) <= LIM;
function clipLine(path) { const runs = []; let cur = []; for (const p of path) { if (inside(p)) cur.push(p); else { if (cur.length > 1) runs.push(cur); cur = []; } } if (cur.length > 1) runs.push(cur); return runs; }
function clipPoly(poly) {
  const edges = [[0, 1, LIM], [0, -1, LIM], [1, 1, LIM], [1, -1, LIM]];
  let out = poly;
  for (const [ax, sg, lim] of edges) {
    const inp = out; out = []; if (!inp.length) break;
    const ins = (p) => sg * p[ax] <= lim;
    for (let i = 0; i < inp.length; i++) {
      const a = inp[i], b = inp[(i + 1) % inp.length];
      const x = () => { const t = (sg * lim - a[ax]) / (b[ax] - a[ax]); const q = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; q[ax] = sg * lim; return q; };
      if (ins(a)) { out.push(a); if (!ins(b)) out.push(x()); } else if (ins(b)) out.push(x(), b);
    }
  }
  return out.map((p) => [+p[0].toFixed(1), +p[1].toFixed(1)]);
}

export default function curate(T, h) {
  const O = h.byId('outline');
  O.name = 'Fort outline · mapped (OSM relation 7556800), a thin sliver of joined wall members';

  h.remove('road-11'); // Madhugiri Bypass, a modern road wholly outside the grid
  for (const r of h.all('road').slice()) {
    const runs = clipLine(r.path); h.remove(r.id);
    runs.forEach((run, i) => h.add({ ...r, id: runs.length > 1 ? `${r.id}-${i}` : r.id, path: run }));
  }
  const Z = h.byId('zone-12'); const zq = clipPoly(Z.poly); h.remove('zone-12');
  if (zq.length >= 3) h.add({ ...Z, poly: zq, name: 'Madhugiri Kote · mapped fort zone (OSM way 1024334333, clipped to the terrain grid)' });
  // wall fragments keep their mapped lines, clipped to the grid
  for (const w of h.all('wall').slice()) {
    const runs = clipLine(w.path); h.remove(w.id);
    runs.forEach((run, i) => h.add({ ...w, id: runs.length > 1 ? `${w.id}-${i}` : w.id, path: run, name: `Fort wall fragment · mapped (${w.src.replace('osm:', 'OSM ')})` }));
  }

  const ALL = ['1670', 'today'];
  const SRC = 'Tumkur district site tumkur.nic.in, Outlook Traveller trek guide and Wikipedia "Madhugiri" (secondary)';
  const walls = h.all('wall').filter((w) => w.path.length >= 2);
  const gnote = 'no wall height is given; the sources call the walls steep and nearly unscalable and describe the main gate as about 25 ft (7.6 m) high, so a 6 m low rampart on the mapped fragments is assumed, a guess and not a measurement';
  T.constructed = walls.map((w, i) => ({
    id: `c-wall-${i + 1}`, kind: 'wall', path: w.path, closed: false, thick: 3, merlon: true, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL,
    h: { v: 6, src: 'inferred', note: gnote },
    name: `Rampart on mapped wall fragment ${i + 1} · schematic, 6 m assumed`,
    basis: `${SRC}: the fort is built of granite with walls, bastions and watchtowers, ringed by seven concentric walls. This rampart follows the OSM wall fragment ${w.src.replace('osm:', 'OSM ')}; which of the seven walls it is, and its true height, are not documented.`,
  }));

  carryOver(T, '1670', ['outline', ...h.all('wall').map((w) => w.id), 'zone-12'], { note: 'the present mapped lines assumed unchanged since the 17th-century founding; no earlier plan was found' });

  T.eras = [
    { id: '1670', year: '17th c.', label: 'Vijayanagara-era fort', short: '17th c.', lens: 'none',
      summary: 'A granite hill fort on the Madhugiri monolith, said to be built in the 17th century by the Vijayanagara dynasty under Raja Hire Gowda: seven concentric walls with gates, bastions and watchtowers.',
      basis: 'Documented layer: the mapped outline, wall fragments and zone, carried back (inferred). Constructed layer: a plain low rampart on the mapped wall fragments from written descriptions.',
      conjecture: 'No plan, survey or early view was read. Not drawn: the seven concentric walls as rings, the main gate Diddibagilu ("Gate of Hell", about 25 ft by 17 ft, with chambers and a secret escape route), the other gateways on the trek, the Gopalakrishna temple, tanks and the canal-fed pond, because none has a position in any source read. Wall heights are assumptions. The wall fragments cover only the north edge of the fort; the main body lies south of the terrain grid.',
      sources: [], facts: [`${SRC}: built in the 17th century by the Vijayanagara dynasty under Raja Hire Gowda; fortified by Hyder Ali and Tipu Sultan in the 18th century; captured by the British in 1791.`] },
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'The site as OpenStreetMap maps it now on Terrarium terrain: a thin outline, six wall fragments, the fort zone and nearby roads, clipped to a small grid that covers only the north edge of the fort.',
      basis: 'OSM ways and relation inside the grid; Terrarium DEM. Constructed view: written descriptions only.',
      conjecture: 'Heights are unknown (kerb-high). Missing: a plan with the seven walls and gates, wall heights, the tanks and temple, and terrain covering the whole hill (a re-fetch centred about 400 m south of the present origin).',
      sources: [], facts: [`${SRC}: the trek of about 3.5 km passes three defence walls or gateways before the fortress proper; the ASI is restoring the fort; the hill is described as the second largest monolith in Asia.`] },
  ];
}
