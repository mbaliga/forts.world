// Curation for Rajagiri (the citadel hill of Gingee), Viluppuram district, Tamil Nadu. Evidence: docs/research/rajagiri-fort-q7285614-pass.md.
// IMPORTANT: the base trace is the whole Gingee complex (outline = OSM way 555716227 "Gingee Fort", Q3536493, ~1000 m, wider than the +-450 m grid),
// not the Rajagiri citadel alone. The hand level 'gingee' covers the complex and is not touched. This layer keeps only what lies on or belongs to the Rajagiri hill.
import { carryOver } from './_common.mjs';

export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Rajagiri (Rajagiri Durg), the western citadel hill of Gingee (Senji), Tamil Nadu. Auto-T1 trace with curation, tier T1; T2 is blocked on a plan.',
  'Base: data/traces/rajagiri-fort-q7285614.trace.json (OSM ODbL; Terrarium z15 terrain). The base outline is the WHOLE Gingee complex (OSM way 555716227, Q3536493) and overruns the grid: it is dropped here.',
  'Kept: the mapped Audience Hall, Ranganatha Temple, flag mast, west Granary footprints and the mapped scarp line on the Rajagiri hill, and the OSM "Rajagiri Fort" point (which sits ~470 m east of the hill-top buildings and is flagged). Lower-fort items (granary, gymnasium, small buildings, wall line, tanks, roads) belong to the complex, not the citadel, and are dropped.',
  'Constructed layer (eras 1509, 1677, today, tinted): crest rampart on the mapped scarp, schematic hall/temple/granary blocks on the mapped footprints. Heights are assumptions with their rule stated.',
];

