// Curation for Hajiganj Fort (Narayanganj, Bangladesh). Evidence: docs/research/hajiganj-pass.md.
// Tier T1 on the documented layer (one OSM outline, way 867774240, with six rounded corner lobes); no plan found.
// A labelled constructed layer (rampart on the lobe centres, six round bastions, a rampart-walk note) is drawn from Banglapedia / Wikipedia text only.
export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Hajiganj Fort, Narayanganj, Bangladesh. Auto-T1 trace with light curation, tier T1 (one mapped outline); T2 is blocked on a plan.',
  'Base: data/traces/hajiganj.trace.json (OSM ODbL; Terrarium z15 terrain).',
  'Outline is OSM way 867774240 (about 110 x 85 m, a polygon with six rounded lobes at its corners). The 226 nearby buildings and the roads are mapped context.',
  'Constructed layer (eras c.1610-50 and today, tinted): rampart joining the six mapped corner lobes and round bastions on them, from written descriptions (Banglapedia, Wikipedia). One schematic gate opening is cut at an assumed position: the river-facing gate is described but no source places it.',
];

export default function curate(T, h) {
  const O = h.byId('outline');
  O.name = 'Fort outline · mapped (OSM way 867774240)';
  const ALL = ['mughal', 'today'];
  const SRC = 'Banglapedia "Hajiganj Fort" and Wikipedia "Hajiganj Fort": quadrangular plan with rounded corner bastions, each with an internal stair to the rampart; curtain wall machicolated and pierced with musket holes; rampart walk about 1.22 m above the base; burnt brick and plaster';
  // centres of the six rounded lobes read from the OSM outline vertices (plan metres)
  const C = [[-8.3, 40.1], [-50.3, 29.5], [-40.6, -15.5], [3.4, -35.9], [52.7, -25.3], [32.7, 19.9]];
  T.constructed = [
    { id: 'c-wall', kind: 'wall', path: C, closed: true, thick: 2.5, merlon: true, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL,
      h: { v: 5, src: 'inferred', note: 'assumed 5 m: no wall height is given; only the 1.22 m rampart-walk elevation is written, so a low brick curtain of about 5 m is assumed' },
      name: 'Curtain wall joining the mapped corner bastions · schematic, 5 m assumed',
      basis: `${SRC}. The wall line is drawn straight between the six lobe centres of the mapped outline; the sources give no wall plan.` },
    ...C.map((c, i) => ({ id: `c-bastion-${i + 1}`, kind: 'bastion', at: c, r: 4.5, merlon: true, src: 'inferred', ev: 'schematic', conf: 0.15, eras: ALL,
      h: { v: 6, src: 'inferred', note: 'assumed 6 m, one metre above the assumed 5 m curtain; no bastion height is written' },
      name: `Round corner bastion ${i + 1} · schematic, 6 m assumed`,
      basis: `${SRC}. Position and the count of six follow the lobes of the OSM outline; the radius is assumed.` })),
    { id: 'c-gate-river', kind: 'gate', wall: 'c-wall', at: [-18.6, -25.7], w: 4, src: 'inferred', ev: 'schematic', conf: 0.05, eras: ALL,
      name: 'River gate · schematic opening, site assumed',
      basis: 'Banglapedia "Hajiganj Fort": one small pentagonal gateway faces the river. The wall side is an assumption (midpoint of the south-west curtain between bastions 3 and 4): no source places the gate, and it is cut so the enclosure can be entered. The pentagonal shape, rectangular frame and lotus finial are not drawn.' },
  ];
  T.eras = [
    { id: 'mughal', year: 'c.1610-50', label: 'Mughal river fort', short: 'Mughal', lens: 'none',
      summary: 'A small Mughal river fort on the Shitalakshya, probably raised soon after Islam Khan made Dhaka the capital, against Magh and Portuguese raiders: burnt-brick curtain with musket holes and rounded corner bastions.',
      basis: 'Constructed layer only: written descriptions; positions follow the mapped outline.',
      conjecture: 'The date is uncertain (Wikipedia infobox 1610/1650; builder given as Mir Jumla I or Islam Khan I). The gate is cut at an assumed spot on the south-west curtain (the river side is not known from sources). Not drawn: the pentagonal gate arch, rectangular frame and lotus finial, the freestanding square brick guard column in one corner, the cannon platform, the internal bastion stairs, musket holes and machicolation. No source places them and no plan was found.',
      sources: [], facts: ['Banglapedia: quadrangular fort, pentagonal gate toward the river, machicolated curtain, rampart walk about 1.22 m.', 'Wikipedia: burnt brick and plaster; no permanent interior structures.'] },
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'The mapped outline on Terrarium terrain; the fort area is used by the Narayanganj Fire Brigade headquarters (Banglapedia). The guard column is described as in ruins.',
      basis: 'OSM way 867774240 and the surrounding mapped buildings and roads; constructed view from written descriptions.',
      conjecture: 'Heights unknown on the documented layer. The DEM (about 30 m source) cannot resolve the fort. Missing: a plan, wall heights, the gate position, the extent of surviving fabric.',
      sources: [], facts: ['Banglapedia: fort area now the Narayanganj Fire Brigade headquarters.'] },
  ];
}
