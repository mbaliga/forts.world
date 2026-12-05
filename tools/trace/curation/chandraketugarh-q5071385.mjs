// Curation for Chandraketugarh (Berachampa), Deganga block, North 24 Parganas, West Bengal. Evidence: docs/research/chandraketugarh-q5071385-pass.md.
// Tier T1 on the documented layer (two mapped roads, terrain, the ASI monument coordinate). No outline, wall or mound is mapped in OSM.
// The constructed layer is one block: the 25 m wide junction of the earthen rampart, at the ASI coordinate. Arm lengths, bearings and heights are not published in any source read, so the arms are not drawn.
import { rectAt } from './_common.mjs';

export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Chandraketugarh (Berachampa), Deganga block, North 24 Parganas, West Bengal. Auto-T1 trace with light curation, tier T1 (location and terrain only); T2 is blocked on a survey plan.',
  'Base: data/traces/chandraketugarh-q5071385.trace.json (OSM ODbL; Terrarium z15, ~30 m SRTM-derived terrain, so the low mounds and rampart are not resolved). Grid 400 x 400 m.',
  'OSM maps only two roads here (Haroa Road, and an unnamed Maxar-sourced road); no site outline, rampart or mound is mapped. Haroa Road passes only outside the grid (x about -300 m and beyond) and is dropped; the unnamed road is clipped to the grid.',
  'Constructed layer (eras c150 and today, tinted): one schematic earthen block at the ASI monument coordinate for the rampart junction (about 25 m wide). The rampart arms, moat, mounds and the Period IV temple are not drawn: no source read gives their positions.',
];

const LIM = 195;
// clip a polyline to the +-LIM square: keep the longest run of consecutive points inside it
function clipRun(path) {
  let best = [], cur = [];
  for (const p of path) { if (Math.abs(p[0]) <= LIM && Math.abs(p[1]) <= LIM) cur.push(p); else { if (cur.length > best.length) best = cur; cur = []; } }
  return cur.length > best.length ? cur : best;
}

export default function curate(T, h) {
  for (const r of T.elements.filter((e) => e.kind === 'road')) {
    const run = clipRun(r.path);
    if (run.length < 2) { h.remove(r.id); continue; } // Haroa Road (OSM way 380191650) has no point inside the grid
    r.path = run;
    r.note = `${r.note ? r.note + ' ' : ''}Clipped to the terrain grid (the OSM way runs for kilometres beyond it).`;
  }

  // ASI protected-monument coordinate 22 40 47.2 N, 88 41 29.5 E, projected from the trace origin: 169.2 m east, 151.7 m south
  const CORNER = [169.2, -151.7];
  h.add({ id: 'marker-asi', kind: 'marker', at: CORNER, name: 'Chandra Ketu\'s Fort · ASI monument coordinate (N-WB-1), inferred position', src: 'inferred', ev: 'inferred', conf: 0.5, unreachableOk: true, unreachableNote: 'the marker sits inside the schematic rampart-junction block in the built view.',
    text: 'Position inferred from the coordinate the ASI Kolkata Circle heritage bye-laws give for the protected monument (22 40 47.2 N, 88 41 29.5 E). The protected boundary itself is only in an annexure map that was not read; no outline is drawn.' });

  const ALL = ['c150', 'today'];
  const SRC = 'ASI Kolkata Circle heritage bye-laws for Chandra Ketu\'s Fort (primary, government) and Banglapedia "Chandraketugarh" (secondary)';
  T.constructed = [
    { id: 'c-rampart-junction', kind: 'building', poly: rectAt(CORNER, 25, 25, 0), roof: 'flat', merlon: false, unreachableOk: true,
      unreachableNote: 'a solid schematic earth block with no path up its sides; look at it from the road side.',
      src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL,
      h: { v: 3, src: 'inferred', note: 'no rampart height is given in any source read (the bye-laws say only the ramparts survive; Banglapedia says "huge mud rampart"); 3 m is a round assumption for an eroded delta earth bank, not a measurement' },
      name: 'Earthen rampart junction · schematic, 3 m assumed, 25 m wide',
      basis: `${SRC}: an earthen rampart bounds an L-shaped enclosure, its eastern and western arms meeting at the southern corner, where it is up to about 25 m wide. A 25 x 25 m block is set at the ASI monument coordinate; that the coordinate is the corner, and the block's bearing, are assumptions.` },
  ];

  T.diffs ||= {};
  T.diffs.c150 = { remove: [], add: [], modify: {} };

  T.eras = [
    { id: 'c150', year: 'c. 1st to 3rd c. CE', label: 'Kushana-period city (Period III)', short: 'Kushana', lens: 'none',
      summary: 'Period III, the most prosperous phase in the excavated sequence (about the first three centuries CE), inside a large mud rampart enclosing a rectangular core of roughly one square mile. Only the rampart junction is drawn.',
      basis: 'Documented layer: the one mapped road inside the grid (modern, shown as mapped) and terrain. Constructed layer: one rampart junction block from the ASI bye-laws.',
      conjecture: 'The date of the rampart is not given in any source read, so placing it in Period III is an assumption. Not drawn: the rest of the rampart circuit (arm lengths, bearings, height), any moat, the Khana Mihirer Dhibi mound (about 14 ft, 1.7 km north of the trace origin), the Period IV brick temple, houses, gates, tanks.',
      sources: [], facts: [`${SRC}: excavations by the Asutosh Museum 1956-57 to the late 1960s found five or six occupation periods from pre-Maurya (NBPW) to Pala; Period III (Kushana, about 1st to 3rd c. CE) was the most prosperous; a brick temple over 14 ft high belongs to Period IV (Gupta).`] },
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'The site as mapped now: one road on Terrarium terrain, with the ASI monument coordinate marked. Only earthen ramparts survive at the protected monument, which sits on a mound among fields and small ponds.',
      basis: 'the unnamed OSM road (Maxar-sourced); Terrarium DEM; ASI bye-laws coordinate.',
      conjecture: 'No outline, rampart line or mound is mapped; heights are unknown. Missing: the protected-boundary plan (Annexure I of the bye-laws), the Asutosh Museum excavation plans and a rampart survey.',
      sources: [], facts: [`${SRC}: the monument (ASI serial N-WB-1) is an earthen-rampart enclosure; protected-area prohibited zone about 68 acres, regulated zone about 177 acres.`] },
  ];
}
