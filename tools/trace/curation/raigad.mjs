// Curation for Raigad (Raigad district), Maharashtra. Evidence: docs/research/raigad-pass.md.
// Tier T1 on the documented layer (OSM outline and perimeter-wall line, mapped tanks, five mapped palace/court/ministers' buildings, terrain);
// a labelled constructed layer is drawn from written descriptions only. The only plan found (Commons "Raigad Fort Map.jpg", public domain) could not be downloaded (HTTP 429): a lead, not used.
import { levelInlandWaters, carryOver, bastionRing, rectAt } from './_common.mjs';

export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Raigad, Raigad district, Maharashtra. Auto-T1 trace with light curation, tier T1 (outline and wall line); T2 is blocked on a plan.',
  'Base: data/traces/raigad.trace.json (OSM ODbL; Terrarium z15, ~30 m SRTM-derived terrain, so cliffs are smoothed).',
  'The outline and perimeter wall are OSM way 604528475 (Q3626515). Mapped and kept: Gangasagar Talav, Hatti Talav, two small tanks, the Raj Darbar, Queen\'s Palace, Raj Mahal and two "Ashtapradhan Wade" buildings, the market zone, the Rayri caves marker.',
  'The terrain grid is 900 m wide but the outline reaches about 1670 m east and 910 m west of the centre: only the central part of the fort is covered. Wall and road lines are clipped to the grid, footprints that leave it are dropped; a base trace of radius about 1700 m is needed for the whole ridge.',
  'Constructed layer (eras 1674 and today, tinted): rampart on the clipped wall line, a few round bastions, the Raj Darbar, Raj Mahal and Queen\'s Palace at their mapped footprints. No gate is drawn: Maha Darwaja, Nagarkhana, Palkhi and Mena gates, Hirkani buruj, Takmak Tok and the Jagadishwar temple have no mapped position inside the grid.',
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
const plen = (p) => p.reduce((s, q, i) => (i ? s + Math.hypot(q[0] - p[i - 1][0], q[1] - p[i - 1][1]) : 0), 0);

