// Curation for Derawar Fort, Bahawalpur, Punjab, Pakistan (batch-0 run, 2026-11-15). Evidence: docs/research/derawar-pass.md.
// Tier T1 (outline+walls); no plan or survey was read in this run, so nothing is placed that OSM does not map. The outline is OSM relation 21780524 (historic=fort, Q2474542, about 223 x 205 m). 13 wall lines, 10 paths, 11 buildings and one water body are kept.
import { levelInlandWaters, bastionRing, pathLength } from './_common.mjs';

export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Derawar Fort, Bahawalpur, Punjab, Pakistan. Auto-T1 trace with light curation, tier T1 (outline+walls); T2 is blocked on a plan.',
  'Base: data/traces/derawar.trace.json (OSM ODbL; Terrarium z15, ~30 m SRTM-derived terrain, so scarps are smoothed).',
  'The outline is OSM relation 21780524 (historic=fort, Q2474542, about 223 x 205 m). 13 wall lines, 10 paths, 11 buildings and one water body are kept.',
];

export default function curate(T, h) {
  h.byId('outline').name = 'Fort outline · mapped (OSM relation 21780524)';
  { const m = h.byId('wall-5'); m.unreachableOk = true; m.unreachableNote = 'the Abbasi Mosque enclosure (OSM way 327008237) is a closed wall with no mapped gate, so its interior cannot be walked to; no gate is invented.'; }
  try { levelInlandWaters(T, h); } catch (e) { console.error('derawar: levelInlandWaters skipped', e.message); }
  // ---- constructed layer (run 2026-12-10): rampart and 40 round bastions on the mapped wall line, written descriptions only
  const W = h.byId('wall-1').path;
  const ALL = ['1733', 'today'];
  const SRC = 'Wikipedia "Derawar Fort" (secondary) and Dawn, "Derawar Fort: living to tell the tale" (2011)';
  const L = pathLength(W, false);
  T.constructed = [
    { id: 'c-wall', kind: 'wall', path: [...W], closed: true, thick: 4, merlon: true, src: 'inferred', ev: 'schematic', conf: 0.2, eras: ALL,
      h: { v: 30, src: 'inferred', note: 'Wikipedia: walls "stand up to thirty metres high"; this is a stated upper bound, used as written because no other height exists. The real height varies.' },
      name: 'Brick rampart on the mapped wall line · schematic, 30 m assumed (stated upper bound)', basis: `${SRC}: a square fort of clay bricks, rebuilt to its present form by Nawab Sadeq Muhammad Khan I in 1732 (Wikipedia) or 1733 (Dawn). The line is the OSM wall way 170220501; thickness (4 m) is an assumption, none is given.` },
    ...bastionRing({ path: W, closed: true, spacing: L / 40, r: 5, h: 30, hNote: 'Wikipedia: forty circular bastions stand 30 m high', eras: ALL, idPrefix: 'c-bastion',
      basis: `${SRC}: forty circular bastions, ten on each side. They are spaced evenly along the mapped line, which is a reading: real positions are not documented. Radius (5 m) is an assumption.` }),
  ];
  T.__notDrawn = 'main gate (no position or form given), underground passage and lodgings, baradari, palace, any well or tank, interior buildings other than the mapped footprints';
  T.diffs ||= {};
  T.diffs['1733'] = { remove: T.elements.filter((x) => x.id !== 'outline').map((x) => x.id), add: [], modify: { outline: { ev: 'inferred', conf: 0.3, name: 'Fort outline · carried back, inferred', note: 'the mapped outline assumed unchanged since the 1733 rebuilding; no earlier plan was found' } } };

  T.eras = [
    { id: '1733', year: '1733', label: 'Rebuilt by Nawab Sadeq Muhammad Khan I', short: '1733', lens: 'none',
      summary: 'The square clay-brick fort as rebuilt by the Abbasi Nawab: a high rampart with forty round bastions, ten on each side.',
      basis: 'Documented layer: the mapped outline, carried back (inferred). Constructed layer: written descriptions only.',
      conjecture: `Not drawn: ${T.__notDrawn}. The mapped wall line is about ${Math.round(L)} m round, while Wikipedia states a perimeter of 1500 m; the discrepancy is unresolved and the mapped line is used. 1732 (Wikipedia) vs 1733 (Dawn) for the rebuilding is unresolved.`,
      sources: [], facts: [`${SRC}: the Bhati fort of the 9th century was taken by Sadeq Muhammad Khan I in 1733 and rebuilt; lost to the Nawab in 1747 and reclaimed by Mubarak Khan in 1804.`] },
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'The site as OpenStreetMap maps it now, on Terrarium terrain.',
      basis: 'OSM ways and relations inside the window; Terrarium DEM.',
      conjecture: 'Heights are unknown (kerb-high). Missing: A survey plan for the bastions (the fort is commonly described as having 40), the gate, the mosque and the Nawab palace, and wall heights.',
      sources: [],
      facts: [] },
  ];
}
