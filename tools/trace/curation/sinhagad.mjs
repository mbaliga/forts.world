// Curation for Sinhagad (Kondhana), Pune district, Maharashtra. Evidence: docs/research/sinhagad-pass.md.
// Tier T1 on the documented layer (OSM outline, the mapped fort node, the mapped Kalyan Gate node, two mapped cliff lines, terrain);
// a labelled constructed layer is drawn from written descriptions only. No plan could be registered (the only Commons plan is CC BY-SA).
import { levelInlandWaters, carryOver, gateTowers } from './_common.mjs';

export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Sinhagad (Kondhana), Pune district, Maharashtra. Auto-T1 trace with light curation, tier T1 (outline-only); T2 is blocked on a plan.',
  'Base: data/traces/sinhagad.trace.json (OSM ODbL; Terrarium z15, ~30 m SRTM-derived terrain, so scarps are smoothed).',
  'The outline is OSM way 126392859 (historic=castle, about 1.3 km across, a site boundary and not a surveyed wall). It runs east beyond the 450 m terrain grid, so the outline, roads and cliffs are clipped to the grid.',
  'Kalyan Gate is the OSM node 3721058066. Pune Darwaza has no mapped position and is not drawn.',
  'Constructed layer (eras 1670, 1818, today, tinted): a low rampart on the clipped outline, the Kalyan gate with its ~15 m bastion (a written height, secondary). Heights are assumptions with their rule stated.',
];

const inGrid = (p) => p[0] > -445 && p[0] < 445 && p[1] > -445 && p[1] < 445;
const snap = (p, path) => { let best = [1e9, p, 0]; for (let j = 0; j < path.length - 1; j++) { const a = path[j], b = path[j + 1], dx = b[0] - a[0], dy = b[1] - a[1], l2 = dx * dx + dy * dy || 1, u = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / l2)), q = [a[0] + u * dx, a[1] + u * dy], d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (d < best[0]) best = [d, q, j]; } return best; };

