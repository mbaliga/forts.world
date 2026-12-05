// Curation for the Orchha fort complex (Raja Mahal, Jahangir Mahal, Ram Raja temple on the Betwa island), Niwari district, Madhya Pradesh. Evidence: docs/research/orchha-pass.md.
// Tier T1 on the documented layer (OSM outline, mapped wall line, building footprints, terrain). The constructed layer is a rampart on the mapped wall line with 16 round bastions (the count the written source gives as "over 15"); no plan was found.
import { carryOver, levelInlandWaters, bastionRing, pathLength } from './_common.mjs';

export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Orchha fort complex, Niwari district, Madhya Pradesh. Auto-T1 trace with light curation, tier T1; T2 is blocked on a plan.',
  'Base: data/traces/orchha.trace.json (OSM ODbL; Terrarium z15, ~30 m SRTM-derived terrain, so the island scarps and river are not resolved). Origin 25.349931, 78.644223 against ledger point 25.350556, 78.644167: the same place (about 70 m apart); OSM relation 14634834 "Orchha Fort" (Q20873390) is the outline.',
  'Mapped and kept: the outline, the wall line OSM way 482278650 (which follows the outline), the Raj Mahal, Jahangiri Mahal and Ram-Raja points, mapped building footprints, roads and wall fragments inside the 900 m terrain grid. Elements that run outside the grid (the Betwa line, a second waterway, a long water way, two wall ways) are dropped as hanging.',
  'Constructed layer (eras 1531, 1605 and today, tinted): a rampart on the mapped wall line and 16 round bastions at even spacing. Heights are assumptions with their rule stated; the three entrances, the bridge, the palaces and temples are not drawn (no position or size in any source read).',
];

const LIM = 445;
export default function curate(T, h) {
  const O = h.byId('outline');
  O.name = 'Fort outline · mapped (OSM relation 14634834)';
  // drop elements that leave the terrain grid (they would hang in the air)
  const out = T.elements.filter((e) => {
    const pts = e.poly || e.path || (e.at ? [e.at] : []);
    return pts.some((p) => Math.abs(p[0]) > LIM || Math.abs(p[1]) > LIM);
  }).map((e) => e.id).filter((id) => id !== 'outline');
  h.remove(...out);
  try { levelInlandWaters(T, h); } catch (e) { console.error('orchha: levelInlandWaters skipped', e.message); }

  const W = h.byId('wall-19');
  W.name = 'Fort wall line · mapped (OSM way 482278650)';
  const len = pathLength(W.path, false), n = 16;
  const ALL = ['1531', '1605', 'today'];
  const SRC = 'Lonely Planet "The medieval art and architectural wonders of Orchha" (secondary): the fort is heavily fortified with over 15 rounded bastions and three entrances; Wikipedia "Orchha": a palace-fort on a seasonal island of the Betwa, surrounded by a battlement wall';
  T.constructed = [
    { id: 'c-wall', kind: 'wall', path: W.path, closed: false, thick: 3, merlon: true, src: 'inferred', ev: 'schematic', conf: 0.15, eras: ALL,
      h: { v: 8, src: 'inferred', note: 'no wall height is given in any source read; 8 m is a round figure for a palace-fort curtain, an assumption, not a measurement' },
      name: 'Battlement wall on the mapped wall line · schematic, 8 m assumed',
      basis: `${SRC}. The wall is drawn on the OSM wall line (way 482278650), which the base trace maps along the island edge; its course is OpenStreetMap, its height and battlements are the written description plus assumption.` },
    ...bastionRing({ path: W.path, closed: false, spacing: len / n, r: 5.5, h: 9, hNote: 'assumed 1 m above the 8 m curtain; round plan from the written description, radius 5.5 m is an assumption', eras: ALL,
      basis: `${SRC}. Sixteen is the smallest whole number above "over 15"; they are spaced evenly along the mapped wall line because no source gives their positions.` }),
  ];

  const keepOld = ['outline', 'wall-19', 'marker-3'];
  carryOver(T, '1531', keepOld, { note: 'the present mapped line assumed to stand for the first fort of Rudra Pratap Singh and the early Raja Mahal; no early plan was found' });
  carryOver(T, '1605', [...keepOld, 'marker-2'], { note: 'the present mapped line assumed unchanged at the time of the Jahangir Mahal (1605 per Wikipedia "Orchha Fort complex"); no plan was found' });

  T.eras = [
    { id: '1531', year: '1531', label: 'Rudra Pratap Singh, first fort', short: 'c.1531', lens: 'none',
      summary: 'The island palace-fort founded by the Bundela chief Rudra Pratap Singh (r. 1501-1531), with the Raja Mahal as the oldest structure; shown as a battlemented wall with round bastions on the mapped line.',
      basis: 'Documented layer: the mapped outline, wall line and Raj Mahal point, carried back (inferred). Constructed layer: rampart and 16 bastions from written descriptions.',
      conjecture: 'The sources conflict on the founding (some time after 1501, or 1531) and on the Raja Mahal builder (early 16th century, or Madhukar Shah r. 1554-1591). Not drawn: the three entrances (unnamed, no position), the 14-arch bridge, the Raja Mahal itself (no footprint size), Sheesh Mahal, gardens.',
      sources: [], facts: ['Wikipedia "Orchha Fort complex" and "Orchha": Rudra Pratap Singh founded Orchha State in 1501 and built the fort; the palace-fort stands on a seasonal island of the Betwa. Lonely Planet: his son Bharti Chand moved the capital from Garhkundar to Orchha.'] },
    { id: '1605', year: '1605', label: 'Bir Singh Deo, Jahangir Mahal', short: '1605', lens: 'none',
      summary: 'The fort at the time of Bir Singh Deo (r. 1605-1627), who is said to have built the Jahangir Mahal to host the Mughal emperor for one night; the Bundela style peaks under him.',
      basis: 'Documented layer: the mapped outline, wall, Raj Mahal and Jahangiri Mahal points, carried back (inferred). Constructed layer: the same rampart and bastions.',
      conjecture: 'The Jahangir Mahal is described (square plan, four levels, eight large domes) but no footprint dimensions or plan were read, so it is not drawn as a mass. Not drawn: entrances, bridge, Rai Praveen Mahal (built for Raja Indrajit era, no date given), Ram Raja temple (date of conversion not given), Chaturbhuj temple.',
      sources: [], facts: ['Wikipedia "Orchha Fort complex": Jahangir Mahal built by Bir Singh Deo in 1605, four levels, eight large domes, symmetrical square plan, mixed Muslim and Rajput features. Incredible India: attributed to Vir Singh Deo, with a legend that it was assembled overnight.'] },
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'The complex as OpenStreetMap maps it now on Terrarium terrain: outline, wall line, named palaces and the Ram Raja temple as points, building footprints and roads. The royal family lived in the Raja Mahal until 1783.',
      basis: 'OSM ODbL; Terrarium DEM. Constructed view: written descriptions only.',
      conjecture: 'Unsourced heights are kerb-high on the documented layer. Missing: a plan with the wall circuit, entrances, bastion positions and building heights.',
      sources: [], facts: ['Wikipedia "Orchha Fort complex": the Raja Mahal was abandoned in 1783 and part of it is now the Ram Raja temple; Jahangir Mahal houses a small museum; Mughal forces under Aurangzeb took Orchha in October 1635 (Wikipedia "Orchha").'] },
  ];
}