export default function curate(T, h) {
  // the complex outline, the lower-fort items and everything outside the grid are not the Rajagiri citadel
  h.remove('outline', 'wall-26', 'building-4', 'building-6', 'building-21', 'building-22', 'building-23', 'building-24', 'building-25', 'water-18', 'water-19');
  for (const r of h.all('road')) h.remove(r.id);

  h.byId('marker-1').name = 'Rajagiri Fort · OSM point (position conflicts with the hill-top buildings)';
  h.byId('marker-1').text = 'OpenStreetMap node 2154074908 labelled Rajagiri Fort. It lies about 470 m east-south-east of the mapped hill-top buildings (Audience Hall, Ranganatha Temple), so it is kept as a mapped point only and not used to place anything.';
  h.byId('building-3').name = 'Audience Hall · mapped footprint (OSM way 205434081)';
  h.byId('building-5').name = 'Granary · mapped footprint (OSM way 205434086)';
  h.byId('building-7').name = 'Ranganatha Temple · mapped footprint (OSM way 205434088)';
  h.byId('building-17').name = 'Flag mast · mapped footprint (OSM way 205434127)';
  h.byId('cliff-20').name = 'Scarp line · mapped (OSM way 260907709)';

  const ALL = ['1509', '1677', 'today'];
  const SRC = 'Wikipedia "Gingee Fort" (secondary) and the ASI Chennai Gingee sub-circle monument list';
  const cliff = h.byId('cliff-20').path;
  const bld = (id, src, name, v, note, basis) => ({ id, kind: 'building', poly: h.byId(src).poly, roof: 'flat', replaces: [src], unreachableOk: true, unreachableNote: 'a solid schematic block with no door drawn.', src: h.byId(src).src, ev: 'schematic', conf: 0.15, eras: ALL, name: `${name} · schematic, ${v} m assumed`, basis, h: { v, src: 'inferred', note } });
  T.constructed = [
    { id: 'c-wall-1509', kind: 'wall', path: cliff, unreachableOk: true, unreachableNote: 'a schematic wall on a steep scarp line; parts cannot be reached on foot, view from the slope.', thick: 2.5, merlon: true, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ['1509'], h: { v: 6, src: 'inferred', note: 'no wall height is given for Rajagiri; 6 m assumed as a typical hill-fort curtain' },
      name: 'Citadel wall on the mapped scarp · schematic, 6 m assumed', basis: `${SRC}: the Rajagiri citadel is walled and reached by seven gates, with a summit cut off by a chasm. The wall circuit is not mapped, so the line is drawn along the OSM scarp (cliff) path only, which is a reading, not a survey. The seven gates and the drawbridge are not placed.` },
    { id: 'c-wall-1677', kind: 'wall', path: cliff, unreachableOk: true, unreachableNote: 'a schematic wall on a steep scarp line; parts cannot be reached on foot, view from the slope.', thick: 6, merlon: true, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ['1677', 'today'], h: { v: 6, src: 'inferred', note: 'height unchanged from the 1509 assumption; only the thickness changes' },
      name: 'Citadel wall, Maratha thickening · schematic, 6 m assumed', basis: 'Live History India "Gingee Fort: Troy of the East" (secondary): the Marathas added ramparts about 20 feet thick around the older walls from about 1677. That is fort-wide; applied here to the same assumed scarp line (about 6 m thick).' },
    bld('c-hall', 'building-3', 'Audience Hall', 7, 'no height given; 7 m assumed for a single-storey hall with a raised roof', `${SRC}: an audience hall stands on the Rajagiri hill-top. Footprint is the OSM building; form is a plain block.`),
    bld('c-ranganatha', 'building-7', 'Ranganatha Temple', 9, 'no height given; 9 m assumed for a small shrine with a tower', `${SRC}: a Ranganatha (Ranganathar) temple stands on the Rajagiri summit. Footprint is the OSM building; the real tower form is not drawn.`),
    bld('c-granary', 'building-5', 'Granary', 5, 'no height given; 5 m assumed for a stone store', `${SRC}: Rajagiri hill-top has two granaries. Only one is mapped (west end); the second is not drawn.`),
  ];

  const keep = ['marker-1', 'building-3', 'building-5', 'building-7', 'building-17', 'cliff-20'];
  const note = 'the mapped hill-top feature assumed unchanged; no earlier plan was read';
  carryOver(T, '1509', keep, { note });
  carryOver(T, '1677', keep, { note });

  T.eras = [
    { id: '1509', year: '1509', label: 'Nayak citadel', short: 'Nayak 1509', lens: 'none',
      summary: 'Rajagiri as a walled hill citadel under the Gingee Nayaks (ruled from 1509), reached by seven gates and cut off at the summit by a chasm with a wooden drawbridge.',
      basis: 'Documented layer: the mapped hill-top footprints and scarp carried back (inferred). Constructed layer: written descriptions only.',
      conjecture: 'No plan was read. Wall circuit, heights and block forms are assumed. Not drawn: the seven gates, the drawbridge and chasm, the Kamalakanni Amman temple, the bell and watch towers, the cannon, wells and reservoirs, because no source position is available.',
      sources: [], facts: [`${SRC}: Rajagiri rises about 240 m (800 ft); the summit chasm is about 9 m wide and 18 m deep; the citadel is entered through seven gates.`, 'Wikipedia "Gingee Fort": Gingee Nayaks ruled 1509 to 1649.'] },
    { id: '1677', year: '1677', label: 'Maratha ramparts', short: 'Maratha 1677', lens: 'none',
      summary: 'After Shivaji took Gingee in 1677 the Marathas thickened the ramparts (about 20 ft); they held it until the Mughal siege ended in 1698.',
      basis: 'Documented layer carried back (inferred); constructed wall thickness from a secondary source, fort-wide.',
      conjecture: 'Whether the thickening reached the Rajagiri scarp wall is not stated; applied here by assumption.',
      sources: [], facts: ['Wikipedia "Gingee Fort": Shivaji captured the fort in July 1677; the Mughal siege began 1691 and the fort fell in 1698 (renamed Nusratgadh).'] },
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'The Rajagiri hill as OpenStreetMap maps it now: the Audience Hall, Ranganatha Temple, flag mast, a granary and the scarp line, on Terrarium terrain.',
      basis: 'OSM ways inside the grid; Terrarium DEM. Constructed view: written descriptions only.',
      conjecture: 'Heights unknown on the documented layer. Missing: a plan of the citadel wall, gates and summit buildings; the OSM "Rajagiri Fort" point conflicts with the hill-top buildings; the base outline is the whole complex and was dropped.',
      sources: [], facts: ['ASI Chennai Gingee sub-circle list: Rajagiri hill-top holds two granaries, a magazine, flagstaff, Ranganatha and Kamalakkanniamman temples, a big cannon, treasury and audience hall.', 'Live History India: the fort was declared a protected monument in 1920.'] },
  ];
}
