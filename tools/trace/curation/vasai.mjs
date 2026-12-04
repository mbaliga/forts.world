// Curation for Vasai (Bassein) Fort, Palghar, Maharashtra. Evidence: docs/research/vasai-pass.md.
// Tier T1 on the documented layer (OSM site outline and wall line, two mapped ruin markers, a mapped church marker, buildings, a tank, terrain);
// a labelled constructed layer is drawn from written descriptions only. The outline spans about 1050 x 640 m but the terrain grid is only +-450 m:
// the parts of the outline and wall beyond x = +-440 m are clipped (they would hang in the air); the west and east ends of the fort are therefore not drawn.
import { levelInlandWaters, carryOver, bastionRing, gateTowers } from './_common.mjs';

export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Vasai (Bassein) Fort, Palghar district, Maharashtra. Auto-T1 trace with light curation, tier T1 (outline and mapped ruins); T2 is blocked on a plan.',
  'Base: data/traces/vasai.trace.json (OSM ODbL; Terrarium z15 terrain, grid +-450 m only: the fort outline is wider, so its west and east ends are clipped).',
  'The outline is OSM way 122375191 (historic=castle, Q3230299). Mapped ruins: markers "Fort Bassein" (node 1203395728) and "Church" (node 1203395725); no gate is mapped.',
  'Constructed layer (eras 1554, 1739, today; tinted): rampart on the clipped outline, eleven angular bastions at assumed spacing, one gate tower pair where the mapped Killa Road crosses the outline (the Land Gate is documented as the only landward entrance, its position is not), and a church on the mapped footprint around the Church marker. Heights are assumptions with their rule.',
];

const LIM = 440;
// clip a closed ring to |x|,|y| <= LIM: returns runs of points (Liang-Barsky per segment, joined)
function clipRing(ring) {
  const runs = []; let cur = [];
  const inside = (p) => Math.abs(p[0]) <= LIM && Math.abs(p[1]) <= LIM;
  const n = ring.length;
  const clipSeg = (a, b) => { let t0 = 0, t1 = 1; const d = [b[0] - a[0], b[1] - a[1]];
    for (const [p, q] of [[-d[0], a[0] + LIM], [d[0], LIM - a[0]], [-d[1], a[1] + LIM], [d[1], LIM - a[1]]]) { if (p === 0) { if (q < 0) return null; } else { const r = q / p; if (p < 0) { if (r > t1) return null; if (r > t0) t0 = r; } else { if (r < t0) return null; if (r < t1) t1 = r; } } }
    return [t0, t1].map((t) => [+(a[0] + d[0] * t).toFixed(2), +(a[1] + d[1] * t).toFixed(2)]); };
  for (let i = 0; i < n; i++) {
    const a = ring[i], b = ring[(i + 1) % n], c = clipSeg(a, b);
    if (!c) { if (cur.length) { runs.push(cur); cur = []; } continue; }
    if (!inside(a) && cur.length) { runs.push(cur); cur = []; }
    if (!cur.length) cur.push(c[0]); else if (Math.hypot(cur[cur.length - 1][0] - c[0][0], cur[cur.length - 1][1] - c[0][1]) > 0.05) cur.push(c[0]);
    cur.push(c[1]);
    if (!inside(b)) { runs.push(cur); cur = []; }
  }
  if (cur.length) runs.push(cur);
  // join the last run to the first when the ring started inside
  if (runs.length > 1 && inside(ring[0])) { const last = runs.pop(); runs[0] = [...last, ...runs[0]]; }
  return runs.filter((r) => r.length > 1);
}
const segHit = (a, b, c, d) => { const r = [b[0] - a[0], b[1] - a[1]], s = [d[0] - c[0], d[1] - c[1]], den = r[0] * s[1] - r[1] * s[0]; if (Math.abs(den) < 1e-9) return null; const t = ((c[0] - a[0]) * s[1] - (c[1] - a[1]) * s[0]) / den, u = ((c[0] - a[0]) * r[1] - (c[1] - a[1]) * r[0]) / den; return t >= 0 && t <= 1 && u >= 0 && u <= 1 ? [a[0] + r[0] * t, a[1] + r[1] * t] : null; };

