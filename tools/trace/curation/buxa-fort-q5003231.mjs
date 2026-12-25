// Curation for Buxa Fort, Alipurduar district, West Bengal. Evidence: docs/research/buxa-fort-q5003231-pass.md.
// Tier T1, location-only: no outline or wall is mapped and no source gives a plan, so no constructed geometry is drawn.
export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Buxa Fort, Buxa Tiger Reserve, Kalchini block, Alipurduar district, West Bengal. Auto-T1 trace with light curation, tier T1 (location-only); T2 is blocked on a plan.',
  'Base: data/traces/buxa-fort-q5003231.trace.json (OSM ODbL; Terrarium z15, ~30 m SRTM-derived terrain, so walls and terraces are not resolved).',
  'No fort outline, wall or building is mapped (0 elements). The only OSM element fetched, a long stream (way 1221694649), is outside the trace and unrelated.',
  'No constructed layer geometry: the written sources give no plan, dimension, gate or bastion position. Eras carry dated facts and say what is missing.',
];

export default function curate(T, h) {
  T.constructed = [];
  const SRC = 'Wikipedia "Buxa Fort", Dooars.info "Buxa", Millennium Post (secondary)';
  T.eras = [
    { id: '1865', year: '1865', label: 'Bhutanese fort taken by the British', short: '1865', lens: 'none',
      summary: 'A Bhutanese frontier fort guarding a pass to the Bengal plains, held by the British from the Duar War (1864-65) and formally ceded at the Treaty of Sinchula, 11 November 1865; later rebuilt from bamboo to stone.',
      basis: 'Written descriptions only; no outline is mapped, so no geometry is drawn.',
      conjecture: 'Not drawn: any wall, gate, bastion or building. No plan, outline, dimension or height was found; the footprint and the pre-British form are unknown.',
      sources: [], facts: [`${SRC}: East India Company troops took Buxa from the Bhutanese in 1772 (returned 1774); British occupation by end 1864; Treaty of Sinchula 11 Nov 1865; the British later rebuilt and expanded it in stone, brick and lime mortar.`] },
    { id: '1930', year: '1930s', label: 'Detention camp', short: '1930s', lens: 'none',
      summary: 'The fort used as a remote high-security detention camp and jail: 1930-37 under the Bengal Criminal Law Amendment Act, a special jail 1942-47 and 1949-51.',
      basis: 'Written descriptions only; nothing is drawn.',
      conjecture: 'Not drawn: barracks, cells or the camp layout; none has a position or size in any source read.',
      sources: [], facts: [`${SRC}: detainees included Krishnapada Chakraborty and the poet Subhash Mukhopadhyay; Wikipedia, citing S. Dutta, says Subhas Chandra Bose was not held there.`] },
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'Location and terrain only. OpenStreetMap has no mapped outline; the fort is a ruin at about 867 m in the Buxa Tiger Reserve, restored by the state with ASI guidance since 2020.',
      basis: 'Terrarium DEM only; facts from written descriptions.',
      conjecture: 'Missing: a plan, wall circuit, gates, heights, and a mapped outline. The DEM (~30 m) cannot show walls or terraces. 1959-71 Tibetan monks camp buildings are not drawn.',
      sources: [], facts: [`${SRC}: restoration began August 2020 at over Rs 4.82 crore; phase one done June 2022.`] },
  ];
}
