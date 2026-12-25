// Curation for Feroz Shah Kotla (Delhi). Evidence: docs/research/feroz-shah-kotla-q1187568-pass.md.
// Tier T1 on the documented layer: the mapped site outline, the mapped Jami Masjid, palace and baoli outlines, terrain. No plan was found.
// A labelled constructed layer is drawn from written descriptions only.
import { carryOver, rectAt } from './_common.mjs';

export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Feroz Shah Kotla (Firozabad citadel), Delhi. Auto-T1 trace with light curation, tier T1 (outline and three mapped named outlines); T2 is blocked on a plan.',
  'Base: data/traces/feroz-shah-kotla-q1187568.trace.json (OSM ODbL; Terrarium ~30 m terrain, so scarps are smoothed).',
  'Mapped: outline OSM way 97230893 (Kotla Firoz Shah Ruins), Jami Masjid way 97230896, Kotla Firoz Shah Palace way 97230898, Baoli way 97230899.',
  'Constructed layer (eras 1356 and today, tinted): rampart on the outline, Jami Masjid block, ring of rooms round the circular baoli, three-tier pyramidal base with the Ashokan pillar (position assumed). Heights are assumptions with their rule stated.',
];

export default function curate(T, h) {
  h.byId('outline').name = 'Kotla Firoz Shah outline · mapped (OSM way 97230893)';
  const MAPPED = ['outline', 'outline-wall', 'wall-5', 'wall-7', 'wall-8'];
  T.diffs ||= {};
  carryOver(T, '1356', MAPPED, { note: 'present mapped line assumed unchanged since the 1350s; no earlier plan was found' });

  const ALL = ['1356', 'today'];
  const O = h.byId('outline');
  const SRC = 'Wikipedia "Feroz Shah Kotla" and the Google Arts & Culture exhibit "Kushak-e-Firoz" (secondary)';
  const mq = h.byId('wall-5').path, bl = h.byId('wall-8').path;
  const cen = (p) => [p.reduce((s, q) => s + q[0], 0) / p.length, p.reduce((s, q) => s + q[1], 0) / p.length];
  const bc = cen(bl), rad = (p, c) => Math.max(...p.map((q) => Math.hypot(q[0] - c[0], q[1] - c[1])));
  const br = rad(bl, bc);
  const ring = (c, r, n = 20) => Array.from({ length: n + 1 }, (_, i) => [+(c[0] + r * Math.cos(2 * Math.PI * i / n)).toFixed(1), +(c[1] + r * Math.sin(2 * Math.PI * i / n)).toFixed(1)]);
  const PC = [88, -22]; // assumed pillar position: east end of the mapped palace outline, nearest the mosque (a causeway links them in the sources); not mapped

  T.constructed = [
    { id: 'c-wall', kind: 'wall', path: O.poly, closed: true, thick: 3, merlon: true, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL,
      h: { v: 10, src: 'inferred', note: 'no wall height appears in the sources read; 10 m is an assumed round figure for a rubble citadel wall' },
      name: 'Rampart on the mapped outline · schematic, 10 m assumed',
      basis: `${SRC}: the citadel wall is rubble in lime mortar, battered, with arrow slits and a lost parapet. The OSM outline is a site boundary, not a surveyed wall line, so the rampart follows it.` },
    { id: 'c-jami-masjid', kind: 'building', poly: mq, roof: 'flat', merlon: true, arches: true, src: 'osm:way/97230896', ev: 'schematic', conf: 0.2, eras: ALL,
      h: { v: 8, src: 'inferred', note: 'no height given; 8 m (two 4 m storeys of cloister and prayer hall) assumed' },
      name: 'Jami Masjid block · schematic, 8 m assumed',
      basis: `${SRC}: a large courtyard mosque with cloisters and a prayer hall, built over cells; footprint is the mapped OSM Jami Masjid outline. Doors, domes and the octagonal inscribed structure are not drawn.`,
      unreachableOk: true, unreachableNote: 'a solid schematic block with no entrance drawn; its true entrance is on the north side per the source but is not mapped.' },
    { id: 'c-baoli-ring', kind: 'wall', path: ring(bc, Math.max(10, br - 4.5)), closed: true, thick: 9, merlon: true, src: 'osm:way/97230899', ev: 'schematic', conf: 0.2, eras: ALL,
      h: { v: 6.4, src: 'inferred', note: 'two storeys of rooms round the well (sources); 3.2 m per storey is the t1 default, so 6.4 m' },
      name: 'Circular baoli, ring of rooms · schematic, 6.4 m assumed',
      basis: `${SRC}: a circular well open to the sky, ringed by two storeys of rooms, with a roof terrace. The ring is drawn inside the mapped baoli outline; the well is left open. Chhatris, channels and access stairs are not drawn.`,
      unreachableOk: true, unreachableNote: 'a solid schematic ring with no door drawn; the original entrances (east and west) are not mapped.' },
    { id: 'c-pyr-1', kind: 'building', poly: rectAt(PC, 24, 24, 0), roof: 'flat', merlon: true, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL,
      h: { v: 3, src: 'inferred', note: 'three tiers (sources); 3 m per tier assumed' }, name: 'Pyramid of cells, tier 1 · schematic, 3 m assumed',
      basis: `${SRC}: the pillar stands on a three-tier pyramidal structure of cells (1354). Plan size and position are assumed: the position is the east end of the mapped palace outline, nearest the mosque.`,
      unreachableOk: true, unreachableNote: 'a solid schematic tier; look at it from beside.' },
    { id: 'c-pyr-2', kind: 'building', poly: rectAt(PC, 18, 18, 0), roof: 'flat', merlon: true, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL,
      h: { v: 6, src: 'inferred', note: 'second tier, 6 m above ground (3 m per tier assumed)' }, name: 'Pyramid of cells, tier 2 · schematic, 6 m assumed',
      basis: `${SRC}: three-tier pyramidal base for the pillar; tier sizes assumed.`, unreachableOk: true, unreachableNote: 'a solid schematic tier.' },
    { id: 'c-pyr-3', kind: 'building', poly: rectAt(PC, 12, 12, 0), roof: 'flat', merlon: true, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL,
      h: { v: 9, src: 'inferred', note: 'third tier, 9 m above ground (3 m per tier assumed)' }, name: 'Pyramid of cells, tier 3 with eight chhatris · schematic, 9 m assumed',
      chhatris: [[5, 5], [5, 0], [5, -5], [0, 5], [0, -5], [-5, 5], [-5, 0], [-5, -5]].map(([x, y]) => [PC[0] + x, PC[1] + y]),
      basis: `${SRC}: the original structure had a railing, eight domed chhatris and a lion at each corner. Chhatris are placed round the top tier; lions and railing are not drawn.`,
      unreachableOk: true, unreachableNote: 'a solid schematic tier.' },
    { id: 'c-ashoka-pillar', kind: 'tower', at: PC, r: 0.6, h: { v: 22.1, src: 'inferred', note: '13.1 m pillar (Wikipedia, secondary) on a 9 m assumed pyramid; drawn as a plain shaft without capital' },
      src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL, name: 'Ashokan pillar on the pyramid · schematic, 13.1 m shaft',
      basis: `${SRC}: a polished sandstone Ashokan pillar of 13.1 m, brought from Topra and re-erected in 1356. Its exact position is not mapped; it is placed on the assumed pyramid.`,
      unreachableOk: true, unreachableNote: 'a solid schematic shaft.' },
  ];

  T.eras = [
    { id: '1356', year: '1356', label: "Firuz Shah's citadel", short: 'Firuz Shah 1356', lens: 'none',
      summary: 'The citadel of Firozabad, begun about 1354 by Firuz Shah Tughlaq on the Yamuna: a rubble-walled enclosure holding a palace, the Jami Masjid, a circular baoli and the Ashokan pillar on its pyramid of cells (re-erected 1356).',
      basis: 'Documented layer: only the mapped outline and three mapped named outlines, carried back (inferred). Constructed layer: written descriptions only.',
      conjecture: 'No plan, survey or early view was read. Wall height, tier sizes, pillar position and every storey height are assumptions. Not drawn: gateways (the West Gate is named but not mapped), palace halls and the court, the river bastion, the octagonal inscribed structure, and the second pillar.',
      sources: [], facts: [`${SRC}: citadel built about 1354; the pillar was re-erected in 1356 (13.1 m, from Topra); in 1398 Timur prayed in the Jami Masjid.`] },
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'The ruins as OpenStreetMap maps them now, on Terrarium terrain, beside the Yamuna-side roads of Delhi.',
      basis: 'OSM ways inside the window; Terrarium DEM. Constructed view: written descriptions only.',
      conjecture: 'Heights are unknown (kerb-high) on the documented layer. Missing: a plan with the wall circuit, gates, palace halls; the pillar position; wall heights.',
      sources: [], facts: [`${SRC}: later rulers reused much of the stone; the Jami Masjid prayer hall is ruined; the baoli is locked and entered by permission.`] },
  ];
}
