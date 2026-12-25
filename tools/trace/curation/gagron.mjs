// Curation for Gagron Fort (Jhalawar), Rajasthan. Evidence: docs/research/gagron-pass.md.
// Tier T1 on the documented layer (OSM fort-area outline, five short mapped wall lines, mapped rivers, terrain); no plan was found or downloaded.
// The outline is OSM way 254041048 (historic=fort, Q16891508): the mapped fort area, not a surveyed wall circuit.
import { levelInlandWaters, bastionRing } from './_common.mjs';

export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Gagron Fort (Jhalawar), Rajasthan; water fort at the Ahu / Kali Sindh confluence. Auto-T1 trace with light curation, tier T1 (outline and wall fragments); T2 is blocked on a plan.',
  'Base: data/traces/gagron.trace.json (OSM ODbL; Terrarium z15, ~30 m SRTM-derived terrain, so the river cliff is smoothed).',
  'The outline is OSM way 254041048 (historic=fort, Q16891508); five short wall ways and the Ahu / Kali Sindh water are kept as mapped.',
  'Constructed layer (eras c. 1423 and today, tinted): rampart on the mapped outline, sparse round towers; heights from a secondary description. Gate positions are not documented, so none is drawn.',
];

export default function curate(T, h) {
  const O = h.byId('outline');
  O.name = 'Fort area outline · mapped (OSM way 254041048)';
  try { levelInlandWaters(T, h); } catch (e) { console.error('gagron: levelInlandWaters skipped', e.message); }

  const ALL = ['1423', 'today'];
  const SRC = 'Wikipedia "Gagron Fort" and ancient-history-sites.com "Gagron Fort: A Hill-and-Water Fortress" (both secondary)';
  T.constructed = [
    { id: 'c-wall', kind: 'wall', path: O.poly, closed: true, thick: 5, merlon: true, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL,
      h: { v: 12, src: 'inferred', note: 'defensive walls are described as about 10-15 m high (ancient-history-sites.com, secondary); the 12 m used is below the midpoint' },
      name: 'Rampart on the mapped outline · schematic, 12 m assumed',
      basis: `${SRC}: the fort has three ramparts and walls of about 10-15 m. No survey wall line is mapped, so a single rampart is drawn on the OSM fort-area outline (a site boundary); the outer two ramparts are not drawn.` },
    ...bastionRing({ path: O.poly, spacing: 110, r: 6, h: 25, hNote: 'circular towers are described as about 25 m high (ancient-history-sites.com, secondary); radius assumed', eras: ALL,
      basis: `${SRC}: circular towers of about 25 m. Their number and positions are not documented; they are spaced evenly on the outline as a reading of the description, not as evidence.` }),
  ];

  // c. 1423: only the mapped outline and the rivers carried back; everything else is constructed
  T.diffs ||= {};
  T.diffs['1423'] = { remove: T.elements.filter((x) => !['outline', 'water-2', 'water-4', 'waterway-3', 'waterway-5'].includes(x.id)).map((x) => x.id), add: [],
    modify: { outline: { ev: 'inferred', conf: 0.3, name: 'Fort area outline · carried back, inferred', note: 'the present mapped outline assumed unchanged since the Khichi period; no earlier plan was found' } } };

  T.eras = [
    { id: '1423', year: '1423', label: 'Khichi fort, attack of Hoshang Shah', short: 'c. 1423', lens: 'none',
      summary: 'The water fort under the Khichi Rajputs, when Sultan Hoshang Shah of Malwa attacked it: three ramparts, circular towers, river on three sides and a moat on the fourth.',
      basis: 'Documented layer: mapped outline and rivers carried back (inferred). Constructed layer: secondary written descriptions only.',
      conjecture: 'No plan, survey or early view was read. Not drawn: the three-rampart system (one rampart only), the moat on the fourth side, the two main entrances (river-facing and hill-road-facing; no mapped gate or position), Ganesh Pol, Bhairavi Pol, Kishan Pole, palaces and temples. Which parts date to 1423 is not documented.',
      sources: [], facts: [`${SRC}: Hoshang Shah of Malwa attacked in 1423; the last Khichi ruler Achal Das died fighting and jauhar was performed.`] },
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'The site as OpenStreetMap maps it now on Terrarium terrain: fort-area outline, short wall fragments and the Ahu and Kali Sindh. Part of the UNESCO Hill Forts of Rajasthan (2013).',
      basis: 'OSM ways inside the window; Terrarium DEM. Constructed view: written descriptions only.',
      conjecture: 'Heights are unknown (kerb-high) on the documented layer. Missing: a plan with the wall circuit, gates, the 18th-19th century palaces (Shish Mahal, Mardana Mahal) and Madan Mohan temple, and their positions.',
      sources: [], facts: [`${SRC}: inscribed on the World Heritage List in 2013 with five other Rajasthan forts; palace buildings and the Madan Mohan temple are 18th-19th century.`] },
  ];
}
