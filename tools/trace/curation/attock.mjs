// Curation for Attock Fort (Attock Khurd), Punjab, Pakistan. Evidence: docs/research/attock-pass.md.
// Tier T1 on the documented layer (OSM wall ring way 851326961, buildings, roads, Indus); a labelled constructed layer is drawn from written descriptions only.
import { carryOver, bastionRing, gateTowers, sampleAlong, pathLength } from './_common.mjs';

export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Attock Fort (Attock Khurd), Punjab, Pakistan. Auto-T1 trace with light curation, tier T1 (no plan read); T2 is blocked on a plan.',
  'Base: data/traces/attock.trace.json (OSM ODbL; Terrarium z15, ~30 m SRTM-derived terrain, so scarps are smoothed).',
  'Constructed layer (era 1583 and today, tinted): rampart on the mapped wall ring (OSM way 851326961), eight bastions at regular spacing (seven round, one rectangular per the written count), one gate-tower pair where a mapped road meets the ring. Heights are assumptions with their rule stated.',
];

const segSnap = (ring, p) => { let best = [1e9, p]; for (let j = 0; j < ring.length; j++) { const a = ring[j], b = ring[(j + 1) % ring.length], dx = b[0] - a[0], dy = b[1] - a[1], l2 = dx * dx + dy * dy || 1, u = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / l2)), q = [a[0] + dx * u, a[1] + dy * u], d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (d < best[0]) best = [d, q]; } return best; };

export default function curate(T, h) {
  const W = h.byId('wall-6');
  const ring = W.path[0][0] === W.path[W.path.length - 1][0] && W.path[0][1] === W.path[W.path.length - 1][1] ? W.path.slice(0, -1) : W.path;
  // gate: end of the mapped "Attock Fort Road" if it lies within 25 m of the ring
  const road = h.byId('road-7'); let GATE = null, gd = 1e9;
  for (const end of [road.path[0], road.path[road.path.length - 1]]) { const [d, q] = segSnap(ring, end); if (d < gd) { gd = d; GATE = [+q[0].toFixed(1), +q[1].toFixed(1)]; } }
  if (gd > 25) GATE = null;

  const ALL = ['1583', 'today'];
  const SRC = 'Wikipedia "Attock Fort" and the Pakistan Directorate of Archaeology page (secondary)';
  const wallH = { v: 21, src: 'inferred', note: 'no height is given for this fort; 21 m is the Agra Fort rampart height (Akbar\'s other great fort, Britannica) used as an analogue, probably too high for a hillside fort: an assumption' };
  const perim = Math.round(pathLength ? pathLength([...ring, ring[0]]) : 0);
  const rect = 3; // one of the eight bastions is rectangular, which one is not documented: the third is drawn as a square block
  const bast = sampleAlong(ring, perim / 8, { closed: true, start: 0.5 });
  T.constructed = [
    { id: 'c-wall', kind: 'wall', path: ring, closed: true, thick: 5, merlon: true, src: W.src, ev: 'schematic', conf: 0.15, eras: ALL, h: wallH,
      name: 'Rampart on the mapped wall ring · schematic, 21 m assumed by analogy', basis: `${SRC}: the wall perimeter is 1,600 m, built 1581-83 under Akbar to guard the Indus crossing. Drawn on the mapped ring (OSM way 851326961, about ${perim} m round); no height or thickness is given.` },
    ...bast.map((s, i) => i === rect - 1
      ? { id: `c-bastion-${i + 1}`, kind: 'bastion', at: s.at, r: 6, angular: true, merlon: true, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL, h: { v: 23, src: 'inferred', note: 'a little above the assumed rampart' }, name: `Rectangular bastion · schematic, 23 m assumed`, basis: `${SRC}: eight bastions, all circular except one rectangular. Which of the eight is the rectangular one is not documented; this one is chosen arbitrarily, and the spacing is regular, so positions are not evidence.` }
      : { id: `c-bastion-${i + 1}`, kind: 'bastion', at: s.at, r: 6, merlon: true, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL, h: { v: 23, src: 'inferred', note: 'a little above the assumed rampart' }, name: `Round bastion ${i + 1} · schematic, 23 m assumed`, basis: `${SRC}: eight bastions, all circular except one rectangular. Spacing here is regular, so positions are not evidence.` }),
    ...(GATE ? [
      { id: 'c-gate', kind: 'gate', wall: 'c-wall', at: GATE, w: 5, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL, name: 'Gate · schematic opening',
        basis: `${SRC}: gates named Delhi, Lahori, Kabuli, Mori (and by one page Aabi and Mallahitola; six per one page, four per the other). None has a position; a 5 m opening is cut where the mapped Attock Fort Road (OSM way 851326962) meets the ring so the schematic fort can be entered.` },
      ...gateTowers({ wallPath: [...ring, ring[0]], gateAt: GATE, id: 'c-gtower', r: 5, h: 24, hNote: 'assumed taller than the rampart; the Sikhs added "very high and massy bastions" at each gate in the 1830s, which is a later phase', top: 'chhatri', gap: 10, eras: ['today'],
        basis: `${SRC}: Sikh-era (1830s) high bastions at each gate. Drawn only in the present-day view as one schematic pair at the guessed gate position.` }),
    ] : []),
  ];
  // the Sikh gate bastions belong to the later era only: the pair above is limited to 'today'

  carryOver(T, '1583', ['wall-6', 'building-16', 'building-17', 'building-18', 'building-19'].filter((id) => h.byId(id)), { note: 'the mapped wall ring is assumed unchanged since the fort was built in 1581-83; no earlier plan was found' });
  for (const id of ['road-7', 'road-8', 'road-9', 'road-10', 'road-11']) { const d = T.diffs['1583']; if (!d.remove.includes(id)) d.remove.push(id); }

  T.eras = [
    { id: '1583', year: '1583', label: "Akbar's fort", short: 'Akbar 1583', lens: 'none',
      summary: "Akbar's frontier fort on the Indus, built 1581-83 under Khawaja Shamsuddin Khawafi: a 1,600 m wall ring with eight bastions, controlling the river crossing.",
      basis: 'Documented layer: the mapped wall ring and four mapped building outlines, carried back (inferred). Constructed layer: written descriptions only.',
      conjecture: 'No plan or survey was read. Wall height (21 m by analogy), thickness, bastion positions (the rectangular one is arbitrary), the gate position and number (4 or 6 by source) are assumptions. Not drawn: the other gates, the hammam by the Delhi gate, the upper soldiers\' and lower town division, the Begum Ki Sarai outside, the river gate.',
      sources: [], facts: [`${SRC}: construction began in 1581 and was completed in two years; the fort stands by the Indus on its north-western side.`] },
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'The fort as OpenStreetMap maps it: wall ring, four building blocks, roads and the Indus, on Terrarium terrain. A military base, closed to visitors.',
      basis: 'OSM ways inside the window; Terrarium DEM. Constructed view: written descriptions only.',
      conjecture: 'Heights are unknown (kerb-high) on the documented layer. Missing: a plan with gates, bastions and wall heights; the fort is a Pakistan Army base so no recent survey is public.',
      sources: [], facts: [`${SRC}: Marathas took the fort in 1758, Durrani after Panipat 1761, Sikhs 1812-13, British 1849; it is now held by the Special Services Group (SSG).`] },
  ];
}
