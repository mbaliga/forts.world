// Curation for Purana Qila (Old Fort), Delhi. Evidence and gaps: docs/research/purana-qila-pass.md.
// Tier T1 on the documented layer. The auto base trace picked the wrong feature as its "outline": OSM way 545405140, the Purana Qila Baoli
// (a stepwell, about 20 x 28 m). The ~650 x 700 m fort circuit (OSM ways 973075081 castle zone and 973075080 city wall) is in the trace but
// its vertices run to 340 m from the origin while the terrain grid is only +-200 m, so the circuit is clipped to the grid here and a re-centred base trace is needed.
import { carryOver } from './_common.mjs';

export const TIER = 'T1';
export const STATUS = 'needs-recentred-trace';
export const HEADER = [
  'Purana Qila (Old Fort), Delhi. Auto-T1 trace with curation, tier T1: only the part of the fort inside the +-200 m terrain grid is drawn; a re-centred, wider base trace is needed for the whole circuit.',
  'Base: data/traces/purana-qila.trace.json (OSM ODbL; Terrarium z15, ~30 m SRTM-derived terrain). Its "outline" is the Purana Qila Baoli (OSM way 545405140), not the fort.',
  'Mapped here: the mapped city-wall line (OSM way 973075080) clipped to the grid, Bada Darwaza (clipped at the grid edge), Sher Mandal, Qila-i-Khuna mosque, the baoli. Humayun Darwaza, Talaqi Darwaza and Sher Shah Suri Gate lie outside the grid.',
  'Constructed layer (eras 1538, 1541, today; tinted): rampart on the clipped wall line, the western gate block, Sher Mandal and the mosque, from written descriptions; heights are assumptions with their rule stated.',
];

// Liang-Barsky clip of a segment to the box [-L, L]^2; returns [p, q] or null
function clipSeg(a, b, L) {
  let t0 = 0, t1 = 1; const dx = b[0] - a[0], dy = b[1] - a[1];
  for (const [p, q] of [[-dx, a[0] + L], [dx, L - a[0]], [-dy, a[1] + L], [dy, L - a[1]]]) {
    if (p === 0) { if (q < 0) return null; } else { const r = q / p; if (p < 0) { if (r > t1) return null; if (r > t0) t0 = r; } else { if (r < t0) return null; if (r < t1) t1 = r; } }
  }
  return [[a[0] + dx * t0, a[1] + dy * t0], [a[0] + dx * t1, a[1] + dy * t1]];
}
const r1 = (p) => [+p[0].toFixed(1), +p[1].toFixed(1)];

