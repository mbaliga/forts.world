// Curation for Korigad / Koraigad fort (Pune district, Maharashtra). Evidence: docs/research/korigad-q378531-pass.md.
// Tier T1 on the documented layer: OSM outline (way 97391941, "Korighad Fort"), the named trek route, three mapped ponds, terrain.
// No plan was found. A labelled constructed layer (rampart, bastions, main gate) is drawn from written descriptions only.
import { carryOver, levelInlandWaters, bastionRing, gateTowers, sampleAlong } from './_common.mjs';

export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Korigad (Koraigad) fort, Pune district, Maharashtra. Auto-T1 trace with light curation, tier T1 (outline-only); T2 is blocked on a plan or survey.',
  'Base: data/traces/korigad-q378531.trace.json (OSM ODbL; Terrarium z15, ~30 m SRTM-derived terrain, so scarps are smoothed).',
  'The outline is OSM way 97391941 (tagged historic=fort, no wikidata), a plateau-rim polygon about 4.5 km round, longer than the ~2 km wall walk the sources describe; it reaches about 520 m south and 455 m north of the centre while the terrain grid ends at 450 m, so the constructed wall is clipped to the grid.',
  'Mapped and kept: the outline, the named "Koraigad Trek Route" (OSM way 96974917) and nearby paths, three ponds (one named "Koraigad fort pond"), one building outside the outline. Constructed layer (tinted): rampart, round bastions, main gate where the trek route reaches the rim. Heights are assumptions with their rule stated.',
];

const LIM = 440;
const inG = (p) => Math.abs(p[0]) <= LIM && Math.abs(p[1]) <= LIM;
// split a ring into runs that stay inside the terrain grid (the ring is rotated to start at an outside vertex)
function runsInGrid(ring) {
  const s = ring.findIndex((p) => !inG(p)); if (s < 0) return [ring];
  const R = [...ring.slice(s), ...ring.slice(0, s)], out = []; let cur = [];
  for (const p of R) { if (inG(p)) cur.push(p); else { if (cur.length > 2) out.push(cur); cur = []; } }
  if (cur.length > 2) out.push(cur);
  return out;
}
const area2 = (p) => p.reduce((a, q, i) => { const r = p[(i + 1) % p.length]; return a + q[0] * r[1] - r[0] * q[1]; }, 0);

