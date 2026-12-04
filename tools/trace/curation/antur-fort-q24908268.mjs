// Curation for Antur Fort (Kannad taluka, Chhatrapati Sambhajinagar district), Maharashtra. Evidence: docs/research/antur-fort-q24908268-pass.md.
// Tier T1 on the documented layer (OSM outline way 1246869945, Terrarium terrain); a labelled constructed layer is drawn from the written description only.
import { levelInlandWaters, bastionRing, carryOver } from './_common.mjs';

export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Antur Fort, Kannad taluka, Maharashtra. Auto-T1 trace, outline-only; T2 is blocked on a plan.',
  'Base: data/traces/antur-fort-q24908268.trace.json (OSM ODbL; Terrarium ~30 m terrain, so the scarps are smoothed).',
  'The only mapped element is OSM way 1246869945 (historic=fort, Q24908268), about 390 x 600 m: a site outline, not a surveyed wall.',
  'Constructed layer (tinted): one rampart on the outline and round bastions at intervals, from the Wikipedia-derived description (two wall lines, bastions, teak gates). Heights are assumptions with their rule stated.',
];

export default function curate(T, h) {
  const O = h.byId('outline');
  O.name = 'Fort outline · mapped (OSM way 1246869945)';
  try { levelInlandWaters(T, h); } catch (e) { console.error('antur: levelInlandWaters skipped', e.message); }

  const ALL = ['c1450', 'c1600', 'today'];
  const SRC = 'Wikipedia "Antur Fort" and a derived summary page (secondary)';
  T.constructed = [
    { id: 'c-wall', kind: 'wall', path: O.poly, closed: true, thick: 3, merlon: true, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL,
      h: { v: 6, src: 'inferred', note: 'no wall height is given; 6 m is a generic hill-fort curtain assumption' },
      name: 'Rampart on the mapped outline · schematic, 6 m assumed',
      basis: `${SRC}: two lines of walls with bastions run round the brow of the hill, a short distance apart. Only one line is drawn, on the OSM outline (a site boundary, not a survey); the second line has no position.` },
    ...bastionRing({ path: O.poly, spacing: 90, r: 4.5, h: 8, hNote: 'assumed a little above the 6 m curtain', eras: ALL,
      basis: `${SRC}: bastions stand at intervals along the walls. Count and spacing (90 m) are a drawing choice, not evidence.` }),
  ];

  carryOver(T, 'c1450', ['outline'], { note: 'the present mapped outline is assumed unchanged since the mid-15th-century founding; no earlier plan was found' });
  carryOver(T, 'c1600', ['outline'], { note: 'the present mapped outline is assumed unchanged in the Nizam Shahi period; no earlier plan was found' });

  T.eras = [
    { id: 'c1450', year: 'c.1450', label: 'Maratha chief\'s hill fort', short: 'c.1450', lens: 'none',
      summary: 'A hill fort built about the middle of the 15th century by a Maratha chief who gave it his name, on a nearly square hill with cliffs on three sides.',
      basis: 'Documented layer: only the mapped outline, carried back (inferred). Constructed layer: written description only.',
      conjecture: 'No plan or survey was read. Wall line, heights, bastion count and gates are assumptions. The chief\'s name, the second wall line, the gates and any interior buildings or tanks are not drawn: no source gives a position.',
      sources: [], facts: [`${SRC}: built about the middle of the 15th century by a Maratha chief and named after him.`] },
    { id: 'c1600', year: '16th-17th c.', label: 'Nizam Shahi period', short: '16th-17th c.', lens: 'none',
      summary: 'The fort held by the Nizam Shahi dynasty of Ahmadnagar after capture by Muslim forces; inscriptions in the fort name several of its kings.',
      basis: 'Documented layer: mapped outline carried back (inferred). Constructed layer: same schematic rampart and bastions as the other eras.',
      conjecture: 'The capture date, the kings named and what each ruler built are not in the sources read; nothing is drawn for them.',
      sources: [], facts: [`${SRC}: in the 16th and 17th centuries the fort belonged to the Nizam Shahi dynasty; several inscriptions in it mention Nizam Shahi kings.`] },
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'The site as OpenStreetMap maps it now, on Terrarium terrain: one outline. The fort is state-protected and open to visitors.',
      basis: 'OSM way 1246869945; Terrarium DEM. Constructed view: written description only.',
      conjecture: 'Heights are unknown on the documented layer. Missing: a plan with the wall lines, gates and interior buildings; wall heights; what survives.',
      sources: [], facts: [`${SRC}: protected by the Maharashtra State Archaeology Department; the hill is about a mile round, with natural scarps about 700 ft high on three sides and an artificially scarped south side.`] },
  ];
}
