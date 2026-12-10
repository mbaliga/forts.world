// Curation for Lahore Fort (Shahi Qila), Lahore, Punjab, Pakistan (batch-0 run, 2026-11-15). Evidence: docs/research/lahore-fort-pass.md.
// Tier T1 (outline); no plan or survey was read in this run, so nothing is placed that OSM does not map. The outline is OSM way 105841051, about 490 x 534 m. Mapped castle_wall, picture wall, retaining walls, roads and building footprints inside the 30 m pruning band are kept.
import { levelInlandWaters, gateTowers } from './_common.mjs';

export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Lahore Fort (Shahi Qila), Lahore, Punjab, Pakistan. Auto-T1 trace with light curation, tier T1 (outline); T2 is blocked on a plan.',
  'Base: data/traces/lahore-fort.trace.json (OSM ODbL; Terrarium z15, ~30 m SRTM-derived terrain, so scarps are smoothed).',
  'The outline is OSM way 105841051, about 490 x 534 m. Mapped castle_wall, picture wall, retaining walls, roads and building footprints inside the 30 m pruning band are kept.',
];

export default function curate(T, h) {
  h.byId('outline').name = 'Fort outline · mapped (OSM way 105841051)';
  for (const id of ['marker-1', 'marker-5', 'marker-6']) { const m = h.byId(id); m.unreachableOk = true; m.unreachableNote = 'OSM node sits on or inside a mapped wall or building footprint, so the point cannot be walked to in the T1 scene.'; }
  try { levelInlandWaters(T, h); } catch (e) { console.error('lahore-fort: levelInlandWaters skipped', e.message); }
  const O = h.byId('outline');
  const MASTI = h.byId('marker-10').at; // OSM node "Masti Gate" (east side), also called Bab Akbari
  const snap = (p) => { let best = [1e9, p]; for (let j = 0; j < O.poly.length; j++) { const a = O.poly[j], b = O.poly[(j + 1) % O.poly.length], dx = b[0] - a[0], dy = b[1] - a[1], l2 = dx * dx + dy * dy || 1, u = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / l2)), q = [a[0] + u * dx, a[1] + u * dy], d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (d < best[0]) best = [d, q]; } return best; };
  const GM = snap(MASTI)[1].map((v) => +v.toFixed(1));
  // Alamgiri Gate: "at the western end of the fort" (Madain Project); no map position, so the middle of the westmost outline stretch is assumed
  const west = O.poly.filter((q) => q[0] < -265); const GA = west.length ? [+Math.min(...west.map((q) => q[0])).toFixed(1), +(west.reduce((a, q) => a + q[1], 0) / west.length).toFixed(1)] : [-276, -240];
  const GA2 = snap(GA)[1].map((v) => +v.toFixed(1));
  const SRC = 'Madain Project "Lahore Fort", Archnet site 2746, Britannica "Lahore Fort" (secondary)';
  const E1 = ['1566', '1674', 'today'];
  T.constructed = [
    { id: 'c-wall', kind: 'wall', path: O.poly, closed: true, thick: 5, merlon: true, src: 'inferred', ev: 'schematic', conf: 0.1, eras: E1, h: { v: 12, src: 'inferred', note: 'no wall height is stated in any source read; 12 m is an assumed curtain height for a brick-and-sandstone Mughal fort (rule: below the 21 m Agra rampart)' },
      name: 'Rampart on the mapped outline · schematic, 12 m assumed', basis: `${SRC}: Akbar in 1566 replaced the clay walls with solid brick masonry (red sandstone facing, Britannica); the high outer walls carry blue kashi tiles. The wall line is drawn on the OSM castle outline (way 105841051), a boundary and not a survey.` },
    { id: 'c-gate-masti', kind: 'gate', wall: 'c-wall', at: GM, w: 6, src: 'inferred', ev: 'schematic', conf: 0.3, eras: E1, name: 'Masti Gate (Bab Akbari) · schematic opening on the east side', basis: `${SRC}: the Bab Akbari, also known as the Masti Gate, is on the eastern flank. The opening is cut where OSM's Masti Gate node meets the outline; width assumed 6 m.` },
    ...gateTowers({ wallPath: [...O.poly, O.poly[0]], gateAt: GM, id: 'c-gtower-masti', r: 5, h: 16, hNote: 'assumed above the 12 m rampart; no tower height is stated', gap: 9, top: 'chhatri', eras: E1, basis: `${SRC}: the Masti Gate on the east side; tower form and size are not described, so a plain pair of round towers is drawn.` }),
    { id: 'c-gate-alamgiri', kind: 'gate', wall: 'c-wall', at: GA2, w: 7, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ['1674', 'today'], name: 'Alamgiri Gate · schematic opening, position assumed on the west side', basis: `${SRC}: Aurangzeb's Alamgiri Gate stands at the western end of the fort, built alongside the Badshahi Masjid (about 1674). No map node exists; the exact point on the west edge is assumed.` },
    ...gateTowers({ wallPath: [...O.poly, O.poly[0]], gateAt: GA2, id: 'c-gtower-alamgiri', r: 6, h: 18, hNote: 'assumed; the gate is described as flanked by heavily fluted bastions crowned with domed pavilions, but no height is given', gap: 10, top: 'chhatri', eras: ['1674', 'today'], basis: `${SRC}: heavily fluted bastions crowned with domed pavilions flank the Alamgiri Gate; fluting and domes are not modelled.` }),
  ];
  T.diffs ||= {};
  const docIds = T.elements.filter((x) => x.id !== 'outline').map((x) => x.id);
  for (const y of ['1566', '1674']) T.diffs[y] = { remove: docIds, add: [], modify: { outline: { ev: 'inferred', conf: 0.3, name: 'Fort outline · carried back, inferred', note: 'the present mapped outline assumed unchanged; no earlier plan was read' } } };
  T.eras = [
    { id: '1566', year: '1566', label: "Akbar's brick fort", short: 'Akbar 1566', lens: 'none',
      summary: "Akbar rebuilt the older mud fort in brick masonry with sandstone from 1566; the Masti (Akbari) Gate faces east.",
      basis: 'Documented layer: only the mapped outline carried back (inferred). Constructed layer: written descriptions only.',
      conjecture: 'Wall height, thickness and bastions are not stated: 12 m rampart and plain gate towers are assumptions. Not drawn: palaces, Diwan-i-Am, Kala Burj, Lal Burj, Hathi Pol, Moti Masjid, Shish Mahal (no plan read). Archnet gives about 365 x 304 m while the OSM outline is about 538 x 491 m: unresolved.',
      sources: [], facts: [`${SRC}: foundations of the modern fort date to 1566; the earlier fort was an 11th-century mud-brick one.`] },
    { id: '1674', year: 'c. 1674', label: 'Alamgiri Gate added', short: 'Aurangzeb', lens: 'none',
      summary: "Aurangzeb's Alamgiri Gate on the west, built about the same time as the Badshahi Masjid (about 1674, Madain heading label).",
      basis: 'Documented layer: outline carried back (inferred). Constructed layer: written descriptions only.',
      conjecture: 'Gate position on the west edge is assumed; date is a page-heading label only. Shah Jahan buildings are not drawn.',
      sources: [], facts: [`${SRC}: the Alamgiri Gate was the only major addition by Aurangzeb.`] },
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'The site as OpenStreetMap maps it now, on Terrarium terrain.',
      basis: 'OSM ways and relations inside the window; Terrarium DEM. Constructed view: written descriptions only.',
      conjecture: 'Heights are unknown (kerb-high) on the documented layer. Missing: a survey plan dated by phase (Mughal, Sikh, British); wall heights; Sikh and British additions are not drawn.',
      sources: [], facts: [`${SRC}: Ranjit Singh added the Aath Darra; the British took the fort in 1849 (Diwan-i-Am rebuilt, dates inconsistent in the source).`] },
  ];
}
