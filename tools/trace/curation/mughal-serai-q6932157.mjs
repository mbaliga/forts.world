// Curation for the Mughal Serai (Doraha Sarai), Doraha, Ludhiana district, Punjab. Evidence: docs/research/mughal-serai-q6932157-pass.md.
// Tier T1 on the documented layer (OSM outline, one mapped building, terrain); a labelled constructed layer is drawn from written descriptions only.
// The outline is OSM relation 9033142 (historic=monument, name "Doraha Sarai", about 173 x 170 m). It is a site boundary, not a surveyed wall.
import { bastionRing, gateTowers, rectAt } from './_common.mjs';

export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Mughal Serai (Doraha Sarai), Doraha, Punjab. Auto-T1 trace with light curation, tier T1 (outline-only); T2 is blocked on a plan.',
  'Base: data/traces/mughal-serai-q6932157.trace.json (OSM ODbL; Terrarium z15, ~30 m SRTM-derived terrain).',
  'The outline is OSM relation 9033142 (about 173 x 170 m, with a small projection mid-way on the north and south sides). One mapped building (way unnamed) is kept. The mapped pond straddling the west edge of the terrain grid is dropped.',
  'Constructed layer (eras c.1610 and today, tinted): enclosing wall on the mapped outline, four corner towers, two double-storey gateways on the mapped north and south projections, four ranges of cells inside the wall. Heights are assumptions with their rule stated.',
];

