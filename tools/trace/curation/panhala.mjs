// Curation for Panhala Fort, Kolhapur district, Maharashtra (batch-0 run, 2026-11-15). Evidence: docs/research/panhala-pass.md.
// Tier T1 (outline); no plan or survey was read in this run, so nothing is placed that OSM does not map. The outline is OSM way 120880303 (36 vertices). Mapped markers (Teen Darwaza, Sajja Kothi, North Gate), roads and six buildings are kept; no wall line is mapped, so the scene is outline-only.
import { levelInlandWaters, carryOver, gateTowers } from './_common.mjs';
// Constructed layer (2026-12-16): minimal schematic rampart on the mapped outline; see the comments in curate().

export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Panhala Fort, Kolhapur district, Maharashtra. Auto-T1 trace with light curation, tier T1 (outline); T2 is blocked on a plan.',
  'Base: data/traces/panhala.trace.json (OSM ODbL; Terrarium z15, ~30 m SRTM-derived terrain, so scarps are smoothed).',
  'The outline is OSM way 120880303 (36 vertices). Mapped markers (Teen Darwaza, Sajja Kothi, North Gate), roads and six buildings are kept; no wall line is mapped, so the scene is outline-only.',
];

export default function curate(T, h) {
  h.byId('outline').name = 'Fort outline · mapped (OSM way 120880303)';
  try { levelInlandWaters(T, h); } catch (e) { console.error('panhala: levelInlandWaters skipped', e.message); }
  const O = h.byId('outline'), ring = O.path || O.poly, SRC = 'Wikipedia "Panhala Fort" (secondary, read 2026-12-16)';
  const gate = h.byId('marker-1'); const P = [...ring, ring[0]]; let best = [1e9, [0, 0]];
  for (let i = 0; i < P.length - 1; i++) { const a = P[i], b = P[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((gate.at[0] - a[0]) * dx + (gate.at[1] - a[1]) * dy) / (dx * dx + dy * dy || 1))), q = [a[0] + dx * t, a[1] + dy * t], d = Math.hypot(gate.at[0] - q[0], gate.at[1] - q[1]); if (d < best[0]) best = [d, q]; }
  const gAt = best[1].map((v) => +v.toFixed(1)), ALL = ['1534', 'today'];
  // Wikipedia: remaining sections are "5-9 m high ramparts without a parapet, strengthened by round bastions", walls absent where steep escarpments protect; Teen Darwaza is a double gate with a court between. No bastion count or position, no thickness.
  T.constructed = [
    { id: 'c-wall', kind: 'wall', path: ring, closed: true, thick: 3, merlon: false, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL, h: { v: 7, src: 'inferred', note: 'midpoint of the 5-9 m range Wikipedia gives for the surviving ramparts; thickness 3 m is a drawing choice (none sourced)' },
      name: 'Rampart on the mapped outline · schematic, 7 m assumed', basis: `${SRC}: the surviving ramparts are 5-9 m high without a parapet, with round bastions; long sections are protected by steep escarpments instead. The wall is drawn on the whole mapped outline (OSM way 120880303, about 6.2 km) as a convenience; the real circuit (14 km quoted, 7 km of tatabandi remaining) and where no wall exists are not known.` },
    { id: 'c-gate', kind: 'gate', wall: 'c-wall', at: gAt, w: 5, src: gate.src, ev: 'schematic', conf: 0.15, eras: ALL, name: 'Teen Darwaza opening · schematic', basis: `${SRC}: Teen Darwaza is a double gate with a court between. The mapped marker (${gate.src}) is ${best[0].toFixed(0)} m from the drawn wall and is snapped to it; a single 5 m opening is cut, the court and double gate are not drawn.` },
    ...gateTowers({ wallPath: P, gateAt: gAt, id: 'c-gtower', r: 4, h: 9, hNote: 'assumed at the top of the 5-9 m range', gap: 9, eras: ALL, basis: `${SRC}; flanking towers are a schematic convention, not a documented form.` }),
  ];
  if (best[0] > 60) T.constructed = T.constructed.filter((e) => e.id === 'c-wall');
  for (const id of ['marker-3']) { const m = h.byId(id); if (m) { m.unreachableOk = true; m.unreachableNote = 'the closed schematic rampart of the constructed view runs close to this marker (Sajja Kothi lies at the outline edge); in the plain views it can be reached.'; } }
  T.__notDrawn = ['round bastions (no count or position)', 'Char Darwaza (destroyed), Wagh Darwaza (no position)', 'double-gate court of Teen Darwaza', 'Sajja Kothi, Ambarkhana granaries, Andhar Bavdi', 'wall gaps on escarpments'];
  carryOver(T, '1534', ['outline'], { note: 'mapped outline carried back to the Adil Shahi gate inscription date (954 AH, 1534 CE); no earlier plan was read' });
  T.eras = [
    { id: '1534', year: 1534, label: 'Adil Shahi fort', short: '1534', lens: 'none',
      summary: 'The hill fort under Bijapur: a gate inscription gives 954 AH (1534 CE); the fort had been fortified after 1489 on Bhoja II foundations of 1178-1209.',
      basis: 'Wikipedia "Panhala Fort" (secondary). Documented layer: only the mapped outline, carried back (inferred).',
      conjecture: 'No plan was read. Not drawn: round bastions, Char Darwaza, Wagh Darwaza, the Teen Darwaza court, buildings. Perimeter conflict: 14 km quoted vs about 6.2 km mapped. Wall height 7 m is the midpoint of the 5-9 m range for surviving ramparts, applied uniformly.',
      sources: [], facts: ['Built 1178-1209 by Bhoja II; Bijapur fortified it after 1489; gate inscription 954 AH (1534 CE); Shivaji took it 1659; ramparts breached by the British 1 Dec 1844 (Wikipedia).'] },
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'The site as OpenStreetMap maps it now, on Terrarium terrain.',
      basis: 'OSM ways and relations inside the window; Terrarium DEM.',
      conjecture: 'Heights are unknown (kerb-high). Missing: A plan with the wall circuit, Teen Darwaza, Char Darwaza, Andher Bavdi, granaries and the Pavangad outwork; wall heights; the 1660 siege lines.',
      sources: [],
      facts: [] },
  ];
}
