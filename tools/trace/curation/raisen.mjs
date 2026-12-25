// Curation for Raisen Fort, Raisen district, Madhya Pradesh. Evidence: docs/research/raisen-pass.md.
// Tier T1 (outline-only): OSM way 903272677 "Raisen Fort" and terrain. The outline reaches about 645 m from the origin, beyond the ~455 m terrain grid, so the constructed rampart is clipped to the grid.
import { levelInlandWaters, bastionRing, pathLength } from './_common.mjs';

export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Raisen Fort, Raisen district, Madhya Pradesh. Auto-T1 trace with light curation, tier T1 (outline-only); T2 is blocked on a plan.',
  'Base: data/traces/raisen.trace.json (OSM ODbL; Terrarium terrain). The outline is OSM way 903272677 (a site boundary, not a surveyed wall); the two mapped roads are kept as context.',
  'Constructed layer (eras 1543 and today, tinted): a rampart on the mapped outline inside the terrain grid and 13 bastions, both from the written count (ASI Bhopal circle). Nine gateways are written but none has a position, so none is drawn.',
];

const G = 455; // terrain half-extent in metres (grid ~455 m)
export default function curate(T, h) {
  const O = h.byId('outline');
  O.name = 'Fort outline · mapped (OSM way 903272677)';
  try { levelInlandWaters(T, h); } catch (e) { console.error('raisen: levelInlandWaters skipped', e.message); }

  // the part of the outline that lies inside the terrain grid, as open runs
  const inG = (p) => Math.abs(p[0]) < G - 10 && Math.abs(p[1]) < G - 10;
  const ring = O.poly, runs = []; let cur = [];
  for (let k = 0; k < 2; k++) for (const p of ring) { if (inG(p)) cur.push(p); else if (cur.length) { runs.push(cur); cur = []; } }
  if (cur.length) runs.push(cur);
  // keep the longest run that does not repeat (the loop was walked twice to join the seam)
  const uniq = []; for (const r of runs) { if (!uniq.some((u) => u[0][0] === r[0][0] && u[0][1] === r[0][1])) uniq.push(r); }
  const SRC = 'ASI Bhopal Circle page "Raisen fort" (nine gateways, 13 bastions) and the MP Tourism page "Raisen fort and Islamnagar"';
  const ALL = ['1543', 'today'];
  const full = pathLength(ring, true);
  const spacing = full / 13;
  T.constructed = uniq.filter((r) => r.length > 1).map((r, i) => ({ id: `c-wall-${i + 1}`, kind: 'wall', path: r, thick: 5, merlon: true, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL,
    h: { v: 8, src: 'inferred', note: 'no height is given by any source read; 8 m is a typical hill-fort curtain on a sandstone scarp, an assumption' },
    name: `Rampart on the mapped outline (part ${i + 1}) · schematic, 8 m assumed`,
    basis: `${SRC}: the fort has thick stone walls on a sandstone outcrop. No wall line is mapped, so the rampart follows the OSM outline, a site boundary; it is drawn only where the outline lies inside the terrain grid.` }));
  T.constructed.push(...bastionRing({ path: ring, spacing, r: 6, h: 10, hNote: 'assumed a little above the 8 m rampart', eras: ALL, skipIf: (p) => !inG(p),
    basis: `${SRC}: 13 bastions are written. Spacing is even (outline length / 13) and positions are a reading of the map, not evidence; bastions that fall outside the terrain grid are not drawn.` }));

  T.diffs ||= {};
  T.diffs['1543'] = { remove: T.elements.filter((x) => x.id !== 'outline').map((x) => x.id), add: [], modify: { outline: { ev: 'inferred', conf: 0.3, name: 'Fort outline · carried back, inferred', note: 'the present mapped outline assumed unchanged since 1543; no earlier plan was found' } } };

  T.eras = [
    { id: '1543', year: '1543', label: 'Siege of Raisen', short: 'Siege 1543', lens: 'none',
      summary: 'The sandstone hill fort at the time of the six-month siege by Sher Shah Suri, ended by the surrender of Puran Mal.',
      basis: 'Documented layer: only the mapped outline, carried back (inferred). Constructed layer: the written counts of bastions only.',
      conjecture: 'The wall line, heights and bastion positions are assumptions; the 1543 fabric is not separated from earlier or later work. The nine gateways, palaces (Badal Mahal, Hawa Mahal and others), tanks and temples have no mapped or plan position, so are not drawn.',
      sources: [], facts: ['Wikiwand "Siege of Raisen": Sher Shah Suri besieged Raja Puran Mal at Raisen for about six months; Puran Mal surrendered in January 1543.'] },
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'The fort as OpenStreetMap maps it now: a boundary outline on a sandstone spur, with two roads near it.',
      basis: 'OSM ways inside the window; Terrarium DEM. Constructed view: written counts only.',
      conjecture: 'Heights are unknown (kerb-high) on the documented layer. Missing: a plan with the wall circuit, the nine gates, palaces and tanks; terrain covering the whole outline.',
      sources: [], facts: [`${SRC}: nine gateways and 13 bastions; remains include a mosque, palaces such as Badal Mahal, Hawa Mahal and Jehangir Mahal, and the Rani Tal pool.`] },
  ];
}
