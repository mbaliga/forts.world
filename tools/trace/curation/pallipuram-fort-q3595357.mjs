// Curation for Pallipuram Fort (Ayikkotta), Vypin island, Ernakulam district, Kerala. Evidence: docs/research/pallipuram-fort-q3595357-pass.md.
// Tier T1 on the documented layer (OSM hexagon outline, terrain). The constructed layer is the six-sided wall on the mapped outline, from written descriptions.
import { carryOver } from './_common.mjs';

export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Pallipuram Fort (Ayikkotta / Alikotta), Vypin island, Ernakulam district, Kerala. Auto-T1 trace with light curation, tier T1 (outline-only); T2 is blocked on a plan.',
  'Base: data/traces/pallipuram-fort-q3595357.trace.json (OSM ODbL; Terrarium z15, ~30 m SRTM-derived terrain, so the fort mound is not resolved).',
  'The outline is OSM way 475691395 (historic=ruins, Q3595357), a hexagon about 20 m across, matching the written six-sided plan with sides of about 32 ft (9.8 m). The base point is 11 m from the ledger point. No wall, gate or embrasure is mapped.',
  'Constructed layer (eras 1505, 1663, 1789 and today, tinted): the hexagonal wall on the mapped outline at the height Wikipedia gives. Entrance, embrasures, storeys, cellar and chapels are not drawn (no position or plan read).',
];

export default function curate(T, h) {
  const O = h.byId('outline');
  O.name = 'Fort outline · mapped (OSM way 475691395)';
  // the town around it (roads, houses, school, clinic, two far waterways, a religious zone) is modern context; the far waterways run outside the grid
  h.remove('waterway-2');
  h.remove('waterway-42');

  // the spawn point sits inside the schematic wall (no entrance position is sourced), so the modern buildings around the fort are walled off from it in the constructed view
  for (const id of ['building-38', 'building-43', 'building-47']) { const b = h.byId(id); if (b) { b.unreachableOk = true; b.unreachableNote = 'modern building outside the schematic fort wall; the entrance position is not sourced, so no opening is cut and the spawn stays inside.'; } }

  const ALL = ['1505', '1663', '1789', 'today'];
  const SRC = 'Wikipedia "Pallipuram Fort", Kerala Tourism (Muziris and newsletter pages) (secondary)';
  T.constructed = [
    { id: 'c-wall', kind: 'wall', path: O.poly, closed: true, thick: 1.8, merlon: false, src: 'inferred', ev: 'schematic', conf: 0.2, eras: ALL,
      h: { v: 10.4, src: 'inferred', note: 'Wikipedia gives each of the six faces as about 34 ft (10.4 m) high; used as the wall height. The page says nothing of how that relates to the three storeys, and its other wall figure (5 ft above ground) is unclear, so treat the height as +-3 m' },
      name: 'Hexagonal fort wall · schematic, 10.4 m (secondary figure)',
      basis: `${SRC}: a three-storey hexagonal fort of laterite and chunam, each face about 32 ft long and 34 ft high, walls up to 6 ft (1.8 m) thick. The wall is drawn on the OSM outline, whose six sides (about 10 m) agree with the stated length. The entrance and the 18 gun embrasures have no position in any source read and are not cut.` },
  ];

  carryOver(T, '1505', ['outline'], { note: 'the present mapped outline assumed unchanged since the stone rebuilding; no earlier plan was found' });
  carryOver(T, '1663', ['outline'], { note: 'the present mapped outline assumed unchanged under the Dutch; no plan of their alterations was found' });
  carryOver(T, '1789', ['outline'], { note: 'the present mapped outline assumed unchanged under Travancore; no plan was found' });

  T.eras = [
    { id: '1505', year: '1505', label: 'Portuguese stone fort', short: '1505', lens: 'none',
      summary: 'Built by the Portuguese on 27 September 1503, first in timber and rebuilt in stone by 1505: a small six-sided fort at the north tip of Vypin, set to watch sea trade.',
      basis: 'Documented layer: only the mapped hexagon, carried back (inferred). Constructed layer: the wall from the written dimensions.',
      conjecture: 'Not drawn: the 1503 timber fort (no description of its form), the entrance and its steps, the 18 embrasures, the three floors and wooden upper storey, the powder cellar, and the chapel and church beside it (no positions). Wall height is a secondary figure.',
      sources: [], facts: [`${SRC}: built 1503, in stone by 1505; hexagonal, three storeys, laterite, chunam, granite and wood; about 18 embrasures; a cellar roughly 4 ft high and 7 ft square, probably for powder.`] },
    { id: '1663', year: '1663', label: 'Dutch period', short: '1663', lens: 'none',
      summary: 'The Dutch took the fort (1661 or 1663 by source) and held it until 1789. What they changed is not recorded in the pages read.',
      basis: 'Documented layer: the mapped hexagon, carried back (inferred). Constructed layer: the same wall.',
      conjecture: 'No Dutch plan or view was read. Any Dutch alteration is not drawn; the sources disagree on the year (1661 or 1663).',
      sources: [], facts: [`${SRC}: captured by the Dutch in 1661 or 1663.`] },
    { id: '1789', year: '1789', label: 'Bought by Travancore', short: '1789', lens: 'none',
      summary: 'The Dutch sold the fort to Travancore (Marthanda Varma per Kerala Tourism) in 1789, with Kottapuram Fort; it kept a minor role and lost importance under the English East India Company.',
      basis: 'Documented layer: the mapped hexagon, carried back (inferred). Constructed layer: the same wall.',
      conjecture: 'No plan of the Travancore period was read. Whether any part had fallen by then is not stated.',
      sources: [], facts: [`${SRC}: sold to Travancore in 1789; a memorial stone was laid in front in 1909; declared a protected monument in 1964.`] },
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'The fort as OpenStreetMap maps it now: one hexagonal ruin outline in the village of Munambam, with houses, roads and a religious zone around it.',
      basis: 'OSM way 475691395; Terrarium DEM. Constructed view: written dimensions only.',
      conjecture: 'Heights are unknown (kerb-high) on the documented layer. Missing: a plan or survey with the entrance, embrasures and floor levels; positions of the chapels and Manjumatha church.',
      sources: [], facts: [`${SRC}: stands at the northern tip of Vypin island; open to the public; Manjumatha church lies on its south side, a ruined chapel to the west and an old chapel and modern church to the east.`] },
  ];
}
