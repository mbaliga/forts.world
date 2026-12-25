// Curation for Rachol Fort, Goa. Evidence: docs/research/rachol-fort-q10283882-pass.md.
// Tier T1 on the documented layer (OSM outline, one mapped wall fragment, the mapped Rachol Fort Gate, the seminary zone, terrain). Constructed layer: the mapped wall fragment raised as a rampart and a tower pair at the mapped gate.
import { gateTowers } from './_common.mjs';

export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Rachol Fort, Goa. Auto-T1 trace with light curation, tier T1 (outline + one mapped wall fragment + mapped gate); T2 is blocked on a plan.',
  'Base: data/traces/rachol-fort-q10283882.trace.json (OSM ODbL; Terrarium z15, ~30 m terrain). The OSM outline (about 1.2 km, a heritage boundary) is not used as a wall; the wall line used is the mapped fragment way 1425373390 (about 190 x 500 m).',
  'Constructed layer (eras 1684 and today, tinted): that fragment as a rampart (6 m assumed) and a schematic tower pair at the mapped gate (way 1425373393). The two bastions of 1604, the rest of the ring, the moat, and the guns are written but not located: not drawn.',
];

export default function curate(T, h) {
  const O = h.byId('outline');
  O.name = 'Rachol outline · mapped (OSM way 1425373389)';
  const W = h.byId('wall-31');
  W.name = 'Fort wall fragment · mapped (OSM way 1425373390)';
  const G = h.byId('building-34');
  const gc = [G.poly.reduce((s, p) => s + p[0], 0) / G.poly.length, G.poly.reduce((s, p) => s + p[1], 0) / G.poly.length].map((v) => +v.toFixed(1));
  const ALL = ['1684', 'today'];
  const SRC = 'Wikipedia "Rachol Fort" and Goa Prism "Rachol Fort" (both secondary)';
  T.constructed = [
    { id: 'c-wall', kind: 'wall', path: W.path, closed: false, thick: 3, merlon: true, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL, unreachableOk: true, unreachableNote: 'a solid schematic wall fragment, seen from beside; only this mapped stretch is drawn.',
      h: { v: 6, src: 'inferred', note: 'no wall height is written; 6 m is an assumed height for a laterite fort wall, a guess and not a measurement' },
      name: 'Wall on the mapped fragment · schematic, 6 m assumed', basis: `${SRC}: a laterite fort that encircled the hill on which the seminary stands, with a moat; some wall sections survive. Only the mapped fragment (OSM way 1425373390) is drawn; the rest of the circuit has no mapped line.` },
    ...gateTowers({ wallPath: W.path, gateAt: gc, id: 'c-gate-tower', r: 4.5, h: 9, hNote: 'assumed 3 m above the 6 m wall; no tower height is written', eras: ALL, gap: 8,
      basis: `${SRC}: the old gate of arms, surmounted by the arms of the Portuguese crown, spans the road to the seminary. The gate position is the OSM building "Rachol Fort Gate"; the flanking towers are a schematic reading, not a described feature.` }),
  ];
  { T.diffs ||= {}; T.diffs['1684'] = { remove: T.elements.filter((x) => x.id !== 'outline').map((x) => x.id), add: [], modify: { outline: { ev: 'inferred', conf: 0.3, name: 'Rachol outline · carried back, inferred', note: 'the present mapped boundary assumed unchanged; no early plan was read' } } }; }
  T.eras = [
    { id: '1684', year: '1684', label: 'Portuguese fort, Count of Alvor', short: '1684', lens: 'none',
      summary: 'Rachol after the 1684 remodelling ordered by the Count of Alvor following Sambhaji\'s siege: a laterite fort around the hill, a moat, a gate of arms, and up to a hundred guns.',
      basis: 'Documented layer: the mapped boundary carried back (inferred). Constructed layer: written descriptions only.',
      conjecture: 'The two sources disagree on the original builder (Bijapur under Ismail Adil Shah vs the Bahmani kingdom). Taken by Vijayanagara and given to the Portuguese in 1520; two bastions added in 1604; remodelled 1684; reformed 1745 (Marquis of Alorna). No plan or elevation was read. Not drawn: the 1604 bastions, the rest of the wall circuit, the moat, the guns, the seminary and church, because none has a position in a source read. Wall height and tower form are assumptions.',
      sources: [], facts: [`${SRC}: protected monument since 1983; "severely ruined" with the arms gate, some wall sections and the moat surviving.`] },
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'The site as OpenStreetMap maps it now on Terrarium terrain.',
      basis: 'OSM ways inside the window; Terrarium DEM. Constructed view: written descriptions only.',
      conjecture: 'Heights are unknown on the documented layer. Missing: a plan of the wall circuit and bastions; measured wall heights.',
      sources: [], facts: [`${SRC}: the fort guns were moved elsewhere and it was abandoned as a military post; the Rachol Seminary stands on the hill it enclosed.`] },
  ];
}
