// Curation for Rangana (Rangna) Fort, Bhudargad, Kolhapur/Sindhudurg border. Evidence: docs/research/rangna-fort-q97142815-pass.md.
// Tier T1 on the documented layer (OSM outline way 119980736, one mapped tank, terrain); no plan found.
// Constructed layer: a schematic rampart on the part of the outline inside the 900 m terrain window; nothing else is positioned by any source.
import { levelInlandWaters, carryOver } from './_common.mjs';

export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Rangana Fort, Kolhapur/Sindhudurg border, Maharashtra. Auto-T1 trace with light curation, tier T1 (outline, one mapped tank); T2 is blocked on a plan.',
  'Base: data/traces/rangna-fort-q97142815.trace.json (OSM ODbL; Terrarium z15 ~30 m terrain).',
  'Outline is OSM way 119980736; most of it lies outside the 900 m window, so only the in-window part can be drawn.',
  'Constructed layer (eras 1187 and today, tinted): rampart along the in-window outline from written descriptions (Wikipedia, Durg Bharari). No gate or bastion is placed: none has a source position.',
];

// clip a closed ring to the square |x|,|y| <= L; returns open polylines
function clipRing(ring, L) {
  const inside = (p) => Math.abs(p[0]) <= L && Math.abs(p[1]) <= L;
  const seg = (a, b) => { let t0 = 0, t1 = 1; const d = [b[0] - a[0], b[1] - a[1]];
    for (const [p, q] of [[-d[0], a[0] + L], [d[0], L - a[0]], [-d[1], a[1] + L], [d[1], L - a[1]]]) {
      if (p === 0) { if (q < 0) return null; } else { const r = q / p; if (p < 0) { if (r > t1) return null; t0 = Math.max(t0, r); } else { if (r < t0) return null; t1 = Math.min(t1, r); } } }
    return [[a[0] + d[0] * t0, a[1] + d[1] * t0], [a[0] + d[0] * t1, a[1] + d[1] * t1]]; };
  const out = []; let cur = [];
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i], b = ring[(i + 1) % ring.length], s = seg(a, b);
    if (!s) { if (cur.length > 1) out.push(cur); cur = []; continue; }
    if (!cur.length) cur.push(s[0]);
    cur.push(s[1]);
    if (!inside(b)) { if (cur.length > 1) out.push(cur); cur = []; }
  }
  if (cur.length > 1) out.push(cur);
  return out.map((l) => l.map((p) => [+p[0].toFixed(1), +p[1].toFixed(1)]));
}

export default function curate(T, h) {
  const O = h.byId('outline');
  O.name = 'Fort outline · mapped (OSM way 119980736); mostly outside this window';
  try { levelInlandWaters(T, h); } catch (e) { console.error('rangna: levelInlandWaters skipped', e.message); }
  const wat = h.byId('water-1'); if (wat) wat.name = 'Tank or lake · mapped (OSM water polygon; the sources describe a large lake and several tanks, not identified)';

  const ALL = ['1187', 'today'];
  const SRC1 = 'Wikipedia "Rangana Fort" (laterite; built 12th century by Shilahara Bhoja II; two gates, a large lake)';
  const SRC2 = 'Durg Bharari "Rangana" (about 2.5 x 1.25 km; walls on the cliff-side and across the entrance, named gates and bastions; repaired 1670-71; bombarded 1844)';
  const parts = clipRing(O.poly, 440).filter((l) => l.length > 2);
  T.constructed = parts.map((p, i) => ({
    id: `c-wall-${i + 1}`, kind: 'wall', path: p, closed: false, thick: 3, merlon: true, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL,
    h: { v: 6, src: 'inferred', note: 'assumed 6 m: no wall height is given by the sources read; a modest laterite rampart' },
    name: `Rampart on the mapped outline, part ${i + 1} · schematic, 6 m assumed`,
    basis: `${SRC1}; ${SRC2}. The sources describe walls at gates and cliff edges, not a continuous circuit; the line follows the OSM outline and is an assumption.`,
  }));

  carryOver(T, '1187', ['outline', 'water-1'].filter((id) => h.byId(id)), { note: 'the present mapped line assumed unchanged since the 12th-century foundation; no earlier plan was found' });

  T.eras = [
    { id: '1187', year: '1187', label: 'Shilahara hill fort', short: 'Founding', lens: 'none',
      summary: 'A laterite hill fort on the Sahyadri ridge, founded in the 12th century by Bhoja II of the Shilahara dynasty and later held by Bahmani, Adilshahi, Maratha and Kolhapur rulers.',
      basis: 'Documented layer: only the mapped outline and tank, carried back (inferred). Constructed layer: written descriptions only.',
      conjecture: 'No plan, survey or early view was read. Not drawn: the Ganesh, Hanumant, Yashwant, Konkan and main double gates, the named bastions (including the Hattisond pair), tanks and stepwells, Nimbalkar Wada, temples and palace, for lack of positions. Wall height is assumed. The outline beyond the 900 m window is not drawn.',
      sources: [], facts: [`${SRC1}: founded 1187 (Durg Bharari date).`, `${SRC2}: repairs recorded 1670-71.`] },
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'The in-window part of the site as OpenStreetMap maps it, on Terrarium terrain. Much of the fabric is ruined, notably after the British bombardment of 1844.',
      basis: 'OSM ways inside the window; Terrarium DEM. Constructed view: written descriptions only.',
      conjecture: 'Heights are unknown on the documented layer. Missing: a plan with gates, bastions and tanks; wall heights; extent of collapse.',
      sources: [], facts: [`${SRC2}: British bombardment 9 Dec 1844 caused major structural damage.`] },
  ];
}
