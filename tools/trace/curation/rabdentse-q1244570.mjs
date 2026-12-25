// Curation for Rabdentse (near Pelling, West Sikkim). Evidence: docs/research/rabdentse-q1244570-pass.md.
// Tier T1 on the documented layer (OSM outline, mapped ruin footprints, paths, terrain); a labelled constructed layer is drawn from written descriptions only.
// The outline is OSM way 409840858 (historic=archaeological_site, about 140 x 150 m): a site boundary, not a surveyed wall. No wall line or gate is mapped.
import { levelInlandWaters, carryOver, bastionRing, rectAt } from './_common.mjs';

export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Rabdentse (near Pelling), West Sikkim: second capital of the Kingdom of Sikkim, 1670-1814. Auto-T1 trace with light curation, tier T1 (outline-only); T2 is blocked on a plan or ASI drawing.',
  'Base: data/traces/rabdentse-q1244570.trace.json (OSM ODbL; Terrarium z15, ~30 m SRTM-derived terrain on a +-225 m grid, so the ridge is smoothed).',
  'Mapped: the site outline (OSM way 409840858), four small mapped ruin footprints, footpaths. Footprints and paths that leave the grid are dropped or clipped.',
  'Constructed layer (eras 1670, 1717 and today, tinted): wall on the mapped outline (1717 fortification), a palace block, three chortens, all from written descriptions; positions of the palace and chortens are assumptions. Heights are assumptions with their rule stated.',
];

const G = 218; // grid is -225..225; keep a margin
const inGrid = (p) => Math.abs(p[0]) < G && Math.abs(p[1]) < G;
const clipSeg = (a, b) => { let t0 = 0, t1 = 1; const dx = b[0] - a[0], dy = b[1] - a[1];
  for (const [p, q] of [[-dx, a[0] + G], [dx, G - a[0]], [-dy, a[1] + G], [dy, G - a[1]]]) { if (p === 0) { if (q < 0) return null; } else { const r = q / p; if (p < 0) { if (r > t1) return null; if (r > t0) t0 = r; } else { if (r < t0) return null; if (r < t1) t1 = r; } } }
  return [[+(a[0] + t0 * dx).toFixed(1), +(a[1] + t0 * dy).toFixed(1)], [+(a[0] + t1 * dx).toFixed(1), +(a[1] + t1 * dy).toFixed(1)]]; };
const clipRuns = (path) => { const runs = []; let cur = [];
  for (let i = 1; i < path.length; i++) { const s = clipSeg(path[i - 1], path[i]); if (!s) { if (cur.length > 1) runs.push(cur); cur = []; continue; }
    if (!cur.length || Math.hypot(cur[cur.length - 1][0] - s[0][0], cur[cur.length - 1][1] - s[0][1]) > 0.5) { if (cur.length > 1) runs.push(cur); cur = [s[0]]; }
    cur.push(s[1]); }
  if (cur.length > 1) runs.push(cur); return runs; };
const len = (p) => p.reduce((s, q, i) => (i ? s + Math.hypot(q[0] - p[i - 1][0], q[1] - p[i - 1][1]) : 0), 0);

