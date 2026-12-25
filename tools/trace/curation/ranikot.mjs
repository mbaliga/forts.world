// Curation for Ranikot Fort (the "Great Wall of Sindh"), Jamshoro district, Sindh. Evidence: docs/research/ranikot-pass.md.
// Tier T1 on the documented layer: the base trace covers only an 800 m half-width window around the OSM Sann Gate node (the ledger point), i.e. a sliver
// of a wall circuit that the sources put at 12 to 35 km. Inside the window: the Sann Gate marker, two mapped wall fragments, the Mohan Nai stream, roads.
// The constructed layer is a plain rampart on those two mapped wall lines with a cut at Sann Gate. Nothing else has a position in any source read.
import { carryOver } from './_common.mjs';

export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Ranikot Fort ("Great Wall of Sindh"), near Sann, Jamshoro district, Sindh. Auto-T1 trace with light curation, tier T1 (partial window); T2 is blocked on a plan or survey.',
  'Base: data/traces/ranikot.trace.json (OSM ODbL; Terrarium z15, ~30 m SRTM-derived terrain). The terrain grid is only 1.6 x 1.6 km around the Sann Gate node: the fort wall is tens of km long, so only the Sann Gate sector is drawn and everything else is outside the scene.',
  'Mapped here: the Sann Gate node (OSM 1454871397), two wall fragments (OSM ways 416605212 and 416605213, community tag height=5 brick), the Mohan Nai stream (way 416606036) and roads, all clipped to the grid. The Miri and Shergarh inner forts, the Mohan, Amri and Shahper gates and the bastions are outside the window or have no position.',
  'Constructed layer (eras 1812 and today, tinted): a plain rampart on the two mapped wall lines with an opening at the Sann Gate node. Height is the unverified OSM tag; thickness is assumed.',
];

const GR = 795;
const inGrid = (p) => Math.abs(p[0]) < GR && Math.abs(p[1]) < GR;
const clipRuns = (path) => { const runs = []; let cur = []; for (const p of path) { if (inGrid(p)) cur.push(p); else { if (cur.length > 1) runs.push(cur); cur = []; } } if (cur.length > 1) runs.push(cur); return runs; };

