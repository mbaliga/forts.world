// Curation for Visapur Fort (near Malavli, Pune district), Maharashtra. Evidence: docs/research/visapur-fort-q14238582-pass.md.
// Tier T1 on the documented layer (OSM wall circuit clipped to the terrain grid, a mapped ruin, reservoirs, paths, terrain); a labelled constructed layer is drawn from written descriptions only.
// The base trace is centred on a 30 x 12 m ruin (OSM way 42790718); the fort wall (OSM way 42790050) is a ~2.5 km circuit that lies mostly OUTSIDE the +-200 m terrain grid. Only the three runs inside the grid are kept.
import { carryOver, bastionRing, gateTowers } from './_common.mjs';

export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Visapur Fort (near Malavli, Pune district), Maharashtra. Auto-T1 trace with light curation, tier T1; T2 is blocked on a plan.',
  'Base: data/traces/visapur-fort-q14238582.trace.json (OSM ODbL; Terrarium z15, ~30 m SRTM-derived terrain, so scarps are smoothed).',
  'The terrain grid is only +-200 m about a mapped 30 x 12 m ruin; the mapped fort wall (OSM way 42790050, ~2.5 km circuit) is mostly outside it. Three wall runs inside the grid are kept, the rest is dropped. A wider (about 1.5 km radius) re-centred trace on the plateau is needed to draw the whole fort.',
  'Constructed layer (eras 1720, 1818, today; tinted): rampart on the mapped wall runs, semicircular bastions on the western run, one gate where a mapped path crosses the southern run. Heights are assumptions with their rule stated.',
];

const GR = 195; // terrain grid is +-200
const inGrid = (p) => Math.abs(p[0]) < GR && Math.abs(p[1]) < GR;
const clipRuns = (path) => { const runs = []; let cur = []; for (const p of path) { if (inGrid(p)) cur.push(p); else { if (cur.length > 1) runs.push(cur); cur = []; } } if (cur.length > 1) runs.push(cur); return runs; };

