// Curation for Warangal Fort (Kakatiya), Telangana. Evidence: docs/research/warangal-pass.md.
// Tier T1 on the documented layer (OSM temple-precinct outline, the mapped stone-wall ring, four OSM city_gate points, terrain);
// a labelled constructed layer is drawn from written descriptions only (three secondary pages).
import { carryOver, bastionRing as _unused, gateTowers, rectAt, sampleAlong, pathLength } from './_common.mjs';

export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Warangal Fort (Kakatiya), Telangana. Auto-T1 trace with light curation, tier T1; T2 is blocked on a plan.',
  'Base: data/traces/warangal.trace.json (OSM ODbL; Terrarium z15, ~30 m SRTM-derived terrain, so the moat and embankments are not resolved).',
  'Mapped: the temple-precinct outline (OSM way 280178528, about 150 x 135 m), the closed ring OSM way 101825044 (about 1.2 km across, matching the written 1.21 km stone fortification), wall stubs, four city_gate points on that ring, a mapped water body (way 280178529).',
  'Constructed layer (eras 1289, 1323 and today, tinted): stone rampart on the mapped ring (8.8 m), 45 rectangular bastions at even spacing (positions assumed), gate towers and openings at the four mapped city_gate points, the four Kakatiya portals of the temple precinct (10 m). Heights from the written sources; positions of bastions and portals are assumptions.',
];

const inGrid = (p) => p[0] >= -780 && p[0] <= 580 && p[1] >= -720 && p[1] <= 740;