export default function curate(T, h) {
  // clip everything linear to the terrain grid (the stream and the main road run for kilometres beyond it); drop what has nothing inside
  for (const e of [...T.elements]) {
    if (e.path && !e.path.every(inGrid)) {
      const runs = clipRuns(e.path);
      if (!runs.length) { h.remove(e.id); continue; }
      e.path = runs.sort((a, b) => b.length - a.length)[0];
      e.note = `${e.note ? e.note + ' ' : ''}Clipped to the terrain grid (the mapped line continues beyond it).`;
    }
  }
  const W2 = h.byId('wall-2'), W3 = h.byId('wall-3'), GATE = h.byId('marker-0');
  W2.name = 'Ranikot Fort Wall · mapped fragment (OSM way 416605212)';
  W3.name = 'Ranikot Fort Wall · mapped fragment, clipped to grid (OSM way 416605213)';
  W2.note = 'OSM carries height=5, material=brick, wall=castle_wall (community tags, not independently sourced). Written sources describe the original wall as clay, repaired in stone and lime.';
  W3.note = W2.note + ' Ends at the edge of the terrain grid; the real wall continues.';
  GATE.name = 'Sann Gate · mapped (OSM node 1454871397)';
  GATE.text = 'The eastern gate of the fort, where the Mohan Nai stream leaves (Dawn, Rashid 2018). Only its OSM point is used; no gate geometry is mapped. Two "turrets" in the stream bed are piers of an old bridge, with crenulations and stairs added in the late 1990s restoration.';

  // nearest point of a polyline to p
  const snap = (path, p) => { let best = [1e9, p]; for (let j = 0; j < path.length - 1; j++) { const a = path[j], b = path[j + 1], dx = b[0] - a[0], dy = b[1] - a[1], l2 = dx * dx + dy * dy || 1, u = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / l2)), q = [a[0] + u * dx, a[1] + u * dy], d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (d < best[0]) best = [d, q]; } return best; };
  const [gd, gq] = snap(W2.path, GATE.at);

  const ALL = ['1812', 'today'];
  const SRC = 'Dawn (Salman Rashid, 15 Apr 2018), Wikipedia "Ranikot Fort" and The News on Sunday "Along the Great Wall of Sindh" (secondary); wall lines from OSM';
  T.constructed = [
    { id: 'c-wall-a', kind: 'wall', path: W2.path, thick: 3, merlon: false, src: 'osm:way/416605212', ev: 'schematic', conf: 0.15, eras: ALL,
      h: { v: 5, src: 'inferred', note: 'the OSM height=5 tag on the mapped wall (community tag, unverified); no source read gives a measured wall height' },
      name: 'Wall fragment A on the mapped line · schematic, 5 m assumed', basis: `${SRC}: the fort wall follows the contours of the Kirthar spur and was a clay wall repaired several times, with Talpur-era rebuilding. This segment follows the OSM wall line; thickness (3 m) is assumed.` },
    { id: 'c-wall-b', kind: 'wall', path: W3.path, thick: 3, merlon: false, src: 'osm:way/416605213', ev: 'schematic', conf: 0.15, eras: ALL,
      h: { v: 5, src: 'inferred', note: 'the OSM height=5 tag on the mapped wall (community tag, unverified); no source read gives a measured wall height' },
      name: 'Wall fragment B on the mapped line · schematic, 5 m assumed', basis: `${SRC}: same wall circuit as fragment A, following the OSM wall line to the edge of the terrain grid (the real wall continues for km). Thickness (3 m) is assumed.` },
    { id: 'c-gate-sann', kind: 'gate', wall: 'c-wall-a', at: [+gq[0].toFixed(1), +gq[1].toFixed(1)], w: 8, src: 'osm:node/1454871397', ev: 'schematic', conf: 0.2, eras: ALL,
      name: 'Sann Gate · schematic opening', basis: `${SRC}: Sann Gate is the eastern gate, where the Mohan Nai stream leaves the fort. An 8 m opening is cut in the nearest mapped wall segment to the OSM Sann Gate node (${gd.toFixed(0)} m away); its true width and form are not documented.` },
  ];

  carryOver(T, '1812', T.elements.filter((e) => ['marker', 'wall', 'waterway'].includes(e.kind)).map((e) => e.id), { note: 'the present mapped wall and gate point assumed to stand for the Talpur-era (1812) line; no earlier plan was found' });

  T.eras = [
    { id: '1812', year: '1812', label: 'Talpur rebuilding', short: 'c.1812', lens: 'none',
      summary: 'The Sann Gate sector as the Talpurs rebuilt or repaired it. The Sindh Gazetteer, as quoted, credits Mir Karam Ali and Mir Murad Ali with reconstructing part of the fort in 1812 at 1.2 million rupees; Rashid doubts a new build but accepts repairs.',
      basis: 'Documented layer: the mapped wall fragments, gate point and stream, carried back (inferred). Constructed layer: a plain rampart on the wall lines with a cut at Sann Gate.',
      conjecture: 'Window covers only about 1.6 km of a wall sources put at 12 to 35 km. Not drawn: the rest of the circuit, bastions (45 are claimed overall, 7 rectangular, positions unknown), 36 watchtowers, the Amri, Mohan and Shahper gates, Miri Kot, Shergarh, wall height and thickness, the old bridge piers at Sann Gate. The origin (Scythian, Gupta, medieval or Talpur) is unresolved, so no earlier era is drawn.',
      sources: [], facts: [`${SRC}: Talpur reconstruction in 1812 at 1.2 million rupees; radiocarbon dates suggest Sann Gate was renovated between the early 18th and early 19th centuries; the clay wall was repaired three times.`] },
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'The Sann Gate sector as OpenStreetMap maps it now, on Terrarium terrain: the gate point, two wall fragments, the Mohan Nai stream and the access road, inside Kirthar National Park.',
      basis: 'OSM ways and node inside the 1.6 km window; Terrarium DEM. Constructed view: the wall lines drawn as a rampart.',
      conjecture: 'Heights are the unverified OSM tag only. Missing: the wall circuit, gate geometry, bastions and watchtowers, inner forts, and the late-1990s and 2017 restoration extents.',
      sources: [], facts: [`${SRC}: the late 1990s restoration added crenulations and stairs at the Sann Gate bridge piers; the Shahper wall was rebuilt in 2017 with lime mortar; the fort lies about 90 km north of Hyderabad.`] },
  ];
}
