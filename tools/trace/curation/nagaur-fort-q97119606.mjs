// Curation for Nagaur Fort (Ahhichatragarh), Nagaur district, Rajasthan. Evidence: docs/research/nagaur-fort-q97119606-pass.md.
// Tier T1 on the documented layer (OSM outline and mapped wall line, terrain). The constructed layer is one schematic rampart on the outline: sources give a 1.8 km wall and seven gates but no positions or heights.
export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Nagaur Fort (Ahhichatragarh), Nagaur district, Rajasthan. Auto-T1 trace with light curation, tier T1 (outline-only); T2 is blocked on a plan.',
  'Base: data/traces/nagaur-fort-q97119606.trace.json (OSM ODbL; Terrarium z15, ~30 m terrain). Checked: the outline is OSM way 160231872 (historic=fort, barrier=city_wall), centred on the ledger point; right object.',
  'Kept: the outline, the mapped perimeter wall line, the mapped temple and tower inside or beside the fort. Dropped: roads, buildings and the tank that start far outside or beyond the grid.',
  'Constructed layer (eras 1119 and today, tinted): an 8 m rampart on the outline, assumed. Seven gates (three named) are written but have no position, so none is drawn.',
];

export default function curate(T, h) {
  const O = h.byId('outline');
  O.name = 'Fort outline · mapped (OSM way 160231872)';
  const B = 370;
  for (const e of [...T.elements]) {
    if (['outline', 'outline-wall'].includes(e.id)) continue;
    const pts = e.poly || e.path || (e.at ? [e.at] : []);
    if (!pts.length || pts.some((p) => Math.abs(p[0]) > B || Math.abs(p[1]) > B)) { try { h.remove(e.id); } catch (err) { /* absent */ } }
  }

  const ALL = ['1119', 'today'];
  const SRC = 'eSamskriti "Nagaur Fort" and AKDN "Rehabilitation of Nagaur Fort" (secondary)';
  T.constructed = [
    { id: 'c-wall', kind: 'wall', path: O.poly, closed: true, thick: 3, merlon: false, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL, unreachableOk: true, unreachableNote: 'a solid schematic rampart ring on the site outline with no gate (none has a source position), seen from outside.',
      h: { v: 8, src: 'inferred', note: 'no wall height is given in any source read; 8 m is an assumed height for a walled fort on flat ground, a guess and not a measurement' },
      name: 'Rampart on the mapped outline · schematic, 8 m assumed',
      basis: `${SRC}: a walled fort of about 36 acres with an outer wall about 1.8 km long and seven successive gates. The mapped OSM outline (about 1.3 km) is a boundary, not a survey, so the rampart on it is a reading of the map.` },
  ];

  T.eras = [
    { id: '1119', year: '1119', label: 'Stone fort', short: '1119', lens: 'none',
      summary: 'The walled fort after its rebuilding in stone, dated 1119 by a secondary source (AKDN: early 12th century): one outer wall around about 36 acres and a bent, multi-gate entrance.',
      basis: 'Documented layer: none beyond the mapped outline carried back (inferred). Constructed layer: a plain rampart from written descriptions.',
      conjecture: 'No plan, survey or early view was read. Not drawn: the seven gates (Suraj Pol, Kachari Pol, Middle Pol named; the rest unnamed) and the left-right bent entrance, bastions, the palaces (Hadi Rani, Abha, Bakht Singh, Deepak, Sheesh Mahal), baradaris, fountains and water system, because none has a position in a source read. Wall line, height and thickness are assumptions; the palaces are later than 1119 anyway.',
      sources: [], facts: [`${SRC}: the fort is said to have been rebuilt in stone in 1119; AKDN dates it to the early 12th century and says it was altered repeatedly; its outer wall is about 1.8 km and it covers about 36 acres.`] },
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'The site as OpenStreetMap maps it now on Terrarium terrain: the outline and the perimeter wall line. Seven gates are described but not mapped.',
      basis: 'OSM ways inside the grid; Terrarium DEM. Constructed view: written descriptions only.',
      conjecture: 'Heights are unknown (kerb-high). Missing: a plan with gates, walls, palaces and water works; wall heights. The rampart is the same assumed schematic.',
      sources: [], facts: [`${SRC}: restored by the Mehrangarh Museum Trust (work from the 1980s; rehabilitation by Minakshi Jain designed 1993-2005, completed 2007-2009), with the seven gates re-created.`] },
  ];
}
