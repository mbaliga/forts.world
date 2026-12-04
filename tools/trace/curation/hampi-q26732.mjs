// Curation for Hampi / Vijayanagara (Karnataka), UNESCO "Group of Monuments at Hampi". Evidence: docs/research/hampi-q26732-pass.md.
// Tier T1 on the documented layer. The trace window is only 900 x 900 m of a core of about 25 km2 (and a fortified area of about 650 km2),
// so the constructed layer covers only the Achyutaraya temple precinct and the Veerabhadra / Durga shrines that OSM maps inside the terrain grid.
import { levelInlandWaters, carryOver } from './_common.mjs';

export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Hampi / Vijayanagara (Karnataka). Auto-T1 trace with light curation, tier T1; T2 is blocked on a registrable plan.',
  'Base: data/traces/hampi-q26732.trace.json (OSM ODbL; Terrarium z15, ~30 m SRTM-derived terrain, 900 x 900 m window).',
  'The 5 km-wide World Heritage boundary polygon (OSM way 823174016) lies beyond the terrain grid and is dropped. Mapped inside the grid: the Achyutaraya temple precinct (wall, two enclosures, gates, shrines), the Veerabhadra and Durga shrines, the Hanuman shrine, Sule Bazaar and Krishna Bazaar roads, the Tungabhadra channel.',
  'Constructed layer (era 1534 and today, tinted): the Achyutaraya precinct and the two shrines on their mapped footprints. No fortification line, gate or palace falls inside the grid. The 1820 Mackenzie map was read but not registered (see research note).',
];

