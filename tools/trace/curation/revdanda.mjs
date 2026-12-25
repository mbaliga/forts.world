// Curation for Revdanda (Portuguese Chaul), Raigad, Maharashtra. Evidence: docs/research/revdanda-pass.md.
// Tier T1 on the documented layer (OSM fort outline, coast, roads, Terrarium terrain); a labelled constructed layer is drawn from written descriptions only.
// The outline is OSM way 658563498 (historic=fort, Q24909257, about 716 x 552 m). It is the town-fort boundary as mapped, not a survey.
import { carryOver, bastionRing, gateTowers, rectAt, levelInlandWaters } from './_common.mjs';

export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Revdanda (Portuguese Chaul), Raigad, Maharashtra. Auto-T1 trace with light curation, tier T1 (outline + walls); T2 is blocked on a plan.',
  'Base: data/traces/revdanda.trace.json (OSM ODbL; Terrarium z15, ~30 m SRTM-derived terrain, so the shore and creek are smoothed). Seven mapped elements: fort outline and wall line (OSM way 658563498), coastline, sea, three roads.',
  'Constructed layer (eras 1531 and c.1600, tinted): the small square castle (Santa Maria do Castelo), then the bastioned town wall on the mapped outline with a sea gate and a land gate where the mapped road meets the outline. Heights are assumptions with their rule stated.',
];

const SRC = 'HPIP "Chaul [Revdanda Fort]" and Wikipedia "Revdanda", "Revdanda Fort", "Siege of Chaul (1570-1571)" (secondary)';

const snap = (p, ring) => { let best = [1e9, p]; for (let j = 0; j < ring.length; j++) { const a = ring[j], b = ring[(j + 1) % ring.length], dx = b[0] - a[0], dy = b[1] - a[1], l2 = dx * dx + dy * dy || 1, u = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / l2)), q = [a[0] + u * dx, a[1] + u * dy], d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (d < best[0]) best = [d, q]; } return best; };