export default function curate(T, h) {
  const O = h.byId('outline');
  O.name = 'Ruin · mapped (OSM way 42790718, historic=ruins, unnamed)';
  O.note = 'A 30 x 12 m mapped ruin at the origin of the trace. OSM does not say which building it is; it is not identified with the Peshwa\'s palace or the sadar.';
  h.byId('marker-1').name = 'Visapur Fort · mapped point (OSM node 9197072318)';

  // wall: keep only the runs inside the grid, one element per run
  const W = h.byId('wall-4');
  const runs = clipRuns(W.path);
  h.remove('wall-4');
  const wallIds = runs.map((r, i) => {
    const id = `wall-4${'abc'[i]}`;
    h.add({ id, kind: 'wall', path: r, closed: false, src: 'osm:way/42790050', ev: 'mapped', conf: 0.8, name: `Fort wall run ${'ABC'[i]} · mapped (OSM way 42790050, clipped to terrain grid)`, note: 'Part of a much longer mapped wall circuit; the rest lies outside the terrain grid and is dropped. No height is mapped.' });
    return id;
  });
  // everything else outside the grid is dropped (roads are clipped to their longest in-grid run)
  for (const e of [...T.elements]) {
    if (e.kind === 'road' && e.path && !e.path.every(inGrid)) {
      const rs = clipRuns(e.path);
      if (!rs.length) { h.remove(e.id); continue; }
      e.path = rs.sort((a, b) => b.length - a.length)[0]; e.note = `${e.note ? e.note + ' ' : ''}Clipped to the terrain grid.`;
    }
    if (e.poly && e.kind !== 'outline' && !e.poly.every(inGrid)) h.remove(e.id);
  }

  const ALL = ['1720', '1818', 'today'], PRE = ['1720', '1818'];
  const SRC = 'Wikipedia "Visapur Fort" and durgbharari.in "Visapur" (secondary)';
  const runB = runs.reduce((a, b) => (b.length > a.length ? b : a));
  const runA = runs.find((r) => r[0][1] < -150); // the southern run
  // gate: where the mapped path (OSM way 1395123182 / road-10 and road-11) crosses the southern wall run
  const GATE = [117.7, -191.3];
  T.constructed = [
    ...runs.map((r, i) => ({ id: `c-wall-${'abc'[i]}`, kind: 'wall', path: r, closed: false, thick: 3, merlon: true, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL,
      h: { v: 4, src: 'inferred', note: 'no height is given; the wall is described as high with towers on the west face but only a dry-stone parapet where the plateau ends in a cliff, so 4 m is an assumed mean' },
      name: `Rampart on mapped wall run ${'ABC'[i]} · schematic, 4 m assumed`,
      basis: `${SRC}: winding stone wall about 3 feet thick on moderate slopes, a dry-stone parapet at the cliff edge, towers and semicircular bastions on the west face. Drawn on the mapped OSM wall line; thickness and height are assumptions.` })),
    ...bastionRing({ path: runB, closed: false, spacing: 45, r: 5, h: 6, hNote: 'assumed a little above the 4 m rampart', eras: ALL,
      basis: `${SRC}: the western wall (about 1 km, running from the north gate to the Gaimukh pass) has semicircular bastions with loopholes and walkways, and towers. Spacing and count are a regular guess on the one mapped western run; no individual bastion position is documented.` }),
    { id: 'c-gate-south', kind: 'gate', wall: 'c-wall-a', at: GATE, w: 4, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL,
      name: 'South gate (Konkan Gate) · schematic opening', basis: `durgbharari.in "Visapur": a Konkan Gate in the south and a Delhi Gate in the north, both wrecked by British guns in 1818. A 4 m opening is cut where the mapped path (OSM way 1395123182) from the south meets the mapped wall; that this path is the Konkan approach is an inference, and Wikipedia calls the destroyed gateways north (Konkan) and south (Deccan).` },
    ...gateTowers({ wallPath: runA, gateAt: GATE, id: 'c-gtower', r: 4, h: 7, hNote: 'assumed slightly above the 6 m bastions; written sources only say two massive bastions flank the central gate', gap: 7, eras: PRE,
      basis: `${SRC}: two massive bastions flank the (ruined) gate; the gateways were blown up by the British after 1818, so the towers are drawn in the 1720 and 1818 eras only.` }),
  ];

  T.diffs ||= {};
  carryOver(T, '1720', wallIds, { note: 'the mapped wall line assumed unchanged since the 1713-1720 building; no earlier plan was found' });
  carryOver(T, '1818', wallIds, { note: 'the mapped wall line assumed unchanged in 1818; no plan or view was found' });

  T.eras = [
    { id: '1720', year: '1720', label: 'Peshwa fort', short: 'Peshwa 1720', lens: 'none',
      summary: 'The fort as Balaji Vishwanath, first Peshwa, had it built in 1713-1720 on the plateau shared with Lohagad: a winding stone wall with bastions and towers, and north and south gateways.',
      basis: 'Documented layer: only the mapped wall runs inside the grid, carried back (inferred). Constructed layer: written descriptions only.',
      conjecture: 'Not drawn: the north (Delhi) gate (outside the grid), the central citadel on two hillocks, the Peshwa\'s palace, sadar, cisterns, caves, tanks, temples and Hanuman carvings, because none has a source position in the grid. The other 2 km of wall lie outside the terrain grid. Wall and bastion heights and counts are assumptions.',
      sources: [], facts: [`${SRC}: built 1713-1720 by Balaji Vishwanath (Wikipedia); a western wall about 1 km long with semicircular bastions (durgbharari.in).`] },
    { id: '1818', year: '1818', label: 'British capture', short: 'British 1818', lens: 'none',
      summary: 'On 4 March 1818 British troops took Visapur and used its height to bombard Lohagad; afterwards the gateways were blown up.',
      basis: 'Documented layer: mapped wall carried back (inferred). Constructed layer as 1720, gates still standing at the capture.',
      conjecture: 'No plan or view of the siege was found; the state of the wall in 1818 is assumed the same as 1720. Siege works and the garrison are not drawn.',
      sources: [], facts: [`${SRC}: attacked and occupied 4 March 1818; the British force included about 380 Europeans and 800 Indian soldiers with siege artillery (ancient-history-sites.com).`] },
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'The ruined fort as OpenStreetMap maps it: parts of the wall circuit, a mapped ruin, reservoirs and trails on Terrarium terrain. The gateways were destroyed in 1818.',
      basis: 'OSM ways inside the +-200 m window; Terrarium DEM. Constructed view: written descriptions only; gate towers removed (destroyed 1818).',
      conjecture: 'Heights are unknown (kerb-high) on the documented layer. Missing: a plan, and a wider terrain trace covering the whole plateau and wall circuit.',
      sources: [], facts: [`${SRC}: the site is a ruin owned by the Government of India; remains include cisterns, caves, a Peshwa palace ruin, Hanuman carvings and an iron gun near the north wall.`] },
  ];
}
