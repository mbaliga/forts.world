// Curation for Nagarjunakonda (Palnadu district, Andhra Pradesh). Evidence: docs/research/nagarjunakonda-q749108-pass.md.
// Tier T1 (outline-only): the mapped site outline, a road, the Krishna waterway line, one unnamed building and the Maha Chaitya footprint.
// The outline is OSM way 144524995 (historic=archaeological_site): a site boundary around the island, not a wall; it reaches ~1 km, beyond the 450 m terrain half-width.
import { levelInlandWaters, rectAt } from './_common.mjs';

export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Nagarjunakonda, Palnadu district, Andhra Pradesh. Auto-T1 trace with light curation, tier T1 (outline-only); T2 is blocked on a plan of the medieval fort and the relocated monuments.',
  'Base: data/traces/nagarjunakonda-q749108.trace.json (OSM ODbL; Terrarium z15, ~30 m SRTM-derived terrain, so scarps are smoothed).',
  'The outline is OSM way 144524995 (historic=archaeological_site, Q749108), a site boundary about 1.9 km long; the terrain grid covers only about 900 m, so the west and east ends are not covered. No fort wall is mapped. Mapped: the road, the Krishna waterway line (clipped to the grid), an unnamed building and the Maha Chaitya footprint (OSM way 656051859).',
  'Constructed layer (today, tinted): the Maha Chaitya as a schematic drum and dome from the written dimensions (32.3 m across, about 18 m high). The medieval fort wall is not drawn: its line is not mapped or described.',
];

const G = 442;
const inGrid = (p) => Math.abs(p[0]) < G && Math.abs(p[1]) < G;
const clipSeg = (a, b) => { let t0 = 0, t1 = 1; const dx = b[0] - a[0], dy = b[1] - a[1];
  for (const [p, q] of [[-dx, a[0] + G], [dx, G - a[0]], [-dy, a[1] + G], [dy, G - a[1]]]) { if (p === 0) { if (q < 0) return null; } else { const r = q / p; if (p < 0) { if (r > t1) return null; if (r > t0) t0 = r; } else { if (r < t0) return null; if (r < t1) t1 = r; } } }
  return [[+(a[0] + t0 * dx).toFixed(1), +(a[1] + t0 * dy).toFixed(1)], [+(a[0] + t1 * dx).toFixed(1), +(a[1] + t1 * dy).toFixed(1)]]; };
const clipRuns = (path) => { const runs = []; let cur = [];
  for (let i = 1; i < path.length; i++) { const s = clipSeg(path[i - 1], path[i]); if (!s) { if (cur.length > 1) runs.push(cur); cur = []; continue; }
    if (!cur.length || Math.hypot(cur[cur.length - 1][0] - s[0][0], cur[cur.length - 1][1] - s[0][1]) > 0.5) { if (cur.length > 1) runs.push(cur); cur = [s[0]]; }
    cur.push(s[1]); }
  if (cur.length > 1) runs.push(cur); return runs; };

