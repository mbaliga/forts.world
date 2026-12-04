// Curation for Gohad Fort (Gohad, Bhind district), Madhya Pradesh. Evidence: docs/research/gohad-fort-q5577562-pass.md.
// Tier T1 on the documented layer (OSM outline, the Vaisli river, one mapped track through the fort, terrain); a labelled constructed layer is drawn from written descriptions only.
import { bastionRing, gateTowers } from './_common.mjs';

export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Gohad Fort (Gohad, Bhind district), Madhya Pradesh. Auto-T1 trace with light curation, tier T1 (outline-only); T2 is blocked on a plan.',
  'Base: data/traces/gohad-fort-q5577562.trace.json (OSM ODbL; Terrarium z15, ~30 m SRTM-derived terrain; grid about 620 m square).',
  'The outline is OSM way 655715769 (tagged historic=fort, Q5577562, about 310 x 240 m); no wall line is mapped. The Vaisli river (OSM way 210713152) is kept clipped to the terrain grid; mapped roads are clipped to the grid too.',
  'Constructed layer (eras 1505, 1780 and today, tinted): rampart on the mapped outline, the two named defensive-wall gates (Sankal, west; Hathai Paur, east) with gate towers, a schematic Navin Mahal block. Heights are assumptions with their rule stated.',
];

const GR = 300;
const inGrid = (p) => Math.abs(p[0]) < GR && Math.abs(p[1]) < GR;
const clipRuns = (path) => { const runs = []; let cur = []; for (const p of path) { if (inGrid(p)) cur.push(p); else { if (cur.length > 1) runs.push(cur); cur = []; } } if (cur.length > 1) runs.push(cur); return runs; };
const segHit = (a, b, c, d) => { const r = [b[0] - a[0], b[1] - a[1]], s = [d[0] - c[0], d[1] - c[1]], den = r[0] * s[1] - r[1] * s[0]; if (Math.abs(den) < 1e-9) return null; const t = ((c[0] - a[0]) * s[1] - (c[1] - a[1]) * s[0]) / den, u = ((c[0] - a[0]) * r[1] - (c[1] - a[1]) * r[0]) / den; return t >= 0 && t <= 1 && u >= 0 && u <= 1 ? [a[0] + r[0] * t, a[1] + r[1] * t] : null; };
const snap = (O, p) => { let best = [1e9, p]; for (let j = 0; j < O.length; j++) { const a = O[j], b = O[(j + 1) % O.length], dx = b[0] - a[0], dy = b[1] - a[1], l2 = dx * dx + dy * dy || 1, u = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / l2)), q = [a[0] + u * dx, a[1] + u * dy], d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (d < best[0]) best = [d, q]; } return best; };

