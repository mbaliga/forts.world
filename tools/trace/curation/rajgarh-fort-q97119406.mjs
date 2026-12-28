// Curation for Rajgarh Fort, Alwar district, Rajasthan. Evidence: docs/research/rawat-gingee-batch-2026-12-29-pass.md.
// Tier T1 (OSM wall ways, a small site outline, terrain window 400 x 400 m). Constructed layer: a rampart on the mapped wall ways inside the window.
import { levelInlandWaters, clipPathToBox } from './_common.mjs';
export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Rajgarh Fort, Alwar district. Auto-T1 trace with light curation, tier T1 (five mapped wall ways, no plan); T2 is blocked on a plan.',
  'Base: data/traces/rajgarh-fort-q97119406.trace.json (OSM ODbL; Terrarium z15, window +-200 m). The longest mapped walls run outside the window and are clipped to it.',
  'Constructed layer (eras c.1740 and today, tinted): a rampart on the stretches of the five mapped wall ways inside the window. Height and thickness are assumed; no gate, bastion or building is written.',
];
export default function curate(T, h) {
  try { levelInlandWaters(T, h); } catch (e) { console.error('rajgarh: levelInlandWaters skipped', e.message); }
  const ALL = ['c1740', 'today'];
  const SRC = 'Wikipedia "Rajgarh Fort" and "Rajgarh, Alwar" (secondary)';
  const ids = ['wall-2', 'wall-3', 'wall-4', 'wall-5', 'wall-6'];
  const parts = [];
  for (const id of ids) { h.byId(id).name = `Fort wall · mapped (OSM ${h.byId(id).src.replace('osm:', '')})`; clipPathToBox(h.byId(id).path, 195).forEach((p, k) => parts.push({ id, k, path: p })); }
  T.constructed = parts.map((p, i) => ({
    id: `c-wall-${i + 1}`, kind: 'wall', path: p.path, closed: false, thick: 3, merlon: true, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL, unreachableOk: true,
    unreachableNote: 'a solid schematic rampart stretch with no gate cut (no gate is written or mapped); seen from outside.',
    h: { v: 6, src: 'inferred', note: 'no wall height is written; 6 m is an assumption. Thickness 3 m is assumed' },
    name: `Rampart on mapped wall ${p.id} · schematic, 6 m assumed`,
    basis: `${SRC}: a hill fort of about 10 ha at 479 m, now ruined and kept by the ASI; the builder is disputed (Sawai Jai Singh in the 1730s-40s per the fort page; Pratap Singh Naruka per the town page). Only the mapped OSM wall stretches inside the window are drawn; a mapped line is not a surveyed wall.`,
  }));
  { T.diffs ||= {}; const keep = ['outline', ...ids]; const mod = {};
    for (const id of keep) { const e = T.elements.find((x) => x.id === id); mod[id] = { ev: 'inferred', conf: 0.3, name: `${e.name || id} · carried back, inferred`, note: 'the present mapped feature assumed unchanged; no early plan was read' }; }
    T.diffs.c1740 = { remove: T.elements.filter((x) => !keep.includes(x.id)).map((x) => x.id), add: [], modify: mod }; }
  T.eras = [
    { id: 'c1740', year: 'c. 1740', label: 'Jai Singh fort (disputed)', short: 'c.1740', lens: 'none',
      summary: 'Rajgarh in the mid-18th century: a hill fort on the ridge at 479 m, ringed by walls. Wikipedia credits Sawai Jai Singh (1730s-40s); the Alwar town page credits Pratap Singh Naruka, who took it in 1771.',
      basis: 'Documented layer: the mapped wall ways and outline carried back (inferred). Constructed layer: a rampart on the mapped stretches only.',
      conjecture: 'The builder and date conflict between two Wikipedia pages and the fort page infobox gives circa 1730-1740; c. 1740 is a label. No plan, layout, gate count, bastion count, wall height or interior building is written in what was read. Not drawn: everything but the mapped wall stretches inside the 400 m window (the longest ways run outside it), gates, bastions, buildings. Height and thickness are assumptions.',
      sources: [], facts: [`${SRC}: about 10 hectares, elevation 479 m, taken by the Narukas in 1771 and later a summer residence of the Alwar rulers.`] },
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'The site as OpenStreetMap maps it now on Terrarium terrain: a small outline and five wall ways.',
      basis: 'OSM ways inside the window; Terrarium DEM. Constructed view: written description only.',
      conjecture: 'Heights are unknown on the documented layer. Missing: a plan; the full wall circuit (a wider terrain window); gates.',
      sources: [], facts: [] },
  ];
}
