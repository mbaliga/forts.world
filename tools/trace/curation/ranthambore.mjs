// Curation for Ranthambore Fort, Sawai Madhopur district, Rajasthan (batch-0 run, 2026-11-15). Evidence: docs/research/ranthambore-pass.md.
// Tier T1 (outline); no plan or survey was read in this run, so nothing is placed that OSM does not map. The outline is OSM way 254041053 (tagged barrier=city_wall, 252 vertices), the wall circuit on the plateau, with two mapped city gates, small walls, buildings and tanks. The default site match was a tomb, so build options select the wall way.
import { levelInlandWaters, gateTowers } from './_common.mjs';

export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Ranthambore Fort, Sawai Madhopur district, Rajasthan. Auto-T1 trace with light curation, tier T1 (outline); T2 is blocked on a plan.',
  'Base: data/traces/ranthambore.trace.json (OSM ODbL; Terrarium z15, ~30 m SRTM-derived terrain, so scarps are smoothed).',
  'The outline is OSM way 254041053 (tagged barrier=city_wall, 252 vertices), the wall circuit on the plateau, with two mapped city gates, small walls, buildings and tanks. The default site match was a tomb, so build options select the wall way.',
];

export default function curate(T, h) {
  h.byId('outline').name = 'Fort outline · mapped (OSM way 254041053)';
  try { levelInlandWaters(T, h); } catch (e) { console.error('ranthambore: levelInlandWaters skipped', e.message); }
  const O = h.byId('outline');
  const snap = (p) => { let best = [1e9, p]; for (let j = 0; j < O.poly.length; j++) { const a = O.poly[j], b = O.poly[(j + 1) % O.poly.length], dx = b[0] - a[0], dy = b[1] - a[1], l2 = dx * dx + dy * dy || 1, u = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / l2)), q = [a[0] + u * dx, a[1] + u * dy], d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (d < best[0]) best = [d, q]; } return best; };
  const SRC = 'UNESCO/ICOMOS nomination "Hill Forts of Rajasthan" (whc.unesco.org/document/153036) and Tutorialspoint "Ranthambore Fort architecture" (secondary)';
  const GATES = ['marker-2', 'marker-3'].map((id) => { const [d, q] = snap(h.byId(id).at); return { id, d, at: q.map((v) => +v.toFixed(1)) }; });
  T.constructed = [
    { id: 'c-wall', kind: 'wall', path: O.poly, closed: true, thick: 4, merlon: true, src: 'inferred', ev: 'schematic', conf: 0.2, eras: ['today'], h: { v: 9, src: 'inferred', note: 'no wall height is stated in any source read; 9 m is an assumed curtain height for a plateau-edge rampart (rule: lower than lowland forts because the scarp adds height)' },
      name: 'Rampart on the mapped wall line · schematic, 9 m assumed', basis: `${SRC}: a circumference wall of 5.4 km with loopholes for firearms. The wall line is OSM way 254041053 (about 5.67 km as mapped, within about 5% of the stated figure); only the height is assumed.` },
    ...GATES.map((g, i) => ({ id: `c-gate-${i + 1}`, kind: 'gate', wall: 'c-wall', at: g.at, w: 5, src: 'inferred', ev: 'schematic', conf: 0.25, eras: ['today'], name: `Gate ${i + 1} · schematic opening at an OSM city_gate node`, basis: `${SRC}: the wall has gates (four named by UNESCO, seven by Tutorialspoint: sources conflict). OSM maps two city_gate nodes; each is snapped to the wall (${g.d.toFixed(0)} m) and a 5 m opening cut. Which named gate each is (Navlakha, Hathi, Ganesh, Andheri, Delhi, Satpol, Suraj) is not established, so none is named.` })),
    ...GATES.flatMap((g, i) => gateTowers({ wallPath: [...O.poly, O.poly[0]], gateAt: g.at, id: `c-gtower-${i + 1}`, r: 4, h: 12, hNote: 'assumed above the 9 m rampart; no tower height is stated', gap: 8, eras: ['today'], basis: `${SRC}: gate towers are not described; a plain pair of round towers marks the mapped gate.` })),
  ];
  T.eras = [
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'The site as OpenStreetMap maps it now, on Terrarium terrain.',
      basis: 'OSM ways and relations inside the window; Terrarium DEM.',
      conjecture: 'Heights are unknown (kerb-high). Constructed layer: rampart height, gate openings and tower pairs are assumptions. Not drawn: Hammir Mahal, Rani Mahal, Battis Khamba Chhatri, Hammir Kachaheri, tanks (no plan). Missing: A plan naming the gates (Navlakha, Hathi Pol, Ganesh Pol, Andheri), the Hammir Mahal, the Ganesh temple and the Padmala talao; wall heights; a finer DEM for the escarpment.',
      sources: [],
      facts: [`${SRC}: wall circumference 5.4 km; fort area 102 ha (UNESCO). Wikiwand: about 700 ft above the plain; taken by Alauddin Khalji in 1301; Akbar 1568/69 (sources differ by a year).`] },
  ];
}
