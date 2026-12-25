// Curation for Bahu Fort, Jammu (Jammu and Kashmir). Evidence: docs/research/bahu-pass.md.
// Tier T1 on the documented layer (OSM outline, mapped Bawe Wali Mata Mandir footprint, terrain); a labelled constructed layer is drawn from written descriptions only.
import { levelInlandWaters, carryOver, bastionRing, pathLength } from './_common.mjs';

export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Bahu Fort, Jammu (Jammu and Kashmir). Auto-T1 trace with light curation, tier T1 (outline-only); T2 is blocked on a plan.',
  'Base: data/traces/bahu.trace.json (OSM ODbL; Terrarium z15, ~30 m SRTM-derived terrain, so the rock face is smoothed). Window is +-217 m.',
  'Mapped: the fort outline (OSM way 168559926, about 120 x 130 m), the Bawe Wali Mata Mandir footprint (way 836110355), a pond, a mosque. The Tawi River ways run outside the terrain grid and are dropped.',
  'Constructed layer (eras 1585, 1822, today; tinted): rampart on the mapped outline, eight octagonal corner towers as the written descriptions count them, a schematic temple platform. No gate is placed: the sources give no position.',
];

export default function curate(T, h) {
  const O = h.byId('outline');
  O.name = 'Fort outline · mapped (OSM way 168559926)';
  // the Tawi river polygon and waterway lie almost wholly outside the +-217 m grid and would hang in the air
  h.remove('water-2', 'waterway-8');
  try { levelInlandWaters(T, h); } catch (e) { console.error('bahu: levelInlandWaters skipped', e.message); }

  { const m = h.byId('building-5'); m.unreachableOk = true; m.unreachableNote = 'the mosque stands outside the fort; in the constructed view the rampart has no gate (none is sourced), so it cannot be walked to.'; }
  // 1585 and 1822 carry back only the mapped outline (and, for 1822, the temple footprint)
  carryOver(T, '1585', ['outline'], { note: 'present mapped outline assumed unchanged since the 1585 rebuild; no earlier plan was found' });
  carryOver(T, '1822', ['outline', 'building-7'], { note: 'present mapped lines assumed unchanged since about 1822; no plan of that date was found' });

  const WIKI = 'Wikipedia "Bahu Fort" (secondary)';
  const RK = 'Rising Kashmir "Bahu Fort\'s deep roots in Jammu\'s history" (secondary)';
  const DIS = 'Jammu district portal "Bahu Fort Jammu" (jammu.nic.in)';
  const ALL = ['1585', '1822', 'today'];
  const per = pathLength(O.poly, true);
  const sp = per / 8;
  const wallBasis = `${WIKI}; ${RK}: thick sandstone walls bonded with lime and brick mortar enclose the fort. No wall line is mapped separately, so the rampart is drawn on the OSM outline (a site boundary, not a survey).`;
  T.constructed = [
    { id: 'c-wall', kind: 'wall', path: O.poly, closed: true, thick: 3, merlon: true, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL,
      h: { v: 9, src: 'inferred', note: 'no wall height is given by any source read; 9 m is an assumed value for a small hill fort, not a measurement' },
      name: 'Rampart on the mapped outline · schematic, 9 m assumed', basis: wallBasis },
    ...bastionRing({ path: O.poly, spacing: sp, r: 4.5, h: 11, hNote: 'assumed about 2 m above the 9 m rampart; sources say only that towers are octagonal', eras: ALL, idPrefix: 'c-tower',
      basis: `${WIKI}; ${RK}: eight octagonal towers (turrets) linked by thick walls, with guard enclosures. Eight are spaced evenly along the mapped outline; their true positions are not documented.` }),
    { id: 'c-temple-platform', kind: 'building', poly: [[-42, -8], [-30, -8], [-30, 3], [-42, 3]], roof: 'flat', src: 'inferred', ev: 'schematic', conf: 0.1, eras: ['1822', 'today'],
      unreachableOk: true, unreachableNote: 'a solid schematic platform standing inside the mapped temple footprint; the shrine itself is not modelled.',
      h: { v: 1.2, src: 'inferred', note: 'platform height 1.2 m from the Wikipedia text (secondary); its plan size and position inside the mapped footprint are assumed' },
      name: 'Bawe Wali Mata temple platform · schematic, 1.2 m', basis: `${WIKI}: the white-marble Mahakali temple stands on a platform about 1.2 m high. ${DIS}: the present temple dates from shortly after 1822. Placed inside the OSM temple footprint; its plan size is assumed.` },
  ];

  T.eras = [
    { id: '1585', year: '1585', label: 'Rebuilt fort (Autar Dev)', short: 'Rebuild 1585', lens: 'none',
      summary: 'The fort as rebuilt, probably on the old site, by Autar Dev in 1585: a walled enclosure with eight octagonal towers on the rock above the Tawi.',
      basis: 'Documented layer: only the mapped outline, carried back (inferred). Constructed layer: written descriptions only.',
      conjecture: 'No plan, survey or early view was read. The outline, wall height, tower positions and the main gate are assumptions; the sources give no gate position. Not drawn: the tank, the ammunition store, the prison chamber, halls, stables and the first-floor baradari, because none has a source position. Which of the described parts date from 1585 rather than later is not stated.',
      sources: [], facts: [`${WIKI}: Autar Dev rebuilt the fort, probably on the same site, in 1585; legend credits Bahu Lochan with the first fort.`, `${RK}: walls of sandstone with lime and brick mortar; eight octagonal towers; main entrance wide enough for elephants.`] },
    { id: '1822', year: 'c. 1822', label: 'Dogra fort and present temple', short: 'Dogra c. 1822', lens: 'none',
      summary: 'The Dogra-era fort after Gulab Singh: improved and extended, with the present Bawe Wali Mata temple built shortly after his 1822 coronation.',
      basis: 'Documented layer: the mapped outline and temple footprint, carried back (inferred). Constructed layer: written descriptions only.',
      conjecture: 'Dogra extensions are described but not mapped, so the carried-back outline may differ from the fort of that date. No gate, hall or stable is drawn; the temple is only a 1.2 m platform.',
      sources: [], facts: [`${DIS}: the Dogra rulers improved and extended the fort; the present Bave Wali Mata temple was built shortly after Maharaja Gulab Singh's coronation in 1822.`, `${WIKI}: Gulab Singh rebuilt the fort in the 19th century and Ranbir Singh later refurbished it.`] },
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'The fort as OpenStreetMap maps it now on Terrarium terrain, with the Bawe Wali Mata Mandir footprint, a pond and the Bahu mosque nearby.',
      basis: 'OSM ways inside the window; Terrarium DEM. Constructed view: written descriptions only.',
      conjecture: 'Heights are unknown (kerb-high) on the documented layer. The Tawi River lies outside the +-217 m grid, so the river and the rock face above it are not shown; a wider base trace is needed. Missing: a plan with walls, gates, towers and the tank.',
      sources: [], facts: [`${WIKI}: part of the north-western wall collapsed after heavy rain in August 2013.`] },
  ];
}
