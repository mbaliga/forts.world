// Curation for Ausa Fort (Latur district, Maharashtra). Evidence: docs/research/ausa-fort-q20639861-pass.md.
// Tier T1 on the documented layer (OSM outline way 263641080, one marker, one untagged surrounding area, terrain); a labelled constructed layer is drawn from written descriptions only.
import { levelInlandWaters, bastionRing } from './_common.mjs';
import { carryOver } from './_common.mjs';

export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Ausa Fort, Latur district, Maharashtra. Auto-T1 trace with light curation, tier T1 (outline-only); T2 is blocked on a plan.',
  'Base: data/traces/ausa-fort-q20639861.trace.json (OSM ODbL; Terrarium z15, ~30 m SRTM-derived terrain, so the moat and scarps are not resolved).',
  'The outline is OSM way 263641080 (historic=fort, about 245 x 275 m, 4.1 ha); no wall line, gate or moat is mapped. OSM way 263641072 is an untagged area around the outline (its meaning is not stated).',
  'Constructed layer (eras c1500, 1636, today~built): rampart on the mapped outline and 19 semicircular bastions from the written description. No gate is drawn: seven are named in the sources but none has a mapped position.',
];

export default function curate(T, h) {
  const O = h.byId('outline');
  O.name = 'Fort outline · mapped (OSM way 263641080)';
  const Z = h.byId('zone-2'); if (Z) Z.name = 'Untagged area around the fort · mapped (OSM way 263641072), meaning not stated';
  const M = h.byId('marker-1'); if (M) M.name = 'Ausa Fort · mapped ruins point (OSM node 2692637180)';
  try { levelInlandWaters(T, h); } catch (e) { console.error('ausa: levelInlandWaters skipped', e.message); }

  const ALL = ['c1500', '1636', 'today'];
  const SRC = 'Latur district website "Ausa Fort" and the Durgbharari "Ausa" page (both secondary)';
  T.constructed = [
    { id: 'c-wall', kind: 'wall', path: O.poly, closed: true, thick: 5, merlon: true, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL,
      h: { v: 13.7, src: 'inferred', note: 'inner rampart about 45 ft (13.7 m) per Durgbharari; the outer rampart (about 30 ft) is not drawn' },
      name: 'Inner rampart on the mapped outline · schematic, 13.7 m assumed',
      basis: `${SRC}: a double rampart with a glacis, retaining wall and covered way; the inner rampart is about 45 ft high. No wall line is mapped, so it is drawn on the OSM outline, which is a site boundary and not a survey.` },
    ...bastionRing({ path: O.poly, spacing: 50, r: 6, h: 15, hNote: 'assumed 1.3 m above the 13.7 m inner rampart; no bastion height is written', eras: ALL,
      basis: `${SRC}: massive, mostly semicircular bastions (19 on the inner rampart, 23 on the outer, per Durgbharari). 19 are spaced evenly round the 949 m outline; their real positions are not documented.` }),
  ];

  T.diffs ||= {};
  carryOver(T, 'c1500', ['outline'], { note: 'the present mapped outline assumed unchanged since the Deccan-sultanate fort; no earlier plan was found' });
  carryOver(T, '1636', ['outline'], { note: 'the present mapped outline assumed unchanged since the Mughal takeover; no earlier plan was found' });

  T.eras = [
    { id: 'c1500', year: 'c.1466-1600', label: 'Deccan sultanate fort', short: 'Sultanates', lens: 'none',
      summary: 'A low-lying fort in a hollow, roughly diamond-shaped, held in turn by the Bahmani, Baridshahi, Nizam Shahi and Adil Shahi powers, with a deep wide moat, double rampart and semicircular bastions.',
      basis: 'Documented layer: only the mapped outline, carried back (inferred). Constructed layer: written descriptions only.',
      conjecture: 'No plan or early view was read. The date of each wall is not known (secondary sources link the founding to Mahmud Gawan, Bahmani wazir from 1466, and name a Nizam Shah repair), so the rampart and bastions are shown in their present form. Not drawn: outer rampart, moat, the seven named gates, Ranimahal, Ishrat Mahal, wells, because none has a source position.',
      sources: [], facts: [`${SRC}: records link construction to Mahmud Gawan (wazir from 1466); Malik Ambar later took the fort and renamed the town Ambarapur/Amarapur; an inscription naming Murtaza Nizam Shah records a repair of the western bastion.`] },
    { id: '1636', year: '1636', label: 'Mughal fort', short: 'Mughal', lens: 'none',
      summary: 'After Shah Jahan took Marathwada in 1636 the fort passed to the Mughals, with a keeper (Mubarak Khan) appointed; the Jama Masjid outside it dates to Aurangzeb\'s reign.',
      basis: 'Documented layer: only the mapped outline, carried back (inferred). Constructed layer: written descriptions only.',
      conjecture: 'No Mughal-period change to the fort is documented in the sources read; the same schematic rampart and bastions are shown. Not drawn: the Jama Masjid (outside the fort, no source position).',
      sources: [], facts: [`${SRC}: Shah Jahan took Marathwada in 1636; Mubarak Khan was appointed keeper; the Jama Masjid was built in the reign of Aurangzeb (1680 per the district page, 1688 per Durgbharari).`] },
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'The site as OpenStreetMap maps it now, on Terrarium terrain: an outline and a ruins point. The moat is nearly dry.',
      basis: 'OSM ways and nodes inside the window; Terrarium DEM. Constructed view: written descriptions only.',
      conjecture: 'Heights are unknown (kerb-high) on the documented layer. Missing: a plan with the two ramparts, moat, gates and interior buildings; wall heights; the moat profile (the 30 m DEM cannot show it).',
      sources: [], facts: [`${SRC}: the fort stays in a depression surrounded by higher ground; the moat is about 36.6 m (120 ft) wide per the district page (100-250 ft and about 20 ft deep per Durgbharari); the British repaired a baradari on a circular bastion (Meadows Taylor); the fort remained under the Nizam until 1948.`] },
  ];
}