export default function curate(T, h) {
  const L = 196;
  const BAOLI = h.byId('outline');
  BAOLI.name = 'Purana Qila Baoli (stepwell) · mapped (OSM way 545405140); this is not the fort outline';
  BAOLI.note = 'The auto base trace used this small archaeological site as its outline. The fort circuit is the clipped wall line.';

  // ---- the mapped circuit, clipped to the terrain grid -----------------------------------------------------------------------------
  const ring = h.byId('wall-21').path, runs = [];
  let cur = null;
  const n = ring.length;
  for (let i = 0; i < n; i++) {
    const a = ring[i], b = ring[(i + 1) % n], c = clipSeg(a, b, L);
    if (!c) { cur = null; continue; }
    const startsInside = Math.abs(a[0]) <= L && Math.abs(a[1]) <= L;
    if (!cur || !startsInside) { cur = [r1(c[0])]; runs.push(cur); }
    cur.push(r1(c[1]));
    if (!(Math.abs(b[0]) <= L && Math.abs(b[1]) <= L)) cur = null;
  }
  // a run that wraps past the ring start joins the last run
  const good = runs.filter((r) => r.length >= 3);
  h.remove('wall-21', 'zone-22');
  const wallIds = [];
  good.forEach((p, i) => {
    const id = `wall-clip-${i + 1}`; wallIds.push(id);
    h.add({ id, kind: 'wall', path: p, src: 'osm:way/973075080', ev: 'mapped', conf: 0.8, name: `Fort wall line ${i + 1} · mapped (OSM way 973075080), part inside the terrain grid`, note: 'OSM city-wall line of the Purana Qila circuit, clipped to the +-196 m terrain grid; the rest of the circuit lies outside the grid and is not drawn. No height is mapped.' });
  });

  // ---- Bada Darwaza: mapped footprint straddles the grid edge (x -216 to -174); clipped to x >= -196 -----------------------------------
  const BD = h.byId('building-12');
  BD.poly = BD.poly.map((p) => [Math.max(p[0], -L), p[1]]);
  BD.name = 'Bada Darwaza (Bara Darwaza, west gate) · mapped (OSM way 370944284), clipped at the grid edge';
  BD.note = 'The mapped footprint extends west to about x=-216 m, beyond the terrain grid; the part inside is drawn.';

  const SM = h.byId('building-4'), MQ = h.byId('building-10');
  SM.name = 'Sher Mandal · mapped footprint (OSM way 233262400)';
  MQ.name = 'Qila-i-Kuhna (Qila-i-Khuna) Mosque · mapped footprint (OSM way 370569205)';

  // ---- eras on the documented layer ------------------------------------------------------------------------------------------------------
  carryOver(T, '1538', [...wallIds, 'building-12'], { note: 'present mapped wall and gate footprint assumed unchanged since the founding of the citadel; no early plan was read' });
  carryOver(T, '1541', [...wallIds, 'building-12', 'building-4', 'building-10'], { note: 'present mapped footprints assumed unchanged since Sher Shah\'s works; no early plan was read' });

  // ---- constructed (schematic) layer -------------------------------------------------------------------------------------------------------
  const ALL = ['1538', '1541', 'today'], SS = ['1541', 'today'];
  const IND = 'Incredible India "Purana Quila" (https://www.incredibleindia.gov.in/en/delhi/delhi/purana-quila)';
  const AHS = 'ancient-history-sites.com "Purana Qila: The Sixteenth-Century Citadel of Delhi"';
  const WMF = 'World Monuments Fund "A Walk Around Purana Qila"';
  const cen = (p) => [p.reduce((s, q) => s + q[0], 0) / p.length, p.reduce((s, q) => s + q[1], 0) / p.length].map((v) => +v.toFixed(1));
  T.constructed = [
    ...wallIds.map((id, i) => ({ id: `c-wall-${i + 1}`, kind: 'wall', path: h.byId(id).path, thick: 4, merlon: true, stands_for: id, src: 'osm:way/973075080', ev: 'schematic', conf: 0.2, eras: ALL,
      h: { v: 18, src: 'inferred', note: 'about 18 m from Incredible India and ancient-history-sites (secondary); the World Monuments Fund says up to 20 m in places; uniform height is an assumption' },
      name: `Rampart ${i + 1} · schematic, 18 m assumed`, basis: `${IND}; ${AHS}; ${WMF}: walls about 1.5 km (over a mile) round, about 18 m high (up to 20 m), about 4 m thick, topped with merlons. Drawn on the mapped OSM wall line inside the grid; the true wall course and thickness are not surveyed here.` })),
    { id: 'c-bara-darwaza', kind: 'building', poly: BD.poly, roof: 'flat', merlon: true, arches: true, unreachableOk: true, unreachableNote: 'a solid schematic gate block with no passage cut; look at it from outside.', src: 'osm:way/370944284', ev: 'schematic', conf: 0.2, eras: ALL,
      h: { v: 14, src: 'inferred', note: 'assumed two storeys, a little below the 18 m rampart; no gate height was read' },
      name: 'Bara Darwaza, west gate · schematic, 14 m assumed', basis: `${AHS}: Bara Darwaza (Big Gate) faces west and is still in use; each of the three gateways is a two-storey sandstone structure flanked by large semicircular towers (${IND}). Footprint is the mapped OSM gate building clipped at the grid edge; the flanking towers are not drawn because their position lies outside the grid.` },
    { id: 'c-sher-mandal', kind: 'building', poly: SM.poly, roof: 'flat', chhatris: [cen(SM.poly)], unreachableOk: true, unreachableNote: 'a solid schematic octagonal block with no door or stair drawn; look at it from outside.', src: 'osm:way/233262400', ev: 'schematic', conf: 0.2, eras: SS,
      h: { v: 12, src: 'inferred', note: 'assumed height for a two-storey octagonal red-sandstone tower; no height is given in the sources read' },
      name: 'Sher Mandal · schematic, 12 m assumed', basis: `${AHS}: a two-storey octagonal tower of red sandstone with an eight-pillared chhatri on the roof (${IND} also says double-storied octagonal). Attribution is disputed between pages read (Archnet says Sher Shah, Incredible India says Babur); drawn on the mapped footprint from Sher Shah's phase.` },
    { id: 'c-qila-i-kuhna', kind: 'building', poly: MQ.poly, roof: 'flat', arches: true, domes: [[50, 55, 5.5]], domeShape: 'half', unreachableOk: true, unreachableNote: 'a solid schematic prayer hall with no door drawn; look at it from outside.', src: 'osm:way/370569205', ev: 'schematic', conf: 0.2, eras: SS,
      h: { v: 10, src: 'inferred', note: 'assumed height of the prayer hall wall below its dome; no height was read' },
      name: 'Qila-i-Kuhna Mosque · schematic, 10 m assumed', basis: `${AHS}: built 1541 under Sher Shah; single-aisle prayer hall 51.20 x 14.90 m with five horseshoe-arched entrances and one dome. Footprint is the mapped OSM building; dome centre and radius are assumed.` },
  ];

  T.eras = [
    { id: '1538', year: '1538', label: "Humayun's Dinpanah citadel", short: 'Dinpanah 1538', lens: 'none',
      summary: "The inner citadel of Humayun's city Dinpanah: a high rampart and the western Bara Darwaza, drawn only inside the +-200 m terrain grid.",
      basis: 'Documented layer: the mapped wall line and gate footprint carried back (inferred). Constructed layer: written descriptions only.',
      conjecture: 'No plan or early view was read. Not drawn: the part of the circuit outside the grid, the Humayun and Talaqi gates (outside the grid), the lake and moat, bastions (no count read), and anything of the interior of this phase, none of which survives or is sourced.',
      sources: [], facts: [`${IND}: founded 1538 as the inner citadel of Humayun's city; Archnet (https://archnet.org/sites/2541) gives 1533 as the start of work, so the date is uncertain.`, 'Delhi Tourism (https://delhitourism.gov.in/tourist_place/purana_quila.html): Humayun built the massive gateway and walls; Sher Shah carried on the work.'] },
    { id: '1541', year: '1541', label: "Sher Shah Suri's works", short: 'Sher Shah 1541', lens: 'none',
      summary: "Sher Shah Suri completes the walls and adds the Qila-i-Kuhna mosque (1541) and the octagonal Sher Mandal near the west gate.",
      basis: 'Documented layer: mapped footprints carried back (inferred). Constructed layer: written descriptions only.',
      conjecture: 'Building heights, dome size and gate towers are assumptions. Not drawn: interior palaces and houses (none read), the Humayun period buildings that Archnet says do not survive, and the circuit outside the grid.',
      sources: [], facts: [`${AHS}: mosque completed 1541, prayer hall 51.20 x 14.90 m, five horseshoe-arched entrances, one dome.`, 'Archnet (https://archnet.org/sites/2541): Sher Shah completed the walls and built the Sher Mandal and the mosque near the western gate.'] },
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'The fort as OpenStreetMap maps it, on Terrarium terrain, inside the +-200 m grid: the wall line, the western Bara Darwaza, Sher Mandal, the mosque and the baoli.',
      basis: 'OSM ways inside the window; Terrarium DEM. Constructed view: written descriptions only.',
      conjecture: 'Heights are unknown (kerb-high) on the documented layer. The grid covers only the west central part of the roughly 650 x 700 m circuit: the Humayun Darwaza, Talaqi Darwaza, Sher Shah Suri Gate, the lake and most of the wall are outside it. A base trace re-centred near (-10, 16) m from the present origin with a half-width of about 400 m is needed.',
      sources: [], facts: [`${AHS}: Archaeological Survey of India excavation seasons in 1954-55, 1969-73, 2013-14 and 2017-18.`] },
  ];
}
