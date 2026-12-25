// Curation for Arcot Fort (ledger: North Eastern Corner of the Outer Rampart of the Old Fort at Arcot), Ranipet district, Tamil Nadu.
// Evidence: docs/research/north-eastern-corner-of-the-outer-rampart-of-the-q97481267-pass.md. Tier T1: OSM outline and terrain only; no plan found.
// Constructed layer (1751 and today, tinted): a low rampart on the mapped outline and a few towers, from the siege description only.
import { levelInlandWaters, bastionRing, carryOver } from './_common.mjs';

export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Arcot Fort, Ranipet district, Tamil Nadu. Auto-T1 trace with light curation, tier T1 (mapped outline, terrain); T2 is blocked on a plan.',
  'Base: data/traces/north-eastern-corner-of-the-outer-rampart-of-the-q97481267.trace.json (OSM ODbL; Terrarium z15 ~30 m terrain). Outline is OSM way 910550440.',
  'Constructed layer (tinted): low rampart on the outline and a few towers, from the 1751 siege description (Wikipedia). The Delhi Gate lies outside the grid and is not drawn.',
];

export default function curate(T, h) {
  const O = h.byId('outline');
  O.name = 'Arcot Fort outline · mapped (OSM way 910550440)';
  try { levelInlandWaters(T, h); } catch (e) { console.error('arcot: levelInlandWaters skipped', e.message); }

  const ALL = ['1751', 'today'];
  const SRC = 'Wikipedia "Siege of Arcot" (fort about a mile in circuit in 1751; low unsubstantial parapet; some dilapidated towers; breaches opened between two towers; moat fordable in places)';
  const ring = [...O.poly];
  const per = ring.reduce((s, p, i) => { const q = ring[(i + 1) % ring.length]; return s + Math.hypot(q[0] - p[0], q[1] - p[1]); }, 0);
  T.constructed = [
    { id: 'c-wall', kind: 'wall', path: O.poly, closed: true, thick: 2.5, merlon: false, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL,
      h: { v: 5, src: 'inferred', note: 'assumed 5 m: the source calls the 1751 parapet low and unsubstantial and gives no height; a modest curtain is assumed' },
      name: 'Rampart on the mapped outline · schematic, 5 m assumed',
      basis: `${SRC}. No wall plan or height was read, so the rampart follows the OSM outline.` },
    ...bastionRing({ path: O.poly, spacing: per / 8, r: 6, h: 7, hNote: 'assumed 7 m, a little above the assumed 5 m curtain; no tower height is given', eras: ALL,
      basis: `${SRC}: towers existed but their number and positions are not given. Eight evenly spaced towers are an assumption, not evidence.` }),
  ];

  carryOver(T, '1751', ['outline'], { note: 'the present mapped outline assumed to follow the 1751 circuit; no earlier plan was found' });

  T.eras = [
    { id: '1751', year: '1751', label: 'Siege of Arcot', short: 'Siege 1751', lens: 'none',
      summary: 'The fort of Arcot, about a mile in circuit, held by Clive in 1751 with a low parapet, dilapidated towers and a partly dry moat.',
      basis: 'Documented layer: the mapped outline carried back (inferred). Constructed layer: the siege description only.',
      conjecture: 'No plan, survey or view was read. Not drawn: the moat, the gates (the Delhi Gate, Mughal-era under Daud Khan Panni, is outside the terrain grid), the breaches, the reservoir, the interior buildings. Tower count and positions are assumed.',
      sources: [], facts: [`${SRC}.`, 'Wikipedia "Delhi Gate, Arcot": a fort gate of the first half of the 18th century under Daud Khan Panni; Clive\'s room is over it.'] },
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'The site as OpenStreetMap maps it, on Terrarium terrain; only the outline of the old fort is mapped.',
      basis: 'OSM ways inside the window; Terrarium DEM. Constructed view: siege description only.',
      conjecture: 'Wall line, heights, gates and the ledger corner point are not mapped. Missing: a plan, surveys, present survival of the rampart and moat.',
      sources: [], facts: [] },
  ];
}
