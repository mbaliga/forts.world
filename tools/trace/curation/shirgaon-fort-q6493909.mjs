// Curation for Shirgaon Fort (Palghar district), Maharashtra. Evidence: docs/research/shirgaon-fort-q6493909-pass.md.
// Tier T1 on the documented layer (OSM outline way 204932906 and terrain); a labelled constructed layer is drawn from written descriptions only.


export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Shirgaon Fort (Palghar district), Maharashtra. Auto-T1 trace with light curation, tier T1 (outline-only); T2 is blocked on a plan.',
  'Base: data/traces/shirgaon-fort-q6493909.trace.json (OSM ODbL; Terrarium z15, ~30 m SRTM-derived terrain, so the fort platform is smoothed).',
  'The outline is OSM way 204932906 (historic=ruins, about 3,200 m2, no wikidata tag); no separate wall line, gate or bastion is mapped.',
  'Constructed layer (eras 1737, 1772, today, tinted): rampart on the mapped outline, four octagonal corner bastions, a round entrance bastion with a two-gate passage on the east wall. Heights follow the written 30-32 ft wall figure; positions of bastions and the gate are assumed.',
];

export default function curate(T, h) {
  const O = h.byId('outline');
  O.name = 'Fort outline · mapped (OSM way 204932906)';
  // keep the outline and the two mapped roads that lie inside the terrain grid; the coastline and the other roads run far outside it and would hang in the air
  const keep = new Set(['outline', 'road-4', 'road-12']);
  T.elements = T.elements.filter((e) => keep.has(e.id));
  const SRC = 'Wikipedia "Shirgaon Fort" and Durg Bhari "Shirgaon" (secondary)';
  const ALL = ['1737', '1772', 'today'];

  // corners of the outline by extremes (assumed bastion sites: the sources say four octagonal bastions at the corners)
  const P = O.poly;
  const pick = (f) => P.reduce((b, p) => (f(p) > f(b) ? p : b));
  const corners = [pick((p) => -p[0] + p[1]), pick((p) => p[0] + p[1]), pick((p) => p[0] - p[1]), pick((p) => -p[0] - p[1])];
  const oct = (c, r) => Array.from({ length: 8 }, (_, i) => { const a = (i + 0.5) * Math.PI / 4; return [+(c[0] + r * Math.cos(a)).toFixed(1), +(c[1] + r * Math.sin(a)).toFixed(1)]; });

  // east entrance: assumed on the east wall, roughly its middle (OSM: east side runs about x 23-27 m from y -24 to +12)
  const GATE = [25.3, -6];
  T.constructed = [
    { id: 'c-wall', kind: 'wall', path: P, closed: true, thick: 2.7, merlon: true, src: 'inferred', ev: 'schematic', conf: 0.15, eras: ALL,
      h: { v: 9.5, src: 'inferred', note: 'walls are written as about 30-32 ft high and 8-10 ft thick (Durg Bhari); 31 ft is about 9.5 m, 9 ft about 2.7 m' },
      name: 'Rampart on the mapped outline · schematic, 9.5 m assumed from the written 30-32 ft',
      basis: `${SRC}: a rectangular fort of about an acre with solid walls, parapets and stone steps to the ramparts. No wall line is mapped, so the rampart is drawn on the OSM outline, which is a footprint and not a survey.` },
    ...corners.map((c, i) => ({ id: `c-bastion-${i + 1}`, kind: 'building', poly: oct(c, 5.5), roof: 'flat', merlon: true, unreachableOk: true,
      unreachableNote: 'a solid schematic bastion block with no stair or door drawn; look at it from the rampart.', src: 'inferred', ev: 'schematic', conf: 0.15, eras: ALL,
      h: { v: 10.5, src: 'inferred', note: 'assumed about a metre above the 9.5 m wall; no bastion height is given' },
      name: `Octagonal corner bastion ${i + 1} · schematic, 10.5 m assumed`,
      basis: `${SRC}: four octagonal bastions stand at the corners. Which outline vertex is each corner is a reading of the mapped shape; the 5.5 m radius is assumed.` })),
    { id: 'c-bastion-gate', kind: 'bastion', at: [GATE[0] + 6, GATE[1] - 9], r: 5, merlon: true, src: 'inferred', ev: 'schematic', conf: 0.15, eras: ALL,
      h: { v: 12, src: 'inferred', note: 'assumed taller than the 9.5 m wall because a watchtower is written above it' },
      name: 'Entrance round bastion with watchtower · schematic, 12 m assumed',
      basis: `${SRC}: a semi-circular bastion supports the east gate, with a watchtower above (reached by a one-person spiral stair). Its side of the gate is not documented; the south side is chosen.` },
    { id: 'c-gate', kind: 'gate', wall: 'c-wall', at: GATE, w: 4, src: 'inferred', ev: 'schematic', conf: 0.15, eras: ALL,
      name: 'East gate · schematic opening',
      basis: `${SRC}: the main gate faces east and a second gate stands at a right angle inside it, with a hall of six windows above both. Only the outer opening is cut here, at an assumed point on the mapped east side; the second gate and the hall are not drawn.` },
  ];

  // historic eras: the documented layer is only the mapped outline, carried back
  T.diffs ||= {};
  const note = 'the present mapped outline assumed unchanged; no earlier plan was found';
  for (const id of ['1737', '1772']) T.diffs[id] = { remove: T.elements.filter((x) => x.id !== 'outline').map((x) => x.id), add: [], modify: { outline: { ev: 'inferred', conf: 0.3, name: 'Fort outline · carried back, inferred', note } } };

  T.eras = [
    { id: '1737', year: '1737', label: 'Portuguese fort under siege', short: 'Portuguese 1737', lens: 'none',
      summary: 'The fort held by the Portuguese when a Maratha army besieged it in November to December 1737; it fell to the Marathas on 22 January 1739.',
      basis: 'Documented layer: only the mapped outline, carried back (inferred). Constructed layer: written descriptions only.',
      conjecture: 'The sources disagree on who built it (a Yadava date of 1225 on Wikipedia, the Portuguese on Durg Bhari) and say nothing of what changed later. Wall line, gate position, bastion positions and heights are assumptions. Not drawn: the tank and store room left of the gate, the second gate and its hall, the courtyard guard rooms, the western and northern chambers, the granary and the cannon, because none has a mapped position.',
      sources: [], facts: [`${SRC}: Maratha siege from 17 November 1737 lifted on 28 December; Portuguese surrender 22 January 1739.`] },
    { id: '1772', year: '1772', label: 'Maratha repairs', short: 'Maratha 1772', lens: 'none',
      summary: 'The fort after Maratha capture (1739), repaired in 1772; the British took it without a fight in 1818.',
      basis: 'Documented layer: only the mapped outline, carried back (inferred). Constructed layer: the same schematic rampart, written descriptions only.',
      conjecture: 'No source says what the 1772 repair changed, so the drawing is identical to 1737. A reused stone dated 1714 near the second gate is noted but not placed.',
      sources: [], facts: [`${SRC}: repairs carried out in 1772; taken by the British without resistance in 1818.`] },
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'The site as OpenStreetMap maps it now (a ruin outline) on Terrarium terrain; written sources describe the walls and bastions as largely intact.',
      basis: 'OSM outline and two roads inside the window; Terrarium DEM. Constructed view: written descriptions only.',
      conjecture: 'Heights are unknown (kerb-high) on the documented layer. Missing: a plan with the gate, bastions and interior rooms; surveyed wall heights.',
      sources: [], facts: [`${SRC}: about one acre, black basalt walls 30-32 ft high, five bastions, Koli settlements on three sides and the sea to the west.`] },
  ];
}
