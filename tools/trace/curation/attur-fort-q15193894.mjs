// Curation for Attur Fort (Salem district), Tamil Nadu. Evidence: docs/research/attur-fort-q15193894-pass.md.
// Tier T1 on the documented layer (OSM outline, two mapped temples, terrain); a labelled constructed layer is drawn from written descriptions only.
// The outline is OSM way 555497834 (historic=castle, Q15193894, about 14 ha); it is a site boundary, not a surveyed wall line.
import { levelInlandWaters, carryOver, bastionRing } from './_common.mjs';

export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Attur Fort (Salem district), Tamil Nadu. Auto-T1 trace with light curation, tier T1 (outline-only); T2 is blocked on a plan.',
  'Base: data/traces/attur-fort-q15193894.trace.json (OSM ODbL; Terrarium z15, ~30 m SRTM-derived terrain, so scarps and the moat are smoothed).',
  'The outline is OSM way 555497834 (historic=castle, Q15193894, about 14 ha; Wikipedia gives 62 acres, so the mapped line is smaller than the written area). No wall line is mapped.',
  'Constructed layer (eras c.1640, 1799, today; tinted): rampart on the mapped outline (9.1 m high, 4.6 m thick per Wikipedia), round bastions added in 1799, two openings where mapped residential roads meet the outline, two temples on their OSM footprints. Heights are assumptions with their rule stated.',
];

