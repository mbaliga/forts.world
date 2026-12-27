// Curation for Khanderi (Khanderi Fort), island off Alibag, Maharashtra. Evidence: docs/research/gingee-mahim-khanderi-pass.md.
// Tier T1 (mapped island fort outline OSM way 281255137, coast, three small buildings, terrain). Constructed layer: a rampart on the outline.
export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Khanderi Fort, island off Alibag. Auto-T1 trace with light curation, tier T1 (mapped outline, no plan); T2 is blocked on a plan.',
  'Base: data/traces/khanderi.trace.json (OSM ODbL; Terrarium z15, ~30 m terrain; bathymetry clamped to -3 m). The outline is OSM way 281255137 (historic=fort).',
  'Constructed layer (eras 1679 and today, tinted): the outline as a rampart (5 m, assumed). Gates, bastions, wells, temple and the 1867 lighthouse are written but not located: not drawn.',
];
export default function curate(T, h) {
  const O = h.byId('outline');
  O.name = 'Fort outline · mapped (OSM way 281255137)';
  const ALL = ['1679', 'today'];
  const SRC = 'Wikipedia "Khanderi" (secondary)';
  T.constructed = [
    { id: 'c-wall', kind: 'wall', path: O.poly, closed: true, thick: 3, merlon: true, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL, unreachableOk: true,
      unreachableNote: 'a solid schematic rampart ring with no gate cut (no gate position is written or mapped); seen from outside.',
      h: { v: 5, src: 'inferred', note: 'no wall height is written; 5 m is an assumption. Thickness 3 m assumed' },
      name: 'Rampart on the mapped outline · schematic, 5 m assumed',
      basis: `${SRC}: a basalt sea fort built in 1679 by Shivaji, with fortifying walls overseen by Maynak Bhandari, on an island of two hills (north and south). The ring follows the OSM outline, which is a site boundary and not a surveyed wall.` },
  ];
  { T.diffs ||= {}; T.diffs['1679'] = { remove: T.elements.filter((x) => x.id !== 'outline' && x.id !== 'coastline-1').map((x) => x.id), add: [], modify: { outline: { ev: 'inferred', conf: 0.3, name: 'Fort outline · carried back, inferred', note: 'the present mapped outline assumed unchanged; no early plan was read' }, 'coastline-1': { ev: 'inferred', conf: 0.3, name: 'Coast · carried back, inferred', note: 'present coast assumed unchanged' } } }; }
  T.eras = [
    { id: '1679', year: '1679', label: 'Shivaji founds the fort', short: '1679', lens: 'none',
      summary: 'Khanderi in 1679, when Shivaji fortified the island in the sea off Bombay: a basalt wall around two hills, two wells and a temple of Sri Betal.',
      basis: 'Documented layer: the mapped outline and coast carried back (inferred). Constructed layer: written description only.',
      conjecture: 'No plan or early view was read. Not drawn: gates, bastions, the two wells, the temple, the tomb of Daud Pir, the two hills as separate works, the 1867 lighthouse (22 ft), cannon. Height and thickness are assumptions.',
      sources: [], facts: [`${SRC}: built in 1679 by Shivaji; a lighthouse was added in June 1867.`] },
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'The island as OpenStreetMap maps it now on Terrarium terrain: the fort outline, the coast and three small buildings.',
      basis: 'OSM ways inside the window; Terrarium DEM. Constructed view: written description only.',
      conjecture: 'Heights unknown on the documented layer. Missing: a plan of the walls and gates; the identity of the three mapped buildings.',
      sources: [], facts: [] },
  ];
}
