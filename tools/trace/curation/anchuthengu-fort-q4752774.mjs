// Curation for Anchuthengu (Anjengo) Fort, Thiruvananthapuram, Kerala. Evidence: docs/research/anchuthengu-fort-q4752774-pass.md.
// Tier T1 on the documented layer (OSM outline, mapped lighthouse and buildings, sea, terrain); a labelled constructed layer is drawn from written descriptions only.
// The outline is OSM relation 3474508 (about 113 x 113 m across the bastion tips, drawn as a square with four corner bastions turned about 45 degrees).
import { levelInlandWaters, carryOver, gateTowers } from './_common.mjs';

export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Anchuthengu (Anjengo) Fort, Thiruvananthapuram district, Kerala. Auto-T1 trace with light curation, tier T1 (outline-only); T2 is blocked on a plan.',
  'Base: data/traces/anchuthengu-fort-q4752774.trace.json (OSM ODbL; Terrarium z15, ~30 m SRTM-derived terrain, so the sandy spit is smoothed).',
  'The outline is OSM relation 3474508 (historic=fort, Q4752774): a square with four corner bastions. The mapped Anjengo Lighthouse (OSM way 1558280049), the sea and the surrounding buildings are kept as mapped.',
  'Constructed layer (era 1699 and today, tinted): rampart on the mapped outline, four corner bastion towers at the outline tips, one gate where a mapped path ends at the east wall, the 1988 lighthouse. Heights are assumptions with their rule stated.',
];

const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);

