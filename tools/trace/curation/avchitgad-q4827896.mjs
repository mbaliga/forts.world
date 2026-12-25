// Curation for Avchitgad, Roha, Raigad district, Maharashtra. Evidence: docs/research/avchitgad-q4827896-pass.md.
// Tier T1 on the documented layer (one OSM marker, one OSM trail, terrain; no outline is mapped). The constructed layer is a small schematic: a rampart on an assumed ellipse of the documented 7 acres, a bastion at each end, an east gate.

export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Avchitgad, Roha, Raigad district, Maharashtra. Auto-T1 trace with light curation, tier T1 (location-only); T2 is blocked on a plan.',
  'Base: data/traces/avchitgad-q4827896.trace.json (OSM ODbL; Terrarium z15, ~30 m SRTM-derived terrain, grid +-200 m only). Checked: the OSM node "Avchitgad Fort" (9196998666) sits on the 280 m crest, the ledger point is 70 m from it, and the trail (way 867159956) climbs to it: the right hill.',
  'Kept: the marker and the trail clipped to the grid. Dropped: way 30893183 (a road 4+ km outside the grid, hanging in the air). No outline, wall, tank or building is mapped.',
  'Constructed layer (eras 1796 and today, tinted): an ellipse of about 7 acres elongated north-south (area from a written source; position, shape and axis are assumptions), a rampart on it, a bastion at the north and south ends and an east-facing gate (the three things a written source states). Heights are assumptions with their rule.',
];

