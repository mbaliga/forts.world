// Curation for Shergarh Fort (Qila Shergarh / Bhurkuda), Chenari block, Rohtas district, Bihar. Evidence: docs/research/shergarh-fort-q97119184-pass.md.
// Tier T1 on the documented layer (OSM outline way 1245487021, one mapped "ruins" zone, terrain); a labelled constructed layer is drawn from written descriptions only.
// The outline (about 1.2 x 1.9 km) is larger than the +-450 m terrain grid: it is clipped to the grid here, so the plateau edge to the north and west is not shown.
import { levelInlandWaters, bastionRing, rectAt } from './_common.mjs';

export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Shergarh Fort (Qila Shergarh, Bhurkuda), Rohtas district, Bihar. Auto-T1 trace with light curation, tier T1 (outline-only); T2 is blocked on a plan.',
  'Base: data/traces/shergarh-fort-q97119184.trace.json (OSM ODbL; Terrarium z15, ~30 m SRTM-derived terrain, so scarps are smoothed).',
  'The outline is OSM way 1245487021 and one "ruins" zone is OSM way 1245487020. The outline reaches about 1 km from the origin but the terrain grid only +-450 m: both are clipped to the grid, the waterway and most of the track are dropped.',
  'Constructed layer (era sur-1540 and today, tinted): rampart on the clipped outline, round bastions, one courtyard (Bada Angana) put in the mapped ruins zone. No gate is placed: written sources name gates but none can be tied to a mapped feature. Heights are assumptions with their rule stated.',
];

const GR = 440;
const inG = (p) => Math.abs(p[0]) <= GR && Math.abs(p[1]) <= GR;
const r1 = (v) => +v.toFixed(1);
// Sutherland-Hodgman clip of a polygon to the square +-GR
function clipPoly(poly) {
  let out = poly;
  const edges = [[0, 1, GR], [0, -1, GR], [1, 1, GR], [1, -1, GR]]; // axis, sign, limit: keep s*p[axis] <= limit
  for (const [ax, s, lim] of edges) {
    const inp = out; out = [];
    for (let i = 0; i < inp.length; i++) {
      const a = inp[i], b = inp[(i + 1) % inp.length], ia = s * a[ax] <= lim, ib = s * b[ax] <= lim;
      const cross = () => { const t = (s * lim - a[ax] * 1 * s * s) / ((b[ax] - a[ax]) * s || 1); const q = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; q[ax] = s * lim; return [r1(q[0]), r1(q[1])]; };
      if (ia && ib) out.push(b); else if (ia && !ib) out.push(cross()); else if (!ia && ib) { out.push(cross()); out.push(b); }
    }
  }
  return out;
}
// open runs of a closed ring that lie inside the grid (edges split at the grid boundary)
function ringRuns(ring) {
  const runs = []; let cur = [];
  const P = [...ring, ring[0]];
  const seg = (a, b) => { // Liang-Barsky -> [t0,t1] or null
    let t0 = 0, t1 = 1; const d = [b[0] - a[0], b[1] - a[1]];
    for (const [p, q] of [[-d[0], a[0] + GR], [d[0], GR - a[0]], [-d[1], a[1] + GR], [d[1], GR - a[1]]]) {
      if (p === 0) { if (q < 0) return null; continue; }
      const r = q / p; if (p < 0) { if (r > t1) return null; t0 = Math.max(t0, r); } else { if (r < t0) return null; t1 = Math.min(t1, r); }
    }
    return [t0, t1];
  };
  for (let i = 1; i < P.length; i++) {
    const a = P[i - 1], b = P[i], s = seg(a, b);
    if (!s) { if (cur.length > 1) runs.push(cur); cur = []; continue; }
    const pt = (t) => [r1(a[0] + (b[0] - a[0]) * t), r1(a[1] + (b[1] - a[1]) * t)];
    if (s[0] > 0 || !cur.length) { if (cur.length > 1) runs.push(cur); cur = [pt(s[0])]; }
    cur.push(pt(s[1]));
    if (s[1] < 1) { if (cur.length > 1) runs.push(cur); cur = []; }
  }
  if (cur.length > 1) runs.push(cur);
  return runs;
}