export default function curate(T, h) {
  const O = h.byId('outline');
  O.name = 'Fort outline · mapped (OSM way 122375191), clipped to the terrain grid';
  const full = O.poly.map((p) => [...p]);
  const runs = clipRing(full);
  O.poly = runs.flat();
  O.note = `${O.note ? O.note + ' ' : ''}The mapped outline is wider than the +-450 m terrain grid; only the parts inside ${LIM} m of the origin is kept (closing edge is a clip, not a wall).`;
  const W = h.all('wall').find((w) => w.id === 'outline-wall');
  if (W && runs[1]) h.add({ ...W, id: 'outline-wall-2', path: runs[1], name: 'Perimeter wall (second clipped run) · line mapped, elevation unknown' });
  if (W) { W.path = runs[0]; W.name = 'Perimeter wall · line mapped, clipped to the grid, elevation unknown'; }
  try { levelInlandWaters(T, h); } catch (e) { console.error('vasai: levelInlandWaters skipped', e.message); }
  const M1 = h.byId('marker-1'), M2 = h.byId('marker-2');
  if (M2) M2.name = 'Fort Bassein · mapped ruin point (OSM node 1203395728)';
  if (M1) { M1.name = 'Church · mapped ruin point (OSM node 1203395725)'; M1.unreachableOk = true; M1.unreachableNote = 'the mapped point lies inside a mapped building footprint (OSM way) with no entrance mapped, so the walk grid cannot reach it.'; }

  // Land Gate candidate: first crossing of the mapped Killa Road with the (clipped) outline, nearest the east side
  const road = h.byId('road-3').path; let gate = null, gateRun = 0;
  for (let i = 0; i < road.length - 1 && !gate; i++) runs.forEach((ring, k) => { for (let j = 0; j < ring.length - 1 && !gate; j++) { const x = segHit(road[i], road[i + 1], ring[j], ring[j + 1]); if (x) { gate = [+x[0].toFixed(1), +x[1].toFixed(1)]; gateRun = k; } } });
  console.error('vasai gate', gate, 'runs', runs.map((r) => r.length));

  const ALL = ['1554', '1739', 'today'], LATE = ['1739', 'today'];
  const SRC = 'Wikipedia "Fort Vasai", a heritage-blog history (thefourthseat) and the TIFR Bombay-architecture page (secondary)';
  const clipNote = ' The outline is clipped to the terrain grid, so the far west and east ends are not drawn.';
  T.constructed = [
    ...runs.map((ring, k) => ({ id: `c-wall-${k + 1}`, kind: 'wall', path: ring, closed: false, thick: 5, merlon: true, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL, h: { v: 9, src: 'inferred', note: 'none of the pages read gives a wall height; 9 m is an assumed rampart height for a basalt-and-lime sea fort, not a measurement' },
      name: `Rampart ${k + 1} on the mapped outline · schematic, 9 m assumed`, basis: `${SRC}: the Portuguese fort is a walled town with nearly complete ramparts and watch-towers, built of basalt and lime mortar. The rampart is drawn on the OSM outline, a site boundary and not a survey.${clipNote}` })),
    ...runs.flatMap((ring, k) => bastionRing({ path: ring, closed: false, spacing: 230, r: 12, h: 11, hNote: 'assumed a little above the 9 m rampart; no height is given', angular: true, eras: ALL, idPrefix: `c-bastion-${k + 1}`,
      basis: `${SRC}: the fort had ten or eleven arrow-tip (angular) bastions (the sources disagree). Spacing is regular and positions are a reading of the map, not evidence; names (Sao Sebastiao, Sao Goncalo and others) are not placed.` })),
    ...(gate ? [
      { id: 'c-gate-land', kind: 'gate', wall: `c-wall-${gateRun + 1}`, at: gate, w: 6, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL, name: 'Land Gate (Porta da Terra) · schematic opening', basis: `${SRC}: the Land Gate is the only entrance by land, double-walled and guarded by the Sao Sebastiao bastion. A 6 m opening is cut where the mapped Killa Road (OSM) crosses the outline; its true position is not documented.` },
      ...gateTowers({ wallPath: runs[gateRun], gateAt: gate, id: 'c-gtower-land', r: 5, h: 12, hNote: 'assumed taller than the rampart; no height is given', gap: 11, eras: ALL, basis: `${SRC}: the Land Gate was double-walled and guarded by a bastion; this tower pair is a schematic stand-in at the guessed gate position.` }),
    ] : []),
    { id: 'c-church', kind: 'building', poly: h.byId('building-25').poly, roof: 'gable', eras: LATE, src: 'inferred', ev: 'schematic', conf: 0.15, h: { v: 10, src: 'inferred', note: 'assumed 10 m to the ridge for a large 17th-century Portuguese church; no height is given' },
      name: 'Church at the mapped ruin marker · schematic, 10 m assumed', basis: `${SRC}: several Portuguese churches (St Joseph, the Dominican, Franciscan, Augustinian and St Antonio churches) stand in ruins inside the fort. OSM maps one "Church" ruin point; this mass sits on the mapped footprint around it. Which church it is, is not documented.`, unreachableOk: true, unreachableNote: 'a solid schematic mass with no door drawn; look at it from outside.' },
  ];

  T.diffs ||= {};
  carryOver(T, '1554', ['outline', 'outline-wall'], { note: 'the present mapped outline assumed unchanged since the Portuguese fort; no early plan was read' });
  carryOver(T, '1739', ['outline', 'outline-wall'], { note: 'the present mapped outline assumed unchanged since the Portuguese fort; no early plan was read' });

  T.eras = [
    { id: '1554', year: '1554', label: 'Portuguese walled town', short: 'Portuguese 1554', lens: 'none',
      summary: 'The Portuguese Fortaleza de Sao Sebastiao de Baçaim: a walled town on the creek with angular bastions, a Land Gate and a Sea Gate; the first stone was laid after the 1534 treaty and the enclosed fort dates to 1554.',
      basis: 'Documented layer: only the mapped site outline and wall line, carried back (inferred). Constructed layer: written descriptions only.',
      conjecture: 'No plan or early view was read (the Commons "Plan de la baie de Bombay" sheets are regional leads only). Wall line, heights, bastion count and positions are assumptions. Not drawn: Sea Gate, citadel, Governor\'s palace, named churches and convents, the tank, because none has a sourced position here. The fort is wider than the terrain grid, so its ends are cut.',
      sources: [], facts: [`${SRC}: treaty 1534; Garcia de Sa first captain 1536; enclosed fort dated 22 February 1554; ten or eleven bastions; 90 guns and 70 mortars (Wikipedia).`] },
    { id: '1739', year: '1739', label: 'Fall to the Marathas', short: 'Marathas 1739', lens: 'none',
      summary: 'The Portuguese town as the Marathas under Chimaji Appa took it in 1739 after a three-year campaign; the Marathas entered through the Sao Sebastiao (Porta Pia) bastion.',
      basis: 'As the 1554 view; the churches are added because the 17th-century church facades are described.',
      conjecture: 'Same as 1554. The siege works and damage are not drawn.',
      sources: [], facts: [`${SRC}: Marathas took the fort in 1739, ending about 205 years of Portuguese rule; British took it in 1774, returned 1783, annexed 1818 (Wikipedia, fandom copy).`] },
    { id: 'today', year: 'Today', label: 'Ruins as mapped', short: 'Today', lens: 'none',
      summary: 'The ruined fort as OpenStreetMap maps it, on Terrarium terrain: ramparts nearly complete under vegetation, three recognisable chapels, a mapped tank and several ruin footprints.',
      basis: 'OSM ways and nodes inside the grid; Terrarium DEM. Constructed view: written descriptions only.',
      conjecture: 'Heights are unknown (kerb-high) on the documented layer. Missing: a plan with the wall circuit, gates, bastion names, citadel and churches; wall heights; terrain beyond the +-450 m grid.',
      sources: [], facts: [`${SRC}: declared a protected monument in 1909; the ramparts overlook Vasai and Bhayandar creeks.`] },
  ];
}
