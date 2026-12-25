// Curation for Ater Fort (Devagiri), Bhind district, Madhya Pradesh (Wikidata Q97945579). Evidence: docs/research/fort-q97945579-pass.md.
// Tier T1 on the documented layer (OSM outline, one monument marker, nearby roads, terrain). The constructed layer is a schematic rampart on the outline,
// regular bastions and one west gate with a tower pair, all from written descriptions only; no plan was found.
import { bastionRing, gateTowers } from './_common.mjs';

export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Ater Fort (Devagiri), Bhind district, Madhya Pradesh. Auto-T1 trace with light curation; tier T1 (outline-only) plus a schematic constructed layer. T2 is blocked on a plan.',
  'Base: data/traces/fort-q97945579.trace.json (OSM ODbL; Terrarium z15, ~30 m SRTM-derived terrain). Checked: the outline is OSM way 667568678 (historic=castle), 39 m from the ledger point, and Wikipedia gives Ater Fort at 26.748 N 78.637 E; this is the right place.',
  'Kept: the outline (about 224 x 118 m), the monument marker and roads inside the grid. Roads running beyond the grid are clipped to it.',
  'Constructed layer (eras 1668 and today, tinted): rampart on the mapped outline, bastions at regular spacing, one west gate with a tower pair. The three-gate approach, courtyard palaces, seven-storey tower and named buildings have no position in any source and are not drawn.',
];

const inGrid = (p) => Math.abs(p[0]) < 265 && Math.abs(p[1]) < 265;

export default function curate(T, h) {
  const O = h.byId('outline');
  O.name = 'Fort outline · mapped (OSM way 667568678)';

  // clip road lines to the terrain grid: keep the longest run of in-grid points
  for (const e of T.elements.filter((x) => x.kind === 'road')) {
    let best = [], cur = [];
    for (const p of e.path) { if (inGrid(p)) { cur.push(p); if (cur.length > best.length) best = cur.slice(); } else cur = []; }
    if (best.length < 2) { try { h.remove(e.id); } catch (err) { /* absent */ } } else e.path = best;
  }

  // gate: written sources say the entrance is a west-facing gate; the position is the westernmost outline vertex region (assumed)
  const west = O.poly.reduce((a, p) => (p[0] < a[0] ? p : a), O.poly[0]);
  const GATE = [west[0], west[1]];

  const ALL = ['1668', 'today'];
  const SRC = 'Wikipedia "Ater Fort", the ASI Bhopal circle page "Ater Fort" and Outlook Traveller (secondary)';
  T.constructed = [
    { id: 'c-wall', kind: 'wall', path: O.poly, closed: true, thick: 3, merlon: true, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL,
      h: { v: 10, src: 'inferred', note: 'no wall height is given; a 10 m curtain is assumed for a ravine-edge Rajput fort of this size, a guess and not a measurement' },
      name: 'Rampart on the mapped outline · schematic, 10 m assumed',
      basis: `${SRC}: the fort was built 1644/1664-1668 by the Bhadauria rulers, with bastions at regular intervals and a west-facing entrance. No wall line is mapped, so the rampart is drawn on the OSM site outline, which is a boundary and not a survey.` },
    ...bastionRing({ path: O.poly, spacing: 45, r: 5, h: 12, hNote: 'assumed a little above the 10 m rampart', eras: ALL,
      skipIf: (p) => Math.hypot(p[0] - GATE[0], p[1] - GATE[1]) < 25,
      basis: `${SRC}: the fortification has bastions at regular intervals. Spacing (45 m) is a reading of the outline length; the real count and positions are not documented.` }),
    { id: 'c-gate-west', kind: 'gate', wall: 'c-wall', at: GATE, w: 5, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL,
      name: 'West gate · schematic opening', basis: `${SRC}: the entrance is a gate facing west, followed by three gates between high walls. A 5 m opening is cut at the westernmost point of the mapped outline; its true position is not documented.` },
    ...gateTowers({ wallPath: [...O.poly, O.poly[0]], gateAt: GATE, id: 'c-gtower-west', r: 4.5, h: 13, hNote: 'assumed a little above the rampart', top: 'chhatri', gap: 9, eras: ALL,
      basis: `${SRC}: a west-facing entrance gate flanked by high walls. The flanking towers are a schematic reading; the sources do not describe them.` }),
  ];

  T.eras = [
    { id: '1668', year: '1668', label: 'Bhadauria fort completed', short: '1668', lens: 'none',
      summary: 'The Bhadauria fort of Ater (Devagiri) as completed in 1668: a walled enclosure with bastions at regular intervals, a west-facing entrance and, beyond three gates, the royal residences.',
      basis: 'Documented layer: the mapped outline, carried back (inferred). Constructed layer: written descriptions only.',
      conjecture: 'No plan, survey or early view was read. Not drawn: the three successive gates (one west gate only), Khooni Darwaza, Badan Singh Ka Mahal, Hathiapor, Raja Ka Bangla, Rani Ka Bangla, Barah Khamba Mahal, the Diwan-i-Am and Diwan-i-Khas ruins and the seven-storey residential tower, because none has a source position. Wall line, heights, bastion count and gate position are assumptions.',
      sources: [], facts: [`${SRC}: built by the Bhadauria rulers Badan Singh, Maha Singh and Bakhat Singh, 1664-1668 (ASI gives 1644 start by Badan Singh Judeo, completed by Mahsingh in 1668); in March 1737 Malhar Rao Holkar attacked it and was repulsed by Aniruddh Singh of Bhadawar with the Nawab of Awadh.`] },
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'The site as OpenStreetMap maps it now on Terrarium terrain: the outline, a monument marker and nearby roads. The fort is reported to be in disrepair.',
      basis: 'OSM ways and node inside the grid; Terrarium DEM. Constructed view: written descriptions only.',
      conjecture: 'Heights are unknown (kerb-high). Missing: a plan with the wall circuit, gates, palaces and the seven-storey tower; wall heights; the ravine edges at better than 30 m resolution.',
      sources: [], facts: [`${SRC}: the fort stands in the Chambal ravines about 35 km west of Bhind, near the Uttar Pradesh border; the Wikidata item records it as a Monument of National Importance.`] },
  ];
}
