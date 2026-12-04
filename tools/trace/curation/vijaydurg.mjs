// Curation for Vijaydurg (Gheria), Sindhudurg, Maharashtra. Evidence: docs/research/vijaydurg-pass.md.
// Tier T1 on the documented layer (nine mapped wall segments, the OSM fort outline, the coast, terrain); the constructed layer is drawn from written descriptions only.
// No plan was registered: the BnF French plans found on Commons are leads whose identity with Vijaydurg is not established.
import { carryOver, bastionRing, gateTowers } from './_common.mjs';

export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Vijaydurg (Gheria), Sindhudurg, Maharashtra. Auto-T1 trace with light curation, tier T1 (mapped wall segments and outline); T2 is blocked on a registered plan.',
  'Base: data/traces/vijaydurg.trace.json (OSM ODbL; Terrarium z15, ~30 m SRTM-derived terrain, so scarps are smoothed). Coastline ways and roads that leave the 740 m terrain grid are dropped.',
  'Mapped: OSM relation 9158821 (fort outline), nine wall ways, the western coast, a modern road, one unnamed building footprint, the fort marker node.',
  'Constructed layer (eras 1653, 1756, today; tinted): rampart on the mapped wall lines, round bastions, one gate-tower pair at the end of the mapped road. Heights are assumptions with the rule stated.',
];

