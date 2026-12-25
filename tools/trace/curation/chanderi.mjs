// Curation for Chanderi Fort (Kirti Durg), Ashoknagar district, Madhya Pradesh. Evidence and gaps: docs/research/chanderi-pass.md.
// Tier T1 on the documented layer (OSM fort relation outline, one mapped wall line, terrain); a labelled constructed layer (rampart only) is drawn from written descriptions.
import { carryOver, levelInlandWaters } from './_common.mjs';

export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Chanderi Fort (Kirti Durg), Ashoknagar, Madhya Pradesh. Auto-T1 trace with light curation, tier T1; T2 is blocked on a plan.',
  'Base: data/traces/chanderi.trace.json (OSM ODbL; Terrarium z15, ~30 m SRTM-derived terrain). The terrain grid is 900 m square (x,y -450..450) but the OSM fort relation 9972531 reaches about 540 m from the origin:',
  'wall lines and footprints that leave the grid are clipped or dropped, and the outline itself is kept as mapped. A base trace of radius about 650 m is needed to cover the whole outline.',
  'Constructed layer (eras 1528 and today, tinted): a rampart on the parts of the outline inside the grid, height assumed. No gate or building is drawn: Khooni Darwaza, Hawa Paur, Kati Ghati and the Jauhar memorial are named in writing but none has a mapped or plan position.',
];

const G = 442; // trace grid is -450..450; keep a margin
const inGrid = (p) => Math.abs(p[0]) < G && Math.abs(p[1]) < G;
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
  O.name = 'Chanderi Fort outline · mapped (OSM relation 9972531)';
  O.note = 'The OSM fort relation (Q2721669); a mapped boundary, not a surveyed wall. About 540 m from the origin at its farthest, beyond the 450 m terrain grid on every side.';
  for (const e of [...T.elements]) {
    if (e.kind === 'wall' && e.path) { if (e.path.every(inGrid)) continue; const runs = clipRuns(e.path, false); if (!runs.length) { h.remove(e.id); continue; } e.path = runs.sort((a, b) => len(b) - len(a))[0]; e.note = `${e.note ? e.note + ' ' : ''}Clipped to the terrain grid: the mapped line continues beyond it.`; }
    else if (e.poly && e.kind !== 'outline' && !e.poly.every(inGrid)) h.remove(e.id); // the "Old Fort (Kila)" zone straddles the grid edge
    else if (e.kind === 'road' && e.path && !e.path.every(inGrid)) { const runs = clipRuns(e.path, false); if (!runs.length) { h.remove(e.id); continue; } e.path = runs.sort((a, b) => len(b) - len(a))[0]; }
  }
  try { levelInlandWaters(T, h); } catch (e) { console.error('chanderi: levelInlandWaters skipped', e.message); }

  const ALL = ['1528', 'today'];
  const SRC = 'Wikipedia "Chanderi fort", Defindia "Chanderi Chronicles" and Hidden Routes (secondary)';
  const runs = clipRuns(O.poly, true).filter((r) => len(r) > 60);
  T.constructed = runs.map((r, i) => ({ id: `c-wall-${i + 1}`, kind: 'wall', path: r, thick: 5, merlon: true, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL,
    h: { v: 8, src: 'inferred', note: 'no wall height is written in any source read; 8 m is an assumed curtain on a scarped sandstone hill (the 18 m "parapet drop" at Khooni Darwaza in Hidden Routes is a drop to the slope, not a wall height)' },
    name: `Rampart ${i + 1} on the mapped outline · schematic, 8 m assumed`,
    unreachableOk: [3, 4, 5].includes(i + 1), unreachableNote: [3, 4, 5].includes(i + 1) ? 'a schematic stretch at the east edge of the terrain grid that the walk graph does not reach (steep scarp or grid edge); the rampart is drawn but cannot be walked to.' : undefined,
    basis: `${SRC}: a continuous rampart of about 5 km perimeter on a sandstone hill rising 71 m above the town, with cliffs on much of its circuit. No wall line is surveyed here, so the rampart follows the OSM fort outline and stops where the terrain grid ends.` }));

  // 1528 (Babur's siege): only the mapped outline and wall line carried back; no earlier plan was found
  const keep = ['outline', 'wall-4'].filter((id) => T.elements.some((e) => e.id === id));
  carryOver(T, '1528', keep, { note: 'the present mapped line assumed unchanged since 1528; no earlier plan was found' });

  T.eras = [
    { id: '1528', year: '1528', label: "Medini Rai's fort at Babur's siege", short: 'Siege 1528', lens: 'none',
      summary: "The fort held by Medini Rai when Babur besieged it in January 1528: an outer fortress that fell at night and an upper fort taken next morning, followed by the jauhar of the garrison's women.",
      basis: 'Documented layer: the mapped outline and wall line, carried back (inferred). Constructed layer: a rampart from written descriptions only.',
      conjecture: 'No plan, survey or early view was read. The wall line, its height, the split between outer fortress and upper fort, and every gate position are not drawn from evidence. Not drawn: Khooni Darwaza, Hawa Paur, Kati Ghati (rock-cut pass southwest of the fort; sources disagree on its size), the Jauhar memorial, Babur\'s road cut for cannon, the skull tower, the Baradari.',
      sources: [], facts: ['Wikipedia "Battle of Chanderi": siege from 20 January 1528 after Khanwa; Medini Rai refused Shamsabad in exchange; the outer fortress fell at night and the upper fort the next morning; jauhar followed.', 'Defindia: Babur\'s forces cut a road through the hill to position cannon; over 600 Rajput women are given for the jauhar.'] },
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'The site as OpenStreetMap maps it now on Terrarium terrain: the fort outline and one wall line along its western side.',
      basis: 'OSM relation and way inside the 900 m terrain grid; Terrarium DEM. Constructed view: written descriptions only.',
      conjecture: 'Heights are unknown (kerb-high) on the documented layer. Missing: a plan with the wall circuit, gates and buildings; wall heights; the part of the outline beyond the grid (all sides).',
      sources: [], facts: ['Wikipedia "Chanderi fort": the hill rises 71 m above the town; Khooni Darwaza is the main gate; a gateway called katti-ghatti is cut through the hillside southwest of the fort; Sir Hugh Rose retook the town on 14 February 1858.'] },
  ];
}
