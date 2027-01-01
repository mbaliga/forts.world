// Curation for Fort Sadras (Sadras, Kancheepuram district, Tamil Nadu). Evidence and conflicts: docs/research/fort-sadras-pass.md.
// Documented layer stays an honest T1 (OSM outline, wall line, one building, the coast and backwater). No plan, survey drawing or dated image was read.
// Constructed layer added 2027-01-02: schematic rampart on the mapped wall ring, four schematic corner bastions (1749), the seaward gate (1711) and the landward gate with a projecting tower (1749).
import { carryOver, levelInlandWaters } from './_common.mjs';

export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Fort Sadras (Dutch VOC fort at Sadras, Tamil Nadu). Auto-T1 trace with light curation, tier T1 (outline + wall line); T2 is blocked on a plan.',
  'Base: data/traces/fort-sadras-cemetery-q97479671.trace.json (OSM ODbL; Terrarium z15, ~30 m SRTM-derived terrain: the coastal flat is smoothed).',
  'The outline is OSM way 911713515 and the wall line is way 911713525 (17 vertices, about 195 x 122 m overall, mapped, not surveyed).',
  'Constructed layer (eras 1711, 1749, today; tinted): rampart, four corner bastions, two gates. Heights are assumptions with their rule stated. Nothing inside the walls is drawn beyond the one mapped building.',
];

export default function curate(T, h) {
  console.error(`${T.id}: derived a surface level for ${levelInlandWaters(T, h)} inland water bodies`);
  h.byId('outline').name = 'Fort outline · mapped (OSM way 911713515)';
  h.byId('wall-34').name = 'Perimeter wall line · mapped (OSM way 911713525), height unknown';
  h.byId('building-28').name = 'Building · mapped (OSM way 911713517), use not tagged';

  const keep = ['outline', 'wall-34', 'building-28', 'water-3', 'coastline-6', 'sea-0'];
  carryOver(T, '1749', keep, { note: 'the present mapped outline, wall line and building are assumed unchanged since the 1749 strengthening; no plan of that date was found' });
  carryOver(T, '1711', ['outline', 'wall-34', 'water-3', 'coastline-6', 'sea-0'], { note: 'the present mapped line is assumed to follow the 1711 enclosure; no plan of that date was found' });

  const wl = h.byId('wall-34').path;
  const near = (p) => wl.reduce((a, q) => (Math.hypot(q[0] - p[0], q[1] - p[1]) < Math.hypot(a[0] - p[0], a[1] - p[1]) ? q : a));
  const gE = near([110, -10]); // seaward (east) side: coast lies east of the fort in the trace
  const gW = near([-55, 5]);   // landward (west) side
  const corners = [near([-80, -55]), near([90, -65]), near([117, 28]), near([-60, 58])];
  const BAS = 'Ancient-history-sites "Fort Sadras": the fort was strengthened in 1749 and bastions were added; three of the original four corner bastions survive (no positions or forms given). Placed at the four extreme vertices of the OSM wall ring; angle and size assumed.';
  T.constructed = [
    { id: 'c-wall-34', kind: 'wall', path: wl, closed: true, thick: 2.5, merlon: true, src: 'inferred', ev: 'schematic', conf: 0.15, eras: ['1711', '1749', 'today'],
      h: { v: 6, src: 'inferred', note: 'walls "rise several metres" (ancient-history-sites); no number is written; 6 m is an assumption' },
      name: 'Rampart on the mapped wall line · schematic, 6 m assumed',
      basis: 'Ancient-history-sites "Fort Sadras": a rectangular enclosure aligned east-west near the beach, enclosed with fortifications in 1711, walls rising several metres; CAPASIA: rectangular, east wall facing the sea. The line is the OSM wall way 911713525, not a survey; thickness 2.5 m is assumed.' },
    ...corners.map((c, i) => ({ id: `c-bastion-${i + 1}`, kind: 'bastion', at: c, r: 6, merlon: true, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ['1749'],
      h: { v: 7, src: 'inferred', note: 'one metre above the assumed 6 m rampart' }, name: `Corner bastion ${i + 1} · schematic, 7 m assumed`, basis: BAS })),
    { id: 'c-gate-sea', kind: 'gate', wall: 'c-wall-34', at: gE, w: 4, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ['1711'],
      name: 'Seaward gate (before 1749) · schematic, position assumed',
      basis: 'Ancient-history-sites: the principal entrance was moved from the seaward side to the landward side in the 1749 works, so one existed on the seaward (east) side before; its exact position is not written, a 4 m opening is cut at the mapped east wall vertex nearest the middle.' },
    { id: 'c-gate-land', kind: 'gate', wall: 'c-wall-34', at: gW, w: 4, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ['1749', 'today'],
      name: 'Landward gate · schematic, position assumed',
      basis: 'CAPASIA: the western wall has an entrance with mounted cannon and a watch tower; ancient-history-sites: the principal entrance moved to the landward side with a small projecting tower (1749). A 4 m opening is cut at the mapped west wall vertex nearest the middle; the projecting tower and cannon are not drawn.' },
  ];

  T.eras = [
    { id: '1711', year: '1711', label: 'Enclosed Dutch station', short: '1711', lens: 'none',
      summary: 'Sadras after the VOC trading station was enclosed by fortifications, shown as the present mapped wall ring carried back with a seaward gate.',
      basis: 'Ancient-history-sites: in 1711 the trading station was enclosed by fortifications (other pages give 1612, 1647 or "mid-seventeenth century" for the settlement and no fort date). The drawn line is today\'s mapped wall carried back, marked inferred.',
      conjecture: 'No plan or dated image was found. Not drawn: warehouses, stables, quarters, well, kitchen, dyeing tanks and drains inside the fort, the seaward bastion and ramparts (CAPASIA, no position), the cemetery (graves 1620-1790, counts differ), any moat (none reported).',
      sources: [],
      facts: ['Sources disagree on dates: 1612 agreement, 1647 settlement, 1711 fortifications.'] },
    { id: '1749', year: '1749', label: 'Strengthened fort', short: '1749', lens: 'none',
      summary: 'The fort after the 1749 works (over 16,000 pagodas): corner bastions added, new warehouses, the entrance moved to the landward side.',
      basis: 'Ancient-history-sites "Fort Sadras" (secondary; it cites a carved stone dated 4 May 1749 now in the Government Museum, Chennai). Bastion positions are assumed at the corners of the mapped ring.',
      conjecture: 'Not drawn: the new warehouses (two large ones stood on the eastern side, no footprints), the projecting gate tower and cannon, the seaward bastion and ramparts. Which of the four corner bastions has not survived is not written.',
      sources: [],
      facts: ['French occupation 1758-59; British capture June 1781, when the fort was looted and partly blown up (ancient-history-sites, CAPASIA).'] },
    { id: 'today', year: 'Today', label: 'Restored ruin', short: 'Ruin', lens: 'none',
      summary: 'The ASI-conserved ruin beside the beach: the mapped wall ring, one mapped building, the backwater and the coast.',
      basis: 'The OSM outline, wall line, building, backwaters and coast; conservation by the Archaeological Survey of India from the 1990s (sources differ on years).',
      conjecture: 'Heights are unknown on the mapped layer (kerb-high). The interior courtyard is said to be about 150 x 80 m (ancient-history-sites). Only three of the four corner bastions survive, so the constructed layer draws none for today.',
      sources: [],
      facts: ['Cemetery: 19-20 graves, dates given as 1620-1769 (Wikipedia) or 1644-1790 (ancient-history-sites).'] },
  ];
}
