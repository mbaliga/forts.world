// Curation for the Palamu (Palamau) forts, Latehar district, Jharkhand. Evidence: docs/research/rawat-gingee-batch-2026-12-29-pass.md.
// Tier T1 (OSM: Purana Qila and Naya Qila nodes, 13 wall ways, buildings, terrain window 1600 x 1600 m). Constructed layer: ramparts on the mapped wall ways.
import { levelInlandWaters } from './_common.mjs';
export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Palamu forts (Old Fort on the plain, New Fort on the hill to its west), Latehar district. Auto-T1 trace rebuilt on a 800 m half-window (2026-12-29) with light curation, tier T1 (mapped wall ways, no plan); T2 is blocked on a plan.',
  'Base: data/traces/palamau-fort-q134543326.trace.json (OSM ODbL; Terrarium z15, ~30 m terrain; stride 10 m). 13 barrier=wall ways (traced from Esri/Bing imagery by OSM mappers), the Purana Qila and Naya Qila nodes (GNS), 13 buildings.',
  'Constructed layer (eras c.1670 and today, tinted): ramparts on the 13 mapped wall ways, thickness 2.1 m on the east group near the Old Fort marker (the written rampart width) and 2 m (assumed) on the west group near the New Fort marker; height 4 m assumed. Gates, courtroom, temples, aqueduct, watch towers are written but not located: not drawn.',
];
export default function curate(T, h) {
  try { levelInlandWaters(T, h); } catch (e) { console.error('palamau: levelInlandWaters skipped', e.message); }
  const ALL = ['c1670', 'today'];
  const SRC = 'Wikipedia "Palamu fort" and the Latehar district page (secondary)';
  const walls = T.elements.filter((e) => e.kind === 'wall');
  const mx = (id) => h.byId(id).at[0];
  const oldX = mx('marker-1'), newX = mx('marker-2');
  T.constructed = walls.map((w, i) => {
    const mid = w.path.reduce((a, p) => a + p[0], 0) / w.path.length;
    const nearOld = Math.abs(mid - oldX) < Math.abs(mid - newX);
    w.name = `Fort wall · mapped (OSM ${w.src.replace('osm:', '')}), nearer the ${nearOld ? 'Old' : 'New'} Fort marker`;
    return { id: `c-wall-${i + 1}`, kind: 'wall', path: w.path, closed: false, thick: nearOld ? 2.1 : 2, merlon: true, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL, unreachableOk: true,
      unreachableNote: 'a solid schematic rampart stretch with no gate cut (no gate position is mapped); seen from outside.',
      h: { v: 4, src: 'inferred', note: 'no wall height is written for either fort; 4 m is an assumption' },
      name: `Rampart on mapped wall ${w.src.replace('osm:way/', '')} (${nearOld ? 'Old' : 'New'} Fort side) · schematic, 4 m assumed`,
      basis: `${SRC}: the Old Fort on the plain has ramparts 7 ft (2.1 m) wide of lime-surkhi brick over about 3 km2; the New Fort stands on a hill to its west. Which fort a mapped wall belongs to is read only from its distance to the GNS marker, an assumption; a mapped line is not a surveyed wall.` };
  });
  { T.diffs ||= {}; const keep = [...T.elements.filter((e) => ['marker', 'wall', 'water', 'waterway'].includes(e.kind)).map((e) => e.id)]; const mod = {};
    for (const id of keep) { const e = T.elements.find((x) => x.id === id); mod[id] = { ev: 'inferred', conf: 0.3, name: `${e.name || id} · carried back, inferred`, note: 'the present mapped feature assumed unchanged; no early plan was read' }; }
    T.diffs.c1670 = { remove: T.elements.filter((x) => !keep.includes(x.id)).map((x) => x.id), add: [], modify: mod }; }
  T.eras = [
    { id: 'c1670', year: 'c. 1670', label: 'Medini Ray\u2019s forts', short: 'c.1670', lens: 'none',
      summary: 'Palamu under the Chero raja Medini Ray (ruled 1658-1674): the older plain fort rebuilt as a defensive work and a new fort begun on the hill to its west.',
      basis: 'Documented layer: the mapped wall ways, markers and water carried back (inferred). Constructed layer: ramparts on the mapped ways only.',
      conjecture: 'Dates conflict: Wikipedia gives the New Fort as built in 1673 while its gate inscription reads Samvat 1680, and the fort was never finished; the GNS tags carry 1562 and 1673; c. 1670 is a label. No plan or survey was read. Not drawn: the three Old Fort gates (Singh Dwar is the central one), the Nagpuri gate of the New Fort, the two-storey courtroom, the three temples, the aqueduct, the Kamadah Jheel, the two hilltop watch towers, the lower fort near Satbarwa. Height is an assumption; the east/west wall grouping is a reading of marker distance.',
      sources: [], facts: [`${SRC}: Daud Khan's force reached the forts on 9 December 1660; the British took the New Fort in 1771 and the Old Fort in 1772.`] },
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'The site as OpenStreetMap maps it now on Terrarium terrain: 13 wall ways, 13 buildings, three water bodies, the two fort markers.',
      basis: 'OSM ways inside the window; Terrarium DEM. Constructed view: written description only.',
      conjecture: 'Heights are unknown on the documented layer. Missing: a plan of either fort; gate positions; wall heights.',
      sources: [], facts: [] },
  ];
}
