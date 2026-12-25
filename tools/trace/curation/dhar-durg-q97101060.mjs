// Curation for Dhar Fort (Dhar Durg), Dhar district, Madhya Pradesh. Evidence: docs/research/dhar-durg-q97101060-pass.md.
// Tier T1 on the documented layer (OSM outline, terrain). The constructed layer is a schematic rampart with tapering bastions on the outline: sources describe them but give no positions or heights.
import { bastionRing, carryOver } from './_common.mjs';

export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Dhar Fort (Dhar Durg), Dhar district, Madhya Pradesh. Auto-T1 trace with light curation, tier T1 (outline-only); T2 is blocked on a plan.',
  'Base: data/traces/dhar-durg-q97101060.trace.json (OSM ODbL; Terrarium z15, ~30 m SRTM-derived terrain). Checked: the outline is OSM way 322425735 (historic=fort), centred 14 m from the ledger point, about 255 x 340 m; this is the right hill.',
  'Kept: the outline. Dropped: roads that lie wholly outside the terrain grid or far from the fort. No gate, wall line, building or height is mapped.',
  'Constructed layer (eras c1344 and today, tinted): a rampart on the outline and tapering bastions at even spacing, assumed. Gates (Tughluq to British periods, one dated 1684-85) have no source position, so none is drawn.',
];

export default function curate(T, h) {
  const O = h.byId('outline');
  O.name = 'Fort outline · mapped (OSM way 322425735)';
  // drop roads with no vertex within the 320 m grid
  for (const e of [...T.elements]) {
    if (e.kind !== 'road') continue;
    const near = (e.path || []).some((p) => Math.abs(p[0]) < 300 && Math.abs(p[1]) < 300);
    if (!near) { try { h.remove(e.id); } catch (err) { /* absent */ } }
  }

  const ALL = ['c1344', 'today'];
  const SRC = 'World Monuments Fund "Dhar Fort Conservation", Wikipedia "Dhar" and theislamicheritage.com "Dhar Fort" (secondary)';
  T.constructed = [
    { id: 'c-wall', kind: 'wall', path: O.poly, closed: true, thick: 4, merlon: true, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL, unreachableOk: true, unreachableNote: 'a solid schematic rampart ring on the site outline; it has no gate (none has a source position), so it is seen from outside.',
      h: { v: 9, src: 'inferred', note: 'WMF calls the fortification "high" but gives no figure; 9 m is a guess for a small hill-top sandstone fort, not a measurement' },
      name: 'Rampart on the mapped outline · schematic, 9 m assumed',
      basis: `${SRC}: a sandstone fort on a small hill with a high, tapered fortification. No wall line is mapped, so the rampart is drawn on the OSM site outline, which is a boundary and not a survey.` },
    ...bastionRing({ path: O.poly, spacing: 70, r: 6, h: 11, hNote: 'assumed a little above the 9 m rampart; shape is a plain round tower, the sources say truncated cones', eras: ALL,
      basis: `${SRC}: truncated, cone-shaped bastions of different sizes. Count, size and positions are not documented; even spacing on the outline is a drawing convention, not evidence.` }),
  ];

  carryOver(T, 'c1344', ['outline'], { note: 'the present mapped outline assumed unchanged since the 14th century; no earlier plan was found' });

  T.eras = [
    { id: 'c1344', year: 'c. 1344', label: 'Tughluq fort', short: 'c1344', lens: 'none',
      summary: 'The sandstone fort on its small hill as sources attribute it to the Delhi sultan Muhammad bin Tughluq (completion dated 1344 by one web source; another credits Alauddin Khalji): a high tapered rampart with cone-shaped bastions.',
      basis: 'Documented layer: the mapped outline, carried back (inferred). Constructed layer: a plain rampart and bastions from written descriptions.',
      conjecture: 'No plan, survey or early view was read, and the builder and date are disputed between sources. Not drawn: any gate (Tughluq, Malwa Sultanate, Mughal, Pawar and British-period gateways are mentioned without positions), the rock-cut baoli, hamam, tunnels under bastions, Kharbuza Mahal, the later palace, and museum buildings, because none has a position or footprint in a source read. Wall line, height, bastion count and positions are assumptions.',
      sources: [], facts: [`${SRC}: the fort is thought to be built by Muhammad bin Tughluq, probably on the site of the older Dharagiri; the ancient town and fort are linked to the Paramara period.`] },
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'The site as OpenStreetMap maps it now on Terrarium terrain: the outline only. Later gateways, the palace, baoli and museum are described but not mapped.',
      basis: 'OSM way inside the grid; Terrarium DEM. Constructed view: written descriptions only.',
      conjecture: 'Heights are unknown. Missing: a plan with gates, walls, bastions and buildings; wall heights. Conservation of the baoli, gateways and fortification began in 2014 (WMF), so the present fabric differs from older descriptions.',
      sources: [], facts: [`${SRC}: one gateway dates to 1684-85 under Aurangzeb; the interior holds a rock-cut cistern, a Mughal-period palace with pillared porch, and late 19th-century buildings housing sculptures.`] },
  ];
}
