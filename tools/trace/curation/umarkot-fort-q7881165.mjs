// Curation for Umarkot Fort, Sindh. Evidence: docs/research/umarkot-fort-q7881165-pass.md.
// Tier T1 on the documented layer (OSM castle_wall relation 20971284, about 340 x 306 m, six small mapped bastion-sized ways, terrain). Constructed layer: the curtain on the mapped rectangle, four corner bastions, an east gate pair and a central watch tower, all as the Sindh antiquities text describes them.
import { gateTowers, rectAt } from './_common.mjs';
export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Umarkot Fort, Umerkot, Sindh. Auto-T1 trace (rebuilt 2026-12-27 on the r=500 geometry) with light curation, tier T1 (mapped perimeter + six fragments); T2 is blocked on a plan.',
  'Base: data/traces/umarkot-fort-q7881165.trace.json (OSM ODbL; Terrarium z15). The perimeter used is the mapped castle_wall relation (16 vertices, about 340 x 306 m); the six ~15 m closed ways are left as mapped and not read as bastions.',
  'Constructed layer (eras 1300 and today, tinted): the curtain at the written 15 m high and 6 m thick, four semicircular corner bastions, the east gate with a flanking pair, a central watch tower. Positions of the gate and tower are assumed.',
];

export default function curate(T, h) {
  const O = h.byId('outline');
  O.name = 'Fort perimeter · mapped (OSM relation 20971284)';
  const P = h.byId('outline-wall').path;
  const ALL = ['1300', 'today'];
  const SRC = 'Sindh antiquities "Umarkot Fort" (secondary)';
  const xs = P.map((p) => p[0]), ys = P.map((p) => p[1]);
  const minx = Math.min(...xs), maxx = Math.max(...xs), miny = Math.min(...ys), maxy = Math.max(...ys);
  const near = (c) => P.reduce((a, b) => (Math.hypot(b[0] - c[0], b[1] - c[1]) < Math.hypot(a[0] - c[0], a[1] - c[1]) ? b : a));
  const corners = [[minx, miny], [minx, maxy], [maxx, miny], [maxx, maxy]].map(near);
  const east = P.reduce((a, b) => (b[0] > a[0] ? b : a));
  const mid = [+((minx + maxx) / 2).toFixed(1), +((miny + maxy) / 2).toFixed(1)];
  const wall = { id: 'c-wall', kind: 'wall', path: P, closed: true, thick: 6, merlon: true, src: 'inferred', ev: 'schematic', conf: 0.15, eras: ALL, unreachableOk: true, unreachableNote: 'a solid schematic curtain whose only passage is the east gate cut; seen from outside.',
    h: { v: 15, src: 'inferred', note: 'the Sindh antiquities text gives walls up to 15 m high and originally 6 m wide; the value is the maximum written and is applied to the whole curtain, so it is an upper reading' },
    name: 'Curtain on the mapped perimeter · schematic, 15 m (written maximum)', basis: `${SRC}: roughly rectangular, the wall originally 6 m wide and up to 15 m high, tapered. The line is the mapped castle_wall relation, not a surveyed wall.` };
  T.constructed = [
    wall,
    { id: 'c-gate-east', kind: 'gate', wall: 'c-wall', at: east, w: 5, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL, name: 'East gate · schematic opening, position assumed', basis: `${SRC}: an arched east gate. Placed at the east-most vertex of the mapped perimeter (assumed).` },
    ...gateTowers({ wallPath: [...P, P[0]], gateAt: east, id: 'c-east', r: 6, h: 17, hNote: 'assumed 2 m above the 15 m curtain; no bastion height is written', eras: ALL, gap: 12, basis: `${SRC}: the east gate is flanked by semicircular bastions. Size is a schematic reading.` }).map((t, i) => ({ ...t, name: `East gate bastion ${i ? 'B' : 'A'} · schematic, 17 m assumed`, unreachableOk: true, unreachableNote: 'a solid schematic bastion block.' })),
    ...corners.map((c, i) => ({ id: `c-corner-${i + 1}`, kind: 'bastion', at: c, r: 8, merlon: true, src: 'inferred', ev: 'schematic', conf: 0.15, eras: ALL, h: { v: 17, src: 'inferred', note: 'assumed 2 m above the 15 m curtain; no bastion height is written' }, name: `Corner bastion ${i + 1} · schematic, 17 m assumed`, basis: `${SRC}: semicircular bastions at the four corners. Placed on the mapped vertex nearest each corner of the bounding box; radius is assumed.`, unreachableOk: true, unreachableNote: 'a solid schematic bastion block.' })),
    { id: 'c-watch', kind: 'tower', at: mid, r: 4, h: { v: 20, src: 'inferred', note: 'height not written; 20 m is assumed to stand above the 15 m curtain' }, merlon: true, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL, name: 'Central watch tower · schematic, position and 20 m assumed', basis: `${SRC}: a watch tower stands at the centre of the fort. Placed at the centre of the mapped perimeter's bounding box (assumed).`, unreachableOk: true, unreachableNote: 'a solid schematic tower.' },
  ];
  { T.diffs ||= {}; T.diffs['1300'] = { remove: T.elements.filter((x) => x.id !== 'outline' && x.id !== 'outline-wall').map((x) => x.id), add: [], modify: { outline: { ev: 'inferred', conf: 0.3, name: 'Fort perimeter · carried back, inferred', note: 'the present mapped perimeter assumed unchanged; no early plan was read' }, 'outline-wall': { ev: 'inferred', conf: 0.3, name: 'Perimeter wall · carried back, inferred', note: 'the present mapped perimeter assumed unchanged; no early plan was read' } } }; }
  T.eras = [
    { id: '1300', year: 'c. 1300', label: 'Early fort', short: '1300', lens: 'none',
      summary: 'Umarkot as the sources describe the fort: a roughly rectangular enclosure with a tall tapered wall, semicircular corner bastions, an arched east gate and a watch tower at the centre.',
      basis: 'Documented layer: the mapped perimeter carried back (inferred). Constructed layer: written description only.',
      conjecture: 'Founder and date conflict (Rana Amar Singh in the 11th century per Wikipedia; Soomro/Sodha in the 13th century per the Sindh page and Dawn); c. 1300 is a label, not a dated phase. No plan was read. Not drawn: the inner buildings, wells, the moat and any other gate. Gate and tower positions, bastion radii and the use of the maximum wall height everywhere are assumptions.',
      sources: [], facts: [`${SRC}: wall originally 6 m wide, up to 15 m high.`] },
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'The site as OpenStreetMap maps it now on Terrarium terrain.',
      basis: 'OSM ways inside the window; Terrarium DEM. Constructed view: written description only.',
      conjecture: 'Heights are unknown on the documented layer. Missing: a plan; measured wall heights; a dated phase.',
      sources: [], facts: [] },
  ];
}
