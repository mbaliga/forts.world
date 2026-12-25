// Curation for St Thomas Fort (Tangasseri, Kollam), Kerala. Evidence: docs/research/st-thomas-fort-q7595554-pass.md.
// Tier T1 on the documented layer (OSM site outline, fort marker, Portuguese Cemetery, terrain); a small labelled constructed layer from written descriptions.
// The mapped outline is only about 9 x 22 m (OSM way 1210479869, historic=archaeological_site): the surviving remnant, not the 1518 fort's extent.
import { levelInlandWaters, carryOver } from './_common.mjs';

export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'St Thomas Fort (Tangasseri, Kollam), Kerala. Auto-T1 trace with light curation, tier T1 (outline-only); T2 is blocked on a plan.',
  'Base: data/traces/st-thomas-fort-q7595554.trace.json (OSM ODbL; Terrarium z15, ~30 m terrain, 10 m grid over a 400 m window).',
  'The outline (OSM way 1210479869, archaeological_site) is only about 9 x 22 m and the fort marker (node 4667108426) lies inside it: this is the surviving remnant on the beach, not the fort as built in 1518. The Portuguese Cemetery (way 472522389) is kept as a mapped zone.',
  'Constructed layer (eras 1518, 1661, today; tinted): a rampart on the mapped outline, four corner bastions and one seafront gate opening, from written descriptions (four bastions, seafront entrance, original height about 6.1 m). Positions follow the remnant outline and are not evidence of the original plan.',
];

export default function curate(T, h) {
  const O = h.byId('outline');
  O.name = 'Fort site outline (remnant) · mapped (OSM way 1210479869)';
  try { levelInlandWaters(T, h); } catch (e) { console.error('st-thomas-fort: levelInlandWaters skipped', e.message); }

  const ALL = ['1518', '1661', 'today'];
  const SRC = 'Wikipedia "St Thomas Fort" and Kerala Tourism "Thangassery Fort ruins" (secondary)';
  const HN = 'original wall height about 20 ft (6.1 m) per Wikipedia "St Thomas Fort"; a bastion is assumed 1 m higher';
  const V = O.poly;
  T.constructed = [
    { id: 'c-wall', kind: 'wall', path: V, closed: true, thick: 1.5, merlon: true, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL,
      h: { v: 6.1, src: 'inferred', note: 'original height about 20 ft (6.1 m) per Wikipedia "St Thomas Fort" (secondary)' },
      name: 'Rampart on the mapped remnant outline · schematic, 6.1 m', basis: `${SRC}: sandstone and lime-mortar fort of 1518 with an original height of about 20 ft. Only a 9 x 22 m site outline is mapped, so the rampart is drawn on that outline; the real circuit is unknown.` },
    ...V.map((p, i) => ({ id: `c-bastion-${i + 1}`, kind: 'bastion', at: p, r: 3, merlon: true, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL,
      h: { v: 7.1, src: 'inferred', note: HN }, unreachableOk: true, unreachableNote: 'a solid schematic bastion; look at it from the rampart line.',
      name: `Bastion ${i + 1} · schematic, 7.1 m assumed`, basis: `${SRC}: the original design had four bastions (Kerala Tourism) and three towers. One is put at each corner of the mapped outline; their true positions and shape are not documented.` })),
    { id: 'c-gate', kind: 'gate', wall: 'c-wall', at: [-0.3, -11.0], w: 3, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL,
      name: 'Seafront gate · schematic opening', basis: `${SRC}: the entrance was on the seafront and an arched gateway still stands. A 3 m opening is cut in the south edge, the side facing the sea; its true position and width are not documented.` },
  ];

  carryOver(T, '1518', ['outline'], { note: 'the present remnant outline assumed to lie within the 1518 fort; no early plan was found' });
  carryOver(T, '1661', ['outline'], { note: 'the present remnant outline assumed to lie within the Dutch fort; no plan was found' });

  T.eras = [
    { id: '1518', year: '1518', label: 'Portuguese fort', short: 'Portuguese 1518', lens: 'none',
      summary: 'The Portuguese built Fort Thomas (Fortaleza de São Tomé) at Tangasseri on the shore by Kollam: sandstone and lime mortar, about 6 m high, four bastions and three towers, entered from the seafront.',
      basis: 'Documented layer: only the mapped remnant outline, carried back (inferred). Constructed layer: written descriptions only.',
      conjecture: 'No plan or early view was read. The 1518 circuit, its size, the three towers, bastion shapes and the gate position are not drawn or are assumptions: the mapped outline is only about 9 x 22 m. Not drawn: the church, factory buildings and the belfry (about 14 m, per a heritage paper), because no source position was found.',
      sources: [], facts: [`${SRC}: founded 1518 (other sources say 1517 or 1519) with permission of the Queen of Kollam; sandstone and lime mortar; original height about 20 ft.`] },
    { id: '1661', year: '1661', label: 'Dutch Tangasseri', short: 'Dutch 1661', lens: 'none',
      summary: 'The Dutch took the fort in 1661 (some sources say 1658) and made it their Malabar base and warehouse for goods; the British took it over in 1795.',
      basis: 'Documented layer: only the mapped remnant outline, carried back (inferred). Constructed layer: the same schematic rampart as 1518.',
      conjecture: 'No Dutch plan was read, so nothing of Dutch alterations is drawn; the same schematic circuit stands for both phases.',
      sources: [], facts: [`${SRC}: Dutch capture 1661 (Wikipedia; a heritage paper gives 1658 or 1661); Dutch warehouse for goods from Kayamkulam and Tengapattanam; British took charge on 20 October 1795; Travancore leased the fort in 1823 for twenty years.`] },
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'Only small remains face the beach, managed by the ASI: an arched entrance, tower remains and a stretch of wall. OpenStreetMap maps a 9 x 22 m site outline and the fort marker, with the Portuguese Cemetery to the west.',
      basis: 'OSM ways and nodes inside the window; Terrarium DEM. Constructed view: written descriptions only.',
      conjecture: 'Heights are unknown (kerb-high) on the documented layer. Missing: a plan or survey of the fort, positions of the surviving arch and tower remains, wall heights, the extent lost to the sea.',
      sources: [], facts: [`${SRC}: ruins north of Thangassery beach with an arched gateway, tower remains and an old wall.`] },
  ];
}
