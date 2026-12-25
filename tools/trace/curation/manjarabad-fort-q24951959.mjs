// Curation for Manjarabad Fort (Sakleshpur, Hassan district), Karnataka. Evidence: docs/research/manjarabad-fort-q24951959-pass.md.
// Tier T1 on the documented layer (OSM outline relation 5419632, a 16-vertex eight-point star about 125 m across, and terrain);
// a labelled constructed layer is drawn from written descriptions only.
import { levelInlandWaters, carryOver, bastionRing, gateTowers } from './_common.mjs';

export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Manjarabad Fort (Sakleshpur, Hassan district), Karnataka. Auto-T1 trace with light curation, tier T1 (outline-only); T2 is blocked on a plan.',
  'Base: data/traces/manjarabad-fort-q24951959.trace.json (OSM ODbL; Terrarium z15, ~30 m SRTM-derived terrain, so the hilltop is smoothed).',
  'The outline is OSM relation 5419632 (historic=archaeological_site), an eight-pointed star about 125 m across; no separate wall, gate or building is mapped.',
  'Constructed layer (era 1792 and today, tinted): rampart on the star outline, an arrowhead bastion at each of the eight points, one gate with a tower pair where the mapped track meets the outline. Heights are assumptions with their rule stated.',
];

export default function curate(T, h) {
  const O = h.byId('outline');
  O.name = 'Fort outline · mapped star (OSM relation 5419632)';
  try { levelInlandWaters(T, h); } catch (e) { console.error('manjarabad: levelInlandWaters skipped', e.message); }

  const ALL = ['1792', 'today'];
  const SRC = 'Wikipedia "Manjarabad Fort", Deccan Herald "A star-shaped wonder", Live History India "Tipu Sultan\'s Star-Shaped Fort" (secondary)';
  // star points = outline vertices farther from the centroid than the mean radius
  const poly = O.poly, cx = poly.reduce((s, p) => s + p[0], 0) / poly.length, cy = poly.reduce((s, p) => s + p[1], 0) / poly.length;
  const rad = poly.map((p) => Math.hypot(p[0] - cx, p[1] - cy)), mean = rad.reduce((a, b) => a + b, 0) / rad.length;
  const tips = poly.filter((_, i) => rad[i] > mean);

  // gate: the end of the mapped track nearest the outline, snapped to the outline
  const trk = T.elements.find((e) => e.id === 'road-1') || T.elements.find((e) => e.kind === 'road');
  let gate = null, gd = 1e9;
  if (trk) for (const end of [trk.path[0], trk.path[trk.path.length - 1]]) for (let j = 0; j < poly.length; j++) {
    const a = poly[j], b = poly[(j + 1) % poly.length], dx = b[0] - a[0], dy = b[1] - a[1], l2 = dx * dx + dy * dy || 1, u = Math.max(0.15, Math.min(0.85, ((end[0] - a[0]) * dx + (end[1] - a[1]) * dy) / l2)), q = [a[0] + u * dx, a[1] + u * dy], d = Math.hypot(end[0] - q[0], end[1] - q[1]);
    if (d < gd) { gd = d; gate = [+q[0].toFixed(1), +q[1].toFixed(1)]; }
  }

  T.constructed = [
    { id: 'c-wall', kind: 'wall', path: poly, closed: true, thick: 4, merlon: true, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL, h: { v: 8, src: 'inferred', note: 'no wall height was read in a written source (the Wikipedia infobox gives 19.26 with no unit and is not used); 8 m is a plain assumption for a granite hill-fort curtain with outward-sloping faces' },
      name: 'Rampart on the mapped star outline · schematic, 8 m assumed', basis: `${SRC}: granite and lime-mortar outer walls sloping outward, built 1792. No wall line is mapped, so the rampart follows the OSM site outline, which is a boundary and not a survey.` },
    ...tips.map((p, i) => ({ id: `c-bastion-${i + 1}`, kind: 'building', poly: (() => { const a = Math.atan2(p[1] - cy, p[0] - cx), r = 5, ca = Math.cos(a), sa = Math.sin(a); return [[0, 0], [-2 * r, r], [-2 * r, -r]].map(([x, y]) => [+(p[0] + x * ca - y * sa).toFixed(1), +(p[1] + x * sa + y * ca).toFixed(1)]); })(), roof: 'flat', merlon: true, unreachableOk: true, unreachableNote: 'a solid schematic bastion block with no stair or door drawn; look at it from the rampart line.', src: 'inferred', ev: 'schematic', conf: 0.15, eras: ALL, h: { v: 9, src: 'inferred', note: 'assumed 1 m above the 8 m rampart so the arrowhead reads as a bastion' },
      name: `Arrowhead bastion ${i + 1} · schematic, 9 m assumed`, basis: `${SRC}: the star is formed by arrowhead-shaped bastions on the Vauban pattern. One is drawn at each of the eight mapped star points; its size is an assumption.` })),
  ];
  if (gate) {
    T.constructed.push({ id: 'c-gate', kind: 'gate', wall: 'c-wall', at: gate, w: 5, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL, name: 'Main gate · schematic opening', basis: `${SRC}: a stepped path leads to an arched main entrance and a second gateway into the courtyard. A 5 m opening is cut where the mapped track (OSM) meets the outline; the true gate position is not documented.` });
    T.constructed.push(...gateTowers({ wallPath: [...poly, poly[0]], gateAt: gate, id: 'c-gtower', r: 3, h: 10, hNote: 'assumed a little above the 8 m rampart', gap: 6, eras: ALL,
      basis: `${SRC}: ornately arched gateways with columns. Flanking towers are a schematic device at the guessed gate position.` }));
  }
  T.constructed = T.constructed.filter(Boolean);

  T.diffs ||= {};
  carryOver(T, '1792', ['outline'], { note: 'the present mapped star outline assumed unchanged since 1792; no plan was found' });

  T.eras = [
    { id: '1792', year: '1792', label: "Tipu Sultan's fort", short: 'Tipu 1792', lens: 'none',
      summary: 'Eight-pointed star fort on a hill, built in 1792 for Tipu Sultan with French help to control the Mangalore to Coorg and Srirangapatna road: granite outer walls sloping outward, arrowhead bastions, a stepped approach to an arched gate.',
      basis: 'Documented layer: only the mapped star outline, carried back (inferred). Constructed layer: written descriptions only.',
      conjecture: 'No plan, survey or early view was read. Wall height, bastion size and gate position are assumptions. Not drawn: the cross-shaped central tank, the stepped well, the two underground magazines, the moat, the brick barracks, armoury and stores and the arched guard cells, because no source gives a position or size.',
      sources: [], facts: [`${SRC}: built 1792 by Tipu Sultan with French engineers; eight-pointed star; granite and lime mortar outside, fired brick inside; a moat is reported.`] },
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'The site as OpenStreetMap maps it now, on Terrarium terrain: the star outline and the nearby tracks. The fort is protected, partly restored and in ruins.',
      basis: 'OSM relation 5419632 and nearby ways; Terrarium DEM. Constructed view: written descriptions only.',
      conjecture: 'Heights are unknown (kerb-high) on the documented layer. Missing: a plan of the interior, gate positions, the tank, well and magazines, wall heights.',
      sources: [], facts: [`${SRC}: open to visitors, partly restored; no record of a significant battle; a tunnel to Srirangapatna is local legend with no remains.`] },
  ];
}
