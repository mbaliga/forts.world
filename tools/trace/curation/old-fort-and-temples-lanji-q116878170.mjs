// Curation for Lanji Fort (Old fort and temples), Balaghat district, Madhya Pradesh. Evidence: docs/research/old-fort-and-temples-lanji-q116878170-pass.md.
// Tier T1 on the documented layer (OSM outline, a mapped wall fragment, terrain); no plan was found.
// A labelled constructed layer (rampart, four corner bastions, east gate) is drawn from written descriptions only.
import { levelInlandWaters, gateTowers, carryOver } from './_common.mjs';

export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Lanji Fort, Balaghat, Madhya Pradesh. Auto-T1 trace with light curation, tier T1 (outline, a mapped wall fragment); T2 is blocked on a plan.',
  'Base: data/traces/old-fort-and-temples-lanji-q116878170.trace.json (OSM ODbL; Terrarium terrain).',
  'Constructed layer (eras c.1114 and today, tinted): 6.1 m rampart on the outline, four corner bastions, east gate with two towers, from written descriptions only.',
];

export default function curate(T, h) {
  const O = h.byId('outline');
  O.name = 'Fort outline · mapped (OSM way 663163315)';
  const W = h.byId('wall-16'); if (W) W.name = 'Wall fragment on the east side · mapped (OSM way 677006705), height unknown';
  try { levelInlandWaters(T, h); } catch (e) { console.error('lanji: levelInlandWaters skipped', e.message); }
  const wat = h.byId('water-7'); if (wat) wat.name = 'Water body · mapped (OSM way 306482460; not established as the moat)';

  const ALL = ['c1114', 'today'];
  const SRC = 'Sahasa "Lanji ka Kila" and ASI Jabalpur "Old Fort" (secondary text: about 7.5 acres, walls about 20 ft, four corner bastions, main entrance facing east, moat)';
  const P = O.poly;
  // east side = the outline edge whose midpoint has the largest x
  let bi = 0, bx = -1e9;
  for (let i = 0; i < P.length; i++) { const q = P[(i + 1) % P.length], mx = (P[i][0] + q[0]) / 2; if (mx > bx) { bx = mx; bi = i; } }
  const a = P[bi], b = P[(bi + 1) % P.length];
  const gateAt = [+((a[0] + b[0]) / 2).toFixed(1), +((a[1] + b[1]) / 2).toFixed(1)];
  T.constructed = [
    { id: 'c-wall', kind: 'wall', path: P, closed: true, thick: 3, merlon: true, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL,
      h: { v: 6.1, src: 'inferred', note: 'about 20 ft (6.1 m): the wall height given by Sahasa and the Navrang India blog, applied to the whole circuit as an assumption' },
      name: 'Rampart on the mapped outline · schematic, 6.1 m assumed',
      basis: `${SRC}. The sources describe a 20 ft wall; no wall plan was read, so the rampart follows the OSM outline and its fabric (brick or stone, sources disagree) is not shown.` },
    ...P.map((p, i) => ({ id: `c-bastion-${i + 1}`, kind: 'bastion', at: p, r: 6, merlon: true, src: 'inferred', ev: 'schematic', conf: 0.15, eras: ALL,
      h: { v: 8, src: 'inferred', note: 'assumed 2 m above the 6.1 m wall; no bastion height is written' },
      name: `Corner bastion ${i + 1} · schematic, 8 m assumed`,
      basis: `${SRC}: four corner bastions, only two (brick) surviving. Which two survive is not stated, so all four are drawn at the outline corners; radius is assumed.` })),
    { id: 'c-gate-east', kind: 'gate', wall: 'c-wall', at: gateAt, w: 5, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL, name: 'East gate · schematic opening',
      basis: `${SRC}: the main entrance faces east. A 5 m opening is cut at the middle of the east outline side so the constructed fort can be entered; the true position is not documented.` },
    ...gateTowers({ wallPath: [...P, P[0]], gateAt, id: 'c-gtower-east', r: 4, h: 8, hNote: 'assumed 2 m above the wall', gap: 8, eras: ALL,
      basis: `${SRC}: east-facing main entrance. The flanking towers are a schematic convention, not described by the sources.` }),
  ];

  carryOver(T, 'c1114', ['outline', 'wall-16'], { note: 'the present mapped line assumed unchanged since the c.1114 inscription era; no earlier plan was found' });

  T.eras = [
    { id: 'c1114', year: 'c.1114', label: 'Lanji fort, Kalachuri feudatories', short: 'c.1114', lens: 'none',
      summary: 'A moated fort of about 7.5 acres held by feudatories of the Kalachuris of Ratanpur, per a c.1114 CE inscription: a 20 ft wall, four corner bastions, an east-facing main entrance.',
      basis: 'Documented layer: only the mapped outline and wall fragment, carried back (inferred). Constructed layer: written descriptions only.',
      conjecture: 'The founding date is only bracketed by the inscription and the builder is disputed. Not drawn: the moat (extent unknown), the bath tank, palace remains, the Koteshwar and Hasla temples (no positions), the early-18th-century restoration, brick versus stone fabric. Wall line, heights, bastion and gate positions are assumptions.',
      sources: [], facts: [`${SRC}.`, 'ASI Jabalpur: a Bilaspur inscription of about 1114 CE names the Lanji rulers feudatories of the Kalachuris of Ratanpur.'] },
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'The site as OpenStreetMap maps it on Terrarium terrain. The fort is ruined and ASI-maintained; a large part of the fortification has collapsed and the moat survives in remnants.',
      basis: 'OSM ways inside the window; Terrarium DEM. Constructed view: written descriptions only.',
      conjecture: 'Heights are unknown on the documented layer. Missing: a plan with the moat, tank, temples and gate; wall heights; extent of collapse.',
      sources: [], facts: ['Sahasa: only two of the four brick bastions survive.', 'Navrang India: the Koteshwar temple is the most prominent surviving structure inside.'] },
  ];
}