export default function curate(T, h) {
  const O = h.byId('outline');
  O.name = 'Fort outline · mapped (OSM way 655715769)';
  for (const e of [...T.elements]) {
    if ((e.kind === 'road' || e.kind === 'waterway') && e.path && !e.path.every(inGrid)) {
      const runs = clipRuns(e.path);
      if (!runs.length) { h.remove(e.id); continue; }
      e.path = runs.sort((a, b) => b.length - a.length)[0]; e.note = `${e.note ? e.note + ' ' : ''}Clipped to the terrain grid.`;
    }
    if (e.poly && e.kind !== 'outline' && !e.poly.every(inGrid)) h.remove(e.id);
  }
  const R = h.byId('road-2'); if (R) R.name = 'Track through the fort · mapped (OSM way 655715767, unnamed)';
  const V = h.byId('waterway-1'); if (V) V.name = 'Vaisli River · mapped (OSM way 210713152)';

  // gates: the mapped track (road-2) crosses the west side of the outline; its east end lies at the south-east edge
  const ring = O.poly;
  let west = null;
  if (R) for (let i = 0; i < R.path.length - 1 && !west; i++) for (let j = 0; j < ring.length && !west; j++) west = segHit(R.path[i], R.path[i + 1], ring[j], ring[(j + 1) % ring.length]);
  west = west ? west.map((v) => +v.toFixed(1)) : snap(ring, [-160, 40])[1].map((v) => +v.toFixed(1));
  const east = snap(ring, R ? R.path[R.path.length - 1] : [108, -95])[1].map((v) => +v.toFixed(1));

  const ALL = ['1505', '1780', 'today'];
  const SRC = 'Indianetzone "Gohad Fort" (secondary) and Wikipedia "Gohad Fort"';
  const WALLH = 10;
  T.constructed = [
    { id: 'c-wall', kind: 'wall', path: ring, closed: true, thick: 5, merlon: true, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL, h: { v: WALLH, src: 'inferred', note: 'Indianetzone gives the outer barricade as about 10 m high; the same figure is applied to the whole schematic rampart' },
      name: 'Rampart on the mapped outline · schematic, 10 m assumed', basis: `${SRC}: the fort had several lines of defence, an outer barricade about 10 m high beside a trench and a solid higher wall about 1 km long. No wall line is mapped, so one rampart is drawn on the OSM outline (a site boundary, not a survey; its perimeter is about 0.9 km). The inner wall and earth bank are not drawn.` },
    { id: 'c-gate-sankal', kind: 'gate', wall: 'c-wall', at: west, w: 5, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL, name: 'Sankal Gate (west) · schematic opening', basis: `${SRC}: two entrances in the defensive wall, Sankal Gate on the west and Hathai Paur on the east. The opening is cut where the unnamed mapped track crosses the west side of the outline; the true position is not documented.` },
    { id: 'c-gate-hathai', kind: 'gate', wall: 'c-wall', at: east, w: 5, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL, name: 'Hathai Paur (east) · schematic opening', basis: `${SRC}: Hathai Paur is the east entrance of the defensive wall. The opening is placed at the outline point nearest the east end of the mapped track, which lies on the south-east edge; this is a guess at the side, not documented.` },
    ...[['sankal', west], ['hathai', east]].flatMap(([k, at]) => gateTowers({ wallPath: [...ring, ring[0]], gateAt: at, id: `c-gtower-${k}`, r: 4.5, h: 12, hNote: 'assumed slightly above the 10 m rampart; no gate form is described', top: 'chhatri', gap: 8, eras: ALL,
      basis: `${SRC}: ${k === 'sankal' ? 'Sankal Gate' : 'Hathai Paur'} is a named entrance of the defensive wall. Flanking towers are a generic schematic form; no source describes them.` })),
  ];
  // Navin Mahal: no position or form is documented; a modest block near the centre of the outline stands for it, 1757-85 onward
  const NM = [-30, 0];
  T.constructed.push({ id: 'c-navin-mahal', kind: 'building', poly: [[-50, -12], [-10, -12], [-10, 12], [-50, 12]], roof: 'flat', merlon: true, src: 'inferred', ev: 'schematic', conf: 0.05, eras: ['1780', 'today'],
    h: { v: 12, src: 'inferred', note: 'assumed three-storey palace block (about 4 m a storey); no height is given' }, name: 'Navin Mahal · schematic block, position assumed', unreachableOk: true, unreachableNote: 'a solid schematic block with no door drawn; its true position is not documented.',
    basis: `${SRC}: the Navin Mahal, called the most beautiful structure in the fort, was built by Maharana Chhatra Singh (ruled 1757-85). Its position and form are not documented: a plain block at the middle of the outline (${NM.join(', ')} m) stands for it.` });

  T.diffs ||= {};
  const mk = (note) => ({ remove: T.elements.filter((x) => x.id !== 'outline' && x.id !== 'waterway-1').map((x) => x.id), add: [], modify: {
    outline: { ev: 'inferred', conf: 0.3, name: 'Fort outline · carried back, inferred', note }, ...(V ? { 'waterway-1': { ev: 'inferred', conf: 0.3, name: 'Vaisli River · carried back, inferred', note: 'the river course is assumed unchanged; it is sourced as running beside the fort' } } : {}) } });
  T.diffs['1505'] = mk('the present mapped outline assumed unchanged since 1505; no earlier plan was found');
  T.diffs['1780'] = mk('the present mapped outline assumed unchanged since the later 18th century; no plan was found');

  T.eras = [
    { id: '1505', year: '1505', label: 'Founding (Jat Rana)', short: 'Founding 1505', lens: 'none',
      summary: 'The fort as the sources give its founding: built about 1505 by the Bamraulia Jat Rana Singhandev II beside the Vaisli river, with a barricade, trench and defensive wall.',
      basis: 'Documented layer: the mapped outline and Vaisli river, carried back (inferred). Constructed layer: written descriptions only.',
      conjecture: 'Sources disagree on the date (1505, 15th or 16th century) and say much of the work was done later. No plan or early view was read. Wall line, heights and gate positions are assumptions. Not drawn: the 11 gates other than Sankal and Hathai Paur, the inner wall, earth bank, Laxman Tal, the Khas Mahal group, Rani Bagh and temples, because none has a source position.',
      sources: [], facts: [`${SRC}: founded 1505 by Rana Singhandev II; a first line of defence was an outer barricade about 10 m high beside a trench; the fort had 11 gates named after the villages they faced.`] },
    { id: '1780', year: 'c.1780', label: 'Chhatra Singh', short: 'Chhatra Singh', lens: 'none',
      summary: 'The fort in the time of Maharana Chhatra Singh (ruled 1757-85), who built the Navin Mahal; the rampart and gates as in 1505, with the palace block added schematically.',
      basis: 'Documented layer: mapped outline and river carried back (inferred). Constructed layer: written descriptions only.',
      conjecture: 'Only the ruler\'s reign dates the Navin Mahal. The extent of the fort at this date, and the position and form of the palace, are not documented. Other buildings named in the sources (Khas Mahal, Shish Mahal, Sat Bhanwar, Deoghar, Khas and Am Darbar, Bhandar Griha) are not drawn.',
      sources: [], facts: [`${SRC}: Maharana Chhatra Singh (1757-85) built the Navin Mahal.`, 'Wikipedia "Gohad State": in 1778 his Jat forces defeated a Maratha attack on Gohad.'] },
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'The site as OpenStreetMap maps it now, on Terrarium terrain: the fort outline, the Vaisli river to the north and one track through the fort.',
      basis: 'OSM ways inside the window; Terrarium DEM. Constructed view: written descriptions only.',
      conjecture: 'Heights are unknown (kerb-high) on the documented layer. Missing: a plan with the wall circuit, gates and palace buildings; wall heights; the state of the ruins.',
      sources: [], facts: [`${SRC}: Rajputs under the Maharaja of Bhadawar captured the fort, Rana Bhim Singh later regained it, and the Bhadawar ruler occupied it in 1708.`] },
  ];
}
