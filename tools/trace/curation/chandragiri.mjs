// Curation for Chandragiri Fort (Tirupati district, Andhra Pradesh). Evidence: docs/research/chandragiri-pass.md.
// NOT the Kerala fort (chandragiri-fort-q3520635).
// The base trace is centred on the Raja Mahal (OSM way 1066683872, about 50 x 17 m) and its grid reaches only +-200 m, so it holds the palace
// area and the hill slope but NOT the fort circuit: the only mapped wall (OSM way 1066689361, ~1.2 km long) lies 175-350 m south-west/south and is dropped.
// Tier T1 (mapped palace outline, a fort marker, roads, two unnamed mapped buildings, terrain). The constructed layer draws only the Raja Mahal.
// Re-centred trace needed: centre about 13.5802 N, 79.3043 E (about 250 m south, 50 m west of the current origin), radius about 700 m.
export const TIER = 'T1';
export const STATUS = 'needs-recentre';
export const HEADER = [
  'Chandragiri Fort (Tirupati district), Andhra Pradesh. Auto-T1 trace with light curation, tier T1; the base trace is too small for the fort.',
  'Base: data/traces/chandragiri.trace.json (OSM ODbL; Terrarium z15, ~30 m SRTM-derived terrain). Grid +-200 m around the Raja Mahal outline (OSM way 1066683872).',
  'The mapped wall (OSM way 1066689361) and the fort circuit lie outside the grid and are not drawn; a re-centred trace (about 13.5802 N, 79.3043 E, radius about 700 m) is needed.',
  'Constructed layer (eras 1639 and today, tinted): the Raja Mahal as a schematic three-storey block on its mapped outline. Nothing else is drawn: no source here gives a gate, wall or Rani Mahal position.',
];

const GRID = [-195, -195, 195, 195];
const inGrid = (p) => p[0] > GRID[0] && p[0] < GRID[2] && p[1] > GRID[1] && p[1] < GRID[3];
const clipRuns = (path) => { const runs = []; let cur = []; for (const p of path) { if (inGrid(p)) cur.push(p); else { if (cur.length > 1) runs.push(cur); cur = []; } } if (cur.length > 1) runs.push(cur); return runs; };

export default function curate(T, h) {
  const O = h.byId('outline');
  O.name = 'Raja Mahal · mapped outline (OSM way 1066683872)';
  O.note = 'The mapped footprint of the palace (tagged historic=castle, castle_type=palace). It is the palace, not the fort circuit.';
  const M = h.byId('marker-1'); M.name = 'Chandragiri Fort · mapped point (OSM node 243711625)';
  {
    for (const e of [...T.elements]) {
      if (e.id === 'outline' || e.kind === 'marker') continue;
      if (e.path) {
        if (e.path.every(inGrid)) continue;
        const runs = clipRuns(e.path);
        if (!runs.length) { h.remove(e.id); continue; }
        e.path = runs.sort((a, b) => b.length - a.length)[0];
        e.note = `${e.note ? e.note + ' ' : ''}Clipped to the terrain grid.`;
      } else if (e.poly && !e.poly.every(inGrid)) h.remove(e.id);
    }
  }
  const ALL = ['1639', 'today'];
  const SRC = 'Wikipedia "Chandragiri Fort, Andhra Pradesh", Live History India "Chandragiri: The Last Capital of the Vijayanagara Empire" and The News Minute photo essay (secondary)';
  T.constructed = [
    { id: 'c-raja-mahal', kind: 'building', poly: O.poly, roof: 'flat', arches: true, merlon: true, unreachableOk: true, unreachableNote: 'a solid schematic block with no door or stair drawn; look at it from outside.',
      src: 'osm:way/1066683872', ev: 'schematic', conf: 0.2, eras: ALL,
      h: { v: 12, src: 'inferred', note: 'three storeys (written sources) at an assumed 4 m each; no height was read' },
      name: 'Raja Mahal · schematic, 12 m assumed',
      basis: `${SRC}: the Raja Mahal is a three-storeyed stone, brick and lime-mortar palace with a central durbar hall, mixing Hindu and Islamic forms, crowned by Dravidian-style towers; now an ASI museum. The footprint is the OSM palace outline; the towers, hall and storey heights are not drawn.` },
  ];
  T.diffs ||= {};
  T.diffs['1639'] = { remove: T.elements.filter((x) => x.id !== 'outline').map((x) => x.id), add: [], modify: { outline: { ev: 'inferred', conf: 0.3, name: 'Raja Mahal outline · carried back, inferred', note: 'the present mapped footprint assumed unchanged since 1639; no earlier plan was found' } } };
  T.eras = [
    { id: '1639', year: '1639', label: 'Vijayanagara capital, Fort St George grant', short: 'Grant 1639', lens: 'none',
      summary: 'Chandragiri as the last seat of the Vijayanagara kings: the Raja Mahal palace, where the 1639 land grant for Fort St George is said to have been signed.',
      basis: 'Documented layer: only the mapped palace outline, carried back (inferred). Constructed layer: written descriptions of the Raja Mahal only.',
      conjecture: 'No plan, survey or early view was read. Not drawn: the fort walls and moat, the two gateways (about 1 km apart), the lower and upper fort, the Rani Mahal, the eight temples and the reservoir, because none has a position in this trace (the grid covers only about 400 m around the palace) or in a source read. The Raja Mahal height and form are assumptions.',
      sources: [], facts: [`${SRC}: the capital moved to Chandragiri after Golconda attacks on Penukonda; in 1639 Sriranga Raya signed the land grant for Fort St George here (Durbar Hall per Live History India); the fort passed to Golconda in 1646.`] },
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'The palace area as OpenStreetMap maps it now, on Terrarium terrain: the Raja Mahal outline, the fort marker, roads and two unnamed buildings.',
      basis: 'OSM ways and nodes inside the +-200 m window; Terrarium DEM. Constructed view: written descriptions only.',
      conjecture: 'Heights are unknown (kerb-high) on the documented layer. Missing: a re-centred trace holding the mapped wall and fort circuit; a plan with gates, Rani Mahal and temples.',
      sources: [], facts: [`${SRC}: the Raja Mahal and Rani Mahal now house ASI museums; eight temples and other ruins lie within the fort.`] },
  ];
}