export default function curate(T, h) {
  // drop what lies outside the terrain grid (it would hang in the air)
  h.remove('coastline-5', 'coastline-11', 'road-2', 'road-9');
  h.byId('outline').name = 'Fort site outline · mapped (OSM relation 9158821)';
  const WALLS = ['wall-4', 'wall-6', 'wall-7', 'wall-10', 'wall-12', 'wall-13', 'wall-14', 'wall-16', 'wall-17'];
  for (const id of WALLS) { const w = h.byId(id); w.name = `Fort wall segment · mapped (${w.src.replace('osm:', 'OSM ')})`; }

  const SRC = 'Wikipedia "Vijaydurg Fort", the Maharashtra gazetteer text on the Bilham/CIRES page and the Anantamias summary of the NIO report (all secondary)';
  const ALL = ['1653', '1756', 'today'];
  const lines = WALLS.map((id) => h.byId(id));
  const P = {}; for (const w of lines) P[w.id] = w.path;

  T.constructed = [
    ...lines.map((w) => ({ id: `c-${w.id}`, kind: 'wall', path: w.path, closed: false, thick: 4, merlon: true, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL,
      h: { v: 9, src: 'inferred', note: 'no rampart height is read here: the 36 m wall figure on Wikipedia conflicts with a NIO account of walls rising from a ~15 m rock face, so a plain 9 m is assumed above the base of each segment' },
      name: `Rampart on mapped wall segment (${w.src.replace('osm:', 'OSM ')}) · schematic, 9 m assumed`,
      basis: `${SRC}: a triple line of walls (two inner older lines, an outer line added by Shivaji) with round towers. Which mapped segment belongs to which of the three lines is not documented, so every mapped segment is raised the same way.` })),
    // bastions: the gazetteer counts 27; spacing chosen so the total is about that, on the long outer lines only
    ...['wall-7', 'wall-4', 'wall-12', 'wall-13', 'wall-17', 'wall-16'].flatMap((id) => bastionRing({ path: P[id], closed: false, spacing: id === 'wall-7' ? 40 : 45, r: 5, h: 11, idPrefix: `c-bastion-${id.replace('wall-', 'w')}`, eras: ALL,
      hNote: 'assumed 2 m above the 9 m rampart',
      basis: `${SRC}: the walls are protected by twenty-seven bastions (gazetteer); the older wall had round towers. Spacing along the mapped lines is an assumption, not a surveyed position.` })),
  ];
  // main gate: a written source names a main gate (police quarters opposite, later); its position is not documented. Tied to the end of the mapped road (OSM way, unnamed) where it meets the nearest wall line.
  const road = h.byId('road-3'), end = road.path[road.path.length - 1];
  let best = [1e9, null, null];
  for (const id of WALLS) { const p = P[id]; for (let i = 0; i < p.length - 1; i++) { const a = p[i], b = p[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], l2 = dx * dx + dy * dy || 1, u = Math.max(0, Math.min(1, ((end[0] - a[0]) * dx + (end[1] - a[1]) * dy) / l2)), q = [a[0] + u * dx, a[1] + u * dy], d = Math.hypot(end[0] - q[0], end[1] - q[1]); if (d < best[0]) best = [d, id, q]; } }
  if (best[0] < 40) {
    const at = [+best[2][0].toFixed(1), +best[2][1].toFixed(1)];
    T.constructed.push({ id: 'c-gate-main', kind: 'gate', wall: `c-${best[1]}`, at, w: 4, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL, name: 'Main gate · schematic opening at the end of the mapped road',
      basis: `${SRC}: a main gate is named but its position is not documented. A 4 m opening is cut where the mapped road meets the nearest mapped wall (${best[0].toFixed(0)} m away) so the constructed fort can be entered; this is a guess.` });
    T.constructed.push(...gateTowers({ wallPath: P[best[1]], gateAt: at, id: 'c-gtower', r: 4, h: 12, hNote: 'assumed a little taller than the 9 m rampart', gap: 7, eras: ALL,
      basis: `${SRC}: a main gate is named. The flanking round towers follow the round-tower description of the older wall; their presence at this gate is not documented.` }));
  }

  // historic eras: only the mapped fort lines carried back (inferred); no earlier plan was read
  const keep = ['outline', ...WALLS];
  const note = 'the present mapped line assumed unchanged since this date; no plan of the period was registered (the sea has breached parts of the western walls since)';
  carryOver(T, '1653', keep, { note });
  carryOver(T, '1756', keep, { note });

  T.eras = [
    { id: '1653', year: '1653', label: "Shivaji's fort", short: 'Shivaji 1653', lens: 'none',
      summary: 'After taking the fort from Bijapur in 1653, Shivaji enlarged it from about 5 acres by adding an outer wall to the older double line, and built towers on the sea-girt headland.',
      basis: 'Documented layer: only the mapped outline and wall segments, carried back (inferred). Constructed layer: written descriptions only.',
      conjecture: 'Which mapped segment is the older inner line or the outer line is not known. Heights, bastion positions and the gate are assumed. Not drawn: the first Shilahara fort of about 1200 (no position), the Khalbatkhana, wells, mosque, saint tomb, the submerged wall, the dockyard 3 km up the creek (outside the terrain grid).',
      sources: [], facts: [`${SRC}: built by Raja Bhoja II of the Shilahara dynasty about 1193-1205; taken by Shivaji from Adil Shah of Bijapur in 1653; the original area was about 5 acres.`] },
    { id: '1756', year: '1756', label: "Angre naval base", short: 'Angre 1756', lens: 'none',
      summary: 'Kanhoji Angre made the fort his coastal capital in 1698. In February 1756 the East India Company fleet and Peshwa forces burned the Maratha fleet at the creek mouth, bombarded the fort and took it.',
      basis: 'Documented layer: mapped lines carried back (inferred). Constructed layer: the written description of a triple wall with 27 bastions.',
      conjecture: 'No plan of 1756 was registered: the French plans on Commons (BnF "Iz-druk", "Gytapor") are not confirmed to show this fort. The fleet, the magazine, bombardment damage and the burned ships are not drawn.',
      sources: [], facts: [`${SRC}: Angre capital from 1698; captured on 11 February 1756 by Clive with about 500 marines after the Company ship Restoration set fire to the anchored fleet; about 250 cannon were taken.`] },
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'The fort as OpenStreetMap maps it: nine wall segments, the site outline and the western coast, on Terrarium terrain. The wall circuit is incomplete; the sea has breached parts of the west walls.',
      basis: 'OSM ways and relations inside the 740 m window; Terrarium DEM. Constructed view: written descriptions only.',
      conjecture: 'Heights unknown (kerb-high) on the documented layer. Missing: a measured plan of the three wall lines, gate positions, buildings (one unlabelled mapped footprint only), the submerged wall position. The eastern trench has been reclaimed for a road.',
      sources: [], facts: [`${SRC}: about 17 to 20 acres enclosed (sources differ); an 1862 note says the fort was in good repair except parts of the first and third walls; inscribed as UNESCO World Heritage in 2025 per the Anantamias summary.`] },
  ];
}