export default function curate(T, h) {
  const O = h.byId('outline');
  O.name = 'Fort outline · mapped (OSM relation 3474508)';
  try { levelInlandWaters(T, h); } catch (e) { console.error('anchuthengu: levelInlandWaters skipped', e.message); }

  // four corner bastions = the four outermost outline vertices (one per quadrant of the diamond)
  const tips = [[-56.25, 7.94], [-8.48, -56.63], [56.34, -10.16], [6.85, 55.41]].map((t) => O.poly.reduce((b, p) => (dist(p, t) < dist(b, t) ? p : b), O.poly[0]));
  // east gate: the mapped path (OSM, road-6) ends at the east wall
  const road6 = T.elements.find((e) => e.id === 'road-6');
  const gateAt = road6 ? road6.path[road6.path.length - 1] : [33.3, -6.6];
  const snap = (p) => { let best = [1e9, p]; for (let j = 0; j < O.poly.length; j++) { const a = O.poly[j], b = O.poly[(j + 1) % O.poly.length], dx = b[0] - a[0], dy = b[1] - a[1], l2 = dx * dx + dy * dy || 1, u = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / l2)), q = [a[0] + u * dx, a[1] + u * dy], d = dist(p, q); if (d < best[0]) best = [d, q]; } return best; };
  const G = snap(gateAt)[1].map((v) => +v.toFixed(1));

  const ALL = ['1699', 'today'];
  const SRC = 'Wikipedia "Anchuthengu Fort" and the Kerala Museum note "Untold Histories Around the Fort Anjengo" (secondary)';
  T.constructed = [
    { id: 'c-wall', kind: 'wall', path: O.poly, closed: true, thick: 3, merlon: true, src: 'inferred', ev: 'schematic', conf: 0.15, eras: ALL, h: { v: 6, src: 'inferred', note: 'no wall height is given; 6 m assumed for a "high laterite wall" of a small coastal fort (a rule of thumb, not a source figure); the sea side was low in the original per the Kerala Museum note' },
      name: 'Rampart on the mapped outline · schematic, 6 m assumed', basis: `${SRC}: a square fort 256 ft (78 m) a side with high laterite walls under lime plaster, built 1696-99. The rampart follows the OSM outline, which is a map line and not a survey.` },
    ...tips.map((p, i) => ({ id: `c-bastion-${i + 1}`, kind: 'tower', at: p, r: 8, h: { v: 7, src: 'inferred', note: 'assumed 1 m above the 6 m assumed rampart; no bastion height is given' }, merlon: true, src: 'osm:relation/3474508', ev: 'schematic', conf: 0.2, eras: ALL,
      name: `Corner bastion ${i + 1} · schematic, 7 m assumed`, basis: `${SRC}: four bastions at the corners, each mounting eight 18-pounder guns, with lookout views over land and sea. Placed at the four outermost vertices of the mapped outline; the plan shape of each bastion is not drawn, and guns are not modelled.`, unreachableOk: true, unreachableNote: 'a solid schematic bastion block with no stair drawn; look at it from the rampart line.' })),
    { id: 'c-gate-east', kind: 'gate', wall: 'c-wall', at: G, w: 4, src: 'inferred', ev: 'schematic', conf: 0.15, eras: ALL, name: 'East gate · schematic opening', basis: `${SRC}: two entrances, one east toward the river and backwater and one west toward the sea. A 4 m opening is cut where the mapped path (OSM way, road-6) ends at the east wall; its true position and width are not documented. The west gate is not drawn: no mapped feature fixes it.` },
    ...gateTowers({ wallPath: [...O.poly, O.poly[0]], gateAt: G, id: 'c-gtower-east', r: 2.5, h: 7, hNote: 'assumed 1 m above the assumed rampart', gap: 6, eras: ALL,
      basis: `${SRC}: a low archway made entry hard; no gate towers are described. These two small flanking blocks only mark the opening and are an assumption.` }),
    { id: 'c-lighthouse', kind: 'tower', at: [-4.5, 93.2], r: 3.5, h: { v: 38, src: 'inferred', note: '125 ft = 38 m as written in the Kerala Museum note (secondary); drawn as a plain shaft' }, src: 'osm:way/1558280049', ev: 'schematic', conf: 0.3, eras: ['today'],
      name: 'Anjengo lighthouse (1988) · schematic, 38 m', basis: `${SRC}: a 125 ft lighthouse was built in 1988 about ten metres from the fort, replacing the old teak light mast; its position is the mapped OSM building.`, unreachableOk: true, unreachableNote: 'a solid schematic shaft; look at it from beside.' },
  ];

  // 1699: only the mapped outline and sea carried back; the modern buildings, roads and lighthouse are dropped
  const keep = ['outline', 'sea-0', 'coastline-17'].filter((id) => T.elements.some((e) => e.id === id));
  T.diffs ||= {};
  carryOver(T, '1699', keep, { note: 'the present mapped outline and shore assumed unchanged since 1699; no earlier plan was found. The shore of a sandy spit may have moved.' });

  T.eras = [
    { id: '1699', year: '1699', label: 'Completed fort', short: 'EIC 1699', lens: 'none',
      summary: 'The English East India Company fort on the sandy spit, built from January 1696 and finished by 1699: a square of high laterite walls with four corner bastions, an east gate toward the backwater and a west gate toward the sea.',
      basis: 'Documented layer: only the mapped outline and sea, carried back (inferred). Constructed layer: written descriptions only.',
      conjecture: 'No plan, survey or early view was read. Wall height, bastion shape and size, the east gate position and gate towers are assumptions. Not drawn: the west gate (no mapped feature fixes it), the sea battery of about twenty guns, the thatched barracks, storehouses and chapel inside, the well, the tunnel, the teak light mast and gallows, the warehouses outside the walls. The first earth-and-surki fort and the brick fort that were destroyed are not shown.',
      sources: [], facts: [`${SRC}: construction began January 1696 and the fort was completed in 1699; square plan 256 ft (78 m) a side; four bastions with eight 18-pounders each and seven or eight guns between them; garrison up to 400 Europeans and 70-80 topasses.`, `${SRC}: during the 1721 Attingal rising a garrison of 35 held the fort until relieved on 17 October 1721.`] },
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'The site as OpenStreetMap maps it now on Terrarium terrain: the fort outline, the 1988 lighthouse, a health centre, a convent and school buildings, and the sea to the south-west.',
      basis: 'OSM ways and relations inside the window; Terrarium DEM. Constructed view: written descriptions only.',
      conjecture: 'Heights are unknown (kerb-high) on the documented layer. Missing: a plan with wall circuit, gate and interior positions; wall heights; the ASI outer wall later raised on the sea side.',
      sources: [], facts: [`${SRC}: the Company downgraded Anjengo to a Residency in 1792, the factory closed in 1813; the fort is now a protected monument (Archaeological Survey of India).`] },
  ];
}
