// Curation for Lakhpat Fort (Lakhpat, Kutch, Gujarat). Evidence and conflicts: docs/research/lakhpat-fort-pass.md.
// Tier T1 on the documented layer (OSM wall circuit, terrain); a labelled constructed layer is drawn from written descriptions only.
import { carryOver, levelInlandWaters, sampleAlong, pathLength } from './_common.mjs';

export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Lakhpat Fort (Kutch, Gujarat). Auto-T1 trace with light curation, tier T1 (OSM-mapped circuit; no plan or survey was read, so T2 is blocked).',
  'Base: data/traces/lakhpat-fort-q98871090.trace.json (OSM ODbL; Terrarium z15, ~30 m terrain, 900 m window).',
  'The wall circuit is OSM way 128728155 (3.8 km mapped; the written circumference is 7 km). Only the part inside the 900 m terrain window can stand on the terrain grid and is drawn.',
  'Constructed layer (eras 1801 and today, tinted): rampart 6.1 m (20 ft, one secondary source) on the mapped line inside the window, and round towers at the written average spacing. The four gates have no written position or name and are not drawn.',
];

// parts of a polyline inside the square |x|,|y| <= lim (Liang-Barsky per segment, consecutive pieces joined)
function clipToBox(path, lim) {
  const out = []; let cur = [];
  for (let i = 1; i < path.length; i++) {
    const [x0, y0] = path[i - 1], [x1, y1] = path[i], dx = x1 - x0, dy = y1 - y0;
    let t0 = 0, t1 = 1, ok = true;
    for (const [p, q] of [[-dx, x0 + lim], [dx, lim - x0], [-dy, y0 + lim], [dy, lim - y0]]) {
      if (p === 0) { if (q < 0) ok = false; } else { const r = q / p; if (p < 0) { if (r > t1) ok = false; else if (r > t0) t0 = r; } else { if (r < t0) ok = false; else if (r < t1) t1 = r; } }
    }
    if (!ok) { if (cur.length > 1) out.push(cur); cur = []; continue; }
    const a = [+(x0 + dx * t0).toFixed(1), +(y0 + dy * t0).toFixed(1)], b = [+(x0 + dx * t1).toFixed(1), +(y0 + dy * t1).toFixed(1)];
    if (!cur.length) cur.push(a); else if (t0 > 0) { out.push(cur); cur = [a]; }
    cur.push(b);
    if (t1 < 1) { out.push(cur); cur = []; }
  }
  if (cur.length > 1) out.push(cur);
  return out;
}

export default function curate(T, h) {
  h.byId('wall-3').name = 'Fort wall circuit · mapped (OSM way 128728155), height unknown';
  try { levelInlandWaters(T, h); } catch (e) { console.error('lakhpat: levelInlandWaters skipped', e.message); }

  for (const id of ['sea-0', 'sea-1']) { const e = T.elements.find((x) => x.id === id); if (e) { e.unreachableOk = true; e.unreachableNote = 'open water beside the town; not a place to walk to.'; } }
  const ALL = ['1801', 'today'];
  const SRC = 'Wikipedia "Lakhpat" and Live History India "Lakhpat: The Last Bastion" (2018; the 20-foot, four-gate and 24-tower figures are from this one source)';
  const full = h.byId('wall-3').path;
  const LIM = 445; // terrain grid is +-450 m
  const parts = clipToBox(full, LIM).filter((p) => pathLength(p) > 20);
  const drawn = parts.reduce((a, p) => a + pathLength(p), 0);
  const HN = { v: 6.1, src: 'inferred', note: 'assumed from the written "20-foot-tall walls" (6.1 m; Live History India only, Wikipedia says only "of considerable height but not thick"); applied uniformly, not measured here' };
  T.constructed = parts.map((p, i) => ({ id: `c-wall-${i + 1}`, kind: 'wall', path: p, closed: false, thick: 3, merlon: true, src: 'osm:way/128728155', ev: 'schematic', conf: 0.2, eras: ALL, h: HN,
    name: `Fort rampart, mapped circuit part ${i + 1} · schematic, 6.1 m assumed`,
    basis: `${SRC}: walls enclosing the town, "of considerable height but not thick" (Wikipedia), 20 feet tall (Live History India), built of hard brown stone, an irregular polygon. Drawn on the mapped line (OSM way 128728155, ${Math.round(pathLength(p))} m of ${Math.round(pathLength(full))} m mapped); the line is a map trace, not a survey. Thickness 3 m is a drawing value, not a source.` }));
  // 24 round watchtowers over a 7 km circumference: about 290 m apart on average; positions are not written
  const spacing = Math.round(7000 / 24);
  const towers = sampleAlong(full, spacing, { closed: false, start: 0.5 }).filter((s) => Math.abs(s.at[0]) < LIM - 10 && Math.abs(s.at[1]) < LIM - 10);
  towers.forEach((s, i) => T.constructed.push({ id: `c-tower-${i + 1}`, kind: 'tower', at: s.at, r: 5, merlon: true, src: 'inferred', ev: 'schematic', conf: 0.15, eras: ALL,
    h: { v: 8, src: 'inferred', note: 'assumed a little above the 6.1 m written wall height; no source gives a tower height' },
    name: `Round tower ${i + 1} · schematic, 8 m assumed`,
    basis: `${SRC}: the fort is "defended by round towers" (Wikipedia) and has twenty-four watchtowers on a 7 km circumference (Live History India). Placed at the written average spacing (about ${spacing} m) along the mapped line; individual positions are not documented and are not evidence.` }));
  console.error(`lakhpat: ${parts.length} wall parts ${Math.round(drawn)} m of ${Math.round(pathLength(full))} m; ${towers.length} towers inside the window`);

  carryOver(T, '1801', ['wall-3'], { note: 'the present mapped circuit is assumed to follow the fort as rebuilt and enlarged in 1801; no plan of that date was read' });
  T.eras = [
    { id: '1801', year: '1801', label: 'Fort rebuilt by Fateh Muhammad', short: '1801', lens: 'none',
      summary: 'The walled town of Lakhpat as rebuilt and enlarged in 1801, shown as the mapped circuit carried back with a schematic rampart and round towers.',
      basis: `${SRC}: walls rebuilt and enlarged in 1801 by Fateh Muhammad (Wikipedia; Live History India calls it a new build), in good repair in 1820; 7 km circumference, 20 ft walls, four gates and 24 watchtowers (Live History India).`,
      conjecture: `Constructed view: rampart (6.1 m assumed) on ${Math.round(drawn)} m of the mapped circuit that lies inside the 900 m terrain window, and ${towers.length} round towers at the average written spacing. Not drawn: the four gates (no names or positions in either source), the part of the circuit outside the window, wall thickness, and buildings inside (the Gurudwara with its 34 m Nishan Saheb, Pir Ghaus Muhammad's tomb, the nine-domed dargah: written, not placed). Sources conflict: the mapped circuit is 3.8 km against the written 7 km; 1801 is a rebuild (Wikipedia) or a first build (Live History India).`,
      sources: [], facts: [`${SRC}: 7 km circumference; 20 ft walls; four gates; 24 watchtowers.`] },
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'The walled town as OpenStreetMap maps it now on Terrarium terrain: the wall circuit and a few buildings.',
      basis: 'OSM ways inside the window; Terrarium DEM.',
      conjecture: 'Heights are unknown (kerb-high) on the documented layer. Missing: a plan, gate and tower positions, the circuit beyond the window, wall thickness and heights.',
      sources: [], facts: [] },
  ];
}
