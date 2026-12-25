// Curation for Naldurg Fort (Dharashiv / Osmanabad district), Maharashtra (daily run 2026-12-05). Evidence and gaps: docs/research/naldurg-pass.md.
// Tier T1 on the documented layer (OSM site outline, the mapped Bori stream, terrain); a labelled constructed layer (rampart and a bastion rule) is drawn from written descriptions only.
// No plan was registered; no gate, tower or dam is mapped, so none is drawn.
import { carryOver, bastionRing, pathLength } from './_common.mjs';

export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Naldurg Fort, Dharashiv (Osmanabad) district, Maharashtra. Auto-T1 trace with light curation, tier T1 (outline-only); T2 is blocked on a plan.',
  'Base: data/traces/naldurg.trace.json (OSM ODbL; Terrarium z15, ~30 m SRTM-derived terrain). The terrain grid is only 900 m square (x,y -450..450) while the OSM site outline (way 281999126) spans about 1.0 x 1.1 km:',
  'the stream is clipped to the grid, a mapped road stub on the grid corner is dropped, and the outline is kept as mapped (parts of it lie beyond the grid, south and east). A base trace of radius about 700 m is needed to cover the whole site.',
  'Constructed layer (eras 1613 and today, tinted): a rampart on the parts of the outline inside the grid and round bastions at the spacing the written counts imply. No gate, dam, Pani Mahal or Upli Buruj is drawn: none is mapped and no source ties them to a lobe of the outline.',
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

export default function curate(T, h) {
  const O = h.byId('outline');
  O.name = 'Naldurg Fort site outline · mapped (OSM way 281999126)';
  O.note = 'The OSM site outline (historic=fort, Wikidata Q24908269); it is a site boundary, not a surveyed wall. It has several lobes and reaches about 650 m from the origin, beyond the 900 m terrain grid on the south and east.';

  // the mapped Bori stream: clip to the grid (parts outside would hang in the air); each run inside the grid is kept
  const W = h.byId('waterway-1');
  const wr = clipRuns(W.path, false).filter((r) => pathLength(r) > 30).sort((a, b) => pathLength(b) - pathLength(a));
  W.name = 'Bori stream · mapped (OSM way 305519534)';
  W.note = `${W.note ? W.note + ' ' : ''}Clipped to the terrain grid.`;
  W.path = wr[0];
  wr.slice(1).forEach((r, i) => h.add({ ...structuredClone(W), id: `waterway-1${String.fromCharCode(98 + i)}`, path: r }));
  const wIds = T.elements.filter((e) => e.kind === 'waterway').map((e) => e.id);

  // the one mapped road lies beyond the grid corner (a 5-point stub on the edge): dropped, it would hang in the air
  for (const e of T.elements.filter((x) => x.kind === 'road')) h.remove(e.id);

  const ALL = ['1613', 'today'];
  const WIKI = 'Wikipedia "Naldurg Fort" (secondary)';
  const runs = clipRuns(O.poly, true).filter((r) => pathLength(r) > 60);
  T.constructed = [];
  runs.forEach((r, i) => {
    T.constructed.push({ id: `c-wall-${i + 1}`, kind: 'wall', path: r, thick: 5, merlon: true, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL,
      h: { v: 9, src: 'inferred', note: 'no rampart height was found in any page read; 9 m is an assumed basalt curtain, kept well below the 150 ft stated for the Upli Buruj (durgbharari.in)' },
      name: `Rampart ${i + 1} on the mapped outline · schematic, 9 m assumed`, basis: `${WIKI}: the fort is fortified on three sides with basalt bastions strong enough for heavy guns, circumference about 1.5 miles; durgbharari.in and fortsmaharashtra.com give a wall of 3-4 km. No wall line is surveyed, so the rampart follows the OSM site outline (a boundary) and stops where the terrain grid ends.` });
    T.constructed.push(...bastionRing({ path: r, closed: false, spacing: 46, r: 6, h: 11, hNote: 'assumed about 2 m above the 9 m rampart; no bastion height was found except the Upli Buruj', eras: ALL, idPrefix: `c-bastion-${i + 1}`,
      basis: 'durgbharari.in: about 4 km of rampart and 86 bastions on the main fort (circular, semicircular, square, pentagonal, octagonal); 4000 m / 86 gives about 46 m. fortsmaharashtra.com says 114 bastions and 30stades.com more than 100, so the count is disputed. Drawn round at an even spacing; true positions and shapes are not documented.' }));
  });

  // 1613: only the mapped outline and stream carried back; the dam and Pani Mahal of that year are not mapped
  carryOver(T, '1613', ['outline', ...wIds], { note: 'the present mapped line assumed unchanged since 1613; no earlier plan was found' });

  T.eras = [
    { id: '1613', year: '1613', label: 'Adil Shahi fort and dam', short: 'Adil Shahi 1613', lens: 'none',
      summary: 'The basalt land fort after the Adil Shahi expansion, in the year the Bori dam with the Pani Mahal was completed under Ibrahim Adil Shah II: a rampart with many bastions on three sides of a knoll above the Bori valley.',
      basis: 'Documented layer: the mapped outline and Bori stream, carried back (inferred). Constructed layer: written descriptions only.',
      conjecture: 'No plan, survey or early view was read and none was registered. Wall line, heights and bastion positions and shapes are assumptions; the bastion count is disputed (86 on the main fort, 114, or more than 100 in total). Not drawn: the Bori dam and Pani Mahal (not mapped), the Hathi and Halmukh/Hurmukh gates, Upli Buruj, Nav Buruj, the moat (70-150 ft wide), the Ranmandal enclosure as a separate unit, the tanks, Baradari, Ambarkhana and Rang Mahal, because none has a source position tied to the outline lobes.',
      sources: [], facts: [`${WIKI}: the Bori dam and Pani Mahal were completed in 1613 under Ibrahim Adil Shah II; the fort fell to the Mughals in 1686.`, 'fortsmaharashtra.com: dam 275 m long, about 31 m wide at the top and 90 ft high (secondary; durgbharari.in gives 550 ft x 40 ft x 60 ft, so the figures disagree).'] },
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'The site as OpenStreetMap maps it now, on Terrarium terrain: the multi-lobed site outline and the Bori stream. The fort is open to the public.',
      basis: 'OSM ways inside the window; Terrarium DEM. Constructed view: written descriptions only.',
      conjecture: 'Heights are unknown (kerb-high) on the documented layer. Missing: a plan with the wall circuit, gates, Upli Buruj, the dam and Pani Mahal; wall heights; which outline lobe is the main fort, the Naya Qilah or the Ranmandal; terrain beyond the 900 m grid.',
      sources: [], facts: [`${WIKI}: held by the Nizams of Hyderabad until 1948; now owned by the Government of India and open to the public.`] },
  ];
}
