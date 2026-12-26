// Curation for Jalore Fort, Rajasthan. Evidence: docs/research/jalore-fort-q98915208-pass.md.
// Tier T1 on the documented layer (OSM wall circuit way 535903055 about 1.35 km, a small mapped castle outline, terrain). Constructed layer: a single rampart on the mapped circuit; gates and bastions are written but have no position or count, so none is drawn.
export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Jalore Fort, Jalore, Rajasthan. Auto-T1 trace (rebuilt 2026-12-27 on the r=1400 geometry) with light curation, tier T1 (outline + mapped wall circuit); T2 is blocked on a plan.',
  'Base: data/traces/jalore-fort-q98915208.trace.json (OSM ODbL; Terrarium z15, ~30 m terrain). The wall line used is the mapped circuit (188 vertices, about 1.35 km, closed).',
  'Constructed layer (eras 1311 and today, tinted): the circuit as a rampart (6.1 m, the written approach height, applied to the whole circuit as an assumption). The four gates, the bastions and the serpentine ascent are written but not located: not drawn.',
];

export default function curate(T, h) {
  const O = h.byId('outline');
  O.name = 'Mapped castle outline (OSM way 535952432)';
  const W = h.byId('wall-2');
  W.name = 'Fort wall circuit · mapped (OSM way 535903055)';
  const ALL = ['1311', 'today'];
  const SRC = 'Wikipedia "Jalore Fort" and travel-rajasthan.com (both secondary)';
  T.constructed = [
    { id: 'c-wall', kind: 'wall', path: W.path, closed: true, thick: 4, merlon: true, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL, unreachableOk: true, unreachableNote: 'a solid schematic rampart ring with no gate cut (no gate position is mapped or written); seen from outside.',
      h: { v: 6.1, src: 'inferred', note: 'the sources give a single rampart 6.1 m (20 ft) high at the approach; that figure is applied to the whole circuit as an assumption. Thickness 4 m is assumed.' },
      name: 'Rampart on the mapped circuit · schematic, 6.1 m assumed', basis: `${SRC}: a fort on a hill about 336 m high, walled by a single rampart 6.1 m (20 ft) high at the approach, with four gates and bastions mounted with cannon. The ring is the mapped OSM wall way; a mapped line is not a surveyed wall.` },
  ];
  { T.diffs ||= {}; T.diffs['1311'] = { remove: T.elements.filter((x) => x.id !== 'outline' && x.id !== 'wall-2').map((x) => x.id), add: [], modify: { outline: { ev: 'inferred', conf: 0.3, name: 'Mapped castle outline · carried back, inferred', note: 'the present mapped outline assumed unchanged; no early plan was read' }, 'wall-2': { ev: 'inferred', conf: 0.3, name: 'Wall circuit · carried back, inferred', note: 'the present mapped circuit assumed unchanged; no early plan was read' } } }; }
  T.eras = [
    { id: '1311', year: '1311', label: 'Khilji conquest', short: '1311', lens: 'none',
      summary: 'Jalore at the Khilji conquest of 1311: a hill fort of Parmar origin (8th-10th century in the sources) on a hill about 336 m high, walled by a single rampart and entered by a long serpentine ascent from the north.',
      basis: 'Documented layer: the mapped wall circuit carried back (inferred). Constructed layer: written descriptions only.',
      conjecture: 'The two sources disagree on the four gate names (Suraj, Dhruv, Chand, Sire vs Dhruv, Suraj, Siroh, Bal). No gate position, bastion count or plan was read. Not drawn: the gates, the bastions and their cannon, the 2-3 km ascent, the inner buildings and tanks. Rampart height and thickness are assumptions.',
      sources: [], facts: [`${SRC}: the fort fell to the Khilji army in 1311.`] },
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'The site as OpenStreetMap maps it now on Terrarium terrain: the wall circuit, a small castle outline, paths and a few buildings.',
      basis: 'OSM ways inside the window; Terrarium DEM. Constructed view: written descriptions only.',
      conjecture: 'Heights are unknown on the documented layer. Missing: a plan of the gates and bastions; measured wall heights.',
      sources: [], facts: [] },
  ];
}
