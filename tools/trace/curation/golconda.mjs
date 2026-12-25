// Curation for Golconda Fort (Hyderabad), Telangana. Evidence and conflicts: docs/research/golconda-pass.md.
// Tier T1 on the documented layer (OSM relation outline and five wall lines, terrain); a labelled constructed layer is drawn from written descriptions only.
import { carryOver, levelInlandWaters, bastionRing, pathLength } from './_common.mjs';

export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Golconda Fort (Hyderabad), Telangana. Auto-T1 trace with light curation, tier T1 (OSM-mapped; no plan or survey was read, so T2 is blocked).',
  'Base: data/traces/golconda.trace.json (OSM ODbL; Terrarium z15, ~30 m SRTM-derived terrain, so the granite hill is smoothed).',
  'Outline is OSM relation 9128913; wall lines are ways 28196629, 238304708, 766063231, 766064473 and 766064474. The mapped lines cover only part of the outer circuit.',
  'Constructed layer (era 1687 and today, tinted): rampart and bastions on the mapped wall lines. Gates, drawbridges, palaces and mosques have no sourced position and are not drawn.',
];

export default function curate(T, h) {
  h.byId('outline').name = 'Fort outline · mapped (OSM relation 9128913)';
  const W = [['wall-1', 28196629], ['wall-9', 238304708], ['wall-739', 766063231], ['wall-746', 766064473], ['wall-747', 766064474]];
  for (const [id, way] of W) h.byId(id).name = `Fort wall line · mapped (OSM way ${way}), height unknown`;
  try { levelInlandWaters(T, h); } catch (e) { console.error('golconda: levelInlandWaters skipped', e.message); }

  const ALL = ['1687', 'today'];
  const SRC = 'Telangana Tourism "Centuries-old Fortress of the Deccan" (official, secondary) and a tutorialspoint architecture page';
  const lens = W.map(([id]) => pathLength(h.byId(id).path));
  const mappedLen = lens.reduce((a, b) => a + b, 0);
  const spacing = Math.round(5000 / 87);   // 87 bastions written round a 5 km circuit: mean spacing, positions are not evidence
  T.constructed = [
    ...W.map(([id, way], i) => ({ id: `c-wall-${i + 1}`, kind: 'wall', path: h.byId(id).path, closed: false, thick: 4, merlon: true, src: `osm:way/${way}`, ev: 'schematic', conf: 0.2, eras: ALL,
      h: { v: 8, src: 'inferred', note: 'the page gives walls of 17 to 34 ft (5.2 to 10.4 m); 8 m is near the middle of that written range, not a measurement of this stretch' },
      name: `Granite rampart on mapped wall line ${i + 1} · schematic, 8 m assumed`,
      basis: `${SRC}: the Qutb Shahi granite fort extends 5 km in circumference, with walls of 17 to 34 ft and 87 semi-circular bastions. Drawn on the mapped line (OSM way ${way}, ${Math.round(lens[i])} m); the line is a map trace, not a survey.` })),
    ...W.flatMap(([id, way], i) => bastionRing({ path: h.byId(id).path, closed: false, spacing, r: 5, h: 11, hNote: 'a little above the 8 m rampart; the page says some bastions reach 60 ft (18 m), most are lower, so 11 m is an assumed typical value', eras: ALL, idPrefix: `c-bastion-w${i + 1}`,
      basis: `${SRC}: 87 semi-circular bastions round the 5 km circuit. Spacing is the written count divided by the written circuit (about ${spacing} m); the real positions are not documented.` })),
  ];
  const nb = T.constructed.filter((e) => e.kind === 'bastion').length;
  console.error(`golconda: mapped wall ${Math.round(mappedLen)} m of the written 5 km; ${nb} schematic bastions drawn of 87 written`);

  const keep = ['outline', ...W.map(([id]) => id)];
  carryOver(T, '1687', keep, { note: 'the present mapped outline and wall lines are assumed to match the Qutb Shahi fort at its fall in 1687; no plan of that date was read' });

  T.eras = [
    { id: '1687', year: '1687', label: 'Qutb Shahi fort at its fall', short: '1687', lens: 'none',
      summary: 'The Qutb Shahi granite fort when Aurangzeb ended the dynasty in 1687, shown as the mapped outline and five wall lines carried back, with a schematic rampart and bastions on those lines.',
      basis: `${SRC}: a mud fort of 1143 (Mankal) under the Warangal rulers, fortified in the 14th to 17th centuries by the Bahmani sultans and then the Qutb Shahis; granite walls of 17 to 34 ft; 87 semi-circular bastions; eight gateways, Fateh Darwaza outermost; the dynasty ended in 1687.`,
      conjecture: `Constructed view: rampart (8 m assumed) on the mapped wall lines (${Math.round(mappedLen)} m of the written 5 km) and ${nb} bastions at the mean written spacing. Not drawn: the eight gates (Fateh Darwaza, Bala Hisar Darwaza and the rest have no sourced position), the four drawbridges, moat, the Bala Hisar summit pavilion, the palaces, Taramati mosque and the rest of the 5 km circuit. The two pages disagree on size (about 11 km area against a 5 km circuit and 3 sq km outer fort); the 5 km figure was used.`,
      sources: [], facts: [`${SRC}: the fortress rests on a granite hill about 120 m high.`, 'Telangana Tourism: four drawbridges and mounted cannons are listed.'] },
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'The fort as OpenStreetMap maps it now on Terrarium terrain: the outline, five wall lines, tanks and the surrounding roads and buildings.',
      basis: 'OSM ways and relations inside the window; Terrarium DEM.',
      conjecture: 'Heights are unknown (kerb-high) on the documented layer. Missing: a plan with the wall circuit, gate and bastion positions, the palace terraces and wall heights.',
      sources: [], facts: [] },
  ];
}
