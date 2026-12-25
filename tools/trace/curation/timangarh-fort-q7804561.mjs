// Curation for Timangarh (Tahangarh) Fort, Karauli district, Rajasthan. Evidence: docs/research/timangarh-fort-q7804561-pass.md.
// Tier T1 on the documented layer (OSM outline of a small 0.41 ha block, two mapped wall lines clipped to the grid, marker, terrain).
// The constructed layer is a schematic rampart on the mapped outline only: sources give the 51.5 ha extent and five gates but no positions.
import { carryOver } from './_common.mjs';

export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Timangarh (Tahangarh) Fort, Karauli district, Rajasthan. Auto-T1 trace with light curation, tier T1 (outline + walls); T2 is blocked on a plan.',
  'Base: data/traces/timangarh-fort-q7804561.trace.json (OSM ODbL; Terrarium z15, ~30 m SRTM-derived terrain). Checked: outline is OSM way 562500390 (historic=castle), 100 m from the ledger point, so the place is right; but it is only 0.41 ha (83 x 93 m) against a documented 51.5 ha fort, so it is a small block inside the enclosure, not the enclosure.',
  'Kept: the outline, the "Timangarh Fort" ruins marker, and the two OSM wall lines (ways 562500388, 562500389) clipped to the 400 m grid. Dropped: a water body and a road lying outside the grid.',
  'Constructed layer (era c. 1100 and today, tinted): a low schematic rampart on the mapped outline only. The 51.5 ha enclosure, five original gates and Mughal gates have no source position and are not drawn.',
];

const B = 200;
const inside = (p) => Math.abs(p[0]) <= B && Math.abs(p[1]) <= B;
// clip one segment to the grid square (Liang-Barsky); null if fully outside
function clipSeg(a, b) {
  let t0 = 0, t1 = 1; const dx = b[0] - a[0], dy = b[1] - a[1];
  for (const [p, q] of [[-dx, a[0] + B], [dx, B - a[0]], [-dy, a[1] + B], [dy, B - a[1]]]) {
    if (p === 0) { if (q < 0) return null; } else { const r = q / p; if (p < 0) { if (r > t1) return null; if (r > t0) t0 = r; } else { if (r < t0) return null; if (r < t1) t1 = r; } }
  }
  const f = (t) => [+(a[0] + dx * t).toFixed(2), +(a[1] + dy * t).toFixed(2)];
  return [f(t0), f(t1)];
}
function clipRuns(path) {
  const runs = []; let cur = [];
  for (let i = 0; i + 1 < path.length; i++) {
    const s = clipSeg(path[i], path[i + 1]);
    if (!s) { if (cur.length > 1) runs.push(cur); cur = []; continue; }
    if (!cur.length) cur.push(s[0]); else if (Math.hypot(cur[cur.length - 1][0] - s[0][0], cur[cur.length - 1][1] - s[0][1]) > 0.05) { if (cur.length > 1) runs.push(cur); cur = [s[0]]; }
    cur.push(s[1]);
  }
  if (cur.length > 1) runs.push(cur);
  return runs;
}

export default function curate(T, h) {
  const O = h.byId('outline');
  O.name = 'Fort outline · mapped (OSM way 562500390, 0.41 ha block)';
  for (const id of ['water-2', 'road-3']) { try { h.remove(id); } catch (e) { /* absent */ } }

  const keep = ['outline'];
  for (const id of ['wall-4', 'wall-5']) {
    const w = h.byId(id); const runs = clipRuns(w.path);
    h.remove(id);
    runs.forEach((r, i) => { const nid = runs.length > 1 ? `${id}-${i + 1}` : id; h.add({ ...w, id: nid, path: r, name: `Mapped wall line (OSM way ${w.src.replace('osm:way/', '')}), clipped to grid` }); keep.push(nid); });
  }
  keep.push('marker-1');
  const M = h.byId('marker-1'); M.unreachableOk = true; M.unreachableNote = 'inside the schematic rampart ring, which has no gate because no source gives a gate position.';

  const ALL = ['c1100', 'today'];
  const SRC = 'Wikipedia "Timangarh" and a heritage-sites page (secondary)';
  T.constructed = [
    { id: 'c-wall', kind: 'wall', path: O.poly, closed: true, thick: 3, merlon: false, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL, unreachableOk: true, unreachableNote: 'a solid schematic parapet ring on the mapped block outline; no gate has a source position, so it is seen from outside.',
      h: { v: 5, src: 'inferred', note: 'no wall height is given by any source read; 5 m is a plain assumption for a ruined hill-fort rampart, not a measurement' },
      name: 'Rampart on the mapped outline · schematic, 5 m assumed',
      basis: `${SRC}: a Jadaun fort commissioned by Tahanpal (reign c. 1093-1140), about 51.5 ha, five original entrances, later Mughal gates. No wall of the enclosure is documented with a position, so a plain rampart is drawn only on the mapped 0.41 ha OSM outline, which is a small block and not the enclosure.` },
  ];

  carryOver(T, 'c1100', keep, { note: 'the present mapped lines assumed unchanged since the founding; no earlier plan was found' });

  T.eras = [
    { id: 'c1100', year: 'c. 1100', label: 'Tahanpal\'s fort', short: 'c. 1100', lens: 'none',
      summary: 'The Jadaun fort commissioned by Tahanpal (probable reign c. 1093-1140), with five original entrances and an enclosure of about 51.5 ha; only the small mapped block is drawn.',
      basis: 'Documented layer: the mapped outline, wall lines and marker, carried back (inferred). Constructed layer: a plain rampart on the outline from written descriptions.',
      conjecture: 'No plan, survey or early view was read. Not drawn: the 51.5 ha enclosure wall, the five original gates, the Mughal gates, the township of palaces, bazaars and houses, the roughly 50 temples (10 large) and the mosque Cunningham recorded, because none has a position in any source read. Rampart height and line are assumptions.',
      sources: [], facts: [`${SRC}: commissioned by Tahanpal (Tribhuvanpala), probable reign c. 1093-1140; originally five entrances; about 50 temples, 10 of them large, said to be destroyed.`] },
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'The ruins as OpenStreetMap maps them: a small outlined block, two wall lines and a ruins marker on Terrarium terrain. The fort is ruined and unpreserved.',
      basis: 'OSM ways and node inside the grid; Terrarium DEM. Constructed view: written descriptions only.',
      conjecture: 'Heights are unknown (kerb-high). The mapped outline is 0.41 ha against 51.5 ha documented. Missing: Cunningham\'s 1882-83 plan, the enclosure line, gate positions, wall heights.',
      sources: [], facts: [`${SRC}: Cunningham surveyed the fort in 1882-83; Vinod Kumar Singh in 1993 and 1998; Mughal-period gates use multicoloured stone blocks, some with inscriptions; no preservation by ASI or government is reported.`] },
  ];
}
