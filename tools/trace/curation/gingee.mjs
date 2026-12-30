// Curation for Gingee (Senji) Fort, Villupuram district, Tamil Nadu. Evidence: docs/research/gingee-mahim-khanderi-pass.md.
// Tier T1 (OSM wall fragments, Rajagiri marker, cliff, tanks, terrain). Constructed layer: a rampart on the four mapped wall ways only.
import { levelInlandWaters } from './_common.mjs';

export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Gingee Fort (Senji), Tamil Nadu. Auto-T1 trace with light curation, tier T1 (mapped wall fragments, no plan); T2 is blocked on a plan.',
  'Base: data/traces/gingee.trace.json (OSM ODbL; Terrarium z15, ~30 m terrain). Four mapped wall ways (about 2.5 km of a circuit written as 13 km), a cliff, two tanks, named buildings.',
  'Constructed layer (eras 1677 and today, tinted): the four mapped wall ways as a rampart (8 m, assumed). Gates, bastions, moat, the three citadels and the Kalyana Mahal are written but not located: not drawn.',
];

export default function curate(T, h) {
  try { levelInlandWaters(T, h); } catch (e) { console.error('gingee: levelInlandWaters skipped', e.message); }
  const ALL = ['1677', 'today'];
  const SRC = 'Wikipedia "Gingee Fort" (via a Wikiwand copy, secondary)';
  const ids = ['wall-22', 'wall-24', 'wall-25', 'wall-31'];
  for (const id of ids) h.byId(id).name = `Fort wall fragment · mapped (OSM ${h.byId(id).src.replace('osm:', '')})`;
  T.constructed = ids.map((id, i) => ({
    id: `c-wall-${i + 1}`, kind: 'wall', path: h.byId(id).path, closed: false, thick: 5, merlon: true, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL, unreachableOk: true,
    unreachableNote: 'a solid schematic rampart stretch with no gate cut (no gate position is mapped); seen from outside.',
    h: { v: 8, src: 'inferred', note: 'no wall height is written; 8 m is an assumption. Thickness 5 m is assumed: the written 20 m main-wall thickness is not used because a mapped line is not a survey' },
    name: `Rampart on mapped wall fragment ${i + 1} · schematic, 8 m assumed`,
    basis: `${SRC}: three hills each with a self-contained citadel are joined by walls of about 13 km enclosing about 11 km2, with bastions and gateways, an 80 ft moat and a 20 m thick main wall. Only the four mapped OSM wall ways are drawn; a mapped line is not a surveyed wall.`,
  }));
  { T.diffs ||= {}; const keep = ['outline', 'marker-1', 'cliff-23', ...ids];
    const mod = {}; for (const id of keep) { const e = T.elements.find((x) => x.id === id); mod[id] = { ev: 'inferred', conf: 0.3, name: `${e.name || id} · carried back, inferred`, note: 'the present mapped feature assumed unchanged; no early plan was read' }; }
    T.diffs['1677'] = { remove: T.elements.filter((x) => !keep.includes(x.id)).map((x) => x.id), add: [], modify: mod }; }
  T.eras = [
    { id: '1677', year: '1677', label: 'Maratha capture', short: '1677', lens: 'none',
      summary: 'Gingee when Shivaji took it in 1677: three hills, each with its own citadel (Krishnagiri, Rajagiri, and a third in the south-east), joined by long walls and an 80 ft moat. The builders are disputed (Chola, Kadava, Vijayanagar, Gingee Nayaks in the sources).',
      basis: 'Documented layer: mapped wall ways, cliff and Rajagiri marker carried back (inferred). Constructed layer: written description only.',
      conjecture: 'No plan, survey or early view was read. Not drawn: the 13 km circuit beyond the four mapped stretches, gates (Arcot, Pondicherry, the seven gates of Rajagiri), bastions, the moat, the Rajagiri chasm bridge, the Kalyana Mahal and granaries, the three citadels. Heights and thickness are assumptions.',
      sources: [], facts: [`${SRC}: Maratha forces took the fort in 1677; the Mughals took it in 1698 (renamed Nusratgadh); the British in 1761.`] },
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'The site as OpenStreetMap maps it now on Terrarium terrain: wall fragments, a cliff, two tanks and the named buildings.',
      basis: 'OSM ways inside the window; Terrarium DEM. Constructed view: written description only.',
      conjecture: 'Heights are unknown on the documented layer. Missing: a plan of the full circuit, gates and citadels; measured wall heights.',
      sources: [], facts: [] },
  ];
}