export default function curate(T, h) {
  const O = h.byId('outline');
  O.name = 'Rabdentse site outline · mapped (OSM way 409840858)';
  O.note = 'A mapped archaeological-site boundary (about 140 x 150 m), not a surveyed wall; no wall line, gate or tower is mapped.';
  for (const e of [...T.elements]) {
    if (e.kind === 'road' && e.path && !e.path.every(inGrid)) { const runs = clipRuns(e.path); if (!runs.length) { h.remove(e.id); continue; } e.path = runs.sort((a, b) => len(b) - len(a))[0]; e.note = 'Clipped to the terrain grid: the mapped path continues beyond it.'; }
    else if (e.poly && e.kind !== 'outline' && !e.poly.every(inGrid)) h.remove(e.id); // footprints at the grid edge would hang in the air
  }
  try { levelInlandWaters(T, h); } catch (e) { console.error('rabdentse: levelInlandWaters skipped', e.message); }
  for (const id of ['building-15', 'building-16', 'building-17', 'building-20']) { const b = h.byId(id); if (b) { b.name = `Mapped ruin footprint (OSM ${b.src.replace('osm:', '')}) · unnamed`; b.note = 'OSM maps this footprint with no name or use; which ruin it is is not stated by the map.'; } }

  const ALL = ['1670', '1717', 'today'], FORT = ['1717', 'today'];
  const S_WIKI = 'Wikipedia "Rabdentse" (secondary)', S_TRAV = 'travel-video.info "Pelling, Sikkim, Rabdentse - An Open-Air History Book" (secondary)', S_AWM = 'A Wandering Mind "Rabdentse Palace" (blog, secondary)';
  const PAL = h.byId('building-15');
  const palC = PAL ? PAL.poly.reduce((a, p) => [a[0] + p[0] / PAL.poly.length, a[1] + p[1] / PAL.poly.length], [0, 0]) : [0, 30];

  T.constructed = [
    { id: 'c-wall', kind: 'wall', path: O.poly, closed: true, thick: 2.2, merlon: false, src: 'inferred', ev: 'schematic', conf: 0.1, eras: FORT, h: { v: 3, src: 'inferred', note: 'no height is given; 3 m assumed for a stone-faced ridge wall of which only stubs survive; the "over two meters" thickness comes from the travel-video page' },
      name: 'Fortification wall on the mapped outline · schematic, 3 m assumed', basis: `${S_WIKI}: Gurmed Namgyal had Rabdentse fortified from 1717; ${S_TRAV}: walls "over two meters" thick in places. Only fragments of the wall are described and none is mapped, so the wall is drawn on the OSM site outline, which is a boundary, not a survey.` },
    { id: 'c-palace', kind: 'building', poly: PAL ? PAL.poly : rectAt(palC, 14, 24, 0), roof: 'flat', merlon: false, unreachableOk: true, unreachableNote: 'the wall circuit has no sourced gate, so the enclosed palace block cannot be reached on foot in the constructed view; look at it over the wall.', src: PAL ? PAL.src : 'inferred', ev: 'schematic', conf: 0.15, eras: ALL, h: { v: 7, src: 'inferred', note: 'two storeys at about 3.5 m each: the residential area is said to have been double-storeyed (A Wandering Mind); no measured height exists' },
      name: 'Royal palace (northern and southern wings) · schematic, 7 m assumed', basis: `${S_WIKI}: the palace stood at the centre of the fourth courtyard, with a northern wing for the royal family and a southern wing where the king received commoners; ${S_AWM}: the main residential block is believed to have been two storeys. One block is drawn on the largest mapped ruin footprint (OSM way 1257414140), which is the nearest to the centre of the site; that identification is an assumption, and the two wings and the courtyards are not drawn separately.` },
    { id: 'c-dab-lhagang', kind: 'building', poly: rectAt([-32, 50], 8, 8, 0), roof: 'flat', unreachableOk: true, unreachableNote: 'a solid schematic block inside the unwalkable circuit.', src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL, h: { v: 4, src: 'inferred', note: 'low single-storey prayer building assumed; no height given' },
      name: 'Dab Lhagang prayer area (north) · schematic, 4 m assumed', basis: `${S_WIKI}: the northern wing has an open quadrangle with the ruined Dab Lhagang, a prayer and incense place for the royal family. It is placed at the mapped footprint at about 50 m north, as a guess; the source gives no position.` },
    ...[0, 1, 2].map((i) => ({ id: `c-chorten-${i + 1}`, kind: 'tower', at: [+(24 + i * 6).toFixed(1), +(-58 - i * 3).toFixed(1)], r: 1.4, h: { v: 4.5, src: 'inferred', note: 'about 4.5 m assumed for a small stone-and-plaster Tibetan-style chorten; the sources say "three chortens" but give no size' }, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL, unreachableOk: true, unreachableNote: 'a solid schematic chorten shaft; look at it from beside.',
      name: `Chorten ${i + 1} of 3 beside the palace (Namphogang) · schematic, 4.5 m assumed`, basis: `${S_WIKI}: three chortens stand beside the palace on an elevated stone platform (Namphogang) at the mountain edge, where the royal family offered incense; ${S_AWM}: the southern side is the religious complex. Placed in a row near the south end of the mapped path inside the outline; the exact spot is an assumption.` })),
  ];

  // historic eras: the documented layer is only the mapped outline, carried back
  carryOver(T, '1670', ['outline'], { note: 'the present mapped site boundary assumed to match the 1670 site; no early plan was found' });
  carryOver(T, '1717', ['outline'], { note: 'the present mapped site boundary assumed to match the 1717 site; no early plan was found' });

  T.eras = [
    { id: '1670', year: '1670', label: 'Founding by Tensung Namgyal', short: 'Founding 1670', lens: 'none',
      summary: 'Tensung Namgyal, second Chogyal, moves the capital of Sikkim from Yuksom to the ridge at Rabdentse and builds a palace with chortens.',
      basis: 'Documented layer: only the mapped site outline, carried back (inferred). Constructed layer: written descriptions only (palace block, prayer quadrangle, three chortens).',
      conjecture: 'No early plan or description of the first buildings was found, and the sources do not say which structures stood in 1670: palace and chortens are drawn in every era because they are described only in general. The wall is not drawn in 1670 (fortification is dated 1717). Positions of the palace and chortens inside the outline are assumptions.',
      sources: [], facts: [`${S_WIKI}: Rabdentse was founded in 1670 by Tensung Namgyal, who moved the capital from Yuksom (blogs and other pages give the move as about 1680, a conflict between sources).`] },
    { id: '1717', year: '1717', label: 'Fortified under Gurmed Namgyal', short: 'Fortified 1717', lens: 'none',
      summary: 'Gurmed Namgyal (from 1717) has Rabdentse fortified against Gurkha and Bhutanese attack; the capital stays here until the 1790s.',
      basis: 'Documented layer: only the mapped site outline, carried back (inferred). Constructed layer: a wall on the outline from written descriptions, with the palace and chortens.',
      conjecture: 'The wall line, height and thickness are assumptions: only wall remnants, "over two meters" thick in places, are described, and no gate, tower or bastion is placed because no source gives one. Not drawn: the courtyards, guard room, kitchen and assembly room that ASI excavation is said to have found, the throne stones, the Taphap Chorten at the entry, and the Risum Gompa slab, because none has a source position.',
      sources: [], facts: [`${S_WIKI}: Gurmed Namgyal (reigned from 1717) fortified Rabdentse against Gurkha and Bhutanese invasions; Nepal invaded repeatedly in the reign of Phuntsog Namgyal II (from 1733).`] },
    { id: 'today', year: 'Today', label: 'Ruins as mapped', short: 'Today', lens: 'none',
      summary: 'The ASI-protected ruins on the ridge near Pelling as OpenStreetMap maps them: wall stubs, palace foundations and three chortens, on Terrarium terrain.',
      basis: 'OSM ways inside the grid, Terrarium DEM. Constructed view: written descriptions only.',
      conjecture: 'Heights are unknown (kerb-high) on the documented layer. Missing: a site plan with the wall circuit, gates, courtyards and chortens; the position of each named feature; wall heights. The built view shows the 1717 fortification as the wall stubs were once complete, which is not what survives.',
      sources: [], facts: [`${S_WIKI}: the capital moved to Tumlong after 1793 and Rabdentse fell to ruin (end date given as 1814); the Archaeological Survey of India protects the site as a monument of national importance.`] },
  ];
}