export default function curate(T, h) {
  const O = h.byId('outline');
  O.name = 'Fort outline · mapped (OSM way 555497834)';
  try { levelInlandWaters(T, h); } catch (e) { console.error('attur: levelInlandWaters skipped', e.message); }

  const SRC = 'Wikipedia "Attur Fort" and Live History India "Attur Fort: Salem\'s Little, Big Fort" (secondary)';
  const ALL = ['1640', '1799', 'today'];
  const LATE = ['1799', 'today'];
  const WALLH = { v: 9.1, src: 'inferred', note: 'about 30 ft high per Wikipedia and Live History India (both secondary); one figure for the whole circuit, which is not documented to be uniform' };
  const temple = (id, mapId, name, poly, dome) => ({ id, kind: 'building', poly, roof: 'flat', arches: false, src: `osm:way/${mapId}`, ev: 'schematic', conf: 0.2, eras: ALL, unreachableOk: true, unreachableNote: 'a solid schematic block with no door drawn; look at it from outside.',
    name: `${name} · schematic block on the mapped footprint, 6 m assumed`,
    basis: `${SRC}: the fort held three temples inside (Wikipedia). The footprint is the OSM building way ${mapId}, which names this temple; the written sources do not name it, its date or its form, so only a plain block is drawn.`,
    h: { v: 6, src: 'inferred', note: 'no height known; 6 m is a generic assumed height for a small shrine block' }, domes: dome ? [dome] : undefined });

  T.constructed = [
    { id: 'c-wall', kind: 'wall', path: O.poly, closed: true, thick: 4.6, merlon: true, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL, h: WALLH,
      name: 'Rampart on the mapped outline · schematic, 9.1 m by 4.6 m', basis: `${SRC}: walls about 30 ft high and 15 ft wide of dry-fitted cut stone, with the Vasishta river on the east and moats on the other sides. No wall line is mapped, so the rampart is drawn on the OSM outline, a site boundary and not a survey; the moat is not drawn.` },
    ...bastionRing({ path: O.poly, spacing: 75, r: 6, h: 11, hNote: 'assumed a little above the 9.1 m rampart; no bastion height is given', eras: LATE, idPrefix: 'c-bastion',
      basis: `${SRC}: after 1799 the British added bastions and flag-batteries, and two bomb-proof chambers. Count, shape and places are not documented: round bastions at regular spacing are drawn only to show the idea.` }),
    { id: 'c-gate-1', kind: 'gate', wall: 'c-wall', at: [-86.2, -114.8], w: 5, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL, name: 'Opening 1 (mapped residential road) · schematic', basis: `${SRC}: the fort is said to have four entrances, one in each direction, but none is located. A 5 m opening is cut where a mapped residential road (OSM way, unnamed) meets the south outline so the constructed fort can be entered; this is not a documented gate.` },
    { id: 'c-gate-2', kind: 'gate', wall: 'c-wall', at: [144.9, -115.1], w: 5, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL, name: 'Opening 2 (mapped residential road) · schematic', basis: `${SRC}: four entrances, one in each direction, none located. A 5 m opening is cut where a second mapped residential road meets the south outline; this is not a documented gate.` },
    temple('c-temple-kottai-perumal', 1193903865, 'Kottai Perumal Temple', h.byId('building-31').poly),
    temple('c-temple-kayanirmaleswarar', 1193903864, 'Arulmigu Kaayanirmaleswarar Temple', h.byId('building-30').poly),
  ];

  // historic eras: only the mapped outline is carried back; everything else is the constructed layer
  const NOTE = 'the present mapped outline assumed unchanged; no earlier plan was found';
  carryOver(T, '1640', ['outline'], { note: NOTE });
  carryOver(T, '1799', ['outline'], { note: NOTE });

  T.eras = [
    { id: '1640', year: 'c.1640', label: 'Gatti Mudaliar fort', short: 'Gatti Mudaliar', lens: 'none',
      summary: 'A rectangular stone fort of the Gatti Mudaliar chiefs under the Madurai Nayaks: a thick dry-fitted stone rampart, the river on the east and moats on the other sides, a water gate to an inner pool, and a court inside.',
      basis: 'Documented layer: only the mapped outline, carried back (inferred). Constructed layer: written descriptions only (rampart height and thickness from Wikipedia, secondary).',
      conjecture: 'Written sources date the building between about 1580 and 1650 and name different founders; one date is not drawn. No plan was found. Wall line, gates, moat, water gate, palaces, treasuries and court are not drawn: none has a source position here.',
      sources: [], facts: [`${SRC}: built in the 17th century by the Gatti Mudaliar chiefs; Live History India gives 1580-1650 and the chief Ramachandra Nayakar; Wikipedia names Lakshmana Nayakan. Walls about 30 ft high and 15 ft wide.`, `${SRC}: captured by Kantireva Narasa Raja Wodeyar of Mysore in 1641 (Live History India).`] },
    { id: '1799', year: '1799', label: 'British ordnance station', short: 'British 1799', lens: 'none',
      summary: 'After the Fourth Anglo-Mysore War the fort became a British ordnance station: added bastions and flag-batteries, two bomb-proof chambers, and the old court used as a chapel.',
      basis: 'Documented layer: only the mapped outline, carried back (inferred). Constructed layer: written descriptions only.',
      conjecture: 'The number, shape and places of the British bastions are not documented; round bastions at regular spacing are a schematic stand-in. The bomb-proof chambers, flag-batteries, chapel and officers\' tombs are not drawn: no position is known.',
      sources: [], facts: [`${SRC}: Hyder Ali held the fort until 1768 and regained it in 1769; Tipu Sultan used it as an arms depot; the Treaty of Srirangapatnam (1792) passed it to the Company; in 1799 it became an ordnance station and stayed one until 1854.`] },
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'The site as OpenStreetMap maps it now on Terrarium terrain, with two mapped temples. Parts of the fort are dilapidated and much of it is built over.',
      basis: 'OSM ways inside the window; Terrarium DEM. Constructed view: written descriptions only.',
      conjecture: 'Heights are unknown (kerb-high) on the documented layer. Missing: a plan with the wall circuit, gates, moat and water gate; wall heights; how much of the rampart still stands.',
      sources: [], facts: [`${SRC}: the site is under the Tamil Nadu archaeology department (Wikipedia also says ASI); Live History India says the Archaeological Survey took it over in 1921; sections are dilapidated and encroached on.`] },
  ];
}
