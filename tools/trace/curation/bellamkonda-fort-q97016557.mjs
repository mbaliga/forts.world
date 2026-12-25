// Curation for Bellamkonda Fort, Sattenapalle taluk, Guntur district, Andhra Pradesh. Evidence: docs/research/bellamkonda-fort-q97016557-pass.md.
// Tier T1 on the documented layer (OSM outline, terrain). Constructed layer: rampart on the outline, the two bastions and the gate that a written description places, as a schematic reading.
import { pathLength } from './_common.mjs';

export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Bellamkonda Fort, Sattenapalle taluk, Guntur district, Andhra Pradesh. Auto-T1 trace with light curation, tier T1 (outline-only); T2 is blocked on a plan.',
  'Base: data/traces/bellamkonda-fort-q97016557.trace.json (OSM ODbL; Terrarium z15, ~30 m SRTM-derived terrain). Checked: the outline is OSM way 1247336003 (historic=fort, Q31495788), about 26 ha on a hill; the written area (about 1/16 sq mile, 16 ha) is the same order. The ledger point is 1.24 km south-west of it (village-centre point), so the outline is kept as the fort.',
  'Dropped: the only road (Rajupalem - Amaravathi Road), which lies wholly outside the 900 m grid. No wall line is mapped; the outline is a site boundary, not a survey.',
  'Constructed layer (era 1531 and today, tinted): rampart on the outline, two bastions at the NW and SE angles and one gate about one third along the facade from the west bastion, all from one secondary description; positions are a reading of the map, heights assumed.',
];

export default function curate(T, h) {
  const O = h.byId('outline');
  O.name = 'Fort outline · mapped (OSM way 1247336003)';
  for (const id of ['road-1']) { try { h.remove(id); } catch (e) { /* absent */ } }

  const P = O.poly;
  const iNW = P.reduce((b, p, i) => (p[1] - p[0] > P[b][1] - P[b][0] ? i : b), 0);
  const iSE = P.reduce((b, p, i) => (p[0] - p[1] > P[b][0] - P[b][1] ? i : b), 0);
  // the chain of outline vertices from the NW angle to the SE angle that runs along the south-west side
  const n = P.length, chains = [[], []];
  for (let i = iNW; ; i = (i + 1) % n) { chains[0].push(P[i]); if (i === iSE) break; }
  for (let i = iNW; ; i = (i - 1 + n) % n) { chains[1].push(P[i]); if (i === iSE) break; }
  const facade = chains.reduce((a, b) => { const m = (c) => c.reduce((s, p) => s + p[0] + p[1], 0) / c.length; return m(a) < m(b) ? a : b; });
  // point one third of the facade length from the NW (west) bastion
  const L = pathLength(facade), target = L / 3; let acc = 0, gate = facade[0];
  for (let i = 0; i < facade.length - 1; i++) { const a = facade[i], b = facade[i + 1], d = Math.hypot(b[0] - a[0], b[1] - a[1]); if (acc + d >= target) { const u = (target - acc) / d; gate = [+(a[0] + (b[0] - a[0]) * u).toFixed(1), +(a[1] + (b[1] - a[1]) * u).toFixed(1)]; break; } acc += d; }

  const ALL = ['1531', 'today'];
  const SRC = 'a history page "Bellamkonda Fort: A Long lost Glory" (thisday.app) and Indianetzone "Bellamkonda Fort" (secondary, repeating the same gazetteer-style text)';
  T.constructed = [
    { id: 'c-wall', kind: 'wall', path: P, closed: true, thick: 3, merlon: true, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL,
      h: { v: 6, src: 'inferred', note: 'no wall height is given; a plain 6 m stone curtain is assumed, a guess and not a measurement' },
      name: 'Rampart on the mapped outline · schematic, 6 m assumed',
      basis: `${SRC}: a stone-walled fort roughly an equilateral triangle in plan, walls ruined in places, carvings on them. No wall line is mapped, so the rampart is drawn on the OSM site outline, which is a boundary and not a survey and is not triangular.` },
    ...[['c-bastion-nw', P[iNW], 'north-west'], ['c-bastion-se', P[iSE], 'south-east']].map(([id, at, dir]) => ({ id, kind: 'bastion', at, r: 9, h: { v: 8, src: 'inferred', note: 'assumed a little above the 6 m curtain; no height is given' }, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL,
      name: `Bastion at the ${dir} angle · schematic`,
      basis: `${SRC}: bastions stand at the south-east and north-west angles, ending the facade, and are the best preserved parts. The outline vertex farthest ${dir} is taken as that angle: a reading of the map, not a surveyed position.`, unreachableOk: true, unreachableNote: 'a solid schematic mass on the wall line; seen from the rampart or from outside.' })),
    { id: 'c-gate', kind: 'gate', wall: 'c-wall', at: gate, w: 5, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL,
      name: 'Gate in the facade · schematic opening',
      basis: `${SRC}: the entrance is in the facade about one third of its length from the west bastion. Drawn at one third of the outline length from the NW bastion along the south-west side (taken as the facade); width 5 m is assumed. The facade side is itself an assumption.` },
  ];

  { T.diffs ||= {}; T.diffs['1531'] = { remove: T.elements.filter((x) => x.id !== 'outline').map((x) => x.id), add: [], modify: { outline: { ev: 'inferred', conf: 0.3, name: 'Fort outline · carried back, inferred', note: 'the present mapped outline assumed unchanged since 1531; no earlier plan was found' } } }; }

  T.eras = [
    { id: '1531', year: '1531', label: 'Orissa conquest', short: '1531', lens: 'none',
      summary: 'The hill fort built by the Reddy kings of Kondavid in the 14th century, held by Orissa from 1482 and retaken in 1531 before passing to Vijayanagara: a stone-walled, roughly triangular fort with two angle bastions and a gate in its facade.',
      basis: 'Documented layer: only the mapped site outline, carried back (inferred). Constructed layer: one secondary written description.',
      conjecture: `No plan, survey or early view was read. Wall line, heights, bastion and gate positions and the choice of facade are assumptions. Not drawn: the halls, the paved stepped approach, the Durga temple at the foot (Vijayanagara period), the caves, the foot-of-hill huts, any further gates, because none has a position in a source read. The outline is not triangular, so the "equilateral triangle" is not reproduced.`,
      sources: [], facts: [`${SRC}: built in the 14th century by the Reddy kings of Kondavid; Orissa took it in 1482 and again in 1531; then Vijayanagara; Mughals 1578 (Indianetzone); English troops at the foot in mud huts in the 18th century. Area about one sixteenth of a square mile.`] },
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'The ruined fort as OpenStreetMap maps it on Terrarium terrain: the site outline only. Walls are wrecked in places; two halls survive.',
      basis: 'OSM way 1247336003; Terrarium DEM. Constructed view: written description only.',
      conjecture: 'Heights are unknown (kerb-high). Missing: a plan with wall segments, gate and buildings; wall heights; the approach path.',
      sources: [], facts: [`${SRC}: the walls are ruined in places with carvings; only a couple of halls remain intact; a paved stepped route climbs to the fort.`] },
  ];
}
