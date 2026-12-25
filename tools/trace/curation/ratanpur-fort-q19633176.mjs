// Curation for Ratanpur Fort, Bilaspur district, Chhattisgarh. Evidence: docs/research/ratanpur-fort-q19633176-pass.md.
// Tier T1 (OSM outline, terrain; no plan found). Constructed layer: a single schematic rampart; no gate, tower or building is placed.
import { carryOver } from './_common.mjs';

export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Ratanpur Fort, Bilaspur, Chhattisgarh. Auto-T1 trace with light curation, tier T1 (mapped outline only); T2 blocked on a plan.',
  'Base: data/traces/ratanpur-fort-q19633176.trace.json (OSM ODbL; Terrarium z15 terrain). Outline is OSM way 458783091 (about 170 x 150 m).',
  'Constructed layer: one schematic rampart on the outline, from written descriptions that name gates and gorges but not the wall. No gate is placed.',
];

export default function curate(T, h) {
  const O = h.byId('outline');
  O.name = 'Fort outline · mapped (OSM way 458783091)';
  const ALL = ['kalachuri', 'today'];
  const SRC = 'hindutemples-india.blogspot.com "Ratanpur fort" (four gates, fort guarded by gorges on all sides, ruined palace and temples); chhattisgarhpedia.com (gates, watchtowers and palaces as remnants, much in ruins)';
  T.constructed = [
    { id: 'c-wall', kind: 'wall', path: O.poly, closed: true, thick: 3, merlon: true, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL,
      h: { v: 6, src: 'inferred', note: 'assumed 6 m: no source gives a wall height; a generic fort-rampart height used as an assumption' },
      name: 'Rampart on the mapped outline · schematic, 6 m assumed',
      basis: `${SRC}. The sources describe an enclosed fort with gates but give no wall plan, height or thickness, so the rampart simply follows the OSM outline.` },
  ];
  carryOver(T, 'kalachuri', ['outline'], { note: 'the present mapped outline assumed unchanged since the Kalachuri period; no earlier plan was found' });
  T.eras = [
    { id: 'kalachuri', year: 'c. 12th c.', label: 'Kalachuri capital fort', short: 'Kalachuri', lens: 'none',
      summary: 'Fort of the Kalachuris of Ratnapura, whose capital was Ratanpur. Builder and date are disputed in the sources (Prithvideva I, Ratnadev); a 1150 CE inscription of Prithvideva II was found inside.',
      basis: 'Documented layer: mapped outline carried back (inferred). Constructed layer: one rampart from general written descriptions.',
      conjecture: 'Not drawn: the four named gates (Singh, Ganesh, Bhairav, Semar) and a western gate facing Motipur, because no source places them; watchtowers; the Lakshmi Narayan, Jagannath and Shiva temples; palace remains; the hamam; the gorges that guard the fort (the 30 m DEM cannot show them). Wall height and thickness are assumed.',
      sources: [], facts: ['Blog source: 1150 CE inscription of Prithvideva II, now in Nagpur Museum.', 'Builder attribution differs between sources (Prithvideva I vs Ratnadev).'] },
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'The site as OpenStreetMap maps it, on Terrarium terrain. Much of the fort is in ruins.',
      basis: 'OSM way inside the window; Terrarium DEM. Constructed view: written descriptions only.',
      conjecture: 'Heights unknown on the documented layer. Missing: ASI plan or survey, wall heights, gate locations, extent of ruin.',
      sources: [], facts: ['Sources describe the fort as ruined or worn out; temples and gate sculpture survive.'] },
  ];
}
