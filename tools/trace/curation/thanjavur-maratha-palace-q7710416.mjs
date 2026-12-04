// Curation for Thanjavur Maratha Palace (Thanjavur, Tamil Nadu). Evidence: docs/research/thanjavur-maratha-palace-q7710416-pass.md.
// Tier T1 on the documented layer (OSM palace relation, two named mapped buildings, terrain); the constructed layer is drawn from written descriptions only.
import { levelInlandWaters, rectAt } from './_common.mjs';

export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Thanjavur Maratha Palace (Thanjavur, Tamil Nadu). Auto-T1 trace with light curation, tier T1 (outline-only); T2 is blocked on a plan.',
  'Base: data/traces/thanjavur-maratha-palace-q7710416.trace.json (OSM ODbL; Terrarium z15, ~30 m SRTM-derived terrain).',
  'Mapped: palace relation 8341173 (about 80 x 120 m), the "Thanjavur Maratha Palace and Museum" building (way 52060466) and the Saraswati Mahal (way 52060467). The Big Fort wall is not mapped.',
  'Constructed layer (eras 1535, 1684, today; tinted): the two mapped buildings as schematic blocks, and the Arsenal tower, Bell tower, Durbar Hall and Sarjah Madi at assumed positions (no plan found). Heights are assumptions with their rule stated.',
];

const inPoly = (p, q) => { let c = false; for (let i = 0, j = q.length - 1; i < q.length; j = i++) if ((q[i][1] > p[1]) !== (q[j][1] > p[1]) && p[0] < (q[j][0] - q[i][0]) * (p[1] - q[i][1]) / (q[j][1] - q[i][1]) + q[i][0]) c = !c; return c; };

