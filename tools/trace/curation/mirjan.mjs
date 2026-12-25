// Curation for Mirjan Fort, Uttara Kannada, Karnataka. Evidence: docs/research/junagarh-bikaner-mirjan-mudgal-pass.md.
// Tier T1 on the documented layer (OSM outline, mapped closed wall ring, terrain). Constructed layer: one rampart on the mapped wall ring and a few schematic bastions; the written double wall, main gate, moat and wells have no positions.
import { bastionRing, pathLength } from './_common.mjs';

export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Mirjan Fort, Uttara Kannada, Karnataka. Auto-T1 trace with light curation, tier T1 (outline + mapped wall ring); T2 is blocked on a plan.',
  'Base: data/traces/mirjan.trace.json (OSM ODbL; Terrarium z15, ~30 m terrain). The mapped closed wall way "Mirjana Fort" (about 672 m round) is the line used.',
  'Constructed layer (eras 1640 and today, tinted): a rampart on the mapped wall ring, assumed 8 m, and six schematic bastions. Gates, the circular moat, wells, the second wall and the inner buildings are written but not located: not drawn.',
];

export default function curate(T, h) {
  const O = h.byId('outline');
  O.name = 'Fort outline · mapped (OSM)';
  const W = h.byId('wall-24');
  const ALL = ['1640', 'today'];
  const SRC = 'Wikipedia "Mirjan Fort", The News Minute (2021) and Deccan Herald (2014), all secondary';
  const per = pathLength([...W.path, W.path[0]]);
  T.constructed = [
    { id: 'c-wall', kind: 'wall', path: W.path, closed: true, thick: 3, merlon: true, src: 'inferred', ev: 'schematic', conf: 0.15, eras: ALL, unreachableOk: true, unreachableNote: 'a solid schematic rampart ring with no gate (the entrances have no position in a source read), seen from outside.',
      h: { v: 8, src: 'inferred', note: 'sources say "high walls" but give no height; 8 m is an assumed height for a laterite fort wall, a guess and not a measurement' },
      name: 'Rampart on the mapped wall ring · schematic, 8 m assumed', basis: `${SRC}: a laterite fort of about 10 acres (4.1 ha; Deccan Herald says 11.8 acres) with high walls, a double wall and bastions. The ring is the OSM wall way, a mapped line and not a survey.` },
    ...bastionRing({ path: W.path, spacing: per / 6, r: 6, h: 10, hNote: 'assumed 2 m above the 8 m rampart; no bastion height is written', eras: ALL,
      basis: `${SRC}: huge bastions with sloping bases flank the main entrance and carry turrets. No count or position is written, so six are spaced evenly as a schematic.` }),
  ];
  { T.diffs ||= {}; T.diffs['1640'] = { remove: T.elements.filter((x) => x.id !== 'outline').map((x) => x.id), add: [], modify: { outline: { ev: 'inferred', conf: 0.3, name: 'Fort outline · carried back, inferred', note: 'the present mapped outline assumed unchanged; no early plan was read' } } }; }
  T.eras = [
    { id: '1640', year: '1640', label: 'Adil Shahi fort', short: '1640', lens: 'none',
      summary: 'The laterite fort as the sources describe it after the Bijapur governor Sharif-ul-Mulk (ASI: built over 1608-1640), on a base said to be older: a double wall, huge bastions with turrets, one main and three subsidiary entrances and a circular moat.',
      basis: 'Documented layer: the mapped outline carried back (inferred). Constructed layer: written descriptions only.',
      conjecture: 'The sources disagree on the builder and date (Nawayath, early 1200s; Chennabhairadevi, 1552-1606 or 1608; Sharif-ul-Mulk, 1608-1640) so the era is a label for the Adil Shahi phase, not a dated reading of the drawing. No plan or elevation was read. Not drawn: the four entrances, the circular moat and drawbridge, the second wall, the interlinked wells, the darbar hall, the U-shaped cloister, the secret passage, because none has a position in a source read. Wall height, bastion count and positions are assumptions.',
      sources: [], facts: [`${SRC}: laterite stone; the Marathas took the fort in 1757 and the British in 1784; the Archaeological Survey of India excavated and repaired it in 2000-01.`] },
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'The site as OpenStreetMap maps it now on Terrarium terrain. The moat is no longer visible.',
      basis: 'OSM ways inside the window; Terrarium DEM. Constructed view: written descriptions only.',
      conjecture: 'Heights are unknown on the documented layer. Missing: a plan of the walls, gates and inner remains; wall heights.',
      sources: [], facts: [`${SRC}: maintained by the British until 1947 and by the ASI since.`] },
  ];
}
