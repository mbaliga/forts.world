// Curation for Garh Palace, Jhalawar, Rajasthan. Evidence: docs/research/garh-palace-jhalawar-q130857616-pass.md.
// Tier T1 on the documented layer (OSM outline, mapped roads and one building, terrain). The constructed layer is a low schematic enclosure on the outline: the sources name a "citadel-palace" of 1840-45 but give no wall, gate or layout.
import { carryOver } from './_common.mjs';

export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Garh Palace, Jhalawar, Rajasthan. Auto-T1 trace with light curation, tier T1 (outline-only); T2 is blocked on a plan.',
  'Base: data/traces/garh-palace-jhalawar-q130857616.trace.json (OSM ODbL; Terrarium z15, ~30 m terrain; grid +-270 m). Checked: the outline is OSM way 260795626 (historic=fort), 29 m from the ledger point, about 223 x 231 m; it is the palace compound in the town.',
  'Kept: the outline, the roads and waterway segments inside the grid (clipped), and one small mapped building. Dropped: roads and a waterway that lie wholly outside the grid.',
  'Constructed layer (eras 1840 and today, tinted): a 6 m enclosure wall on the outline, assumed. No gate, building, tower or courtyard is drawn: no source gives a position.',
];

const GR = 262;
const inGrid = (p) => Math.abs(p[0]) < GR && Math.abs(p[1]) < GR;
const clipRuns = (path) => { const runs = []; let cur = []; for (const p of path) { if (inGrid(p)) cur.push(p); else { if (cur.length > 1) runs.push(cur); cur = []; } } if (cur.length > 1) runs.push(cur); return runs; };

export default function curate(T, h) {
  const O = h.byId('outline');
  O.name = 'Palace compound outline · mapped (OSM way 260795626)';
  for (const e of [...T.elements]) {
    if (e.id === 'outline') continue;
    if ((e.kind === 'road' || e.kind === 'waterway') && e.path) {
      if (e.path.every(inGrid)) continue;
      const runs = clipRuns(e.path);
      if (!runs.length) { h.remove(e.id); continue; }
      e.path = runs.sort((a, b) => b.length - a.length)[0]; e.note = `${e.note ? e.note + ' ' : ''}Clipped to the terrain grid.`;
    } else if (e.poly && !e.poly.every(inGrid)) h.remove(e.id);
  }

  const ALL = ['1840', 'today'];
  const SRC = 'Wikipedia "Garh Palace, Jhalawar" and Outlook Traveller "Jhalawar: Of Gods and Kings" (secondary)';
  T.constructed = [
    { id: 'c-wall', kind: 'wall', path: O.poly, closed: true, thick: 2, merlon: false, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL, unreachableOk: true, unreachableNote: 'a solid schematic enclosure on the site outline; it has no gate (none has a source position), so it is seen from outside.',
      h: { v: 6, src: 'inferred', note: 'no wall height is given; a 6 m enclosure is assumed for a town palace described as a citadel-palace, a guess and not a measurement' },
      name: 'Enclosure on the mapped outline · schematic, 6 m assumed',
      basis: `${SRC}: a "citadel-palace" built by Maharaj Rana Madan Singh in 1840-45, a complex of several buildings, a temple, stables and a later theatre (1921). No wall line is mapped and no source describes walls or gates, so a plain enclosure is drawn on the OSM outline, which is a boundary and not a survey.` },
  ];

  carryOver(T, '1840', ['outline'], { note: 'the present mapped outline assumed unchanged since 1840; no earlier plan was found' });

  T.eras = [
    { id: '1840', year: '1840-45', label: 'Madan Singh builds the palace', short: '1840', lens: 'none',
      summary: 'The citadel-palace of the Jhalawar rulers, begun in 1840 by Maharaj Rana Madan Singh and completed in 1845, drawn only as a plain enclosure on the mapped compound.',
      basis: 'Documented layer: the mapped outline, carried back (inferred). Constructed layer: one schematic enclosure from the written description.',
      conjecture: 'No plan, survey or early view was read. Not drawn: any gate, the Mardana and Zenana wings, Mor Chowk, Moti, Chini and Manak Mahals, Bari Mahal garden, the temple, stables and the Bhawani Natya Shala (added 1921), because none has a position in any source read. Wall line and height are assumptions.',
      sources: [], facts: [`${SRC}: construction began in 1840 and ended in 1845 under Madan Singh, who became ruler in 1838; later rulers added to it.`] },
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'The compound as OpenStreetMap maps it on Terrarium terrain: the outline, nearby streets and a small building. The Government Museum occupies the Mardana section.',
      basis: 'OSM ways inside the grid; Terrarium DEM. Constructed view: written descriptions only.',
      conjecture: 'Heights are unknown (kerb-high). Missing: a plan with the buildings, courtyards and gates; wall and building heights.',
      sources: [], facts: [`${SRC}: the offices of the collectorate and police left in 2008; the Archaeology and Museums Department opened a museum in the Mardana section in 2012; the Bhawani Natya Shala theatre built by Bhawani Singh in 1921 is no longer in use.`] },
  ];
}