export default function curate(T, h) {
  const O = h.byId('outline');
  O.name = 'Sinhagad outline · mapped (OSM way 126392859), clipped to the terrain grid';

  // ---- clip to the terrain grid (parts outside hang in the air) --------------------------------------------------------
  const ring = O.poly; const out = ring.map((p) => !inGrid(p));
  const first = out.indexOf(true), last = out.lastIndexOf(true);
  // rotate so the ring starts just after the outside run, then drop the outside run: the open path ends at the grid edge on the east side
  const start = (last + 1) % ring.length; const rot = [...ring.slice(start), ...ring.slice(0, start)];
  const open = rot.filter(inGrid);
  O.poly = open; O.note = `${O.note ? O.note + ' ' : ''}The east tail of the mapped outline (about ${first}-${last} of ${ring.length} vertices, x > 450 m) is beyond the 450 m terrain grid and is cut off; the ring closes by a straight chord there.`;
  const clipRuns = (path) => { const runs = []; let cur = []; for (const p of path) { if (inGrid(p)) cur.push(p); else { if (cur.length > 1) runs.push(cur); cur = []; } } if (cur.length > 1) runs.push(cur); return runs; };
  for (const e of [...T.elements]) {
    if (!e.path || !['cliff', 'road'].includes(e.kind) || e.path.every(inGrid)) continue;
    const runs = clipRuns(e.path); if (!runs.length) { h.remove(e.id); continue; }
    e.path = runs.sort((a, b) => b.length - a.length)[0]; e.note = `${e.note ? e.note + ' ' : ''}Clipped to the terrain grid.`;
  }
  for (const e of [...T.elements]) if (e.poly && e.kind !== 'outline' && !e.poly.every(inGrid)) h.remove(e.id);
  try { levelInlandWaters(T, h); } catch (e) { console.error('sinhagad: levelInlandWaters skipped', e.message); }

  const K = h.byId('marker-2'); K.name = 'Kalyan Gate · mapped point (OSM node 3721058066)';
  const M1 = h.byId('marker-1'); M1.name = 'Sinhagad Fort · mapped point (OSM node 2165009895)';

  // ---- constructed layer -----------------------------------------------------------------------------------------------
  const ALL = ['1670', '1818', 'today'];
  const WIKI = 'Wikipedia "Sinhagad"', TREK = 'trek guide "Sinhgad" (oocities trekforts, secondary)';
  const wallPath = open; // open path: no wall across the east approach
  const [d, kq, kseg] = snap(K.at, wallPath);
  const kAt = [+kq[0].toFixed(1), +kq[1].toFixed(1)];
  const c = [
    { id: 'c-wall', kind: 'wall', path: wallPath, closed: false, thick: 3, merlon: true, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL,
      h: { v: 6, src: 'inferred', note: 'no wall height is given by any source read; 6 m is a low curtain on a cliff edge, well under the roughly 15 m Kalyan bastion' },
      name: 'Rampart on the mapped outline · schematic, 6 m assumed', basis: `${WIKI}: the fort was built to use the very steep slopes of its hill for defence; a Live History India article says battlements run down the slopes. No wall line is mapped, so a low rampart is drawn on the clipped OSM outline (a site boundary, not a survey). The east side, where the Pune road comes up, is left open.` },
    { id: 'c-gate-kalyan', kind: 'gate', wall: 'c-wall', at: kAt, w: 5, src: 'osm:node/3721058066', ev: 'schematic', conf: 0.2, eras: ALL,
      name: 'Kalyan Darwaza · schematic opening', basis: `${TREK}: Kalyan Darwaza is the official main entrance, wide enough for an elephant, with steps down to Kalyan village. Position: the OSM node "Kalyan Gate", snapped ${d.toFixed(0)} m to the outline; the 5 m width is an assumption.` },
    { id: 'c-bastion-kalyan', kind: 'bastion', at: [+(kAt[0] + 12).toFixed(1), +(kAt[1] + 8).toFixed(1)], r: 6, merlon: true, src: 'inferred', ev: 'schematic', conf: 0.15, eras: ALL,
      h: { v: 15, src: 'inferred', note: 'about 50 ft (15 m) per the trek guide (secondary), a visitor estimate' },
      name: 'Kalyan bastion · schematic, 15 m', basis: `${TREK}: Kalyan Darwaza is flanked by a very tall bastion of roughly 50 feet. Which side, its plan and radius are not documented; placed 14 m from the gate point as an assumption.` },
  ];
  T.constructed = c;
  void gateTowers;

  // ---- eras: historic eras carry back the mapped lines only ----------------------------------------------------------
  const keep = ['outline', 'marker-1', 'marker-2', 'cliff-3', 'cliff-4'].filter((id) => T.elements.some((e) => e.id === id));
  carryOver(T, '1670', keep, { note: 'the present mapped lines assumed unchanged since 1670; no earlier plan was found' });
  carryOver(T, '1818', keep, { note: 'the present mapped lines assumed unchanged since 1818; no earlier plan was found' });

  T.eras = [
    { id: '1670', year: '1670', label: 'Retaking by Tanaji Malusare', short: 'Tanaji 1670', lens: 'none',
      summary: 'Kondhana as the Marathas retook it from the Mughals on a night in February 1670, scaled by the cliff edge; renamed Sinhagad after Tanaji died in the fight.',
      basis: 'Documented layer: the mapped outline, fort node, Kalyan Gate node and two cliff lines, carried back (inferred). Constructed layer: written descriptions only.',
      conjecture: 'No plan, survey or early view was read. Wall line, heights and the Pune Darwaza position are not drawn or are assumptions. Not drawn: stables, Kali and Kondhaneshwar temples, tanks (Devtake), Tanaji memorial, Tanaji Kada, because none has a source position here.',
      sources: [], facts: [`${WIKI}: Tanaji Malusare retook the fort from the Mughals in 1670 by a night climb of the cliff and died in the fighting; the fort was Mughal since the Treaty of Purandar (1665).`, 'Wikipedia "Battle of Sinhagad": the night of 4 February 1670; the Marathas used rope ladders on very difficult walls.'] },
    { id: '1818', year: '1818', label: 'British siege and surrender', short: 'British 1818', lens: 'none',
      summary: 'The fort at the end of the Third Anglo-Maratha War: besieged by the East India Company from 1817 and surrendered on 1 March 1818 after bombardment.',
      basis: 'Documented layer: the same mapped lines, carried back. Constructed layer: as 1670; no British-era plan was read.',
      conjecture: 'No British-era drawing was read; damage from the howitzers, mortars and 18-pounders is not drawn. Rajwada, Jawahir Khana and Ratna Shala (listed in 1876, fate unknown) have no position and are not drawn.',
      sources: [], facts: [`${WIKI}: General Pritzler besieged the fort in 1817 and it passed to the British.`, 'livehistoryindia article: the garrison surrendered on 1 March 1818 after fire from howitzers, mortars and 18-pounders.'] },
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'The hill as OpenStreetMap maps it now on Terrarium terrain: the fort node, the Kalyan Gate node, two cliff lines, paths and a road to the summit plateau.',
      basis: 'OSM ways and nodes inside the window; Terrarium DEM. Constructed view: written descriptions only.',
      conjecture: 'Heights are unknown (kerb-high) on the documented layer. Missing: a plan with the wall circuit, Pune Darwaza, tanks and temples; wall heights. The outline is clipped at the east edge of the 450 m grid.',
      sources: [], facts: [`${WIKI}: summit 1,317 m above sea level, about 760 m above the ground below; a road reaches the top and a 2.7 km trail climbs about 600 m.`] },
  ];
}
