// Curation for Sigiriya, Matale district, Sri Lanka (batch-0 run, 2026-11-15). Evidence: docs/research/sigiriya-pass.md.
// Tier T1 (outline): OSM way 23810659 (archaeological_site, bare_rock) plus mapped garden water bodies, Lion's Paw Terrace, a cliff line, roads and modern buildings. No plan was read in this run.
import { levelInlandWaters, carryOver, rectAt } from './_common.mjs';

export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Sigiriya, Matale district, Sri Lanka. Auto-T1 trace with light curation, tier T1 (outline); T2 is blocked on a plan.',
  'Base: data/traces/sigiriya.trace.json (OSM ODbL; Terrarium z15, ~30 m SRTM-derived terrain, so the rock face is smoothed).',
  'Modern tourist buildings and roads are as mapped now; the palace, gardens and moat of the 5th-century complex are not placed beyond mapped water bodies.',
];

export default function curate(T, h) {
  h.byId('outline').name = 'Site outline · mapped (OSM way 23810659)';
  try { levelInlandWaters(T, h); } catch (e) { console.error('sigiriya: levelInlandWaters skipped', e.message); }
  // constructed layer: only what a written source can place. The one mapped anchor is the Lion's Paws node (marker-3).
  const PAWS = h.byId('marker-3').at, SRC = 'Central Cultural Fund page "Sigiriya Rock Fortress", ccf.gov.lk (secondary)';
  T.constructed = [
    { id: 'c-lion-paws', kind: 'building', poly: rectAt(PAWS, 9, 3, 0), roof: 'flat', unreachableOk: true, unreachableNote: 'a solid schematic block standing for the two lion paws; look at it from the path.', src: 'inferred', ev: 'schematic', conf: 0.15, eras: ['495', 'today'],
      h: { v: 3, src: 'inferred', note: 'assumed: the paws are about 3 m long (CCF); a 3 m block height is a drawing choice, not a measurement' },
      name: "Lion's Paws gate platform · schematic block", basis: `${SRC}: the lion-shaped entrance to the summit palace has paws each about 3 m long, at mid-height of the rock; the superstructure and head are lost. Position is the OSM "Lion's Paws" node; the 9 x 3 m block is one schematic mass for both paws.` },
  ];
  carryOver(T, '495', ['outline', 'marker-3'], { note: 'mapped outline and Lion\'s Paws node carried back to the time of Kashyapa; no plan was read' });
  T.eras = [
    { id: '495', year: '495', label: "Kashyapa's citadel", short: 'Kashyapa 495', lens: 'none',
      summary: "King Kashyapa I (477-495 CE) built the rock palace, the Lion Gate, and moats, ramparts and gardens (water, boulder, terraced) over about 70 ha, per the CCF page; gardens lie west of the rock.",
      basis: 'Documented layer: mapped outline and Lion\'s Paws node, carried back (inferred). Constructed layer: one secondary written source.',
      conjecture: 'Not drawn, with no source position: moats and ramparts (no width, depth or height given), the water, boulder and terraced gardens, the summit palace at the north end of the 1.6 ha plateau, the Mirror Wall, the 1,200-step ascent, the Audience Hall as a building. Only the Lion\'s Paws block is drawn.',
      sources: [], facts: [`${SRC}: fortress built in about eighteen years; Moggallana returned in 495 CE; monastic use until the 14th century; UNESCO World Heritage Site 1982; rock about 200 m above the plain (other sources give other figures).`] },
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'The site as OpenStreetMap maps it now, on Terrarium terrain.',
      basis: 'OSM ways and relations inside the window; Terrarium DEM.',
      conjecture: 'Heights are unknown (kerb-high) and the 30 m DEM cannot resolve the rock face. Missing: a survey plan of the summit palace, the gardens, ramparts and moat; the Mirror Wall and gate positions.',
      sources: [], facts: [] },
  ];
}
