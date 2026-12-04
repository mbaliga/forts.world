// Curation for Narwar Fort, Shivpuri district, Madhya Pradesh (daily run 2026-12-05). Evidence and gaps: docs/research/narwar-pass.md.
// Tier T1 on the documented layer (OSM fort outline only, terrain); a labelled constructed layer (rampart and bastions on the outline) is drawn from written descriptions only.
import { carryOver, bastionRing } from './_common.mjs';

export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Narwar Fort, Shivpuri district, Madhya Pradesh. Auto-T1 trace with light curation, tier T1 (outline-only); T2 is blocked on a plan.',
  'Base: data/traces/narwar.trace.json (OSM ODbL; Terrarium z15, ~30 m SRTM-derived terrain). The outline is OSM way 1245644290 (Narwar Fort, Q6966512) and reaches about 1250 m, but the terrain grid is only 900 m square (x,y -450..450):',
  'the outline is kept as mapped, the one mapped road lies wholly outside the grid and is dropped. A base trace of radius about 1300 m (offset towards the south, outline spans x -706..627, y -1250..950) is needed to cover the whole fort.',
  'Constructed layer (eras c. 1500 and today, tinted): a rampart and round bastions on the parts of the outline inside the grid, heights assumed. No gate is drawn: none is mapped.',
];

const G = 442; // trace grid is -450..450; keep a margin
const inGrid = (p) => Math.abs(p[0]) < G && Math.abs(p[1]) < G;
const clipSeg = (a, b) => { let t0 = 0, t1 = 1; const dx = b[0] - a[0], dy = b[1] - a[1];
  for (const [p, q] of [[-dx, a[0] + G], [dx, G - a[0]], [-dy, a[1] + G], [dy, G - a[1]]]) { if (p === 0) { if (q < 0) return null; } else { const r = q / p; if (p < 0) { if (r > t1) return null; if (r > t0) t0 = r; } else { if (r < t0) return null; if (r < t1) t1 = r; } } }
  return [[+(a[0] + t0 * dx).toFixed(1), +(a[1] + t0 * dy).toFixed(1)], [+(a[0] + t1 * dx).toFixed(1), +(a[1] + t1 * dy).toFixed(1)]]; };
const clipRuns = (path, closed) => { const P = closed ? [...path, path[0]] : path, runs = []; let cur = [];
  for (let i = 1; i < P.length; i++) { const s = clipSeg(P[i - 1], P[i]); if (!s) { if (cur.length > 1) runs.push(cur); cur = []; continue; }
    if (!cur.length || Math.hypot(cur[cur.length - 1][0] - s[0][0], cur[cur.length - 1][1] - s[0][1]) > 0.5) { if (cur.length > 1) runs.push(cur); cur = [s[0]]; }
    cur.push(s[1]); }
  if (cur.length > 1) runs.push(cur); return runs; };
const len = (p) => p.reduce((s, q, i) => (i ? s + Math.hypot(q[0] - p[i - 1][0], q[1] - p[i - 1][1]) : 0), 0);

export default function curate(T, h) {
  const O = h.byId('outline');
  O.name = 'Narwar Fort outline · mapped (OSM way 1245644290)';
  O.note = 'The OSM fort outline (historic=fort, Q6966512); it is an area boundary, not a surveyed wall, and most of it lies beyond the 900 m terrain grid.';
  for (const e of [...T.elements]) if (e.kind === 'road') h.remove(e.id); // the only mapped road lies entirely outside the grid

  const ALL = ['1500', 'today'];
  const SRC = 'Wikipedia "Narwar Fort" and Britannica "Narwar" (secondary)';
  const runs = clipRuns(O.poly, true).filter((r) => len(r) > 60);
  T.constructed = [];
  runs.forEach((r, i) => {
    T.constructed.push({ id: `c-wall-${i + 1}`, kind: 'wall', path: r, thick: 5, merlon: true, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL, unreachableOk: true, unreachableNote: 'a solid schematic wall run cut at the terrain-grid edge; some runs enclose ground the walkable area does not reach, so the rampart is looked at from beside.',
      h: { v: 8, src: 'inferred', note: 'no wall height is written in any source read; 8 m is a generic hill-fort curtain assumption, not an analogue to a specific fort' },
      name: `Rampart ${i + 1} on the mapped outline · schematic, 8 m assumed`, basis: `${SRC}: perimeter walls enclose the hill fort (about 8 sq km, 500 ft above the plain) with cross-walls dividing it into quarters. No wall line is surveyed, so the rampart follows the OSM outline and stops where the terrain grid ends.` });
    T.constructed.push(...bastionRing({ path: r, closed: false, spacing: 90, r: 6, h: 10, hNote: 'assumed 2 m above the 8 m rampart; no tower height was found', eras: ALL, idPrefix: `c-bastion-${i + 1}`,
      basis: `${SRC}: a walled hill fort. Round bastions at 90 m are an assumed rule; the number, spacing and form of towers are not documented.` }));
  });

  // c. 1500: only the mapped outline is carried back; no earlier plan was found
  carryOver(T, '1500', ['outline'], { note: 'the present mapped outline assumed unchanged since the Tomar/Lodi period; no earlier plan was found' });

  T.eras = [
    { id: '1500', year: 'c. 1500', label: 'Tomar and Lodi period fort', short: 'c. 1500', lens: 'none',
      summary: 'The hill fort above the Sindh river in the early 16th century, when Sikandar Lodi is recorded as destroying Hindu structures there; a perimeter wall with cross-walls dividing it into quarters.',
      basis: 'Documented layer: only the mapped outline, carried back (inferred). Constructed layer: written descriptions only.',
      conjecture: 'No plan, survey or early view was read. Wall line, heights and bastions are assumptions on the OSM outline, which is a boundary and mostly beyond the terrain grid. Not drawn: the gates (Alamgir, Saiyidon ka Darwaza and others), the quarters (Majh Mahal, Madar Hata, Dulha Kot, Gurjar Ahata), Chhip Mahal, Hawa Paur, Kacheri Mahal, Koriyon ki Haveli, Phulwa Mahal and the stepwells, because none has a position in the sources.',
      sources: [], facts: [`${SRC}: the town was Nalapura until the 12th century; Kachwaha, Parihar and Tomar Rajputs held the fort in turn; Sikandar Lodi is said to have destroyed Hindu structures in the early 16th century; Mughals took it in the 16th century.`] },
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'The fort as OpenStreetMap maps it now: only the fort outline, on Terrarium terrain. The Archaeological Survey of India is reported to be renovating it.',
      basis: 'OSM outline; Terrarium DEM. Constructed view: written descriptions only.',
      conjecture: 'Heights are unknown (kerb-high) on the documented layer. Missing: a plan with the wall circuit, gates and palace footprints; wall heights; the whole fort beyond the 900 m terrain grid.',
      sources: [], facts: [`${SRC}: the fort fell to the Maratha Scindias in the early 19th century; about 8 sq km, about 500 ft above the plain, east of the Kali Sindh.`] },
  ];
}
