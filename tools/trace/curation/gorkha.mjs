// Curation for Gorkha Durbar (Gorkha Palace), Gorkha, Gandaki, Nepal. Evidence: docs/research/gorkha-pass.md.
// Tier T1 on the documented layer (OSM markers, buildings, paths, Terrarium terrain). No outline, wall line or plan is mapped or found.
// The constructed layer is one schematic block: the four-storey durbar, placed on the largest mapped footprint beside the ledger point (an assumption).

export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Gorkha Durbar (Gorkha Palace), Gorkha, Gandaki, Nepal. Auto-T1 trace with light curation, tier T1 (location-only); T2 is blocked on a plan.',
  'Base: data/traces/gorkha.trace.json (OSM ODbL; Terrarium z15, ~30 m SRTM-derived terrain, so the ridge scarps and retaining walls are not resolved).',
  'No outline, wall line or palace footprint is tagged in OSM: two named markers (Dhuni Pati, Hanuman Bhanjyang), unnamed present-day buildings and paths are kept as mapped. Long roads and zones that run far beyond the 400 m terrain grid are dropped (hanging).',
  'Constructed layer (eras Ram Shah, 2015 and today, tinted): one four-storey durbar block on a mapped footprint chosen by proximity to the ledger point. Heights are assumptions with their rule stated; the fortification, retaining walls, gate, Kalika temple, Gorakhkali and Goraknath are not drawn (no position in any source read).',
];

export default function curate(T, h) {
  // drop linear/area context that leaves the terrain grid (hanging)
  const B = 200;
  for (const e of [...T.elements]) {
    const pts = e.poly || e.path; if (!pts || (e.kind !== 'road' && e.kind !== 'zone')) continue;
    const out = pts.filter((p) => Math.abs(p[0]) > B + 5 || Math.abs(p[1]) > B + 5).length;
    if (out > 0) h.remove(e.id);
  }

  const M = h.byId('building-21');
  M.name = 'Mapped building · footprint (OSM way 340892661), use not tagged';

  const ALL = ['ram-shah', 'today'];
  const SRC = 'Wikipedia "Gorkha Palace", Kathmandu Post (2019-04-21) and a travel blog (secondary)';
  T.constructed = [
    { id: 'c-durbar', kind: 'building', poly: M.poly, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ['ram-shah'], roof: 'flat', unreachableOk: true,
      unreachableNote: 'a solid schematic block with no door or stair drawn: the sources do not place the entrance beyond "a doorway on the western side"; look at it from the paths.',
      h: { v: 13, src: 'inferred', note: 'the Kathmandu Post says the durbar has four storeys; 3.2 m per storey (the t1.js storey rule) gives about 13 m. No height in metres is given anywhere.' },
      name: 'Gorkha Durbar main block · schematic, four storeys, 13 m assumed',
      basis: `${SRC}: a four-storey palace of timber, hill stone and clay brick on the highest ridge point, built under Ram Shah. Which mapped footprint is the palace is NOT documented: this is the largest one beside the ledger point (about 35 m away) and is an assumption.` },
  ];

  // Ram Shah era: only the constructed block plus the mapped markers/paths on the ridge; present-day houses are dropped
  const keep = ['marker-0', 'marker-1'];
  T.diffs ||= {};
  T.diffs['ram-shah'] = {
    remove: T.elements.filter((e) => !keep.includes(e.id) && e.kind !== 'road').map((e) => e.id),
    add: [],
    modify: Object.fromEntries(keep.map((id) => { const e = T.elements.find((x) => x.id === id); return [id, { ev: 'inferred', conf: 0.3, name: `${e.name} · carried back, inferred`, note: 'the present mapped point assumed unchanged; no earlier plan was found' }]; })),
  };
  T.diffs['2015'] = {
    remove: T.elements.filter((e) => !keep.includes(e.id) && e.kind !== 'road').map((e) => e.id),
    add: [],
    modify: {},
  };

  T.eras = [
    { id: 'ram-shah', year: 'c.1600s', label: 'Ram Shah palace-fort', short: 'Ram Shah', lens: 'none',
      summary: 'The hilltop palace attributed to King Ram Shah: a four-storey durbar of timber, hill stone and brick on the ridge, with a Kalika temple to its west, described as completely fortified and backed by stone retaining walls. Only the main block is drawn.',
      basis: 'Documented layer: two mapped markers and paths, carried back (inferred). Constructed layer: one block from written descriptions.',
      conjecture: 'The sources disagree on the date (16th century vs 17th, 1630) and the eastern wing is called an 18th-century building. Not drawn: the fortification and retaining walls, the gate (only "a doorway on the western side"), the Kalika temple (west), Gorakhkali (south-west), Goraknath cave (east exit), the throne room and later additions, because none has a position in any source read. Which mapped footprint is the palace is assumed.',
      sources: [], facts: [`${SRC}: built by Ram Shah (dated 16th or 17th century; Wikipedia infobox gives 1630); Kalika temple in the western part, built in the 17th century; walls about three feet thick; Prithvi Narayan Shah was born in 1723 in the Dhuni Pari section.`] },
    { id: '2015', year: '2015', label: 'Earthquake damage', short: '2015', lens: 'none',
      summary: 'The 25 April 2015 earthquake damaged the durbar beyond repair; the remnants were flattened from December 2017 and reconstruction to the original design began. Nothing is drawn in this era except the mapped markers.',
      basis: 'Documented layer: the two mapped markers, carried back (inferred). No structural survey of the damage was read.',
      conjecture: 'The extent of damage and the rebuilt form are not drawn: no plan or survey was read.',
      sources: [], facts: ['Kathmandu Post 2019-04-21: magnitude 7.8 earthquake on 25 April 2015; reconstruction agreed 15 Nov 2017 at an estimated Rs 43.7 million; demolition of the remnants began 17 Dec 2017; about 25 percent complete by Feb 2019.'] },
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'The site as OpenStreetMap maps it now on Terrarium terrain: two named markers, present-day buildings and paths on a steep ridge. No palace outline is mapped.',
      basis: 'OSM ways and nodes (ODbL); Terrarium DEM. Heights are unknown (kerb-high) on the documented layer.',
      conjecture: 'Missing: a plan of the palace and its enclosure, wall heights, gate positions. The DEM cannot show terraces or retaining walls. Wikipedia and the tourism board give about 1,000 m for the hilltop; the DEM window reads 1232 to 1448 m, a difference not resolved here.',
      sources: [], facts: ['Wikipedia: repair work still ongoing in 2022; the palace holds a museum and is a viewpoint for Manaslu, Himalchuli, Annapurna and Ganesh peaks.'] },
  ];
}