export default function curate(T, h) {
  const O = h.byId('outline');
  O.name = 'Palace precinct · mapped (OSM relation 8341173)';
  const B7 = h.byId('building-7'), B8 = h.byId('building-8');
  if (B7) B7.name = 'Thanjavur Maratha Palace and Museum · mapped footprint (OSM way 52060466)';
  if (B8) B8.name = 'Saraswati Mahal · mapped footprint (OSM way 52060467)';
  try { levelInlandWaters(T, h); } catch (e) { console.error('thanjavur: levelInlandWaters skipped', e.message); }

  const S1 = 'tnarch.gov.in "Thanjavur Palace" and "Monuments - Palace" pages (Tamil Nadu Archaeology Dept)';
  const S2 = 'Wikipedia "Thanjavur Maratha Palace"';
  const S3 = 'eSamskriti "Maratha Palace Thanjavur" and Laure Wanders guide (secondary)';
  const NAY = '1535', MAR = '1684', TODAY = 'today', ALL = [NAY, MAR, TODAY], LATE = [MAR, TODAY];
  const AT = 'Position assumed: no plan or mapped point places it, so it stands at a spot inside the mapped palace precinct chosen only to keep it on the precinct; it is not evidence of where the building is.';
  const solid = { unreachableOk: true, unreachableNote: 'a solid schematic mass with no stair or door drawn; look at it from the courtyard.' };
  if (!inPoly([15, -30], O.poly) || !inPoly([3, -15], O.poly) || !inPoly([-10, 38], O.poly)) throw new Error('assumed positions fall outside the outline');

  T.constructed = [
    { id: 'c-sadar-mahal', kind: 'building', poly: B7.poly, roof: 'flat', merlon: false, ...solid, src: 'osm:way/52060466', ev: 'schematic', conf: 0.2, eras: ALL,
      name: 'Palace and museum block (Sadar Mahal area) · schematic, 12 m assumed', h: { v: 12, src: 'inferred', note: 'no height is given; 12 m is a rule of about three storeys of palace rooms at 4 m' },
      basis: `${S2}; ${S3}: the palace was built for the Nayaks (about 1534-35 per a guide) and extended by the Marathas after 1674; the Sadar Mahal holds the museum. Drawn as one flat block on the mapped OSM footprint; the real courtyards, roofs and storeys are not documented here.` },
    { id: 'c-saraswati-mahal', kind: 'building', poly: B8.poly, roof: 'flat', merlon: false, ...solid, src: 'osm:way/52060467', ev: 'schematic', conf: 0.2, eras: ALL,
      name: 'Saraswati Mahal library · schematic, 9 m assumed', h: { v: 9, src: 'inferred', note: 'no height is given; 9 m assumed as a two-storey hall' },
      basis: `${S2}; ${S3}: the Saraswathi Mahal Library lies in the palace complex and is described as established in the 16th century. A block on its mapped footprint; the date of this building is not documented.` },
    { id: 'c-bell-tower', kind: 'tower', at: [3, -15], r: 5, top: 'chhatri', merlon: false, ...solid, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL,
      name: 'Bell tower (Madanagopala Vilasa Mandiram) · schematic, 35 m assumed', h: { v: 35, src: 'inferred', note: 'seven storeys are stated; no height is, so 7 storeys x 5 m is assumed (it is said to have been taller once)' },
      basis: `${S1}: a seven-storey Nayak-style tower slightly northwest of the Arsenal tower, said to have once been taller, with a clock whose monkey figure struck a gong. ${AT}` },
    { id: 'c-sarjah-madi', kind: 'building', poly: rectAt([150, 40], 28, 14, -80), roof: 'flat', merlon: false, ...solid, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL,
      name: 'Sarjah Madi · schematic, 18 m assumed', h: { v: 18, src: 'inferred', note: 'no height is given; 18 m assumed as a four-storey tiered building (a guide describes balconies growing smaller higher up)' },
      basis: `${S1}; ${S3}: the ground floor of the Sarjah Madi is Nayak, with a part added by Serfoji II (1830) and paintings of 1823-24; a guide says it is best seen from East Main Street. Drawn as a plain block on the east side of the mapped museum footprint, nearest East Main Street; the true spot is not documented.` },
    { id: 'c-durbar-hall', kind: 'building', poly: rectAt([-10, 38], 20, 11, 4), roof: 'gable', merlon: false, src: 'inferred', ev: 'schematic', conf: 0.1, eras: LATE,
      name: 'Maratha Durbar Hall (Lakshmivilasam) · schematic, 9 m assumed', h: { v: 9, src: 'inferred', note: 'no height is given; 9 m assumed for a tall pillared hall under a tiled roof' },
      basis: `${S1}; ${S3}: the Maratha Durbar Hall has octagonal granite pillars and a country-tile roof with a front mandapa; Sahaji is said to have rebuilt it in 1684. ${AT}` },
    { id: 'c-arsenal-tower', kind: 'tower', at: [15, -30], r: 8, top: 'chhatri', merlon: false, ...solid, src: 'inferred', ev: 'schematic', conf: 0.15, eras: [TODAY],
      name: 'Arsenal tower (Indhira mandhiram) · schematic, 58 m', h: { v: 58, src: 'inferred', note: '190 ft (about 58 m) is stated by the Tamil Nadu Archaeology Dept page; the radius is assumed' },
      basis: `${S1}; ${S3}: an eight-storey tower 190 ft high, used for arms and as a watchtower; sources date it to 1855 or say Nayaks built it low and the Marathas raised it. Drawn only in the today era. ${AT}` },
  ];

  T.diffs ||= {};
  const keep = (id) => ({ remove: T.elements.filter((x) => x.id !== 'outline').map((x) => x.id), add: [],
    modify: { outline: { ev: 'inferred', conf: 0.3, name: 'Palace precinct · carried back, inferred', note: `the present mapped precinct assumed unchanged since ${id}; no earlier plan was found` } } });
  T.diffs[NAY] = keep(NAY); T.diffs[MAR] = keep(MAR);

  T.eras = [
    { id: NAY, year: '1535', label: 'Nayak palace', short: 'Nayak c.1535', lens: 'none',
      summary: 'The palace of the Thanjavur Nayaks, said to be built in 1534-35 (a guide) inside what became the Big Fort: the palace block, the bell tower and the ground floor of the Sarjah Madi.',
      basis: 'Documented layer: only the mapped precinct, carried back (inferred). Constructed layer: written descriptions only.',
      conjecture: 'No plan, survey or early view was read. Positions of the bell tower and Sarjah Madi are assumed. Not drawn: the first Nayak durbar hall, courtyards, the Big Fort wall (built by Vijayaraghava, 1633-74), the Arsenal tower (its Nayak form is disputed) and the tunnel story.',
      sources: [], facts: [`${S3}: built 1534-35 for the Nayaks; Sevappa Nayak is said to have taken Thanjavur in 1532.`, `${S1}: the bell tower is Nayak-style (Gingee Nayaks); the Big Fort was built by Vijayaraghava Nayakkar (1633-74).`] },
    { id: MAR, year: '1684', label: 'Maratha palace', short: 'Maratha 1684', lens: 'none',
      summary: 'After Venkoji took Thanjavur in 1674 the Bhonsle (Maratha) kings extended the palace; Sahaji is said to have rebuilt the Durbar Hall in 1684.',
      basis: 'Documented layer: only the mapped precinct, carried back (inferred). Constructed layer: written descriptions only.',
      conjecture: 'Which parts the Marathas added are not mapped; later additions (Serfoji II 1830 on the Sarjah Madi, the library collections) and the Arsenal tower are not drawn here.',
      sources: [], facts: [`${S3}: the Marathas captured the palace in 1674 (Venkoji) and extended it; Sahaji rebuilt the Durbar Hall in 1684.`] },
    { id: TODAY, year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'The palace as OpenStreetMap maps it now, with the Saraswati Mahal and the palace-and-museum footprint; the constructed view adds the Arsenal tower, bell tower, Durbar Hall and Sarjah Madi.',
      basis: 'OSM relation and ways inside the window; Terrarium DEM. Constructed view: written descriptions only.',
      conjecture: 'Heights are unknown (kerb-high) on the documented layer. Missing: a plan placing the towers and halls, building heights, the Big Fort wall and gates.',
      sources: [], facts: [`${S2}: the Bhonsles ruled from 1674 to 1855; Shivaji II died in 1855 and the East India Company took the state properties, though the family kept the palace.`, `${S1}: the Arsenal tower is 190 ft (about 58 m) high.`] },
  ];
}
