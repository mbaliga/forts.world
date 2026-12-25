// Curation for Devanahalli Fort (Bengaluru Rural area, Karnataka; the ledger lists Bengaluru Urban district). Evidence: docs/research/devanahalli-fort-q5266481-pass.md.
// Tier T1 on the documented layer (OSM wall bands, named West Entrance, Tipu's birthplace zone, buildings, roads, terrain). The constructed layer is a schematic rampart with the bastions and two gates the written sources describe.
import { carryOver } from './_common.mjs';

export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Devanahalli Fort, Karnataka. Auto-T1 trace with curation, tier T1; T2 is blocked on a plan or survey.',
  'Base: data/traces/devanahalli-fort-q5266481.trace.json (OSM ODbL; Terrarium z15, ~30 m SRTM-derived terrain). The OSM site relation 8744577 has no outline of its own: the fort is the three mapped wall bands (South wall, North wall, West Entrance), about 375 x 255 m (Wikipedia: about 20 acres, 8 ha). The scene origin is on the fort centre, 174 m east of the ledger point (which sits at the west end of the fort).',
  'Dropped as hanging or clipped by the terrain grid: far waterways, the Chikka Amani Kere lake (extends to 505 m north), one building straddling the south edge. The OSM wall bands are kept as mapped, kerb-high (no height in any source).',
  'Constructed layer (eras 1501, late 18th c., 1791 and today, tinted): a schematic rampart on a ring drawn through the mapped wall bands (closed across the two unmapped stretches, east and west), ten round bastions at the mapped lobes, an east and a west gate. Heights are assumptions with their rule stated.',
];

// centreline of the wall ring, read between the inner and outer edges of the mapped bands (OSM ways 408877329 north, 369237242 south, 408877326 west).
// The east end (about y -33 to 4) and the west end (about y -34 to 53) are not mapped as bands: the ring is closed across them with straight lines.
const RING = [[200, 4], [188, 56], [150, 66], [124, 69], [82, 82], [42, 96], [-4, 107], [-40, 107.5], [-50, 104], [-90, 91], [-120, 76], [-134, 62.5], [-144, 53], [-146, 42], [-148, 34], [-149, 9], [-152, -28], [-152, -34], [-120, -68], [-90, -97], [-45, -107], [0, -113], [40, -114], [100, -111], [145, -110], [175, -92], [195, -72], [194, -33]];
// centres of the ten round lobes OSM draws on the outer face of the north and south bands: [x, y, radius]
const LOBES = [[189, 70, 6], [118.5, 83, 6], [41.5, 109, 6], [-49, 119, 8], [-136, 83, 8], [-163, -35, 7], [-84, -109, 6], [-14, -121, 6], [69, -120, 6], [143, -119, 5]];
const LIM = 350;

