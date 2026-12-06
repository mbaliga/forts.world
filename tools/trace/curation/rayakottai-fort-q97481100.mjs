// Curation for Rayakottai Fort, Krishnagiri district, Tamil Nadu. Evidence: docs/research/rayakottai-fort-q97481100-pass.md.
// Tier T1 on the documented layer (OSM outline, two short mapped tracks, terrain). The constructed layer is a low schematic rampart on the outline: sources say walls and a ruined entrance exist but give no positions, heights or plan.
export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Rayakottai Fort, Krishnagiri district, Tamil Nadu. Auto-T1 trace with light curation, tier T1 (outline-only); T2 is blocked on a plan.',
  'Base: data/traces/rayakottai-fort-q97481100.trace.json (OSM ODbL; Terrarium z15, ~30 m SRTM-derived terrain). Checked: the outline is OSM way 1149106632 (historic=fort), a ridge about 150 x 420 m, 25 m from the ledger point: the right hill.',
  'Kept: the outline and two roads/tracks inside the grid. Dropped: roads and a zone lying outside the grid.',
  'Constructed layer (eras 1791 and today, tinted): a low parapet on the outline, assumed. The ruined main entrance is mentioned in a blog but has no position, so no gate is drawn.',
];

export default function curate(T, h) {
  const O = h.byId('outline');
  O.name = 'Fort outline · mapped (OSM way 1149106632)';
  for (const id of ['road-1', 'road-2', 'road-4', 'zone-3', 'road-7']) { try { h.remove(id); } catch (e) { /* absent */ } }

  const ALL = ['1791', 'today'];
  const SRC = 'Wikipedia "Rayakottai", Indianetzone "Rayakottai Fort" and a 2013 visitor blog (secondary)';
  T.constructed = [
    { id: 'c-wall', kind: 'wall', path: O.poly, closed: true, thick: 2, merlon: false, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL, unreachableOk: true, unreachableNote: 'a solid schematic parapet ring on the site outline; no gate has a source position, so it is seen from outside.',
      h: { v: 4, src: 'inferred', note: 'no wall height is given anywhere; a low 4 m parapet on a rocky hill is assumed, a guess and not a measurement' },
      name: 'Parapet on the mapped outline · schematic, 4 m assumed',
      basis: `${SRC}: a Vijayanagara hill fort on a rocky hill above the town, fort walls visible from a distance, a ruined structure that seems to have been the main entrance. No wall line is mapped, so a low parapet is drawn on the OSM site outline, which is a boundary and not a survey.` },
  ];

  const keep = ['outline', 'road-5', 'road-6'].filter((id) => T.elements.some((e) => e.id === id));
  T.diffs ||= {};
  T.diffs['1791'] = { remove: T.elements.filter((e) => e.id !== 'outline').map((e) => e.id), add: [], modify: { outline: { ev: 'inferred', conf: 0.3, name: 'Fort outline · carried back, inferred', note: 'the present mapped outline assumed unchanged since 1791; no earlier plan was found' } } };
  void keep;

  T.eras = [
    { id: '1791', year: '1791', label: 'Captured by Gowdie', short: '1791', lens: 'none',
      summary: 'The Vijayanagara-founded hill fort when Major Gowdie took it from Tipu Sultan in 1791: a rocky hilltop with walls and a main entrance, drawn as a plain low parapet.',
      basis: 'Documented layer: the mapped outline carried back (inferred). Constructed layer: a parapet from written descriptions only.',
      conjecture: 'No plan, survey or early view was read. Not drawn: the main entrance (described as dilapidated, no position), any inner wall tiers, the dried lake at the top, roofless buildings and boulder caves, because none has a position in any source read. Wall line and height are assumptions.',
      sources: [], facts: [`${SRC}: built by the Vijayanagara Raya kings in the 14th century; later under Mysore; Major Gowdie captured it from Tipu Sultan in 1791 and it passed to the Madras Presidency under the Treaty of Srirangapatna.`] },
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'The site as OpenStreetMap maps it now on Terrarium terrain: the outline and two nearby tracks. An ASI-protected ruin.',
      basis: 'OSM ways inside the grid; Terrarium DEM. Constructed view: written descriptions only.',
      conjecture: 'Heights are unknown (kerb-high). Missing: a plan with the wall circuit, entrance, tank and buildings; wall heights.',
      sources: [], facts: [`${SRC}: a protected monument of the Archaeological Survey of India; the hilltop has roofless structures and a dried small lake.`] },
  ];
}