export default function curate(T, h) {
  // elements that hang outside the 900 m terrain grid: the heritage-boundary outline and area zones that straddle its edge
  const drop = ['outline', 'zone-29', 'zone-30', 'zone-61', 'zone-74', 'zone-75', 'zone-76', 'zone-77', 'zone-78'].filter((id) => T.elements.some((e) => e.id === id));
  h.remove(...drop);
  try { levelInlandWaters(T, h); } catch (e) { console.error('hampi: levelInlandWaters skipped', e.message); }
  h.byId('wall-6').name = 'Achyutaraya precinct wall · mapped (OSM way 84305638)';
  h.byId('marker-1').name = 'Hanuman shrine · mapped (OSM node 1148814803)';

  const ALL = ['1534', 'today'];
  const SRC = 'karnataka.com "Achyuta Raya Temple, Hampi" and incredibleindia.gov.in "Achyutaraya Temple" (secondary tourism pages)';
  const bp = (id) => h.byId(id).poly;
  const rep = (id) => ({ replaces: [id], stands_for: id });
  const base = { src: 'osm:way', ev: 'schematic', conf: 0.2, eras: ALL };
  const bld = (id, oid, name, hv, note, basis, extra = {}) => ({ ...base, src: h.byId(oid).src, id, kind: 'building', poly: bp(oid), roof: 'flat', ...rep(oid), name: `${name} · schematic, ${hv} m assumed`, basis, h: { v: hv, src: 'inferred', note }, ...extra });
  const SOLID = { unreachableOk: true, unreachableNote: 'a solid schematic mass with no door or stair drawn; look at it from the courtyard.' };

  T.constructed = [
    { ...base, src: h.byId('building-9').src, id: 'c-enclosure-outer', kind: 'wall', path: bp('building-9'), closed: true, thick: 2.5, merlon: false, stands_for: 'building-9',
      name: 'Outer enclosure wall of the Achyutaraya temple · schematic, 4 m assumed', h: { v: 4, src: 'inferred', note: 'no height is given; 4 m assumed as a single-storey verandah wall' },
      basis: `${SRC}: the main shrine sits at the centre of two rectangular concentric enclosures whose walls have pillared verandas on the inside. The line follows the mapped OSM building ring (way 258248654 region, way for the outer court), a reading of the map, not a survey.` },
    { ...base, src: h.byId('building-11').src, id: 'c-enclosure-inner', kind: 'wall', path: bp('building-11'), closed: true, thick: 2.5, merlon: false, stands_for: 'building-11',
      name: 'Inner enclosure wall of the Achyutaraya temple · schematic, 4 m assumed', h: { v: 4, src: 'inferred', note: 'no height is given; 4 m assumed as a single-storey verandah wall' },
      basis: `${SRC}: the second, inner of two concentric rectangular enclosures with pillared verandas (inner courtyard holding a small Garuda shrine). Drawn on the mapped inner ring.` },
    bld('c-gopura', 'building-65', 'Inner gopura of the Achyutaraya temple', 14, 'assumed about a quarter of the c. 50 m Virupaksha eastern tower (incredibleindia.gov.in); no height is given for this gopura',
      `${SRC}: gopurams (two large, facing north) are named, no form or height. Footprint is the OSM building tagged "Gopura"; a plain flat-topped block stands for the stone base and tower.`, SOLID),
    bld('c-main-gate', 'building-33', 'Achyutaraya Temple main gate', 12, 'assumed lower than the inner gopura; no height is given',
      `${SRC}: two large gopurams face north. The footprint is the OSM building "Achyutaraya Temple Main Gate"; which gopuram it is, and its form, are not documented.`, { ...SOLID, arches: true }),
    bld('c-east-gate', 'building-67', 'East side gate of the Achyutaraya precinct', 7, 'assumed a modest gate block; no height is given',
      `OSM names this footprint "East Side Gate". ${SRC} give no description of an east gate, so only the mapped footprint is raised.`, { ...SOLID, conf: 0.15 }),
    bld('c-main-temple', 'building-10', 'Achyutaraya temple (Tiruvengalanatha) shrine and halls', 9, 'assumed a granite shrine and mandapa block, about two storeys; no height is given',
      `${SRC}: Tiruvengalanatha temple of 1534 built in granite, with garbhagriha, sukanasi, maha mantapa, ranga mantapa and kalyana mantapa, plus a hundred-pillared hall. The single mapped footprint stands for them all; the interior plan is not drawn.`, { ...SOLID, arches: true }),
    bld('c-garuda', 'building-72', 'Garuda shrine', 5, 'assumed a small one-storey shrine; no height is given',
      `${SRC}: a small shrine in the inner courtyard once held a Garuda image. Footprint is the OSM "Garuda Shrine".`, SOLID),
    bld('c-ceremonial', 'building-32', 'Ceremonial hall at the precinct entrance', 5, 'assumed a pillared hall about one storey; no height is given',
      `OSM names this footprint "Ceremonial Hall"; ${SRC} describe a hundred-pillared hall but do not say it is this one, so only the mapped footprint is raised.`, { ...SOLID, conf: 0.15, arches: true }),
    bld('c-veerabhadra', 'building-90', 'Veerabhadra temple', 8, 'assumed a granite temple block about two storeys; no height is given and no source describing it was read',
      'OSM maps a temple footprint named "Veerabhadra Temple"; no written description of it was read in this pass, so only the mapped footprint is raised at an assumed height.', { ...SOLID, conf: 0.15, eras: ['today'], replaces: undefined, stands_for: undefined }),
    bld('c-durga', 'building-37', 'Durga shrine', 4, 'assumed a small one-storey shrine; no height is given and no source describing it was read',
      'OSM maps a small shrine footprint named "Durga Shrine"; no written description was read, so only the mapped footprint is raised at an assumed height.', { ...SOLID, conf: 0.15, eras: ['today'], replaces: undefined, stands_for: undefined }),
  ];

  // 1534: the Achyutaraya precinct is carried back (built 1534); everything else mapped is dropped
  const keep = ['wall-6', 'building-9', 'building-10', 'building-11', 'building-32', 'building-33', 'building-65', 'building-66', 'building-67', 'building-72', 'road-24'].filter((id) => T.elements.some((e) => e.id === id));
  T.diffs ||= {};
  carryOver(T, '1534', keep, { note: 'the present mapped precinct is assumed unchanged since the temple was built in 1534; no earlier plan was found' });

  T.eras = [
    { id: '1534', year: '1534', label: 'Achyutaraya temple built', short: 'Temple 1534', lens: 'none',
      summary: 'The Achyutaraya (Tiruvengalanatha) temple precinct in the year secondary sources give for its building: two concentric enclosures, gopurams and a granite shrine at the end of the bazaar street.',
      basis: 'Documented layer: the mapped precinct lines carried back (inferred). Constructed layer: written descriptions only.',
      conjecture: 'Only the temple precinct is drawn. The seven lines of fortification, the royal-centre palaces and the other sacred-centre temples lie outside this 900 m grid or have no mapped footprint here, so none is drawn. Gopura forms, heights and the hundred-pillared hall are not drawn: no measured drawing was read.',
      sources: [], facts: [`${SRC}: built 1534 by Achyuta Deva Raya, who came to power in 1529; first called the Tiruvengalanatha temple; the tourism page gives a conflicting 14th-century date in its summary, so 1534 is treated as unverified.`, 'Wikipedia "Medieval city of Vijayanagara": capital founded on the Tungabhadra early in the 14th century.'] },
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'The site as OpenStreetMap maps it now on Terrarium terrain: the Achyutaraya precinct with its gates and shrines, Veerabhadra and Durga shrines, the Hanuman shrine, the bazaar roads and the river.',
      basis: 'OSM ways and nodes inside the 900 m window; Terrarium DEM.',
      conjecture: 'Heights are unknown (kerb-high) on the documented layer. Missing: a registrable plan, the fortification lines and royal-centre buildings (outside this window), measured heights of the gopurams.',
      sources: [], facts: ['Penn Museum (Vijayanagara Research Project): city destroyed in 1565; UNESCO World Heritage site since 1986.', `${SRC}: the outer walkways of the enclosures are decaying and collapsing.`] },
  ];
}
