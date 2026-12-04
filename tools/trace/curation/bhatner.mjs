// Curation for Bhatner Fort (Hanumangarh), Rajasthan. Evidence: docs/research/bhatner-pass.md.
// Tier T1 on the documented layer (OSM outline way 194060100, terrain); the constructed layer is drawn from written descriptions only.
// The outline is a historic=castle footprint (about 10.7 ha), not a mapped wall line; no gate, bastion or named feature is mapped.
import { levelInlandWaters, bastionRing, pathLength } from './_common.mjs';

export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Bhatner Fort (Hanumangarh), Rajasthan. Auto-T1 trace with light curation, tier T1 (outline-only); T2 is blocked on a traceable plan.',
  'Base: data/traces/bhatner.trace.json (OSM ODbL; Terrarium z15, ~30 m SRTM-derived terrain, so the mound is smoothed).',
  'The outline is OSM way 194060100 (historic=castle, about 10.7 ha); no wall line, gate or bastion is mapped. 77 unnamed roads and 4 buildings in the window are kept as mapped.',
  'Constructed layer (tinted, eras c13 / 1805 / today): rampart on the mapped outline and about 48 round bastions, from written descriptions (brick, a dozen bastions a side, battlemented parapet). No gate and no temple is drawn: none has a source position.',
];

export default function curate(T, h) {
  const O = h.byId('outline');
  O.name = 'Fort outline · mapped (OSM way 194060100)';
  try { levelInlandWaters(T, h); } catch (e) { console.error('bhatner: levelInlandWaters skipped', e.message); }

  const ALL = ['c13', '1805', 'today'];
  const SRC = 'Wikipedia "Bhatner fort" and the ASI/IGNCA documentation form RJ/HNG-011 (secondary/official)';
  const perim = pathLength(O.poly, true);
  const spacing = +(perim / 48).toFixed(1); // "about a dozen bastions on each side" (Wikipedia) = about 48 round the circuit
  T.constructed = [
    { id: 'c-wall', kind: 'wall', path: O.poly, closed: true, thick: 5, merlon: true, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL,
      h: { v: 9, src: 'inferred', note: 'no wall height was found in any source read; 9 m is an assumption for a large brick desert fort, to be replaced by a surveyed figure' },
      name: 'Brick rampart on the mapped outline · schematic, 9 m assumed',
      basis: `${SRC}: a brick fort of parallelogram or rectangular plan with a battlemented (crenellated) parapet. No wall line is mapped, so the rampart follows the OSM castle outline, a site boundary and not a survey.` },
    ...bastionRing({ path: O.poly, spacing, r: 6, h: 11, hNote: 'assumed 2 m above the 9 m rampart; the ASI form calls the bastions huge but gives no height', eras: ALL,
      basis: `${SRC}: about a dozen bastions on each side (one tourism page says 52); the ASI form calls them huge and in places angular. Drawn as evenly spaced round bastions (${spacing} m apart); true positions and shapes are not documented.` }),
  ];

  // historic eras: the documented layer is only the mapped outline, carried back (inferred)
  T.diffs ||= {};
  const note = 'the present mapped outline assumed unchanged since this date; no earlier plan was found';
  for (const id of ['c13', '1805']) T.diffs[id] = { remove: T.elements.filter((x) => x.id !== 'outline').map((x) => x.id), add: [], modify: { outline: { ev: 'inferred', conf: 0.3, name: 'Fort outline · carried back, inferred', note } } };

  T.eras = [
    { id: 'c13', year: '13th century', label: 'Brick fort, ASI date', short: '13th c.', lens: 'none',
      summary: 'The brick fort as the ASI documentation form dates it, with a repair attributed to the governor Sherkhan in the mid 13th century: a battlemented rampart and huge bastions on a high mound by the Ghaggar.',
      basis: 'Documented layer: only the mapped outline, carried back (inferred). Constructed layer: written descriptions only.',
      conjecture: 'No plan or early view was read. Wall line, heights, bastion count and positions and gates are assumptions. Local tradition dates the founding to AD 295 (Bhupat); that is oral and not used to draw anything. Not drawn: gates, any building inside, the Ghaggar channel, the mound profile.',
      sources: [], facts: [`${SRC}: the ASI form dates the fort to the 13th century with renovation by Sherkhan in the middle of that century; kiln brick and plaster, battlemented parapet.`, 'Wikipedia "Bhatner fort": Timur took the fort in 1398 and called it among the strongest in India.'] },
    { id: '1805', year: '1805', label: 'Taken by Bikaner', short: 'Bikaner 1805', lens: 'none',
      summary: 'In 1805 Surat Singh of Bikaner took the fort on a Tuesday, the day of Hanuman, and the place was renamed Hanumangarh.',
      basis: 'Documented layer: only the mapped outline, carried back (inferred). Constructed layer: the same schematic brick circuit.',
      conjecture: 'The Hanuman temple said to have been built inside afterwards, the Gorakhnath temple and the graves of Sher Khan are named by a tourism page but have no mapped or planned position, so none is drawn.',
      sources: [], facts: ['Wikipedia "Bhatner fort": Soorat Singh of Bikaner captured the fort in 1805 and the town was renamed Hanumangarh.', 'Britannica "Hanumangarh": Bikaner annexed the place in 1805 and renamed it.'] },
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'The fort as OpenStreetMap maps it now on Terrarium terrain: a castle outline within Hanumangarh town; the ruinous brick ramparts are an ASI protected monument.',
      basis: 'OSM ways inside the window; Terrarium DEM. Constructed view: written descriptions only.',
      conjecture: 'Heights are unknown (kerb-high) on the documented layer. Missing: a plan with the wall circuit, gates and interior buildings; wall heights; the course of the Ghaggar.',
      sources: [], facts: ['IGNCA form RJ/HNG-011: bastions and walls are semi-ruined, condition fair, abandoned and used as a tourist site.', 'Wikipedia "Bhatner fort": a protected monument of the ASI.'] },
  ];
}
