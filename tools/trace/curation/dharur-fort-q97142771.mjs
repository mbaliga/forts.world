// Curation for Dharur Fort (Kille Dharur), Beed, Maharashtra. Evidence: docs/research/dharur-fort-q97142771-pass.md.
// Tier T1 on the documented layer (OSM outline way 1041006574, two mapped tanks, terrain). Constructed layer: a rampart on the mapped outline, the east gate with the two bastions the sources place beside it, and a west gate pair; gate positions are assumed.
import { gateTowers } from './_common.mjs';

export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Dharur Fort, Beed, Maharashtra. Auto-T1 trace with light curation, tier T1 (outline only); T2 is blocked on a plan.',
  'Base: data/traces/dharur-fort-q97142771.trace.json (OSM ODbL; Terrarium z15, ~30 m terrain). The OSM outline (about 520 x 235 m, a narrow ridge) is the line used; it is a boundary, not a surveyed wall.',
  'Constructed layer (eras 1568 and today, tinted): a rampart on the outline (8 m assumed), an east gate flanked by the Fateh (left) and Tanksal (right) bastions as the sources place them, and a west gate pair at the western tip. The Hathi, Shahi and other bastions, the second (north) gate, the moat, drawbridge and inner buildings are written but not located: not drawn.',
];

export default function curate(T, h) {
  const O = h.byId('outline');
  O.name = 'Fort outline · mapped (OSM way 1041006574)';
  const ALL = ['1568', 'today'];
  const SRC = 'Durgbharari "Dharur" and Marathwada Tourism "Dharur Fort" (both secondary)';
  const P = O.poly;
  const east = P.reduce((a, b) => (b[0] > a[0] ? b : a));
  const west = P.reduce((a, b) => (b[0] < a[0] ? b : a));
  const ring = [...P, P[0]];
  const tw = (g, id, names, basis) => gateTowers({ wallPath: ring, gateAt: g, id, r: 5, h: 10, hNote: 'assumed 2 m above the 8 m rampart; the written gate heights are 8 m and 10 m, no bastion height is written', eras: ALL, gap: 10, basis }).map((t, i) => ({ ...t, name: `${names[i]} · schematic, 10 m assumed`, unreachableOk: true, unreachableNote: 'a solid schematic bastion block, seen from the rampart line.' }));
  T.constructed = [
    { id: 'c-wall', kind: 'wall', path: P, closed: true, thick: 4, merlon: true, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL, unreachableOk: true, unreachableNote: 'a solid schematic rampart ring whose only passages are the two gate cuts; seen from outside.',
      h: { v: 8, src: 'inferred', note: 'no general wall height is written; the first gate is written 8 m high, so 8 m is assumed for the curtain. Thickness assumed 4 m (the 7 to 20 ft figures written are for the valley-side bank, not the curtain).' },
      name: 'Rampart on the mapped outline · schematic, 8 m assumed', basis: `${SRC}: a ground fort (bhuikot) on a narrow ridge, about 20 acres inside the moat, with a double fortification and a valley on three sides. The ring is the OSM outline way, a mapped boundary and not a surveyed wall.` },
    { id: 'c-gate-east', kind: 'gate', wall: 'c-wall', at: east, w: 4, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL,
      name: 'East gate · schematic opening, position assumed', basis: `${SRC}: the first gate faces east, 3.5 m wide and 8 m high with sentry rooms. Placed at the east-most vertex of the mapped outline (assumed).` },
    ...tw(east, 'c-east', ['Fateh Bastion (left of the east gate)', 'Tanksal Bastion (right of the east gate)'], `${SRC}: the Fateh Bastion stands left of the entrance and the Tanksal Bastion (site of the mint) right of the first gate. Which tower is which side, and their size, are a schematic reading.`),
    { id: 'c-gate-west', kind: 'gate', wall: 'c-wall', at: west, w: 4, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL,
      name: 'West gate · schematic opening, position assumed', basis: `${SRC}: a west-facing gate at the western tip with sentry rooms. Placed at the west-most vertex of the mapped outline (assumed).` },
    ...tw(west, 'c-west', ['West gate tower A', 'West gate tower B'], `${SRC}: sentry rooms at the west gate. The towers are a schematic reading, not a described feature.`),
  ];
  { T.diffs ||= {}; T.diffs['1568'] = { remove: T.elements.filter((x) => x.id !== 'outline').map((x) => x.id), add: [], modify: { outline: { ev: 'inferred', conf: 0.3, name: 'Fort outline · carried back, inferred', note: 'the present mapped outline assumed unchanged; no early plan was read' } } }; }
  T.eras = [
    { id: '1568', year: '1567-68', label: 'Adil Shahi rebuilding', short: '1568', lens: 'none',
      summary: 'Dharur after the Bijapur commander Kishwarkhan Lari rebuilt the old Rashtrakuta "Mahadurg" in 1567-68: a narrow ridge fort with double walls, a moat on the village side, an eastern main gate and a west gate, and bastions beside the entrance.',
      basis: 'Documented layer: the mapped outline carried back (inferred). Constructed layer: written descriptions only.',
      conjecture: 'The two sources agree on the 1567-68 rebuilding but disagree on the moat (4.2 m x 4.5 m deep vs 20 ft x 25 ft deep). No plan or elevation was read. Not drawn: the Hathi, Shahi, Kot, Khanderaya, Kaman, Lal, Chadarvani and Mahaji bastions, the second (north) gate, the Solapur-side gate, the moat and drawbridge, the double wall, Godi Dindi, Rangmahal, hammam, granaries and mint, because none has a position in a source read. Gate positions, wall height and thickness are assumptions.',
      sources: [], facts: [`${SRC}: Murtaza Nizam Shah took the fort in 1569 and renamed the town Fatehabad; Mughal commander Azam Khan took it in 1630-31 and a mint worked there for about a century.`] },
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'The site as OpenStreetMap maps it now on Terrarium terrain, with two mapped tanks.',
      basis: 'OSM ways inside the window; Terrarium DEM. Constructed view: written descriptions only.',
      conjecture: 'Heights are unknown on the documented layer. Missing: a plan of the walls, gates and inner remains; measured wall heights.',
      sources: [], facts: [`${SRC}: the village-side moat is now filled up to the gate; the Archaeological Department is repairing the outer wall; the Khanderaya Bastion is partly collapsed.`] },
  ];
}