export default function curate(T, h) {
  const O = h.byId('outline');
  O.name = 'Sarai outline · mapped (OSM relation 9033142, "Doraha Sarai")';
  // the mapped pond runs from x=-147 to -406 m, beyond the +-237 m terrain grid, so it would hang in the air: dropped
  h.remove('water-8');

  const SRC = 'Wikipedia "Mughal Serai, Doraha", The Tribune (Aug 2025) and the Vmis Mughal Sarai Doraha page (secondary)';
  const ALL = ['1611', 'today'];
  const P = O.poly;
  // mapped projections at the middle of the south and north sides (the outline steps out about 1.4 m over 21 m): the gateways
  const GS = [1, -86.3], GN = [0, 86.4];
  const wallPath = [...P, P[0]];
  const IN = 3; // cell ranges start 3 m inside the wall line
  const xs = P.map((p) => p[0]), ys = P.map((p) => p[1]);
  const x0 = Math.min(...xs) + IN, x1 = Math.max(...xs) - IN, y0 = -84 + IN - 1, y1 = 84 - IN + 1, D = 7, GAP = 14; // GAP: open passage at each gate
  const range = (id, name, a, b, c, d, n) => ({ id, kind: 'building', poly: [[a, b], [c, b], [c, d], [a, d]], roof: 'flat', merlon: false, unreachableOk: true, unreachableNote: 'a solid schematic range of cells with no doors or stairs drawn; look at it from the courtyard.', src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL, name: `${name} · schematic, 4.5 m assumed`, h: { v: 4.5, src: 'inferred', note: 'no height is given; one storey of vaulted cells and veranda assumed at 4.5 m (a single-storey range, below the two-storey gateways)' }, basis: `${SRC}: rooms and verandas on all sides of a central courtyard (about 20 rooms on the north and south sides, about 30 on the east and west per Wikipedia, which flags the count as unclear). The range is a continuous 7 m strip, not a count of cells.` });

  T.constructed = [
    { id: 'c-wall', kind: 'wall', path: P, closed: true, thick: 3, merlon: false, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL, h: { v: 7, src: 'inferred', note: 'no wall height is given; 7 m assumed, above the 4.5 m cell ranges it backs and below the two-storey gateways' },
      name: 'Enclosing wall on the mapped outline · schematic, 7 m assumed', basis: `${SRC}: a roughly square caravanserai with walls about 168 m long, rooms on all sides, corner towers and two gateways. The wall is drawn on the OSM outline, which is a site boundary and not a survey.` },
    ...[[P[0], 1, 1], [P[5], -1, 1], [P[6], -1, -1], [P[11], 1, -1]].map(([c, sx, sy], i) => ({ id: `c-corner-${i + 1}`, kind: 'bastion', at: [+(c[0] + sx * 3).toFixed(1), +(c[1] + sy * 3).toFixed(1)], r: 5, merlon: true, src: 'inferred', ev: 'schematic', conf: 0.15, eras: ALL, name: `Corner tower ${i + 1} · schematic, 9 m assumed`, h: { v: 9, src: 'inferred', note: 'no height is given; 9 m assumed, a little above the 7 m wall' },
      basis: `${SRC}: octagonal defence towers at the corners (Tribune), corner bastions (Vmis). Drawn as round towers on the four mapped outline corners because the bastion element has no octagonal form.` })),
    { id: 'c-gate-s', kind: 'gate', wall: 'c-wall', at: GS, w: 5, src: 'inferred', ev: 'schematic', conf: 0.2, eras: ALL, name: 'South gateway (painted flora and fauna) · schematic opening', basis: `${SRC}: a gateway at the middle of the south side, with painted plants and animals; two-storey. Placed at the mapped projection in the south side of the OSM outline. Its passage width is assumed.` },
    { id: 'c-gate-n', kind: 'gate', wall: 'c-wall', at: GN, w: 5, src: 'inferred', ev: 'schematic', conf: 0.2, eras: ALL, name: 'North gateway (floral tile panels, Lahori Darwaza) · schematic opening', basis: `${SRC}: a gateway at the middle of the north side with floral decoration, glazed tiles and jali panels (the Vmis page names the northern gateway Lahori Darwaza). Placed at the mapped projection in the north side of the OSM outline. Its passage width is assumed.` },
    ...[[GS, 's'], [GN, 'n']].flatMap(([g, k]) => gateTowers({ wallPath, gateAt: g, id: `c-gtower-${k}`, r: 4, h: 11, hNote: 'two-storey gateway assumed at 11 m (about two 4.5 m storeys plus parapet), above the 7 m wall', gap: 8.5, eras: ALL,
      basis: `${SRC}: two double-storeyed gateways. Drawn as a pair of towers flanking each gate opening at the mapped projection, since the gateway block has no plan; its form and depth are not documented.` })),
    range('c-range-w', 'West cell range', x0, y0, x0 + D, y1),
    range('c-range-e', 'East cell range', x1 - D, y0, x1, y1),
    range('c-range-s-a', 'South cell range (west part)', x0 + D, y0, GS[0] - GAP / 2, y0 + D),
    range('c-range-s-b', 'South cell range (east part)', GS[0] + GAP / 2, y0, x1 - D, y0 + D),
    range('c-range-n-a', 'North cell range (west part)', x0 + D, y1 - D, GN[0] - GAP / 2, y1),
    range('c-range-n-b', 'North cell range (east part)', GN[0] + GAP / 2, y1 - D, x1 - D, y1),
  ];

  // c.1610: the documented layer is only the mapped outline (carried back); everything else is the constructed layer
  T.diffs ||= {};
  T.diffs['1611'] = { remove: T.elements.filter((x) => x.id !== 'outline').map((x) => x.id), add: [], modify: { outline: { ev: 'inferred', conf: 0.3, name: 'Sarai outline · carried back, inferred', note: 'the present mapped outline assumed unchanged since the sarai was built; no earlier plan was found' } } };

  T.eras = [
    { id: '1611', year: 'c. 1606-1620', label: "Jahangir-era sarai", short: 'c.1610', lens: 'none',
      summary: 'A roughly square Mughal caravanserai on the Grand Trunk Road, walls about 168 m long, rooms and verandas round a central courtyard, octagonal corner towers and two double-storey gateways, north and south.',
      basis: 'Documented layer: only the mapped outline, carried back (inferred). Constructed layer: written descriptions only.',
      conjecture: 'No plan, survey or early view was read. Wall height, tower and gateway heights, cell count and depth are assumptions. The date and builder are disputed between sources (Jahangir, c. 1606-1620, in Wikipedia and Vmis; 1667 under Aurangzeb, credited to Lashkari Khan, in The Tribune, which seems to blend this sarai with Serai Lashkari Khan). Not drawn: the mosque on the west side, the hammam in the east, the courtyard well and the mullah\'s house, because no source gives a position.',
      sources: [], facts: ['Wikipedia "Mughal Serai, Doraha": built by Jahangir; roughly square, with gateways at the middle of the north and south sides; ruined mosque on the west; possible hammam in the east.', 'The Tribune (Aug 2025): walls about 168 m long forming a square; octagonal corner towers; two double-storeyed gateways; a well in the courtyard.'] },
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'The site as OpenStreetMap maps it now on Terrarium terrain: the outline of the Doraha Sarai with one mapped building. Partly ruined, protected by the Punjab Department of Cultural Affairs, Archaeology and Museums and under conservation.',
      basis: 'OSM relation and building inside the window; Terrarium DEM. Constructed view: written descriptions only.',
      conjecture: 'Heights are unknown (kerb-high) on the documented layer. Missing: a plan or survey with the wall, gateways, corner towers and cell ranges; which parts survive; the identity of the one mapped building.',
      sources: [], facts: ['The Tribune (Aug 2025): the Punjab Department of Tourism and Cultural Affairs is conserving the sarai (visitor paths, lighting, signage, protective roofing).'] },
  ];
}
