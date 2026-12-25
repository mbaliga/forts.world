// Curation for Chitradurga Fort (Kallina Kote / Elusuttina Kote), Karnataka. Evidence: docs/research/chitradurga-pass.md.
// Tier T1 (located, partial): the base trace is centred on the Hidambeshwara Temple, so the "outline" is the ~35 m temple site, not the fort.
// The terrain grid covers only +-200 m (about 0.4 km2 of a ~6 km2 fort); mapped wall fragments are clipped to it.
import { carryOver, bastionRing } from './_common.mjs';

export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Chitradurga Fort (Elusuttina Kote), Karnataka. Auto-T1 trace with light curation, tier T1 (partial: only the central temple area is inside the +-200 m terrain grid).',
  'Base: data/traces/chitradurga.trace.json (OSM ODbL; Terrarium z15, ~30 m SRTM-derived terrain).',
  'The "outline" is OSM way 502086036 (Hidambeshwara Temple site, ~35 m), not the fort boundary. Seven mapped wall fragments, a retaining wall, one marker and a few buildings/roads are clipped to the grid.',
  'Constructed layer (eras 1779 and today, tinted): rampart on the mapped wall fragments, round towers along them, the Hidimbeshwara temple on its mapped footprint. Heights are assumptions with their rule stated. No gate is drawn (four named outer gates have no mapped position).',
];

const L = 195;
function clipPath(path, L) {
  const runs = []; let cur = [];
  for (let i = 1; i < path.length; i++) {
    const [x0, y0] = path[i - 1], [x1, y1] = path[i], dx = x1 - x0, dy = y1 - y0;
    let t0 = 0, t1 = 1, ok = true;
    for (const [p, q] of [[-dx, x0 + L], [dx, L - x0], [-dy, y0 + L], [dy, L - y0]]) {
      if (p === 0) { if (q < 0) ok = false; } else { const r = q / p; if (p < 0) { if (r > t1) ok = false; else if (r > t0) t0 = r; } else { if (r < t0) ok = false; else if (r < t1) t1 = r; } }
    }
    if (!ok || t0 >= t1) { if (cur.length > 1) runs.push(cur); cur = []; continue; }
    const a = [+(x0 + dx * t0).toFixed(1), +(y0 + dy * t0).toFixed(1)], b = [+(x0 + dx * t1).toFixed(1), +(y0 + dy * t1).toFixed(1)];
    if (!cur.length) cur.push(a); else if (t0 > 0) { if (cur.length > 1) runs.push(cur); cur = [a]; }
    cur.push(b);
  }
  if (cur.length > 1) runs.push(cur);
  return runs.sort((p, q) => q.length - p.length)[0] || null;
}

