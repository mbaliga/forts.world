// Curation for Rawat Fort (Sarai Rawat), on the Grand Trunk Road east of Rawalpindi, Pakistan. Evidence: docs/research/rawat-gingee-batch-2026-12-29-pass.md.
// Tier T1 (OSM perimeter way 72628231, about 110 x 108 m, terrain). Constructed layer: the perimeter curtain, the two written gates (east, west), the west-wall mosque, the octagonal domed tomb.
import { rectAt } from './_common.mjs';
export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Rawat Fort (Sarai Rawat), near Rawalpindi. Auto-T1 trace with light curation, tier T1 (mapped perimeter, no plan); T2 is blocked on a plan.',
  'Base: data/traces/rawat-fort-q7296947.trace.json (OSM ODbL; Terrarium z15). The perimeter is OSM way 72628231 (10 vertices, about 110 x 108 m; Wikipedia writes 93.5 x 106.3 m).',
  'Constructed layer (eras c.1540 and today, tinted): the curtain, east and west gates, the three-domed mosque on the west wall, the octagonal domed tomb. Heights are assumed; positions of gates, mosque and tomb are assumed within the written layout.',
];
export default function curate(T, h) {
  h.byId('outline').name = 'Fort perimeter · mapped (OSM way 72628231)';
  const P = h.byId('outline-wall').path;
  const ALL = ['c1540', 'today'];
  const SRC = 'Wikipedia "Rawat Fort" and Dawn "The majestic Rawat Fort" (secondary)';
  const xs = P.map((p) => p[0]), ys = P.map((p) => p[1]);
  const cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2;
  // where the perimeter crosses y = cy on the west and east sides
  const hits = [];
  for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length]; if ((a[1] - cy) * (b[1] - cy) <= 0 && a[1] !== b[1]) { const t = (cy - a[1]) / (b[1] - a[1]); hits.push([+(a[0] + t * (b[0] - a[0])).toFixed(1), +cy.toFixed(1)]); } }
  hits.sort((p, q) => p[0] - q[0]);
  const west = hits[0], east = hits[hits.length - 1];
  const wall = { id: 'c-wall', kind: 'wall', path: P, closed: true, thick: 2.5, merlon: true, src: 'inferred', ev: 'schematic', conf: 0.15, eras: ALL,
    h: { v: 6, src: 'inferred', note: 'no wall height is written; 6 m is an assumption for a caravanserai curtain. Thickness 2.5 m is assumed' },
    name: 'Curtain on the mapped perimeter · schematic, 6 m assumed', basis: `${SRC}: an almost square enclosure with two gates, small cells along the perimeter walls. The line is the mapped OSM way, not a surveyed wall.` };
  const oct = (c, R) => Array.from({ length: 8 }, (_, i) => [+(c[0] + R * Math.cos(Math.PI / 8 + i * Math.PI / 4)).toFixed(1), +(c[1] + R * Math.sin(Math.PI / 8 + i * Math.PI / 4)).toFixed(1)]);
  const mc = [+(west[0] + 7.8).toFixed(1), +(cy + 30).toFixed(1)];
  T.constructed = [
    wall,
    { id: 'c-gate-west', kind: 'gate', wall: 'c-wall', at: west, w: 5, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL, name: 'West gate · schematic opening, position assumed', basis: `${SRC}: two gates, opening east and west (Dawn). Placed where the mapped perimeter crosses the east-west mid-line; width assumed.` },
    { id: 'c-gate-east', kind: 'gate', wall: 'c-wall', at: east, w: 5, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL, name: 'East gate · schematic opening, position assumed', basis: `${SRC}: two gates, opening east and west (Dawn). Placed where the mapped perimeter crosses the east-west mid-line; width assumed.` },
    { id: 'c-mosque', kind: 'building', poly: rectAt(mc, 12.1, 29.5, 0), roof: 'domed', domes: [-9.5, 0, 9.5].map((o) => [mc[0], +(mc[1] + o).toFixed(1), 3.6]), arches: true, merlon: false, src: 'inferred', ev: 'schematic', conf: 0.15, eras: ALL,
      h: { v: 7, src: 'inferred', note: 'no height is written; 7 m is an assumption' }, unreachableOk: true, unreachableNote: 'a solid schematic block with no door drawn; look at it from the courtyard.',
      name: 'West-wall mosque · schematic, 29.5 x 12.1 m written, 7 m assumed', basis: `${SRC}: the west wall contains a mosque with three domes, 29.5 x 12.1 m. Placed against the inside of the west wall, north of the west gate (position assumed); dome radius assumed.` },
    { id: 'c-tomb', kind: 'building', poly: oct([+cx.toFixed(1), +cy.toFixed(1)], 9), roof: 'domed', domes: [[+cx.toFixed(1), +cy.toFixed(1), 8.3]], arches: true, merlon: false, src: 'inferred', ev: 'schematic', conf: 0.15, eras: ALL,
      h: { v: 6, src: 'inferred', note: 'no height is written; 6 m drum below the 16.6 m written dome diameter is an assumption' }, unreachableOk: true, unreachableNote: 'a solid schematic block with no door drawn; look at it from the courtyard.',
      name: 'Octagonal domed tomb · schematic, dome 16.6 m written, height assumed', basis: `${SRC}: an octagonal tomb with a dome 16.6 m in diameter in the fort's inner portion, traditionally Sarang Khan Gakhar's. Placed at the centre of the mapped perimeter (assumed); footprint radius assumed.` },
  ];
  { T.diffs ||= {}; T.diffs.c1540 = { remove: T.elements.filter((x) => x.id !== 'outline' && x.id !== 'outline-wall').map((x) => x.id), add: [], modify: { outline: { ev: 'inferred', conf: 0.3, name: 'Fort perimeter · carried back, inferred', note: 'the present mapped perimeter assumed unchanged; no early plan was read' }, 'outline-wall': { ev: 'inferred', conf: 0.3, name: 'Perimeter wall · carried back, inferred', note: 'the present mapped perimeter assumed unchanged; no early plan was read' } } }; }
  T.eras = [
    { id: 'c1540', year: 'c. 1540', label: 'Gakhar fort', short: 'c.1540', lens: 'none',
      summary: 'Rawat as the sources describe it: an almost square caravanserai-fort with cells along its walls, a gate east and west, a three-domed mosque on the west wall and an octagonal domed tomb inside.',
      basis: 'Documented layer: the mapped perimeter carried back (inferred). Constructed layer: written description only.',
      conjecture: 'Founding is disputed (Ghaznavid 1036, Delhi Sultanate early 15th century, Gakhars 16th century); c. 1540 is a label near the 1541 battle with Sher Shah (Dawn says 1546), not a dated phase, and the mosque and tomb are undated. No plan was read. Not drawn: the perimeter cells, the baradari-like building, graves, towers (none written), later Sikh and British changes (no dates). Heights, thickness and the positions of gates, mosque and tomb are assumptions; the mapped perimeter is about 15% wider than the written 93.5 m.',
      sources: [], facts: [`${SRC}: about 93.5 x 106.3 m, two gates, mosque 29.5 x 12.1 m with three domes, tomb dome 16.6 m.`] },
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'The site as OpenStreetMap maps it now on Terrarium terrain: the perimeter, a few mapped buildings.',
      basis: 'OSM ways inside the window; Terrarium DEM. Constructed view: written description only.',
      conjecture: 'Heights are unknown on the documented layer. Missing: a plan; measured wall heights; gate positions.',
      sources: [], facts: [] },
  ];
}