export default function curate(T, h) {
  h.remove('road-1');
  const R = h.byId('road-2');
  R.path = R.path.filter((p) => Math.abs(p[0]) <= 195 && Math.abs(p[1]) <= 195);
  const M = h.byId('marker-0');
  M.unreachableOk = true; M.unreachableNote = 'the node sits on the crest inside the schematic enclosure; the schematic rampart has one east gate whose position is assumed, so the marker may be reached only through it.';

  // assumed enclosure: centre = OSM marker, N-S semi-axis 130, E-W 68 => area ~27,800 m2 = ~6.9 acres (source: summit about 7 acres, north to south). Axis 10 degrees east of north follows the crest read from the DEM.
  const C = M.at, A = 130, B = 68, rot = 10 * Math.PI / 180;
  const pt = (a, k = 1) => [+(C[0] + (B * Math.cos(a)) * Math.cos(rot) + (A * Math.sin(a)) * Math.sin(rot)).toFixed(1), +(C[1] - (B * Math.cos(a)) * Math.sin(rot) + (A * Math.sin(a)) * Math.cos(rot)).toFixed(1)];
  const ring = []; for (let i = 0; i < 48; i++) ring.push(pt(2 * Math.PI * i / 48));
  const north = pt(Math.PI / 2), south = pt(-Math.PI / 2), east = pt(0);

  const ALL = ['1796', 'today'];
  const SRC = 'Durg Bharari "Avchitgad" and Wikipedia/Wikiwand "Avchitgad" (secondary)';
  const AREA = 'summit about 7 acres stretching north to south; position, outline and axis are assumed, not mapped';
  T.constructed = [
    { id: 'c-wall', kind: 'wall', path: ring, closed: true, thick: 2, merlon: false, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL, unreachableOk: true, unreachableNote: 'a schematic parapet on an assumed ellipse; it has one east gate whose position is assumed.',
      h: { v: 3, src: 'inferred', note: 'no wall height is given; a low 3 m parapet is assumed, a guess and not a measurement' },
      name: 'Rampart on an assumed 7-acre ellipse · schematic, 3 m assumed',
      basis: `${SRC}: ${AREA}; bastions close the two ends and a fortified central hummock forms the citadel. No wall line is mapped, so an ellipse of the stated area centred on the OSM fort marker is used. Real wall lines follow the rock and are not an ellipse.` },
    { id: 'c-bastion-n', kind: 'bastion', at: north, r: 7, merlon: true, src: 'inferred', ev: 'schematic', conf: 0.15, eras: ALL, unreachableOk: true, unreachableNote: 'a solid schematic bastion with no stair drawn.',
      h: { v: 6, src: 'inferred', note: 'no bastion height is given; 6 m assumed, above the 3 m parapet' },
      name: 'North bastion · schematic, 6 m assumed', basis: `${SRC}: a bastion at the northern end, partly destroyed, with a medium cannon. Drawn whole at the north end of the assumed ellipse; its true position and size are not documented.` },
    { id: 'c-bastion-s', kind: 'bastion', at: south, r: 7, merlon: true, src: 'inferred', ev: 'schematic', conf: 0.15, eras: ALL, unreachableOk: true, unreachableNote: 'a solid schematic bastion with no stair drawn.',
      h: { v: 6, src: 'inferred', note: 'no bastion height is given; 6 m assumed, above the 3 m parapet' },
      name: 'South bastion · schematic, 6 m assumed', basis: `${SRC}: a bastion at the southern end carrying a square inscription dated Shake 1718 (about 1796 CE, Peshwa period). Drawn at the south end of the assumed ellipse; its true position and size are not documented.` },
    { id: 'c-gate-e', kind: 'gate', wall: 'c-wall', at: east, w: 5, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL,
      name: 'East gate · schematic opening', basis: `${SRC}: the main gate faces east and is ruined, with only the arch of the inner gate left. A 5 m opening is cut at the east side of the assumed ellipse; the true position along the east side is not documented.` },
  ];

  T.diffs ||= {};
  T.diffs['1796'] = { remove: T.elements.filter((e) => e.id !== 'marker-0' && e.id !== 'road-2').map((e) => e.id), add: [], modify: {
    'marker-0': { ev: 'inferred', conf: 0.3, name: 'Avchitgad Fort marker · carried back, inferred', note: 'the present mapped point assumed to mark the same crest in 1796; no earlier plan was found' },
    'road-2': { ev: 'inferred', conf: 0.3, name: 'Avchitgad trail · carried back, inferred', note: 'the present mapped trail assumed to follow an old approach; no earlier plan was found' } } };

  T.eras = [
    { id: '1796', year: '1796', label: 'Peshwa-period fort', short: '1796', lens: 'none',
      summary: 'A small ridge-top fort of about 7 acres stretching north to south, with a bastion at each end, a ruined east gate and a fortified central hummock. The south bastion carries an inscription of Shake 1718 (about 1796 CE).',
      basis: 'Documented layer: the mapped fort marker and trail, carried back (inferred). Constructed layer: written descriptions only.',
      conjecture: 'No plan, survey or early view was read. Not drawn: the central citadel hummock and its lake, the dodecagonal cistern, the seven rock-cut tanks, Shiva and Pingalsai temples, the mansion by the gate, the Baji Pasalkar memorial pillar, the well, the moat, the four cannons and the third citadel entrance, because none has a position in any source read. The ellipse, 3 m rampart height, 6 m bastion height and gate position are assumptions.',
      sources: [], facts: [`${SRC}: the fort stands at about 974-977 ft above Roha in the Konkan; the Adilshah held it until Shivaji took it in 1658; the south bastion inscription reads Shake 1718 (about 1796 CE); Colonel Prother took it in February 1818.`] },
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'The site as OpenStreetMap maps it now on Terrarium terrain: one fort marker and the trail up to it. No outline is mapped.',
      basis: 'OSM node and way inside the grid; Terrarium DEM. Constructed view: written descriptions only.',
      conjecture: 'Heights are unknown. The grid is only +-200 m. Missing: any plan with the wall line, gates, tanks and buildings; wall heights; the position of the east gate.',
      sources: [], facts: [`${SRC}: a hill fort near Roha reached from Pingalsai or Medha, with a ruined east gate and two end bastions; no potable water on top, rock-cut tanks inside.`] },
  ];
}