export default function curate(T, h) {
  h.byId('outline').name = 'Hidambeshwara Temple site · mapped (OSM way 502086036); this is the base-trace outline, not the fort boundary';
  h.byId('building-22').name = 'Hidambeshwara Temple · mapped footprint (OSM way 502086039)';
  h.byId('marker-1').name = 'Mint and Palegar Office · mapped point (OSM node 4929220816)';

  const clipped = [];
  for (const e of [...T.elements]) {
    if (e.kind === 'road' || e.kind === 'wall') {
      const c = clipPath(e.path, L);
      if (!c) { h.remove(e.id); continue; }
      if (c.length !== e.path.length || c.some((p, i) => p !== e.path[i])) { e.path = c; clipped.push(e.id); }
    }
  }
  for (const e of T.elements) {
    if (e.kind === 'wall') e.name = `Wall fragment · mapped (${e.src.replace('osm:', 'OSM ')})${clipped.includes(e.id) ? ', clipped to the terrain grid' : ''}`;
    if (e.kind === 'retaining-wall') e.name = 'Retaining wall · mapped (OSM way 502086041)';
    if (e.kind === 'road' && !e.name) e.name = `Path · mapped (${e.src.replace('osm:', 'OSM ')}), clipped to the terrain grid`;
  }
  // roads that run outside the grid can name the fort; the named long road (way 93655505) was dropped above
  const WALLS = T.elements.filter((e) => e.kind === 'wall');
  const ALL = ['1779', 'today'];
  const SRC = 'Wikipedia "Chitradurga Fort" (secondary)';
  const wallBasis = `${SRC}: seven concentric walls (Elusuttina Kote), about 8 km in total, 5 to 13 m high, mud walls strengthened with granite in the 18th century. Only fragments are mapped inside the grid, so the rampart is drawn on those lines; the other circuits are not drawn.`;
  T.constructed = [
    ...WALLS.map((w, i) => ({ id: `c-wall-${i + 1}`, kind: 'wall', path: w.path, closed: false, thick: 3.5, merlon: true, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL, replaces: [w.id],
      h: { v: 8, src: 'inferred', note: 'the written range is 5 to 13 m with no per-circuit figure; 8 m is a mid-low assumption for a hill-slope circuit' },
      name: `Rampart on mapped wall fragment ${i + 1} · schematic, 8 m assumed`, basis: wallBasis })),
    ...WALLS.flatMap((w, i) => bastionRing({ path: w.path, closed: false, spacing: 45, r: 3.5, h: 10, hNote: 'assumed a little above the 8 m rampart; sources speak of about 2,000 watch towers without sizes', eras: ALL, idPrefix: `c-tower-${i + 1}`,
      basis: `${SRC}: about 2,000 watch towers and archer embrasures along the walls. Spacing and radius are assumptions; positions are not documented.` })),
    { id: 'c-temple', kind: 'building', poly: h.byId('building-22').poly, roof: 'flat', merlon: false, src: 'osm:way/502086039', ev: 'schematic', conf: 0.2, eras: ALL, unreachableOk: true, unreachableNote: 'a solid schematic temple block with no door drawn; look at it from the paved court.',
      h: { v: 6, src: 'inferred', note: 'no height is given; a small stone shrine mass of about 6 m is assumed' },
      name: 'Hidimbeshwara Temple · schematic mass, 6 m assumed', basis: `${SRC}: Hidimbeshwara is considered the oldest of the fort's temples and keeps a tooth attributed to Hidimba and a large iron drum. Drawn as a plain block on the OSM footprint; no elevation or plan was read.` },
  ];
  for (const e of T.constructed) if (e.kind === 'wall') e.thick = 3.5;

  carryOver(T, '1779', [...WALLS.map((w) => w.id), 'building-22', 'outline'], { note: 'the mapped line is assumed unchanged since 1779; no earlier plan was found', drop: [] });

  T.eras = [
    { id: '1779', year: '1779', label: 'Nayaka fort at Hyder Ali\'s capture', short: '1779', lens: 'none',
      summary: 'The fort of the Nayakas of Chitradurga when Hyder Ali took it in 1779, after attacks in 1760 and 1770: seven concentric walls and the old Hidimbeshwara temple.',
      basis: 'Documented layer: only the mapped wall fragments and temple, carried back (inferred). Constructed layer: written descriptions only.',
      conjecture: 'Only a ~400 m square of a ~6 km2 fort is inside the terrain grid. Not drawn: the other six circuits, the four named outer gates (Rangayyana, Siddayyana, Ucchangi, Lalkote), the other temples, tanks (Akka-Thangi), granaries, the Obavva window, the masjid; none has a mapped or plan position.',
      sources: [], facts: [`${SRC}: Hyder Ali attacked in 1760, 1770 and captured the fort in 1779; Madakari Nayaka V (1758-1779) was the last Nayaka ruler.`, `${SRC}: walls were originally mud and strengthened with granite slabs in the 18th century.`] },
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'The site as OpenStreetMap maps it now on Terrarium terrain: the Hidambeshwara temple, wall fragments and paths near the fort centre. The fort is ASI-managed.',
      basis: 'OSM ways inside the window; Terrarium DEM. Constructed view: written descriptions only.',
      conjecture: 'Heights are unknown (kerb-high) on the documented layer. Missing: a plan with the seven circuits and gates, a wider (about 1.5 km) trace, wall heights.',
      sources: [], facts: [`${SRC}: the British garrisoned the fort from 1799 to 1809, then it returned to Mysore; the masjid dates to Hyder Ali's rule.`] },
  ];
}
