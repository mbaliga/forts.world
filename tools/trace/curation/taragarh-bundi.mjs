// Curation for Taragarh Fort, Bundi, Rajasthan. Evidence: docs/research/taragarh-bundi-pass.md.
// Tier T1 on the documented layer (OSM fort relation, named Taragarh wall ways, city-gate points, Garh Palace outline, terrain). Constructed layer: the named mapped wall ways raised as rampart stretches; no gate, bastion or palace is placed.
export const TIER = 'T1';
export const STATUS = 'needs-plan';
export const HEADER = [
  'Taragarh Fort, Bundi, Rajasthan. Auto-T1 trace (rebuilt 2026-12-27 on the r=700 geometry) with light curation, tier T1 (mapped wall ways + Garh Palace outline); T2 is blocked on a plan.',
  'Base: data/traces/taragarh-bundi.trace.json (OSM ODbL; Terrarium z15). The fort wall lines used are the three ways OSM names Taragarh Fort (about 770-900 m each, open lines, not a closed circuit); the outline element is the Garh Palace, not the fort.',
  'Constructed layer (eras 1354 and today, tinted): those three mapped wall stretches as a 6 m rampart (assumed). Hathi Pol, Bhim Burj, the ponds and the palace are written but not located: not drawn.',
];

export default function curate(T, h) {
  h.byId('outline').name = 'Garh Palace outline · mapped (not the fort wall)';
  { const w = h.byId('wall-60'); w.unreachableOk = true; w.unreachableNote = 'the mapped wall way closes on a hill pocket the walkable grid does not reach; it is shown as mapped, not repaired.'; }
  const ids = ['wall-20', 'wall-60', 'wall-52'];
  const ALL = ['1354', 'today'];
  const SRC = 'Rajasthan Tourism Bundi pages and the prior evidence pass (docs/research/junagarh-bikaner-mirjan-mudgal-pass.md, bundi-mapped-landscape-pass.md), secondary';
  T.constructed = ids.map((id, i) => ({
    id: `c-wall-${i + 1}`, kind: 'wall', path: h.byId(id).path, closed: false, thick: 3, merlon: true, src: 'inferred', ev: 'schematic', conf: 0.1, eras: ALL, unreachableOk: true, unreachableNote: 'a solid schematic wall stretch on a hillside, seen from beside.',
    h: { v: 6, src: 'inferred', note: 'no wall height is written; 6 m is an assumed height for a hill-fort curtain, a guess and not a measurement' },
    name: `Wall stretch ${i + 1} on the mapped Taragarh line · schematic, 6 m assumed`, basis: `${SRC}: Taragarh is a hill fort (hill about 1,426 ft) built in 1354 (builder disputed). The stretch is an OSM way named Taragarh Fort (${h.byId(id).src}); it is not a closed circuit and its relation to the other mapped fort way is unsurveyed.` }));
  { T.diffs ||= {}; T.diffs['1354'] = { remove: T.elements.filter((x) => x.id !== 'outline' && !ids.includes(x.id)).map((x) => x.id), add: [], modify: { outline: { ev: 'inferred', conf: 0.2, name: 'Garh Palace outline · carried back, inferred', note: 'the present palace outline is later than 1354; kept only as a location marker' }, ...Object.fromEntries(ids.map((id) => [id, { ev: 'inferred', conf: 0.3, name: 'Mapped wall · carried back, inferred', note: 'the present mapped line assumed unchanged; no early plan was read' }])) } }; }
  T.eras = [
    { id: '1354', year: '1354', label: 'Founding (builder disputed)', short: '1354', lens: 'none',
      summary: 'Taragarh as the sources date it: a hill fort above Bundi founded in 1354, its builder given variously as Rao Deva Hada or Bar Singh Hada (one source also gives a 1298 commission).',
      basis: 'Documented layer: the mapped wall lines carried back (inferred). Constructed layer: written descriptions only.',
      conjecture: 'No plan was read and the builder and date conflict. Not drawn: Hathi Pol, Bhim Burj, the three ponds, the palace, any gate or bastion (none has a position in a source read), and the unmapped stretches of the circuit. Wall height and thickness are assumptions.',
      sources: [], facts: [`${SRC}: the hill is about 1,426 ft high.`] },
    { id: 'today', year: 'Today', label: 'As mapped', short: 'Today', lens: 'none',
      summary: 'The site as OpenStreetMap maps it now on Terrarium terrain: wall ways, city-gate points, the Garh Palace and the town.',
      basis: 'OSM ways inside the window; Terrarium DEM. Constructed view: written descriptions only.',
      conjecture: 'Heights are unknown on the documented layer. Missing: a plan of the circuit, gates and bastions; measured wall heights.',
      sources: [], facts: [] },
  ];
}
