// Curation for Dongartal Fort (Devlapar fort), Nagpur district, Maharashtra. Evidence: docs/research/dongartal-fort-q97148059-pass.md.
// Tier T1 on the documented layer (OSM outline of the base fort, three mapped buildings, terrain). Constructed layer: wall on the outline, corner towers, two gates, from two secondary written sources.

export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Dongartal Fort (Devlapar fort), Nagpur district, Maharashtra. Auto-T1 trace with light curation, tier T1 (outline-only); T2 is blocked on a plan.',
  'Base: data/traces/dongartal-fort-q97148059.trace.json (OSM ODbL; Terrarium z15, ~30 m SRTM-derived terrain). The outline (about 43 x 35 m, ruins=yes, Q97148059) sits on the ledger point; it matches the roughly half-acre base fort in the written sources, not the 8-acre hilltop.',
  'Kept: the outline and three mapped buildings. Dropped: a road starting 2.5 km outside the grid.',
  'Constructed layer (eras 1200s and today, tinted): wall on the outline, four corner towers, a north gate and a small west gate. Gate positions on the wall are assumed (only the direction is documented). Heights are assumptions with their rule stated.',
];

export default function curate(T, h) {
  const O = h.byId('outline');
  O.name = 'Base fort outline · mapped (OSM, Q97148059)';
  try { h.remove('road-4'); } catch (e) { /* absent */ }

  const ALL = ['1200s', 'today'];
  const SRC = 'Durg Bharari "Dongartal" and The Hitavada (2021) on the ASI plan (secondary)';
  const NG = [5.3, 16.8], WG = [-16, 4.7];
  T.constructed = [
    { id: 'c-wall', kind: 'wall', path: O.poly, closed: true, thick: 2, merlon: true, src: 'inferred', ev: 'schematic', conf: 0.15, eras: ALL,
      h: { v: 6, src: 'inferred', note: 'the base fort was once two-storied; no wall height is given (hilltop walls are 5-6 ft); 6 m assumed as a two-storey wall' },
      name: 'Base-fort wall on the mapped outline · schematic, 6 m assumed',
      basis: `${SRC}: base fort walls stand in good condition on all four sides, merlons on the walls, the fort once two-storied. The wall is drawn on the OSM outline; thickness and height are assumptions.` },
    ...O.poly.map((p, i) => ({ id: `c-corner-${i + 1}`, kind: 'tower', at: p, r: 2, h: { v: 8, src: 'inferred', note: 'assumed a little above the 6 m wall; the source says only that each corner has a minaret' }, merlon: true, src: 'inferred', ev: 'schematic', conf: 0.15, eras: ALL, unreachableOk: true, unreachableNote: 'solid schematic corner tower.',
      name: `Corner tower ${i + 1} · schematic, 8 m assumed`, basis: `${SRC}: each corner of the fort has a minaret. Placed at the OSM outline vertex; shape and height assumed.` })),
    { id: 'c-gate-north', kind: 'gate', wall: 'c-wall', at: NG, w: 4, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL, name: 'North main gate · schematic opening',
      basis: `${SRC}: the base fort main gate faces north (lime-plaster carvings). Its place along the north wall is assumed (midpoint of the northern outline edge).` },
    { id: 'c-gate-west', kind: 'gate', wall: 'c-wall', at: WG, w: 2.5, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL, name: 'West small gate · schematic opening',
      basis: `${SRC}: a smaller gate in the west wall is used for entry and exit. Its place along the west wall is assumed (midpoint of the western outline edge).` },
  ];

  T.eras = [
    { id: '1200s', year: '12th-13th c.', label: 'Gond fort (traditional date)', short: '1200s', lens: 'none',
      summary: 'A small walled base fort with merlons, corner towers, a north gate and a small west gate, on a forested hill (Gond, dated 12th-13th century by one source; another credits a Gond king or Bakht Buland Shah, so the builder is disputed).',
      basis: 'Documented layer: mapped outline carried back (inferred). Constructed layer: written descriptions only.',
      conjecture: 'No plan or survey was read. Not drawn: the 8-acre hilltop wall circuit, the ruined east gate, the Balekilla citadel (about 40 x 40 ft), the south bastion and two path bastions, the stepwell, reservoir, dry pond, dargah and well, because none has a position in a source read. Gate places along the wall, wall height and tower shape are assumptions.',
      sources: [], facts: [`${SRC}: the fort is on the Ramtek hills about 68 km from Nagpur; base fort about half an acre, whole fort about 8 acres at 1,520 ft; a Gond date of 12th-13th century is given by one source, the builder is disputed in another.`] },
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'The base fort as OpenStreetMap maps it (ruins) with three mapped buildings nearby, on Terrarium terrain. The ASI lists it as centrally protected and began conservation in 2021.',
      basis: 'OSM ways inside the grid; Terrarium DEM. Constructed view: written descriptions only.',
      conjecture: 'Heights are unknown (kerb-high). Missing: a plan with the hilltop circuit, citadel and gates; wall heights; what the three mapped buildings are.',
      sources: [], facts: [`${SRC}: the interior of the base fort has largely collapsed and the upper path is gone; a forest watchtower stands on the citadel.`] },
  ];

}