export default function curate(T, h) {
  const O = h.byId('outline');
  O.name = 'Fort outline · mapped (OSM way 658563498)';
  h.byId('outline-wall').name = 'Perimeter wall · line mapped (OSM way 658563498), height unknown';
  h.byId('road-2').name = 'Modern road · OSM way 104841417 (tertiary)';
  try { levelInlandWaters(T, h); } catch (e) { console.error('revdanda: levelInlandWaters skipped', e.message); }

  // gates: the two points where the mapped road 104841417 crosses the outline. The south one is taken as the sea gate and the north one as the land gate
  // (HPIP names a sea gate and a land gate; Wikipedia puts the main entrance on the south side; the fort/beach end is south-south-east).
  const ring = O.poly;
  const GS = snap([146.5, -247.5], ring)[1].map((v) => +v.toFixed(1));
  const GN = snap([28.3, 215.3], ring)[1].map((v) => +v.toFixed(1));

  // the square castle: about 2,500 m2 (50 x 50 m) at the south-south-east end, inside the outline near the south crossing; the position is assumed
  const CC = [150, -205], CS = 50;
  const castle = rectAt(CC, CS, CS, 0);

  const ERAS_TOWN = ['1600'], ERAS_ALL = ['1531', '1600'];
  const castleBasis = `${SRC}: a small square stone fort (about 2,500 square metres, walls about 4.5 m thick) was authorised in 1521 and finished in 1524 at the far south-south-east end next to the beach and the factory; turrets survive at three of the four corners. Its true position inside the outline is not mapped: the square is placed near the southern road crossing as an assumption.`;
  T.constructed = [
    { id: 'c-castle-wall', kind: 'wall', path: castle, closed: true, thick: 4.5, merlon: true, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ERAS_ALL, unreachableOk: true, unreachableNote: 'a closed schematic square with no gate drawn (none is documented); look at it from outside.',
      h: { v: 8, src: 'inferred', note: 'no height is given for the castle; 8 m is an assumed rule for a small 16th-century Portuguese square fort with 4.5 m thick walls' },
      name: 'Square castle (Santa Maria do Castelo) · schematic, 8 m assumed, position assumed', basis: castleBasis },
    ...[[-1, -1], [-1, 1], [1, 1]].map(([sx, sy], i) => ({ id: `c-castle-turret-${i + 1}`, kind: 'tower', at: [CC[0] + sx * CS / 2, CC[1] + sy * CS / 2], r: 4.5, merlon: true, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ERAS_ALL, unreachableOk: true, unreachableNote: 'a solid schematic turret with no stair drawn; look at it from the castle wall line.',
      h: { v: 11, src: 'inferred', note: 'assumed 3 m above the 8 m castle wall; the keep is one of the three surviving corner turrets, which one is not stated' },
      name: `Castle corner turret ${i + 1} · schematic, 11 m assumed`, basis: `${SRC}: turrets survive at three of the four corners (one is a keep); the fourth was removed when the parish church was enlarged, and the church stood outside the south-east corner, so the south-east corner is left empty.` })),

    { id: 'c-wall', kind: 'wall', path: ring, closed: true, thick: 2.5, merlon: true, src: 'osm:way/658563498', ev: 'schematic', conf: 0.15, eras: ERAS_TOWN,
      h: { v: 8, src: 'inferred', note: 'no town-wall height is given by any source read; 8 m is an assumed rule for a bastioned curtain, with the 2.5 m thickness taken from the shield wall that HPIP describes' },
      name: 'Town wall on the mapped outline · schematic, 8 m assumed', basis: `${SRC}: after the 1570-71 siege the town was enclosed with walls and a bastioned perimeter that was raised in the late 1500s and improved until 1740; the perimeter had two access points, a sea gate and a land gate. The wall is drawn on the OSM outline, which is a site boundary, not a survey of the circuit.` },
    ...bastionRing({ path: ring, spacing: 200, r: 12, h: 9, hNote: 'assumed a metre above the 8 m curtain', angular: true, eras: ERAS_TOWN, avoid: [[...GS, 40], [...GN, 40], [...CC, 45]],
      basis: `${SRC}: bastions are named for the perimeter, and the 1570-71 siege works are said to have put one every 200 m. The spacing is taken from that figure and applied to the mapped outline; the true bastion count, shape and sites are not documented.` }),
    { id: 'c-gate-sea', kind: 'gate', wall: 'c-wall', at: GS, w: 5, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ERAS_TOWN, name: 'Sea gate (Porta do Mar) · schematic opening, site assumed',
      basis: `${SRC}: a sea gate (Porta do Mar) and a land gate are named, and the main entrance is on the south side. A 5 m opening is cut where the mapped road (OSM way 104841417) crosses the southern outline; which crossing is which gate is an assumption.` },
    { id: 'c-gate-land', kind: 'gate', wall: 'c-wall', at: GN, w: 5, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ERAS_TOWN, name: 'Land gate · schematic opening, site assumed',
      basis: `${SRC}: a land gate is named beside the sea gate. A 5 m opening is cut where the mapped road (OSM way 104841417) crosses the northern outline; the gate is assumed to be this crossing.` },
    ...gateTowers({ wallPath: [...ring, ring[0]], gateAt: GS, id: 'c-gtower-sea', r: 5, h: 11, hNote: 'assumed 3 m above the 8 m curtain', gap: 9, eras: ERAS_TOWN,
      basis: `${SRC}: a sea gate exists; the surviving gates carry a crest and a projecting crown. A flanking pair of plain towers is a schematic stand-in, not a documented form.` }),
    ...gateTowers({ wallPath: [...ring, ring[0]], gateAt: GN, id: 'c-gtower-land', r: 5, h: 11, hNote: 'assumed 3 m above the 8 m curtain', gap: 9, eras: ERAS_TOWN,
      basis: `${SRC}: a land gate exists. A flanking pair of plain towers is a schematic stand-in, not a documented form.` }),
  ];

  // historic eras: only the mapped sea and coast are carried back; the modern roads and the present outline are not
  const natural = ['sea-0', 'coastline-3'];
  carryOver(T, '1531', natural, { note: 'the present mapped shore assumed unchanged since 1531; no earlier survey was read' });
  carryOver(T, '1600', [...natural, 'outline'], { note: 'the present mapped outline and shore assumed unchanged since c.1600; no early plan was registered' });

  T.eras = [
    { id: '1531', year: '1531', label: 'Castle and shield wall', short: 'Castle 1531', lens: 'none',
      summary: 'Portuguese Chaul at its start: a small square stone castle beside the factory and the beach, with turrets at three corners, before the town was walled.',
      basis: 'Documented layer: only the mapped coast and sea, carried back (inferred). Constructed layer: written descriptions only.',
      conjecture: 'No plan was registered. The castle position inside the outline is assumed. Not drawn: the 2.5 m shield wall to the estuary and the powder magazine (no position), the factory and square, Our Lady of the Sea (founded mid-1530s), the creek shore of the time, and the wooden fort that preceded the castle. Sources disagree on the dates (1521 authorised, 1524 finished, 1531 dated as the stone castle and the shield wall).',
      sources: [], facts: [`${SRC}: a first fort was authorised in 1521 and ready in 1524; the shield wall linking the fort to the estuary was contracted to André Fernandes and lasted until 1531; Wikipedia dates the square stone fortress Santa Maria do Castello to October 1531, with a church and housing for 120 men.`] },
    { id: '1600', year: 'c.1600', label: 'Bastioned town', short: 'Town c.1600', lens: 'none',
      summary: 'The walled Portuguese city after the siege of 1570-71: a bastioned wall on the mapped outline with a sea gate and a land gate, the old castle at its south-south-east end.',
      basis: 'Documented layer: the mapped outline, sea and coast, carried back (inferred); the wall line is replaced by the constructed wall. Constructed layer: written descriptions only.',
      conjecture: 'No plan was registered. Wall line, heights, bastion count and shapes, and gate sites are assumptions; the 200 m spacing is the siege-time figure. Not drawn: the churches and convents (Dominicans 1549, Franciscans 1561-64, Jesuits 1580, Capuchins 1584, Augustinians 1587, Misericordia, St Barbara), the northern advance line at the Capuchin convent, the moat (sources disagree), streets and houses, because none has a source position here. The 1558 treaty barred fortifying the town until after the siege.',
      sources: [], facts: [`${SRC}: the city was raised in status in 1545; after the siege of 1570-71 the town was walled; the bastioned perimeter was raised in the late 1500s and improved until the Portuguese gave Chaul up in 1740; the enclosed area more than doubled the earlier built-up area.`] },
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'The site as OpenStreetMap maps it now on Terrarium terrain: the fort outline and wall line, the coast and the modern road. Only ruins of walls, two gates and the St Barbara bell tower are reported to survive.',
      basis: 'OSM ways inside the window; Terrarium DEM. Constructed view: written descriptions only.',
      conjecture: 'Heights are unknown (kerb-high) on the documented layer. Missing: a plan with the wall circuit, gates, bastions and churches; wall heights; the surviving gate positions.',
      sources: [], facts: [`${SRC}: the Marathas took Chaul in 1740 and the British in 1818; the Church of St Barbara stands in the south of the walled area, and its bell tower is the best preserved Portuguese structure.`] },
  ];
}
