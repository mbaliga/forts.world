// Curation for Junagarh Fort, Bikaner, Rajasthan. Evidence: docs/research/junagarh-bikaner-mirjan-mudgal-pass.md.
// Tier T1 on the documented layer (OSM outline, mapped walls, terrain). The constructed layer is a rampart on the outline with the written 12 m height and 4.4 m width and 37 bastions; gates are named but have no mapped position, so none is drawn.
import { bastionRing, pathLength } from './_common.mjs';

export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Junagarh Fort, Bikaner, Rajasthan. Auto-T1 trace with light curation, tier T1 (outline-only); T2 is blocked on a plan.',
  'Base: data/traces/junagarh-bikaner.trace.json (OSM ODbL; Terrarium z15, ~30 m terrain). The mapped outline is about 1.59 km round; Wikipedia and a second guide give a peripheral length of 986 m: the two do not agree and neither is a survey.',
  'Kept: the outline, mapped markers and inner wall fragments. Dropped: elements beyond the 365 m window.',
  'Constructed layer (eras 1594 and today, tinted): rampart on the outline using the written 12 m height and 4.4 m width, and 37 schematic bastions (the written count) spaced evenly. Seven gates are written but not located: none drawn. The moat (6.1-7.6 m deep) no longer exists and has no position: not drawn.',
];

export default function curate(T, h) {
  const O = h.byId('outline');
  O.name = 'Fort outline · mapped (OSM)';
  const B = 365;
  for (const e of [...T.elements]) {
    if (['outline', 'outline-wall'].includes(e.id)) continue;
    const pts = e.poly || e.path || (e.at ? [e.at] : []);
    if (!pts.length || pts.some((p) => Math.abs(p[0]) > B || Math.abs(p[1]) > B)) { try { h.remove(e.id); } catch (err) { /* absent */ } }
  }
  const ALL = ['1594', 'today'];
  const SRC = 'Wikipedia "Junagarh Fort" and a second guide (tutorialspoint), both secondary';
  const per = pathLength([...O.poly, O.poly[0]]);
  T.constructed = [
    { id: 'c-wall', kind: 'wall', path: O.poly, closed: true, thick: 4.4, merlon: true, src: 'inferred', ev: 'schematic', conf: 0.2, eras: ALL, unreachableOk: true, unreachableNote: 'a solid schematic rampart ring with no gate (none has a mapped position), seen from outside.',
      h: { v: 12, src: 'inferred', note: 'written height 12 m (40 ft) and width 4.4 m (14.5 ft), both from secondary sources; drawn on the OSM outline, which is not a survey' },
      name: 'Rampart on the mapped outline · schematic, 12 m written', basis: `${SRC}: a quadrangular fort whose walls are 4.4 m wide and 12 m high, built 1589-1594. The text gives a peripheral length of 986 m, but the mapped outline is about ${Math.round(per)} m: the line drawn is the map, not the text.` },
    ...bastionRing({ path: O.poly, spacing: per / 37, r: 6, h: 14, hNote: 'assumed 2 m above the 12 m rampart; no bastion height is written', eras: ALL,
      basis: `${SRC}: 37 bastions (burj). The count is written; positions and size are not, so they are spaced evenly round the outline as a schematic.` }),
  ];
  { T.diffs ||= {}; T.diffs['1594'] = { remove: T.elements.filter((x) => x.id !== 'outline').map((x) => x.id), add: [], modify: { outline: { ev: 'inferred', conf: 0.3, name: 'Fort outline · carried back, inferred', note: 'the present mapped outline assumed unchanged since 1594; no early plan was read' } } }; }
  T.eras = [
    { id: '1594', year: '1594', label: 'Completed fort', short: '1594', lens: 'none',
      summary: 'The new fort of Raja Rai Singh outside Rao Bika\'s older 1478 stone fort: foundation 17 February 1589, completed 17 January 1594; 12 m walls, 37 bastions, seven gates and a moat.',
      basis: 'Documented layer: the mapped outline carried back (inferred). Constructed layer: written dimensions only.',
      conjecture: 'No plan, survey or early view was read. Not drawn: the seven gates (Karan Pol, Suraj Pol, Daulat Pol, Chand Pol, Fateh Pol named; Tripolia inside), the moat, all palaces (later than 1594: Karan Mahal, Phool Mahal, Ganga Mahal), because none has a position in a source read. The 986 m written perimeter does not match the 1.59 km mapped outline; bastion positions and sizes are assumptions.',
      sources: [], facts: [`${SRC}: enclosed area 5.28 ha; walls 4.4 m wide and 12 m high; moat 6.1-7.6 m deep, 4.6 m wide at the base and 9.1 m at the top; built under Karan Chand, minister of Raja Rai Singh.`] },
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'The site as OpenStreetMap maps it now on Terrarium terrain: outline, inner wall fragments, mapped cannons and monuments. The moat is gone.',
      basis: 'OSM ways inside the window; Terrarium DEM. Constructed view: written descriptions only.',
      conjecture: 'Heights are unknown on the documented layer. Missing: a plan with gates, bastions and the palaces; surveyed wall heights.',
      sources: [], facts: [`${SRC}: the ruler moved to Lalgarh Palace in 1902; the Junagarh Fort Museum was established in 1961.`] },
  ];
}