export default function curate(T, h) {
  try { for (const e of [...T.elements]) { if (e.kind === 'road') continue; const P = e.path || e.poly || (e.at ? [e.at] : []); if (P.some((p) => Math.abs(p[0]) > LIM || Math.abs(p[1]) > LIM)) h.remove(e.id); } } catch (e) { console.error('devanahalli: clip skipped', e.message); }
  const wn = h.byId('wall-16'); if (wn) wn.name = 'North wall band · mapped (OSM way 408877329)';
  const ws = h.byId('wall-10'); if (ws) ws.name = 'South wall band · mapped (OSM way 369237242)';
  const ww = h.byId('wall-13'); if (ww) ww.name = 'West Entrance · mapped wall lines (OSM way 408877326)';
  const wz = h.byId('zone-95'); if (wz) wz.name = "Sultan Tipu's birth place · mapped (OSM way 1033444038)";

  const ALL = ['late18c', '1791', 'today'];
  const SRC = 'Wikipedia "Devanahalli Fort" and the Bengaluru Rural district tourism page (secondary)';
  const E1 = ['1501'];
  T.constructed = [
    { id: 'c-mud', kind: 'wall', path: RING, closed: true, thick: 5, merlon: false, src: 'inferred', ev: 'schematic', conf: 0.1, eras: E1,
      h: { v: 5, src: 'inferred', note: 'no height is given for the mud fort; 5 m is a round figure for an earthen rampart, a guess and not a measurement' },
      name: 'Mud rampart of 1501 · schematic, 5 m assumed',
      basis: `${SRC}: Malla Byre Gowda built a mud fort here in 1501 with the consent of the Vijayanagara king. Its extent is not described; the ring of the later stone fort is used as a stand-in.` },
    { id: 'c-wall', kind: 'wall', path: RING, closed: true, thick: 3.5, merlon: true, src: 'inferred', ev: 'schematic', conf: 0.15, eras: ALL,
      h: { v: 7, src: 'inferred', note: 'no wall height is given in any source read; 7 m is a round figure for a dressed-masonry curtain with a broad inner battlement, an assumption' },
      name: 'Stone rampart · schematic, 7 m assumed',
      basis: `${SRC}: Hyder Ali rebuilt the fort in stone, faced with dressed masonry, roughly oval, with a broad battlement along the inner side. The line follows the mapped wall bands (OSM) and is closed by straight segments across the two stretches not mapped as bands; it is not a survey.` },
    ...LOBES.map(([x, y, r], i) => ({ id: `c-bastion-${i + 1}`, kind: 'bastion', at: [x, y], r, merlon: true, src: 'inferred', ev: 'schematic', conf: 0.2, eras: ALL,
      h: { v: 8, src: 'inferred', note: 'assumed 1 m above the 7 m rampart; no bastion height is given in any source read' },
      name: `Round bastion ${i + 1} · schematic, 8 m assumed`,
      basis: `${SRC}: 12 semicircular bastions at regular intervals, with gun points of lime and brick. This one stands at a round lobe that OpenStreetMap draws on the outer face of the mapped wall band; OSM shows ten lobes on the north and south bands, so two of the twelve are not placed.` })),
    { id: 'c-gate-west', kind: 'gate', wall: 'c-wall', at: [-148.2, 29], w: 3, src: 'inferred', ev: 'schematic', conf: 0.2, eras: ALL,
      name: 'West gate · schematic opening',
      basis: `${SRC}: entrances at the east and west, small and sized for horses of the era. The west opening is cut where the mapped road (OSM way 53555666) enters the ring, beside the mapped West Entrance wall lines; the true position is not documented.` },
    { id: 'c-gate-east', kind: 'gate', wall: 'c-wall', at: [199.4, -1], w: 3, src: 'inferred', ev: 'schematic', conf: 0.15, eras: ALL,
      name: 'East gate · schematic opening',
      basis: `${SRC}: entrances at the east and west. The east side is not mapped as a wall band; the opening is cut where the same mapped road (OSM way 53555666) meets the ring, an assumption.` },
  ];

  carryOver(T, '1501', [], { note: 'nothing from the present map is carried to 1501: the mud fort had no recorded plan' });
  const WALLS = ['wall-10', 'wall-13', 'wall-16'].filter((id) => h.byId(id));
  carryOver(T, 'late18c', WALLS, { note: 'the present mapped wall lines assumed to be the stone fort Hyder Ali built; no plan or survey was read' });
  carryOver(T, '1791', WALLS, { note: 'the present mapped wall lines assumed unchanged at the 1791 siege; no plan was read' });

  T.eras = [
    { id: '1501', year: '1501', label: 'Mud fort of Malla Byre Gowda', short: '1501', lens: 'none',
      summary: 'The first fort, of mud, founded in 1501 by the Avathi chieftain Malla Byre Gowda, a Vijayanagara vassal, at Devanadoddi (now Devanahalli). Its extent is not described: a plain earthen rampart on the later fort ring stands in.',
      basis: 'Documented layer: nothing from the present map is carried to this date. Constructed layer: one rampart, from written descriptions only.',
      conjecture: 'No plan or early view was read. Extent, height, gates and everything inside are not known. Not drawn: any bastion or gate (the sources describe those only for the stone fort), buildings, ditch.',
      sources: [], facts: [`${SRC}: built about 1501 with the consent of Devaraya; it stayed with the builder\'s descendants until the mid-18th century.`] },
    { id: 'late18c', year: 'Late 18th c.', label: 'Hyder Ali, stone fort', short: 'Hyder Ali', lens: 'none',
      summary: 'The fort rebuilt in stone under Hyder Ali (Mysore), giving the present structure: an oval of about 20 acres faced with dressed masonry, 12 semicircular bastions with lime-and-brick gun points, a broad inner battlement, small gates east and west. Tipu Sultan, born here in the 1750s, later renamed the place Yousafabad.',
      basis: 'Documented layer: the three OSM wall bands, carried back (inferred). Constructed layer: written descriptions, with bastions at the mapped lobes.',
      conjecture: 'The exact rebuilding date and the wall height are not given. Ten of the twelve bastions are placed (at mapped lobes), gate positions are assumptions. Not drawn: the Venugopalaswamy temple, the house of Dewan Purnaiah, the house of Hyder Ali and Tipu, the town inside the walls, the moat or ditch (none is described), the stairs up the wall.',
      sources: [], facts: [`${SRC}: Hyder Ali rebuilt the fort in stone; Tipu Sultan held it afterwards and renamed it Yousafabad, a name that never became popular. A memorial to Tipu's birth stands about 150 m south-west of the fort.`] },
    { id: '1791', year: '1791', label: 'Cornwallis siege', short: '1791', lens: 'none',
      summary: 'In the Third Anglo-Mysore War Lord Cornwallis besieged the fort and took possession (1791). The stone ring is drawn whole: no damage or repair is documented.',
      basis: 'Documented layer: the OSM wall bands, carried back (inferred). Constructed layer: the same rampart, bastions and gates.',
      conjecture: 'No siege plan or breach position was read; the schematic ring shows the fort undamaged and so over-states what stood after the siege.',
      sources: [], facts: [`${SRC}: in 1791, during the Anglo-Mysore War, Cornwallis besieged the fort and took it.`] },
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'The fort as OpenStreetMap maps it now: the north and south wall bands with their round lobes and the West Entrance lines, on Terrarium terrain. A small town with temples stands inside the walls; the ASI protects the fort and the birthplace memorial.',
      basis: 'OSM ways inside the window; Terrarium DEM. Constructed view: written descriptions only.',
      conjecture: 'Wall heights are unknown (kerb-high) on the documented layer. The east end of the circuit is not mapped. Missing: a plan with wall circuit, gates and bastions, wall heights, the temples and houses inside.',
      sources: [], facts: [`${SRC}: the fort lies about 35 km north of Bengaluru beside the airport road; inside are the Venugopalaswamy temple and the house of Dewan Purnaiah.`] },
  ];
}
