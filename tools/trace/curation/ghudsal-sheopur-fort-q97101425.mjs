// Curation for Ghudsal Sheopur Fort (Maharaja Narsingh Mahal and Ghudsal), Sheopur, Madhya Pradesh. Evidence: docs/research/ghudsal-sheopur-fort-q97101425-pass.md.
// Tier T1 on the documented layer (OSM outline, OSM wall line clipped to the grid, marker, roads, terrain). Constructed layer: schematic rampart and bastions on the mapped wall line.
import { carryOver, bastionRing } from './_common.mjs';

export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Ghudsal Sheopur Fort, Sheopur district, Madhya Pradesh. Auto-T1 trace with light curation, tier T1 (outline and wall line); T2 is blocked on a plan.',
  'Base: data/traces/ghudsal-sheopur-fort-q97101425.trace.json (OSM ODbL; Terrarium z15, ~30 m SRTM-derived terrain). Checked: OSM node "sheopur fort" and the WMF pages place the fort here, beside the Seep (Sip) river.',
  'Kept: the outline (OSM way 478987478, castle), the closed OSM wall line (way 259047505) clipped to the grid, the marker and roads clipped to the grid. Dropped: the Sip and Kadwal waterlines (tens of km, outside the grid).',
  'Constructed layer (eras 1537 and today, tinted): a rampart on the mapped wall line and round bastions at regular assumed spacing. No gates (sources name gateways but give no position), no moat, no named buildings.',
];

const inside = (p) => Math.abs(p[0]) < 272 && Math.abs(p[1]) < 272;
function clipRuns(path, closed) {
  const pts = closed ? [...path, path[0]] : path; const runs = []; let cur = [];
  for (const p of pts) { if (inside(p)) cur.push(p); else { if (cur.length > 1) runs.push(cur); cur = []; } }
  if (cur.length > 1) runs.push(cur);
  return runs;
}

export default function curate(T, h) {
  const O = h.byId('outline');
  O.name = 'Fort outline · mapped (OSM way 478987478, historic=castle)';
  for (const id of ['waterway-7', 'waterway-8']) { try { h.remove(id); } catch (e) { /* absent */ } }

  const W = h.byId('wall-9'); const wruns = clipRuns(W.path, true).sort((a, b) => b.length - a.length);
  W.path = wruns[0]; W.closed = false; W.name = 'Wall line · mapped (OSM way 259047505), clipped to the grid, height unknown';
  // other runs of the same wall as extra mapped elements
  wruns.slice(1).forEach((r, i) => h.add({ id: `wall-9-${i + 2}`, kind: 'wall', path: r, closed: false, src: 'osm:way/259047505', ev: 'mapped', conf: 0.8, name: 'Wall line · mapped (OSM way 259047505), clipped to the grid, height unknown' }));
  for (const e of h.all('road')) { const r = clipRuns(e.path, false).sort((a, b) => b.length - a.length); if (!r.length) h.remove(e.id); else e.path = r[0]; }
  const M = h.byId('marker-1'); M.name = 'sheopur fort · mapped point (OSM node 11691419379)';

  const ALL = ['1537', 'today'];
  const SRC = 'WMF "Learning from Sheopur Fort" and Wikipedia "Sheopur" (secondary)';
  const runsAll = [wruns[0], ...wruns.slice(1)];
  const bastions = runsAll.flatMap((r, i) => bastionRing({ path: r, closed: false, spacing: 90, r: 6.5, h: 9, hNote: 'assumed a little above the 8 m rampart', eras: ALL, idPrefix: `c-bastion-${i + 1}`,
    basis: `${SRC}: the outer wall has strong bastions. Count and positions are not documented; round bastions at 90 m spacing on the mapped wall line are a schematic reading, not evidence.` }));
  T.constructed = [
    ...runsAll.map((r, i) => ({ id: `c-wall-${i + 1}`, kind: 'wall', path: r, closed: false, thick: 4, merlon: true, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL, unreachableOk: true, unreachableNote: 'a solid schematic rampart with no gate (gateways are named by the source but not positioned); seen from outside or from its line.',
      h: { v: 8, src: 'inferred', note: 'no wall height is given; 8 m is a guess for a mud-hillock fort wall with merlon parapet, not a measurement' },
      name: `Rampart on the mapped wall line ${i + 1} · schematic, 8 m assumed`,
      basis: `${SRC}: the outer wall (an enclosure of about 120 acres) has bastions, merlon-shaped parapets and gateways. The rampart follows the OSM wall line (way 259047505), assumed to be that outer wall; that identification is not stated by a source.` })),
    ...bastions,
  ];

  carryOver(T, '1537', ['outline', 'wall-9', ...wruns.slice(1).map((_, i) => `wall-9-${i + 2}`)], { note: 'the present mapped lines assumed unchanged since the traditional 1537 founding; no earlier plan was found' });

  T.eras = [
    { id: '1537', year: '1537', label: 'Gaur Rajput fort', short: '1537', lens: 'none',
      summary: 'The traditional founding date (Indra Singh, Gaur Rajputs) of a fort on a mud hillock beside the Seep river: an outer walled enclosure with bastions, parapets and gateways.',
      basis: 'Documented layer: the mapped outline and wall line, carried back (inferred). Constructed layer: a rampart and bastions from written descriptions.',
      conjecture: 'No plan, survey or early view was read. Not drawn: gates and gateways (named, no position), the moat fed by the Seep, the inner enclosure boundary, Narsingh Mahal, Gujari Mahal, the charbagh and Moti Mahal (no positions), the Scindia-era Diwan-e-Aam and Darbar Hall (later). Wall height, bastion count and positions are assumptions; the wall ring may not be the outer wall.',
      sources: [], facts: [`${SRC}: by tradition the city and fort were founded in 1537 by Indra Singh of the Gaur Rajputs; sources conflict (a 1026 pillar edict mentions the fort, Alauddin Khalji took it in 1301).`] },
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'The site as OpenStreetMap maps it: a castle outline, a closed wall line about 825 x 720 m, a fort marker and roads, on Terrarium terrain.',
      basis: 'OSM ways and node inside the grid; Terrarium DEM. Constructed view: written descriptions only.',
      conjecture: 'Heights are unknown (kerb-high). Missing: a plan with gates, bastions, moat and buildings; wall heights. The wall ring extends beyond the 275 m grid and is clipped.',
      sources: [], facts: [`${SRC}: the outer enclosure is about 120 acres; a conservation survey (WMF) found structural cracks and encroaching settlement; the Darbar Hall now houses a Sahariya museum.`] },
  ];
}