export default function curate(T, h) {
  const O = h.byId('outline');
  // identity check: origin (24.8295N 83.7311E), ledger coordinates (24.8278N 83.7281E, Wikipedia 24 49 40N 83 43 41E) and the outline name "Shergarh Fort" agree
  const full = O.poly.map((p) => [...p]);
  O.poly = clipPoly(full);
  O.name = 'Fort outline · mapped (OSM way 1245487021), clipped to the terrain grid';
  O.note = `${O.note ? O.note + ' ' : ''}The mapped outline is about 1.2 x 1.9 km and leaves the +-450 m terrain grid on the north and west; only the part inside the grid is drawn.`;
  h.remove('waterway-1'); // the Durgavati lies far outside the grid and would hang
  const Z = h.byId('zone-3');
  Z.poly = clipPoly(Z.poly.map((p) => [...p]));
  Z.name = 'Ruins zone · mapped (OSM way 1245487020)';
  for (const e of [...T.elements]) if (e.kind === 'road' && e.path) {
    const runs = []; let cur = [];
    for (const p of e.path) { if (inG(p)) cur.push(p); else { if (cur.length > 1) runs.push(cur); cur = []; } } if (cur.length > 1) runs.push(cur);
    if (!runs.length) h.remove(e.id); else { e.path = runs.sort((a, b) => b.length - a.length)[0]; e.note = `${e.note ? e.note + ' ' : ''}Clipped to the terrain grid.`; }
  }
  try { levelInlandWaters(T, h); } catch (e) { console.error('shergarh: levelInlandWaters skipped', e.message); }

  const ALL = ['sur-1540', 'today'];
  const SRC = 'Bihar Tourism "Shergarh Fort" page (with Buchanan 1813 and the Shahabad Gazetteer), Wikipedia "Shergarh Fort" and the Rohtas district page "Sher Garh Fort"';
  const runs = ringRuns(full).filter((r) => r.length > 2);
  const clipNote = 'Only the part of the outline inside the +-450 m terrain grid is drawn.';
  T.constructed = [
    ...runs.map((r, i) => ({ id: `c-wall-${i + 1}`, kind: 'wall', path: r, closed: false, thick: 4, merlon: true, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL,
      h: { v: 5, src: 'inferred', note: 'no rampart height is given in any source read; 5 m is an assumption for a rubble-and-stone hill-fort wall' },
      name: `Rampart on the mapped outline (part ${i + 1}) · schematic, 5 m assumed`,
      basis: `${SRC}: the fortifications run about four miles round the hill and the walls carry bastions and kiosks, many fallen. No wall line is mapped, so the rampart is drawn on the OSM outline, a site boundary and not a survey. ${clipNote}` })),
    ...bastionRing({ path: full, spacing: 110, r: 5, h: 7, hNote: 'assumed 2 m above the assumed 5 m rampart; no bastion height is given', eras: ALL, skipIf: (p) => !inG(p) || Math.abs(p[0]) > GR - 15 || Math.abs(p[1]) > GR - 15,
      basis: `${SRC}: the walls have bastions and kiosks, many now fallen. Their number, shape and positions are not documented; round bastions at even spacing on the outline are a drawing convention, not evidence.` }),
  ];
  // the only mapped built feature: the ruins zone. Bada Angana (about 91 x 61 m, written) is drawn as a courtyard wall inside it, centred on the zone, long axis along the zone.
  const zc = Z.poly.reduce((a, p) => [a[0] + p[0] / Z.poly.length, a[1] + p[1] / Z.poly.length], [0, 0]);
  const ang = Math.atan2(-407.46 - -176.68, -148.54 - -453.69) * 180 / Math.PI; // axis of the zone's long side
  T.constructed.push({ id: 'c-bada-angana', kind: 'wall', path: rectAt([r1(zc[0]), r1(zc[1])], 91, 61, ang), closed: true, thick: 1.5, merlon: false, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL,
    h: { v: 3, src: 'inferred', note: 'no height is given; 3 m assumed for a courtyard enclosure wall' },
    name: 'Bada Angana courtyard · schematic, 91 x 61 m, position assumed',
    basis: `${SRC}: the Bada Angana ("larger courtyard") measures about 300 x 200 ft (91 x 61 m) with a central tank about 7 m square. Its true position is not documented; it is placed at the centre of the one mapped ruins zone (OSM way 1245487020) as the nearest mapped built feature. The tank is not drawn.` });

  // sur-1540: only the mapped outline is carried back; the track and ruins zone are not attributed to that date
  T.diffs ||= {};
  T.diffs['sur-1540'] = { remove: T.elements.filter((x) => x.id !== 'outline').map((x) => x.id), add: [], modify: { outline: { ev: 'inferred', conf: 0.3, name: 'Fort outline · carried back, inferred', note: 'the present mapped outline assumed unchanged; no earlier plan was found' } } };

  T.eras = [
    { id: 'sur-1540', year: '1540-45', label: 'Sur-period fort (attributed)', short: 'Sur 1540', lens: 'none',
      summary: 'The hill fort on the Kaimur plateau above the Durgavati river, traditionally attributed to Sher Shah Suri (1540-45) and known earlier as Bhurkuda. Its origin is contested: the builder is unknown and it may be older.',
      basis: 'Documented layer: only the mapped outline, carried back (inferred). Constructed layer: written descriptions only.',
      conjecture: 'No plan, survey or early view was read. Wall line, heights, bastion count and the gates are assumptions; the main gate (Singhdwara) and its flanking halls, the Rani Pokhra tank, the underground rooms and the second courtyard are not drawn because no source position exists. Only the part of the fort inside the +-450 m terrain grid is shown.',
      sources: [], facts: [`${SRC}: Wikipedia attributes the fort to Sher Shah Suri, 1540-45; the Bihar Tourism page says the builder is unknown (Buchanan guessed Sher Shah), that Rajput chiefs may have held it earlier and that Sher Shah may only have renamed it Sher Garh.`, `${SRC}: fortifications about four miles round, area about six square miles (about 16 km2), on a plateau about 800 ft high.`] },
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'The ruined fort as OpenStreetMap maps it: a site outline and one ruins zone on Terrarium terrain. Much of the fortification has fallen; the main gateway survives only in part.',
      basis: 'OSM ways inside the window; Terrarium DEM. Constructed view: written descriptions only.',
      conjecture: 'Heights are unknown (kerb-high) on the documented layer. Missing: a plan with the wall circuit, gates, barracks, courtyards, tank and the underground chambers; the outline continues beyond the terrain grid.',
      sources: [], facts: [`${SRC}: the main gateway is largely ruined except its northern bastion; of the eight small domes on the main entrance five remain (Wikipedia); first described by Buchanan on 7 January 1813.`] },
  ];
}
