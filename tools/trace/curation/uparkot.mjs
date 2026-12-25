// Curation for Uparkot Fort, Junagadh, Gujarat. Evidence: docs/research/uparkot-pass.md.
// Tier T1 on the documented layer (OSM outline wall ring, mapped features, terrain). Constructed layer: a rampart on the mapped wall ring at the written height and a schematic east gate with two towers; the position of the gate on the ring is assumed.
import { gateTowers } from './_common.mjs';

export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Uparkot Fort, Junagadh, Gujarat. Auto-T1 trace with light curation, tier T1 (mapped wall ring); T2 is blocked on a plan.',
  'Base: data/traces/uparkot.trace.json (OSM ODbL; Terrarium z15, ~30 m terrain). The closed OSM wall way (about 3.0 km round) is the line used; no plan or survey was read.',
  'Constructed layer (eras 1450 and today, tinted): a rampart on the mapped ring (20 m, from the two written figures), and a schematic east gate with two towers. The written second and third gateways, the Buddhist caves, step-wells and parapet raisings are not drawn as constructed elements.',
];

export default function curate(T, h) {
  const O = h.byId('outline');
  O.name = 'Fort outline · mapped (OSM)';
  const W = h.byId('outline-wall');
  const ALL = ['1450', 'today'];
  const SRC = 'Wikipedia "Uparkot Fort" and Gujarat Tourism "Uparkot Fort" (both secondary)';
  // The written entrance is in the east wall; the drawing puts it at the east-most vertex of the mapped ring. Assumed position.
  const east = W.path.reduce((a, b) => (b[0] > a[0] ? b : a));
  T.constructed = [
    { id: 'c-wall', kind: 'wall', path: W.path, closed: true, thick: 5, merlon: true, src: 'inferred', ev: 'schematic', conf: 0.2, eras: ALL,
      h: { v: 20, src: 'inferred', note: 'Wikipedia writes 60 to 70 feet (18 to 21 m) and Gujarat Tourism writes "in places 20 m"; 20 m is used everywhere, although the sources say it varies. Thickness is not written: 5 m is assumed.' },
      name: 'Rampart on the mapped wall ring · schematic, 20 m assumed', basis: `${SRC}: walls 60 to 70 ft high (Wikipedia), ramparts to 20 m in places (Gujarat Tourism). The ring is the OSM wall way, a mapped line and not a survey.` },
    { id: 'c-gate', kind: 'gate', wall: 'c-wall', at: east, w: 6, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL,
      name: 'East gate · schematic opening, position assumed', basis: `${SRC}: the entrance is in the east wall and has three gateways, one inside another; the inner one is a torana, with an inscription of Mandalika III dated 1450 above it. Only one opening is drawn, at the east-most point of the mapped ring (assumed).` },
    ...gateTowers({ wallPath: W.path, gateAt: east, id: 'c-gate-tower', r: 5, h: 24, hNote: 'assumed 4 m above the 20 m rampart; no tower height is written', eras: ALL, gap: 9,
      basis: `${SRC}: a three-part gateway in the east wall. Towers either side are a schematic reading, not a described feature.` }),
  ];
  { T.diffs ||= {}; T.diffs['1450'] = { remove: T.elements.filter((x) => x.id !== 'outline').map((x) => x.id), add: [], modify: { outline: { ev: 'inferred', conf: 0.3, name: 'Fort outline · carried back, inferred', note: 'the present mapped outline assumed unchanged; no early plan was read' } } }; }
  T.eras = [
    { id: '1450', year: '1450', label: 'Chudasama fort, Mandalika III', short: '1450', lens: 'none',
      summary: 'The citadel as the sources describe it in the Chudasama period: rebuilt under Graharipu (c.940-982), with an inscription of Mandalika III dated 1450 on the rampart above the east gate.',
      basis: 'Documented layer: the mapped outline carried back (inferred). Constructed layer: written descriptions only.',
      conjecture: 'Origins are disputed: Gujarat Tourism says built in 319 BC by Chandragupta; Wikipedia says Mauryan origin and Graharipu rebuilding. The era is a label, not a dated reading of the drawing. No plan was read. Not drawn: the second and third gateways, bastions (none written), moat (none written), eastern parapet raisings, Adi Kadi Vav (41 m deep on one page, "ancient" on the other), Navghan Kuvo (52 m deep), Buddhist caves (2nd-3rd c. on one page, undated on the other), cannons, the mosque. Wall thickness, tower height and the gate position are assumptions.',
      sources: [], facts: [`${SRC}: restored in 1893-94 and again from 2020; Navghan Kuvo has a spiral stair.`] },
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'The site as OpenStreetMap maps it now on Terrarium terrain.',
      basis: 'OSM ways inside the window; Terrarium DEM. Constructed view: written descriptions only.',
      conjecture: 'Heights are unknown on the documented layer. Missing: a plan of the walls and gates; measured wall heights and thickness.',
      sources: [], facts: [`${SRC}: government restoration began in July 2020.`] },
  ];
}