export default function curate(T, h) {
  const O = h.byId('outline');
  O.name = 'Fort outline · mapped (OSM way 97391941, "Korighad Fort")';
  try { levelInlandWaters(T, h); } catch (e) { console.error('korigad: levelInlandWaters skipped', e.message); }

  // elements that leave the terrain grid hang in the air: clip roads to their in-grid stretch, drop footprints outside it
  const dropped = [];
  for (const e of [...T.elements]) {
    if (e.kind === 'road') {
      if (e.path.every(inG)) continue;
      let best = [], cur = [];
      for (const p of e.path) { if (inG(p)) cur.push(p); else { if (cur.length > best.length) best = cur; cur = []; } }
      if (cur.length > best.length) best = cur;
      if (best.length < 2) { h.remove(e.id); dropped.push(e.id); } else { e.path = best; e.note = `${e.note ? e.note + ' ' : ''}Clipped to the terrain grid.`; }
    } else if (e.kind === 'building' && !e.poly.every(inG)) { h.remove(e.id); dropped.push(e.id); }
  }

  // constructed rampart on the mapped outline, in runs inside the grid, oriented clockwise so the outer side is on the left of travel
  const ring = area2(O.poly) > 0 ? [...O.poly].reverse() : [...O.poly];
  const runs = runsInGrid(ring);

  // main gate: where the mapped trek route ends at the rim (nearest outline point to its upper end)
  const trek = h.byId('road-3'), end = trek.path[trek.path.length - 1];
  let best = [1e9, null, 0];
  runs.forEach((r, k) => { for (let i = 0; i < r.length - 1; i++) { const a = r[i], b = r[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], l2 = dx * dx + dy * dy || 1, u = Math.max(0, Math.min(1, ((end[0] - a[0]) * dx + (end[1] - a[1]) * dy) / l2)), q = [a[0] + u * dx, a[1] + u * dy], d = Math.hypot(end[0] - q[0], end[1] - q[1]); if (d < best[0]) best = [d, q, k]; } });
  const GATE = best[1].map((v) => +v.toFixed(1)), GRUN = best[2];

  const ALL = ['1657', '1818', 'today'];
  const WIKI = 'Wikipedia "Korigad"', OUT = 'Outlook Traveller "Korigad Fort: A Monsoon-Perfect Sahyadri Trek" (sponsored)';
  const SRC = `${WIKI} and ${OUT} (secondary)`;
  const wallH = { v: 5, src: 'inferred', note: 'no wall height is given in the sources read; 5 m is an assumed height for a hill-fort curtain on a scarp edge' };
  T.constructed = [
    ...runs.map((r, k) => ({ id: `c-wall-${k + 1}`, kind: 'wall', path: r, closed: false, thick: 3, merlon: true, unreachableOk: true, unreachableNote: 'the schematic rampart runs along the plateau rim above a scarp; its place marker falls on the drop side and cannot be walked to. Look at it from the plateau.', src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL, h: wallH,
      name: `Rampart on the mapped outline, part ${k + 1} · schematic, 5 m assumed`, basis: `${SRC}: the perimeter wall is described as intact and walkable for about 2 km, with bastions, gateways and parapets. No wall line is mapped, so the rampart is drawn on the OSM outline (a plateau-rim polygon, longer than 2 km), clipped to the terrain grid; the real wall course is not documented here.` })),
    ...runs.flatMap((r, k) => bastionRing({ path: r, closed: false, spacing: 140, r: 4, h: 7, hNote: 'assumed a little above the 5 m rampart', eras: ALL, idPrefix: `c-bastion-${k + 1}`, avoid: [[GATE[0], GATE[1], 30]],
      basis: `${SRC}: the rampart has bastions. Their number, form and positions are not given: spacing is regular and the round plan is a schematic choice, not evidence.` })),
    { id: 'c-gate', kind: 'gate', wall: `c-wall-${GRUN + 1}`, at: GATE, w: 4, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL,
      name: 'Main gate · schematic opening', basis: `${SRC}: a massive main gate, intact, reached by stone steps from the approach path. Its true position is not documented; the 4 m opening is cut where the mapped Koraigad Trek Route (OSM way 96974917) reaches the outline, ${best[0].toFixed(0)} m from its end.` },
    ...gateTowers({ wallPath: runs[GRUN], gateAt: GATE, id: 'c-gtower', r: 3.5, h: 8, hNote: 'assumed taller than the 5 m rampart for a massive gate', gap: 6, eras: ALL,
      basis: `${SRC}: a massive main gate, intact. Flanking towers are a schematic reading of "massive"; the gate form is not described in the sources read.` }),
  ];

  // historic eras: only the mapped outline carried back; ponds and the trek route are modern map content
  carryOver(T, '1657', ['outline'], { note: 'the present mapped outline assumed unchanged since 1657; no early plan was found' });
  carryOver(T, '1818', ['outline'], { note: 'the present mapped outline assumed unchanged since 1818; no early plan was found' });

  T.eras = [
    { id: '1657', year: '1657', label: "Shivaji's Koraigad", short: 'Shivaji 1657', lens: 'none',
      summary: 'The hill fort as it entered the Maratha kingdom in 1657: a walled plateau about 923 m above sea level, with a massive main gate. It was already old; its construction date is unknown but thought to predate 1500.',
      basis: 'Documented layer: only the mapped outline, carried back (inferred). Constructed layer: written descriptions of the present rampart, assumed to apply.',
      conjecture: 'The sources describe the fort as seen today; what stood in 1657 is not documented. Wall course, heights, bastions and the main gate position are assumptions. Not drawn: the Korai Devi temple and the Vishnu and Shiva shrines, the six cannons, the two plateau lakes as a dated feature, and the ruined older structures, because no source gives a position.',
      sources: [], facts: [`${WIKI}: in 1657 Shivaji took the fort into his kingdom with Lohagad, Visapur, Tung and Tikona; construction date unknown, probably before 1500.`] },
    { id: '1818', year: '1818', label: 'British siege', short: 'Siege 1818', lens: 'none',
      summary: 'March 1818, Third Anglo-Maratha War: Colonel Prother besieged the fort from 11 March without result; on 14 March the stored ammunition blew up, said to be set off by a stray cannonball, and the fort passed to the British.',
      basis: 'Documented layer: only the mapped outline, carried back (inferred). Constructed layer: the same schematic rampart and gate.',
      conjecture: 'No plan of the siege, battery positions or the magazine site was read. Not drawn: the magazine, damage from the explosion, siege works.',
      sources: [], facts: [`${WIKI} and ${OUT}: siege began 11 March 1818 under Colonel Prother; the fort fell on 14 March after the garrison ammunition ignited.`] },
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'The site as OpenStreetMap maps it now on Terrarium terrain: the plateau outline, the Koraigad Trek Route and three ponds. The rampart is described as largely intact and walkable in full.',
      basis: 'OSM ways inside the terrain grid; Terrarium DEM. Constructed view: written descriptions only.',
      conjecture: 'Heights are unknown (kerb-high) on the documented layer. Missing: a plan with the wall course, bastions, the gate and the temples; wall heights; the position of the Korai Devi temple and cannons.',
      sources: [], facts: [`${WIKI}: the fort is a trek of about 3 to 4 hours from Peth Shahpur (about 1 km north); the Korai Devi temple holds a lamp tower about 3 ft high; six cannons, the largest called Laxmi Toph, lie near it.`] },
  ];
  T.__dropped = dropped;
}
