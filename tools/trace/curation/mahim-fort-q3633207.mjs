// Curation for Mahim Fort, Mumbai. Evidence: docs/research/gingee-mahim-khanderi-pass.md.
// Tier T1 (location-only scene with one mapped wall way of about 253 m, buildings, coast). Constructed layer: a low rampart on that wall only.
export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Mahim Fort, Mumbai. Auto-T1 trace (location-only: no closed historic way found) with light curation, tier T1; T2 is blocked on a plan.',
  'Base: data/traces/mahim-fort-q3633207.trace.json (OSM ODbL; Terrarium z15, ~30 m terrain). One mapped wall way (about 253 m), 30 mapped buildings, the coast.',
  'Constructed layer (eras 1684 and today, tinted): the mapped wall as a low coastal rampart (5 m, assumed). No gate, bastion or ground plan is written with a position: not drawn.',
];
export default function curate(T, h) {
  const W = h.byId('wall-6');
  W.name = 'Fort wall · mapped (OSM wall way, about 253 m)';
  const ALL = ['1684', 'today'];
  const SRC = 'Wikipedia "Mahim Fort" (secondary)';
  T.constructed = [
    { id: 'c-wall', kind: 'wall', path: W.path, closed: false, thick: 3, merlon: true, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL, unreachableOk: true,
      unreachableNote: 'a solid schematic rampart stretch with no gate cut (no gate position is written or mapped); seen from outside.',
      h: { v: 5, src: 'inferred', note: 'no wall height is written (the 25 m in the infobox is the site, not the wall); 5 m is an assumption for a coastal battery wall. Thickness 3 m assumed' },
      name: 'Rampart on the mapped wall · schematic, 5 m assumed',
      basis: `${SRC}: a coastal fort and land battery on Mahim Bay, of basalt and lime mortar, origins unclear (13th century in the infobox); strengthened by the English under Sir Thomas Grantham in 1684; in 1772 it held 100 soldiers and 30 cannons. Only the mapped wall way is drawn.` },
  ];
  { T.diffs ||= {}; const keep = ['wall-6'];
    T.diffs['1684'] = { remove: T.elements.filter((x) => !keep.includes(x.id)).map((x) => x.id), add: [], modify: { 'wall-6': { ev: 'inferred', conf: 0.3, name: 'Fort wall · carried back, inferred', note: 'the present mapped wall assumed unchanged; no early plan was read' } } }; }
  T.eras = [
    { id: '1684', year: '1684', label: 'English strengthening', short: '1684', lens: 'none',
      summary: 'Mahim Fort in 1684, when the English strengthened it under Sir Thomas Grantham: a coastal battery on the bay, of basalt, guarding the passage to Bombay.',
      basis: 'Documented layer: the mapped wall carried back (inferred). Constructed layer: written description only.',
      conjecture: 'No plan or early view was read; the origin is unclear in the source. Not drawn: gates, bastions, cannon positions, the 1772 garrison, any ground plan beyond the mapped wall. Height and thickness are assumptions.',
      sources: [], facts: [`${SRC}: strengthened in 1684 under Sir Thomas Grantham; a Portuguese attack was repelled in 1772.`] },
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'The site as OpenStreetMap maps it now on Terrarium terrain: one wall stretch, the coast and the dense buildings around the dargah.',
      basis: 'OSM ways inside the window; Terrarium DEM. Constructed view: written description only.',
      conjecture: 'Heights unknown on the documented layer. Parts of the fort have caved in through tidal erosion (secondary source); the original circuit is not mapped.',
      sources: [], facts: [] },
  ];
}
