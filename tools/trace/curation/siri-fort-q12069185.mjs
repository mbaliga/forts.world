// Curation for Siri Fort (Alauddin Khalji's second city of Delhi, 1303), South Delhi. Evidence: docs/research/siri-fort-q12069185-pass.md.
// Tier T1 (location-only). The base terrain window is only 400 x 400 m round the ledger point and the one mapped wall line (OSM way 80513399, barrier=city_wall)
// lies wholly outside it (about 265 m north of the point at its nearest), so no wall, rampart or gate can be drawn inside the grid without hanging in the air.
// No constructed layer is drawn; the pass note says why and how to unlock it (rebuild the base trace with a wider window).
export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Siri Fort (Siri, the second city of Delhi, Alauddin Khalji, 1303), South Delhi. Auto-T1 trace with light curation, tier T1 (location-only); T2 is blocked on a plan.',
  'Base: data/traces/siri-fort-q12069185.trace.json (OSM ODbL; Terrarium z15, ~30 m SRTM-derived terrain, 41 x 41 grid at 10 m, +-200 m round the ledger point).',
  'The ledger point (28.5524, 77.2235) is the OSM historic=castle node "Siri Fort" (Q12069185), not a wall. The only mapped wall (OSM way 80513399, barrier=city_wall) runs 260 m and more north of it and is outside the grid, so it is dropped here (hanging) and noted in the pass.',
  'No constructed layer: the written sources give no wall height, bastion or gate position, and the wall line does not fall inside the terrain window. Era today only.',
];

const LIM = 195;
// clip an open polyline to the grid square: keep the runs of points inside, cut at the border (a segment crossing the edge is interpolated)
function clipPath(path) {
  const inside = (p) => Math.abs(p[0]) <= LIM && Math.abs(p[1]) <= LIM;
  const cut = (a, b) => { // a inside, b outside: point on the border along a->b
    let t = 1; const d = [b[0] - a[0], b[1] - a[1]];
    for (const k of [0, 1]) { if (d[k] > 0) t = Math.min(t, (LIM - a[k]) / d[k]); else if (d[k] < 0) t = Math.min(t, (-LIM - a[k]) / d[k]); }
    return [+(a[0] + d[0] * t).toFixed(1), +(a[1] + d[1] * t).toFixed(1)];
  };
  const out = []; let run = [];
  for (let i = 0; i < path.length; i++) {
    const p = path[i];
    if (inside(p)) { if (!run.length && i > 0) run.push(cut(p, path[i - 1])); run.push(p); }
    else { if (run.length) { run.push(cut(path[i - 1], p)); out.push(run); run = []; } }
  }
  if (run.length) out.push(run);
  return out.filter((r) => r.length > 1).sort((a, b) => b.length - a.length)[0] || null;
}

export default function curate(T, h) {
  // dropped: the OSM city wall and the long roads and the sports-complex building lie outside or straddle the 400 m grid
  h.remove('wall-1', 'road-2', 'road-5', 'road-6', 'road-7', 'building-9');
  for (const id of ['road-3', 'road-8']) { const e = h.byId(id); const p = clipPath(e.path); if (p) e.path = p; else h.remove(id); }
  const M = h.byId('marker-0');
  M.name = 'Siri Fort · mapped point (OSM node 6383501086, historic=castle)';
  M.text = 'The point OpenStreetMap gives for Siri Fort (wikidata Q12069185). It is a label position inside the former city, not a wall or a gate; the surviving wall stretches mapped by OSM are further north and west, outside this scene.';

  M.unreachableOk = true; M.unreachableNote = 'the OSM label point falls inside the footprint of a mapped modern building (OSM way 354507180), which cannot be entered.';

  T.eras = [
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'The place as OpenStreetMap maps it now on Terrarium terrain: the Siri Fort label point, one building and the Siri Fort Road and access road fragments. The 14th-century city wall is not in this window.',
      basis: 'OSM (ODbL) and the Terrarium DEM only. Heights of all mapped elements are unknown (kerb-high).',
      conjecture: 'Nothing historic is drawn. Alauddin Khalji founded the walled city in 1303 (oval, about 1.7 km2, seven gates, stone-and-brick battered walls with a protected passage), but no source read gives a wall height, a bastion count or a gate position, and the one mapped wall line is outside the terrain window. Missing: a plan of the city circuit, the surviving wall sections near Shahpur Jat, the south-eastern gate position and the ASI excavation drawings (2008 on).',
      sources: [], facts: ['Wikipedia "Siri Fort" (secondary): built from 1303 by Alauddin Khalji against Mongol invasion; stone and brick with sloping walls; seven gates, only the south-eastern one surviving; oval ruins about 1.7 km2; the Mongol general Targhi besieged it in 1303 and failed; Timur (1398) records seven gates; ASI began excavating the buried wall in December 2008.'] },
  ];
}