export default function curate(T, h) {
  const O = h.byId('outline');
  O.name = 'Raigad Fort outline · mapped (OSM way 604528475)';
  O.note = 'The OSM outline (historic=fort, Q3626515). It reaches about 1670 m east and 910 m west of the centre; the terrain grid is only 450 m either side, so the outline is drawn as mapped but the ground under it is covered in the middle only.';
  // clip / drop what leaves the grid
  const dropped = [];
  for (const e of [...T.elements]) {
    if (e.kind === 'outline' || e.id === 'outline-wall') continue;
    if ((e.kind === 'road' || e.kind === 'waterway') && e.path && !e.path.every(inGrid)) { const runs = clipRuns(e.path); if (!runs.length) { dropped.push(e.id); h.remove(e.id); continue; } e.path = runs.sort((a, b) => b.length - a.length)[0]; e.note = `${e.note ? e.note + ' ' : ''}Clipped to the terrain grid.`; continue; }
    if (e.poly && !e.poly.every(inGrid)) { dropped.push(e.id); h.remove(e.id); }
  }
  // the perimeter wall: clip the closed ring to the grid, one wall element per run
  const ring = [...O.poly, O.poly[0]];
  const runs = clipRuns(ring).filter((r) => plen(r) > 15).sort((a, b) => plen(b) - plen(a));
  const W0 = h.byId('outline-wall');
  const wallIds = [];
  runs.forEach((r, i) => {
    const id = i ? `outline-wall-${i + 1}` : 'outline-wall';
    if (i) h.add({ ...W0, id, path: r, closed: false }); else { W0.path = r; W0.closed = false; }
    const e = h.byId(id); e.name = `Perimeter wall (part ${i + 1}) · line mapped, elevation unknown`; e.note = 'OSM barrier=wall on the outline; no height tag. Clipped to the terrain grid.'; wallIds.push(id);
  });
  try { levelInlandWaters(T, h); } catch (e) { console.error('raigad: levelInlandWaters skipped', e.message); }
  h.byId('water-14').name = 'Gangasagar Talav · mapped (OSM way 1389889872)';
  h.byId('water-15').name = 'Hatti Talav · mapped (OSM way 1389894807)';
  const mapped = (id) => h.byId(id);
  const darbar = mapped('building-21'), queen = mapped('building-22'), rajm = mapped('building-23');

  const keep = ['outline', ...wallIds, 'water-14', 'water-15', 'water-26', 'water-27', 'building-21', 'building-22', 'building-23', 'building-24', 'building-25'].filter((id) => T.elements.some((e) => e.id === id));
  carryOver(T, '1674', keep, { note: 'the present mapped line and footprints are assumed unchanged since 1674; no earlier plan was found (the palace stood in wood, so the mapped footprints are the stone bases)' });

  const ALL = ['1674', 'today'], C74 = ['1674'];
  const WIKI = 'Wikipedia "Raigad Fort" (secondary)', AHS = 'ancient-history-sites.com "Raigad Fort" (secondary)';
  const bb = (poly) => { const xs = poly.map((p) => p[0]), ys = poly.map((p) => p[1]); return [xs.reduce((a, b) => a + b) / xs.length, ys.reduce((a, b) => a + b) / ys.length]; };
  T.constructed = [
    ...runs.map((r, i) => ({ id: `c-wall-${i + 1}`, kind: 'wall', path: r, closed: false, thick: 4, merlon: true, src: 'osm:way/604528475', ev: 'schematic', conf: 0.1, eras: ALL,
      h: { v: 5, src: 'inferred', note: 'no rampart height was found in any source read (the 20-21 m figure is for the Maha Darwaja bastions only); 5 m is an assumed curtain on a cliff-edged summit' },
      name: `Rampart part ${i + 1} · schematic, 5 m assumed`, basis: `${WIKI} and ${AHS}: the fort has walls, ruined towers and bastions on a summit with cliffs on three sides. Drawn on the mapped OSM perimeter wall line (way 604528475), clipped to the terrain grid; the real wall circuit, thickness and height are not documented.` })),
    ...runs.flatMap((r, i) => bastionRing({ path: r, closed: false, spacing: 140, r: 6, h: 7, hNote: 'assumed a little above the 5 m curtain; no bastion height was read', eras: ALL, idPrefix: `c-bastion-${i + 1}`, src: 'inferred',
      basis: `${WIKI}: walls and bastions survive, including Hirkani buruj over a cliff. The real bastion positions are not mapped; these round bastions stand at regular intervals along the mapped wall line and are an illustration, not evidence.` })),
    { id: 'c-darbar', kind: 'building', poly: darbar.poly, src: darbar.src, ev: 'schematic', conf: 0.2, eras: C74, roof: 'flat', merlon: false, h: { v: 7, src: 'inferred', note: 'assumed single-storey timber hall on a stone base; no height read' },
      name: 'Raj Darbar (court hall) · schematic, 7 m assumed', basis: `${WIKI} and ${AHS}: the royal court faces the Nagarkhana gate and the throne faces east; Shivaji was crowned here on 6 June 1674; the main palace was of wood, so only stone bases survive. Footprint is the OSM building (${darbar.src.replace('osm:', 'OSM ')}); the form is an assumption.`,
      unreachableOk: true, unreachableNote: 'a solid schematic hall block with no door drawn; look at it from outside.' },
    { id: 'c-raj-mahal', kind: 'building', poly: rajm.poly, src: rajm.src, ev: 'schematic', conf: 0.2, eras: C74, roof: 'flat', h: { v: 7, src: 'inferred', note: 'assumed timber palace of one to two storeys on a stone base; no height read' },
      name: 'Raj Mahal (palace) · schematic, 7 m assumed', basis: `${WIKI}: the main palace was built of wood and only its stone base pillars survive. Footprint is the OSM building named Raj Mahal (${rajm.src.replace('osm:', 'OSM ')}); the superstructure is drawn as a plain flat block.`,
      unreachableOk: true, unreachableNote: 'a solid schematic palace block with no door drawn; look at it from outside.' },
    { id: 'c-queens-palace', kind: 'building', poly: queen.poly, src: queen.src, ev: 'schematic', conf: 0.2, eras: C74, roof: 'flat', h: { v: 5, src: 'inferred', note: 'assumed single storey; no height read' },
      name: "Queen's quarters · schematic, 5 m assumed", basis: `${WIKI} and ${AHS}: the queen's quarters had six windowless chambers, each with its own latrine; the palace was wooden and only bases remain. Footprint is the OSM building "Queen's Palace" (${queen.src.replace('osm:', 'OSM ')}); chambers are not drawn.`,
      unreachableOk: true, unreachableNote: 'a solid schematic block with no door drawn; look at it from outside.' },
  ];
  void bb; void rectAt;

  T.eras = [
    { id: '1674', year: '1674', label: "Shivaji's capital", short: 'Coronation 1674', lens: 'none',
      summary: "Raigad (Rairy) as Shivaji's capital: taken from the More family in 1656, enlarged under his chief engineer Hiroji Indulkar, and the scene of his coronation on 6 June 1674.",
      basis: 'Documented layer: the mapped outline, wall line, tanks and palace-site footprints carried back (inferred). Constructed layer: written descriptions only.',
      conjecture: 'No plan or survey was read. Not drawn: the Maha Darwaja and its 20-21 m flanking bastions, the Nagarkhana, Palkhi and Mena gates, Hirkani buruj, Takmak Tok, the bazaar street, the Jagadishwar temple, the three watchtowers and the granaries, because none has a mapped or plan position inside the terrain grid. Wall height, bastion positions and the timber superstructure are assumptions.',
      sources: [], facts: [`${AHS}: Shivaji took the fort from the More ruler in 1656 and enlarged it; Hiroji Indulkar was chief engineer; crowned 6 June 1674 and the fort became the capital.`, `${WIKI}: the Maha Darwaja was flanked by bastions about 20-21 m high and closed at sunset; the main palace was of wood.`] },
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'The summit as OpenStreetMap maps it now on Terrarium terrain: perimeter wall line, Gangasagar and Hatti tanks, palace and ministers\' house sites, market zone and paths.',
      basis: 'OSM ways and nodes inside the 450 m window; Terrarium DEM. Constructed view: written descriptions only.',
      conjecture: 'Heights are unknown (kerb-high) on the documented layer. The terrain grid covers only the middle of the fort (outline reaches about 1670 m east); the wall and roads are clipped. Missing: a plan with gates and bastions, and mapped positions for the named gates and temple.',
      sources: [], facts: [`${AHS}: the Marathas lost the fort to the Mughals in 1689, regained it in 1739, and the East India Company took it in 1818 after the Third Anglo-Maratha War, when British artillery damaged it.`] },
  ];
}
