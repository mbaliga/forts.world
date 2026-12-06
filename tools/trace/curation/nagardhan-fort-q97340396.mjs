// Curation for Nagardhan Fort, near Ramtek, Nagpur district, Maharashtra. Evidence: docs/research/nagardhan-fort-q97340396-pass.md.
// Tier T1 on the documented layer (OSM outline, terrain). The constructed layer draws the laterite rampart on the mapped outline and two gates, from written descriptions only.
import { carryOver } from './_common.mjs';

export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Nagardhan Fort, Nagpur district, Maharashtra. Auto-T1 trace with light curation, tier T1 (outline-only); T2 is blocked on a plan.',
  'Base: data/traces/nagardhan-fort-q97340396.trace.json (OSM ODbL; Terrarium, ~30 m SRTM-derived terrain, so the flat site is nearly featureless). Checked: the outline is OSM way 388406123 (historic=fort), 7 m from the ledger point, about 100 x 113 m (roughly 2 acres), matching the written "quadrangular, about 2 acres" fort. Right place.',
  'Kept: the outline and the parts of two roads inside the 210 m grid. Dropped: one primary road wholly outside the grid.',
  'Constructed layer (eras c.1740 and today, tinted): a rampart on the mapped outline at the written height and thickness (about 18 ft x 8 ft), and the two named gates (north, east) with assumed positions. The seven bastions are described but not placed.',
];

const inside = (p) => Math.abs(p[0]) <= 205 && Math.abs(p[1]) <= 205;
function clipRuns(path) { const runs = []; let cur = []; for (const p of path) { if (inside(p)) cur.push(p); else { if (cur.length > 1) runs.push(cur); cur = []; } } if (cur.length > 1) runs.push(cur); return runs; }

export default function curate(T, h) {
  const O = h.byId('outline');
  O.name = 'Fort outline · mapped (OSM way 388406123)';
  try { h.remove('road-1'); } catch (e) { /* absent */ }
  for (const id of ['road-2', 'road-3']) { try { const e = h.byId(id); const r = clipRuns(e.path); if (!r.length) h.remove(id); else e.path = r.sort((a, b) => b.length - a.length)[0]; } catch (e) { /* absent */ } }

  const ALL = ['1740', 'today'];
  const SRC = 'Durg Bharari "Nagardhan" and the Trawell Nagardhan Fort page (secondary)';
  // gate positions: midpoints of the outline edges that face north and east. The sources give only the compass side.
  const GN = [-14.2, 46.1], GE = [29.8, 4.7];
  T.constructed = [
    { id: 'c-wall', kind: 'wall', path: O.poly, closed: true, thick: 2.4, merlon: true, src: 'inferred', ev: 'schematic', conf: 0.2, eras: ALL,
      h: { v: 5.5, src: 'inferred', note: 'ramparts "about 18 feet high and 8 feet thick" per the written description (secondary), 18 ft = 5.5 m; the outline is a mapped boundary, so the line is a reading of the map' },
      name: 'Laterite rampart on the mapped outline · schematic, 5.5 m',
      basis: `${SRC}: a quadrangular fort of about 2 acres ringed by laterite ramparts about 18 ft high and 8 ft thick with loopholed parapets, and a broad moat outside. The rampart is drawn on the OSM fort outline (about 100 x 113 m, matching the area); the moat is not drawn because no width or line is given.` },
    { id: 'c-gate-n', kind: 'gate', wall: 'c-wall', at: GN, w: 4, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL,
      name: 'North gate · schematic opening, position assumed',
      basis: `${SRC}: two main gates, one north and one east; the north gate carries a Nagarkhana (drum house) above and an arch with spiked wooden doors. Only the side is given: the opening is cut at the middle of the northern outline edge, 4 m wide assumed, so the constructed fort can be entered.` },
    { id: 'c-gate-e', kind: 'gate', wall: 'c-wall', at: GE, w: 4, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL,
      name: 'East gate · schematic opening, position assumed',
      basis: `${SRC}: two main gates, one north and one east. Only the side is given: the opening is cut at the middle of the eastern outline edge, 4 m wide assumed.` },
  ];

  carryOver(T, '1740', ['outline'], { note: 'the present mapped outline assumed unchanged since the Bhonsle rebuilding c. 1740; no earlier plan was found' });

  T.eras = [
    { id: '1740', year: 'c. 1740', label: 'Raghuji Bhonsle rebuilding', short: 'c. 1740', lens: 'none',
      summary: 'The quadrangular laterite fort as rebuilt by Raghuji Bhonsle I to guard the eastern approach of Nagpur: a rampart about 18 ft high and 8 ft thick, with north and east gates, on flat ground with a moat.',
      basis: 'Documented layer: the mapped outline only, carried back (inferred). Constructed layer: two secondary written descriptions.',
      conjecture: 'No plan, survey or early view was read. Wall line follows the mapped outline; heights are the written figures, positions are a reading of the map. Not drawn: the seven bastions (four circular, three square; no positions), the moat, the inner wall around the buildings, the Nagarkhana, the three-storey stepwell, the rectangular reservoir, the palace, the residential quarters and the Durga temple, because none has a position in any source read.',
      sources: [], facts: [`${SRC}: the site is linked to the Vakataka capital Nandivardhan (3rd to 5th century CE), later held by Rashtrakutas, Chalukyas and Gonds; Raghuji Bhonsle I rebuilt the fort around 1740 (one source gives the Maratha period only).`] },
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'The fort as OpenStreetMap maps it now on Terrarium terrain: one outline and nearby roads. The Archaeological Department repaired the fort in 2012.',
      basis: 'OSM ways inside the grid; Terrarium DEM. Constructed view: written descriptions only.',
      conjecture: 'Heights are unknown (kerb-high). The terrain is ~30 m source data, so the moat and any platform are not resolved. Missing: a plan with bastions, inner wall and buildings; wall heights measured.',
      sources: [], facts: [`${SRC}: a Durga temple is still in worship; a deep well and underground passages are mentioned; the fort lies about 34 km north-east of Nagpur and 5 km south of Ramtek (Maharashtra Tourism teaser).`] },
  ];
}
