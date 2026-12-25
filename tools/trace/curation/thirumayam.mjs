// Curation for Thirumayam Fort (Pudukkottai district), Tamil Nadu. Evidence and conflicts: docs/research/thirumayam-pass.md.
// Tier T1 on the documented layer (three OSM wall ways, the Sathyamoorthy Perumal temple, terrain); a labelled constructed layer is drawn from written descriptions only.
import { carryOver, levelInlandWaters, pathLength } from './_common.mjs';

export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Thirumayam Fort (Tamil Nadu). Auto-T1 trace with light curation, tier T1 (OSM-mapped; no plan or survey was read, so T2 is blocked).',
  'Base: data/traces/thirumayam.trace.json (OSM ODbL; Terrarium z15, ~30 m terrain, so the rock outcrop is smoothed).',
  'Wall lines are OSM ways 583140590, 583140591 (closed ring) and 1002131205; they are map traces of the surviving walls.',
  'Constructed layer (eras 1687 and today, tinted): rampart on the three mapped lines, three gate openings on the ring at the written compass directions. Summit bastion, magazine and temples are not drawn.',
];

export default function curate(T, h) {
  const W = [['wall-16', 583140590], ['wall-17', 583140591], ['wall-22', 1002131205]];
  for (const [id, way] of W) h.byId(id).name = `Fort wall line · mapped (OSM way ${way}), height unknown`;
  try { levelInlandWaters(T, h); } catch (e) { console.error('thirumayam: levelInlandWaters skipped', e.message); }

  const ALL = ['1687', 'today'];
  const SRC = 'Wikipedia "Thirumayam Fort" and ancient-history-sites "Thirumayam Fort" (secondary; they agree on these points)';
  const lens = W.map(([id]) => pathLength(h.byId(id).path));
  const ring = h.byId('wall-17').path;
  // three gates written on the north, south and east: snapped to the ring vertex furthest in each compass direction (assumed position)
  const pick = (f) => ring.reduce((b, p) => (f(p) > f(b) ? p : b), ring[0]);
  // the extreme vertices of the mapped ring are narrow kinks, so the gate is put on the straight edge next to the extreme vertex
const nearEdge = (p) => { const i = ring.findIndex((q) => q === p), a = ring[(i + ring.length - 1) % ring.length], b = ring[(i + 1) % ring.length], m = (q) => [+((p[0] + q[0]) / 2).toFixed(1), +((p[1] + q[1]) / 2).toFixed(1)]; return Math.hypot(p[0] - a[0], p[1] - a[1]) > Math.hypot(p[0] - b[0], p[1] - b[1]) ? m(a) : m(b); };
  const G = [['north', pick((p) => p[1])], ['south', pick((p) => -p[1])], ['east', pick((p) => p[0])]].map(([d, p]) => [d, d === 'south' ? ring[20] : nearEdge(p)]);
  T.constructed = [
    ...W.map(([id, way], i) => ({ id: `c-wall-${i + 1}`, kind: 'wall', path: h.byId(id).path, closed: id === 'wall-17', thick: 3, merlon: true, src: `osm:way/${way}`, ev: 'schematic', conf: 0.2, eras: ALL,
      h: { v: 6, src: 'inferred', note: 'no source gives a wall height; 6 m is an assumed value for a stone-and-brick ring wall, not a measurement' },
      name: `Stone and brick rampart on mapped wall line ${i + 1} · schematic, 6 m assumed`,
      basis: `${SRC}: a ring fort originally of seven concentric walls, four surviving, built of small stone blocks and bricks, 1687. Drawn on the mapped line (OSM way ${way}, ${Math.round(lens[i])} m); the line is a map trace, not a survey.` })),
    ...G.map(([dir, at], i) => ({ id: `c-gate-${i + 1}`, kind: 'gate', wall: 'c-wall-2', at, w: 4, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL, ...(dir === 'south' ? { unreachableOk: true, unreachableNote: 'the south opening leads into ground closed in by the outer mapped wall lines, which have no mapped gate; the outer entrance is not documented, so it is not opened.' } : {}),
      name: `${dir[0].toUpperCase() + dir.slice(1)} gate · schematic opening`,
      basis: `${SRC}: three entrances, on the north, south and east. A 4 m opening is cut at the ring point furthest ${dir}; only the compass side is written, so the true position is not documented.` })),
  ];

  carryOver(T, '1687', ['marker-0', ...W.map(([id]) => id), 'building-19'].filter((id) => T.elements.some((e) => e.id === id)), { note: 'the present mapped walls are assumed to follow the fort built in 1687; four of the seven written walls survive and no plan was read' });

  T.eras = [
    { id: '1687', year: '1687', label: 'Fort as built by Sethupathi', short: '1687', lens: 'none',
      summary: 'The ring fort built in 1687 by Vijaya Raghunatha Sethupathi, shown as the mapped wall lines carried back with a schematic rampart and three gate openings.',
      basis: `${SRC}: built 1687 by Vijaya Raghunatha Sethupathi of Ramnad, later passed to Raghunatha Raya Tondaiman; seven concentric walls, four surviving; entrances north, south and east; about 40 acres; a bastion with a British-era cannon on the rock top.`,
      conjecture: `Constructed view: rampart (6 m assumed) on the three mapped lines (${Math.round(lens.reduce((a, b) => a + b, 0))} m) and three gate openings at assumed positions. Not drawn: the three missing concentric walls, the summit bastion (no count or shape written), the magazine chamber, the two rock-cut temples, the shrines and tanks (no positions). No wall length, height, thickness or moat is given by any source, and no plan was read; the Nayak/Pandya history on one tourism page is uncorroborated and not used.`,
      sources: [], facts: [`${SRC}: about 40 acres.`] },
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'The fort as OpenStreetMap maps it now on Terrarium terrain: three wall lines, the temple, roads and a stream.',
      basis: 'OSM ways inside the window; Terrarium DEM.',
      conjecture: 'Heights are unknown (kerb-high) on the documented layer. Missing: a plan of the concentric walls, gate and bastion positions and wall heights.',
      sources: [], facts: [] },
  ];
}
