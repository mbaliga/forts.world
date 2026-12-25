// Curation for Akola Fort (Asadgad), Akola, Maharashtra. Evidence: docs/research/akola-fort-q4701516-pass.md.
// Tier T1, location-only: OpenStreetMap has no outline or wall for the fort, so the documented layer is the mapped river, roads and terrain.
// The constructed layer is one river-front rampart on the mapped Morna line (written sources: only the stretch along the river survives); nothing else has a position.
import { carryOver } from './_common.mjs';

export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Akola Fort (Asadgad, earlier Korbandh), Akola, Maharashtra. Auto-T1 trace with light curation, tier T1 (location-only); T2 is blocked on a plan.',
  'Base: data/traces/akola-fort-q4701516.trace.json (OSM ODbL; Terrarium z15, ~30 m SRTM-derived terrain, so scarps are not resolved).',
  'OSM maps no fort outline, wall, gate or bastion here. Kept as mapped: the Morna river polygons and roads, clipped to the 400 m terrain grid (the long river line and the parts outside the grid are dropped as hanging).',
  'Constructed layer (eras 1698 and today, tinted): one schematic river-front rampart offset from the mapped Morna line. Height is an assumption with its rule stated; the gates, bastions, hawakhana and Eidgah are not drawn (no position in any source read).',
];

const LIM = 195;
const inside = (p) => Math.abs(p[0]) <= LIM && Math.abs(p[1]) <= LIM;
// clip a polyline to the grid box: keep the runs of points inside
function clipLine(path) { const runs = []; let cur = []; for (const p of path) { if (inside(p)) cur.push(p); else { if (cur.length > 1) runs.push(cur); cur = []; } } if (cur.length > 1) runs.push(cur); return runs; }
// Sutherland-Hodgman against the box
function clipPoly(poly) {
  const edges = [[0, 1, LIM], [0, -1, LIM], [1, 1, LIM], [1, -1, LIM]]; // axis, sign, limit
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
  // the long OSM waterway line is mostly outside the grid; the river is kept as the two mapped water polygons
  const river = h.byId('waterway-1').path.slice();
  h.remove('waterway-1');
  // clip roads
  for (const r of h.all('road').slice()) {
    const runs = clipLine(r.path);
    h.remove(r.id);
    runs.forEach((run, i) => h.add({ ...r, id: runs.length > 1 ? `${r.id}-${i}` : r.id, path: run }));
  }
  // clip water polygons
  for (const w of h.all('water').slice()) {
    const q = clipPoly(w.poly); h.remove(w.id);
    if (q.length >= 3) h.add({ ...w, poly: q, name: 'Morna river · mapped (OSM water polygon, clipped to the terrain grid)' });
  }
  const bank = river.filter(inside);
  // inland water level: lowest DEM value on the outline (derived, not mapped)
  for (const w of h.all('water')) { if (w.level != null) continue; const g = w.poly.map((p) => h.ground(p[0], p[1])).filter(Number.isFinite); if (g.length) { w.level = +Math.min(...g).toFixed(1); w.note = `Level ${w.level} m derived (lowest DEM value on the outline), not mapped.`; } }

  const ALL = ['1698', 'today'];
  const SRC = 'Wikipedia "Akola Fort" and durgbharari.in "Akola" (secondary)';
  const wallPath = h.offsetPath(bank, -40).filter(inside); // left of the downstream direction = the north-west bank, 40 m off the mapped river line
  T.constructed = [
    { id: 'c-wall', kind: 'wall', path: wallPath, closed: false, thick: 3, merlon: true, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL,
      h: { v: 8, src: 'inferred', note: 'no wall height is given in any source read; 8 m is a round assumption for a stone-and-brick fort wall of this kind, not a measurement' },
      name: 'River-front rampart along the Morna · schematic, 8 m assumed',
      basis: `${SRC}: the walls were stone below and brick above, and only the stretch along the Morna river survives. No wall line is mapped, so a short rampart is drawn 40 m from the mapped Morna line on its north-west bank; its position and length are assumptions.`,
      unreachableOk: true, unreachableNote: 'a short free-standing schematic wall; walk beside it.' },
  ];

  carryOver(T, '1698', T.elements.filter((e) => e.kind === 'water').map((e) => e.id), { note: 'the present mapped river assumed unchanged since 1698; the Morna may have shifted' });

  T.eras = [
    { id: '1698', year: '1698', label: 'Asad Khan rebuild', short: '1697-98', lens: 'none',
      summary: 'The fort as rebuilt by Asad Khan under Aurangzeb in 1697 and completed in 1698: a stone-and-lime fort renamed Asadgadh, on the bank of the Morna. Only a river-front rampart is drawn.',
      basis: 'Documented layer: the mapped river carried back (inferred). Constructed layer: one rampart from written descriptions.',
      conjecture: 'No plan, survey or early view was read. Not drawn: the enclosure on the other sides (Asad Khan "fortified all four sides"), the gates Dahihanda, Balapur, Agarves and Gajwes, the Asad, Fateh (Panch) and Agarves bastions, the five river-hill towers, the hawakhana and the Eidgah, because no source gives a position, and the wall height and length are assumptions.',
      sources: [], facts: [`${SRC}: Asad Khan seized the fort about 1695; the Dahi Handa gate inscription gives the rebuilding as 1697 (1114 AH), and the Eidgah inscription says Khawja Abdul Latif finished it in 1698 (1116 AH). The older name was Korbandh.`] },
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'The site as OpenStreetMap maps it now on Terrarium terrain: the Morna river and roads only; no fort outline is mapped. The fort is dilapidated, with the Agarves gate, parts of the ramparts along the river and some bastions standing.',
      basis: 'OSM ways inside the window; Terrarium DEM. Constructed view: written descriptions only.',
      conjecture: 'Heights are unknown (kerb-high). Missing: the fort outline, wall circuit, gates and bastions; wall heights.',
      sources: [], facts: [`${SRC}: dismantled by the British about 1870; a district gazetteer of 1910 reports the central hawakhana used as a school; Arthur Wellesley camped here in 1803 before the battle of Argaon (Wikipedia spelling).`] },
  ];
}
