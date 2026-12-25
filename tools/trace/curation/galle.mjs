// Curation for Galle Fort, Southern Province, Sri Lanka (batch-0 run, 2026-11-15). Evidence: docs/research/galle-pass.md.
// Tier T1 (outline); no plan or survey was read in this run, so nothing is placed that OSM does not map. The outline is OSM relation 8386702 (the World Heritage property). The coast, bastion wall lines, roads and the 150 building footprints nearest the centre are drawn; 396 further footprints are dropped for the size budget.
import { levelInlandWaters, carryOver, gateTowers, rectAt } from './_common.mjs';

export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Galle Fort, Southern Province, Sri Lanka. Auto-T1 trace with light curation, tier T1 (outline); T2 is blocked on a plan.',
  'Base: data/traces/galle.trace.json (OSM ODbL; Terrarium z15, ~30 m SRTM-derived terrain, so scarps are smoothed).',
  'The outline is OSM relation 8386702 (the World Heritage property). The coast, bastion wall lines, roads and the 150 building footprints nearest the centre are drawn; 396 further footprints are dropped for the size budget.',
];

export default function curate(T, h) {
  h.byId('outline').name = 'Fort outline · mapped (OSM relation 8386702)';
  try { levelInlandWaters(T, h); } catch (e) { console.error('galle: levelInlandWaters skipped', e.message); }
  // ---- constructed layer (schematic): curtain wall through the named, mapped bastion markers ----
  const SRC = 'Galle Fort page of the Central Cultural Fund, ccf.gov.lk (secondary)';
  const bastions = h.all('marker').filter((m) => /bastion/i.test(m.name || ''));
  const cx = bastions.reduce((a, m) => a + m.at[0], 0) / bastions.length, cy = bastions.reduce((a, m) => a + m.at[1], 0) / bastions.length;
  bastions.sort((a, b) => Math.atan2(a.at[1] - cy, a.at[0] - cx) - Math.atan2(b.at[1] - cy, b.at[0] - cx));
  for (const m of bastions) { m.unreachableOk = true; m.unreachableNote = 'the mapped bastion node lies inside the solid schematic bastion block of the constructed view.'; }
  for (const m of h.all('marker')) if (/cannon|memorial/i.test(m.name || '') && !m.unreachableOk) { const [d] = ((p) => { let b = 1e9; for (const q of bastions) b = Math.min(b, Math.hypot(p[0] - q.at[0], p[1] - q.at[1])); return [b]; })(m.at); if (d < 30 || m.at[1] < -330) { m.unreachableOk = true; m.unreachableNote = 'this mapped point lies in or beside a solid schematic bastion block, or beyond the drawn curtain, in the constructed view.'; } }
  const ring = bastions.map((m) => m.at);
  const snap = (p) => { let best = [1e9, p]; for (let j = 0; j < ring.length; j++) { const a = ring[j], b = ring[(j + 1) % ring.length], dx = b[0] - a[0], dy = b[1] - a[1], l2 = dx * dx + dy * dy || 1, u = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / l2)), q = [a[0] + u * dx, a[1] + u * dy], d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (d < best[0]) best = [d, q]; } return best; };
  const ALL = ['1729', 'today'];
  const gate = h.byId('marker-1'); const [gd, gq] = snap(gate.at);
  const gAt = [+gq[0].toFixed(1), +gq[1].toFixed(1)];
  T.constructed = [
    { id: 'c-wall', kind: 'wall', path: ring, closed: true, thick: 8, merlon: true, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL,
      h: { v: 12, src: 'inferred', note: `${SRC} gives walls "up to 12 m" high and "up to 10 m" wide; 12 m is the stated maximum, used here as a uniform height (an upper bound), and 8 m thickness is a drawing choice` },
      name: 'Rampart curtain · schematic, 12 m assumed (upper bound)', basis: `${SRC}: Dutch engineers built the surviving fortification 1663-1729, about 3 km of coral and granite ramparts around the peninsula with fourteen bastions. The curtain here is drawn as straight chords between the ${bastions.length} bastion nodes OpenStreetMap names; real curtain lines, ramps and the sea-front profile are not mapped, so this is a polygon, not a survey.` },
    ...bastions.map((m, i) => { const a = ring[(i + ring.length - 1) % ring.length], b = ring[(i + 1) % ring.length]; const ang = Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI;
      return { id: `c-bastion-${i + 1}`, kind: 'building', poly: rectAt(m.at, 26, 26, ang + 45), roof: 'flat', merlon: true, unreachableOk: true, unreachableNote: 'a solid schematic bastion block with no stair drawn; look at it from the rampart line.', src: m.src, ev: 'schematic', conf: 0.15, eras: ALL,
        h: { v: 13, src: 'inferred', note: 'assumed a metre above the 12 m curtain' }, name: `${m.name.replace(/^The /, '')} · schematic angular block, 13 m assumed`,
        basis: `${SRC}: fourteen bastions (examples Flag Rock, Point Utrecht, Triton, Star). Position is the OpenStreetMap node for this named bastion (${m.src}); the 26 m square turned 45 degrees to the curtain is a generic arrow-head, not its real plan.` }; }),
  ];
  if (gd < 40) T.constructed.push(
    { id: 'c-gate', kind: 'gate', wall: 'c-wall', at: gAt, w: 5, src: gate.src, ev: 'schematic', conf: 0.15, eras: ALL, name: 'Main gate opening · schematic', basis: `The mapped city_gate node (${gate.src}, ${gd.toFixed(0)} m from the drawn curtain) is snapped to the curtain and a 5 m opening cut; the OSM node is not named Main Gate and the CCF page names no gate, so the identification is an assumption.` },
    ...gateTowers({ wallPath: [...ring, ring[0]], gateAt: gAt, id: 'c-gtower', r: 4, h: 14, hNote: 'assumed a little above the curtain', gap: 9, eras: ALL, basis: `City-gate node ${gate.src}; flanking towers are a schematic convention, not a documented form.` }));
  T.__notDrawn = ['Flag Rock bastion (not an OSM node)', 'Old Gate and gate forms', 'curtain profile and ramps', 'Portuguese 1588 Santa Cruz fort', 'buildings of the VOC town'];
  carryOver(T, '1729', ['outline', ...bastions.map((m) => m.id)], { note: 'mapped outline and bastion nodes carried back to the completed Dutch fortification; no Dutch plan was read' });
  T.eras = [
    { id: '1729', year: '1729', label: 'Dutch fortification', short: 'VOC 1729', lens: 'none',
      summary: 'The Dutch fortification as finished by 1729: about 3 km of coral and granite ramparts and fourteen bastions around the Galle peninsula (CCF page).',
      basis: 'Documented layer: only the mapped outline and named bastion nodes, carried back (inferred). Constructed layer: one written source (secondary).',
      conjecture: 'No Dutch plan (Nationaal Archief / Atlas of Mutual Heritage) was read. Not drawn: Flag Rock bastion (not mapped), the Old Gate, gate forms, curtain profile, ramps, the 1588 Portuguese Santa Cruz fort, and all VOC town buildings. Wall height 12 m is the stated maximum, used uniformly.',
      sources: [], facts: ['CCF page: Portuguese built a small fort in 1588; Dutch took Galle in 1640; fortification built 1663-1729; Dutch Reformed Church 1755; British rule 1796-1948.'] },
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'The site as OpenStreetMap maps it now, on Terrarium terrain.',
      basis: 'OSM ways and relations inside the window; Terrarium DEM.',
      conjecture: 'Heights are unknown (kerb-high). Missing: the Dutch plans to place the bastions by survey and the VOC gates; bastion heights.',
      sources: [], facts: ['CCF page: Clock Tower 1883, lighthouse 1939, UNESCO 1988.'] },
  ];
}