export default function curate(T, h) {
  const O = h.byId('outline');
  O.name = 'Temple precinct outline · mapped (OSM way 280178528)';
  const W = h.byId('wall-10');
  W.name = 'Stone-wall ring · mapped (OSM way 101825044)';

  // drop elements that hang outside the terrain grid
  const out = T.elements.filter((e) => { const pts = e.poly || e.path || (e.at ? [e.at] : []); return pts.some((p) => !inGrid(p)); }).map((e) => e.id);
  h.remove(...out);
  T.__dropped = out;

  const ring = W.path;
  const ALL = ['1289', '1323', 'today'], LATE = ['1323', 'today'];
  const SRC = 'Wikipedia "Warangal Fort" (IPFS mirror), ancient-history-sites.com "Warangal Fort" and Telangana Tourism (secondary)';
  const gates = ['marker-4', 'marker-5', 'marker-6', 'marker-8'].map((id) => h.byId(id)).filter((m) => ring.some((p) => Math.hypot(p[0] - m.at[0], p[1] - m.at[1]) < 1));

  T.constructed = [
    { id: 'c-wall', kind: 'wall', path: ring, closed: true, thick: 5, merlon: true, src: 'inferred', ev: 'schematic', conf: 0.2, eras: ALL,
      h: { v: 8.8, src: 'inferred', note: 'Rudrama Devi raised the stone wall to 29 ft (8.8 m) per the written sources; applied to the whole ring, but the source states no height for the wall under Ganapatideva or today' },
      name: 'Stone rampart on the mapped ring · schematic, 8.8 m', basis: `${SRC}: granite-block wall without mortar, about 1.21 km across, raised to 29 ft (8.8 m) under Rudrama Devi. The line follows the OSM ring (way 101825044), whose ring diameter matches; whether it is the stone wall is an identification, not a survey.` },
  ];

  // 45 rectangular bastions, 15 m square (written 40-60 ft = 12-18 m per side), at even spacing: count is sourced, positions are not
  const L = pathLength(ring, true), sp = L / 45;
  let k = 0;
  for (const s of sampleAlong(ring, sp, { closed: true })) {
    if (gates.some((g) => Math.hypot(g.at[0] - s.at[0], g.at[1] - s.at[1]) < 30)) continue;
    const ang = Math.atan2(s.tan[1], s.tan[0]) * 180 / Math.PI;
    T.constructed.push({ id: `c-bastion-${++k}`, kind: 'building', poly: rectAt(s.at, 15, 15, ang), roof: 'flat', merlon: true, h: { v: 10.8, src: 'inferred', note: 'assumed 2 m above the 8.8 m wall; no bastion height is given' }, src: 'inferred', ev: 'schematic', conf: 0.1, eras: LATE,
      name: `Bastion ${k} · schematic, 15 m square`, basis: `${SRC}: 45 rectangular bastions on the stone wall, each 40-60 ft (12-18 m) per side; one source credits square bastions to Prataparudra II. Even spacing along the ring is a layout rule, not a plan.`, unreachableOk: true, unreachableNote: 'a solid schematic bastion block with no stair or door.' });
  }

  // gates: the four OSM city_gate points on the ring (the written sources name four stone-wall gates, later given barbicans)
  gates.forEach((g, i) => {
    T.constructed.push({ id: `c-gate-${i + 1}`, kind: 'gate', wall: 'c-wall', at: g.at, w: 6, src: 'inferred', ev: 'schematic', conf: 0.2, eras: LATE, name: `Stone-wall gate ${i + 1} · schematic opening (OSM city_gate ${g.id})`, basis: `${SRC}: four gates in the stone wall (barbicans added in the 15th-17th centuries). The opening sits at the OSM city_gate point; its width is assumed.` });
    T.constructed.push(...gateTowers({ wallPath: [...ring, ring[0]], gateAt: g.at, id: `c-gtower-${i + 1}`, r: 5, h: 12, hNote: 'assumed above the 8.8 m wall; no gate-tower height is given', gap: 9, eras: LATE,
      basis: `${SRC}: four stone-wall gates. Towers flanking the opening are a schematic reading; the barbicans of the 15th-17th centuries are not drawn.` }));
  });

  // the four Kakatiya portals of the temple precinct: 10 m high twin pillars; N-S pair 150 m apart, E-W pair 132 m apart (written); centre taken as the middle of the mapped precinct outline
  const xs = O.poly.map((p) => p[0]), ys = O.poly.map((p) => p[1]);
  const C = [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...ys) + Math.max(...ys)) / 2];
  [['N', 0, 75, 1, 0], ['S', 0, -75, 1, 0], ['E', 66, 0, 0, 1], ['W', -66, 0, 0, 1]].forEach(([n, dx, dy, tx, ty]) => {
    [-1, 1].forEach((s) => T.constructed.push({ id: `c-portal-${n}-${s < 0 ? 'a' : 'b'}`, kind: 'tower', at: [+(C[0] + dx + s * tx * 2.5).toFixed(1), +(C[1] + dy + s * ty * 2.5).toFixed(1)], r: 0.9, h: { v: 10, src: 'inferred', note: 'about 10 m (33 ft) per the written description of the four portals; drawn as a plain pillar, lintel and carving omitted' }, src: 'inferred', ev: 'schematic', conf: 0.2, eras: ALL,
      name: `Kakatiya portal ${n} pillar · schematic, 10 m`, basis: `${SRC}: four free-standing ornamental portals about 10 m high with twin pillars and a lintel, N-S pair 150 m and E-W pair 132 m apart. Compass sides and the centre (middle of the OSM outline) are assumed.`, unreachableOk: true, unreachableNote: 'a thin solid schematic pillar; look at it from beside.' }));
  });

  carryOver(T, '1289', ['outline', 'wall-10'], { note: 'the present mapped lines assumed unchanged since the 13th century; no earlier plan was found' });
  carryOver(T, '1323', ['outline', 'wall-10'], { note: 'the present mapped lines assumed unchanged since the 14th century; no earlier plan was found' });

  T.eras = [
    { id: '1289', year: '1289', label: 'Rudrama Devi, stone wall raised', short: 'c.1289', lens: 'none',
      summary: 'The Kakatiya capital at the end of Rudrama Devi\'s reign: the granite-block wall (replacing an earlier brick one under Ganapatideva) raised to 8.8 m, an earthen embankment with a moat outside it, and the temple-precinct portals.',
      basis: 'Documented layer: the mapped ring and outline, carried back (inferred). Constructed layer: stone wall and portals from written descriptions.',
      conjecture: 'No plan or survey was read. Not drawn: the earthen embankment and moat (course not mapped; about 2.4 km and about 46 m wide in the text), the outer 12.5 km mud wall, the great Shiva temple, the 18 rampart steps, the earlier brick wall. Bastions and gates are held back to 1323 because one source credits them to Prataparudra II.',
      sources: [], facts: [`${SRC}: Ganapatideva (to 1262) replaced the brick wall with stone; Rudrama Devi (to 1289) raised it to 29 ft and built the earthen embankment, with a moat about 150 ft wide.`] },
    { id: '1323', year: '1323', label: 'Prataparudra II, before the fall', short: 'c.1323', lens: 'none',
      summary: 'The fort as Prataparudra II left it: stone wall of 45 rectangular bastions, four gates in the stone wall, and the four ornamental portals. Delhi forces took it in 1323 and destroyed the great Shiva temple.',
      basis: 'Documented layer: the mapped ring and outline, carried back (inferred). Constructed layer: written descriptions only.',
      conjecture: 'Bastion positions are an even-spacing assumption (only the count and size are written). Gate positions follow the OSM city_gate points. Not drawn: the moat and embankment, the temple, the Kush Mahal (14th-century Sultanate hall), granaries, the tank rock, the Lanja gudi temples, the later barbicans.',
      sources: [], facts: [`${SRC}: Prataparudra II added gateways, square bastions and circular earthen walls; Malik Kafur besieged the fort in 1309 to 1310, and a 450 ft earthen ramp was built across the moat in 1318; Ulugh Khan took it in 1323.`] },
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'The site as OpenStreetMap maps it now on Terrarium terrain: the precinct outline, the mapped ring with four city gates, buildings of the surrounding town. Of the temple only fragments and the four portals remain.',
      basis: 'OSM ways inside the terrain window; Terrarium DEM. Constructed view: written descriptions only.',
      conjecture: 'Heights are unknown (kerb-high) on the documented layer. Missing: a plan with the wall circuit, bastion and gate positions, the moat and embankment course; wall heights as they survive.',
      sources: [], facts: [`${SRC}: the Kush Mahal hall and three granaries near the south gate survive; the fort passed to the Qutb Shahis and then the Nizam of Hyderabad; on India's UNESCO Tentative List since 2010.`] },
  ];
}