export default function curate(T, h) {
  const O = h.byId('outline');
  O.name = 'Nagarjunakonda site outline · mapped (OSM way 144524995)';
  O.note = 'The OSM archaeological-site boundary, not a surveyed wall. It reaches about 1 km west and east of the centre, beyond the 450 m half-width of the terrain grid.';
  const dropped = [];
  for (const e of [...T.elements]) {
    if (e.kind === 'outline') continue;
    if ((e.kind === 'road' || e.kind === 'waterway') && e.path && !e.path.every(inGrid)) { const runs = clipRuns(e.path); if (!runs.length) { dropped.push(e.id); h.remove(e.id); continue; } e.path = runs.sort((a, b) => b.length - a.length)[0]; e.note = `${e.note ? e.note + ' ' : ''}Clipped to the terrain grid.`; continue; }
    if (e.poly && !e.poly.every(inGrid)) { dropped.push(e.id); h.remove(e.id); }
  }
  try { levelInlandWaters(T, h); } catch (e) { console.error('nagarjunakonda: levelInlandWaters skipped', e.message); }
  const B3 = h.byId('building-3'); if (B3) B3.name = 'Unnamed building · mapped (OSM way 396691316); use not stated';
  const MC = h.byId('building-4'); MC.name = 'Maha Chaitya · mapped footprint (OSM way 656051859), the relocated monument';

  // the Maha Chaitya footprint centre, from the mapped polygon
  const cx = MC.poly.reduce((s, p) => s + p[0], 0) / MC.poly.length, cy = MC.poly.reduce((s, p) => s + p[1], 0) / MC.poly.length;
  const C = [+cx.toFixed(1), +cy.toFixed(1)];
  const R = 16.15; // 32.3 m diameter
  const SRC = 'Wikipedia "Nagarjunakonda"';
  const ring = Array.from({ length: 16 }, (_, i) => [+(C[0] + R * Math.cos(i * Math.PI / 8)).toFixed(1), +(C[1] + R * Math.sin(i * Math.PI / 8)).toFixed(1)]);
  T.constructed = [
    { id: 'c-maha-chaitya', kind: 'building', poly: ring, roof: 'flat', domes: [[C[0], C[1], 12]], src: 'osm:way/656051859', ev: 'schematic', conf: 0.3, eras: ['today'],
      h: { v: 3, src: 'inferred', note: 'total height about 18 m per the written description (Wikipedia, secondary); split here as a 3 m drum plus a half-dome of 12 m radius with its own 3 m drum, to reach about 18 m. The split is an assumption.' },
      name: 'Maha Chaitya · schematic drum and dome, about 18 m',
      basis: `${SRC}: the Mahachaitya is an uncased stupa 32.3 m in diameter and about 18 m high. Drawn as a 16-sided drum of that diameter with a plain dome on the mapped OSM footprint; no railings, ayaka platforms, steps or casing are drawn. The mapped monument stands on the hill where it was re-erected, not at its original submerged site.`,
      unreachableOk: true, unreachableNote: 'a solid schematic stupa mass; look at it from the path beside it.' },
  ];
  void rectAt;

  // 1515: only the mapped outline is carried back; nothing else is documented for the fort
  T.diffs ||= {};
  T.diffs['1515'] = { remove: T.elements.filter((x) => x.id !== 'outline').map((x) => x.id), add: [], modify: { outline: { ev: 'inferred', conf: 0.2, name: 'Site outline · carried back, inferred', note: 'the present mapped site boundary assumed to enclose the hill fortress; no fort plan was found' } } };

  T.eras = [
    { id: '1515', year: '1515', label: 'Hill fortress taken by Vijayanagara', short: 'Fort 1515', lens: 'none',
      summary: 'The medieval hill fortress on the Nagarjunakonda hill, probably founded by the Reddi rulers as a frontier post for Kondaveedu, under a Gajapati officer in 1491 and stormed by Krishnadevaraya of Vijayanagara in 1515.',
      basis: 'Documented layer: only the mapped site outline, carried back (inferred). No fort wall is drawn.',
      conjecture: 'No plan or description of the fort walls, gates or bastions was found, and the hill is now an island. The wall line, its height and its gates are not drawn. The Ikshvaku monuments of the 3rd century are not drawn either: the originals lie under the reservoir.',
      sources: [], facts: [`${SRC}: a 1491 inscription names Sriratharaja Shingarayya Mahapatra, a Gajapati king Purushottama\'s subordinate, at the fortress; Krishnadevaraya stormed it in 1515.`, 'ancient-history-sites.com "Nagarjunakonda": after 1565 the fortress passed to Golconda, then to Qutb Shahi and Mughal rule.'] },
    { id: 'today', year: 'Today', label: 'Island and relocated monuments', short: 'Today', lens: 'none',
      summary: 'The island in the Nagarjuna Sagar reservoir as OpenStreetMap maps it, with the relocated Ikshvaku-era monuments and the museum (1966) on the hill.',
      basis: 'OSM ways inside the grid; Terrarium DEM. Constructed view: the Maha Chaitya from its written dimensions.',
      conjecture: 'Heights are unknown on the documented layer. Missing: a plan of the medieval fort, the museum footprint, the other relocated structures, and terrain for the full 1.9 km outline. The reservoir level was not found, so the water is not drawn from a source.',
      sources: [], facts: [`${SRC}: the dam was built 1955-1967; the monuments were moved to the top of the hill and to the mainland east of the reservoir; the museum on the hill dates from 1966.`] },
  ];
}
